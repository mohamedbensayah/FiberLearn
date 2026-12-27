# FiberLearn Web Educational v0.1.0 — Historical Release Record

> This is the historical v0.1.0 release record, not a complete inventory of the current application. Later additions are tracked in [CHANGELOG.md](CHANGELOG.md) and [README.md](README.md).

**Release date:** 26 December 2026  
**Project:** https://github.com/mohamedbensayah/FiberLearn  
**Live web app:** https://fiberlearn-y6m4.onrender.com  
**License:** Apache-2.0

## What this release provides

FiberLearn brings optical-fibre learning and preliminary design exercises into a multilingual browser application. It includes an academy with quizzes, optical calculations, an interactive optics lab, a linear network designer, synthetic fault/OTDR education views, local and cloud project workflows, and export/print options.

## Supported use

Use this release for learning, classroom demonstrations and preliminary exploration. It is not a certified engineering simulator, field-measurement instrument, or network-acceptance tool. Verify all real-world design inputs and results against current equipment data, applicable standards, project requirements and measurement uncertainty.

## Release verification

The deployed source commit `f6393b4e` (PR #5) passed all four GitHub Actions jobs in run `51940548659`:
- 58 web tests and production build;
- API lint and 83 tests on Python 3.12;
- API lint and 83 tests on Python 3.14;
- Docker image build.

Render deployment `dep-dcnq778m7kps738j3hj0` for that exact commit is `live`. Render logs confirm successful application startup, `GET /` returned HTTP 200, and `GET /api/v1/health` returned HTTP 200.

A manual Neon snapshot-to-branch restore drill completed successfully with matching row counts for project, revision, auth-user and migration tables. This is not a substitute for an encrypted external backup and restore process.

## Not included in v0.1.0

Branched PON topology modelling, a validated field-grade OTDR workflow, synchronised learning progress, dedicated PDF report design, Tauri desktop installers, a fully audited accessibility/security posture, and an externally scheduled backup system are not part of this release.

The sign-in, registration and two-account production journey remains an acceptance item. Password recovery is provided through Neon Auth email one-time codes, and existing sessions are revoked when a password is reset. Production email delivery still needs a dedicated SMTP provider and a real mailbox test. Cloud storage should be treated as early access until that acceptance test is completed.
