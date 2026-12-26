# Changelog

## [Unreleased] — 26 December 2026

- Hardened frontend and API PON validation with shared contract fixtures and splitter-capacity checks.
- Classified cloud PON projects by their structured document kind.
- Required Managed Neon Auth JWT audience matching the configured Auth URL origin.
- Updated the Starlette TestClient development backend to HTTPX2.
- Enforced npm dependency auditing in CI and resolved vulnerable frontend test dependencies.
- Added final engineering audit and release-readiness documentation, including backup, production-acceptance and desktop-distribution limits.

All notable FiberLearn changes are recorded here.

## [0.1.0] — 2026-12-26

First public **web educational** release.

### Included
- Arabic, French and English web interface.
- Nine structured academy lessons with examples and quizzes.
- Optical link-budget calculator and interactive optics lab.
- Linear optical network designer, JSON import/export, local save and share links.
- Neon Auth integration, email one-time-code password recovery, and account-scoped cloud projects with revision history.
- Synthetic educational fault scenarios and illustrative OTDR explorer.
- JSON/CSV and browser print/save-to-PDF reports.
- FastAPI service, Neon PostgreSQL persistence, and Render Docker deployment.
- GitHub Actions checks for web tests/build, API lint/tests on Python 3.12 and 3.14, and Docker build.

### Known limitations
- This is an educational tool, not a certified engineering, acceptance-testing or field-measurement system.
- OTDR and fault data are synthetic.
- The network designer models a linear path; multi-branch PON topology and per-ONT budgets are not yet included.
- Cloud account/project workflows still need a real production sign-up/sign-in and two-account acceptance run.
- Automated encrypted off-provider backups are not yet configured; a manual Neon snapshot-to-branch restore drill has passed.
- Password-reset UI is included; email verification during sign-up and real production email delivery still need configuration and mailbox acceptance testing.
- Desktop packaging, advanced PDF layout, and full accessibility/security reviews remain planned.

See [README.md](README.md) and [docs/ROADMAP.md](docs/ROADMAP.md) for the supported scope.
