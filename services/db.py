# services/db.py
import sqlite3
import threading
from datetime import datetime
from pathlib import Path

DB_PATH = Path(__file__).parent / "explainer.db"
_lock = threading.Lock()

def _get_conn():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with _lock:
        conn = _get_conn()
        c = conn.cursor()
        c.execute("""
            CREATE TABLE IF NOT EXISTS snippets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT,
                code TEXT NOT NULL,
                code_lang TEXT,
                nat_lang TEXT,
                explanation_en TEXT,
                explanation_translated TEXT,
                created_at TEXT
            );
        """)
        conn.commit()
        conn.close()

def save_snippet(title, code, code_lang, nat_lang, explanation_en, explanation_translated):
    with _lock:
        conn = _get_conn()
        c = conn.cursor()
        c.execute("""
            INSERT INTO snippets (title, code, code_lang, nat_lang, explanation_en, explanation_translated, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (title, code, code_lang, nat_lang, explanation_en, explanation_translated, datetime.utcnow().isoformat()))
        conn.commit()
        rowid = c.lastrowid
        conn.close()
        return rowid

def list_snippets(limit=50):
    with _lock:
        conn = _get_conn()
        c = conn.cursor()
        c.execute("SELECT * FROM snippets ORDER BY id DESC LIMIT ?", (limit,))
        rows = [dict(r) for r in c.fetchall()]
        conn.close()
        return rows
