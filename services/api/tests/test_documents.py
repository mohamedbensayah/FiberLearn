import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.auth import require_user
from app.documents import validate_project_document
from app.main import app
from app.projects import get_project_store

CASES = json.loads(
    (Path(__file__).resolve().parents[3] / "packages/design-contract/cases.json").read_text("utf-8")
)


def document(design):
    return {"kind": "fiberlearn-network-design", "design": design}


@pytest.mark.parametrize("name", CASES["valid"])
def test_contract_accepts(name):
    validate_project_document(document(CASES["valid"][name]))


@pytest.mark.parametrize("name", CASES["invalid"])
def test_contract_rejects(name):
    with pytest.raises(ValueError):
        validate_project_document(document(CASES["invalid"][name]))


@pytest.mark.parametrize(
    "body",
    [
        '{"name":"x","document":{"kind":"unknown"}}',
        '{"name":"x","document":{"length_km":1}}',
        '{"name":"x","document":{},"schema_version":2}',
        '{"name":"x","document":{"kind":"fiberlearn-network-design","design":{"lengthKm":NaN}}}',
    ],
)
def test_api_rejects_unsupported_documents_with_422(body):
    app.dependency_overrides[require_user] = lambda: {"sub": "user-a"}
    app.dependency_overrides[get_project_store] = lambda: None
    try:
        response = TestClient(app, raise_server_exceptions=False).post(
            "/api/v1/projects", content=body, headers={"Content-Type": "application/json"}
        )
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 422


PON_CASES = json.loads(
    (Path(__file__).resolve().parents[3] / "packages/design-contract/pon-cases.json").read_text(
        "utf-8"
    )
)


def pon(design):
    return {"kind": "fiberlearn-pon-topology", "design": design}


@pytest.mark.parametrize("name", PON_CASES["valid"])
def test_pon_contract_accepts(name):
    validate_project_document(pon(PON_CASES["valid"][name]))


@pytest.mark.parametrize("name", PON_CASES["invalid"])
def test_pon_contract_rejects(name):
    with pytest.raises(ValueError):
        validate_project_document(pon(PON_CASES["invalid"][name]))
