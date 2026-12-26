from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

import jwt
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi.testclient import TestClient

from app import auth
from app.auth import AuthServiceUnavailable, InvalidNeonToken
from app.main import app

client = TestClient(app)


def test_auth_me_requires_bearer() -> None:
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_auth_me_accepts_verified_user(monkeypatch) -> None:
    monkeypatch.setattr(auth, "verify_neon_token", lambda token: {"sub": "user-123"})
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer valid-token"},
    )
    assert response.status_code == 200
    assert response.json() == {"user_id": "user-123"}


def test_auth_me_rejects_invalid_token(monkeypatch) -> None:
    def reject(token: str) -> dict:
        raise InvalidNeonToken

    monkeypatch.setattr(auth, "verify_neon_token", reject)
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid-token"},
    )
    assert response.status_code == 401


def test_auth_me_returns_503_when_auth_is_unavailable(monkeypatch) -> None:
    def unavailable(token: str) -> dict:
        raise AuthServiceUnavailable

    monkeypatch.setattr(auth, "verify_neon_token", unavailable)
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer token"},
    )
    assert response.status_code == 503


def test_verify_neon_token_accepts_valid_ed25519_token(monkeypatch) -> None:
    private_key = Ed25519PrivateKey.generate()
    token = jwt.encode(
        {
            "iss": "https://auth.example",
            "aud": "https://auth.example",
            "sub": "user-123",
            "exp": datetime.now(UTC) + timedelta(minutes=5),
        },
        private_key,
        algorithm="EdDSA",
    )

    class FakeJwkClient:
        def get_signing_key_from_jwt(self, supplied_token: str):
            assert supplied_token == token
            return SimpleNamespace(key=private_key.public_key())

    monkeypatch.setenv("NEON_AUTH_BASE_URL", "https://auth.example/db/auth")
    monkeypatch.setenv(
        "NEON_AUTH_JWKS_URL",
        "https://auth.example/db/auth/.well-known/jwks.json",
    )
    monkeypatch.setattr(auth, "get_jwks_client", lambda url: FakeJwkClient())

    assert auth.verify_neon_token(token) == {"sub": "user-123"}
