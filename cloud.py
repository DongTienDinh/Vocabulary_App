"""Production entry point for the single-user IELTS BuBU app."""
import hmac
import os

from flask import Flask, Response, jsonify, request, send_from_directory
from werkzeug.exceptions import BadRequest, RequestEntityTooLarge

from server import LOCK, MAX_BODY, ROOT, date, load, save, update

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = MAX_BODY

username = os.getenv("BUBU_USERNAME", "bubu").encode()
password = os.environ["BUBU_PASSWORD"].encode()
if len(password) < 16:
    raise RuntimeError("BUBU_PASSWORD must contain at least 16 bytes.")
public_origin = (os.getenv("BUBU_ORIGIN") or os.environ["RENDER_EXTERNAL_URL"]).rstrip("/")


@app.before_request
def authenticate():
    if request.endpoint == "health":
        return
    auth = request.authorization
    if auth and auth.type == "basic":
        username_matches = hmac.compare_digest((auth.username or "").encode(), username)
        password_matches = hmac.compare_digest((auth.password or "").encode(), password)
        if username_matches and password_matches:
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
    with LOCK:
        saved, cards, warnings = load()
    return jsonify(cards=list(cards.values()), attempts=saved["attempts"],
                   today=date.today().isoformat(), warnings=warnings)


@app.post("/api/card")
@app.post("/api/import")
@app.post("/api/attempt")
def mutate():
    if request.headers.get("Origin") != public_origin:
        return jsonify(error="Yêu cầu phải đến từ trang IELTS BuBU."), 403
    if request.mimetype != "application/json":
        return jsonify(error="Yêu cầu cần dùng JSON."), 415
    try:
        raw = request.get_json()
        if not isinstance(raw, dict):
            raise ValueError("Dữ liệu phải là một đối tượng JSON.")
        with LOCK:
            saved, cards, _ = load()
            result = update(request.path, raw, saved, cards)
            save(saved)
        return jsonify(result)
    except (BadRequest, ValueError, TypeError) as error:
        message = "Dữ liệu JSON không hợp lệ." if isinstance(error, BadRequest) else str(error)
        return jsonify(error=message), 400
    except RequestEntityTooLarge:
        return jsonify(error="Dữ liệu vượt quá dung lượng cho phép."), 413
    except OSError:
        app.logger.exception("Could not load or save study data")
        return jsonify(error="Không đọc hoặc lưu được tiến độ."), 500


@app.get("/")
@app.get("/<path:filename>")
def frontend(filename="index.html"):
    return send_from_directory(ROOT / "web", filename)
