import os

import psycopg
from psycopg.rows import dict_row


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
    try:
        with connect_database() as connection, connection.cursor() as cursor:
            cursor.execute(
                "SELECT current_database() AS database_name, "
                "to_regclass('app.projects') IS NOT NULL AS projects_table_exists"
            )
            row = cursor.fetchone()
            database_name = row["database_name"]
            projects_table_exists = row["projects_table_exists"]
    except (DatabaseUnavailable, psycopg.Error) as exc:
        raise DatabaseUnavailable("Database connection failed") from exc

    return {
        "status": "ok",
        "database": database_name,
        "projects_table": "present" if projects_table_exists else "missing",
    }
