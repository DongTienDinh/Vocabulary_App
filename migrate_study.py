"""Copy study progress from a local data directory into a new Neon database."""
import argparse
import os
from pathlib import Path

import server
from study_database import study_session


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("data_dir", type=Path, help="Folder containing the local study.json")
    args = parser.parse_args()
    server.DATA = args.data_dir.resolve()
    server.STATE = server.DATA / "study.json"
    if not server.STATE.is_file():
        parser.error("study.json was not found in the source directory")

    saved, cards, warnings = server.load()
    if warnings or any(attempt["cardId"] not in cards for attempt in saved["attempts"]):
        parser.error("Some source cards failed validation or are missing")
    personal_cards = {key: card for key, card in cards.items()
                      if card["deck"] == server.COLLECTION_DECK}
    edits = {**saved["edits"], **personal_cards}
    _, bundled_cards, _ = _load_bundled_cards()
    for attempt in saved["attempts"]:
        key = attempt["cardId"]
        if key not in bundled_cards and key not in edits:
            edits[key] = cards[key]

    with study_session(os.environ["DATABASE_URL"], writable=True) as target:
        if target["edits"] or target["attempts"]:
            parser.error("Neon already contains study data. Migration stopped to protect it.")
        target.update(edits=edits, attempts=saved["attempts"])
    print(f"Copied {len(edits)} personal or edited cards and {len(saved['attempts'])} attempts.")


def _load_bundled_cards():
    server.DATA = server.ROOT / "data"
    server.STATE = server.DATA / "study.json"
    return server.load({"edits": {}, "attempts": []})


if __name__ == "__main__":
    main()
