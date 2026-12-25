# FiberLearn

Open-source Fiber Optics Learning & Simulation Platform.

**Targets:** Web + Desktop  
**Languages:** العربية (ar), Français (fr), English (en)  
**License:** Apache License 2.0

## Project status

This repository is an initial architecture scaffold. It is not yet a validated engineering simulator. Optical calculations and technology models must be implemented with documented assumptions, units, references, and tests before being used for engineering decisions.

## Planned stack

- Frontend: React + TypeScript + Vite
- Desktop shell: Tauri
- Backend: Python + FastAPI
- Persistence: Neon PostgreSQL cloud project storage is provisioned; API-level authentication and project CRUD are still pending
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

The first milestone is the API health endpoint and frontend shell. Do not treat placeholder modules as completed functionality.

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


## Cloud-first deployment status

The deployment foundation includes a Docker image that builds the React frontend and serves it with FastAPI, a Render Blueprint, GitHub Actions CI, and a Neon PostgreSQL project-storage migration. The Neon database and its initial project/revision tables have been provisioned. The application still needs verified user authentication, authorization on project operations, project CRUD endpoints, migration automation, and a successful Render deployment before it is production-ready.

For local Web development, run `npm ci && npm run dev` from `apps/web` and run the API with `bash scripts/dev-api.sh start`. The Vite development proxy forwards `/api` to the local API.
