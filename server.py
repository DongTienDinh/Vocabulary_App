"""Local IELTS BuBU app. Run this file with Python 3.10+."""
import argparse
from datetime import date
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import threading
from uuid import uuid4
import webbrowser

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
STATE = Path(os.environ.get("BUBU_STATE_FILE", DATA / "study.json"))
COLLECTION_DECK = "Từ bài đọc & bài nghe"
FIELDS = ("word", "pos", "ipa", "en", "vi", "example", "translation",
          "syn", "ant", "forms", "aliasesEn", "aliasesVi",
          "sentenceEn", "sentenceVi", "wordUsage", "deck", "date",
          "origin", "readingNote", "listeningNote", "writingNote")
REQUIRED = ("word", "pos", "ipa", "en", "vi", "example", "translation", "deck", "date")
MODES = {"flash", "quiz", "listen", "cloze", "sentence", "type", "blast", "mixed", "translate"}
LOCK = threading.RLock()
MAX_BODY = 256_000


def clean_card(raw, card_id):
    if not isinstance(raw, dict):
        raise ValueError("Mỗi thẻ phải là một đối tượng JSON.")
    card = {"id": card_id}
    for key in FIELDS:
        value = raw.get(key, "")
        if not isinstance(value, str) or len(value) > 1600:
            raise ValueError(f"Trường {key} phải là văn bản tối đa 1600 ký tự.")
        card[key] = value.strip()
    missing = [key for key in REQUIRED if not card[key]]
    if missing:
        raise ValueError(f"Thiếu trường bắt buộc: {', '.join(missing)}")
    date.fromisoformat(card["date"])
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", card["date"]):
        raise ValueError("Ngày phải có dạng YYYY-MM-DD.")
    if card["deck"].casefold() == COLLECTION_DECK.casefold():
        card["deck"] = COLLECTION_DECK
    if card["origin"] not in ("", "reading", "listening"):
        raise ValueError("Nguồn từ vựng phải là Reading hoặc Listening.")
    return card


def deck_key(card):
    deck = card["deck"].casefold()
    day = "" if deck == COLLECTION_DECK.casefold() else card["date"]
    return day, deck, card["word"].casefold(), card["pos"].casefold()


def load(state=None):
    if state is None:
        state = (json.loads(STATE.read_text(encoding="utf-8"))
                 if STATE.exists() else {"edits": {}, "attempts": []})
    cards = {}
    known = set()
    warnings = []
    batches = sorted(DATA.glob("*.json"))
    if STATE.parent.resolve() != DATA.resolve():
        batches.extend(sorted(STATE.parent.glob("*.json")))
    for batch in batches:
        if batch.name == "study.json" or batch == STATE:
            continue
        try:
            raw = json.loads(batch.read_text(encoding="utf-8-sig"))
            if not isinstance(raw, list):
                raise ValueError("Nội dung phải là danh sách thẻ.")
            batch_cards = []
            for index, row in enumerate(raw, 1):
                card_id = row.get("id") if isinstance(row, dict) else None
                if not isinstance(card_id, str) or not re.fullmatch(r"[\w.-]{1,140}", card_id):
                    card_id = f"{batch.stem}-{index}"
                batch_cards.append(clean_card(row, card_id))
            for card in batch_cards:
                key = deck_key(card)
                if key not in known and card["id"] not in cards:
                    cards[card["id"]] = card
                    known.add(key)
        except (OSError, ValueError) as err:
            warnings.append(f"{batch.name}: {err}")
    cards.update(state["edits"])
    return state, cards, warnings


def save(state):
    STATE.parent.mkdir(parents=True, exist_ok=True)
    tmp = STATE.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(STATE)


class App(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript; charset=utf-8",
                      ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8",
                      ".woff2": "font/woff2"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / "web"), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def json_reply(self, body, code=200):
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/api/state":
            with LOCK:
                state, cards, warnings = load()
                self.json_reply({"cards": list(cards.values()), "attempts": state["attempts"],
                                 "today": date.today().isoformat(), "warnings": warnings})
        else:
            super().do_GET()

    def do_POST(self):
        expected = f"http://127.0.0.1:{self.server.server_port}"
        if self.headers.get("Origin") not in (None, expected):
            self.json_reply({"error": "Yêu cầu phải đến từ web IELTS BuBU trên máy."}, 403)
            return
        if self.headers.get_content_type() != "application/json":
            self.json_reply({"error": "Yêu cầu cần dùng JSON."}, 415)
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= MAX_BODY:
                raise ValueError("Dung lượng yêu cầu không hợp lệ.")
            raw = json.loads(self.rfile.read(size))
            if not isinstance(raw, dict):
                raise ValueError("Dữ liệu phải là một đối tượng JSON.")
            with LOCK:
                state, cards, _ = load()
                result = update(self.path, raw, state, cards)
                save(state)
                self.json_reply(result)
        except (ValueError, TypeError) as err:
            self.json_reply({"error": str(err)}, 400)
        except OSError:
            self.json_reply({"error": "Không ghi được vào thư mục data."}, 500)

def update(path, raw, state, cards, today=None):
    if path == "/api/card":
        card_id = raw.get("id") or uuid4().hex
        if raw.get("id") and (not isinstance(card_id, str) or card_id not in cards):
            raise ValueError("Không tìm thấy thẻ cần sửa.")
        card = clean_card(raw, card_id)
        if any(other["id"] != card_id and deck_key(other) == deck_key(card)
               for other in cards.values()):
            raise ValueError("Từ và từ loại này đã có trong bộ được chọn.")
        state["edits"][card_id] = card
        return {"card": card}
    if path == "/api/import":
        incoming = raw.get("cards")
        if not isinstance(incoming, list) or not 1 <= len(incoming) <= 200:
            raise ValueError("Tệp cần có từ 1 đến 200 thẻ.")
        known = {deck_key(card) for card in cards.values()}
        imported = []
        for item in incoming:
            card = clean_card(item, uuid4().hex)
            key = deck_key(card)
            if key in known:
                continue
            imported.append(card)
            known.add(key)
        state["edits"].update({card["id"]: card for card in imported})
        return {"cards": imported, "skipped": len(incoming) - len(imported)}
    if path == "/api/attempt":
        card_id, mode = raw.get("cardId"), raw.get("mode")
        if (not isinstance(card_id, str) or card_id not in cards
                or not isinstance(mode, str) or mode not in MODES):
            raise ValueError("Thẻ hoặc chế độ luyện không hợp lệ.")
        if type(raw.get("correct")) is not bool:
            raise ValueError("Kết quả luyện phải là đúng hoặc sai.")
        attempt = {"cardId": card_id, "mode": mode, "correct": raw["correct"],
                   "date": (today or date.today()).isoformat(), "id": uuid4().hex}
        sentence_id = raw.get("sentenceId")
        if sentence_id is not None:
            if mode != "translate" or not isinstance(sentence_id, str) or not re.fullmatch(r"ct-[1-9]\d{0,5}", sentence_id):
                raise ValueError("Mã câu dịch không hợp lệ.")
            attempt["sentenceId"] = sentence_id
        state["attempts"].append(attempt)
        return {"attempt": attempt}
    raise ValueError("Không tìm thấy thao tác.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), App) as server:
        url = f"http://127.0.0.1:{server.server_port}"
        print(f"IELTS BuBU: {url}", flush=True)
        print("Keep this window open while studying. Press Ctrl+C to close.", flush=True)
        if not args.no_browser:
            threading.Timer(0.35, lambda: webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
