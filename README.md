# FiberLearn

**FiberLearn** is an open-source, multilingual optical-fibre learning and engineering-support workspace.

- **Public web app:** https://fiberlearn-y6m4.onrender.com
- **Source code:** https://github.com/mohamedbensayah/FiberLearn
- **Languages:** Arabic, French and English
- **License:** Apache-2.0
- **Current acceptance:** educational/early-access scope only; production acceptance remains open. See [Final Acceptance Report](FINAL_ACCEPTANCE_REPORT.md) and [Launch Checklist](docs/LAUNCH_CHECKLIST.md).
- **Maintainer handoff:** [Unified project memory](docs/MEMORY.md).

## Public educational release

The current product is an early educational release. It is suitable for learning, demonstrations and preliminary engineering exploration—not certified network design, safety-critical decisions or field acceptance.

### Available in the web application

- Multilingual academy with technical lessons, worked examples and quizzes.
- Optical link-budget calculator with separate fibre, connector, splice and splitter-loss contributions.
- Interactive Optics Lab for refraction, total internal reflection, numerical aperture, waveguide parameters and chromatic broadening.
- Linear FTTH network designer with local save, JSON import/export and share links.
- **Branched PON designer** with multiple splitter stages, OLT/splitter/ONT nodes, feeder/distribution/drop links, topology validation and a separate optical budget for each ONT.
- Cloud project storage for signed-in accounts, with owner-scoped access, revision history, restore and optimistic concurrency.
- Email one-time-code password recovery through Neon Managed Auth.
- Educational fault scenarios and illustrative OTDR views using **synthetic data**.
- Interactive GPON explainers in Arabic, French and English.
- Project summaries with JSON/CSV export and browser print/save-to-PDF.

### Desktop package builds

The Tauri desktop wrapper is built in CI for:
- Linux: Debian `.deb` and AppImage.
- Windows: NSIS `.exe` and MSI `.msi`.

These are CI-produced, unsigned packages. macOS packaging, code signing/notarisation, auto-update, local API sidecar lifecycle, secure native credential storage, and clean-machine install/upgrade/uninstall acceptance are not established. Desktop use should be treated as a preview distribution, not a fully supported offline product.

## Engineering and safety limits

FiberLearn is not a certified network-planning, acceptance-testing or field-measurement system. Calculations use user-entered inputs and simplified, documented educational models. Simulated fault effects and OTDR traces are illustrative and are not readings from physical equipment.

Before using any result in a real deployment, independently validate wavelength, fibre category, equipment datasheets, connector and splice specifications, reference planes, applicable standards, receiver limits and measurement uncertainty. Never use synthetic traces as evidence of link acceptance.

## Getting started

Open the [hosted web app](https://fiberlearn-y6m4.onrender.com) in a modern browser. Select Arabic, French or English from the language control.

For cloud projects, create an account or sign in in the account panel. Local project save and file export remain available as a fallback. Share links contain the shared design in the URL fragment: anyone with the complete link can view that design.

The hosted service uses Render's free web-service plan. An idle service may sleep and take time to wake. Cloud accounts and projects are available, but live two-account production acceptance, real-mailbox recovery delivery and a full user journey have not been verified in this audit. Do not upload subscriber records, credentials or other sensitive engineering/customer data.

## Local development

### API

Requires Python 3.12 or newer. Full database integration tests use a disposable local PostgreSQL database.

From the repository root:

```bash
bash scripts/dev-api.sh setup
bash scripts/dev-api.sh test
bash scripts/dev-api.sh start
```

The API binds to `127.0.0.1:8787` by default. Stop it with:

```bash
bash scripts/dev-api.sh stop
```

### Web application

From `apps/web`:

```bash
npm ci
npm test
npm run build
npm run dev
```

The Vite development server proxies `/api` to the local API. Run the API separately with the script above.

### Environment

Copy `.env.example` and set development-only values. The API does not load a `.env` file automatically; export the variables in your shell or use your own environment loader.

- `DATABASE_URL`: local or disposable PostgreSQL connection string.
- `NEON_AUTH_BASE_URL`: Neon Managed Auth base URL for the chosen environment.
- `NEON_AUTH_JWKS_URL`: matching JWKS endpoint.

The API verifies EdDSA tokens and requires the `iss` and `aud` claims to match the origin of `NEON_AUTH_BASE_URL`; the audience is not an optional bypass. Never use the production database URL for local development or tests.

## Deployment and operations

The production service is built from the Dockerfile and deployed on Render. The Render blueprint is in `render.yaml`. Required environment variables are configured on the service.

Database migrations are applied explicitly with `python -m app.migrate`; deployments do not silently run migrations. Read [docs/OPERATIONS.md](docs/OPERATIONS.md) before changing a production schema. A manual Neon snapshot-to-branch restore drill is documented; the encrypted external-backup workflow still requires external storage configuration and a successful backup/restore drill before it can be treated as operational.

## Project structure

- `apps/web`: React, TypeScript and Vite application.
- `apps/desktop`: Tauri desktop wrapper and platform package configuration.
- `services/api`: FastAPI API, authentication, project contracts and PostgreSQL migrations.
- `packages/design-contract`: shared valid/invalid document fixtures consumed by web and API tests.
- `packages/optical-engine`, `packages/simulation-engine`: planned standalone package boundaries; current production calculations live in `apps/web/src/optical.ts`, `physics.ts` and `pon.ts`.
- `packages/i18n`: localisation direction and conventions; it is not yet the source of all shipped UI strings.
- `docs`: architecture, specification, audit, release and operations records.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), follow the [Code of Conduct](CODE_OF_CONDUCT.md), and include focused tests with changes. Do not include credentials, subscriber information, private network configurations or copyrighted material without permission.

## Security

Please follow [SECURITY.md](SECURITY.md). Do not report exploitable vulnerabilities in public issues.

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
