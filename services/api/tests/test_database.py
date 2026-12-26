"""Tests against a real PostgreSQL. Set TEST_DATABASE_URL to a disposable database."""

import os
from concurrent.futures import ThreadPoolExecutor

import psycopg
import pytest
from fastapi.testclient import TestClient

from app import limits
from app.auth import require_user
from app.database import connect_database
from app.main import app
from app.migrate import MIGRATIONS_DIR, migrate
from app.projects import MAX_PROJECTS_PER_USER

TEST_DATABASE_URL = os.environ.get("TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(not TEST_DATABASE_URL, reason="TEST_DATABASE_URL is not set")


@pytest.fixture
def database(monkeypatch):
    # This fixture drops the app schema. Require an explicit opt-in so a
    # mistaken TEST_DATABASE_URL cannot destroy a developer's or production database.
    if os.environ.get("FIBERLEARN_ALLOW_DESTRUCTIVE_TEST_DATABASE") != "1":
        pytest.skip(
            "Set FIBERLEARN_ALLOW_DESTRUCTIVE_TEST_DATABASE=1 "
            "for a disposable test database"
        )
    monkeypatch.setenv("DATABASE_URL", TEST_DATABASE_URL)
    with connect_database() as connection:
        connection.execute("DROP SCHEMA IF EXISTS app CASCADE")
    yield
    app.dependency_overrides.clear()


@pytest.fixture
def client(database, monkeypatch):
    monkeypatch.setattr(limits, "WRITES_PER_WINDOW", 10_000)
    monkeypatch.setattr(limits, "READS_PER_WINDOW", 10_000)
    with connect_database() as connection:
        migrate(connection)
    user = {"sub": "user-a"}
    app.dependency_overrides[require_user] = lambda: user
    return TestClient(app), user


def run_migrations(_=None):
    with connect_database() as connection:
        return migrate(connection)


def test_migrations_are_idempotent_under_concurrency(database):
    with ThreadPoolExecutor(4) as pool:
        results = list(pool.map(run_migrations, range(4)))
    assert sorted(len(applied) for applied in results) == [0, 0, 0, 1]
    assert run_migrations() == []


def test_migration_keeps_data_in_an_existing_schema(database):
    # Production was created by running 0001 by hand.
    with connect_database() as connection:
        connection.execute((MIGRATIONS_DIR / "0001_cloud_project_storage.sql").read_text("utf-8"))
        connection.execute(
            "INSERT INTO app.projects (owner_subject, slug, name) VALUES ('a', 's', 'kept')"
        )
    assert run_migrations() == []
    with connect_database() as connection:
        assert connection.execute("SELECT name FROM app.projects").fetchone()["name"] == "kept"


def test_failed_migration_applies_nothing(database, tmp_path):
    (tmp_path / "0001_ok.sql").write_text("CREATE TABLE app.partial (id int);")
    (tmp_path / "0002_broken.sql").write_text("SELECT no_such_column;")
    with pytest.raises(psycopg.errors.UndefinedColumn), connect_database() as connection:
        migrate(connection, tmp_path)
    with connect_database() as connection:
        row = connection.execute("SELECT to_regclass('app.partial') AS t").fetchone()
    assert row["t"] is None


def test_concurrent_creations_cannot_exceed_the_limit(client):
    api, _ = client
    for index in range(MAX_PROJECTS_PER_USER - 2):
        assert api.post("/api/v1/projects", json={"name": f"p{index}"}).status_code == 201
    with ThreadPoolExecutor(8) as pool:
        codes = list(
            pool.map(
                lambda i: api.post("/api/v1/projects", json={"name": f"race{i}"}).status_code,
                range(8),
            )
        )
    assert sorted(codes) == [201, 201] + [403] * 6
    assert len(api.get("/api/v1/projects?limit=100").json()["items"]) == MAX_PROJECTS_PER_USER


def test_concurrent_updates_from_one_revision_have_one_winner(client):
    api, _ = client
    url = f"/api/v1/projects/{api.post('/api/v1/projects', json={'name': 'p'}).json()['id']}"
    assert api.patch(url, json={"name": "no revision"}).status_code == 422
    with ThreadPoolExecutor(8) as pool:
        responses = list(
            pool.map(
                lambda i: api.patch(url, json={"name": f"v{i}", "expected_revision": 1}), range(8)
            )
        )
    assert sorted(r.status_code for r in responses) == [200] + [409] * 7
    conflict = next(r for r in responses if r.status_code == 409)
    assert conflict.json()["detail"]["current_revision"] == 2
    assert api.get(url).json()["current_revision"] == 2


def test_another_account_cannot_touch_a_project(client):
    api, user = client
    url = f"/api/v1/projects/{api.post('/api/v1/projects', json={'name': 'mine'}).json()['id']}"
    user["sub"] = "user-b"
    assert api.get("/api/v1/projects").json()["items"] == []
    assert api.get(url).status_code == 404
    assert api.patch(url, json={"name": "x", "expected_revision": 1}).status_code == 404
    assert api.get(f"{url}/revisions").status_code == 404
    assert api.get(f"{url}/revisions/1").status_code == 404
    assert api.delete(url).status_code == 404
    user["sub"] = "user-a"
    assert api.get(url).json()["name"] == "mine"
    assert api.delete(url).status_code == 204
    assert api.get(url).status_code == 404


def test_readiness_follows_the_schema(database, monkeypatch):
    monkeypatch.setenv("NEON_AUTH_BASE_URL", "https://auth.example/db/auth")
    monkeypatch.setenv("NEON_AUTH_JWKS_URL", "https://auth.example/jwks.json")
    api = TestClient(app)
    before = api.get("/api/v1/health/ready")
    assert (before.status_code, before.json()["database"]) == (503, "degraded")
    run_migrations()
    after = api.get("/api/v1/health/ready")
    assert (after.status_code, after.json()["status"]) == (200, "ready")
