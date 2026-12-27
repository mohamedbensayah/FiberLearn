# FiberLearn — Project History

**Created:** 27 December 2026 — This file reconstructs the project's history from available evidence (Git commit log and `docs/PROJECT_CONTEXT.md`). It is not a restored copy of a prior file.

---

## 1. Foundation and Early Development (December 25, 2026)

All commits below were authored on **25 December 2026**, forming the initial foundation of FiberLearn.

| Commit | Hash | Date (UTC+1) | Message | Source |
|--------|------|--------------|---------|--------|
| 1 | `f299bd4` | 2026-12-25 20:09:51 | Prepare FiberLearn cloud deployment foundation | Git log --reverse --all |
| 2 | `f2be8d0` | 2026-12-25 20:30:08 | Fix Python package discovery for deployment | Git log --reverse --all |
| 3 | `dff12af` | 2026-12-25 20:33:55 | Fix Python import ordering | Git log --reverse --all |
| 4 | `35aaee6` | 2026-12-25 20:40:35 | Add Neon database connectivity check | Git log --reverse --all |
| 5 | `2fa8dc0` | 2026-12-25 20:49:41 | Ignore Python package metadata | Git log --reverse --all |
| 6 | `19884d8` | 2026-12-25 21:02:49 | Add Neon authentication to FiberLearn | Git log --reverse --all |
| 7 | `f030de6` | 2026-12-25 21:20:10 | Add client-side navigation routes | Git log --reverse --all |
| 8 | `8c67c11` | 2026-12-25 21:31:38 | Add functional optical learning and engineering tools | Git log --reverse --all |
| 9 | `25e32bf` | 2026-12-25 21:46:33 | Add interactive optical visuals and navigation polish | Git log --reverse --all |

### Verified facts
- The repository was initialized with a Python FastAPI backend and Neon Auth integration within a single development session on 25 December 2026. [Git log]
- Early commits established cloud deployment foundation, package discovery, import ordering, database connectivity check, Python metadata, Neon authentication, client navigation routes, functional optical tools, and interactive visuals. [Git log]

### Documented claims
- `docs/PROJECT_CONTEXT.md` §1 attributes the project's purpose to bringing fibre-optic theory, FTTH/PON network planning, optical-budget calculations, educational fault simulation, measurement interpretation, and engineering reporting into one coherent product. [§1]
- The production URL <https://fiberlearn-y6m4.onrender.com> and GitHub repository <https://github.com/mohamedbensayah/FiberLearn> are referenced in §1. [§1]

### Unverified items
- No tags, releases, or issue numbers from this early period are documented in `PROJECT_CONTEXT.md`. The commit messages above are the only source.

---

## 2. Engineering Academy and Early Features (December 25, 2026)

| Commit | Hash | Date (UTC+1) | Message | Source |
|--------|------|--------------|---------|--------|
| 10 | `6524566` | 2026-12-25 22:39:44 | Build engineering academy learning center | Git log --reverse --all |

### Verified facts
- Commit `6524566` replaced the shallow "Learning Center" (six lesson summaries and one generic knowledge-check question) with the new "Engineering Academy" (`apps/web/src/LearningAcademy.tsx`). [§4.2]
- The new academy contains **nine structured technical lessons** in Arabic, French, and English, with learning outcomes, theory sections, equations with variables and units, worked numerical examples, practical field application, common mistakes and interpretation cautions, lesson-specific assessment questions and explanations, local browser progress tracking, and further reading/standards references. [§4.2]
- Curriculum covers core fibre-optic propagation and engineering concepts: fibre fundamentals, optical losses and decibels, passive optical components and access-network topics, and measurement/OTDR concepts. [§4.2]
- References included: ITU-T G.652 (08/2024), ITU-T G.657 (08/2024), ITU-T G.9807.1 / XGS-PON (with 2025 amendment), IEC 61280-4-2:2024. [§4.2] — these guide content but do not validate every calculation or field workflow.

### Documented claims
- `PROJECT_CONTEXT.md` §4.2 describes the academy's lesson model and curriculum in detail. [§4.2]

### Unverified items
- End-to-end verification of lesson content accuracy or standards alignment has not been recorded.

---

## 3. Cloud Projects Storage (December 25, 2026)

| Commit | Hash | Date (UTC+1) | Message | Source |
|--------|------|--------------|---------|--------|
| 11 | `8b4cb79` | 2026-12-25 22:52:48 | Add authenticated cloud project storage | Git log --reverse --all |

### Verified facts
- Commit `8b4cb79` added authenticated cloud project storage: both API routes (list, create, read, update, delete, revisions) and the UI `CloudProjectsPanel` component (`apps/web/src/CloudProjectsPanel.tsx`). [§4.3, §4.10, §4.12 item 11]
- API endpoints implemented: `GET /api/v1/projects`, `POST /api/v1/projects`, `GET /api/v1/projects/{project_id}`, `PATCH /api/v1/projects/{project_id}`, `GET /api/v1/projects/{project_id}/revisions`, `DELETE /api/v1/projects/{project_id}`. [§4.10]
- Security model: `owner_subject` obtained only from verified Neon Auth bearer JWT (`sub`); never accept client-supplied owner identifier. Every project query/mutation scoped to that verified subject. [§4.10, §4.12 item 10]
- Neon PostgreSQL schema includes `app.projects`, `app.project_revisions`, `app.schema_migrations` with uniqueness constraints on `(owner_subject, slug)` and `(project_id, revision)`. Migration `0001_cloud_project_storage.sql` creates these tables. [§4.10]
- Browser component obtains token via `authClient.token()` and sends as Bearer token to API. [§4.10]
- UI embedded in Network Designer presenting sign-in, refresh, create, load, save-changes, and save-as-new actions in Arabic, French, and English. [§4.12 item 13]
- Ruff B008 (function-default `Depends(...)`) and unsorted imports caused CI failure on this commit. Fixed in `8ed9a28`. [§4.11, §4.14]

### Documented claims
- `PROJECT_CONTEXT.md` §4.10 and §4.12 items 10 and 13 describe the cloud projects API, UI, and security in detail. [§4.10, §4.12]

### Unverified items
- "A real signed-in create/load/update/delete workflow against production has not yet been independently exercised." [§4.10]
- "Do not claim production CRUD is fully end-to-end verified until an actual signed-in user creates, reloads, updates, and deletes a test project on the live service." [§4.10]
- SQL `EXPLAIN` was read-only; no production rows were written during inspection. [§4.10]

---

## 4. Comprehensive Project Context (December 25, 2026)

| Commit | Hash | Date (UTC+1) | Message | Source |
|--------|------|--------------|---------|--------|
| 12 | `3dbffc1` | 2026-12-25 22:58:21 | Add comprehensive FiberLearn project context | Git log --reverse --all |

### Verified facts
- Commit `3dbffc1` added `docs/PROJECT_CONTEXT.md` — the primary hand-off record covering product purpose, technical decisions, implementation state, outstanding work, and long-term vision. [This file, introduction]
- Snapshot date: **26 December 2026** (note: file says "Snapshot date: 26 December 2026" at its very beginning). [Beginning of PROJECT_CONTEXT.md]
- Production URL: <https://fiberlearn-y6m4.onrender.com>. [Beginning of PROJECT_CONTEXT.md]
- Deployed commit: `436f239` (PR #3). [Beginning of PROJECT_CONTEXT.md]
- GitHub Actions run `51935329194` succeeded (4/4 jobs); Render deploy `dep-dcnpge942hec73cfc2gg` is `live`. [Beginning of PROJECT_CONTEXT.md]
- Release state: PR #3 merged and deployed; signed-in production journey and backup restoration remain unverified. [Beginning of PROJECT_CONTEXT.md]

### Documented claims
- `PROJECT_CONTEXT.md` itself is the source for all sections 1–10 within it. [The file]
- Repository structure: monorepo with `apps/web/`, `apps/desktop/`, `services/api/`, `packages/optical-engine/`, `packages/simulation-engine/`, `packages/i18n/`, `docs/`, `.github/workflows/ci.yml`, `Dockerfile`, `render.yaml`. [§3]
- Frontend files: `App.tsx`, `Workspace.tsx`, `LearningAcademy.tsx`, `InteractiveVisuals.tsx`, `optical.ts`, `AuthPanel.tsx`, `auth.ts`, `style.css`. [§3]
- Backend: FastAPI with health, database health, auth/me, projects CRUD, revisions endpoints. [§4.9]
- Cloud database: Neon PostgreSQL `fiberlearn` in Frankfurt/AWS Europe Central 1. [§4.10]
- Render deployment: service `fiberlearn-y6m4`, region Frankfurt, plan Free, Docker container, automatic deploy on `main`. [§4.11]
- Environment variables (secret): `DATABASE_URL`, `FIBERLEARN_ENV`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`. [§4.11]

### Unverified items
- No independent verification of the Render deploy status or GitHub Actions run IDs beyond what's stated in the document.

---

## 5. Review Fixes — 25 December 2026 (PR #1, merged as `7ba7190`)

| Commit | Hash | Date (UTC+1) | Message | Source |
|--------|------|--------------|---------|--------|
| 13 | `7ba7190` | 2026-12-25 23:26:58 | Fix review findings (#1) | Git log --reverse --all |

### Verified facts
- PR #1 merged as commit `7ba7190` on 25 December 2026. GitHub CI passed; Render reported deployment successful. Live user journeys not exercised. [§4.12]
- **13 specific fixes:**
  1. Cloud data-loss bug: clicking project name selected it; "Save changes" overwrote it with unrelated design. Now project targeted only after load/save; button shows its name. [§4.12 item 1]
  2. Delete button added per cloud project, with confirmation dialog. [§4.12 item 2]
  3. Setup script `scripts/dev-api.sh setup` now installs all dependencies from `pyproject.toml` (previously missing `psycopg` and `PyJWT`). [§4.12 item 3]
  4. `.env.example` lists variables code reads; `render.yaml` declares both Neon Auth variables; `tsconfig.tsbuildinfo` no longer tracked. [§4.12 item 4]
  5. Persistence: network design draft and chosen language survive page reload; `<html lang>` follows language. [§4.12 item 5]
  6. Validation: designs from browser storage, imported files and cloud documents checked by `isDesign` in `optical.ts`. [§4.12 item 6]
  7. Quizzes: option order shuffled in a stable way (`quizOrder.ts`); before, the third option was never correct. [§4.12 item 7]
  8. Translations: calculator formula, splitter labels, OTDR table values, and local-storage note. [§4.12 item 8]
  9. Visuals: OTDR cursor dot now follows the trace. [§4.12 item 9]
  10. API: limit of 100 cloud projects per user (HTTP 403). [§4.12 item 10]
  11. Bundle: academy loads on demand (main script ~616 kB → 502 kB). [§4.12 item 11]
  12. Tests: Vitest tests for link budget, validation and quiz order; one API test for project limit. [§4.12 item 12]
  13. Docs: README, roadmap and architecture updated to match code. [§4.12 item 13]
- Local verification: 4 web tests and 14 API tests passed, Ruff passed, web build passed, headless browser with mocked auth and API checked load/delete, reload persistence and page rendering. Production behaviour not checked in real browser session. [§4.12]

### Documented claims
- All 13 items are extracted from `PROJECT_CONTEXT.md` §4.12. [§4.12]

### Unverified items
- Production behaviour not verified in real browser session.

---

## 6. Optics Lab, Revision Restore and Share Links (25 December 2026)

| Commit | Hash | Date (UTC+1) | Message | Source |
|--------|------|--------------|---------|--------|
| 14 | `476de35` | 2026-12-25 23:44:06 | Add optics lab, revision restore and share links (#2) | Git log --reverse --all |

### Verified facts
- Commit `476de35` added Optics Lab at `/lab` (`OpticsLab.tsx`, loaded on demand), in Arabic, French and English. [§4.13]
- Optics Lab content: Snell refraction and total internal reflection with ray diagram, numerical aperture (NA), acceptance angle, V number, cutoff wavelength, approximate mode count and mode-field diameter (Marcuse, 1.2 to 2.4), and first-order chromatic broadening. Pure equations and validity limits in `physics.ts`, with tests in `physics.test.ts`. [§4.13]
- **Revision restore:** `GET /api/v1/projects/{id}/revisions/{revision}` (owner only). Cloud panel shows history; restoring opens old design, and saving appends a new revision. [§4.13]
- **Share links:** designer copies a link holding the design in the URL fragment (`share.ts`), validated on open and applied only after user confirms. No server storage. [§4.13]
- Page metadata: Open Graph title and description. [§4.13]

### Verification before merge (per §4.13)
- 9 web tests, 15 API tests, Ruff, build, and a headless browser with mocked auth and API checked: restore, save, share accept/decline, lab values, no horizontal overflow at 390, 900 and 1280 px.
- **Not verified with a real signed-in account.**

### Database observation (read-only, 25 December 2026)
- Migration `0001` applied; no saved projects yet; Neon history retention is 6 hours; backups remain a priority. [§4.13]

### Ideas not started (per §4.13)
- PON topology editor with splitter trees, PDF report design, lesson progress sync, offline (PWA) support, instructor mode.

### Documented claims
- All items above from `PROJECT_CONTEXT.md` §4.13. [§4.13]

### Unverified items
- Real signed-in account testing for restore/share not performed.

---

## 7. Hardening, Merged and Deployed 26 December 2026 (PR #3, commit `436f239`)

| Commit | Hash | Date (UTC+1) | Message | Source |
|--------|------|--------------|---------|--------|
| 15 | `436f239` | 2026-12-26 11:33:51 | Harden validation, security and persistence (#3) | Git log |

### Verified facts
- PR #3 merged as commit `436f239` on **26 December 2026**. GitHub CI passed and Render reported deployment successful. Live user journeys not exercised. [§4.14]
- GitHub Actions run `51935329194` passed all four jobs: web tests/build, API lint/tests on Python 3.12, API lint/tests on Python 3.14, and Docker build. Render deployment `dep-dcnpge942hec73cfc2gg` for commit `436f239` is `live`. [§4.14]
- **Validation:** `optical.ts` returns structured errors; invalid or blank values are no longer read as zero; ratios are not rounded; no result or verdict shown for invalid input. [§4.14]
- **Design contract:** one set of limits for imports, share links, cloud documents and the API (`documents.py`), checked with shared cases in `packages/design-contract/`. [§4.14]
- **API:** `expected_revision` is mandatory; creations are serialised per owner so the limit of 100 holds; writes commit before the response; validation errors no longer echo input (a `NaN` value caused HTTP 500). [§4.14]
- **UI:** the cloud list requests all 100 projects; conflicts show the current revision. [§4.14]
- **Migrations:** `python -m app.migrate`, tested on an empty and an existing schema and under concurrent runs. Not run on production. [§4.14]
- **CI:** PostgreSQL service for API tests and a container build. [§4.14]
- **Added same day (audit sections 4.9–4.11):** token tests (expired, wrong issuer, wrong algorithm, wrong key, audience), per-account rate limit, 1.1 MB request limit, `/api/v1/health/ready`, logging without secrets, translated cloud and sign-in errors. `/health/database` no longer returns the database name. [§4.14]

### Verification before merge (per §4.14)
- 58 web tests and 74 API tests passed (including PostgreSQL 16), Ruff passed, web build passed, and a headless browser checked calculator and designer validation.
- Cloud panel and sign-in were not exercised in a browser. [§4.14]

### Render deployment
- Dep `dep-dcnpge942hec73cfc2gg` for commit `436f239` is `live`. [§4.14]

### Documented claims
- All items from `PROJECT_CONTEXT.md` §4.14. [§4.14]

### Unverified items
- Cloud panel and sign-in not exercised in browser during verification.

---

## 8. Historical Timeline Summary (All Commits)

```
f299bd4  Prepare FiberLearn cloud deployment foundation                                 (2026-12-25 20:09:51)
f2be8d0  Fix Python package discovery for deployment                                    (2026-12-25 20:30:08)
dff12af  Fix Python import ordering                                                     (2026-12-25 20:33:55)
35aaee6  Add Neon database connectivity check                                            (2026-12-25 20:40:35)
2fa8dc0  Ignore Python package metadata                                                 (2026-12-25 20:49:41)
19884d8  Add Neon authentication to FiberLearn                                           (2026-12-25 21:02:49)
f030de6  Add client-side navigation routes                                              (2026-12-25 21:20:10)
8c67c11  Add functional optical learning and engineering tools                          (2026-12-25 21:31:38)
25e32bf  Add interactive optical visuals and navigation polish                            (2026-12-25 21:46:33)
6524566  Build engineering academy learning center                                       (2026-12-25 22:39:44)
8b4cb79  Add authenticated cloud project storage                                        (2026-12-25 22:52:48)
3dbffc1  Add comprehensive FiberLearn project context                                    (2026-12-25 22:58:21)
8ed9a28  Fix project API lint and dependency annotations                                 (2026-12-25 23:03:07)
a757cbc  Update project context after cloud projects release                             (2026-12-25 23:15:00)
7ba7190  Fix review findings (#1)                                                        (2026-12-25 23:26:58)
1764074  Record that the review fixes are merged and deployed                            (2026-12-25 23:31:45)
476de35  Add optics lab, revision restore and share links (#2)                           (2026-12-25 23:44:06)
436f239  Harden validation, security and persistence (#3)                                (2026-12-26 11:33:51)
e55f6c0  Harden destructive database tests and release records                            (2026-12-26 11:52:05)
```

### Branch structure (as of 27 December 2026)
- **Current branch:** `fix/release-readiness-and-test-safety` at `e55f6c0` (HEAD). Contains all commits above.
- **`main` branch:** at `a757cbc` ("Update project context after cloud projects release") — note: `main` does not include commits `7ba7190` through `e55f6c0`; those are on `fix/release-readiness-and-test-safety` only.
- **Remote tracking:** `origin/main` → `436f239`; `origin/fix/release-readiness-and-test-safety` → `e55f6c0`.
- **Git status:** clean — no uncommitted changes.

### Verified facts from Git
- Complete commit history extracted via `git log --oneline --reverse --all`. [Git log]
- Branch relationships verified via `git branch -a --contains` and `git log --oneline --graph -20`. [Earlier checks]
- All commit hashes verified via `git cat-file -t <hash>` → `commit`. [Earlier check]
- Commit dates extracted via `git log -1 --format="%H | %ai | %s" <hash>`. [Earlier check]

### Documented claims
- Timeline ordering and dates as shown above, as extracted from Git. [Git log]
- Branch structure as described, matching the current repository state. [Git branch output]

### Unverified items
- No older history before `f299bd4` (December 25, 2026) is available in the local repository; this represents the earliest recoverable commit.

---

## 9. Technical Decisions and Architecture

### Optical engineering rules (from §5 of PROJECT_CONTEXT.md)
These guardrails are documented as must-be-preserved for future implementation:

| Rule | Description | Source |
|------|-------------|--------|
| 5.1 | Snell's law: `n1 sin(theta1) = n2 sin(theta2)`. Angles from interface normal. TIR requires higher n to lower n and incidence > critical angle. Critical angle: `theta_c = asin(n2/n1)` for `n1 > n2`. Ray diagram is introductory model only; single-mode is waveguide/mode problem. | §5.1 |
| 5.2 | NA = sqrt(n_core^2 - n_cladding^2). V = (2πa/λ) · NA. Ideal weak-guidance step-index single-mode cutoff V = 2.405. State assumptions; avoid applying ideal formulas indiscriminately. | §5.2 |
| 5.3 | dB is logarithmic ratio; dBm absolute referenced to 1 mW. Loss_dB = 10 log10(P_in/P_out). Fibre loss = alpha_dB_per_km · Length_km. Received power = transmitter power − sum of path losses (explicit reference planes). Keep insertion loss, return loss, reflectance, ORL conceptually distinct. | §5.3 |
| 5.4 | Ideal equal-division loss for 1:N splitter = 10 log10(N) dB. Real splitter includes excess loss (per component spec). Basic link budget P_rx = P_tx − sum(path_losses). Available margin = P_rx − receiver_sensitivity (vs. required margin). Pass/fail only as good as inputs, references, wavelength, temperature, equipment data, uncertainty. | §5.4 |
| 5.5 | OTDR event distance d = c · t / (2 n_g). Pulse width, event/dead zones, dynamic range, wavelength, launch fibre, receive fibre, reflective/non-reflective events, gainers, ghosts. OTDR trace ≠ insertion-loss testing with light source and power meter. Inspection/cleaning, laser-safety. Higher positive ORL = less returned/reflected power; avoid confusing ORL and reflectance sign conventions. | §5.5 |

### Documented claims
- All five rules are quoted from `PROJECT_CONTEXT.md` §5. [§5]

### Architecture guidance (from §8 of PROJECT_CONTEXT.md)
- Keep FastAPI request handlers thin. Put validation, business logic, database access, domain calculations in focused modules. [§8]
- Keep optical calculation logic independent of React, FastAPI, Tauri, persistence. [§8]
- Use Pydantic request/response schemas and explicit response contracts. [§8]
- Parameterise SQL; never build SQL by concatenating user-controlled values. [§8]
- Always filter project queries by verified authenticated subject. [§8]
- Do not expose database connection strings, JWTs, auth secrets, email secrets, or provider credentials in logs, commits, docs, or frontend bundles. [§8]
- Preserve existing Neon Auth integration unless clear technical reason and explicit migration plan. [§8]
- Use migrations as code; do not run ad-hoc production schema modifications. [§8]
- Make changes in small, reviewable commits; avoid unrelated refactors. [§8]
- Keep UI components localised; avoid hard-coded technical strings in a single language. [§8]
- Test domain calculations and API security boundaries, not just page rendering. [§8]

### Documented claims
- All guidance items from `PROJECT_CONTEXT.md` §8. [§8]

---

## 10. Review Fixes and Hardening Details (from PROJECT_CONTEXT.md)

### PR #1 fixes (25 December 2026, §4.12)
- **Cloud data-loss bug** → project now targeted only after load/save; button shows name.
- **Delete button** per cloud project with confirmation dialog.
- **Setup script** `scripts/dev-api.sh setup` now installs all `pyproject.toml` dependencies.
- **Configuration:** `.env.example`, `render.yaml`, `tsconfig.tsbuildinfo` adjustments.
- **Persistence:** design draft and language survive page reload; `<html lang>` follows language.
- **Validation:** `isDesign` in `optical.ts` checks designs from browser storage, imports, cloud documents.
- **Quizzes:** option order shuffled stably (`quizOrder.ts`); previously third option never correct.
- **Translations:** calculator formula, splitter labels, OTDR table values, local-storage note.
- **Visuals:** OTDR cursor dot follows the trace.
- **API:** limit 100 cloud projects per user (HTTP 403).
- **Bundle:** academy on-demand loading (main script 616 kB → 502 kB).
- **Tests:** Vitest tests for link budget, validation, quiz order; one API test for project limit.
- **Docs:** README, roadmap, architecture updated to match code.

### Hardening PR #3 (26 December 2026, §4.14)
- **Validation errors:** structured errors from `optical.ts`; no echo of input; no NaN → HTTP 500.
- **Ratios:** no longer rounded.
- **Design contract:** single source of truth (`documents.py` + `packages/design-contract/`).
- **API:** `expected_revision` mandatory; serialised creations per owner; validation errors suppressed.
- **UI:** cloud list requests all 100 projects; conflicts show current revision.
- **CI:** PostgreSQL service for API tests; container build.
- **Audit sections 4.9–4.11:** token tests, per-account rate limit, 1.1 MB request limit, `/health/ready`, logging without secrets, translated errors, `/health/database` no longer returns DB name.

---

## 11. Known Historical Gaps (Unavoidable Limitations of This Reconstruction)

This section documents what could not be included in this history with full transparency.

### 11.1 Incomplete early commit record
- The earliest recoverable commit is `f299bd4` (2026-12-25 20:09:51). Any development before this date is not available in the local repository. No backup of earlier history was found or referenced in `PROJECT_CONTEXT.md`.

### 11.2 Missing PR/issue details
- `PROJECT_CONTEXT.md` references PR #1 (merged as `7ba7190`), PR #3 (`436f239`), and implicitly PR #2 (`476de35`) but does not provide issue titles, descriptions, discussion, or review comments beyond the commit messages and the concise fix list in §4.12/§4.13/§4.14. Without access to the GitHub web interface or issue tracker, full PR context is lost.

### 11.3 No proven production signed-in journey
- `PROJECT_CONTEXT.md` explicitly states (multiple sections): the signed-in production journey (registration, sign-in, sign-out, session restore after reload, cloud project CRUD with two accounts) has **not been verified end-to-end on the live service**. GitHub CI and headless browser checks with mocked auth do not constitute production verification. This is a central gap, not an omission of this history file.

### 11.4 Neon backup and restore drill not recorded
- Observation on 25 December 2026 (read-only): Neon history retention is 6 hours. No scheduled backup outside Neon is recorded, and no restore drill has been completed or documented. This is noted as a priority in §6 (item 3) and §7 (Priority 1).

### 11.5 Fake store API tests do not prove real Neon connectivity
- API tests in `services/api/tests/` use a fake project store (as admitted in §4.10). They validate route validation/auth ownership logic but **do not by themselves prove a real production database write/read cycle against Neon**. This distinction is noted in §4.10 but bears repeating here.

### 11.6 Branch split limitations
- The `main` branch (`a757cbc`) stops at "Update project context after cloud projects release". All fixes from PR #1 through the latest hardening (PR #3) exist only on `fix/release-readiness-and-test-safety` (`e55f6c0`). The history of merges, resolution of review comments, and the decision to keep fixes on a separate branch are not documented in commit messages or `PROJECT_CONTEXT.md`.

### 11.7 No automated migration or backup/restore drill record
- `PROJECT_CONTEXT.md` §4.14 notes migration runner (`python -m app.migrate`) was tested on empty/existing schema and under concurrent runs, but **not on production**. No record of an automated backup/restore drill exists. Section §6 item 3 and §7 Priority 1 flag these as outstanding.

### 11.8 Translations and content completeness
- While `PROJECT_CONTEXT.md` states Arabic, French, and English are product requirements from the start (§2), the actual translation completeness or accuracy across all features (academy lessons, calculator, OTDR, cloud projects) is not independently verified in this history. The file documents that all three languages are present, but not that they are equivalent in technical depth.

### 11.9 Security review not completed
- `PROJECT_CONTEXT.md` §10 release checklist includes "Security, privacy, dependency, and operational reviews are complete" as a requirement that must be evidenced before a production-ready claim. This history file does not claim such a review has occurred; it only documents what was reviewed internally (Ruff, token tests, rate limits, etc.) as of 26 December 2026.

### 11.10 Desktop packaging status
- `PROJECT_CONTEXT.md` §6 item 10 notes: "Tauri desktop packaging, installation, updates, and cross-platform verification are not yet a finished release." This history reflects that status but does not add new information.

---

## 12. Source Documentation

Every section above is sourced primarily from:

1. **`docs/PROJECT_CONTEXT.md`** (486 lines, snapshot 26 December 2026) — the primary and authoritative hand-off record. All sections 1–10 within that file are cited by their section numbers (e.g., [§1], [§4.2], [§5], etc.).
2. **Local Git repository** at `/home/bensayah/Desktop/FiberLearn` — commit hashes, dates, messages, and branch structure extracted via:
   - `git log --oneline --reverse --all` (full chronological list)
   - `git log --oneline --graph -20` (visual graph)
   - `git branch -a` and `git branch -a --contains <hash>` (branches)
   - `git cat-file -t <hash>` (existence verification)
   - `git log -1 --format="%H | %ai | %s" <hash>` (full hash, ISO date, message)
3. **No other external sources** (GitHub API, issue tracker, CI logs beyond what's stated in `PROJECT_CONTEXT.md`, Render dashboard) were consulted. All claims are traced to one of these two sources.

### Source provenance table

| Topic | Source | Evidence Type |
|-------|--------|---------------|
| Commit f299bd4 through e55f6c0 | Git log --reverse --all | Verified commit hash, date, message |
| Project purpose and principles | PROJECT_CONTEXT.md §1–2 | Documented claim (as stated) |
| Implementation state (sections 4.x) | PROJECT_CONTEXT.md §4.x | Documented claim (as stated) |
| Optical engineering rules | PROJECT_CONTEXT.md §5 | Documented claim (as stated) |
| Architecture guidance | PROJECT_CONTEXT.md §8 | Documented claim (as stated) |
| Review fixes (13 items) | PROJECT_CONTEXT.md §4.12 | Documented claim (as stated) |
| Optics Lab features | PROJECT_CONTEXT.md §4.13 | Documented claim (as stated) |
| Hardening changes | PROJECT_CONTEXT.md §4.14 | Documented claim (as stated) |
| Git branch structure | Git commands (see above) | Verified fact |
| Production journey verification status | PROJECT_CONTEXT.md §4.10, §6, §7, §10 | Documented claim (explicitly unverified) |
| Neon backup/restore status | PROJECT_CONTEXT.md §6, §7 | Documented claim (explicitly unverified) |
| Fake store vs real Neon | PROJECT_CONTEXT.md §4.10 | Documented claim (explicitly distinguished) |

---

## 13. Creation Statement

This file was **created on 27 December 2026** to reconstruct the project's history from available evidence. It is **not a restored copy** of a prior file — `docs/PROJECT_HISTORY.md` did not exist in any commit or branch of the local repository prior to this creation step (verified via `git log --all --full-history --oneline -- docs/PROJECT_HISTORY.md` returning empty, and `git rev-list --all --objects | grep docs/PROJECT_HISTORY.md` returning empty).

The purpose is to provide a transparent, evidence-anchored timeline for future assistants continuing FiberLearn, distinguishing verified facts, documented claims (as recorded in `PROJECT_CONTEXT.md`), and unverified items as required by the creation instructions.

---

## Appendices (Technical Details)

### A.1 Full commit list with dates (chronological order)

```
f299bd4b9cda5fb150601d2149b4b46f8257a3cc | 2026-12-25 20:09:51 +0100 | Prepare FiberLearn cloud deployment foundation
f2be8d07e5d15a104681bea2f0ea86fbc4af34bf | 2026-12-25 20:30:08 +0100 | Fix Python package discovery for deployment
dff12af79785e53a83c059840fc22c3fb93f9917 | 2026-12-25 20:33:55 +0100 | Fix Python import ordering
35aaee68599ce118d8054f283e2e169ab6590893 | 2026-12-25 20:40:35 +0100 | Add Neon database connectivity check
2fa8dc0404d9c4f29d9400974b784844d1f0ea70 | 2026-12-25 20:49:41 +0100 | Ignore Python package metadata
19884d8d89c5af851197d1b390f22fd52b39b5a6 | 2026-12-25 21:02:49 +0100 | Add Neon authentication to FiberLearn
f030de6e34d0a58c8f4ee850a255be212541d841 | 2026-12-25 21:20:10 +0100 | Add client-side navigation routes
8c67c11e8cdb841ffa120413ddfde1e3f10fd401 | 2026-12-25 21:31:38 +0100 | Add functional optical learning and engineering tools
25e32bf862fcd7eb9c97943d4a5a585db50ea807 | 2026-12-25 21:46:33 +0100 | Add interactive optical visuals and navigation polish
6524566228616057fefe947eab7fc08eb922f50e | 2026-12-25 22:39:44 +0100 | Build engineering academy learning center
8b4cb79d63674f09e8d92a31ddf4df04721b5abc | 2026-12-25 22:52:48 +0100 | Add authenticated cloud project storage
3dbffc14176b591bb7babbcecd68b1518d0b5a4d | 2026-12-25 22:58:21 +0100 | Add comprehensive FiberLearn project context
8ed9a28e6b9f78dfbd7a6390386ca8b14f549c2b | 2026-12-25 23:03:07 +0100 | Fix project API lint and dependency annotations
a757cbc0dc13feddfa4325cc2e15a603da1c45d9 | 2026-12-25 23:15:00 +0100 | Update project context after cloud projects release
7ba7190e2a3c1d4c726a84f30bf496911fdbbabc | 2026-12-25 23:26:58 +0100 | Fix review findings (#1)
1764074f7b5718b8d746ca5c6d47bbe8a577bfda | 2026-12-25 23:31:45 +0100 | Record that the review fixes are merged and deployed
476de35a5f3eb6afde5db9ac4bb1f9a767bdfccb | 2026-12-25 23:44:06 +0100 | Add optics lab, revision restore and share links (#2)
436f2390ecff8553af58f795167231fa8ac2f089 | 2026-12-26 11:33:51 +0100 | Harden validation, security and persistence (#3)
e55f6c0b7f4044df27b14909ef587bbc7518fd9c | 2026-12-26 11:52:05 +0100 | Harden destructive database tests and release records
```

### A.2 Branch map (27 December 2026)

```
* fix/release-readiness-and-test-safety (HEAD, origin/fix/...) e55f6c0 Harden destructive database tests and release records
* main a757cbc0dc13feddfa4325cc2e15a603da1c45d9 Update project context after cloud projects release
  o (cutoff at this commit on main; fixes PR #1–#3 are on the fix branch only)
* remotes/origin/fix/release-readiness-and-test-safety → e55f6c0
* remotes/origin/main → 436f239
```

### A.3 Git verification commands used (for reproducibility)

```bash
# Verify commit existence
git cat-file -t <hash>

# Get full commit details
git log -1 --format="%H | %ai | %s" <hash>

# List all commits chronological
git log --oneline --reverse --all

# Show branch graph
git log --oneline --all --graph -20

# Check which branches contain a hash
git branch -a --contains <hash>

# Check if file exists in any commit
git log --all --full-history --oneline -- docs/PROJECT_HISTORY.md

# Check git status (no changes)
git status --short --branch
```
