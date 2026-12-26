from fastapi.testclient import TestClient

from app import database
from app.database import DatabaseUnavailable
from app.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_database_health_endpoint_success(monkeypatch) -> None:
    monkeypatch.setattr(
        "app.main.check_database_connection",
        lambda: {
            "status": "ok",
            "database": "fiberlearn",
            "projects_table": "present",
        },
    )
    response = client.get("/api/v1/health/database")
    assert response.status_code == 200
    assert response.json()["projects_table"] == "present"


def test_database_health_endpoint_unavailable(monkeypatch) -> None:
    def unavailable():
        raise DatabaseUnavailable("Database unavailable")

    monkeypatch.setattr("app.main.check_database_connection", unavailable)
    response = client.get("/api/v1/health/database")
    assert response.status_code == 503


def test_database_health_degrades_when_revision_table_is_missing(monkeypatch) -> None:
    class FakeCursor:
        def __enter__(self):
            return self
        def __exit__(self, *_):
            return False
        def execute(self, query, params=None):
            self.query = query
        def fetchone(self):
            return {"projects_present": True, "revisions_present": False, "migrations_present": True}
        def fetchall(self):
            return [{"version": "0001_cloud_project_storage"}]

    class FakeConnection:
        def __enter__(self):
            return self
        def __exit__(self, *_):
            return False
        def cursor(self):
            return FakeCursor()

    monkeypatch.setattr(database, "connect_database", lambda: FakeConnection())
    result = database.check_database_connection()
    assert result["status"] == "degraded"
    assert result["projects_table"] == "present"
    assert result["project_revisions_table"] == "missing"
    assert result["migrations_table"] == "present"
    assert result["migrations"] == "applied"


def test_database_health_degrades_when_migration_registry_is_missing(monkeypatch) -> None:
    class FakeCursor:
        def __enter__(self):
            return self
        def __exit__(self, *_):
            return False
        def execute(self, query, params=None):
            pass
        def fetchone(self):
            return {"projects_present": True, "revisions_present": True, "migrations_present": False}
        def fetchall(self):
            raise AssertionError("Must not query a missing migration registry")

    class FakeConnection:
        def __enter__(self):
            return self
        def __exit__(self, *_):
            return False
        def cursor(self):
            return FakeCursor()

    monkeypatch.setattr(database, "connect_database", lambda: FakeConnection())
    result = database.check_database_connection()
    assert result["status"] == "degraded"
    assert result["migrations_table"] == "missing"
    assert result["migrations"] == "pending"
