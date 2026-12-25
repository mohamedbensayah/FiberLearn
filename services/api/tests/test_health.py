from fastapi.testclient import TestClient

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
