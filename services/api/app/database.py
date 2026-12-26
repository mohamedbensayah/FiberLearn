import os
from pathlib import Path

import psycopg
from psycopg.rows import dict_row

MIGRATIONS_DIR = Path(__file__).resolve().parents[1] / "migrations"


class DatabaseUnavailable(Exception):
    """Raised when the configured database cannot be reached."""


def connect_database():
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise DatabaseUnavailable("DATABASE_URL is not configured")

    try:
        return psycopg.connect(
            database_url,
            connect_timeout=5,
            row_factory=dict_row,
        )
    except psycopg.Error as exc:
        raise DatabaseUnavailable("Database connection failed") from exc


def check_database_connection() -> dict[str, str]:
    """Check that the project tables exist and every shipped migration is applied."""
    try:
        with connect_database() as connection, connection.cursor() as cursor:
            cursor.execute("SELECT to_regclass('app.projects') IS NOT NULL AS present")
            present = cursor.fetchone()["present"]
            applied: set[str] = set()
            if present:
                cursor.execute("SELECT version FROM app.schema_migrations")
                applied = {row["version"] for row in cursor.fetchall()}
    except (DatabaseUnavailable, psycopg.Error) as exc:
        raise DatabaseUnavailable("Database connection failed") from exc

    pending = {path.stem for path in MIGRATIONS_DIR.glob("*.sql")} - applied
    return {
        "status": "ok" if present and not pending else "degraded",
        "projects_table": "present" if present else "missing",
        "migrations": "pending" if pending else "applied",
    }
