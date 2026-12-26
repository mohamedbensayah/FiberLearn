# Cloud project storage API

FiberLearn stores network-design documents in the existing Neon `app.projects` and
`app.project_revisions` tables. The API never accepts an owner identifier from the
browser: it derives `owner_subject` from the verified Neon Auth bearer token.

## Authentication

Send `Authorization: Bearer <Neon Auth JWT>` with every request. The API verifies
the EdDSA signature against the configured JWKS and requires `exp`, `iss`, `sub`
and `aud`; both `iss` and `aud` must equal the origin of `NEON_AUTH_BASE_URL`,
as specified for Managed Neon Auth. Unauthenticated or invalid-token requests
receive `401`; an unavailable identity provider or database receives `503`.
A project owned by another account is reported as `404` so the API does not
disclose its existence.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/projects?limit=50&offset=0` (limit up to 100) | List the signed-in user's projects |
| `POST` | `/api/v1/projects` | Create a project and revision 1 |
| `GET` | `/api/v1/projects/{id}` | Fetch one project document |
| `PATCH` | `/api/v1/projects/{id}` | Update project metadata/document and append a revision |
| `GET` | `/api/v1/projects/{id}/revisions` | List revision metadata |
| `GET` | `/api/v1/projects/{id}/revisions/{revision}` | Fetch one revision document |
| `DELETE` | `/api/v1/projects/{id}` | Delete an owned project and its revisions |

Project documents are at most 1 MB and must be `{}`, a
`fiberlearn-network-design` document, or a `fiberlearn-branched-pon` document
that passes the corresponding strict contract in `services/api/app/documents.py`.
Both document kinds currently use `schema_version: 1`. PON validation includes OLT,
splitter and ONT node rules, feeder/distribution/drop link direction, unique IDs,
splitter output capacity, topology cycles and reachability. Unknown properties,
including any attempt to provide `owner_subject`, are rejected. Invalid requests
receive `422` with `type`, `loc` and `msg` for each error.

`PATCH` requires `expected_revision`. The API locks the project row and returns `409`
with `{"detail": {"message": ..., "current_revision": N}}` when another save has
already advanced it. Each successful update appends a full document snapshot.
An account holds at most 100 projects (`403`), enforced under concurrent requests.

Bodies over 1.1 MB receive `413`. Each account may make 120 reads and 30 writes per
minute; beyond that the API returns `429` with `Retry-After`.

## Frontend integration

The Network Designer's Cloud Projects panel uses `authClient.token()` and the API
above. Local browser save/export remains available as a fallback. Cloud projects
are scoped to the current signed-in account.

## Operational notes

Keep `DATABASE_URL`, `NEON_AUTH_BASE_URL` and `NEON_AUTH_JWKS_URL` configured on the
Render service. Migrations and backups: see `OPERATIONS.md`. A production journey with
two separate accounts has not been verified.
