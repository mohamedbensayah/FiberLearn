# FiberLearn — Technical Quality Audit

**Audit date:** 26 December 2026  
**Audited baseline:** `main` at `b2afea68bc4fbb99bced124fa64a0d2ba97099c8`  
**Audit method:** repository-wide file inventory, static source review, configuration/documentation review, and regression-test additions. The hosted service was not subjected to real-user authentication, destructive database operations, load testing, or instrument validation.

## 1. Findings fixed in this audit branch

| Area | Finding | Change made | Verification added |
| --- | --- | --- | --- |
| Frontend design validation | The property allow-list used `key in DESIGN_RULES`, which also accepts inherited names such as `constructor` and `toString`. | Use `Object.hasOwn` to accept only declared design fields. | Regression cases for `constructor`, `toString` and `__proto__`. |
| Optical physics | Chromatic broadening accepted infinite/NaN spectral width or length and could return a non-finite result. | Require finite inputs and a finite calculated result. | Tests for Infinity, NaN and multiplication overflow. |
| Network-budget reporting | The `componentLoss` subtotal included ideal and excess splitter loss, while the report displayed those splitter terms again as separate rows. This made the breakdown double-count the same losses even though the total calculation was correct. | Define `componentLoss` as non-splitter component loss and sum the splitter terms separately. | Regression test checks each subtotal and that their sum equals total loss. |
| Cloud project API | `expected_revision` accepted zero although revisions begin at one. | Change the lower bound to 1. | API test requiring HTTP 422 for revision zero. |
| Database readiness | Readiness checked the projects table and migration rows but did not explicitly require `project_revisions`; a partial schema could be misreported as ready. | Check `app.projects`, `app.project_revisions` and `app.schema_migrations` separately; report degraded state for any missing required table. | Tests for missing revision and migration-registry tables. |
| Academy progress | Browser storage accepted arbitrary and duplicate lesson IDs, which could inflate progress. | Normalize stored progress against known lesson IDs and deduplicate it. | New unit tests for unknown IDs, duplicate IDs and malformed storage values. |
| Accessibility | Four custom input styles removed the browser outline; there was no common `:focus-visible` fallback. | Add a high-contrast keyboard focus indicator. | CSS source inspection; automated browser keyboard testing remains required. |
| Container security | The production Docker image ran the API as root. | Create a dedicated UID/GID and run the service as UID 10001. | Docker build in CI; runtime identity still needs deployment verification. |
| Documentation | The technical specification described authentication/CRUD as pending; the roadmap described release notes as not yet created; the Code of Conduct referred to a pre-release reporting contact. | Align these statements with the implemented code and published project policies. | Documentation review. |
| Localization accessibility | The primary-navigation accessible name was English in every locale. | Localize the navigation label in Arabic, French and English. | Source inspection; screen-reader test remains outstanding. |

## 2. Remaining findings and engineering work

### High priority — production safety and operations

- Complete an end-to-end production acceptance run with two independently controlled test accounts: sign-up, sign-in, session restoration, sign-out, reset-code delivery, project CRUD, revision history, deletion and cross-account isolation. Current API unit/integration tests do not prove the production identity provider and mail journey.
- Configure and test dedicated SMTP delivery. Email verification is not enabled; do not enable it until delivery and account recovery are verified.
- Implement encrypted external PostgreSQL backups with retention, failure alerts and a tested isolated `pg_restore`. The existing Neon snapshot-to-branch drill is not an external backup.
- Add a rate limit for unauthenticated endpoints and move per-account rate-limit counters to a shared store before horizontal scaling. Current counters are in process memory and do not protect the API consistently across instances.
- Define a controlled production migration release step with pre-migration backup, isolated-branch rehearsal and post-migration verification. The runner is explicit/manual today.
- Validate the JWT audience against a real, non-sensitive production token contract before enabling `NEON_AUTH_AUDIENCE`; do not guess the audience.

### Product capabilities not yet implemented

- Branched PON topology, multi-stage splitters, multiple ONTs, feeder/distribution/drop segments, per-ONT path budgets and graph loop/disconnection validation.
- Measurement workflows based on imported instrument data, including real OTDR traces, optical power-meter records, reference settings and acceptance evidence. Current traces and fault scenarios are synthetic teaching material.
- A dedicated, structured PDF report layout with inventory, assumptions, warnings and versioned calculation output. Current output is browser print/save-to-PDF plus JSON/CSV.
- Tauri desktop packaging, local API process lifecycle, secret storage and install/upgrade/uninstall validation across Linux, Windows and macOS.
- Cloud-synchronized lesson progress, learning paths and broader exercises.

### Maintainability and code organization

- `apps/web/src/LearningAcademy.tsx` is approximately 109 KB and embeds all lesson data and three language variants in one module. Split lesson content into locale data files and render it through smaller components; preserve stable lesson IDs and add locale-parity validation.
- `apps/web/src/Workspace.tsx` is approximately 41 KB and combines translations, local persistence, import/export, calculation state and several page layouts. Split it into feature components and focused hooks without moving domain equations into UI code.
- `apps/web/src/App.tsx` contains the route shell and a separate large block of inline translations. Extract shared locale resources and remove duplicate page/navigation strings.
- `apps/web/src/style.css` is approximately 41 KB with repeated responsive breakpoints. Consolidate media-query sections and document reusable design tokens after visual regression coverage exists.
- `packages/i18n/locales/*.json` currently contain only a small subset of labels and are not the source of most shipped UI strings. Either wire them into the app and complete locale parity or remove/rename the placeholder package so architecture claims match reality.
- `packages/optical-engine` and `packages/simulation-engine` contain README placeholders, not executable domain packages. The current production calculations live in `apps/web/src/optical.ts` and `physics.ts`; extract reusable packages only with a second consumer and tests.
- `apps/web/src/auth.ts` hard-codes the Neon Auth endpoint. Introduce an explicit environment-specific public configuration for local/staging builds and document the production fallback; never put secret credentials in Vite-exposed variables.
- Add component, keyboard/RTL, accessibility, browser end-to-end, dependency-vulnerability and load/performance coverage. Existing CI runs unit/build/API/database/Docker checks but does not provide those classes of assurance.

## 3. Files and areas reviewed

- Repository inventory: all 75 tracked file paths at the audited baseline were enumerated.
- Frontend: application shell, authentication panel, cloud-project panel, workspace, academy, interactive visualizations, optics lab, optical/physics/share/quiz logic, styles, Vite/TypeScript/npm configuration and frontend tests.
- API: JWT verification, database connection/readiness, request limits, project/document validation, migration runner, SQL migration, Python packaging and API/database/auth/security tests.
- Delivery: Dockerfile, Render Blueprint, GitHub Actions workflow, local development script and environment examples.
- Project hygiene: README, desktop placeholder, localization resources, design-contract fixture, license/notice, contribution and conduct policies, security policy, roadmap, technical specification, operations, architecture and cloud API documentation.

## 4. Verification boundary

Changes in this branch have been prepared for GitHub Actions. A green CI run is required before merge. A successful CI run proves only the jobs it executes; it does not prove live sign-up, SMTP delivery, two-account isolation against production, external backup recovery, keyboard/screen-reader usability, load capacity or engineering accuracy of all lesson material. The audit deliberately does not label the project 100% complete.

## 5. Recommended order

1. Merge only after the branch CI is green and the diff has been reviewed.
2. Complete the production auth/cloud acceptance and external-backup work.
3. Implement the branched PON domain model with shared frontend/API contract cases.
4. Complete accessibility, dependency, security and performance verification.
5. Refactor the largest UI modules and make the locale package the real source of truth.
6. Build and validate the desktop distribution after the shared domain model stabilizes.

