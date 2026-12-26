# FiberLearn — Project Context, Technical Record, and Long-Term Vision

> **Purpose:** Durable hand-off record for maintainers. This page combines the current implementation snapshot with historical decisions. The root `FINAL_ACCEPTANCE_REPORT.md` is authoritative for production acceptance; `docs/FINAL_RELEASE_REPORT.md` describes educational/demo scope only.
>
> **Current authoritative snapshot:** 26 December 2026 — application-code baseline: `59a69d43bf6344149b659ac98ad6ffb6009ebc94` (PR #42). Current main head: `aa80ad749e7db005aeb33aa67e6afdd81b35343a` (PR #43, documentation-only). PR #42 aligns browser/API PON reachability validation; PR #45 expands Python dependency auditing across runtime, development and build requirements and syntax-checks the backup script.
> **Repository:** <https://github.com/mohamedbensayah/FiberLearn> (public; Apache-2.0)
> **Production URL:** <https://fiberlearn-y6m4.onrender.com>
> **Verified application CI:** run `51975995996` passed all five jobs: 95 web tests, 100 API tests on Python 3.12, 100 on Python 3.14, Ruff, Docker build, npm audit, and `pip-audit --strict` (no known vulnerabilities reported). Current main-head documentation CI run `51977235820` also passed all five jobs.
> **Desktop workflow:** run `51975996074` successfully built Linux Debian/AppImage and Windows NSIS/MSI artifacts; artifact construction is not clean-machine install/launch/uninstall acceptance.
> **Render:** current main head `aa80ad749e7db005aeb33aa67e6afdd81b35343a` is `live` as deployment `dep-dcnutr0m7kps738parkg` (documentation-only over application baseline `59a69d4`). GET-only smoke run `51976859190` verified application baseline `59a69d4`: both health routes returned HTTP 200; readiness reported database `ok` and auth `configured`.
> **Readiness:** educational/demo scope only with documented limitations. Production acceptance remains **NOT READY FOR PRODUCTION** per the root `FINAL_ACCEPTANCE_REPORT.md`. See `docs/FINAL_RELEASE_REPORT.md` for the narrower educational release decision.
> **Repository controls:** `main` was observed without branch protection. Configure required PR review/status checks before production use. Review stale branches individually; do not bulk-delete refs with potentially unique work.
> **Canonical documents:** `FINAL_ACCEPTANCE_REPORT.md` (production gate), `docs/FINAL_RELEASE_REPORT.md` (educational scope), `docs/FINAL_ENGINEERING_AUDIT.md` (engineering assessment), `docs/OPERATIONS.md`, and `docs/MEMORY.md`.
> **Detailed history:** see `docs/PROJECT_HISTORY.md`; historical snapshots later in that file are chronology, not current state.

---


## 1. Executive summary

FiberLearn is an open-source, multilingual learning and engineering workspace for optical-fibre communications. Its purpose is to bring fibre-optic theory, FTTH/PON network planning, optical-budget calculations, educational fault simulation, measurement interpretation, and engineering reporting into one coherent product.

The product should grow beyond a collection of informational pages. The intended result is a practical learning-and-design environment in which a student can understand a concept, calculate a link, construct a passive optical path, simulate a fault, interpret measurement evidence, and produce a clear engineering report—all while being able to save and revisit their work.

The platform is intended to support **Arabic, French, and English**. It should remain approachable on modest computers and should not depend on unnecessarily heavy development or runtime tooling.

FiberLearn is an educational and engineering-support product. Until each model, workflow, and acceptance criterion has been independently validated against applicable standards, manufacturer data, calibrated instruments, and project specifications, the product must not claim that its simulations are certified field measurements or that its estimates replace professional engineering verification.

Implemented today: the trilingual academy, the Optics Lab (`/lab`), linear and branched PON designers, per-ONT budgets, cloud project persistence with revision history, a link-budget calculator, synthetic fault and OTDR views, reports, and Neon Auth with email OTP password recovery. The signed-in production journey with independent accounts has not been verified.

## 2. Product mission and long-term destination

### Mission

Make optical-fibre engineering understandable, teachable, measurable, and easier to design by combining rigorous explanations with interactive tools and traceable calculations.

### Long-term vision

Build a polished, reliable, multilingual optical-fibre academy and engineering workbench that can serve:

- Students and people entering telecommunications and fibre-optic work.
- Field technicians who need to understand installation, inspection, testing, and fault isolation.
- Network planners and engineers designing FTTH, FTTx, GPON, XG-PON, and XGS-PON access networks.
- Trainers and educators preparing lessons, exercises, and assessments.
- Teams that need consistent project records, calculations, and reports.

The future product should offer:

1. A structured engineering academy, from fundamental optics to advanced access-network engineering.
2. A reusable optical component and technology knowledge base.
3. A visual passive-optical-network designer with project save/load and version history.
4. Transparent, unit-aware optical calculations and link-budget analysis.
5. Interactive simulations of common network faults and their likely impact.
6. A measurement-learning environment for optical power meters, insertion-loss testing, inspection, and OTDR interpretation.
7. Traceable engineering reports and portable project exports.
8. User accounts, secure cloud storage, and eventually instructor/team collaboration.
9. A responsive web application and, when justified, a lightweight desktop edition sharing the same domain logic.
10. Sustainable open-source documentation, tests, releases, and contribution practices.

### Product principles

- **Technical correctness before visual polish.** Every equation needs defined variables, units, assumptions, and a reference or an explicit statement that it is an educational simplification.
- **Show the engineering.** Explain where each loss, margin, assumption, and result comes from rather than presenting unexplained numbers.
- **Three languages from the start.** Arabic, French, and English are product requirements, not a later translation task.
- **Respect the user's equipment.** Prefer efficient interfaces and modest dependencies; avoid requiring heavyweight IDEs or tooling for ordinary use.
- **Do not misrepresent simulated data.** Synthetic OTDR traces and fault scenarios must be labelled as synthetic/illustrative.
- **Privacy and ownership by design.** A user may only access their own private projects unless an explicit sharing model is introduced.
- **Preserve user work.** Use versioning, safe imports/exports, and clear conflict handling.
- **Keep the project maintainable.** Separate UI, API, persistence, and optical-domain logic.

## 3. Repository and application structure

Repository: `mohamedbensayah/FiberLearn`
Primary branch: `main`

The project is a monorepo with the following principal areas:

- `apps/web/` — React, TypeScript, and Vite web application.
- `apps/desktop/` — Tauri wrapper with CI package builds for Linux Debian/AppImage and Windows NSIS/MSI; packages are unsigned and full platform installation lifecycle acceptance remains open.
- `services/api/` — Python and FastAPI backend.
- `services/api/app/` — API routes, authentication, and database access.
- `services/api/migrations/` — SQL migrations for application data.
- `services/api/tests/` — API tests.
- `packages/optical-engine/` — intended home for pure optical-domain calculations and models.
- `packages/simulation-engine/` — intended home for network and fault-simulation domain models.
- `packages/i18n/` — shared localisation direction and conventions.
- `docs/` — specifications, architecture, roadmap, and operational documentation.
- `.github/workflows/ci.yml` — GitHub Actions continuous integration.
- `Dockerfile` and Render configuration — single-service container deployment of the web build and API.

### Frontend files that are important to understand

- `apps/web/src/App.tsx` — application shell, navigation, language selector, authentication panel placement, and API availability indicator.
- `apps/web/src/Workspace.tsx` — workspace routing and the network designer, calculator, simulator, measurement, and reporting views.
- `apps/web/src/LearningAcademy.tsx` — structured multilingual academy content and lesson experience.
- `apps/web/src/InteractiveVisuals.tsx` — lightweight visualisations used across the learning and engineering workspace.
- `apps/web/src/optical.ts` — existing calculation/domain helpers used by the UI.
- `apps/web/src/AuthPanel.tsx` and `apps/web/src/auth.ts` — Neon Auth account UI and browser client.
- `apps/web/src/style.css` — application visual system and component styling.

Do not assume that every planned package or directory is already a complete, independently validated engine. Check the current source before relying on that assumption.

## 4. What has been implemented and verified

The following state is based on repository inspection and deployment/CI records available on 25 December 2026.

### 4.1 Application shell and navigation

- React + TypeScript + Vite web application.
- Navigation to overview, learning, network designer, calculator, simulator, measurements, and reports.
- Arabic, French, and English language selection.
- Right-to-left layout support for Arabic and left-to-right layout for French/English.
- Responsive navigation and compact SVG/CSS visualisations.
- Frontend served by the FastAPI application in the production container.

### 4.2 Engineering Academy

The Learning Center was previously shallow: it presented six short lesson summaries and reused one generic knowledge-check question. This was identified as a major product-quality problem and replaced by the Engineering Academy in commit `6524566`.

The new academy source is `apps/web/src/LearningAcademy.tsx`. It contains nine structured technical lessons in Arabic, French, and English. The lesson model includes:

- Learning outcomes.
- Technical explanations and theory sections.
- Equations, variables, and units.
- Worked numerical examples.
- Practical field application.
- Common mistakes and interpretation cautions.
- Lesson-specific assessment questions and explanations.
- Course progress/completion tracking stored locally in the browser.
- Further reading and standards references.

The curriculum covers core fibre-optic propagation and engineering concepts, including fibre fundamentals, optical losses and decibels, passive optical components and access-network topics, and measurement/OTDR concepts. Always inspect the lesson catalogue in `LearningAcademy.tsx` for the exact current lesson titles and content; this file is the source of truth.

References included in the academy at the snapshot date include:

- ITU-T G.652 (08/2024), single-mode optical fibre and cable characteristics.
- ITU-T G.657 (08/2024), bending-loss-insensitive single-mode fibre.
- ITU-T G.9807.1 / XGS-PON, including the cited 2025 amendment.
- IEC 61280-4-2:2024, measurement of attenuation and optical return loss in installed single-mode cabling.

These references guide learning content; they do not, by themselves, validate every application calculation or field workflow.

### 4.3 Network Designer

The Network Designer supports an editable educational passive optical path. Existing UI/domain functionality includes:

- A named FTTH-style design.
- Fibre length, attenuation, transmitter power, receiver sensitivity, and target margin inputs.
- Adding/removing ODF, connector, fusion-splice, and passive-splitter nodes.
- Per-component loss values and splitter ratio/excess-loss inputs.
- A topology visualisation.
- Calculated fibre, component, ideal splitter-division, excess splitter, total path loss, receive power, and available margin.
- Local browser save/load and JSON import/export.

The Network Designer now includes `CloudProjectsPanel` (`apps/web/src/CloudProjectsPanel.tsx`), which connects the current design to the authenticated cloud-project API. Signed-in users can create a cloud project, load one, save changes, or save as a new project. The prior local browser save/load and JSON import/export remain available. The API and UI were merged in commit `8b4cb79` and the lint fix was deployed in commit `8ed9a28`. The deployment is confirmed `live`; however, a real signed-in create/load/update/delete workflow against production has not yet been independently exercised. Do not confuse a successful deployment with end-to-end verification.

### 4.4 Optical Calculator

The calculator provides an educational link-budget estimate with separate input fields for:

- Transmitter power (dBm).
- Fibre distance and attenuation (dB/km).
- Connector count and per-connector loss.
- Splice count and per-splice loss.
- Splitter ratio and excess loss.
- Other losses.
- Receiver sensitivity and required design margin.

It presents separate loss contributions, total loss, estimated received power, available margin, and an assessment against the entered margin target. It also has a dBm-to-mW power conversion display.

### 4.5 Fault Simulator

The simulator contains educational scenarios such as a healthy link, macrobend, contaminated connector, poor splice, and fibre cut. It models added loss and the resulting received power/margin and uses an illustrative visual trace.

All scenario data is synthetic and must remain clearly labelled. It is not evidence of a real fault or an instrument reading.

### 4.6 Measurement Lab

The measurement area includes an interactive illustrative OTDR explorer and a synthetic event table with example launch, connector, splice, and fibre-end events.

This is a learning tool, not a replacement for a calibrated OTDR, a light source and power meter, end-face inspection, or a standards-compliant acceptance procedure.

### 4.7 Engineering Reports

The reporting area summarises the current design and calculator values and supports JSON/CSV export and browser print/save-to-PDF. Reports include educational-use caveats.

### 4.8 Account and authentication foundation

- The frontend has an account panel for email/password registration, sign-in, sign-out, and email one-time-code password recovery.
- Password reset calls Neon Managed Auth's email OTP flow; Neon Auth revokes existing sessions on password reset.
- The browser client uses `@neon/auth` with `BetterAuthReactAdapter()` in `apps/web/src/auth.ts`.
- Neon Managed Auth (Better Auth) is the configured identity provider.
- `services/api/app/auth.py` verifies bearer JWTs using the configured JWKS endpoint and EdDSA, validates issuer and required claims, and exposes a verified subject to protected routes.
- `GET /api/v1/auth/me` is a protected endpoint that returns the verified user's subject.

Email verification during sign-up remains disabled. The configured Neon email provider is still Neon's shared sender; dedicated production SMTP and real mailbox delivery have not been tested. The mere presence of a sign-in UI does not mean every product route is protected or that all account workflows have been fully tested end to end. The real production account/cloud journey with two independent users remains open.

### 4.9 Backend and health endpoints

The FastAPI backend currently includes:

- `GET /api/v1/health` — application health.
- `GET /api/v1/health/database` — verifies database connectivity and checks for `app.projects`.
- `GET /api/v1/auth/me` — protected current-user identity endpoint.
- `/api/v1/projects` — authenticated project list and create endpoints.
- `/api/v1/projects/{project_id}` — authenticated project read, update, and delete endpoints.
- `/api/v1/projects/{project_id}/revisions` — authenticated project revision metadata.
- Static web app delivery from the built `apps/web/dist` directory, with SPA fallback handling.

Inspect `services/api/app/main.py` and the current route modules before claiming that additional API operations exist.

### 4.10 Cloud database foundation

A Neon PostgreSQL project named `fiberlearn` is provisioned in Frankfurt / AWS Europe Central 1. Its default branch is `main`.

The current application schema includes:

- `app.projects` — project owner subject, slug, name, description, JSON document, schema version, creation time, and update time. There is a uniqueness constraint on `(owner_subject, slug)` and an owner/update index.
- `app.project_revisions` — project ID, revision number, JSON document, schema version, creator subject, and creation time. There is a uniqueness constraint on `(project_id, revision)`.
- `app.schema_migrations` — applied migration identifiers.

Migration `services/api/migrations/0001_cloud_project_storage.sql` creates the schema and these tables. The tables and columns were inspected through Neon and found to exist on the default branch at the snapshot date.

**Current implementation state:** Authenticated project CRUD endpoints are now implemented in `services/api/app/projects.py` and registered in `services/api/app/main.py`. The UI is integrated into the Network Designer. The Neon schema was inspected and its existing tables/columns match the queries. SQL `EXPLAIN` was run against the production schema for read, create, update, delete, and revision-query shapes; no production rows were written during that inspection. Automated API tests use a fake project store, so they prove route validation/ownership logic but do not by themselves prove a real production database write/read cycle.

### 4.11 Deployment and CI

Production hosting is a Render web service:

- Service name: `fiberlearn-y6m4`.
- Public URL: <https://fiberlearn-y6m4.onrender.com>.
- Region: Frankfurt.
- Runtime: Docker container.
- Plan observed at snapshot: Free.
- Configured branch: `main`.
- Automatic deploy is enabled and is configured to wait for checks to pass.
- Health-check path: `/api/v1/health`.

The Render environment-variable names were verified as present (values are secret and must never be copied into this document):

- `DATABASE_URL`
- `FIBERLEARN_ENV`
- `NEON_AUTH_BASE_URL`
- `NEON_AUTH_JWKS_URL`

At the cloud-project release, the verified GitHub Actions run was `51854614145` for commit `8ed9a28e6b9f78dfbd7a6390386ca8b14f549c2b`; it completed with `success`. All three jobs passed:

- `web-build` — `npm ci` and `npm run build`.
- `api-tests (3.12)` — dependency installation, Ruff lint, and API tests.
- `api-tests (3.14)` — dependency installation, Ruff lint, and API tests.

Before the fix, the cloud-project commit `8b4cb79` failed CI because Ruff reported `B008` for function-default `Depends(...)` declarations and unsorted imports. Commit `8ed9a28` changed the route dependencies to FastAPI `Annotated` aliases and normalized imports. The owner then ran Ruff and Pytest locally; Ruff passed and all 13 API tests passed.

Render deployment `dep-dcneghjbc2fs73f6teeg` for commit `8ed9a28e6b9f78dfbd7a6390386ca8b14f549c2b` reached status `live` at approximately 22:04 UTC on 25 December 2026. This confirms Render's deployment state for the cloud-project API and UI. An external browser health request was not independently verified in this session, and the real signed-in project CRUD journey remains an outstanding live acceptance check.

#### Cloud Projects API and UI delivered in commits `8b4cb79` and `8ed9a28`

- `GET /api/v1/projects` — list the authenticated user's projects (limit/offset pagination).
- `POST /api/v1/projects` — create a project and its initial revision.
- `GET /api/v1/projects/{project_id}` — load one project owned by the authenticated user.
- `PATCH /api/v1/projects/{project_id}` — update project metadata/document and create the next revision.
- `GET /api/v1/projects/{project_id}/revisions` — list revision metadata.
- `DELETE /api/v1/projects/{project_id}` — delete a project owned by the authenticated user.

Security and data rules:
- The owner subject is obtained only from the verified Neon Auth bearer JWT (`sub`); never accept a client-supplied owner identifier as authority.
- Every project query/mutation is scoped to that verified subject.
- Request schemas reject extra fields, trim names/descriptions, validate slugs and schema versions, and cap project JSON documents at 1 MB.
- Updates use `expected_revision` plus a row lock to detect stale edits and return HTTP 409 rather than silently overwriting newer work.
- Project updates append revision records; deletes rely on the existing foreign-key cascade for revision cleanup.
- The browser component gets a token through `authClient.token()` and sends it as a Bearer token to the API.
- The panel is embedded in the Network Designer and presents sign-in, refresh, create, load, save-changes, and save-as-new actions in Arabic, French, and English.

Verification boundary:
- API route tests cover authentication requirement, owner isolation, owner-field rejection, revision conflicts, and document-size limits using a fake store.
- The source was checked against the live Neon schema with read-only SQL `EXPLAIN`; no production data was modified during that check.
- Do not claim production CRUD is fully end-to-end verified until an actual signed-in user creates, reloads, updates, and deletes a test project on the live service.

### 4.12 Review fixes, 25 December 2026 (PR #1, merged as `7ba7190`)

These changes were merged into `main` on 25 December 2026. GitHub CI passed and Render reported the deployment as successful. The live user journeys have not been exercised.

1. **Cloud data-loss bug:** clicking a project name selected it, and "Save changes" then overwrote it with the unrelated design on screen. A project is now targeted only after it is loaded or saved, and the button shows its name.
2. **Delete button:** added to each cloud project, with a confirmation dialog.
3. **Setup script:** `scripts/dev-api.sh setup` now installs all dependencies from `pyproject.toml` (`psycopg` and `PyJWT` were missing).
4. **Configuration:** `.env.example` lists the variables the code reads; `render.yaml` declares both Neon Auth variables; `tsconfig.tsbuildinfo` is no longer tracked.
5. **Persistence:** the network design draft and the chosen language survive a page reload; `<html lang>` follows the language.
6. **Validation:** designs from browser storage, imported files and cloud documents are checked by `isDesign` in `optical.ts`.
7. **Quizzes:** option order is shuffled in a stable way (`quizOrder.ts`); before, the third option was never correct.
8. **Translations:** calculator formula, splitter labels, OTDR table values and the local-storage note.
9. **Visuals:** the OTDR cursor dot now follows the trace.
10. **API:** limit of 100 cloud projects per user (HTTP 403).
11. **Bundle:** the academy loads on demand (main script about 616 kB to 502 kB).
12. **Tests:** Vitest tests for the link budget, validation and quiz order, run in CI; one API test for the project limit.
13. **Docs:** README, roadmap and architecture updated to match the code.

Local verification: 4 web tests and 14 API tests passed, Ruff passed, the web build passed, and a headless browser with mocked auth and API checked load/delete, reload persistence and page rendering. Production behaviour has not been checked in a real browser session.

Still open: revision restore, API rate limiting, migration and backup automation, real signed-in end-to-end test, component tests, further bundle splitting.

### 4.13 Optics Lab, revision restore and share links (25 December 2026)

- **Optics Lab** at `/lab` (`OpticsLab.tsx`, loaded on demand), in Arabic, French and English: Snell refraction and total internal reflection with a ray diagram, NA, acceptance angle, V number, cutoff wavelength, approximate mode count and mode-field diameter (Marcuse, 1.2 to 2.4), and first-order chromatic broadening. Pure equations and validity limits are in `physics.ts`, with tests in `physics.test.ts`.
- **Revision restore:** `GET /api/v1/projects/{id}/revisions/{revision}` (owner only). The cloud panel shows history; restoring opens the old design, and saving appends a new revision.
- **Share links:** the designer copies a link holding the design in the URL fragment (`share.ts`), validated on open and applied only after the user confirms. No server storage.
- **Page metadata:** Open Graph title and description.

Verification before merge: 9 web tests, 15 API tests, Ruff, build, and a headless browser with mocked auth and API (restore, save, share accept/decline, lab values, no horizontal overflow at 390, 900 and 1280 px). Not verified with a real signed-in account.

Database observation (read-only, 25 December 2026): migration `0001` applied, no saved projects yet, Neon history retention is 6 hours, so backups remain a priority.

Ideas not started: PON topology editor with splitter trees, PDF report design, lesson progress sync, offline (PWA) support, instructor mode.

### 4.14 Hardening, merged and deployed 26 December 2026 (PR #3, commit `436f239`)

- **Validation:** `optical.ts` returns structured errors; invalid or blank values are no longer read as zero, ratios are not rounded, and no result or verdict is shown for invalid input.
- **Design contract:** one set of limits for imports, share links, cloud documents and the API (`documents.py`), checked with shared cases in `packages/design-contract/`.
- **API:** `expected_revision` is mandatory; creations are serialised per owner so the limit of 100 holds; writes commit before the response; validation errors no longer echo input (a `NaN` value caused HTTP 500).
- **UI:** the cloud list requests all 100 projects; conflicts show the current revision.
- **Migrations:** `python -m app.migrate`, tested on an empty and an existing schema and under concurrent runs. Not run on production.
- **CI:** PostgreSQL service for API tests and a container build.

Added the same day (audit sections 4.9 to 4.11): token tests (expired, wrong issuer, wrong algorithm, wrong key, audience), per-account rate limit, 1.1 MB request limit, `/api/v1/health/ready`, logging without secrets, translated cloud and sign-in errors. `/health/database` no longer returns the database name.

Verification before merge: 58 web tests and 74 API tests passed (including PostgreSQL 16), Ruff passed, the web build passed, and a headless browser checked calculator and designer validation. The cloud panel and sign-in were not exercised in a browser. After merge, GitHub Actions run `51935329194` passed all four jobs: web tests/build, API lint/tests on Python 3.12, API lint/tests on Python 3.14, and Docker build. Render deployment `dep-dcnpge942hec73cfc2gg` for commit `436f239` is `live`.

## 5. Optical engineering rules that must be preserved

These are domain guardrails for future implementation. Add tests and references when extending them.

### 5.1 Refraction and total internal reflection

- Use Snell's law: `n1 sin(theta1) = n2 sin(theta2)`.
- Angles are measured from the interface normal, not from the interface surface.
- Total internal reflection requires propagation from higher refractive index to lower refractive index and an incidence angle greater than the critical angle.
- Critical angle: `theta_c = asin(n2 / n1)` for `n1 > n2`.
- A ray-bouncing diagram is a useful introductory model, but single-mode propagation is fundamentally a waveguide/mode problem, not merely a geometrical ray repeatedly reflecting.

### 5.2 Numerical aperture and normalised frequency

For an ideal step-index fibre in air:

- `NA = sqrt(n_core^2 - n_cladding^2)`.
- `V = (2 pi a / lambda) * NA`, with core radius `a` and free-space wavelength `lambda` in consistent units.
- The familiar ideal weak-guidance step-index single-mode cutoff is `V = 2.405`.

State the assumptions and avoid applying ideal step-index formulas indiscriminately to every real fibre design.

### 5.3 Optical power, dB, dBm, and attenuation

- dB is a logarithmic ratio; dBm is an absolute power level referenced to 1 mW.
- `Loss_dB = 10 log10(P_in / P_out)` for optical power.
- For a uniform span, `FibreLoss_dB = alpha_dB_per_km * Length_km`.
- Received power in dBm is transmitter power minus the sum of path losses, subject to consistent reference planes and an explicit loss inventory.
- Keep insertion loss, return loss, reflectance, and optical return loss conceptually distinct.

### 5.4 Splitters and link budgets

- Ideal equal division loss for a 1:N splitter is `10 log10(N)` dB.
- Real splitter insertion loss includes excess loss and must be based on the relevant component specification; do not silently treat an ideal division calculation as a guaranteed real-device loss.
- A basic link budget is `P_rx = P_tx - sum(path_losses)`.
- Available margin is `P_rx - receiver_sensitivity`, compared against a clearly specified required margin.
- A displayed pass/fail result is only as good as its input values, reference planes, wavelength, temperature assumptions, equipment data, and uncertainty allowances.

### 5.5 OTDR and field testing

- OTDR event distance is inferred from round-trip time: `d = c * t / (2 n_g)`, with group index `n_g`.
- Explain pulse width, event/dead zones, dynamic range, wavelength, launch fibre, receive fibre, reflective events, non-reflective events, gainers, and ghosts.
- An OTDR trace is not a substitute for end-to-end insertion-loss testing with a light source and power meter.
- Use appropriate inspection/cleaning procedures and laser-safety precautions. Never look into a fibre or connector; use an appropriate detector and safe handling process.
- Higher positive optical return loss generally indicates less returned/reflected power; avoid confusing ORL and reflectance sign conventions.

## 6. Important current limitations and unfinished work

This section is deliberately explicit so future assistants do not overstate project readiness.

1. **Cloud Projects:** implemented and deployed, but no signed-in create-to-delete journey with two accounts has been verified on production.
2. Project CRUD must derive `owner_subject` only from the verified JWT subject. Never accept a client-supplied owner identifier as authority.
3. The migration runner and integration tests exist. Read-only Neon inspection on 26 December 2026 found migration `0001_cloud_project_storage` recorded in `app.schema_migrations`. A manual Neon snapshot was restored to an isolated branch and row counts matched; encrypted external backups and scheduled automation are still absent (`docs/OPERATIONS.md`). Neon history retention is 6 hours.
4. Authentication should be verified end to end: registration, sign-in, sign-out, session restore after reload, access-token retrieval, invalid/expired tokens, and protected project endpoints. The account panel now includes email OTP password recovery; real delivery testing with a dedicated production mail provider remains open.
5. README, roadmap and architecture were reconciled in PR #1 (section 4.12).
6. Calculations are validated and tested in `optical.ts` and `physics.ts`; uncertainty handling, sourced reference values and a separate package are still missing.
7. Current fault and measurement views are synthetic educational tools. Realistic instrument workflows and equipment-specific behavior require additional work.
8. User-level lesson progress is currently local browser state; cloud synchronisation and cross-device learning progress are not confirmed.
9. Instructor tools, course administration, shared team workspaces, public project sharing, and collaborative editing are future ideas, not current features.
10. Tauri desktop packaging, installation, updates, and cross-platform verification are not yet a finished release.
11. Accessibility, comprehensive RTL review, security review, load/performance testing, and production operations need a formal release pass.
12. A live deployment status of `live` confirms Render deployment state; it is not proof that every user journey works correctly. Test actual critical workflows before a production-ready claim.

## 7. Recommended roadmap and priority order

### Priority 1 — Production workflow and data protection

- Verify registration, sign-in, session restoration, cloud create/load/update/restore/delete, and two-account ownership isolation on the live service.
- Configure encrypted scheduled backups outside Neon and the repository; complete and record a restore drill.
- Keep migrations backward-compatible and use a Neon staging branch before any future production migration.

### Priority 2 — Verify cloud projects live and protect the data

- Run register, sign-in, create, edit, restore and delete with two accounts on production.
- Schedule backups and perform one restore drill (`docs/OPERATIONS.md`).
- Decide on email verification and password reset; remove `localhost` from the production auth origins.

### Priority 3 — Real PON topology

- Graph model with splitter stages and several ONTs, per-path budgets, schema version 2.

### Priority 4 — Deepen practical engineering workflows

- Add dispersion concepts and their engineering implications.
- Add connector end-face inspection, contamination and cleaning, UPC/APC distinction, insertion loss, reflectance, and ORL.
- Add OLT/ODN/ONT and GPON/XG-PON/XGS-PON planning scenarios.
- Improve splitter trees, feeder/distribution/drop modelling, connector/splice inventories, and optical-budget checks.
- Add power-meter/source test workflows and reference-setting practice.
- Improve OTDR event analysis, pulse-width trade-offs, dead zones, launch/receive fibres, gainers, ghosts, and fault location.
- Clearly separate simulated training traces from actual imported instrument files.

### Priority 5 — Academy, assessment, and learning quality

- Review lesson accuracy and references with domain specialists.
- Add prerequisites, learning paths, more worked examples, problem sets, answer explanations, and mastery checks.
- Keep all three language editions equivalent in technical depth—not just translated headings.
- Add accessible equation presentation and diagrams that remain legible on smaller screens.
- Consider course completion certificates only after defining meaningful assessment standards.

### Priority 6 — Release readiness and sustainability

- Security and privacy review, including rate limits, file/document size limits, session handling, and ownership tests.
- Automated migration and backup/restore drills.
- Accessibility, keyboard, screen-reader, and RTL checks.
- Monitoring, logs, failure alerts, and documented recovery steps.
- Versioned API/project schemas and safe import compatibility.
- Release notes, contributor guide, issue templates, licence checks, and a public roadmap.
- Desktop packaging only after shared web functionality and core domain logic are stable.

## 8. Architecture and implementation guidance

- Keep FastAPI request handlers thin. Put validation, business logic, database access, and domain calculations in focused modules.
- Keep optical calculation logic independent of React, FastAPI, Tauri, and persistence.
- Use Pydantic request/response schemas and explicit response contracts.
- Parameterise SQL; never build SQL by concatenating user-controlled values.
- Always filter project queries by the verified authenticated subject.
- Do not expose database connection strings, JWTs, auth secrets, email secrets, or provider credentials in logs, commits, docs, or frontend bundles.
- Preserve the existing Neon Auth integration unless there is a clear technical reason and an explicit migration plan.
- Use migrations as code. Do not run ad-hoc production schema modifications merely to get a feature working.
- Make changes in small, reviewable commits. Avoid unrelated refactors during feature work.
- Keep UI components localised and avoid hard-coded technical strings in a single language.
- Test domain calculations and API security boundaries, not just whether a page renders.
- Do not claim tests were run unless their actual results are available.

## 9. Working protocol for future AI assistants

When continuing this project, the assistant should:

1. Read this file first, then inspect the current repository `main` branch and recent commit history. This document is a hand-off snapshot, not a replacement for checking live source.
2. Confirm the current commit, CI state, Render deploy state, and live health before making statements about production.
3. Compare current code with the implementation state described here. New commits may have advanced or changed the project.
4. Treat the unfinished-work list as a starting point, not a claim that nothing has changed since the snapshot.
5. Use Arabic for ordinary communication with the owner unless the owner asks for another language. Keep technical identifiers and source-code names unchanged.
6. Be direct and minimise repetitive manual checks. Inspect the repository, CI, Render, and database through available connected tools before asking the owner to repeat checks that can be performed remotely.
7. Do not assume the owner can or wants to use Codex or a heavyweight IDE. When a local action is unavoidable, prefer one clear, safe terminal command or a small downloadable patch with explicit safeguards.
8. Never promise background work or claim that a package was deployed until there is evidence.
9. Preserve existing local user changes. Never reset, force-push, or overwrite work as a shortcut.
10. Distinguish clearly between **implemented**, **tested**, **deployed**, **live-verified**, and **planned**.

### Compact hand-off prompt

We are continuing FiberLearn, an Arabic/French/English optical-fibre learning and engineering workbench (React/Vite, FastAPI, Neon Auth and PostgreSQL, Render). Read `docs/PROJECT_CONTEXT.md` and `docs/PROJECT_HISTORY.md`, then check `main`, CI and the live deployment before relying on either snapshot. The Web Educational v0.1.0 release is live; the signed-in cloud journey is not verified on production. Never overstate implementation, test or deployment status.

## 10. Release checklist for a production-ready claim

Do not describe FiberLearn as fully complete or production-ready until the following are all evidenced:

- [x] Current source, release notes, changelog, README, and roadmap agree for Web Educational v0.1.0.
- [x] CI passed on deployed commit `f6393b4e` (4/4 jobs, run `51940548659`).
- [x] Render deploy for commit `f6393b4e` is `live`.
- [x] Render logs confirm the new container started, the web root returned HTTP 200, and `/api/v1/health` returned HTTP 200.
- [ ] Database health is verified without leaking secrets.
- [ ] Account registration, sign-in, sign-out, and session restoration work on the live site.
- [ ] Protected API endpoints reject absent, invalid, and expired credentials.
- [ ] Cross-user project access is denied.
- [ ] Project create/read/update/delete and revision conflict handling work end to end, if cloud projects are enabled.
- [~] Migration and Neon snapshot-to-branch recovery are documented and exercised; encrypted external backups and external restore drill remain open.
- [ ] Optical formulas and reference cases have domain tests and documented assumptions.
- [ ] Synthetic measurement/simulation data is clearly labelled everywhere.
- [ ] Arabic, French, English, RTL/LTR, mobile, keyboard, and accessibility reviews are complete.
- [ ] Security, privacy, dependency, and operational reviews are complete.
- [ ] Public release notes state limitations and supported workflows honestly.

---

**Maintainer note:** Keep this document practical and factual. Update the snapshot commit, deployment, verified features, pending work, and hand-off prompt whenever a substantial milestone lands. Never put secrets or personal account credentials here.


## 11. Public educational web release checkpoint — 26 December 2026

- Repository visibility is public and repository license metadata reports Apache-2.0.
- PR #5 (`f6393b4e`) is merged to `main`; CI run `51940548659` passed all four jobs: web tests/build, API lint/tests on Python 3.12, API lint/tests on Python 3.14, and Docker build.
- Render deploy `dep-dcnq778m7kps738j3hj0` for that exact commit is `live`.
- Render logs confirm the new container started successfully, `GET /` returned HTTP 200, and `GET /api/v1/health` returned HTTP 200.
- The web release includes email one-time-code password recovery; existing sessions are revoked after password reset. Email verification on sign-up remains disabled, and the shared Neon email provider has not been validated with a real production mailbox.
- The CI database service now uses PostgreSQL 18 and a dedicated `fiberlearn_test` database. Destructive tests require an explicit flag and reject non-loopback URLs, unexpected database names, alternate ports, and URI routing overrides.
- Neon read-only inspection found no cloud projects or revisions stored at the time of inspection. A manual Neon snapshot (`snap-blue-moon-bghmrbq5`) was restored to an isolated branch (`br-fancy-math-bg5l83hv`); project, revision, auth-user and migration row counts matched. No production data was written during the drill.
- Remaining acceptance work: real sign-up/sign-in/session and cloud CRUD with two independent accounts; dedicated SMTP and real mailbox testing; encrypted external backups and external restore; complete PON graph design; desktop packaging; and full accessibility/security/load review.


## 26 December 2026 — PON, desktop and operations readiness update

A follow-up engineering branch adds a branched passive optical network designer:
- Explicit OLT, multi-stage splitter and ONT nodes with feeder, distribution and drop fibre sections.
- Per-ONT loss budgets, including separate fibre, connector, splice, ideal splitter division, splitter excess and other-loss terms.
- Validation for splitter ratios, missing/disconnected nodes, multiple parents, invalid segment types and loops.
- Arabic, French and English UI, local browser save/load and versioned JSON import/export.
- Unit tests cover different per-ONT paths and malformed/disconnected topologies.

The same branch adds a Tauri v2 desktop shell scaffold and a Linux shell build workflow. This is not yet a signed distributable or a fully offline desktop client: no local FastAPI sidecar, native secret storage, auto-update, or Windows/macOS packaging has been acceptance-tested.

Encrypted external backup code has been added: daily GitHub Actions workflow, pg_dump custom-format script, age encryption, S3-compatible upload, daily/weekly retention, and restore-drill instructions. It is not operational until the owner configures the external bucket and required GitHub Actions secrets/variables. No external backup restore drill has been completed.

Production Neon Auth state was inspected: the Render origin is trusted, email/password is enabled, email OTP is configured for password recovery, and session revocation on password reset is enabled. The app name is set to FiberLearn. The configured sender remains Neon's shared SMTP; no dedicated SMTP delivery test or two-account production acceptance has been performed.

The changes are under review in PR #19 (final verification branch). Merge only after all checks pass on the exact final head. PON cloud-project persistence is not yet integrated; PON projects currently use local save/import/export.


## 26 December 2026 — authoritative PR #20 release status

This section supersedes earlier forward-looking statements in this document that described branched PON and the Linux Tauri shell as not yet implemented or still awaiting merge. Historical chronology below is retained for auditability.

- PR #20, “Finalize PON engineering controls, Tauri and operations foundations”, was merged to `main` as `ac10f6196887721614e71fff50e13a5e7294b869`.
- Core CI run `51949469866` passed all four jobs: web build, API tests/lint on Python 3.12, API tests/lint on Python 3.14, and container build.
- Desktop workflow run `51949469891` completed successfully; the Linux Tauri shell build step passed. This verifies compilation of the Linux shell, not signed installers, Windows/macOS packages, a local API sidecar, auto-update, or full install/upgrade/uninstall acceptance.
- Render deployment `dep-dcnreplckfvc73989100` is `live` for the exact PR #20 merge commit above. Production URL: https://fiberlearn-y6m4.onrender.com.
- The PON designer supports branched OLT/splitter/ONT topologies, multi-stage splitters, feeder/distribution/drop links, per-ONT budgets, input validation, Arabic/French/English UI, local persistence and versioned JSON import/export. PON designs are not yet integrated with authenticated cloud-project persistence.
- The encrypted PostgreSQL backup script and scheduled workflow are merged, but no external bucket/credentials have been configured and no external encrypted backup/restore drill is verified. The existing Neon snapshot-to-branch drill is not a substitute.
- Neon Auth configuration has the production Render origin trusted, email/password enabled, and OTP password recovery configured. Dedicated SMTP delivery and real-mailbox/two-account production acceptance remain unverified. Sign-up email verification remains disabled.
- Do not describe FiberLearn as 100% production accepted. The remaining gates are real-account/mailbox acceptance, external encrypted backup plus restore, PON cloud persistence, and complete desktop distribution/lifecycle work.


## 26 December 2026 — branched PON cloud persistence

PR in progress: `feat/pon-cloud-projects`. The existing owner-scoped cloud project API now has a strict `fiberlearn-branched-pon` schema-v1 document contract in addition to linear network designs. The API validates node/link shape, unique identifiers, exactly one OLT, parent cardinality, segment direction, splitter/ONT constraints, graph reachability and cycles. The web workspace now keeps the PON design in parent state and provides a PON-specific cloud project panel for create/update (optimistic revision guard), list/load, revision history/open old revision and delete. PON records are tagged with a dedicated description so they are separated from linear network projects in the panel. This does not prove production two-account acceptance; real mailbox/account isolation tests remain required.


## 26 December 2026 — PR #22 merged: PON cloud projects

PR #22 (`feat: persist branched PON designs in cloud projects`) is merged to `main` as `7d2a01a41ee5e0974f951a85649e93b9753190e5`. The PR head passed all five checks: web build, API tests/lint on Python 3.12, API tests/lint on Python 3.14, container build, and Linux Tauri shell build. The PR adds the `fiberlearn-branched-pon` schema-v1 document contract and a dedicated cloud panel for PON save/update, load, revision history/open-old-revision, and delete, reusing the authenticated owner-scoped project API. Production Render deployment for this commit is pending at the time of this snapshot; verify the deploy before claiming the PON cloud workflow is live.


## 26 December 2026 — Linux desktop package

PR #24 merged as `ea1a41449558663a01ef454a45f0822bbf91254d`. All five CI checks passed, including Tauri Linux Debian bundling and artifact upload. Workflow run `51952210163` produced `FiberLearn_0.1.0_amd64.deb` (3,201,148 bytes; package `fiber-learn`, version `0.1.0`, architecture `amd64`; SHA-256 `8f1903f6f0998f3d98c88b1c529d5da9878a5880a2aca837a43be32c6e854f79`). Package metadata and archive contents were inspected with `dpkg-deb --info` and `--contents`. This confirms a valid Debian package artifact, not a clean-machine install/runtime test or signed release. GitHub Actions artifact expires 25 January 2027. Linux package depends on `libwebkit2gtk-4.1-0` and `libgtk-3-0`.


## 26 December 2026 — current verified hand-off (PR #26 and Linux desktop artifacts)

This section supersedes older snapshot statements above wherever they conflict. The repository's current state must still be rechecked before further work.

- Current main commit: `694a2051f67ad193dc301a9fe90794c542aa2115` (PR #26, Linux AppImage packaging).
- PR #24 merged Linux Debian packaging as `ea1a41449558663a01ef454a45f0822bbf91254d`; PR #25 updated the durable project documentation as `47a8c4f24d28f81c521360a96aa1f825f6da4612`; PR #26 added AppImage packaging and merged as `694a2051f67ad193dc301a9fe90794c542aa2115`.
- PR #26 checks passed: API tests on Python 3.12 and 3.14, container build, web build, and Linux desktop shell/package workflow.
- Linux workflow run `51954001766` produced Actions artifacts `fiberlearn-linux-appimage` (artifact ID `17914910489`) and `fiberlearn-linux-deb` (artifact ID `17914318750`), each retained by GitHub Actions until 25 January 2027.
- AppImage downloaded and inspected in the maintainer session: `FiberLearn_0.1.0_amd64.AppImage`, 81,783,288 bytes, x86-64 ELF, AppImage type 2; `--appimage-version` succeeded. SHA-256: `c557c0b74d4cccf9d63fa2f53ec4a0d8a3668b5338d79e05b71c4441e3d14f35`.
- Debian package: `FiberLearn_0.1.0_amd64.deb`, 3,201,148 bytes, package `fiber-learn`, version `0.1.0`, architecture `amd64`; dependencies `libwebkit2gtk-4.1-0` and `libgtk-3-0`. SHA-256: `8f1903f6f0998f3d98c88b1c529d5da9878a5880a2aca837a43be32c6e854f79`.
- The Debian package metadata/archive and AppImage executable format were inspected. Neither package has yet been installed and acceptance-tested on a clean user machine. The AppImage runtime version check is not a full GUI launch test.
- Desktop workflow now builds both `deb` and `appimage` bundles on Ubuntu 24.04 and uploads them as separate Actions artifacts. The Tauri bundle uses `apps/desktop/src-tauri/icons/icon.png`.
- User-facing artifact files were assembled in the assistant's temporary session for delivery; the authoritative reproducible outputs remain the GitHub Actions artifacts. Do not treat temporary download paths as repository files.

### Desktop release status and boundaries

Implemented and CI-produced: Linux Debian and AppImage packages. Not yet proven: clean-install/upgrade/uninstall, full GUI launch on the owner's machine, desktop local API sidecar lifecycle, secure native secret storage, automatic updates, code signing, Windows/macOS packaging, and platform acceptance. Windows CI is being added as a separate work item; until its run passes, do not claim Windows installers exist. No macOS build is currently claimed.

### Current infrastructure and operational caveats

- Production web app: <https://fiberlearn-y6m4.onrender.com>.
- Neon manual snapshot-to-branch recovery drill was completed and documented earlier; this is not an external encrypted backup restore.
- External encrypted backup automation still requires owner-provisioned S3-compatible destination and GitHub secrets/variables, including an age recipient. No real external backup upload or restore has been verified.
- Dedicated SMTP and real mailbox delivery / two-account production acceptance remain unverified. Do not turn on sign-up email verification or claim end-to-end account acceptance without this evidence.
- Never write secret values, access tokens, database URLs, SMTP credentials, or private keys into these documents.
