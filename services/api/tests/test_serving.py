import pytest
from fastapi.testclient import TestClient

from app import main

client = TestClient(main.app)


@pytest.fixture
def build(tmp_path, monkeypatch):
    (tmp_path / "assets").mkdir()
    (tmp_path / "index.html").write_text("<!doctype html>")
    (tmp_path / "assets" / "app-abc.js").write_text("export {}")
    monkeypatch.setattr(main, "WEB_DIST", tmp_path)


def test_pages_carry_security_headers_and_are_revalidated(build) -> None:
    for path in ("/", "/network"):
        response = client.get(path)
        assert response.status_code == 200
        assert response.headers["cache-control"] == "no-cache"
        assert response.headers["x-content-type-options"] == "nosniff"
        assert response.headers["x-frame-options"] == "DENY"
        assert "max-age" in response.headers["strict-transport-security"]


def test_hashed_assets_are_cached_and_missing_ones_are_404(build) -> None:
    found = client.get("/assets/app-abc.js")
    assert "immutable" in found.headers["cache-control"]
    missing = client.get("/assets/old-xyz.js")
    assert missing.status_code == 404
    assert "immutable" not in missing.headers["cache-control"]


def test_api_responses_are_not_stored() -> None:
    assert client.get("/api/v1/health").headers["cache-control"] == "no-store"
