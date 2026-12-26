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
PON_CASES = json.loads(
    (Path(__file__).resolve().parents[3] / "packages/design-contract/pon-cases.json").read_text("utf-8")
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


def pon_document():
    return {
        "kind": "fiberlearn-branched-pon",
        "design": {
            "name": "PON acceptance tree",
            "txPowerDbm": 3.0,
            "requiredMarginDb": 3.0,
            "nodes": [
                {"id": "olt", "kind": "olt", "label": "OLT"},
                {"id": "s1", "kind": "splitter", "label": "Splitter 1:4", "ratio": 4, "excessLossDb": 1.2},
                {"id": "ont1", "kind": "ont", "label": "ONT 001", "sensitivityDbm": -27.0},
                {"id": "ont2", "kind": "ont", "label": "ONT 002", "sensitivityDbm": -27.0},
            ],
            "links": [
                {"id": "l1", "from": "olt", "to": "s1", "segment": "feeder", "lengthKm": 5.0,
                 "attenuationDbKm": 0.25, "connectorCount": 2, "connectorLossDb": 0.3,
                 "spliceCount": 4, "spliceLossDb": 0.1, "otherLossDb": 0.0},
                {"id": "l2", "from": "s1", "to": "ont1", "segment": "drop", "lengthKm": 0.5,
                 "attenuationDbKm": 0.25, "connectorCount": 2, "connectorLossDb": 0.3,
                 "spliceCount": 1, "spliceLossDb": 0.1, "otherLossDb": 0.0},
                {"id": "l3", "from": "s1", "to": "ont2", "segment": "drop", "lengthKm": 0.8,
                 "attenuationDbKm": 0.25, "connectorCount": 2, "connectorLossDb": 0.3,
                 "spliceCount": 1, "spliceLossDb": 0.1, "otherLossDb": 0.0},
            ],
        },
    }


def test_contract_accepts_branched_pon_document():
    validate_project_document(pon_document())


def test_contract_rejects_branched_pon_document_with_unreachable_node():
    invalid = pon_document()
    invalid["design"]["nodes"].append(
        {"id": "ont3", "kind": "ont", "label": "ONT 003", "sensitivityDbm": -27.0}
    )
    with pytest.raises(ValueError, match="exactly one parent"):
        validate_project_document(invalid)


def test_api_accepts_branched_pon_document():
    class Store:
        def create_project(self, owner_subject, payload):
            return {
                "id": "pon-project-test",
                "name": payload.name,
                "document": payload.document,
                "current_revision": 1,
            }

    app.dependency_overrides[require_user] = lambda: {"sub": "user-a"}
    app.dependency_overrides[get_project_store] = lambda: Store()
    try:
        response = TestClient(app).post(
            "/api/v1/projects",
            json={"name": "PON cloud project", "document": pon_document(), "schema_version": 1},
        )
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 201
    assert response.json()["current_revision"] == 1
    assert response.json()["document"]["kind"] == "fiberlearn-branched-pon"


def test_branched_pon_splitter_accepts_exact_capacity():
    doc = pon_document()
    design = doc["design"]
    for index in (3, 4):
        node_id = f"ont{index}"
        design["nodes"].append(
            {"id": node_id, "kind": "ont", "label": f"ONT {index:03d}", "sensitivityDbm": -27.0}
        )
        link = dict(design["links"][1])
        link.update({"id": f"l-extra-{index}", "to": node_id})
        design["links"].append(link)
    validate_project_document(doc)


def test_branched_pon_splitter_rejects_capacity_overflow():
    doc = pon_document()
    design = doc["design"]
    for index in (3, 4, 5):
        node_id = f"ont{index}"
        design["nodes"].append(
            {"id": node_id, "kind": "ont", "label": f"ONT {index:03d}", "sensitivityDbm": -27.0}
        )
        link = dict(design["links"][1])
        link.update({"id": f"l-overflow-{index}", "to": node_id})
        design["links"].append(link)
    with pytest.raises(ValueError, match="Splitter capacity exceeded"):
        validate_project_document(doc)


@pytest.mark.parametrize("name,case", PON_CASES["valid"].items())
def test_shared_pon_contract_accepts(name, case):
    validate_project_document(case)


@pytest.mark.parametrize("name,case", PON_CASES["invalid"].items())
def test_shared_pon_contract_rejects(name, case):
    with pytest.raises(ValueError):
        validate_project_document(case)
