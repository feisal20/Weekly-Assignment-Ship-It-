# Deployment runbook — Render + Vercel

> **Execution record:** this is a reproducible deployment runbook, not a claim that deployment has already happened. No GitHub, Render, Vercel, or Paystack account was connected from this workspace. Fill in the dated evidence section only after a team member completes and verifies each step.

## 0. Required production work before real users

The source received for this package contains a browser-local demo auth provider and in-memory repositories for events, notifications, Learning, Work, Marketplace and Security. A process restart loses module records. The generated JWT environment variables are placeholders for the identity-provider integration and are not consumed by the current demo authentication provider. **Do not treat the current build as production-ready for user accounts, real money or sensitive reports.**

Before a public production release, replace localStorage authentication with the cohort's server-side authentication/session solution; connect modules to the shared database; add migrations, backup/restore, transactional order + webhook persistence, RSVP seat locking, profile/skill persistence, role-based officer/admin permissions, privacy/retention safeguards, and rate limiting. Run security review and end-to-end tests against the production-equivalent database.

## 1. GitHub CI and branch protection

1. Commit `.github/workflows/ci.yml` to a feature branch and open a pull request into `main`.
2. In **Actions**, confirm the `Build and test` job succeeds. It installs workspaces, runs Vitest/Supertest API tests, then builds API and web.
3. Merge only after checks pass.
4. In GitHub repository **Settings → Rules → Rulesets** (or **Branches → Branch protection rules**), create a ruleset for `main`.
5. Require a pull request before merging, require the `Build and test` status check, require branch to be up to date (if suitable for the team's workflow), block force pushes and deletions, and include administrators where the cohort requires it.
6. Save the ruleset and verify direct pushes to `main` are blocked. Branch protection is repository account configuration; it cannot be switched on by this ZIP.

## 2. Render API

Create a Render **Web Service** from the cohort repository. Use the repository root as the Root Directory because the API is an npm workspace.

| Setting | Value |
|---|---|
| Runtime | Node |
| Root Directory | `.` (repository root) |
| Build Command | `npm install --include=dev --no-audit && npm run build:api` |
| Start Command | `npm run start:api` |
| Health Check Path | `/api/health` |
| Environment | `NODE_ENV=production` |
| Initial API feature flags | `ENABLED_MODULES` = empty string |
| CORS origin | `WEB_URL` = exact Vercel production URL (no trailing slash) |

Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to separately generated high-entropy values in Render's environment settings. Do not copy development values or commit secrets. Set `PAYSTACK_SECRET_KEY` only when testing the Paystack test integration. Set `PAYSTACK_CALLBACK_URL` to the correct Vercel return URL. `SECURITY_OFFICER_KEY` and `SECURITY_ADMIN_KEY` are temporary scaffold secrets only; do not use them as a substitute for real user roles.

After deployment, open `https://YOUR-API.onrender.com/api/health`. Confirm the JSON is `{"status":"ok"}`. Record the actual Render URL and deploy ID in the team evidence log.

## 3. Vercel web app and API rewrite

Import the same repository into Vercel.

| Setting | Value |
|---|---|
| Root Directory | `.` (repository root) |
| Install Command | `npm install --include=dev --no-audit` |
| Build Command | `npm run build:web` |
| Output Directory | `apps/web/dist` |
| Initial frontend feature flags | `VITE_ENABLED_MODULES` = empty string |
| Optional direct API origin | Leave `VITE_API_URL` empty to use the rewrite |

Edit `vercel.json` and replace `YOUR-RENDER-SERVICE` with the actual Render service hostname. The `/api/:path*` rewrite forwards browser API calls to Render. Commit the actual destination; do not deploy with the placeholder hostname. Deploy, open the Vercel URL, and verify `/api/health` through the Vercel domain. The current localStorage demo registration should not be accepted as proof of production authentication; validate the cohort's real auth integration after it has been implemented.

Once Vercel is live, set Render `WEB_URL` to the exact production URL and redeploy/restart the API.

## 4. Release modules one at a time

Start with both `ENABLED_MODULES` and `VITE_ENABLED_MODULES` empty. For each release, use the exact id below. First add the id to Render `ENABLED_MODULES`, save/redeploy and verify `GET /api/modules`. Then add the same id to Vercel `VITE_ENABLED_MODULES`, redeploy, and run that module's smoke tests on the live site. If any check fails, remove the id from both settings, redeploy, and fix on a branch before retrying.

| Order | Id | Main verification |
|---:|---|---|
| 1 | `events` | Create/list/detail event; validate `endsAt > startsAt`; test duplicate RSVP and last-seat rejection (current process-local test; re-test with DB locking before production) |
| 2 | `learning` | Enrol and complete course; duplicate completion must not emit a second skill event |
| 3 | `work` | Create gig; verify candidates are ranked only from Learning verified skills |
| 4 | `marketplace` | Create test order; verify webhook signature and duplicate-reference idempotency; seller notification appears |
| 5 | `security` | Submit report without identity fields; retrieve status with case code; officer action creates admin-visible audit record |

The assignment description says “all four modules”, but its own release list has five entries including Security. This runbook follows the five-item release sequence.

### Paystack test setup

1. Use Paystack test mode and the test secret key in Render only.
2. Set the webhook URL to `https://YOUR-API.onrender.com/api/marketplace/webhooks/paystack`.
3. Confirm the selected test channel (test card or supported mobile money/M-Pesa option) is available for the team's Paystack test account and currency.
4. Make a test purchase through the frontend. Confirm the webhook is received, signature verified, order becomes `paid`, a second delivery does not repeat processing, and seller notification is created.
5. Do not use a live secret key or real customer payment details for the cohort demonstration.

The package includes webhook signature and idempotency unit tests but does not make a live Paystack call during CI.

## 5. Full ecosystem journey evidence

Run the journey with a newly created test user on the deployed site only after database, authentication, RSVP and officer-role integrations are complete. Capture a timestamp, screen recording or screenshot for each step, and record the build/commit and deployment IDs. The current scaffold does not yet implement every production dependency in this journey; see README's cross-module journey and the production blockers above.

## 6. Team deployment evidence log

Fill this table with real values after deployment. Never paste secrets here.

| Evidence | Actual value / link | Verified by | Date (UTC) |
|---|---|---|---|
| GitHub repository | TODO | TODO | TODO |
| CI run (green) | TODO | TODO | TODO |
| Main branch ruleset | TODO | TODO | TODO |
| Render service URL + deploy | TODO | TODO | TODO |
| Render health response | TODO | TODO | TODO |
| Vercel URL + deployment | TODO | TODO | TODO |
| Vercel `/api/health` rewrite | TODO | TODO | TODO |
| Events live smoke test | TODO | TODO | TODO |
| Learning live smoke test | TODO | TODO | TODO |
| Work live smoke test | TODO | TODO | TODO |
| Marketplace webhook test | TODO | TODO | TODO |
| Security report/audit test | TODO | TODO | TODO |
| Full journey recording | TODO | TODO | TODO |

## 7. Problems and fixes log

Record only issues the team actually encountered. Include symptom, root cause, fix/PR, and retest evidence. No problems have been observed in an actual cloud deployment from this workspace; therefore no fictional incident entries are provided.
