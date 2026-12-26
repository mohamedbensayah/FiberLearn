# FiberLearn

Open-source Fiber Optics Learning & Simulation Platform.

**Targets:** Web + Desktop  
**Languages:** العربية (ar), Français (fr), English (en)  
**License:** Apache License 2.0

## Project status

The web application is an early educational release: multilingual academy, interactive optics lab, network designer with share links and revision history, optical calculator, synthetic fault and OTDR views, reports, authentication and per-user cloud projects. It is not a validated engineering simulator. Verify results against equipment data and standards before using them for engineering decisions.

## Stack

- Frontend: React + TypeScript + Vite
- Desktop shell: Tauri (not yet packaged)
- Backend: Python + FastAPI
- Persistence: Neon PostgreSQL
- Testing: Pytest and frontend test tooling
- CI: GitHub Actions

## Repository layout

- `apps/web`: browser interface
- `apps/desktop`: Tauri desktop shell
- `services/api`: FastAPI application
- `packages/optical-engine`: optical calculations and domain models
- `packages/simulation-engine`: network and scenario simulation
- `packages/i18n`: localization resources and conventions
- `docs`: specifications, architecture, roadmap and engineering notes

## Development status

Do not treat placeholder packages as completed functionality.

See [docs/SPECIFICATION.md](docs/SPECIFICATION.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), and [docs/ROADMAP.md](docs/ROADMAP.md).

## License

Licensed under Apache License 2.0. See [LICENSE](LICENSE).

## Run the API locally

Requires Python 3.12+ and internet access for the initial dependency installation.

```bash
bash scripts/dev-api.sh setup
bash scripts/dev-api.sh test
bash scripts/dev-api.sh start
```

The API binds to `127.0.0.1:8787` by default. This avoids the `8765` port used by the user's existing Freefall setup. API documentation is available at `http://127.0.0.1:8787/docs`.

Stop it with `bash scripts/dev-api.sh stop`.


## Deployment

A Docker image builds the React frontend and serves it with FastAPI (see `render.yaml`). Set `DATABASE_URL`, `NEON_AUTH_BASE_URL` and `NEON_AUTH_JWKS_URL` as secrets. Apply migrations with `python -m app.migrate`; see [docs/OPERATIONS.md](docs/OPERATIONS.md).

For local Web development, run `npm ci && npm run dev` from `apps/web` and run the API with `bash scripts/dev-api.sh start`. Run web tests with `npm test`. The Vite development proxy forwards `/api` to the local API.
