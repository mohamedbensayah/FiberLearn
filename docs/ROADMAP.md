# Roadmap

Status as of 26 December 2026. `[x]` implemented with source and tests (or a recorded
check); `[~]` partial; `[ ]` not done. A manual Neon snapshot-to-branch restore drill
has passed. A real signed-in production journey and external scheduled backups remain
unverified.

## Foundation and delivery
- [x] Repository scaffold, React shell, FastAPI health endpoint
- [x] GitHub Actions: web tests and build, API lint and tests (PostgreSQL), container build
- [x] Single-service Docker deployment on Render; Neon PostgreSQL in Frankfurt
- [ ] RTL/LTR layout tests; component tests
- [ ] Tauri desktop shell

Accept when: CI is green on the release commit and the same commit is live.

## Optical calculations
- [x] Input validation with structured errors; no silent zeroing or ratio rounding
- [x] Link budget with separate contributions; reference and boundary tests
- [x] Optics Lab equations with reference tests (`physics.ts`)
- [ ] Wavelength-dependent attenuation presets with cited sources
- [ ] Uncertainty handling

Accept when: each equation states units, assumptions and source, and has a reference test.

## Network designer
- [x] Linear path editor, local save, JSON import/export, share links
- [x] One validated design contract, shared test cases for web and API
- [ ] Topology graph: branches, splitter stages, several ONTs, per-path budgets
- [ ] Feeder, distribution and drop fibre as separate components
- [ ] Schema version 2 with migration from version 1

Accept when: each ONT has its own computed path and disconnected or looped
topologies are reported.

## Cloud projects
- [x] Authenticated CRUD, revision history and restore, owner isolation (tested)
- [x] Mandatory optimistic concurrency; limit of 100 enforced under concurrency
- [x] Backend validation of project documents
- [~] Migrations: runner and tests exist; production run is manual
- [~] Backup and restore: manual Neon snapshot-to-branch restore verified; encrypted external backup and scheduled automation remain open
- [x] Per-account rate limit, request-size limit, readiness check, translated errors
- [ ] Limit for unauthenticated requests and authenticated email verification.
- [x] Password-reset UI using Neon Auth email one-time codes (real production SMTP delivery remains to be verified).
- [ ] Live test of the full journey with two accounts

Accept when: register to delete works with two independent production accounts, an
external backup can be restored, and the recovery procedure is documented.

## Academy
- [x] Nine structured lessons in three languages with quizzes and local progress
- [ ] Expert review of technical accuracy and language parity
- [ ] Learning paths, more exercises, synchronised progress

## Simulation and measurement
- [~] Synthetic fault scenarios (not yet per path or per component)
- [~] Illustrative OTDR explorer
- [ ] Power meter, reference setting, dead zones, launch fibre exercises
- [ ] Measurement-data import

Accept when: every synthetic value is labelled and each scenario names the affected point.

## Reports and release
- [~] JSON, CSV and browser print (no dedicated print layout or generated PDF)
- [ ] Full report contents (inventory, assumptions, warnings, schema version)
- [ ] Accessibility, security, dependency and performance review
- [x] Initial public release notes and changelog
- [ ] Confirm maintainers and project governance

## First public web release scope

The first public release is the Web Educational v0.1.0 scope documented in the root
README and `RELEASE_NOTES.md`. It is suitable for learning and demonstrations, not
certified engineering acceptance or physical measurement.

- [x] Public source repository and Apache-2.0 license
- [x] Web application deployed on Render
- [x] Arabic, French and English UI, academy, calculator, optics lab and linear designer
- [x] CI for frontend tests/build, API lint/tests on Python 3.12 and 3.14, and Docker build
- [x] Manual Neon snapshot and isolated branch-restore drill
- [ ] Live sign-up/sign-in/session and cloud CRUD journey with two real independent accounts
- [ ] Encrypted external database backup, scheduled execution and external restore drill
- [ ] Email verification and password-reset user experience
- [ ] Authenticated-request rate limiting and distributed rate-limit storage before scaling beyond one API instance
- [ ] Full RTL, accessibility, security and dependency review
- [ ] Branched PON topology, richer measurement workflows and dedicated PDF layout
- [ ] Tauri desktop packaging and platform-specific validation
