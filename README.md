# Commonplace — community platform

Commonplace is a community platform starter that brings community discovery, events, learning, work opportunities, a marketplace and private reporting into one React + TypeScript application with a shared Express API.

> **Release status:** this repository is a cohort implementation scaffold, not a verified live production release. Core authentication still uses browser `localStorage`, and the current module stores are in-memory. Do not use it for real accounts, payments, or sensitive reports until the production blockers in [DEPLOYMENT.md](./DEPLOYMENT.md) are resolved.

## Modules and SDGs

| Module | Purpose | Relevant UN Sustainable Development Goals |
|---|---|---|
| Events | Community gatherings, RSVPs and event discovery | SDG 11 — Sustainable Cities and Communities; SDG 17 — Partnerships for the Goals |
| Learning | Course enrolment and verified skills | SDG 4 — Quality Education |
| Work | Gigs ranked against verified skills | SDG 8 — Decent Work and Economic Growth |
| Marketplace | Community products and Paystack payment confirmation | SDG 8 — Decent Work and Economic Growth; SDG 12 — Responsible Consumption and Production |
| Security | Anonymous report intake, case status and audit activity | SDG 16 — Peace, Justice and Strong Institutions |
| Core + Notifications | Communities, demo profile and cross-module notifications | Supports the shared platform |

The assignment brief describes four modules in one paragraph but its release sequence includes Security as a fifth feature flag. This codebase therefore supports all five ids: `events`, `learning`, `work`, `marketplace`, `security`.

## Live addresses

- Web: **NOT DEPLOYED — add the team's Vercel URL after release**
- API: **NOT DEPLOYED — add the team's Render URL after release**
- API health: `https://YOUR-API.onrender.com/api/health`

Do not present placeholders as live addresses. Record the actual deployed URLs after verifying them.

## Tech stack

- Frontend: React 19, TypeScript, Vite, React Router
- API: Node.js 20+, Express 4, TypeScript, Zod
- Tests: Vitest and Supertest
- CI: GitHub Actions
- Deployment target: Render (API) and Vercel (web)
- Payments: Paystack test checkout and signed webhooks

## Run locally

Requirements: Node.js 20+ and npm 10+.

```bash
npm install
cp .env.example .env
npm run dev
```

PowerShell: use `Copy-Item .env.example .env` instead of `cp`.

- Web: `http://localhost:5173`
- API: `http://localhost:4000`
- Health check: `http://localhost:4000/api/health`

For local development `.env.example` enables the available feature pages. For a production first deploy, set both `ENABLED_MODULES` and `VITE_ENABLED_MODULES` to an empty value, then release modules individually.

## Build and test

```bash
npm test
npm run build
```

CI runs API tests and both TypeScript/Vite builds. The test suite exercises event date validation, module flags, learning-to-work verified-skill propagation, duplicate Paystack webhook handling, and security report privacy/audit rules.

## Module flags

API server: `ENABLED_MODULES=events,learning,work,marketplace,security`

Vercel build: `VITE_ENABLED_MODULES=events,learning,work,marketplace,security`

Both are comma-separated ids. An explicitly empty value disables every optional module. Keep the two values aligned. `notifications` remains part of Core and is always available. The API exposes the current server-side catalogue at `GET /api/modules`.

## Cross-module journey

1. Create an account in the current demo UI and join a community.
2. Create/RSVP to an event (event RSVP persistence still needs to be connected to the cohort database).
3. Enrol in and complete a Learning course; its `learning.skill.verified` event feeds Work matching.
4. Create a Work gig and inspect ranked matches.
5. Create a Marketplace order; signed Paystack `charge.success` webhook marks it paid and emits a seller notification.
6. Submit an anonymous Security report and check its status using the case code.
7. Use the protected officer/admin API paths in a controlled test environment to create audit activity.

Some steps are currently API scaffolds rather than production-complete journeys. In particular, persistent RSVP capacity/last-seat locking across multiple API instances, persistent profiles, a real officer identity/role system, and database persistence are not implemented here. Demonstrate only what has actually passed in the deployed build.

## Screenshots

Add genuine screenshots captured from the deployed site to `docs/screenshots/` after deployment. Suggested evidence: community directory, each enabled module main flow, module status/feature flags, and the successful health check. This ZIP intentionally contains no fabricated live screenshots.

## Module documentation

- [Events](./apps/api/src/modules/events/README.md)
- [Notifications](./apps/api/src/modules/notifications/README.md)
- [Learning](./apps/api/src/modules/learning/README.md)
- [Work](./apps/api/src/modules/work/README.md)
- [Marketplace](./apps/api/src/modules/marketplace/README.md)
- [Security](./apps/api/src/modules/security/README.md)

Deployment steps and outstanding production requirements: [DEPLOYMENT.md](./DEPLOYMENT.md). Team member and PR record: [CONTRIBUTIONS.md](./CONTRIBUTIONS.md). Demo run sheet: [docs/SHIP-IT-DEMO.md](./docs/SHIP-IT-DEMO.md).
