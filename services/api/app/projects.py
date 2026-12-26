from __future__ import annotations

import json
import logging
import re
from collections.abc import Generator
from typing import Annotated, Any
from uuid import UUID, uuid4

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Path, Query, Response, status
from psycopg.errors import UniqueViolation
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.database import DatabaseUnavailable, connect_database
from app.documents import NETWORK_DESIGN_SCHEMA_VERSION, validate_project_document
from app.limits import limited_user

router = APIRouter(prefix="/api/v1/projects", tags=["projects"])
logger = logging.getLogger("fiberlearn.projects")
MAX_DOCUMENT_BYTES = 1_000_000
MAX_PROJECTS_PER_USER = 100


def validate_document_size(document: dict[str, Any]) -> dict[str, Any]:
    try:
        encoded = json.dumps(
            document,
            ensure_ascii=False,
            allow_nan=False,
            separators=(",", ":"),
        ).encode("utf-8")
    except (TypeError, ValueError) as exc:
        raise ValueError("Project document must contain JSON-compatible values") from exc
    if len(encoded) > MAX_DOCUMENT_BYTES:
        raise ValueError("Project document must be no larger than 1 MB")
    validate_project_document(document)
    return document


def slug_from_name(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.casefold()).strip("-")[:80].strip("-")
    base = slug or "project"
    return f"{base[:70]}-{uuid4().hex[:8]}"


class ProjectCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=160)
    slug: str | None = Field(
        default=None,
        min_length=1,
        max_length=80,
        pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$",
    )
    description: str = Field(default="", max_length=1000)
    document: dict[str, Any] = Field(default_factory=dict)
    schema_version: int = Field(default=1, ge=1, le=NETWORK_DESIGN_SCHEMA_VERSION)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Project name cannot be blank")
        return value

    @field_validator("description")
    @classmethod
    def trim_description(cls, value: str) -> str:
        return value.strip()

    @field_validator("document")
    @classmethod
    def validate_document(cls, value: dict[str, Any]) -> dict[str, Any]:
        return validate_document_size(value)


class ProjectPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_revision: int = Field(ge=1)
    name: str | None = Field(default=None, min_length=1, max_length=160)
    slug: str | None = Field(
        default=None,
        min_length=1,
        max_length=80,
        pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$",
    )
    description: str | None = Field(default=None, max_length=1000)
    document: dict[str, Any] | None = None
    schema_version: int | None = Field(default=None, ge=1, le=NETWORK_DESIGN_SCHEMA_VERSION)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        if not value:
            raise ValueError("Project name cannot be blank")
        return value

    @field_validator("description")
    @classmethod
    def trim_description(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else None

    @field_validator("document")
    @classmethod
    def validate_document(cls, value: dict[str, Any] | None) -> dict[str, Any] | None:
        return validate_document_size(value) if value is not None else None


class RevisionConflict(Exception):
    def __init__(self, current_revision: int):
        self.current_revision = current_revision


class ProjectLimitReached(Exception):
    pass


class ProjectStore:
    """Database operations are always scoped to the verified owner subject."""

    def __init__(self, connection: psycopg.Connection):
        self.connection = connection

    @staticmethod
    def _public(row: dict[str, Any], current_revision: int) -> dict[str, Any]:
        result = dict(row)
        result.pop("owner_subject", None)
        result["id"] = str(result["id"])
        if "kind" not in result:
            document = result.get("document")
            result["kind"] = document.get("kind") if isinstance(document, dict) else None
        result["current_revision"] = current_revision
        return result

    def list_projects(self, owner_subject: str, limit: int, offset: int) -> list[dict[str, Any]]:
        rows = self.connection.execute(
            """
            SELECT p.id, p.slug, p.name, p.description, p.schema_version,
                   p.document->>'kind' AS kind,
                   p.created_at, p.updated_at,
                   COALESCE(MAX(r.revision), 0) AS current_revision
            FROM app.projects AS p
            LEFT JOIN app.project_revisions AS r ON r.project_id = p.id
            WHERE p.owner_subject = %s
            GROUP BY p.id
            ORDER BY p.updated_at DESC
            LIMIT %s OFFSET %s
            """,
            (owner_subject, limit, offset),
        ).fetchall()
        return [self._public(row, row["current_revision"]) for row in rows]

    def get_project(self, owner_subject: str, project_id: UUID) -> dict[str, Any] | None:
        row = self.connection.execute(
            """
            SELECT p.*,
                   COALESCE((
                       SELECT MAX(r.revision)
                       FROM app.project_revisions AS r
                       WHERE r.project_id = p.id
                   ), 0) AS current_revision
            FROM app.projects AS p
            WHERE p.id = %s AND p.owner_subject = %s
            """,
            (project_id, owner_subject),
        ).fetchone()
        if row is None:
            return None
        return self._public(row, row["current_revision"])

    def create_project(self, owner_subject: str, payload: ProjectCreate) -> dict[str, Any]:
        with self.connection.transaction():
            # Serialises creations per owner so the count check cannot be raced.
            self.connection.execute(
                "SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))", (owner_subject,)
            )
            total = self.connection.execute(
                "SELECT COUNT(*) AS total FROM app.projects WHERE owner_subject = %s",
                (owner_subject,),
            ).fetchone()["total"]
            if total >= MAX_PROJECTS_PER_USER:
                raise ProjectLimitReached
            row = self.connection.execute(
                """
                INSERT INTO app.projects
                    (owner_subject, slug, name, description, document, schema_version)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING *
                """,
                (
                    owner_subject,
                    payload.slug or slug_from_name(payload.name),
                    payload.name,
                    payload.description,
                    Jsonb(payload.document),
                    payload.schema_version,
                ),
            ).fetchone()
            self.connection.execute(
                """
                INSERT INTO app.project_revisions
                    (project_id, revision, document, schema_version, created_by)
                VALUES (%s, 1, %s, %s, %s)
                """,
                (row["id"], Jsonb(payload.document), payload.schema_version, owner_subject),
            )
            return self._public(row, 1)

    def update_project(
        self,
        owner_subject: str,
        project_id: UUID,
        changes: dict[str, Any],
    ) -> dict[str, Any] | None:
        with self.connection.transaction():
            row = self.connection.execute(
                """
                SELECT * FROM app.projects
                WHERE id = %s AND owner_subject = %s
                FOR UPDATE
                """,
                (project_id, owner_subject),
            ).fetchone()
            if row is None:
                return None

            current_revision = self.connection.execute(
                """
                SELECT COALESCE(MAX(revision), 0) AS revision
                FROM app.project_revisions
                WHERE project_id = %s
                """,
                (project_id,),
            ).fetchone()["revision"]
            expected_revision = changes.pop("expected_revision")
            if expected_revision != current_revision:
                raise RevisionConflict(current_revision)

            name = changes.get("name", row["name"])
            slug = changes.get("slug", row["slug"])
            description = changes.get("description", row["description"])
            document = changes.get("document", row["document"])
            schema_version = changes.get("schema_version", row["schema_version"])
            updated = self.connection.execute(
                """
                UPDATE app.projects
                SET name = %s, slug = %s, description = %s,
                    document = %s, schema_version = %s, updated_at = now()
                WHERE id = %s AND owner_subject = %s
                RETURNING *
                """,
                (
                    name,
                    slug,
                    description,
                    Jsonb(document),
                    schema_version,
                    project_id,
                    owner_subject,
                ),
            ).fetchone()

            next_revision = current_revision + 1
            self.connection.execute(
                """
                INSERT INTO app.project_revisions
                    (project_id, revision, document, schema_version, created_by)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (project_id, next_revision, Jsonb(document), schema_version, owner_subject),
            )
            return self._public(updated, next_revision)

    def list_revisions(self, owner_subject: str, project_id: UUID) -> list[dict[str, Any]] | None:
        exists = self.connection.execute(
            "SELECT 1 FROM app.projects WHERE id = %s AND owner_subject = %s",
            (project_id, owner_subject),
        ).fetchone()
        if exists is None:
            return None
        return self.connection.execute(
            """
            SELECT revision, schema_version, created_at
            FROM app.project_revisions
            WHERE project_id = %s
            ORDER BY revision DESC
            LIMIT 100
            """,
            (project_id,),
        ).fetchall()

    def get_revision(
        self, owner_subject: str, project_id: UUID, revision: int
    ) -> dict[str, Any] | None:
        return self.connection.execute(
            """
            SELECT r.revision, r.document, r.schema_version, r.created_at
            FROM app.project_revisions AS r
            JOIN app.projects AS p ON p.id = r.project_id
            WHERE p.id = %s AND p.owner_subject = %s AND r.revision = %s
            """,
            (project_id, owner_subject, revision),
        ).fetchone()

    def delete_project(self, owner_subject: str, project_id: UUID) -> bool:
        with self.connection.transaction():
            row = self.connection.execute(
                "DELETE FROM app.projects WHERE id = %s AND owner_subject = %s RETURNING id",
                (project_id, owner_subject),
            ).fetchone()
        return row is not None


def get_project_store() -> Generator[ProjectStore, None, None]:
    try:
        with connect_database() as connection:
            yield ProjectStore(connection)
    except DatabaseUnavailable:
        logger.warning("Project storage unavailable: database connection failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Project storage is unavailable",
        ) from None
    except psycopg.Error as exc:
        # Class and SQLSTATE only: driver messages can echo row data.
        logger.warning("Project storage error: %s %s", type(exc).__name__, exc.sqlstate)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Project storage is unavailable",
        ) from None


CurrentUser = Annotated[dict[str, str], Depends(limited_user)]
ProjectStoreDependency = Annotated[ProjectStore, Depends(get_project_store)]

@router.get("")
def list_projects(
    user: CurrentUser,
    store: ProjectStoreDependency,
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0, le=10000),
) -> dict[str, Any]:
    return {
        "items": store.list_projects(user["sub"], limit, offset),
        "limit": limit,
        "offset": offset,
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    user: CurrentUser,
    store: ProjectStoreDependency,
) -> dict[str, Any]:
    try:
        return store.create_project(user["sub"], payload)
    except ProjectLimitReached:
        raise HTTPException(
            status_code=403,
            detail=f"Project limit reached ({MAX_PROJECTS_PER_USER})",
        ) from None
    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="A project with this slug already exists",
        ) from None


@router.get("/{project_id}")
def get_project(
    project_id: UUID,
    user: CurrentUser,
    store: ProjectStoreDependency,
) -> dict[str, Any]:
    project = store.get_project(user["sub"], project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.patch("/{project_id}")
def patch_project(
    project_id: UUID,
    payload: ProjectPatch,
    user: CurrentUser,
    store: ProjectStoreDependency,
) -> dict[str, Any]:
    changes = payload.model_dump(exclude_unset=True, exclude_none=True)
    if not {key for key in changes if key != "expected_revision"}:
        raise HTTPException(status_code=422, detail="At least one project field must be updated")
    try:
        project = store.update_project(user["sub"], project_id, changes)
    except RevisionConflict as exc:
        raise HTTPException(
            status_code=409,
            detail={
                "message": "Project changed since it was loaded",
                "current_revision": exc.current_revision,
            },
        ) from None
    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="A project with this slug already exists",
        ) from None
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.get("/{project_id}/revisions")
def get_project_revisions(
    project_id: UUID,
    user: CurrentUser,
    store: ProjectStoreDependency,
) -> dict[str, Any]:
    revisions = store.list_revisions(user["sub"], project_id)
    if revisions is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"items": revisions}


@router.get("/{project_id}/revisions/{revision}")
def get_project_revision(
    project_id: UUID,
    revision: Annotated[int, Path(ge=1, le=2_147_483_647)],
    user: CurrentUser,
    store: ProjectStoreDependency,
) -> dict[str, Any]:
    found = store.get_revision(user["sub"], project_id, revision)
    if found is None:
        raise HTTPException(status_code=404, detail="Revision not found")
    return found


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: UUID,
    user: CurrentUser,
    store: ProjectStoreDependency,
) -> Response:
    if not store.delete_project(user["sub"], project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
