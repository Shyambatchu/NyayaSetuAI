"""The app must start on hosts whose Python cannot load SQLite extensions
(Render's Python: 'sqlite3.Connection' object has no attribute 'enable_load_extension')."""

import sqlite3

from database.schema import apply_schema as apply_mod
from database.seeds.load_corpus import load_corpus
from database.sqlite_ext import strip_vec0_tables, try_load_vec


class NoExtensionConnection:
    """Stands in for a sqlite3 connection built without extension loading."""


def test_try_load_vec_returns_false_without_extension_support():
    assert try_load_vec(NoExtensionConnection()) is False


def test_strip_vec0_tables_removes_only_vector_tables():
    schema = (
        "CREATE TABLE a (id TEXT);\n"
        "CREATE VIRTUAL TABLE a_vec USING vec0(id TEXT PRIMARY KEY, embedding float[384]);\n"
        "CREATE VIRTUAL TABLE a_fts USING fts5(content);\n"
    )
    out = strip_vec0_tables(schema)
    assert "vec0" not in out
    assert "CREATE TABLE a (id TEXT);" in out
    assert "USING fts5" in out


def test_schema_and_corpus_load_without_sqlite_vec(tmp_path, monkeypatch):
    monkeypatch.setattr(apply_mod, "try_load_vec", lambda conn: False)
    db = tmp_path / "noext.db"
    apply_mod.apply_schema(db)
    assert load_corpus(db) == 18

    conn = sqlite3.connect(db)
    tables = {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}
    assert "legal_chunks" in tables and "legal_chunks_fts" in tables
    assert "legal_chunks_vec" not in tables
    hits = conn.execute(
        "SELECT count(*) FROM legal_chunks_fts WHERE legal_chunks_fts MATCH 'murder'"
    ).fetchone()[0]
    assert hits >= 1
    conn.close()
