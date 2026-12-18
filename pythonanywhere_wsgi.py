"""WSGI entry point for a PythonAnywhere Beginner web app."""
import os
from pathlib import Path

account_home = Path.home()
storage = account_home / ".vocabulary-bubu"
os.environ.setdefault("BUBU_ORIGIN", f"https://{account_home.name}.pythonanywhere.com")
os.environ.setdefault("BUBU_STATE_FILE", str(storage / "study.json"))
if "BUBU_PASSWORD" not in os.environ:
    os.environ["BUBU_PASSWORD"] = (storage / "password").read_text(encoding="utf-8").strip()

from cloud import app as application
