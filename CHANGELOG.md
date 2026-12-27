# Changelog

## [Unreleased]

- PR #48: refreshed the web visual identity and added three interactive GPON explainers in Arabic, French and English, with keyboard/RTL accessibility improvements.
- PR #49: missing built assets return 404 instead of the SPA shell; index/assets/API cache behavior is explicit; security headers are added; Arabic OTDR slider direction and unit ordering are corrected; Optics Lab explains the dispersion-result limitation.
- PR #50/#51: synchronized project memory, release and deployment-status documentation. No application code changes in these documentation PRs.

All notable FiberLearn changes are recorded here. Unreleased items are not a versioned or signed release.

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

### Known limitations at v0.1.0
- Educational tool only; not certified engineering, acceptance-testing or field-measurement software.
- OTDR and fault data are synthetic.
- Branched PON topology and per-ONT budgets were added after the initial v0.1.0 snapshot; they are present in the current application baseline but are not retroactively part of the original v0.1.0 release record.
- Cloud account/project workflows require real production sign-up/sign-in and two-account acceptance.
- Automated encrypted off-provider backups require external setup and a restore drill.
- Desktop installers, advanced PDF layout, and full accessibility/security reviews were not included in v0.1.0.

See [README.md](README.md), [docs/ROADMAP.md](docs/ROADMAP.md), and [FINAL_ACCEPTANCE_REPORT.md](FINAL_ACCEPTANCE_REPORT.md) for current scope and limitations.
