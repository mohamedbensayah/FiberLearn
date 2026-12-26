# Architecture

## Current structure

```text
React + TypeScript UI (apps/web)
  optical.ts   link budget, design contract, input validation (no React)
  physics.ts   Optics Lab equations (no React)
       | HTTP / JSON + Neon Auth bearer token
       v
FastAPI (services/api/app)
  auth.py       JWT verification
  projects.py   routes, request models, owner-scoped SQL
  documents.py  versioned project-document contract
  migrate.py    migration runner
       v
Neon PostgreSQL (app.projects, app.project_revisions)

packages/design-contract/cases.json  accept/reject cases run by both test suites
```

`packages/optical-engine` and `packages/simulation-engine` are placeholders. Domain
logic lives in the two TypeScript modules above; extract a package when a second
consumer exists.

## Architectural rules

1. `optical.ts` and `physics.ts` do not import React or browser APIs.
2. UI components present and collect values; equations belong in those modules.
   Remaining exceptions: synthetic trace drawing and event values in the visual
   components and the measurement table, and the dBm to mW converter.
3. API routes validate and translate requests; they do not implement equations.
4. Every persisted project has an explicit schema version.
5. Units are explicit in field names and reports.

## Project documents and versioning

A stored document is `{}` or `{"kind": "fiberlearn-network-design", "design": {...}}`
with `schema_version` 1. Unknown kinds, unknown fields and other versions are rejected.
The limits are defined in `optical.ts` and mirrored in `documents.py`; change both and
the shared cases together. A new project type is registered in `DOCUMENT_MODELS`.
Browser drafts with out-of-range values are reopened for correction but not calculated.

## Authentication and ownership

The owner is always the verified token subject; the API never accepts an owner from the
client. Every project query is scoped to it and another account receives 404. The JWT
check verifies signature (EdDSA), issuer, expiry and subject. Audience is checked only
when `NEON_AUTH_AUDIENCE` is set; it remains unset because a real production
JWT audience contract has not yet been verified. Do not guess an audience value.
Share links put the design in the URL fragment: anyone holding the link can read it.

## Limits

Request bodies over 1.1 MB receive `413`. Per account and per minute: 120 reads and
30 writes on project routes, then `429` with `Retry-After`. Counters are in memory
(one instance). Unauthenticated requests are not rate limited.

## Account features (Neon Auth settings observed 26 December 2026)

- Email and password sign-up is open; email verification during sign-up is **off**.
- The account panel supports email one-time-code password recovery through Managed Better Auth.
- Password-reset email delivery still uses Neon's shared provider until a dedicated production SMTP provider is configured and tested with real mailboxes.
- Neon Auth trusted origins were inspected on 26 December 2026: the production Render origin is listed and `allow_localhost` is false.
- Google and organisation features are enabled in Neon but not used by the application.

## API contract

- `GET /api/v1/health`: liveness only (Render health check, so a database outage does
  not cause a restart loop)
- `GET /api/v1/health/ready`: database reachable, migrations applied, auth configured
- `GET /api/v1/health/database`, `GET /api/v1/auth/me`
- `/api/v1/projects/*`: see `CLOUD_PROJECTS_API.md`

## Desktop strategy

Tauri is the desktop shell. The frontend is shared with web. The Python service is a separate local process in the initial architecture; packaging and lifecycle management are a later milestone and must be tested on each target OS.

## Data strategy

Neon PostgreSQL stores cloud projects. Migrations and backups: see `OPERATIONS.md`.


## Cloud-first deployment and data status

The production container builds the React application and serves its static assets through FastAPI. Render exposes the service on its assigned `PORT` and routes traffic to the container. The Render Blueprint requires `DATABASE_URL` to be entered as a secret in the service environment.

Neon PostgreSQL hosts the `app.projects` and `app.project_revisions` schema. The owner is always the verified token subject; the API never accepts an owner identifier from the client.
