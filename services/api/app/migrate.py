"""Apply pending SQL migrations: ``python -m app.migrate`` (reads DATABASE_URL).

The whole run is one transaction holding an advisory lock: concurrent runs wait for
each other, and a failure leaves the database unchanged. Migration files must not
contain BEGIN/COMMIT or statements that cannot run inside a transaction.
"""

import sys
from pathlib import Path

import psycopg

from app.database import DatabaseUnavailable, connect_database

MIGRATIONS_DIR = Path(__file__).resolve().parents[1] / "migrations"
LOCK_KEY = 4_610_001  # arbitrary, unique to FiberLearn migrations


def migrate(connection: psycopg.Connection, directory: Path = MIGRATIONS_DIR) -> list[str]:
    applied: list[str] = []
    with connection.transaction():
        connection.execute("SELECT pg_advisory_xact_lock(%s)", (LOCK_KEY,))
        connection.execute("CREATE SCHEMA IF NOT EXISTS app")
        connection.execute(
            "CREATE TABLE IF NOT EXISTS app.schema_migrations ("
            "version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())"
        )
        rows = connection.execute("SELECT version FROM app.schema_migrations").fetchall()
        done = {row["version"] for row in rows}
        for path in sorted(directory.glob("*.sql")):
            if path.stem in done:
                continue
            connection.execute(path.read_text(encoding="utf-8"))
            connection.execute(
                "INSERT INTO app.schema_migrations (version) VALUES (%s) "
                "ON CONFLICT (version) DO NOTHING",
                (path.stem,),
            )
            applied.append(path.stem)
    return applied


def main() -> int:
    try:
        with connect_database() as connection:
            applied = migrate(connection)
    except DatabaseUnavailable as exc:
        print(f"Migration failed: {exc}", file=sys.stderr)
        return 1
    except psycopg.Error as exc:
        # SQLSTATE only: driver messages can echo connection details or row data.
        print(f"Migration failed (SQLSTATE {exc.sqlstate}); nothing was applied.", file=sys.stderr)
        return 1
    print(f"Applied: {', '.join(applied)}" if applied else "Database is up to date.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
