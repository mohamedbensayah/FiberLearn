# Cloud project storage API

FiberLearn stores network-design documents in the existing Neon `app.projects` and
`app.project_revisions` tables. The API never accepts an owner identifier from the
browser: it derives `owner_subject` from the verified Neon Auth bearer token.

## Authentication

Send `Authorization: Bearer <Neon Auth JWT>` with every request. Unauthenticated or
invalid-token requests receive `401`; an unavailable identity provider or database
receives `503`. A project owned by another account is reported as `404` so the API
does not disclose its existence.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/projects?limit=50&offset=0` | List the signed-in user's projects |
| `POST` | `/api/v1/projects` | Create a project and revision 1 |
| `GET` | `/api/v1/projects/{id}` | Fetch one project document |
| `PATCH` | `/api/v1/projects/{id}` | Update project metadata/document and append a revision |
| `GET` | `/api/v1/projects/{id}/revisions` | List revision metadata |
| `DELETE` | `/api/v1/projects/{id}` | Delete an owned project and its revisions |

Project documents must be JSON objects no larger than 1 MB. `schema_version` is
explicit and defaults to `1`. `POST` rejects unknown properties, including any
attempt to provide `owner_subject`.

For updates, clients should send `expected_revision`. The API locks the project row,
compares the supplied revision with the latest revision and returns `409` when another
save has already advanced it. Each successful update appends a complete document
snapshot to `app.project_revisions`.

## Frontend integration

The Network Designer's Cloud Projects panel uses `authClient.token()` and the API
above. Local browser save/export remains available as a fallback. Cloud projects
are scoped to the current signed-in account.

## Operational notes

The current Neon schema already contains both project tables, so this feature does not
alter production data or require a schema migration. Keep `DATABASE_URL`,
`NEON_AUTH_BASE_URL`, and `NEON_AUTH_JWKS_URL` configured on the Render service.
Backup/restore automation and end-to-end verification with separate user accounts
remain release-readiness tasks.
