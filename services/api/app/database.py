import os

import psycopg


class DatabaseUnavailable(Exception):
    """Raised when the configured database cannot be reached."""


def check_database_connection() -> dict[str, str]:
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise DatabaseUnavailable("DATABASE_URL is not configured")

    try:
        with (
            psycopg.connect(database_url, connect_timeout=5) as connection,
            connection.cursor() as cursor,
        ):
            cursor.execute(
                "SELECT current_database(), "
                "to_regclass('app.projects') IS NOT NULL"
            )
            database_name, projects_table_exists = cursor.fetchone()
    except psycopg.Error as exc:
        raise DatabaseUnavailable("Database connection failed") from exc

    return {
        "status": "ok",
        "database": database_name,
        "projects_table": "present" if projects_table_exists else "missing",
    }
