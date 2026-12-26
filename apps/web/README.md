# FiberLearn Web

The web application is the first distributed FiberLearn client.

## Stack

- React 19 and TypeScript
- Vite 6
- React Router
- Neon Managed Better Auth client

## Commands

Run from this directory:

```bash
npm ci
npm test
npm run build
npm run dev
```

The Vite development server binds to `127.0.0.1`. It proxies `/api` to the local FastAPI service; start that service separately with `bash scripts/dev-api.sh start` from the repository root.

Before starting Vite locally, copy `.env.example` to `.env.local` in this directory and set `VITE_NEON_AUTH_URL` to a **development-only** Neon Auth endpoint. The variable is public build-time configuration, not a secret. Development startup intentionally fails when it is missing; production builds retain the existing production endpoint as the fallback unless this variable is set.

## Shipped routes

- `/`: overview and account panel
- `/learning`: academy and quizzes
- `/lab`: interactive optics lab
- `/network`: linear optical path designer and cloud project panel
- `/calculator`: optical link-budget calculator
- `/simulator`: educational fault scenarios
- `/measurements`: illustrative synthetic OTDR explorer
- `/reports`: project and calculation export/print

The account panel supports email/password sign-up and sign-in, session restoration, sign-out and email one-time-code password recovery. Email verification during sign-up remains disabled on the production auth branch. A dedicated production SMTP provider and real-mailbox delivery verification are still required before relying on account emails at scale.

The UI supports Arabic (RTL), French and English. See the root README, release notes and roadmap for release scope and limitations.
