# FiberLearn — Project Context, Technical Record, and Long-Term Vision

> **Purpose of this document:** This is the durable hand-off record for anyone (human maintainer or AI assistant) continuing FiberLearn. It records the product's purpose, verified implementation state, technical decisions, outstanding work, and the intended destination. Read this before proposing changes or asking the owner to re-explain the project.
>
> **Snapshot date:** 25 December 2026
> **Repository:** <https://github.com/mohamedbensayah/FiberLearn>
> **Production URL:** <https://fiberlearn-y6m4.onrender.com>
> **Last verified application commit before this document is added:** `6524566228616057fefe947eab7fc08eb922f50e` (`Build engineering academy learning center`)

---

## 1. Executive summary

FiberLearn is an open-source, multilingual learning and engineering workspace for optical-fibre communications. Its purpose is to bring fibre-optic theory, FTTH/PON network planning, optical-budget calculations, educational fault simulation, measurement interpretation, and engineering reporting into one coherent product.

The product should grow beyond a collection of informational pages. The intended result is a practical learning-and-design environment in which a student can understand a concept, calculate a link, construct a passive optical path, simulate a fault, interpret measurement evidence, and produce a clear engineering report—all while being able to save and revisit their work.

The platform is intended to support **Arabic, French, and English**. It should remain approachable on modest computers and should not depend on unnecessarily heavy development or runtime tooling.

FiberLearn is an educational and engineering-support product. Until each model, workflow, and acceptance criterion has been independently validated against applicable standards, manufacturer data, calibrated instruments, and project specifications, the product must not claim that its simulations are certified field measurements or that its estimates replace professional engineering verification.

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
- `apps/desktop/` — Tauri desktop direction/prototype area; desktop packaging is not yet a finished, verified release.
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

At commit `6524566`, local browser storage is the implemented persistence path for this designer. Do not tell users that cloud project save/load is live until the separate Cloud Projects update is verified as merged and deployed.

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

- The frontend has an account panel for email/password registration, sign-in, and sign-out.
- The browser client uses `@neon/auth` with `BetterAuthReactAdapter()` in `apps/web/src/auth.ts`.
- Neon Managed Auth (Better Auth) is the configured identity provider.
- `services/api/app/auth.py` verifies bearer JWTs using the configured JWKS endpoint and EdDSA, validates issuer and required claims, and exposes a verified subject to protected routes.
- `GET /api/v1/auth/me` is a protected endpoint that returns the verified user's subject.

The mere presence of a sign-in UI does not mean every product route is protected or that all account workflows have been fully tested end to end. Maintain this distinction.

### 4.9 Backend and health endpoints

The FastAPI backend currently includes:

- `GET /api/v1/health` — application health.
- `GET /api/v1/health/database` — verifies database connectivity and checks for `app.projects`.
- `GET /api/v1/auth/me` — protected current-user identity endpoint.
- Static web app delivery from the built `apps/web/dist` directory, with SPA fallback handling.

Inspect `services/api/app/main.py` and the current route modules before claiming that additional API operations exist.

### 4.10 Cloud database foundation

A Neon PostgreSQL project named `fiberlearn` is provisioned in Frankfurt / AWS Europe Central 1. Its default branch is `main`.

The current application schema includes:

- `app.projects` — project owner subject, slug, name, description, JSON document, schema version, creation time, and update time. There is a uniqueness constraint on `(owner_subject, slug)` and an owner/update index.
- `app.project_revisions` — project ID, revision number, JSON document, schema version, creator subject, and creation time. There is a uniqueness constraint on `(project_id, revision)`.
- `app.schema_migrations` — applied migration identifiers.

Migration `services/api/migrations/0001_cloud_project_storage.sql` creates the schema and these tables. The tables and columns were inspected through Neon and found to exist on the default branch at the snapshot date.

**Important state distinction:** The database tables exist, but at commit `6524566` the API did not yet expose complete project CRUD endpoints. Database provisioning is not the same as implemented application-level cloud storage.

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

GitHub Actions run `51851925828` for commit `6524566` completed successfully. The following jobs passed:

- `web-build` — `npm ci` and `npm run build`.
- `api-tests (3.12)` — dependency installation, lint, and tests.
- `api-tests (3.14)` — dependency installation, lint, and tests.

Render deployment `dep-dcne5gk9v7es73c9hju0` for commit `6524566` reached status `live` at approximately 21:41 UTC on 25 December 2026. This confirms that Render completed the deployment, but always re-check the live service and health endpoint when making a new release.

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

1. **Cloud Projects UI/API:** A separate implementation package was prepared on 25 December 2026 (`FiberLearn_Cloud_Projects_Update.zip`). It contains an authenticated projects API, a network-designer cloud panel, revision handling, and API tests. At the time this document was prepared, the owner had not yet supplied terminal output confirming that package was applied, committed, pushed, and deployed. Treat this feature as **pending verification**, not as live functionality. The old package's installer expects the repository to be at the academy baseline commit `6524566`; after this context document is committed, that exact-head guard may need to be refreshed before using the package. Never bypass its safety checks; inspect and rebuild the patch against the latest `main` if needed.
2. Project CRUD must derive `owner_subject` only from the verified JWT subject. Never accept a client-supplied owner identifier as authority.
3. Database migration automation and a documented backup/restore process are not yet confirmed as complete.
4. Authentication should be verified end to end: registration, sign-in, sign-out, session restore after reload, access-token retrieval, invalid/expired tokens, and protected project endpoints.
5. The README and roadmap were found to contain stale statements describing authentication, database integration, and deployment as pending even though some of those foundations are already present. Update them carefully to reflect verified reality; do not merely delete all remaining caveats.
6. Optical calculations need a dedicated, well-tested domain layer with unit conversions, boundary validation, reference cases, uncertainty handling, and clearly versioned assumptions.
7. Current fault and measurement views are synthetic educational tools. Realistic instrument workflows and equipment-specific behavior require additional work.
8. User-level lesson progress is currently local browser state; cloud synchronisation and cross-device learning progress are not confirmed.
9. Instructor tools, course administration, shared team workspaces, public project sharing, and collaborative editing are future ideas, not current features.
10. Tauri desktop packaging, installation, updates, and cross-platform verification are not yet a finished release.
11. Accessibility, comprehensive RTL review, security review, load/performance testing, and production operations need a formal release pass.
12. A live deployment status of `live` confirms Render deployment state; it is not proof that every user journey works correctly. Test actual critical workflows before a production-ready claim.

## 7. Recommended roadmap and priority order

### Priority 1 — Stabilise project continuity and documentation

- Keep this document current whenever a significant architectural or deployment state changes.
- Reconcile `README.md`, `docs/ROADMAP.md`, and `docs/ARCHITECTURE.md` with actual implemented state.
- Maintain a short release record with commit SHA, CI run, Render deployment, and verified URL/health status.

### Priority 2 — Complete secure cloud project storage

- Re-check and, if necessary, regenerate the prepared Cloud Projects patch against the latest `main`.
- Implement create/list/load/update/delete endpoints using verified Neon Auth bearer tokens.
- Enforce per-user ownership at every query and mutation.
- Validate JSON document size, schema version, project slug, names, and fields.
- Use transactions for project updates plus revision insertion.
- Use optimistic concurrency (expected revision) so newer edits cannot be silently overwritten.
- Expose a clear save/load/list experience in the Network Designer.
- Provide explicit API error states, session-expiry handling, and offline/local fallback.
- Run CI and deploy; then verify the actual signed-in workflow on the live site.

### Priority 3 — Make the optical engine trustworthy

- Move core equations and domain types out of React components into a pure optical-engine package.
- Establish explicit SI/unit conventions and safe conversions.
- Add tests for refraction, NA, V-number, attenuation, splitter division/excess loss, link budgets, dBm/mW conversions, and margin calculations.
- Use traceable reference cases and identify the applicable wavelength and component class.
- Add validation ranges and explain uncertainty instead of manufacturing false precision.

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

> We are continuing FiberLearn, an open-source Arabic/French/English optical-fibre learning and engineering workbench. Read `docs/PROJECT_CONTEXT.md` first. Then inspect the current `main` branch and deployment state; do not assume this snapshot is still current. The deployed academy release at the 25-Dec-2026 snapshot is commit `6524566`. The project includes a React/Vite frontend, FastAPI backend, Neon Managed Auth, Neon PostgreSQL, and Render hosting. Preserve technical accuracy, secure user-level project ownership, and the distinction between synthetic simulations and field measurements. The long-term goal is a rigorous multilingual academy plus network designer, validated optical calculator, fault/measurement lab, cloud project history, and traceable reports. Work in small safe commits, use available remote tools to inspect before asking for manual checks, and never overstate what is implemented or deployed.

## 10. Release checklist for a production-ready claim

Do not describe FiberLearn as fully complete or production-ready until the following are all evidenced:

- [ ] Current source, documentation, and roadmap agree.
- [ ] CI passes on the release commit.
- [ ] Render deploy for that exact commit is `live`.
- [ ] Public web root and `/api/v1/health` respond successfully.
- [ ] Database health is verified without leaking secrets.
- [ ] Account registration, sign-in, sign-out, and session restoration work on the live site.
- [ ] Protected API endpoints reject absent, invalid, and expired credentials.
- [ ] Cross-user project access is denied.
- [ ] Project create/read/update/delete and revision conflict handling work end to end, if cloud projects are enabled.
- [ ] Migration, backup, restore, and recovery processes are documented and exercised.
- [ ] Optical formulas and reference cases have domain tests and documented assumptions.
- [ ] Synthetic measurement/simulation data is clearly labelled everywhere.
- [ ] Arabic, French, English, RTL/LTR, mobile, keyboard, and accessibility reviews are complete.
- [ ] Security, privacy, dependency, and operational reviews are complete.
- [ ] Public release notes state limitations and supported workflows honestly.

---

**Maintainer note:** Keep this document practical and factual. Update the snapshot commit, deployment, verified features, pending work, and hand-off prompt whenever a substantial milestone lands. Never put secrets or personal account credentials here.
