# Roadmap

## Milestone 0 — Repository foundation
- [x] Product scope and initial architecture
- [x] Repository scaffold
- [ ] Confirm maintainers and project governance
- [x] Add CI workflows and dependency policies

## Milestone 1 — Runnable skeleton
- [x] FastAPI health endpoint
- [x] React application shell
- [x] Arabic/French/English language switching
- [ ] RTL/LTR layout tests
- [ ] Tauri shell prototype

## Milestone 2 — Verified optical core
- [ ] Unit system and conversions
- [ ] Fiber attenuation model
- [ ] Connector and splice loss models
- [ ] Splitter model with explicit assumptions
- [ ] Link budget and margin
- [ ] Reference cases and tests

## Milestone 3 — Network designer
- [ ] Typed component catalog
- [ ] Topology graph model
- [ ] Visual editor
- [ ] Project schema and import/export

## Milestone 4 — Learning and simulation
- [ ] Learning content structure
- [ ] Synthetic measurement examples
- [ ] Fault scenarios
- [ ] Guided exercises

## Milestone 5 — Reports and release
- [ ] PDF/CSV/JSON exports
- [ ] Accessibility review
- [ ] Security review
- [ ] Documentation and first public release


## Cloud deployment foundation
- [x] Provision Neon PostgreSQL project in Frankfurt
- [x] Create initial cloud project and revision tables
- [x] Add Docker build for React + FastAPI single-service hosting
- [x] Add Render Blueprint configuration
- [x] Add GitHub Actions CI definition
- [x] Connect a GitHub repository and push the source
- [x] Connect Render Git deployment credentials and deploy the service
- [x] Set `DATABASE_URL` as a Render secret
- [x] Integrate verified authentication and project-level authorization
- [x] Implement and test authenticated project CRUD and revision APIs
- [ ] Add migration execution and backup/restore automation
- [ ] Verify the public deployment end to end
