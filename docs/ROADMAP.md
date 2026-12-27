# Roadmap and current implementation status

**Status synchronized:** 27 December 2026  
**Current main head:** `cc33c3f8befab15e699a69b00f8a04aa0abbcc12`  
**Application-code baseline:** `f86b95ba03d72070bc10a82151af457498bff542`  
**Current release scope:** educational web platform; desktop preview packages only.

For the current acceptance decision and exact evidence, see [`FINAL_ACCEPTANCE_REPORT.md`](../FINAL_ACCEPTANCE_REPORT.md) and [the unified project memory](MEMORY.md). Historical status snapshots below should not override current GitHub CI or the acceptance report.

Legend: [x] implemented and covered by source/tests or an explicit build check; [~] implemented but acceptance or operational evidence is incomplete; [ ] not implemented.

## Core product

- [x] Arabic, French and English web experience with RTL support.
- [x] Academy lessons, examples and quizzes; progress is stored locally in the browser.
- [x] Optical calculator and Optics Lab with finite-input guards and reference tests.
- [x] Linear FTTH network designer and versioned JSON/share workflows.
- [x] Branched PON designer: multi-stage splitters, OLT/splitter/ONT topology, feeder/distribution/drop links and per-ONT budgets.
- [x] PON and linear cloud project persistence through owner-scoped API, revisions and restore.
- [x] Synthetic fault simulation and illustrative OTDR learning explorer.
- [~] JSON/CSV and browser print/save-to-PDF reports; a dedicated structured PDF report generator is not implemented.
- [~] Tauri package builds: Linux Debian/AppImage and Windows NSIS/MSI. Packages are unsigned and not clean-machine acceptance tested.
- [ ] macOS packaging and notarisation.
- [ ] Fully supported offline desktop mode with a managed local API process and native secret storage.

## Engineering and validation

- [x] Separate fibre, connector, splice, splitter ideal-division and splitter-excess contributions in the link budget.
- [x] Input validation for linear designs and branched PON structures.
- [x] PON splitter output-capacity enforcement in frontend and API.
- [x] Shared valid/invalid PON contract fixtures consumed by TypeScript and Python tests.
- [x] API rejects unknown document properties and enforces owner scope.
- [~] Web/API PON schema rules remain independently implemented; common fixtures reduce drift but do not generate both validators from a single schema.
- [ ] Expert review of all lesson text and engineering examples against current standards and manufacturer datasheets.
- [ ] Real instrument data import and calibrated OTDR/power-meter workflows.
- [ ] Measurement uncertainty modelling, acceptance criteria profiles and vendor-specific optical budgets.

## Backend, identity and data

- [x] Neon Managed Auth browser integration: email/password flows, session use and email-OTP password recovery UI.
- [x] API EdDSA/JWKS verification; requires `exp`, `iss`, `sub` and `aud`, with issuer and audience tied to the configured Auth URL origin.
- [x] Owner-scoped project CRUD, revision history, restore, optimistic concurrency and per-owner project cap.
- [x] PostgreSQL migrations use a transaction and advisory lock; disposable PostgreSQL 18 integration tests cover idempotency, rollback and concurrency.
- [~] Production sign-up/sign-in/session restoration/password-reset journey with two independent real accounts and real mailboxes remains unverified.
- [~] Dedicated SMTP configuration and delivery acceptance are not proven.
- [~] Rate limiting is process-local; suitable only for the current single-instance deployment. Shared storage is required before horizontal scaling. Unauthenticated auth-endpoint rate limiting is not implemented in this API.
- [x] Encrypted external backup script and scheduled GitHub Actions workflow exist.
- [~] External storage secrets/variables, successful scheduled/manual backup, and an isolated external `pg_restore` drill are not verified. The manual Neon snapshot-to-branch drill is a separate recovery path.
- [ ] Alerting/monitoring and a tested operational incident runbook.

## Security, accessibility and quality

- [x] npm dependency audit is enforced in CI; main CI recorded zero npm audit vulnerabilities.
- [x] API tests and lint on Python 3.12 and 3.14; disposable PostgreSQL integration tests run in CI.
- [x] Docker image build and Render deployment pipeline.
- [~] Accessibility source improvements exist, but keyboard-only, screen-reader, RTL and automated accessibility acceptance is incomplete.
- [ ] Browser end-to-end tests for real authentication and cloud-project journeys.
- [ ] Independent security review/penetration test and production load test.
- [ ] Shared/distributed rate-limit storage before adding more API instances.
- [ ] Refactor large UI/content modules and make locale resources the source of truth.
- [ ] Convert optical/simulation engine placeholders into packages only when justified by a second consumer.

## Acceptance gates

The educational web release may be used for learning with the caveats in the README. Do not treat the project as production-grade engineering software or field acceptance tooling until the following are evidenced:

1. Two independent production accounts complete registration, sign-in, session restoration, password reset, CRUD, revision restore and cross-account isolation.
2. Real mailbox delivery is verified; email verification and dedicated SMTP policies are explicitly tested.
3. Encrypted external PostgreSQL backups run on schedule and a dump is restored to an isolated target with matching application/auth/migration counts.
4. Accessibility and browser end-to-end suites pass.
5. Load and security review support the intended user count and deployment topology.
6. Desktop install, launch, upgrade and uninstall are accepted on each claimed operating system; signing and update strategy are decided.
7. Engineering examples and all calculation defaults receive documented domain-expert review; synthetic OTDR data remains clearly labelled.

## First public educational scope

The initial public scope is documented in the root README and release notes. This is not a claim that the long-term roadmap is complete. Branched PON and desktop package generation are now implemented; live acceptance, external backup recovery, dedicated PDF reporting, real instrument workflows, platform signing and broader quality assurance remain open.
