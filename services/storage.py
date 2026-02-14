# services/storage.py
import sqlite3
import os
from typing import Optional, List, Dict
from datetime import datetime
import json
import threading

_DB_PATH = os.path.join(os.path.dirname(__file__), "snippets.db")
_LOCK = threading.Lock()

_SCHEMA = """
CREATE TABLE IF NOT EXISTS snippets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL,
    nat_lang TEXT NOT NULL,
    explanation_en TEXT,
    explanation_translated TEXT,
    structured TEXT,        -- JSON string of structured object
    raw_text TEXT,
    created_at TEXT NOT NULL
);
"""


def _get_conn():
    # Use check_same_thread=False to allow access from different threads used by Flask dev server.
    conn = sqlite3.connect(_DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create DB file and schema if missing."""
    # Acquire a lock so multiple imports don't race
    with _LOCK:
        conn = _get_conn()
        try:
            cur = conn.cursor()
            cur.executescript(_SCHEMA)
            conn.commit()
        finally:
            conn.close()


# Initialize on import (safe - idempotent)
init_db()

# -------------------------
# Public helper functions
# -------------------------


def save_snippet(code: str,
                 nat_lang: str,
                 explanation_en: Optional[str] = None,
                 explanation_translated: Optional[str] = None,
                 structured: Optional[dict] = None,
                 raw_text: Optional[str] = None) -> int:
    """
    Save a snippet and return its id.
    `structured` will be stored as JSON string if provided.
    """
    created_at = datetime.utcnow().isoformat() + "Z"
    structured_s = json.dumps(
        structured, ensure_ascii=False) if structured is not None else None

    with _LOCK:
        conn = _get_conn()
        try:
            cur = conn.cursor()
            cur.execute(
                """
                INSERT INTO snippets
                (code, nat_lang, explanation_en, explanation_translated, structured, raw_text, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (code, nat_lang, explanation_en, explanation_translated,
                 structured_s, raw_text, created_at)
            )
            conn.commit()
            return cur.lastrowid
        finally:
            conn.close()


def list_snippets(limit: int = 100, offset: int = 0) -> List[Dict]:
    """
    Return latest snippets as list of dicts (most recent first).
    """
    with _LOCK:
        conn = _get_conn()
        try:
            cur = conn.cursor()
            cur.execute(
                "SELECT * FROM snippets ORDER BY id DESC LIMIT ? OFFSET ?",
                (limit, offset)
            )
            rows = cur.fetchall()
            out = []
            for r in rows:
                structured = None
                if r["structured"]:
                    try:
                        structured = json.loads(r["structured"])
                    except Exception:
                        structured = None
                out.append({
                    "id": r["id"],
                    "code": r["code"],
                    "nat_lang": r["nat_lang"],
                    "explanation_en": r["explanation_en"],
                    "explanation_translated": r["explanation_translated"],
                    "structured": structured,
                    "raw_text": r["raw_text"],
                    "created_at": r["created_at"]
                })
            return out
        finally:
            conn.close()


def delete_snippet(snippet_id: int) -> bool:
    """
    Delete a snippet by id. Returns True if a row was deleted, False otherwise.
    """
    with _LOCK:
        conn = _get_conn()
        try:
            cur = conn.cursor()
            cur.execute("DELETE FROM snippets WHERE id = ?", (snippet_id,))
            conn.commit()
            return cur.rowcount > 0
        finally:
            conn.close()
