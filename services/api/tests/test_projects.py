from contextlib import nullcontext
from datetime import UTC, datetime
from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from app.auth import require_user
from app.main import app
from app.projects import (
    MAX_PROJECTS_PER_USER,
    ProjectCreate,
    ProjectLimitReached,
    ProjectStore,
    get_project_store,
)

PROJECT_ID = UUID("d3a3b920-8f8b-4ea3-93b5-43d3c00b7a11")


class FakeProjectStore:
    def __init__(self) -> None:
        self.projects: dict[str, dict] = {}

    def list_projects(self, owner_subject: str, limit: int, offset: int) -> list[dict]:
        items = [p for p in self.projects.values() if p["owner_subject"] == owner_subject]
        return [self._public(p) for p in items[offset : offset + limit]]

    def get_revision(self, owner_subject: str, project_id: UUID, revision: int) -> dict | None:
        if self.get_project(owner_subject, project_id) is None or revision != 1:
            return None
        return {"revision": 1, "document": {"kind": "test"}, "schema_version": 1}

    def get_project(self, owner_subject: str, project_id: UUID) -> dict | None:
        project = self.projects.get(str(project_id))
        if project is None or project["owner_subject"] != owner_subject:
            return None
        return self._public(project)

    def create_project(self, owner_subject: str, payload) -> dict:
        project = {
            "id": str(PROJECT_ID),
            "owner_subject": owner_subject,
            "slug": payload.slug or "fiberlearn-project-12345678",
            "name": payload.name,
            "description": payload.description,
            "document": payload.document,
            "schema_version": payload.schema_version,
            "created_at": datetime.now(UTC),
            "updated_at": datetime.now(UTC),
            "current_revision": 1,
        }
        self.projects[str(PROJECT_ID)] = project
        return self._public(project)

    def update_project(self, owner_subject: str, project_id: UUID, changes: dict) -> dict | None:
        project = self.projects.get(str(project_id))
        if project is None or project["owner_subject"] != owner_subject:
            return None
        if changes.get("expected_revision") not in (None, project["current_revision"]):
            from app.projects import RevisionConflict

            raise RevisionConflict(project["current_revision"])
        project.update({key: value for key, value in changes.items() if key != "expected_revision"})
        project["current_revision"] += 1
        project["updated_at"] = datetime.now(UTC)
        return self._public(project)

    def list_revisions(self, owner_subject: str, project_id: UUID) -> list[dict] | None:
        project = self.projects.get(str(project_id))
        if project is None or project["owner_subject"] != owner_subject:
            return None
        return [
            {
                "revision": project["current_revision"],
                "schema_version": 1,
                "created_at": project["updated_at"],
            }
        ]

    def delete_project(self, owner_subject: str, project_id: UUID) -> bool:
        project = self.projects.get(str(project_id))
        if project is None or project["owner_subject"] != owner_subject:
            return False
        del self.projects[str(project_id)]
        return True

    @staticmethod
    def _public(project: dict) -> dict:
        result = {key: value for key, value in project.items() if key != "owner_subject"}
        document = result.get("document")
        result.setdefault("kind", document.get("kind") if isinstance(document, dict) else None)
        return result


@pytest.fixture

def project_client():
    store = FakeProjectStore()
    current_user = {"sub": "user-a"}
    app.dependency_overrides[get_project_store] = lambda: store
    app.dependency_overrides[require_user] = lambda: current_user
    client = TestClient(app)
    yield client, store, current_user
    app.dependency_overrides.clear()


def test_projects_require_authentication() -> None:
    response = TestClient(app).get("/api/v1/projects")
    assert response.status_code == 401


def test_create_project_uses_verified_owner_and_rejects_owner_override(project_client) -> None:
    client, store, _ = project_client
    response = client.post(
        "/api/v1/projects",
        json={
            "name": "FTTH field design",
            "document": {},
            "owner_subject": "attacker-controlled-owner",
        },
    )
    assert response.status_code == 422
    assert store.projects == {}

    response = client.post(
        "/api/v1/projects",
        json={"name": "FTTH field design"},
    )
    assert response.status_code == 201
    assert response.json()["current_revision"] == 1
    assert "owner_subject" not in response.json()
    assert store.projects[str(PROJECT_ID)]["owner_subject"] == "user-a"


def test_project_cannot_be_read_by_another_user(project_client) -> None:
    client, _, current_user = project_client
    created = client.post("/api/v1/projects", json={"name": "Private design"})
    assert created.status_code == 201

    current_user["sub"] = "user-b"
    response = client.get(f"/api/v1/projects/{PROJECT_ID}")
    assert response.status_code == 404


def test_project_patch_rejects_zero_revision(project_client) -> None:
    client, _, _ = project_client
    created = client.post("/api/v1/projects", json={"name": "Initial design"})
    assert created.status_code == 201
    response = client.patch(
        f"/api/v1/projects/{PROJECT_ID}",
        json={"name": "Invalid revision", "expected_revision": 0},
    )
    assert response.status_code == 422


def test_project_update_uses_revision_guard(project_client) -> None:
    client, _, _ = project_client
    created = client.post("/api/v1/projects", json={"name": "Initial design"})
    assert created.status_code == 201

    stale = client.patch(
        f"/api/v1/projects/{PROJECT_ID}",
        json={"name": "Stale update", "expected_revision": 2},
    )
    assert stale.status_code == 409

    updated = client.patch(
        f"/api/v1/projects/{PROJECT_ID}",
        json={"name": "Updated design", "expected_revision": 1},
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Updated design"
    assert updated.json()["current_revision"] == 2


def test_project_document_size_is_limited(project_client) -> None:
    client, _, _ = project_client
    response = client.post(
        "/api/v1/projects",
        json={"name": "Oversized", "document": {"data": "x" * 1_000_100}},
    )
    assert response.status_code == 422


def test_project_limit_is_enforced_before_insert():
    class Connection:
        def __init__(self):
            self.queries = []

        def transaction(self):
            return nullcontext()

        def execute(self, query, params):
            self.queries.append(query)
            return self

        def fetchone(self):
            return {"total": MAX_PROJECTS_PER_USER}

    connection = Connection()
    with pytest.raises(ProjectLimitReached):
        ProjectStore(connection).create_project("user-a", ProjectCreate(name="One too many"))
    assert "pg_advisory_xact_lock" in connection.queries[0]
    assert not any("INSERT" in query for query in connection.queries)


def test_revision_document_is_visible_to_its_owner_only(project_client) -> None:
    client, _, current_user = project_client
    project_id = client.post("/api/v1/projects", json={"name": "History"}).json()["id"]
    url = f"/api/v1/projects/{project_id}/revisions/1"
    assert client.get(url).json()["document"] == {"kind": "test"}
    assert client.get(url.replace("/1", "/0")).status_code == 422
    current_user["sub"] = "user-b"
    assert client.get(url).status_code == 404


def test_project_public_summary_exposes_document_kind():
    project = {
        "id": PROJECT_ID,
        "owner_subject": "user-a",
        "document": {"kind": "fiberlearn-branched-pon", "design": {}},
    }
    public = ProjectStore._public(project, 1)
    assert public["kind"] == "fiberlearn-branched-pon"
    assert "owner_subject" not in public
