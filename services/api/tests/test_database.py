"""Tests against a real PostgreSQL. Use only a disposable local test database."""

import os
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import parse_qs, urlsplit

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


def is_disposable_test_database_url(value: str | None) -> bool:
    """Accept only a loopback PostgreSQL URL for the dedicated test database."""
    if not value:
        return False
    try:
        parsed = urlsplit(value)
        query_keys = set(parse_qs(parsed.query, keep_blank_values=True))
        port = parsed.port
        database_name = parsed.path.lstrip("/")
    except ValueError:
        return False

    # libpq URI query parameters can override connection routing. Reject them.
    routing_overrides = {"host", "hostaddr", "port", "dbname", "service", "servicefile"}
    return (
        parsed.scheme in {"postgres", "postgresql"}
        and parsed.hostname in {"localhost", "127.0.0.1", "::1"}
        and port in {None, 5432}
        and database_name == "fiberlearn_test"
        and not (query_keys & routing_overrides)
    )


@pytest.fixture
def database(monkeypatch):
    # This fixture drops the app schema. Opt-in alone is not enough: also enforce
    # a loopback host and a dedicated database name before opening the connection.
    if not TEST_DATABASE_URL:
        pytest.skip("TEST_DATABASE_URL is not set")
    if os.environ.get("FIBERLEARN_ALLOW_DESTRUCTIVE_TEST_DATABASE") != "1":
        pytest.skip(
            "Set FIBERLEARN_ALLOW_DESTRUCTIVE_TEST_DATABASE=1 "
            "for a disposable test database"
        )
    if not is_disposable_test_database_url(TEST_DATABASE_URL):
        pytest.fail(
            "Refusing destructive tests: TEST_DATABASE_URL must target the local "
            "fiberlearn_test database on port 5432."
        )

    monkeypatch.setenv("DATABASE_URL", TEST_DATABASE_URL)
    with connect_database() as connection:
        connection.execute("DROP SCHEMA IF EXISTS app CASCADE")
    yield
    app.dependency_overrides.clear()


@pytest.mark.parametrize(
    "url",
    [
        "postgresql://postgres:secret@db.example.com:5432/fiberlearn_test",
        "postgresql://postgres:secret@127.0.0.1:5432/postgres",
        "postgresql://postgres:secret@127.0.0.1:6543/fiberlearn_test",
        "postgresql://postgres:secret@127.0.0.1:5432/fiberlearn_test?host=db.example.com",
        "postgresql://postgres:secret@127.0.0.1:5432/fiberlearn_test?dbname=postgres",
        "not a database URL",
    ],
)
def test_disposable_database_guard_rejects_unsafe_urls(url):
    assert not is_disposable_test_database_url(url)


@pytest.mark.parametrize(
    "url",
    [
        "postgresql://postgres:secret@127.0.0.1:5432/fiberlearn_test",
        "postgres://postgres:secret@localhost/fiberlearn_test",
        "postgresql://postgres:secret@[::1]:5432/fiberlearn_test",
    ],
)
def test_disposable_database_guard_accepts_local_test_urls(url):
    assert is_disposable_test_database_url(url)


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
    # The original migration is safe to run against an existing schema.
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
