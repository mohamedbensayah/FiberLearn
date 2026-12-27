# FiberLearn — Final Engineering Audit

**Current status synchronization:** 27 December 2026  
**Current main head:** `cc33c3f8befab15e699a69b00f8a04aa0abbcc12` (PR #51, documentation-only)  
**Latest application-code baseline:** `f86b95ba03d72070bc10a82151af457498bff542` (PR #49)  
**Repository:** `mohamedbensayah/FiberLearn`  
**Current authoritative acceptance report:** [`FINAL_ACCEPTANCE_REPORT.md`](../FINAL_ACCEPTANCE_REPORT.md)  
**Unified project memory:** [`MEMORY.md`](MEMORY.md)

## Current executive assessment

**Educational release: READY WITH DOCUMENTED LIMITATIONS.**  
**Production acceptance: NOT READY FOR PRODUCTION.**

The application baseline includes PR #48's trilingual interactive visual explainers and PR #49's asset-serving, cache, security-header and Arabic-direction fixes. PRs #50 and #51 are documentation synchronization. Current main CI run #52070416901 was still in progress at this synchronization; the last completed PR #49 CI run #52068924283 passed all six jobs, and Desktop run #52068924296 passed Linux and Windows package builds. PR #51 CI run #52070256285 also passed all six jobs.

The repository records deployments for PR #48 and PR #49, but this audit synchronization did not independently access Render. A deployment status does not establish real-account, recovery, accessibility, desktop lifecycle, field-measurement or production acceptance.

The detailed sections below are retained as an engineering assessment snapshot from 26 December 2026. Their historical commit IDs and run IDs are not the current repository state. For current acceptance status, use the root report and unified memory.

---

## Historical engineering audit snapshot — 26 December 2026

## 1. Verified release and CI evidence

At the current main commit:
- Main CI run `51980790476` passed all six jobs: web build, API tests on Python 3.12 and 3.14, Docker build, Python dependency audit and full-ref Gitleaks scan.
- Web CI reported **95 tests passed** across seven test files.
- API CI reported **100 tests passed** on Python 3.12 and **100 tests passed** on Python 3.14. Both jobs used an ephemeral PostgreSQL 18 service and exercised guarded database integration tests against the dedicated loopback `fiberlearn_test` database.
- API lint reported all checks passed.
- `npm audit --audit-level=moderate` reported **zero vulnerabilities**.
- `pip-audit --strict` reported **no known vulnerabilities found** with declared runtime, optional development and build-system dependencies installed (PR #45).
- The earlier Starlette TestClient deprecation warning was removed by adding the supported `httpx2` dev dependency; the final API logs reported no pytest warning summary.
- Docker image build passed.
- Main desktop workflow run `51975996074` successfully built and validated Linux Debian/AppImage and Windows NSIS/MSI package artifacts. These are unsigned artifacts, not clean-machine installation acceptance.
- PR #28–#33 changes are merged into main. Key engineering fixes include dependency security updates, PON splitter output capacity, cloud-project classification by a structured `kind` field, strict shared PON contract fixtures, mandatory Neon Auth audience verification and removal of the TestClient deprecation warning.

CI proves only what its jobs execute. It does not prove live sign-up, SMTP delivery, all production database journeys, restored external backups, keyboard/screen-reader usability, load capacity or instrument accuracy.

## 2. Product functionality verified in source

### Learning and optical engineering
- Arabic, French and English academy content with lessons, worked examples and quizzes.
- Link-budget calculator with separate fibre, connector, splice, splitter ideal-division, splitter excess and other-loss terms.
- Optics Lab covering Snell refraction, critical angle/total internal reflection, numerical aperture, waveguide V-number/cutoff, bounded approximations and first-order chromatic broadening.
- Linear FTTH design workflows and branched PON designer.
- Branched PON supports OLT, multiple splitter stages, multiple ONTs, feeder/distribution/drop segments, per-ONT budget output and graph checks for parent cardinality, splitter capacity, cycles and reachability.
- PON cloud persistence uses the authenticated project API and revision mechanism. Project classification now uses the structured `kind` field rather than a description-string convention.
- Fault simulator and OTDR explorer are synthetic teaching views and carry educational/illustrative disclaimers.
- JSON/CSV exports and browser print/save-to-PDF are implemented. A dedicated, versioned PDF report generator is not.

### Contract validation
- Server-side Pydantic document models reject unknown properties and validate linear/PON schema versions and ranges.
- Browser PON validation rejects unknown/malformed properties and checks reachability from the single OLT. PR #42 added a shared detached-splitter-cycle fixture consumed by TypeScript and Python tests.
- TypeScript and Python validators remain separate implementations; shared fixtures reduce drift but do not guarantee formal equivalence for every possible payload or error message.

## 3. Security and backend controls

Verified in source and CI:
- Neon Managed Auth EdDSA/JWKS token validation requires `exp`, `iss`, `sub`, and `aud`; issuer and audience must equal the origin of `NEON_AUTH_BASE_URL`.
- Project ownership is derived from the verified JWT subject. Project SQL is scoped to that subject; client-provided owner IDs are not accepted as owner authority.
- Project CRUD includes revision snapshots, optimistic concurrency, project-count limits and cross-account isolation tests.
- Project documents are limited to 1 MB; request bodies over 1.1 MB are rejected.
- Project endpoints enforce 120 reads and 30 writes per authenticated subject per 60 seconds.
- Migrations are explicit, transactional and advisory-lock protected.
- Destructive database integration tests require an explicit flag and a loopback target named exactly `fiberlearn_test`; CI uses a disposable PostgreSQL 18 service.
- npm moderate-level audit and Python `pip-audit --strict` (runtime/development/build dependencies) are enforced by CI. CI also checks `bash -n scripts/backup-postgres.sh`.

Limitations:
- Per-account rate-limit state is in process memory. It resets on restart and is not shared across instances. This is only appropriate for the currently observed single-instance Render configuration; use shared storage before scaling.
- This API limiter does not constitute a full unauthenticated rate-limit policy for public identity-provider endpoints.
- A real production two-account authentication and ownership journey has not been completed in this audit.
- Dedicated SMTP and real mailbox delivery/recovery have not been independently accepted.
- No independent penetration test or production load test was performed.
- The repository's `main` branch was observed without branch protection. Configure required pull requests/reviews/status checks before production use.
- Gitleaks 8.24.3 is enforced in CI with full checkout history and `--log-opts=--all`; the latest main scan covered 221 commits and reported no leaks. The connected GitHub secret-scanning/Dependabot alert inventory remains unverified.

## 4. Database recovery and backup

A manual Neon snapshot-to-isolated-branch recovery drill on 26 December 2026 recorded matching counts for projects, project revisions, Neon Auth users and migration records.

The repository also contains an encrypted external backup workflow and script using PostgreSQL 18 `pg_dump`, `age` and `rclone`, with S3-compatible storage and retention. This audit did **not** verify an external backup upload or an external dump restore. The workflow must not be treated as operational/recoverable until its destination and secrets are configured, a successful backup object is verified, and an isolated restore drill passes.

## 5. Deployment and desktop distribution

- Render web service is configured for Docker deploys from `main`, using `/api/v1/health` as a liveness path. Latest deployment `dep-dcnv50h5efls73e7l4b0` is `live` for `fb089f3` (CI-only); current main head `03705f3` changes CI workflows only, over the same application baseline `59a69d4`.
- GET-only production smoke run `51976859190` returned HTTP 200 for `/api/v1/health` and `/api/v1/health/ready`; readiness reported database `ok` and auth `configured`. This does not prove sign-up, real-user project CRUD, email delivery, or backup recovery.
- CI builds Linux `.deb` and AppImage packages, and Windows NSIS `.exe` and MSI packages. These are unsigned CI artifacts. macOS builds, signing/notarisation, native secure credential storage, local API sidecar lifecycle, auto-update and complete install/upgrade/uninstall acceptance are not verified.

## 6. Engineering integrity and standards boundaries

The optical models use explicit units and simplified assumptions; splitter ideal division and excess loss are separate. Source tests cover representative and boundary values. The academy cites ITU-T G.652 (08/2024), ITU-T G.657 (08/2024), ITU-T G.9807.1 including Amendment 1 (05/2025), and IEC 61280-4-2:2024. References do not by themselves certify every model or field procedure.

No physical OTDR, optical power meter, calibrated reference source, fibre inspection instrument or manufacturer-specific dataset was used to validate the synthetic measurement workflows. Real instrument-file import and traceable field acceptance evidence are not implemented.

## 7. Outstanding work ranked by release impact

### Must complete before production-data / high-assurance use
1. End-to-end production acceptance with two independent accounts: registration, sign-in, session restoration, sign-out, password recovery, cloud CRUD, revision restore and cross-account denial.
2. Verify real mailbox delivery and set/accept a dedicated SMTP policy; decide whether email verification is required.
3. Configure the encrypted external backup destination, verify scheduled/manual uploads, and pass an isolated external restore drill.
4. Directly verify production readiness and database-backed project operations after deployment.
5. Complete independent security review and appropriate load testing.
6. Use a shared rate-limit backend before adding more than one API instance.
7. Configure and verify branch protection on `main` (PR-only changes, required reviews and CI checks, no force-push).

### Product maturity
1. Automated browser E2E tests and keyboard/screen-reader/RTL accessibility testing.
2. Expert review of all engineering lesson examples and domain-specific defaults; manufacturer-specific configuration profiles and uncertainty handling.
3. Real instrument import and calibrated OTDR/power-meter workflows.
4. Dedicated structured PDF report layout.
5. Desktop signing, platform acceptance and documented install/upgrade/uninstall lifecycle; macOS remains unbuilt.
6. Locale extraction and refactoring of large modules; current `packages/i18n`, optical-engine and simulation-engine packages are not yet the shipped single source of truth / complete executable packages.

## 8. Files and components inspected

The audit reviewed the repository tree and the core current implementation and supporting tests/configuration: React shell, workspace, academy, PON designer/domain logic, optical and physics modules, interactive visuals, auth client, cloud project panels, FastAPI auth/limits/projects/documents/database/migration modules, SQL migration, API/security/database tests, CI/desktop/backup workflows, backup script, Docker/Render configuration, README and current architecture/specification/operations/roadmap/history documents.

This is a source-level engineering audit plus CI/deployment evidence, not an exhaustive formal verification or independent external certification.


## Current verification addendum — PR #42

The current application-code baseline is `59a69d43bf6344149b659ac98ad6ffb6009ebc94`; current main head is `03705f35d4564f02bd597b14fa79f848e550edc2` (PR #46, CI/security-only). PR #45 widens Python dependency auditing to development/build requirements and checks backup shell syntax. PR #46 adds full-ref Gitleaks history scanning. PR #42 fixed a browser/API PON graph-validation mismatch: all non-OLT nodes must be reachable from the single OLT, and a detached splitter cycle is now rejected by the browser validator. The regression is represented in the shared contract fixture consumed by both TypeScript and Python tests. Main CI run `51975995996` passed 95 web tests, 100 API tests on each supported Python version, Ruff, Docker build, npm audit and `pip-audit --strict` (no known vulnerabilities reported). This does not close the external production-acceptance gates listed above.


## Current deployment evidence — 26 December 2026

Render deployment `dep-dcnv50h5efls73e7l4b0` is live for `fb089f3` (PR #45 CI-only); current main head `03705f3` is PR #46 CI/security-only over the same application baseline `59a69d4`. GET-only smoke run `51979302712` returned HTTP 200 for liveness and readiness; readiness reported database `ok` and auth `configured`. This is an availability/readiness probe, not end-to-end account acceptance.


## Current main-head verification — PR #43

Documentation synchronization PR #43 produced main head `aa80ad749e7db005aeb33aa67e6afdd81b35343a`. Main CI run `51977235820` passed all five jobs. Render deployed this head as `dep-dcnutr0m7kps738parkg`, status `live`. Since PR #43 changed documentation only, the application-code baseline remains PR #42 commit `59a69d4`; the existing GET-only readiness evidence from run `51976859190` remains tied to that application baseline.


## Security scan and repository hygiene — PR #45/#46

- Python dependency audit now installs and audits project runtime dependencies, optional development dependencies and PEP 517 build-system requirements; main CI run `51980790476` passed.
- The backup script is syntax-checked with `bash -n`; this is not an external backup/restore drill.
- Gitleaks Action v3 plus an explicit `gitleaks git --log-opts=--all` step scans the full fetched Git history and refs. Main run `51980790476` scanned 221 commits and found no leaks.
- Main branch protection is still disabled. The repository has 47 branch refs, including 46 non-main branches. No branch was deleted because the available GitHub connector does not expose branch deletion and many refs are diverged by squash-merge history; review individually before manual cleanup.
- The GitHub Security/Dependabot alert inventory remains outside the connected integration and must be reviewed in the repository Security tab.
