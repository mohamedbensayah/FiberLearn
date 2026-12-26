# Architecture

## Current runtime

```text
Browser / Tauri webview
  React + TypeScript (apps/web)
    optical.ts   linear optical budget and input validation
    physics.ts   Optics Lab equations
    pon.ts       branched PON validation and per-ONT budgets
        | HTTPS + Neon Auth bearer token
        v
FastAPI (services/api/app)
  auth.py        Managed Neon Auth JWT verification
  projects.py    owner-scoped CRUD, revisions and concurrency
  documents.py   strict versioned linear/PON document models
  migrate.py     explicit transactional migration runner
        |
        v
Neon PostgreSQL
  app.projects
  app.project_revisions
```

The React application is bundled into the same Docker service as FastAPI for the hosted web product. The Tauri wrapper packages the frontend for desktop; a separate local API sidecar, offline cloud sync and native credential store are not established.

## Domain boundaries

- `apps/web/src/optical.ts`: linear link-budget model and validation.
- `apps/web/src/physics.ts`: ideal step-index optics relations and dispersion estimate.
- `apps/web/src/pon.ts`: PON graph types, validation, traversal and per-ONT loss budgets.
- `services/api/app/documents.py`: server-side strict Pydantic contracts for linear and branched PON project documents.
- `packages/design-contract/`: common accepted/rejected JSON fixtures used by both test suites. Rules still exist in TypeScript and Python independently; fixtures detect selected drift but are not schema code generation.

`packages/optical-engine` and `packages/simulation-engine` remain placeholders. `packages/i18n` is not yet the source of every user-facing string. Do not describe those packages as completed production engines/localisation infrastructure.

## Project documents

Cloud API accepts an empty document or a version-1 document of either kind:
- `fiberlearn-network-design`
- `fiberlearn-branched-pon`

Unknown kinds and unknown properties are rejected. PON documents validate node/link IDs, one OLT, node/link cardinality, directed feeder/distribution/drop semantics, splitter output capacity, connected reachability and cycles. Each reachable ONT gets its own path budget. Browser and API contract rules are maintained separately with shared regression fixtures.

## Authentication and ownership

Neon Managed Auth issues the browser session. FastAPI validates the bearer token's EdDSA signature through the configured JWKS, requires `exp`, `iss`, `sub` and `aud`, and requires issuer and audience to equal the origin of `NEON_AUTH_BASE_URL`. The verified `sub` is the only project owner authority. Client-provided owner IDs are not trusted. A request for another user's project returns 404.

A complete real-account production journey, two-account isolation through the live identity provider, and real mailbox delivery have not been acceptance-tested.

## Request and usage limits

- Document size is limited to 1 MB; HTTP request bodies above 1.1 MB receive 413.
- Project endpoints limit each authenticated subject to 120 reads and 30 writes per 60-second window.
- Counters live in process memory and reset on restart. This is not distributed and is only consistent with the current one-instance service. Use shared storage before scaling horizontally.
- The API's project limiter does not provide a complete unauthenticated rate-limiting policy for the auth provider's public endpoints.

## Database and migrations

Migrations are explicit, ordered and applied inside a transaction under an advisory lock. Deployment does not automatically mutate the production schema. Destructive integration tests refuse to run unless the target is loopback, port 5432, and exactly the disposable `fiberlearn_test` database with the explicit opt-in flag.

Neon snapshot-to-branch recovery has been rehearsed. Encrypted external backup automation exists in GitHub Actions, but external destination configuration, successful backup execution and restore drill are not confirmed. See `OPERATIONS.md`.

## API routes and health

- `GET /api/v1/health`: liveness check used by Render.
- `GET /api/v1/health/ready`: database/schema readiness and auth configuration.
- `GET /api/v1/health/database`: database health.
- `GET /api/v1/auth/me`: verified bearer identity.
- `/api/v1/projects/*`: owner-scoped project CRUD and revision endpoints.

A Render deployment marked live confirms deployment status, not all account, database, or user journeys. The readiness endpoint has not been directly acceptance-tested against every production dependency in this audit.

## Desktop packaging

The Tauri v2 wrapper has CI packaging targets for Linux Debian/AppImage and Windows NSIS/MSI. The workflow validates package outputs and uploads artifacts. They are unsigned. No macOS packaging, notarisation, local API lifecycle, native secret storage or complete install/upgrade/uninstall acceptance is claimed.

## Engineering integrity

- The optical budget separates fibre attenuation, connector loss, splice loss, ideal splitter division loss and splitter excess loss.
- PON splitter division is modelled as `10 log10(N)`; measured splitter insertion/excess loss remains a separate input.
- Snell's law, critical angle, NA, V number and the chromatic broadening approximation include input checks and tests.
- OTDR and fault traces are synthetic teaching data. They are not instrument readings, field measurements or calibrated acceptance evidence.
- No universal pass/fail threshold is implied across all equipment, wavelengths, PON classes or standards.

## Remaining architectural work

Real browser end-to-end testing, automated accessibility/RTL acceptance, load testing, shared rate-limit storage, locale extraction, refactoring large frontend content modules, a dedicated PDF report and actual instrument-data import remain future work.
