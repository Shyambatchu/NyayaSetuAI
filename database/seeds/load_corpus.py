"""Load database/seeds/corpus.json into the SQLite database (idempotent upsert by id).

Runs at every backend startup, so the corpus is restored even on hosts whose
filesystem resets on restart (Render free tier). Safe to re-run: rows are
upserted, never deleted, so citations already stored against a chunk stay valid.

Usage:
    python database/seeds/load_corpus.py [path/to/db.sqlite3]
"""

import json
import sqlite3
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from database.sqlite_ext import try_load_vec  # noqa: E402

CORPUS_FILE = Path(__file__).resolve().with_name("corpus.json")
DEFAULT_DB_PATH = REPO_ROOT / "storage" / "vidhiverse.db"


def _upsert(conn: sqlite3.Connection, table: str, row: dict) -> None:
    cols = list(row)
    placeholders = ", ".join(f":{c}" for c in cols)
    updates = ", ".join(f"{c} = excluded.{c}" for c in cols if c != "id")
    conn.execute(
        f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({placeholders}) "
        f"ON CONFLICT(id) DO UPDATE SET {updates}",
        row,
    )


def chunk_content(section: dict) -> str:
    """Searchable text: heading, the official text, and plain-language search terms.

    Citations are validated against legal_sections.text_original, never this field.
    """
    parts = [section.get("heading") or "", section["text"], section.get("keywords") or ""]
    return "\n".join(p for p in parts if p)


def load_corpus(db_path: Path, corpus_file: Path = CORPUS_FILE) -> int:
    corpus = json.loads(corpus_file.read_text(encoding="utf-8"))
    acts = {a["id"]: a for a in corpus["acts"]}

    conn = sqlite3.connect(db_path)
    try:
        try_load_vec(conn)  # optional: the corpus tables do not need it
        conn.execute("PRAGMA foreign_keys = ON;")

        for src in corpus["sources"]:
            _upsert(
                conn,
                "legal_sources",
                {
                    "id": src["id"],
                    "title": src["title"],
                    "publisher": src["publisher"],
                    "source_type": src["source_type"],
                    "jurisdiction_level": src["jurisdiction_level"],
                    "source_url": src["source_url"],
                    "last_verified_at": src.get("last_verified_at"),
                    "validation_status": src.get("validation_status", "needs_review"),
                },
            )

        # Insert acts without repealed_by first (self-reference), then set it.
        for act in acts.values():
            _upsert(
                conn,
                "legal_acts",
                {
                    "id": act["id"],
                    "act_key": act["act_key"],
                    "short_title": act["short_title"],
                    "year": act.get("year"),
                    "source_type": act["source_type"],
                    "jurisdiction_level": act["jurisdiction_level"],
                    "commencement_date": act.get("commencement_date"),
                    "effective_status": act.get("effective_status", "unknown"),
                    "repealed_on": act.get("repealed_on"),
                    "source_id": act["source_id"],
                    "validation_status": act.get("validation_status", "needs_review"),
                },
            )
        for act in acts.values():
            if act.get("repealed_by"):
                conn.execute(
                    "UPDATE legal_acts SET repealed_by_act_id = ? WHERE id = ?",
                    (act["repealed_by"], act["id"]),
                )

        for sec in corpus["sections"]:
            act = acts[sec["act_id"]]
            status = sec.get("validation_status", "needs_review")
            _upsert(
                conn,
                "legal_sections",
                {
                    "id": sec["id"],
                    "act_id": sec["act_id"],
                    "section_number": sec["number"] + (sec.get("subsection") or ""),
                    "sort_key": sec["sort_key"],
                    "heading": sec.get("heading"),
                    "text_original": sec["text"],
                    "valid_from": sec["valid_from"],
                    "valid_to": sec.get("valid_to"),
                    "effective_status": sec.get("effective_status", "unknown"),
                    "source_id": act["source_id"],
                    "last_verified_at": sec.get("last_verified_at"),
                    "validation_status": status,
                },
            )
            _upsert(
                conn,
                "legal_chunks",
                {
                    "id": f"chunk-{sec['id']}",
                    "section_id": sec["id"],
                    "source_id": act["source_id"],
                    "chunk_index": 0,
                    "subsection_ref": sec.get("subsection"),
                    "content": chunk_content(sec),
                    "jurisdiction_level": act["jurisdiction_level"],
                    "valid_from": sec["valid_from"],
                    "valid_to": sec.get("valid_to"),
                    "effective_status": sec.get("effective_status", "unknown"),
                    "validation_status": status,
                },
            )

        for c in corpus.get("concordance", []):
            _upsert(
                conn,
                "section_concordance",
                {
                    "id": c["id"],
                    "old_section_id": c["old_section_id"],
                    "new_section_id": c.get("new_section_id"),
                    "relation": c["relation"],
                    "note": c.get("note"),
                    "validation_status": c.get("validation_status", "needs_review"),
                },
            )

        conn.commit()
        return len(corpus["sections"])
    finally:
        conn.close()


if __name__ == "__main__":
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else DEFAULT_DB_PATH
    count = load_corpus(target)
    print(f"Loaded {count} sections into {target}")
