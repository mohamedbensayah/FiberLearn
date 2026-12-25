import os
from functools import lru_cache
from typing import Annotated
from urllib.parse import urlsplit

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from jwt.exceptions import (
    InvalidTokenError,
    PyJWKClientConnectionError,
    PyJWKClientError,
)

bearer_scheme = HTTPBearer(auto_error=False)


class AuthServiceUnavailable(Exception):
    pass


class InvalidNeonToken(Exception):
    pass


@lru_cache(maxsize=4)
def get_jwks_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url, cache_keys=True)


def verify_neon_token(token: str) -> dict:
    base_url = os.getenv("NEON_AUTH_BASE_URL", "")
    jwks_url = os.getenv("NEON_AUTH_JWKS_URL", "")

    parsed = urlsplit(base_url)
    jwks_parsed = urlsplit(jwks_url)

    if (
        parsed.scheme != "https"
        or not parsed.netloc
        or not jwks_parsed.scheme == "https"
        or not jwks_parsed.netloc
    ):
        raise AuthServiceUnavailable

    issuer = f"{parsed.scheme}://{parsed.netloc}"

    try:
        signing_key = get_jwks_client(jwks_url).get_signing_key_from_jwt(token)
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["EdDSA"],
            issuer=issuer,
            options={
                "verify_aud": False,
                "require": ["exp", "iss", "sub"],
            },
        )
    except PyJWKClientConnectionError as exc:
        raise AuthServiceUnavailable from exc
    except (InvalidTokenError, PyJWKClientError, ValueError, TypeError) as exc:
        raise InvalidNeonToken from exc

    subject = payload.get("sub")
    if not isinstance(subject, str) or not subject.strip():
        raise InvalidNeonToken

    return {"sub": subject}


def require_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(bearer_scheme)
    ],
) -> dict[str, str]:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        return verify_neon_token(credentials.credentials)
    except AuthServiceUnavailable:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable",
        ) from None
    except InvalidNeonToken:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from None
