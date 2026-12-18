"""Vercel Flask entry point."""
import os

os.environ["BUBU_REQUIRE_DATABASE"] = "1"

from cloud import app
