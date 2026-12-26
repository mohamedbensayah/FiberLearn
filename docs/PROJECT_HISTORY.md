# FiberLearn — Complete Project History and Engineering Handover

> **Record date:** 26 December 2026  
> **Project:** FiberLearn — multilingual optical-fibre learning and engineering workspace  
> **Repository:** https://github.com/mohamedbensayah/FiberLearn  
> **Public application:** https://fiberlearn-y6m4.onrender.com  
> **License:** Apache-2.0  
> **PR #6 release-documentation checkpoint:** `90d9b1f502cad2260f884f34ac6680fa4f229ee5`  
> **Current code release commit:** `f6393b4e73775d5f59fde82b9acf7b9a9d8fdc08`  
> **PR #6 checkpoint CI:** run `51940994989`, success, 4/4 jobs  
> **PR #6 checkpoint Render deployment:** `dep-dcnq94k9v7es73clco1g`, status `live`

This document is the detailed chronological and operational record for the project. It supplements rather than replaces `docs/PROJECT_CONTEXT.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, and `docs/OPERATIONS.md`. A later source-code inspection or deployment check always takes precedence over a historical statement in this file.

---

## 1. Project purpose, scope, and product principles

FiberLearn is an open-source educational and engineering-support workspace focused on optical-fibre communications and FTTH/PON concepts. The intended journey is to help a learner understand fibre-optic theory, perform transparent calculations, design a passive optical path, explore simulated faults, learn how to interpret measurement evidence, and save/share/report educational work.

The required user-interface languages are Arabic, French, and English. Arabic needs right-to-left presentation; French and English use left-to-right presentation. The project is intended to remain usable on modest computers and avoid unnecessary dependency weight.

The product must be technically honest:
- Calculations need explicit units, assumptions, inputs, and a clear interpretation.
- A theoretical estimate must not be presented as a certified network design or field acceptance result.
- Simulated fault data and synthetic OTDR examples must be labelled as simulated or illustrative.
- A web deployment marked `live` is evidence that the container deployed; it is not proof that every account journey or cloud workflow works end to end.
- Private cloud projects must be scoped to the verified authenticated owner.
- User work must be preserved through validation, optimistic concurrency, revision history, safe import/export, and documented recovery.
- Never store secrets, connection strings, JWTs, private keys, personal credentials, or database dumps in source control or project documentation.

The release completed so far is specifically **FiberLearn Web Educational v0.1.0**. It is a meaningful public educational release, not completion of every item in the long-term product vision.

## 2. Repository, technology stack, and architecture

Repository: `mohamedbensayah/FiberLearn`; primary branch: `main`; visibility: public; license: Apache-2.0.

The repository is a monorepo:
- `apps/web/`: React, TypeScript, Vite browser application.
- `apps/desktop/`: Tauri desktop direction/prototype area; not yet a finished or validated desktop product.
- `services/api/`: Python FastAPI service, authentication, project routes, SQL access, migrations, and tests.
- `services/api/migrations/`: SQL migrations.
- `services/api/tests/`: API and database-related tests.
- `packages/design-contract/`: shared design-contract acceptance cases used by web and API tests.
- `packages/optical-engine/` and `packages/simulation-engine/`: intended future package boundaries/placeholders; do not describe them as complete standalone engines.
- `packages/i18n/`: localisation direction/conventions.
- `docs/`: project context, architecture, API, roadmap, operations and release records.
- `.github/workflows/ci.yml`: GitHub Actions pipeline.
- `Dockerfile` and Render configuration: single-container deployment of the web build and FastAPI service.

Important frontend modules:
- `apps/web/src/App.tsx`: application shell, navigation, language selection, auth placement, service status.
- `apps/web/src/Workspace.tsx`: workspace views and network designer/calculator/simulation/measurement/reporting integration.
- `apps/web/src/LearningAcademy.tsx`: structured multilingual lesson content and quizzes.
- `apps/web/src/InteractiveVisuals.tsx`: educational visualisations.
- `apps/web/src/optical.ts`: optical link-budget calculations, design validation and related domain helpers.
- `apps/web/src/physics.ts`: optics-lab physics equations and validity checks.
- `apps/web/src/AuthPanel.tsx` and `apps/web/src/auth.ts`: Neon Auth account and password-reset client integration.
- `apps/web/src/CloudProjectsPanel.tsx`: cloud-project interface embedded in the designer.
- `apps/web/src/style.css`: visual system and layout.

Important API modules:
- `services/api/app/auth.py`: bearer-token validation and authenticated subject.
- `services/api/app/projects.py`: owner-scoped cloud project routes and persistence logic.
- `services/api/app/documents.py`: versioned document validation shared with the web contract.
- `services/api/app/migrate.py`: migration runner.
- `services/api/app/main.py`: FastAPI setup, health endpoints, route registration and static app delivery.

Architectural direction:
1. Keep calculation/domain modules independent of React, FastAPI, and browser state.
2. Keep HTTP routes thin; validate requests and delegate to focused services.
3. Use parameterised SQL.
4. Treat the signed-in JWT subject as the source of project ownership; never trust an owner ID supplied by the browser.
5. Keep schema versions explicit and update shared web/API contract cases together.
6. Avoid unnecessary heavyweight development tools; prefer small reviewable changes and CI-backed verification.

## 3. Product functionality delivered in the web release

### 3.1 Application shell and languages
The browser application provides navigation across the overview, academy, network designer, calculator, simulator, measurement learning area, and report views. Arabic, French, and English UI content is available. Arabic has RTL support; French and English use LTR. Responsive layouts and compact visualisations were included.

### 3.2 Engineering Academy
The earlier shallow learning area was replaced with a structured academy in commit `6524566`. It contains nine technical lessons in Arabic, French, and English. Lesson material includes learning outcomes, theory, equations and units, worked examples, field/practical context, common mistakes, lesson-specific quiz questions with explanations, local browser progress, and further reading/standards references.

References used as learning guidance include ITU-T G.652, ITU-T G.657, ITU-T G.9807.1/XGS-PON and IEC 61280-4-2:2024. Their presence does not automatically certify the application's formulas or field workflows. Exact lesson titles/content are defined in `LearningAcademy.tsx`.

Lesson progress is local to the browser at this stage; cloud synchronisation and cross-device progress are not implemented/verified.

### 3.3 Network Designer
The designer provides a linear educational FTTH/passive-optical path with editable fibre length and attenuation, transmitter power, receiver sensitivity, required margin, and components such as ODF, connectors, fusion splices, and splitters. It calculates fibre loss, component loss, ideal splitter division loss, splitter excess loss, total path loss, received power, and available margin.

Local workflows include browser save/load, JSON import/export, and share links. Share links store the design in the URL fragment, validate it on opening, and require user confirmation before applying it; the link is readable by anyone who has it. This is not server-side project storage.

Cloud functionality was added through `CloudProjectsPanel`: create, list/refresh, load, save changes, save as new, view revisions, restore a prior revision into the current design, and delete with confirmation. The real signed-in production workflow remains an acceptance task, not a verified release claim.

The designer remains linear. It does not yet provide a full branched PON graph with multiple splitter stages, several ONTs, distinct feeder/distribution/drop fibre sections, or per-ONT path budgets.

### 3.4 Optical link-budget calculator
Inputs include transmitter power (dBm), fibre distance, attenuation (dB/km), connector count and per-connector loss, splice count and per-splice loss, splitter ratio and excess loss, other losses, receiver sensitivity, and target design margin. Outputs show separate loss contributions, total loss, estimated received power, available margin, and comparison with the requested target. A dBm-to-mW conversion is available.

Validation was hardened so blank or invalid inputs are not silently converted to zero, splitter ratios are not silently rounded, structured errors are returned, and invalid inputs do not produce misleading calculated results.

### 3.5 Optics Lab
The interactive `/lab` experience is implemented in `OpticsLab.tsx` and loaded on demand. It covers Snell refraction and total internal reflection with a ray diagram; numerical aperture; acceptance angle; V number; cutoff wavelength; approximate mode count; mode-field diameter using the cited Marcuse approximation (1.2 to 2.4); and first-order chromatic broadening. Pure formulas and validity constraints reside in `physics.ts`, with tests in `physics.test.ts`.

A ray diagram is a teaching aid; single-mode propagation is fundamentally a waveguide/mode problem, not simply a ray bouncing between boundaries.

### 3.6 Fault Simulator
Illustrative scenarios include a healthy link, macrobend, contaminated connector, poor splice, and fibre cut. They model added loss and resulting received-power/margin changes with a visual trace. Scenario values are synthetic. They must never be passed off as measurements of a real network or as instrument evidence.

### 3.7 Measurement Lab / OTDR explorer
The measurement learning area contains an interactive illustrative OTDR trace/explorer and a synthetic event table (examples include launch, connector, splice, and fibre-end events). This is not a calibrated OTDR, power meter, light source, end-face inspection system, or standards-compliant field acceptance procedure. Real instrument-file import, detailed dead-zone and pulse-width exercises, and full measurement workflows remain future work.

### 3.8 Reports and exports
The reporting view summarises current design and calculator values. JSON and CSV export are included, as is browser print / Save as PDF. A dedicated, advanced, consistent PDF report layout is not implemented yet.

## 4. Authentication, API, cloud projects, and data model

### 4.1 Identity provider and browser integration
Neon Managed Auth (Better Auth) is the identity provider. The browser integration uses `@neon/auth` and `BetterAuthReactAdapter()` in `apps/web/src/auth.ts`. The account panel provides email/password registration, sign-in, sign-out, and email one-time-code password recovery.

Password recovery uses the Managed Auth email OTP flow:
- `authClient.forgetPassword.emailOtp({ email })`
- `authClient.emailOtp.resetPassword({ email, otp, password })`

The UI uses generic recovery responses to avoid disclosing whether an account exists. Password minimum length is eight characters. Neon configuration revokes existing sessions on password reset.

### 4.2 API token validation and ownership
`services/api/app/auth.py` verifies bearer JWTs with the configured JWKS endpoint and EdDSA, validates the issuer and required token claims, and provides the verified subject to protected endpoints. `GET /api/v1/auth/me` is the protected identity endpoint.

The verified JWT `sub` is the sole owner authority for projects. Client-supplied owner identifiers are not authoritative. Project queries and mutations are scoped to the verified subject; the documented cross-user behaviour is to return not-found rather than disclose another owner's private project.

The audience claim is only checked when `NEON_AUTH_AUDIENCE` is configured. At the snapshot date it remained unset because the actual production JWT audience contract had not been independently verified. Do not guess a value.

### 4.3 Cloud project API
Implemented routes:
- `GET /api/v1/projects`: list the authenticated user's projects with pagination.
- `POST /api/v1/projects`: create a project and initial revision.
- `GET /api/v1/projects/{project_id}`: retrieve an owned project.
- `PATCH /api/v1/projects/{project_id}`: update metadata/document and append a revision.
- `DELETE /api/v1/projects/{project_id}`: delete an owned project.
- `GET /api/v1/projects/{project_id}/revisions`: list revision metadata.
- `GET /api/v1/projects/{project_id}/revisions/{revision}`: retrieve an owned historical revision for restore workflow.

Important safety/consistency behaviour:
- Request models reject unexpected fields and validate names, slugs, document kind/schema, and size.
- Project JSON documents are capped at 1 MB at the project validation layer.
- API request bodies over 1.1 MB receive HTTP 413.
- Updates require `expected_revision`; row locking and optimistic concurrency prevent stale writes silently replacing newer work. Conflicts return HTTP 409.
- Project creation is serialised per owner so the limit of 100 projects per user remains enforced during concurrent requests.
- Writes commit before success is returned.
- A deletion uses the database's foreign-key cascade to remove revisions.
- The UI gets the current auth token through `authClient.token()` and sends it as a Bearer token.
- The UI supports translated actions and conflict messaging in Arabic, French, and English.

The route tests primarily use a fake project store. Those tests establish validation, auth requirements, ownership logic and conflict handling, but do not prove live Neon read/write behaviour or two-user production acceptance.

### 4.4 Database schema and migration
Neon PostgreSQL hosts:
- `app.projects`: owner subject, slug, name, description, JSON document, schema version, timestamps; unique owner/slug and owner/update index.
- `app.project_revisions`: project, revision number, JSON document, schema version, creator subject, timestamp; unique project/revision.
- `app.schema_migrations`: applied migration identifiers.

Migration `services/api/migrations/0001_cloud_project_storage.sql` creates the initial cloud-storage schema. The migration runner is `python -m app.migrate` from `services/api`, using `DATABASE_URL`. It applies pending migrations in order under an advisory lock and transaction. The runner was tested on empty/existing schemas and concurrent execution. It is not configured to auto-run during deployment; production migration execution remains an explicit manual operation after a backup and staging-branch rehearsal.

Production schema inspection and SQL `EXPLAIN` for project query shapes were read-only. They did not perform a real project create/update/delete.

### 4.5 Neon environment snapshot and auth settings
Neon project ID: `restless-silence-71186515`. Production/default branch: `br-fragrant-glade-bg2ln39p`. Project region: Frankfurt / AWS Europe Central 1.

Observed Neon Auth settings:
- Production Render origin is present in trusted origins.
- `allow_localhost=false`.
- Email/password sign-in is enabled and sign-up is open.
- Sign-up email verification remains disabled.
- Password-reset session revocation is enabled.
- Email provider remains Neon's shared provider; sender observed as `auth@mail.myneon.app`, display name `Neon Auth`.
- No dedicated production SMTP sender has been configured/tested.
- The reset interface exists, but real OTP message delivery to a real mailbox has not been verified.
- Do not turn on sign-up email verification until delivery has been tested, as that could prevent new accounts from completing registration.

No secret values or connection strings belong in this record.

## 5. Security, reliability, and validation improvements

### 5.1 Shared design contract
A shared contract under `packages/design-contract/` contains accept/reject cases used by both the web and API test suites. Web validation in `optical.ts` and API validation in `documents.py` must remain aligned. It covers document shape, schema versions, ranges, and unsupported fields. Any future schema change must update the shared cases and both validators together.

### 5.2 Authentication and service hardening
The hardening work includes token-verification tests for expired tokens, wrong issuer, wrong algorithm, wrong key and relevant audience behaviour; request-size limits; readiness checks; logging designed to avoid secrets; translated API/auth errors; and rate limits for project routes.

Current rate limits documented in architecture: per account, per minute, 120 reads and 30 writes on project routes, returning HTTP 429 with `Retry-After`. Counters are in process memory and therefore only suitable for the current single-instance configuration. Unauthenticated requests are not rate-limited. A shared/distributed rate limiter is required before horizontal scaling.

Health endpoints:
- `GET /api/v1/health`: liveness used by Render; deliberately does not fail merely because the database is unavailable.
- `GET /api/v1/health/ready`: readiness check for database, migrations, and auth configuration.
- `GET /api/v1/health/database`: database connectivity/schema check; must not leak database names or credentials.
- `GET /api/v1/auth/me`: protected current-user identity.

### 5.3 Safe destructive test database configuration
For the public release, CI's PostgreSQL service was aligned with PostgreSQL 18 and uses a dedicated database named `fiberlearn_test`. Destructive database tests require an explicit opt-in environment flag:
`FIBERLEARN_ALLOW_DESTRUCTIVE_TEST_DATABASE=1`.

The test fixture validates that the target is a local loopback database, has the exact expected test database name, uses an allowed port, and does not contain URI routing overrides. Unsafe or ambiguous database URLs are rejected. This prevents tests from accidentally destroying production or an unrelated database.

### 5.4 Other quality fixes recorded in the project
The earlier review fixes included:
- Prevented a cloud-project selection/save bug that could have overwritten a selected project with unrelated design data; a project becomes the write target only after it is loaded or saved, and the UI identifies the target.
- Added confirmed project deletion.
- Fixed the local API setup script to install dependencies declared in `pyproject.toml`, including `psycopg` and `PyJWT`.
- Aligned `.env.example` and Render configuration with the variables the application reads; stopped tracking `tsconfig.tsbuildinfo`.
- Preserved draft design and selected language across reload; synchronized the HTML `lang` attribute.
- Validated designs from local storage, imports and cloud documents.
- Fixed quiz answer ordering so the third option can be correct; option order is stable for a given question.
- Filled translation gaps in calculator formulas, splitter labels, OTDR table values and storage notices.
- Fixed the OTDR cursor position to track the trace.
- Enforced the per-user cloud project cap of 100.
- Deferred academy loading to reduce initial bundle size (recorded approximate main-script reduction from 616 kB to 502 kB).
- Added tests for link-budget calculations, design validation, quiz ordering, project limits and API security/consistency.
- Kept API/database error responses from echoing invalid user input; invalid numeric values such as NaN must not turn into a server error.

## 6. Chronological engineering and delivery history

Dates below are from recorded project history and release checkpoints. This is a technical chronology, not a claim that every local interactive flow was tested against production.

### Earlier foundation and academy
- The repository evolved into a React/Vite + TypeScript frontend and a FastAPI backend, with a Docker/Render deployment path and Neon PostgreSQL planned/connected for cloud persistence.
- The academy was expanded from a shallow six-summary learning area that reused a generic knowledge-check question into nine structured lessons. The recorded implementation commit is `6524566`.
- The optical-calculation and validation modules were separated from React UI so they could be unit tested.
- The linear designer, calculator, synthetic fault/measurement views, export/report area, and three-language interface formed the educational product core.

### 25 December 2026 — cloud-project and user-experience work
- Cloud project API/UI was added in commits `8b4cb79` and `8ed9a28`. It introduced authenticated cloud project list/create/read/update/delete, revision metadata and designer integration.
- The first cloud-project implementation hit CI lint issues: Ruff reported B008 for function-default `Depends(...)` declarations and unsorted imports. The route dependency declarations were changed to FastAPI `Annotated` aliases and imports were normalized in `8ed9a28`.
- The owner also ran Ruff and Pytest locally for that fix; the recorded local result was Ruff passing and all 13 API tests passing. A prior attempt to call Ruff from the system Python failed because Ruff was not installed in that interpreter. A temporary virtual environment under `/tmp/fiberlearn-ruff` was used to install/run it, avoiding a requirement to add the linter to the system Python environment.
- PR #1 was merged as commit `7ba7190`. It included the cloud-save target safety fix, project deletion confirmation, local setup dependency fixes, environment/config consistency, page-reload persistence, design validation, stable quiz option ordering, translation fixes, OTDR cursor correction, 100-project per-user limit, tests, docs, and the academy lazy-loading/bundle reduction.
- The Optics Lab at `/lab` was added with Snell/refraction, total internal reflection, NA, acceptance angle, V number, cutoff wavelength, approximate modes, mode-field diameter and chromatic broadening.
- Cloud revision retrieval/restore workflow and share links were added. Restore retrieves an owned older revision; the restored design is opened and saving creates a new revision rather than silently rewriting history.
- Share links encode the design in the URL fragment and validate/confirm before import; they are not private server-side storage.
- Page metadata/Open Graph text was added.
- The recorded pre-merge verification included web/API tests, Ruff, production build and headless browser checks using mocked auth/API for the relevant flows. It did not constitute a real signed-in production account test.
- A read-only database check at the time found migration 0001 applied and no saved projects. Neon history retention was observed as six hours.

### 26 December 2026 — hardening and release preparation
- PR #3 was merged with hardening; the recorded code commit is `436f239`.
- Calculation validation became explicit: blanks/invalid values do not become zero; invalid states do not show a pass/fail result; splitter ratios are not silently rounded.
- Web and API began sharing the design-contract acceptance cases.
- API concurrency was strengthened: expected revision became mandatory, project creation was serialized per owner for the 100-project limit, writes commit before the success response, and error responses stopped echoing invalid input.
- Cloud project listing was adjusted to request the maximum supported 100; revision conflicts surface the current revision.
- The migration runner was tested on empty and existing schemas and in concurrent runs; it was not executed on production.
- CI expanded to include PostgreSQL-backed API tests and Docker image build.
- Additional audit/hardening included auth token tests, per-account route rate limits, 1.1 MB request-body limit, readiness endpoint, safer logging, database health response redaction, and translated errors.
- The recorded pre-merge test point was 58 web tests and 74 API tests; the subsequent post-merge CI run `51935329194` passed four jobs, including Python 3.12/3.14 API runs and Docker build. Render deployment `dep-dcnpge942hec73cfc2gg` for `436f239` was reported live.

### 26 December 2026 — public release PR #5
PR #5, titled **“Prepare public web release and harden database test safety”**, was merged as code release commit `f6393b4e73775d5f59fde82b9acf7b9a9d8fdc08`.

It delivered/synchronized:
- CI PostgreSQL 18 service and dedicated `fiberlearn_test` database.
- Explicit opt-in and strict URL safeguards for destructive database tests.
- Public release README and clear supported-scope/limitations documentation.
- `SECURITY.md` with private vulnerability reporting and explicit secret/customer-data cautions.
- `CHANGELOG.md` and `RELEASE_NOTES.md`.
- Email OTP password-recovery UI in `AuthPanel.tsx`, using Neon Managed Auth and translated success/error states.
- Operational notes for migrations and backup/restore.
- Architecture, roadmap, project-context and web README updates.
- CI on the PR candidate and post-merge commit. Post-merge main CI run `51940548659` passed all four jobs: frontend test/build, API lint/tests on Python 3.12, API lint/tests on Python 3.14, and Docker build.
- Render deployment `dep-dcnq778m7kps738j3hj0` for `f6393b4e` reached `live`; logs showed successful application startup, `GET /` HTTP 200 and `GET /api/v1/health` HTTP 200.

The release verification counts recorded for this CI run were:
- 58 frontend tests and production build.
- 83 API tests on Python 3.12, with lint.
- 83 API tests on Python 3.14, with lint.
- Docker image build.

### 26 December 2026 — final documentation synchronization PR #6
PR #6, titled **“Sync release records with the deployed v0.1.0 build”**, was documentation-only and merged to `main` as:
`90d9b1f502cad2260f884f34ac6680fa4f229ee5`.

It synchronized `RELEASE_NOTES.md`, `CHANGELOG.md`, `docs/PROJECT_CONTEXT.md`, and `docs/ROADMAP.md` so the release record explicitly distinguished the tested code-release commit from the follow-up documentation commit and described remaining work honestly.

Final verification on the current main tip:
- GitHub Actions run `51940994989` completed successfully, 4/4 jobs (web tests/build, API lint/tests on Python 3.12, API lint/tests on Python 3.14, Docker build).
- Render automatically deployed the current main commit as `dep-dcnq94k9v7es73clco1g`, status `live`.
- Render logs for that deployment confirmed application startup, `GET /` HTTP 200 and `GET /api/v1/health` HTTP 200.
- No open pull requests remained after PR #6 at the recorded checkpoint.
- The latest deployment is for the current documentation-synchronized `main` tip. The feature/code release itself is commit `f6393b4e`.


### 26 December 2026 — complete project-history handoff PR #11

After the release documentation was synchronized in PR #6, a dedicated handoff record was added so future maintainers and assistants can recover the full project state without asking the owner to repeat the development history.

- Added `docs/PROJECT_HISTORY.md` (approximately 38,000 characters), containing the project mission, architecture, implemented product features, account/authentication and cloud-project design, security and validation improvements, development chronology, CI and release evidence, Render and Neon operations, backup/restore drill, exact limitations, public issues #7–#10, continuation priorities, and working agreement.
- Updated `docs/PROJECT_CONTEXT.md` to reference the detailed chronicle and preserve the distinction between the code-release commit and later documentation commits.
- PR #11, **“Document complete FiberLearn project history and handoff”**, was merged by squash as `dda382286d8c7ec94c4a345d7ead3bc98639af89`.
- PR CI run `51941647769` passed all four jobs. Post-merge CI run `51941767908` also passed all four jobs: web tests/build, API lint/tests on Python 3.12, API lint/tests on Python 3.14, and Docker build.
- Render automatically built and deployed the PR #11 merge commit as `dep-dcnqcggm7kps738j96ng`; its final status was `live`.
- This was documentation and handoff work only; it did not add product features, migrate production data, change authentication settings, or configure external backups.

## 7. CI, local workflow, and repository discipline

The current CI gate is configured to cover:
1. Web dependency install, frontend tests, and production build.
2. API dependency install, Ruff lint, and API tests on Python 3.12.
3. API dependency install, Ruff lint, and API tests on Python 3.14.
4. Docker build.

Render automatic deployment is configured for `main` and to wait for checks to pass (`autoDeploy: checksPass`). Do not bypass a red pipeline to publish a build.

The work used small reviewable GitHub PRs and CI rather than making the project owner's machine the only source of truth. Local command-line verification was used when available, but missing system-installed Ruff was addressed with a temporary virtual environment rather than making unnecessary system-wide changes. A generated Python `*.egg-info/` ignore rule and restoration of build-generated `tsconfig.tsbuildinfo` are also recorded in the earlier repository workflow.

For future work:
- inspect current `main` and recent commits before coding;
- branch, make focused changes, run or inspect the appropriate checks, open a PR, and merge only after required checks pass;
- confirm Render deployment of the exact merged commit;
- never force-push or overwrite the owner's local changes;
- do not ask the owner to rerun checks that GitHub/Render/Neon can verify remotely;
- give the owner concise instructions in Arabic only when an actual local action is unavoidable;
- never claim work was tested, live, or deployed without the corresponding evidence.

## 8. Hosting, release and operating characteristics

### Render
- Service: `fiberlearn-y6m4`.
- URL: https://fiberlearn-y6m4.onrender.com
- Region: Frankfurt.
- Runtime: Docker web service.
- Observed plan: Free.
- Branch: `main`.
- Auto deploy: checksPass.
- Health-check path: `/api/v1/health`.
- Environment variable names observed: `DATABASE_URL`, `FIBERLEARN_ENV`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`. Never record their values.

Free-plan services may sleep after inactivity (the project record observed roughly 15 minutes) and can take around a minute to wake. There is no production SLA on this plan. Do not upgrade or incur charges without the owner's explicit approval.

### Formal release record
The repository contains `RELEASE_NOTES.md` and `CHANGELOG.md` for Web Educational v0.1.0. A separate GitHub Releases page/tag was not created in the recorded workflow. Do not claim that a formal GitHub release tag exists unless it is later verified.

### Neon backup and restore drill
- Neon project: `restless-silence-71186515`.
- Production/default branch: `br-fragrant-glade-bg2ln39p`.
- Manual snapshot name: `fiberlearn-pre-release-2026-12-26`.
- Snapshot ID: `snap-blue-moon-bghmrbq5`.
- Isolated restore branch name: `fiberlearn-restore-drill-2026-12-26`.
- Restore branch ID: `br-fancy-math-bg5l83hv`.
- Observed history retention: 6 hours (`21600` seconds).

Read-only row-count checks matched between the source and restored branch:
- `app.projects`: 0
- `app.project_revisions`: 0
- `neon_auth.user`: 1
- `app.schema_migrations`: 1

No production data writes or migrations were performed as part of this restore drill. It proves a manual Neon snapshot-to-branch restore path, **not** an external encrypted dump restore. The snapshot and isolated restore branch were retained; do not delete them casually.

External encrypted backups have not been configured. The operational requirement is a PostgreSQL 18-compatible daily custom-format dump encrypted outside Neon and outside the repository, with seven daily and four weekly copies, alerting, and a tested isolated restore. Dumps contain user data and must never be committed or attached to ordinary CI artifacts.

## 9. Exact release scope and known limitations

The current public release supports educational learning and demonstrations. It must not be marketed as certified engineering planning or a physical measurement/acceptance instrument.

Not yet delivered or verified:
- Real production registration, sign-in, sign-out, reload/session-restoration and password-reset message delivery with a real mailbox.
- Two independent production accounts proving cloud project create/read/update/delete, revision history/restore, invalid-token rejection, and cross-user isolation.
- Dedicated production SMTP; shared Neon email delivery is not accepted as verified.
- Sign-up email verification (currently off).
- A verified JWT audience contract; do not guess `NEON_AUTH_AUDIENCE`.
- Automated encrypted external backup, alerting, retention and a tested `pg_dump`/`pg_restore` restore.
- Production migration automation; migration runner exists but migrations are deliberately not automatically applied at deploy.
- Distributed rate limiting. Current per-account memory counters are not shared across instances and unauthenticated requests have no rate limit.
- Branched PON graph, multiple ONTs, per-ONT budgets, feeder/distribution/drop modelling, loop/disconnected graph checks, and schema version 2.
- Instrument-grade measurement import and complete OTDR/power-meter test workflows.
- Cloud-synchronised lesson progress.
- Dedicated advanced PDF report design.
- Tauri desktop app packaging, installers, local API lifecycle, upgrades and uninstall tests on Linux/Windows/macOS.
- Full accessibility, keyboard, screen-reader, RTL, security, privacy, dependency, load/performance and operational reviews.
- Expert review of technical accuracy and language parity across all nine lessons.
- Formal GitHub Releases tag/page at the recorded checkpoint.

Additional design boundaries:
- Share links contain the design in a URL fragment; anyone holding the link can read it.
- Synthetic traces and fault scenarios are educational examples only.
- A successful Docker build or health endpoint does not validate every business workflow.
- The Neon restore drill did not validate an external backup service.
- A CI API test with a fake store does not validate production database CRUD.

## 10. Outstanding work tracked as GitHub issues

The following four open issues were created to make the next work packages explicit:

1. **#7 — Production acceptance for authentication and cloud projects**  
   https://github.com/mohamedbensayah/FiberLearn/issues/7  
   Execute the full real-mailbox/two-account acceptance plan: sign-up, sign-in, sign-out, session reload, password reset, session revocation, absent/invalid/expired tokens, account A project lifecycle and revisions, and denial of account B access to account A's private project. Requires safe test accounts/mailboxes; do not create real accounts or send mail without the required test setup.

2. **#8 — External encrypted scheduled backups + pg_dump restore drill**  
   https://github.com/mohamedbensayah/FiberLearn/issues/8  
   Choose a secure external destination, implement daily PostgreSQL 18-compatible dumps and encryption, seven-daily/four-weekly retention, failure alerting, and an isolated restore test. Do not invent credentials, commit dumps, or incur paid storage costs without approval.

3. **#9 — Branched PON topology and per-ONT budgets**  
   https://github.com/mohamedbensayah/FiberLearn/issues/9  
   Add feeder/distribution/drop segments, multi-stage splitter graph, multiple ONTs, per-ONT optical budgets, validation of loops/disconnected nodes, schema version 2 and migration/shared contract cases.

4. **#10 — FiberLearn Desktop (Tauri) packaging and validation**  
   https://github.com/mohamedbensayah/FiberLearn/issues/10  
   Implement desktop shell, start/stop lifecycle for local API, secure local secret storage, installers for Linux/Windows/macOS, CI, and install/upgrade/uninstall validation.

No open PRs remained at the last verified post-PR-#6 checkpoint. Issues #7–#10 remain the public backlog; their current state must be rechecked before beginning work.

## 11. Recommended continuation order

The highest-risk items should be handled first:

**First: production account/cloud acceptance (#7).** Verify Neon Auth with real test mailboxes, then use two separate test accounts to exercise the full user journey and prove ownership boundaries. Confirm what endpoints are protected and whether JWT audience validation can safely be enabled based on the real token contract.

**Second: external backups (#8).** Choose a provider only after the owner approves the destination and any cost. Implement encryption, least-privilege access, retention, alerting, and an isolated restore; a backup is not proven until restored.

**Third: PON domain model (#9).** Design and document a versioned graph schema, run shared acceptance cases in frontend/backend, and calculate a distinct path and loss budget per ONT. Treat schema migration compatibility as part of the feature.

**Fourth: desktop packaging (#10).** Only after shared web/domain behaviour stabilises, implement the Tauri process lifecycle and platform packaging tests.

In parallel, schedule specialist lesson review, measurement workflow improvements, accessibility/RTL/security reviews, and the advanced PDF report layout. Keep each workstream in a focused PR with a clear acceptance checklist.

## 12. Working agreement and hand-off instructions

The owner communicates in Arabic and prefers direct progress over repeated explanations or unnecessary manual test requests. Future assistants should:
- communicate in Arabic by default, leaving identifiers, commands, paths and technical names intact;
- read `docs/PROJECT_CONTEXT.md` and this complete history before starting substantial work;
- inspect the live repository and current service status rather than assuming the documentation has not become stale;
- independently use available GitHub, CI, Render and Neon integrations to verify what can be checked remotely;
- avoid requiring heavyweight IDEs or Codex workflows where connector-based repository work is available;
- do not repeat setup steps already completed;
- give only the one necessary local action when remote access cannot complete a task;
- never promise background execution or claim an asynchronous task will finish later;
- preserve the owner’s files and production data;
- separate the following statuses in every hand-off: implemented, unit/integration tested, deployed, live endpoint checked, and full real-user journey accepted;
- ask for explicit approval before creating paid infrastructure, turning on billing, sending real-user emails, or changing production data destructively;
- never store personal credentials, secrets, access tokens, database URLs, or private key material in memory or documentation.

### Compact restart prompt

Continue FiberLearn from the current `main` branch. Read `docs/PROJECT_CONTEXT.md`, then this `docs/PROJECT_HISTORY.md`, then inspect current commits, Actions, Render deployment and Neon state. Public Web Educational v0.1.0 is live. The code release is `f6393b4e73775d5f59fde82b9acf7b9a9d8fdc08`; PR #6 documentation checkpoint is `90d9b1f502cad2260f884f34ac6680fa4f229ee5`; the complete-history handoff PR #11 merged as `dda382286d8c7ec94c4a345d7ead3bc98639af89`. Post-merge CI run `51941767908` passed 4/4 and Render deploy `dep-dcnqcggm7kps738j96ng` is live. Do not claim full production readiness: two-account live auth/cloud acceptance and external encrypted backups are still open. Start with issues #7 and #8, then #9 and #10. Communicate in Arabic, work through the connected tools where possible, and never invent verification or incur costs without approval.


## 2026-12-26 — Branched PON and operations readiness

- Added a PON topology engine with multi-stage splitter traversal and per-ONT budgets.
- Added a localized PON designer, with editable splitter ratios, excess loss, ONT sensitivity, local persistence and versioned JSON import/export.
- Added tests for splitter division/excess separation, different ONT paths, disconnected nodes, loops, multiple parents and malformed imports.
- Added Tauri v2 shell scaffold with Linux CI compilation; desktop packaging and sidecar lifecycle remain incomplete.
- Added an encrypted external backup script and scheduled GitHub Actions workflow. The external destination and credentials remain owner-configured prerequisites; backup restore has not yet been proven.
- Inspected Neon Auth production configuration, confirmed the deployed origin is trusted and email/password OTP recovery is enabled, and set the application name to FiberLearn. Dedicated SMTP and real-mailbox/two-account acceptance remain open.


## 26 December 2026 — PR #20 merged and production deployment verified

The PON, desktop and operations-readiness work was finalized in PR #20, **“Finalize PON engineering controls, Tauri and operations foundations”**, and merged to `main` as commit `ac10f6196887721614e71fff50e13a5e7294b869`.

Verification evidence:
- Main CI run `51949469866`: all four core jobs succeeded (web build; API lint/tests on Python 3.12; API lint/tests on Python 3.14; container build).
- Desktop workflow run `51949469891`: job `linux-shell` completed successfully, including the “Build desktop shell” step. This is a successful Linux Tauri shell compile, not proof of signed/distributable installers or Windows/macOS support.
- Render deploy `dep-dcnreplckfvc73989100`: status `live`, exact commit `ac10f6196887721614e71fff50e13a5e7294b869`.

Delivered in PR #20:
- Branched PON graph engine and designer with OLT, multi-stage splitters, ONTs, feeder/distribution/drop segments, per-ONT optical budgets, validation, editable engineering parameters, local save and versioned JSON import/export.
- Tauri v2 application shell and Linux CI compilation workflow.
- PostgreSQL custom-format backup script using age encryption and S3-compatible upload, with a scheduled workflow and retention logic.
- Neon Auth application naming/configuration alignment and documented production acceptance boundaries.

Remaining verified limitations:
- PON designs currently save locally/export to JSON; authenticated cloud-project persistence for the branched design is not yet integrated.
- The external backup destination, age recipient and required GitHub Actions secrets/variables have not been configured; no external encrypted backup or external restore drill is claimed.
- Dedicated SMTP and real-mailbox sign-up/sign-in/password-recovery tests, plus a two-independent-account ownership/isolation acceptance test, remain outstanding.
- Tauri is a compiled Linux shell scaffold. Signed installers, Windows/macOS builds, local API sidecar lifecycle, secure native secret storage, auto-update, and install/upgrade/uninstall acceptance remain outstanding.

This release supersedes earlier entries that said PR #20 was awaiting merge or that the PON graph and Linux shell build were still pending. Older entries remain as historical chronology and must not be used as the current project state.


## 26 December 2026 — branched PON cloud persistence implementation

A follow-up implementation branch adds a strict schema-v1 `fiberlearn-branched-pon` project document alongside the existing linear network document. Backend validation rejects malformed topology, duplicate IDs, invalid edge direction/segment combinations, non-unique parents, unreachable nodes and cycles. API contract tests cover a valid branched design and an unreachable ONT. The React PON designer is now controllable by the workspace and a dedicated cloud panel supports account-scoped save/update, revision-guarded writes, load, history, opening a prior revision and deletion. Pending PR/CI and live production verification at the time this entry was authored.


## 26 December 2026 — PR #22 merged: PON cloud persistence

PR #22 was merged to `main` as `7d2a01a41ee5e0974f951a85649e93b9753190e5`. All PR checks succeeded: web build, API lint/tests on Python 3.12, API lint/tests on Python 3.14, container build, and Linux Tauri shell build. This adds a strict versioned `fiberlearn-branched-pon` project document contract, graph validation on the API, and account-scoped cloud save/update with optimistic revision checks, list/load, revision history/open old revision, and delete. Existing linear network document support remains unchanged. The merge commit's main-branch workflows and Render production deployment were still pending when this entry was written; record their exact results after completion.


## 26 December 2026 — Linux desktop package

PR #24 merged as `ea1a41449558663a01ef454a45f0822bbf91254d`. All five CI checks passed, including Tauri Linux Debian bundling and artifact upload. Workflow run `51952210163` produced `FiberLearn_0.1.0_amd64.deb` (3,201,148 bytes; package `fiber-learn`, version `0.1.0`, architecture `amd64`; SHA-256 `8f1903f6f0998f3d98c88b1c529d5da9878a5880a2aca837a43be32c6e854f79`). Package metadata and archive contents were inspected with `dpkg-deb --info` and `--contents`. This confirms a valid Debian package artifact, not a clean-machine install/runtime test or signed release. GitHub Actions artifact expires 25 January 2027. Linux package depends on `libwebkit2gtk-4.1-0` and `libgtk-3-0`.


## 26 December 2026 — PR #24: Linux Debian desktop package

PR #24 merged as `ea1a41449558663a01ef454a45f0822bbf91254d`. The Linux desktop workflow built a Debian package and uploaded it as a GitHub Actions artifact. The package was inspected with `dpkg-deb`; metadata and dependencies are recorded in the current context snapshot. This was package production and metadata inspection, not a clean-machine installation or full GUI acceptance test.

## 26 December 2026 — PR #25: project hand-off documentation

PR #25 merged as `47a8c4f24d28f81c521360a96aa1f825f6da4612`, updating the durable project hand-off documentation to include the Linux Debian package and current project state.

## 26 December 2026 — PR #26: Linux AppImage packaging

PR #26 merged as `694a2051f67ad193dc301a9fe90794c542aa2115`. The Tauri desktop workflow now builds Debian and AppImage bundles on Ubuntu 24.04 and uploads separate artifacts. The initial AppImage attempt exposed the absence of a usable square PNG icon in the Tauri bundle configuration; the bundle was corrected to use `icons/icon.png`, after which all PR checks passed. CI run `51954001766` produced artifact `17914910489` (`fiberlearn-linux-appimage`) and artifact `17914318750` (`fiberlearn-linux-deb`), with artifact retention through 25 January 2027.

The downloaded AppImage was 81,783,288 bytes, x86-64 ELF, AppImage type 2; its `--appimage-version` check succeeded. SHA-256: `c557c0b74d4cccf9d63fa2f53ec4a0d8a3668b5338d79e05b71c4441e3d14f35`. The Debian package was 3,201,148 bytes, package `fiber-learn` version `0.1.0`, architecture `amd64`, with runtime dependencies `libwebkit2gtk-4.1-0` and `libgtk-3-0`; SHA-256: `8f1903f6f0998f3d98c88b1c529d5da9878a5880a2aca837a43be32c6e854f79`.

These checks establish that CI produced structurally valid Linux package artifacts and that the AppImage runtime identifies itself. They do not establish a clean-machine install, GUI launch, upgrade/uninstall, local API lifecycle, or signed release. The artifacts were available as GitHub Actions artifacts until 25 January 2027. The owner was given local copies during the conversation; the durable reproducible source is the workflow and its artifacts, not a temporary assistant download path.

## 26 December 2026 — desktop platform work still outstanding

Windows packaging (NSIS `.exe` and MSI) and macOS packaging are not yet verified. Code signing requires platform-specific signing credentials/certificates and is not implied by unsigned CI bundles. Linux clean-install acceptance, Windows/macOS build acceptance, sidecar lifecycle, secure native secret storage, auto-update, and install/upgrade/uninstall tests remain separate acceptance tasks. Do not describe FiberLearn Desktop as a fully validated cross-platform release.


---

## 26 December 2026 — final engineering and release-status addendum (PR #28–#33)

This addendum supersedes earlier snapshot statements wherever they conflict. Older entries remain in place as chronology and are not current-state assertions.

- **Current main:** `2cc26bc17fed5cd9cd3cfd3177736d3bafbdcd9b` (PR #33).
- **PR #28:** upgraded vulnerable frontend test dependencies and enforced `npm audit --audit-level=moderate` in CI.
- **PR #29:** enforced PON splitter direct-output capacity in frontend and API.
- **PR #30:** changed PON cloud-project classification to use structured document `kind`, not a human-readable description string.
- **PR #31:** aligned the frontend PON validator more closely with the strict API contract and added shared valid/invalid fixtures used by TypeScript and Python tests.
- **PR #32:** required Managed Neon Auth JWT audience validation against the origin of `NEON_AUTH_BASE_URL`; added synthetic Ed25519 regression tests.
- **PR #33:** added the maintained `httpx2` development dependency to remove Starlette's legacy TestClient deprecation warning.
- **Main CI run `51962343384`:** all four jobs passed. Web: 90 tests. API: 98 tests on Python 3.12 and 98 on Python 3.14; lint passed. npm audit: zero vulnerabilities. Docker build passed.
- **Desktop PR #31 run `51961487806`:** Linux Debian/AppImage and Windows NSIS/MSI packages built, validated and uploaded as workflow artifacts. Packages are unsigned; no macOS build is claimed.
- **PON cloud storage:** project list classification now uses document `kind`, and the strict `fiberlearn-branched-pon` document is accepted by the project API with revision history.
- **Operations:** migrations remain explicit/manual. Neon snapshot-to-isolated-branch recovery was rehearsed with matching table counts. Encrypted S3-compatible external backup automation exists in the repository, but a successful external backup object and external restore drill are not verified.
- **Authentication:** JWT audience is now required according to the Managed Neon Auth issuer/audience origin contract. Real mailbox delivery and a production two-account sign-up/session/cloud CRUD acceptance journey remain unverified.
- **Rate limiting:** per-account counters remain process-local and are appropriate only for the current single Render instance; shared storage is required before horizontal scaling.
- **Readiness classification:** `READY WITH DOCUMENTED LIMITATIONS` for educational and demonstration use only. This does not claim production-grade engineering readiness, certified network acceptance, or field-measurement capability. Synthetic OTDR/fault data remains illustrative.
- **Authoritative documents:** `docs/FINAL_ENGINEERING_AUDIT.md`, `docs/FINAL_RELEASE_REPORT.md`, `docs/OPERATIONS.md` and `docs/ROADMAP.md`.


## 26 December 2026 — current verification addendum (PR #40–#42)

This addendum supersedes the older current-state snapshots above; those entries remain as chronology.

- PR #40 (`06186b55fc39ffa40f5dfa2b35e0a2e65857a141`) moved sign-in into the header and improved the PON designer. Its CI run `51972652277` passed 94 web tests and both API Python versions; desktop run `51972652322` built Linux Debian/AppImage and Windows NSIS/MSI package artifacts.
- PR #41 (`6243e0caf720d2532df30426390b790c16df8664`) added `docs/MEMORY.md` in Arabic and updated the project handoff index.
- PR #42 merged as `59a69d43bf6344149b659ac98ad6ffb6009ebc94`: browser PON validation now rejects detached/unreachable cycles, with a shared invalid fixture used by TypeScript and Python tests. CI now runs `pip-audit --strict` on the declared Python runtime dependencies.
- Post-merge main CI run `51975995996` passed all five jobs: 95 web tests; 100 API tests on Python 3.12; 100 on Python 3.14; Ruff; Docker build; npm audit; and pip-audit. The Python audit output was `No known vulnerabilities found`.
- Production status remains **NOT READY FOR PRODUCTION**. Real two-account/SMTP acceptance, external encrypted backup and restore, clean desktop OS lifecycle tests, E2E/accessibility, complete history/secret scanning, independent penetration/load tests and expert optical acceptance remain open.
- GitHub `main` was observed without branch protection. Require PR review and green checks before production use. Review old branch refs individually; do not bulk-delete unreviewed branches or merge the incomplete `feature/pon-topology` branch.


## 26 December 2026 — PR #43 documentation synchronization

- PR #43 refreshes the project context, Arabic memory, release report, engineering audit and production acceptance report after PR #42.
- It clarifies the scope distinction: educational/demo release may be presented with documented limitations, while production acceptance remains **NOT READY FOR PRODUCTION**.
- It replaces the duplicate `docs/QUALITY_AUDIT.md` body with a pointer to the canonical `docs/FINAL_ENGINEERING_AUDIT.md`.
- Render deployment `dep-dcnuqurbc2fs73fo5nr0` is `live` for application commit `59a69d4`. GET-only smoke run `51976859190` returned HTTP 200 for liveness and readiness; database was `ok`, auth was `configured`.
- Main desktop workflow run `51975996074` passed package builds and format validation for Linux Debian/AppImage and Windows NSIS/MSI. Clean-machine lifecycle acceptance is still open.


## 26 December 2026 — PR #43 post-merge main/deployment verification

- PR #43 was merged to main as `aa80ad749e7db005aeb33aa67e6afdd81b35343a`; it is a documentation-only commit. Application code remains at PR #42 baseline `59a69d4`.
- Main CI run `51977235820` passed all five jobs.
- Render deployment `dep-dcnutr0m7kps738parkg` for the current main head reached `live` on 26 December 2026 at 16:44 UTC.
- The prior GET-only readiness probe `51976859190` verified the unchanged application code at `59a69d4`: both health routes returned HTTP 200, database `ok`, auth `configured`.


## 26 December 2026 — PR #45 Python dependency and backup-script CI hardening

- PR #45 expands `pip-audit --strict` from runtime-only packages to the declared runtime, optional development and build-system requirements in `services/api/pyproject.toml`.
- The same CI job validates `scripts/backup-postgres.sh` syntax with `bash -n`.
- PR checks passed; the expanded Python environment reported no known vulnerabilities.
- This validates dependency metadata and shell syntax only. It does not prove that a real external encrypted backup can be uploaded or restored; S3 destination/credentials and an isolated restore drill remain outstanding.


## 26 December 2026 — PR #46 full-history secret scanning

- PR #46 adds the official Gitleaks Action v3 to CI and then invokes the pinned Gitleaks binary explicitly with `gitleaks git --log-opts="--all"` after a full-history checkout.
- The first attempt at the explicit scan failed because a recursive `find /tmp` entered protected runner temp folders; it did not report any secret. The workflow was corrected to use the action's pinned binary path.
- Successful PR/main scan results: main run `51980790476` passed all six jobs; Gitleaks 8.24.3 scanned **221 commits** across fetched refs and reported `no leaks found`.
- This does not replace reviewing the GitHub Security/Dependabot alert inventory, credential revocation/rotation for any future alert, or independent penetration testing.

## Current repository snapshot after PR #46

- Current main head: `03705f35d4564f02bd597b14fa79f848e550edc2` (PR #46, CI/security only). Application source baseline remains PR #42 commit `59a69d4`.
- Main CI run `51980790476` passed all six jobs, including expanded Python dependency audit and full-ref Gitleaks.
- Latest Render live deployment remains `dep-dcnv50h5efls73e7l4b0` for `fb089f3` (PR #45 CI-only); PR #46 changes workflows only. GET smoke run `51979302712` verified both health endpoints with database `ok` and auth `configured`.
- The repository currently has 47 branches (46 non-main), and `main` has no branch protection. No branches were deleted; the available connector exposes no delete-ref action, and squash-merged branches require individual review before cleanup.
- Production status remains **NOT READY FOR PRODUCTION** for the acceptance gaps in `FINAL_ACCEPTANCE_REPORT.md`.
