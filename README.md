# FiberLearn

**FiberLearn** is an open-source optical-fibre learning and engineering-support workspace.

- **Public web app:** https://fiberlearn-y6m4.onrender.com
- **Source code:** https://github.com/mohamedbensayah/FiberLearn
- **Languages:** Arabic, French and English
- **License:** Apache-2.0

## First public release: Web Educational v0.1.0

This release is intended for learning, demonstrations and preliminary engineering exploration.

### Available in the web app

- Multilingual learning academy with lessons, examples and quizzes.
- Optical calculator for link-budget estimates, with fibre, connector, splice and splitter-loss terms shown separately.
- Interactive optics lab for refraction, total internal reflection, numerical aperture, waveguide parameters and chromatic broadening.
- Linear optical-network designer with local save, JSON import/export and share links.
- Cloud project storage for signed-in accounts, including project revisions and restore controls.
- Email one-time-code password recovery through Neon Auth.
- Educational fault scenarios and illustrative OTDR views using **synthetic data**.
- Project summaries with JSON, CSV and browser print/save-to-PDF output.

The network designer is a linear path model in this release. A branched PON graph with multiple splitter stages and per-ONT budgets is not yet included. The desktop shell is not packaged for distribution.

## Engineering and safety limits

FiberLearn is not a certified network-planning, acceptance-testing or field-measurement system. Its calculations use user-entered values and documented simplified models. Simulated fault effects and OTDR traces are illustrative and are not measurements from physical equipment.

Before using a result in a real deployment, independently validate the wavelength, fibre category, equipment datasheets, connector and splice specifications, reference planes, applicable standards, receiver limits and measurement uncertainty. Never use synthetic traces as evidence of link acceptance.

## Getting started

Open the [hosted web app](https://fiberlearn-y6m4.onrender.com) in a modern browser. Select Arabic, French or English from the language control.

For cloud projects, create an account or sign in in the account panel. Local project save and file export remain available for browser-only workflows. Share links contain the shared design in the URL fragment: anyone with the complete link can view that design.

The hosted service currently uses Render's free web-service plan. An idle service can sleep and take time to wake on the next visit. Cloud account and project workflows should be treated as early access until the live account journey has been verified with independent user accounts.

## Local development

### API

Requires Python 3.12 or newer and a disposable PostgreSQL database for integration tests.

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
- `NEON_AUTH_BASE_URL`: Neon Auth base URL for the chosen environment.
- `NEON_AUTH_JWKS_URL`: matching JWKS endpoint.
- `NEON_AUTH_AUDIENCE`: optional audience restriction; only set it to a value verified from real tokens.

Never use the production database URL for local development or tests.

## Deployment and operations

The production service is built from the Dockerfile and deployed on Render. The Render blueprint is in `render.yaml`. Required environment variables are configured as service secrets.

Database migrations are applied explicitly with `python -m app.migrate`; deployments do not silently run migrations. See [docs/OPERATIONS.md](docs/OPERATIONS.md) before changing a production schema. Backup and restore limitations and the latest manual drill are recorded there.

## Project structure

- `apps/web`: React, TypeScript and Vite application.
- `apps/desktop`: planned Tauri desktop packaging.
- `services/api`: FastAPI API and PostgreSQL migrations.
- `packages/design-contract`: shared accepted/rejected project-document cases.
- `packages/optical-engine`, `packages/simulation-engine`: planned standalone domain packages; current production calculations live in `apps/web/src/optical.ts` and `physics.ts`.
- `packages/i18n`: locale resources and conventions.
- `docs`: architecture, specification, roadmap and operations.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), follow the [Code of Conduct](CODE_OF_CONDUCT.md), and include focused tests with changes. Please do not include credentials, subscriber information, private network configurations or copyrighted material without permission.

## Security

Please follow [SECURITY.md](SECURITY.md). Do not report exploitable vulnerabilities in public issues.

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
