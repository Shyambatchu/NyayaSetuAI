"""Optional sqlite-vec loading.

Vector search is not used by the current build (retrieval is keyword-based), so the
extension is loaded when the platform allows it and skipped otherwise. Some hosted
Python builds (e.g. pyenv defaults on PaaS hosts) are compiled without SQLite
extension loading, and the app must still start there.
"""

import re
import sqlite3

_VEC0_TABLE = re.compile(r"^CREATE VIRTUAL TABLE \w+ USING vec0\(.*?\);[ \t]*$", re.M)


def try_load_vec(conn: sqlite3.Connection) -> bool:
    """Load sqlite-vec into a sqlite3 connection. Returns False if it can't be loaded."""
    try:
        import sqlite_vec

        conn.enable_load_extension(True)
        sqlite_vec.load(conn)
        conn.enable_load_extension(False)
        return True
    except Exception:  # noqa: BLE001 -- AttributeError, OperationalError, ImportError...
        return False


def strip_vec0_tables(schema_sql: str) -> str:
    """Drop the (unused) vec0 virtual tables from the schema when sqlite-vec is unavailable."""
    return _VEC0_TABLE.sub("-- skipped: sqlite-vec not available on this host", schema_sql)
