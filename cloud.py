"""Production entry point for IELTS BuBU."""
import hmac
import os
from contextlib import contextmanager
from datetime import datetime
from zoneinfo import ZoneInfo

import psycopg
from flask import Flask, Response, g, jsonify, request, send_from_directory
from werkzeug.exceptions import BadRequest, RequestEntityTooLarge

from server import LOCK, MAX_BODY, ROOT, load, save, update
from study_database import study_session

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = MAX_BODY

username = os.getenv("BUBU_USERNAME", "bubu").encode()
password = os.getenv("BUBU_PASSWORD", "").encode()
guest_username = b"anldt"


def derive_guest_password(owner_password):
    return hmac.digest(owner_password, b"ielts-bubu/anldt/password/v1", "sha256")[:16].hex()


guest_password = os.getenv("BUBU_GUEST_PASSWORD", derive_guest_password(password)).encode()
database_url = os.getenv("DATABASE_URL")
on_vercel = os.getenv("BUBU_REQUIRE_DATABASE") == "1"
configured_origin = os.getenv("BUBU_ORIGIN") or os.getenv("RENDER_EXTERNAL_URL", "")
allowed_origins = {configured_origin.rstrip("/")} if configured_origin else set()
allowed_origins.update(
    "https://" + host for key in ("VERCEL_PROJECT_PRODUCTION_URL", "VERCEL_URL")
    if (host := os.getenv(key))
)
study_timezone = ZoneInfo("Asia/Ho_Chi_Minh")


@contextmanager
def study_data(*, writable=False):
    if database_url:
        with study_session(database_url, writable=writable, guest=g.guest) as saved:
            if g.guest:
                yield saved, saved["edits"], []
            else:
                yield load(saved)
    else:
        with LOCK:
            saved, cards, warnings = load()
            yield saved, cards, warnings
            if writable:
                save(saved)


@app.before_request
def authenticate():
    g.guest = False
    if len(password) < 16 or (on_vercel and not database_url):
        return jsonify(error="IELTS BuBU chưa được cấu hình."), 503
    if request.endpoint == "health":
        return
    auth = request.authorization
    if auth and auth.type == "basic":
        supplied_user = (auth.username or "").encode()
        supplied_password = (auth.password or "").encode()
        username_matches = hmac.compare_digest(supplied_user, username)
        password_matches = hmac.compare_digest(supplied_password, password)
        if username_matches and password_matches:
            return
        if database_url and hmac.compare_digest(supplied_user, guest_username):
            if len(guest_password) >= 16 and hmac.compare_digest(supplied_password, guest_password):
                g.guest = True
                return
    return Response("Vui lòng đăng nhập IELTS BuBU.", status=401,
                    headers={"WWW-Authenticate": 'Basic realm="IELTS BuBU", charset="UTF-8"'})


@app.after_request
def set_headers(response):
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    return response


@app.get("/healthz")
def health():
    return jsonify(status="ok")


@app.get("/api/state")
def state():
    with study_data() as (saved, cards, warnings):
        return jsonify(cards=list(cards.values()), attempts=saved["attempts"],
                       today=datetime.now(study_timezone).date().isoformat(), warnings=warnings,
                       showImportGuide=g.guest, cloudStorage=bool(database_url))


@app.post("/api/card")
@app.post("/api/import")
@app.post("/api/attempt")
def mutate():
    if request.headers.get("Origin") not in allowed_origins:
        return jsonify(error="Yêu cầu phải đến từ trang IELTS BuBU."), 403
    if request.mimetype != "application/json":
        return jsonify(error="Yêu cầu cần dùng JSON."), 415
    try:
        raw = request.get_json()
        if not isinstance(raw, dict):
            raise ValueError("Dữ liệu phải là một đối tượng JSON.")
        with study_data(writable=True) as (saved, cards, _):
            result = update(request.path, raw, saved, cards, today=datetime.now(study_timezone).date())
        return jsonify(result)
    except (BadRequest, ValueError, TypeError) as error:
        message = "Dữ liệu JSON không hợp lệ." if isinstance(error, BadRequest) else str(error)
        return jsonify(error=message), 400
    except RequestEntityTooLarge:
        return jsonify(error="Dữ liệu vượt quá dung lượng cho phép."), 413


@app.errorhandler(OSError)
@app.errorhandler(psycopg.Error)
def storage_error(error):
    app.logger.error("Study storage failed (%s)", type(error).__name__)
    return jsonify(error="Không đọc hoặc lưu được tiến độ."), 503


@app.get("/")
@app.get("/<path:filename>")
def frontend(filename="index.html"):
    mime_type = "font/woff2" if filename.endswith(".woff2") else None
    return send_from_directory(ROOT / "web", filename, mimetype=mime_type)
