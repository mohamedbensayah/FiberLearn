# FiberLearn Desktop

FiberLearn Desktop is a Tauri v2 shell around the shared web frontend.

## Current scope

- Linux Debian package (`.deb`) is built in GitHub Actions and uploaded as a 30-day workflow artifact.
- The frontend is bundled from `apps/web/dist`.
- Core lessons, optical calculations and local browser storage work without a server.
- Cloud accounts and cloud-project API calls require a reachable FiberLearn API and a supported authentication origin. The desktop shell does not yet spawn a local FastAPI process.
- The Linux `.deb` is an unsigned CI artifact, not a signed public release. AppImage, Windows/macOS installers, signing, auto-update and clean-install tests remain future release work.

## Build

From the repository root:

```bash
npm ci --prefix apps/web
npm install --prefix apps/desktop --no-package-lock
npm run tauri --prefix apps/desktop -- build --bundles deb
```

Tauri v2 Linux build dependencies are listed in `.github/workflows/desktop.yml`.

## Security and lifecycle

- The app has no bundled production secrets.
- Do not embed database URLs, Neon credentials or SMTP credentials in the frontend.
- The API must bind to loopback if a future local sidecar is added.
- OS-native secret storage, local API lifecycle management, signed packages, auto-update and Windows/macOS builds remain release requirements.
