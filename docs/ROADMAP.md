# Roadmap

Status as of 26 December 2026. `[x]` implemented with source and tests (or a recorded
check); `[~]` partial; `[ ]` not done. "Live-verified" is tracked separately and no
signed-in production journey has been verified yet.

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
- [~] Backup and restore: procedure written (`OPERATIONS.md`), never exercised
- [x] Per-account rate limit, request-size limit, readiness check, translated errors
- [ ] Limit for unauthenticated requests; email verification and password reset
- [ ] Live test of the full journey with two accounts

Accept when: register to delete works on production and a restore drill has succeeded.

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
- [ ] Accessibility and security review; first public release notes
- [ ] Confirm maintainers and project governance
