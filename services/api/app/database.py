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
    """Check every required project table and all shipped migrations."""
    try:
        with connect_database() as connection, connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    to_regclass('app.projects') IS NOT NULL AS projects_present,
                    to_regclass('app.project_revisions') IS NOT NULL AS revisions_present,
                    to_regclass('app.schema_migrations') IS NOT NULL AS migrations_present
                """
            )
            tables = cursor.fetchone()
            applied: set[str] = set()
            if tables["migrations_present"]:
                cursor.execute("SELECT version FROM app.schema_migrations")
                applied = {row["version"] for row in cursor.fetchall()}
    except (DatabaseUnavailable, psycopg.Error) as exc:
        raise DatabaseUnavailable("Database connection failed") from exc

    pending = {path.stem for path in MIGRATIONS_DIR.glob("*.sql")} - applied
    required_tables_present = all(
        tables[key]
        for key in ("projects_present", "revisions_present", "migrations_present")
    )
    ready = required_tables_present and not pending

    return {
        "status": "ok" if ready else "degraded",
        "projects_table": "present" if tables["projects_present"] else "missing",
        "project_revisions_table": (
            "present" if tables["revisions_present"] else "missing"
        ),
        "migrations_table": "present" if tables["migrations_present"] else "missing",
        "migrations": "pending" if pending else "applied",
    }
