# Architecture

## High-level structure

```text
React + TypeScript UI
       | HTTP / JSON
       v
FastAPI application
       |
       +-- application services
       +-- optical-engine (pure domain calculations)
       +-- simulation-engine (domain models and scenarios)
       +-- persistence adapters (Neon PostgreSQL; schema migration 0001 provisioned)
       +-- report/export adapters

Tauri desktop shell hosts the same frontend.
In desktop mode, the local API binds to 127.0.0.1 only.
```

## Architectural rules

1. `optical-engine` must not depend on FastAPI, React, Tauri, or a database.
2. `simulation-engine` may depend on domain types, not UI components.
3. API routes validate and translate requests; they do not implement equations.
4. UI components must not contain engineering constants or formulas.
5. Every persisted project has an explicit schema version.
6. Units are explicit at API boundaries and in exported reports.

## Initial API contract

- `GET /api/v1/health` — service health.
- Future: `/api/v1/calculations/*`, `/api/v1/projects/*`, `/api/v1/lessons/*`.

## Desktop strategy

Tauri is the desktop shell. The frontend is shared with web. The Python service is a separate local process in the initial architecture; packaging and lifecycle management are a later milestone and must be tested on each target OS.

## Data strategy

Neon PostgreSQL is provisioned for cloud-first project storage. Keep persistence behind repository interfaces. Authentication, authorization, migration automation, and project API integration are still required before project data is served to users.


## Cloud-first deployment and data status

The production container builds the React application and serves its static assets through FastAPI. Render exposes the service on its assigned `PORT` and routes traffic to the container. The Render Blueprint requires `DATABASE_URL` to be entered as a secret in the service environment.

Neon PostgreSQL hosts the initial `app.projects` and `app.project_revisions` schema. Project ownership is represented by an identity-provider subject, but no identity provider has yet been integrated. The API must not accept an arbitrary owner identifier from an unauthenticated client. Project CRUD remains disabled until verified authentication and authorization are implemented.
