from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi.testclient import TestClient
from jwt.exceptions import PyJWKClientConnectionError

from app import auth, limits
from app.auth import AuthServiceUnavailable, InvalidNeonToken, require_user
from app.limits import MAX_REQUEST_BYTES, RateLimiter
from app.main import app
from app.projects import get_project_store

KEY = Ed25519PrivateKey.generate()


@pytest.fixture(autouse=True)
def neon(monkeypatch):
    monkeypatch.setenv("NEON_AUTH_BASE_URL", "https://auth.example/db/auth")
    monkeypatch.setenv("NEON_AUTH_JWKS_URL", "https://auth.example/jwks.json")
    monkeypatch.delenv("NEON_AUTH_AUDIENCE", raising=False)
    fake = SimpleNamespace(
        get_signing_key_from_jwt=lambda token: SimpleNamespace(key=KEY.public_key())
    )
    monkeypatch.setattr(auth, "get_jwks_client", lambda url: fake)
    yield
    app.dependency_overrides.clear()


def token(key=KEY, algorithm="EdDSA", **changes):
    claims = {
        "iss": "https://auth.example",
        "sub": "user-1",
        "exp": datetime.now(UTC) + timedelta(minutes=5),
        **changes,
    }
    claims = {name: value for name, value in claims.items() if value is not None}
    return jwt.encode(claims, key, algorithm=algorithm)


@pytest.mark.parametrize(
    "bad",
    [
        {"exp": datetime.now(UTC) - timedelta(seconds=1)},
        {"exp": None},
        {"iss": "https://attacker.example"},
        {"sub": None},
        {"sub": "  "},
        {"key": Ed25519PrivateKey.generate()},
        {"key": "a-shared-secret-of-at-least-32-bytes!!", "algorithm": "HS256"},
    ],
)
def test_bad_tokens_are_rejected(bad):
    with pytest.raises(InvalidNeonToken):
        auth.verify_neon_token(token(**bad))


def test_audience_is_enforced_when_configured(monkeypatch):
    monkeypatch.setenv("NEON_AUTH_AUDIENCE", "fiberlearn")
    assert auth.verify_neon_token(token(aud="fiberlearn")) == {"sub": "user-1"}
    for bad in (token(), token(aud="other")):
        with pytest.raises(InvalidNeonToken):
            auth.verify_neon_token(bad)


def test_jwks_outage_is_service_unavailable(monkeypatch):
    def fail(_):
        raise PyJWKClientConnectionError("down")

    monkeypatch.setattr(
        auth, "get_jwks_client", lambda url: SimpleNamespace(get_signing_key_from_jwt=fail)
    )
    with pytest.raises(AuthServiceUnavailable):
        auth.verify_neon_token(token())


@pytest.mark.parametrize(
    "method,path",
    [
        ("GET", ""),
        ("POST", ""),
        ("GET", "/{id}"),
        ("PATCH", "/{id}"),
        ("DELETE", "/{id}"),
        ("GET", "/{id}/revisions"),
        ("GET", "/{id}/revisions/1"),
    ],
)
def test_every_project_endpoint_requires_credentials(method, path):
    url = "/api/v1/projects" + path.format(id="d3a3b920-8f8b-4ea3-93b5-43d3c00b7a11")
    assert TestClient(app).request(method, url, json={}).status_code == 401


def test_rate_limit_window():
    now = [0.0]
    limiter = RateLimiter(clock=lambda: now[0])
    assert [limiter.retry_after(("a", "write"), 2) for _ in range(3)] == [0, 0, 60]
    assert limiter.retry_after(("b", "write"), 2) == 0
    now[0] = 61
    assert limiter.retry_after(("a", "write"), 2) == 0


def test_api_returns_429_with_retry_after(monkeypatch):
    monkeypatch.setattr(limits, "limiter", RateLimiter())
    monkeypatch.setattr(limits, "READS_PER_WINDOW", 1)
    app.dependency_overrides[require_user] = lambda: {"sub": "user-a"}
    store = SimpleNamespace(list_projects=lambda *args: [])
    app.dependency_overrides[get_project_store] = lambda: store
    api = TestClient(app)
    assert api.get("/api/v1/projects").status_code == 200
    limited = api.get("/api/v1/projects")
    assert limited.status_code == 429
    assert int(limited.headers["Retry-After"]) >= 1


@pytest.mark.parametrize("chunked", [False, True])
def test_oversized_bodies_are_rejected(chunked):
    body = b"x" * (MAX_REQUEST_BYTES + 1)
    content = iter([body[:500_000], body[500_000:]]) if chunked else body
    response = TestClient(app).post("/api/v1/projects", content=content)
    assert response.status_code == 413


def test_readiness_reports_missing_configuration(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("NEON_AUTH_BASE_URL")
    response = TestClient(app).get("/api/v1/health/ready")
    assert response.status_code == 503
    assert response.json() == {
        "status": "not_ready",
        "database": "unavailable",
        "auth": "not_configured",
    }
