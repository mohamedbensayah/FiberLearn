# FiberLearn — Final Release Report

**Date:** 26 December 2026  
**Repository:** https://github.com/mohamedbensayah/FiberLearn  
**Application-code baseline:** `59a69d43bf6344149b659ac98ad6ffb6009ebc94` (PR #42)  
**Current main head:** `03705f35d4564f02bd597b14fa79f848e550edc2` (PR #46, CI/security-only)  
**Public application:** https://fiberlearn-y6m4.onrender.com

## Final classification

**READY WITH DOCUMENTED LIMITATIONS — EDUCATIONAL / DEMONSTRATION SCOPE ONLY**

**Production acceptance:** **NOT READY FOR PRODUCTION**. The root `FINAL_ACCEPTANCE_REPORT.md` is the authoritative production gate.

This classification applies only to the public educational and demonstration scope described in the README. It is not a statement of production-grade security assurance, certified engineering design, physical measurement capability or safety-critical acceptance. Do not use synthetic OTDR/fault outputs as instrument evidence, and do not upload confidential subscriber or customer network data.

## What is included

- Trilingual fibre-optic academy and quizzes.
- Optical budget calculator and Optics Lab.
- Linear FTTH designer and branched PON designer with multi-stage splitters and separate ONT budgets.
- PON cloud save/load, revision history and restore through authenticated project storage.
- Educational fault simulation and synthetic OTDR interpretation.
- JSON/CSV and browser print/save-to-PDF.
- Neon Managed Auth browser integration and owner-scoped FastAPI cloud project API.
- Tauri package workflows for Linux Debian/AppImage and Windows NSIS/MSI.

## Verified checks on main

At application-code baseline `59a69d43bf6344149b659ac98ad6ffb6009ebc94`, main CI run `51975995996` completed successfully across five jobs:
- Web tests: 95 passed across seven test files.
- API tests: 100 passed on Python 3.12.
- API tests: 100 passed on Python 3.14.
- API lint: all checks passed on both Python versions.
- `npm audit --audit-level=moderate`: zero vulnerabilities.
- `pip-audit --strict`: no known vulnerabilities found when auditing the declared runtime, optional development and build-system dependencies (PR #45).
- Docker build: passed.

Main desktop workflow run `51975996074` successfully built and validated Linux Debian/AppImage and Windows NSIS/MSI package artifacts. They are unsigned CI artifacts, not clean-machine installation-acceptance evidence.

## Deployment

The latest Render deployment is `dep-dcnv50h5efls73e7l4b0`, `live` for `fb089f3` (PR #45 CI-only). Current main head `03705f35d4564f02bd597b14fa79f848e550edc2` (PR #46) changes CI/security workflow only; the application code remains at PR #42 baseline `59a69d4`. GET-only probe [#51979302712](https://github.com/mohamedbensayah/FiberLearn/actions/runs/51979302712) returned HTTP 200 for liveness and readiness with database `ok` and auth `configured`.

A Render `live` status confirms deployment, not full production readiness. Direct acceptance of all database-backed paths and real-user workflows remains outstanding. PR #43 changed documentation only; the live deployment at `aa80ad7` retains application baseline `59a69d4`.

## Important limitations

1. A live two-account production journey through Neon Auth and the cloud project API has not been accepted.
2. Dedicated SMTP and real mailbox delivery of verification/recovery mail have not been tested end to end.
3. Manual Neon snapshot-to-branch recovery passed, but no independently encrypted external backup upload and external restore drill is verified.
4. Per-account rate limiting is in-memory and appropriate only for the current single-instance configuration; it is not distributed.
5. Automated browser E2E, full keyboard/screen-reader/RTL accessibility, external load testing and independent penetration testing remain outstanding.
6. OTDR traces and fault scenarios are synthetic; no calibrated instrument or field data validation has been performed.
7. Desktop packages are unsigned; macOS, auto-update, local API lifecycle, secure native secrets and full install/upgrade/uninstall acceptance are not verified.
8. Reports provide JSON/CSV and browser print-to-PDF, not a dedicated structured PDF report generator.

## Release actions recorded

- PR #28: dependency security update and npm audit enforcement.
- PR #29: PON splitter capacity enforcement.
- PR #30: structured PON cloud-project classification by document kind.
- PR #31: strict frontend/API PON document validation with shared fixtures.
- PR #32: mandatory Neon Managed Auth JWT audience validation.
- PR #33: remove Starlette TestClient deprecation warning via the HTTPX2 test backend.
- PR #40: move sign-in into the header and improve the PON designer UX.
- PR #41: add the Arabic project-memory/handoff documentation.
- PR #42: reject detached/unreachable PON graph cycles in the browser validator and enforce Python dependency auditing in CI.
- PR #45: extend Python dependency auditing to runtime/development/build requirements and syntax-check the encrypted backup script.
- PR #46: add Gitleaks PR scanning and an explicit full-ref Git-history scan (221 commits, no leaks found in CI).

All listed pull requests are merged to `main`. See `FINAL_ENGINEERING_AUDIT.md` for the detailed technical assessment and `OPERATIONS.md` for recovery and backup steps.

## Release decision

The educational release can be presented as an early-access learning and demonstration tool with the above disclosures. It must not be marketed as a complete production engineering platform or a certified field-testing product. The outstanding production-acceptance gates remain open and must be completed before making a stronger readiness claim.


## Current main verification after documentation synchronization

Main CI run [#51980790476](https://github.com/mohamedbensayah/FiberLearn/actions/runs/51980790476) passed all six jobs for main head `03705f3`. The application-code test results remain 95 web tests and 100 API tests on each Python version; npm audit reported zero vulnerabilities; expanded `pip-audit --strict` reported no known vulnerabilities; full-ref Gitleaks scanned 221 commits and reported no leaks.
