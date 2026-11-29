# MedShield Vercel Deployment Report

**Date:** 29 November 2026  
**Repository:** `IS-Capstone-Group9/medshield-alt-working-repo`  
**Branch:** `medshield_update_vercel`  
**Scope:** Single-project Vercel deployment (Next.js frontend + Express API gateway)

---

## 1. Objective & Final Architecture

Originally, the repository was split into two separate Vercel deployment targets (`frontend/` Next.js and `backend/` Express) connected via `BACKEND_API_URL` rewrites and `CORS_ALLOWED_ORIGINS`. To eliminate cross-project proxy/CORS friction and simplify group maintenance, we **merged both into a single Vercel project** (`Root Directory: frontend`):

- **Next.js App Router (`frontend/app/`):** Serves `/`, `/login`, and static assets.
- **Next.js Pages API Catch-All (`frontend/pages/api/[...path].ts`):** Mounts the Express `app` exported from `backend/src/server.ts` directly on `/api/*` (`bodyParser: false`, `externalResolver: true`), so frontend and backend run on the same origin with no `BACKEND_API_URL` or cross-origin CORS setup required.
- **Standalone Backend (`backend/`):** Remains intact for local development (`npm run dev`), unit/boundary tests, and TypeScript builds.

---

## 2. Issues Encountered & How We Fixed Them

| Issue | Root Cause | Fix & Commit |
|---|---|---|
| `express-rate-limit` & read-only FS on Vercel | Vercel runs behind a reverse proxy (`X-Forwarded-For`) and mounts `/var/task` read-only. | Enabled `app.set('trust proxy', 1)` when `VERCEL=1`, defaulted local audit fallback to `/tmp/medshield_audit_logs.jsonl`, and normalized trailing slashes on `CORS_ALLOWED_ORIGINS` (`f0699a9`). |
| `"Cannot connect to server"` on `/login` | `frontend/proxy.ts` middleware matcher did not exclude `/api/*`, redirecting unauthenticated `POST /api/auth/login` calls to `/login` HTML. | Excluded `api/` from the matcher in `frontend/proxy.ts` (`1867a8a`). |
| `403 CORS_ORIGIN_DENIED` across Vercel URLs | Preview/branch URLs and production URLs differed from static `CORS_ALLOWED_ORIGINS`. | Added `*` wildcard matching + `cors_origin_denied` logging (`d7c99d1`), then auto-allowed `VERCEL_URL`, `VERCEL_BRANCH_URL`, and `VERCEL_PROJECT_PRODUCTION_URL` (`fa83644`). |
| Managing two Vercel projects | Separate frontend/backend projects required coordinating `BACKEND_API_URL` and `CORS_ALLOWED_ORIGINS`. | Mounted `backend/src/server.ts` inside `frontend/pages/api/[...path].ts`, added backend runtime dependencies to `frontend/package.json`, enabled `experimental.externalDir: true` in `frontend/next.config.mjs`, and added `useSearchParams()` null-safety in `use-dashboard-filters.ts` and `use-dashboard-nav.ts` (`fa83644`). |
| Masked non-JSON server errors | `auth.service.ts` called `res.json()` directly and caught any parse failure as `"Cannot connect to server"`. | Parsed text first and surfaced `Server error (<status>)` for non-JSON responses (`54599a6`). |
| Vercel build: `Module not found: Can't resolve 'express'` | `backend/src/server.ts` sits outside `frontend/`, so webpack did not search `frontend/node_modules`. | Added `frontend/node_modules` to `config.resolve.modules` in `frontend/next.config.mjs` (`73d305c`). |
| Vercel TypeScript: `Cannot find module 'express'` | `next build` typechecked `../backend/src/*.ts` without resolving `frontend/node_modules/@types`. | Added `typeRoots` and `paths` for `express`, `cors`, `express-rate-limit`, and `dotenv` in `frontend/tsconfig.json` (`5354eb7`). |
| `"Query parameter path must occur once with a scalar value."` | Next.js/Vercel's `[...path].ts` catch-all injects `?path=...` array params into `req.url`, triggering Express `validateScalarQuery`. | Stripped the catch-all `path` query parameter in `frontend/pages/api/[...path].ts` before invoking `app(req, res)` (`f9666fe`). |

---

## 3. Vercel Project Configuration (For Groupmates)

Use **one** Vercel project importing `IS-Capstone-Group9/medshield-alt-working-repo`:

- **Production Branch** (*Settings → Git*): `medshield_update_vercel`
- **Root Directory** (*Settings → General*): `frontend` (keep **Include source files outside of the Root Directory in the Build Step** enabled)
- **Framework Preset:** `Next.js`
- **Build Command:** `npm run build` (`next build --webpack`)

### Environment Variables
A gitignored template with all **29** filled values was generated locally at `.env.vercel.local` (for Vercel's **Import .env**). Required groups:

- **Supabase Auth & Audit:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Databricks Warehouse & Release Pins:** `DATABRICKS_HOST`, `DATABRICKS_TOKEN`, `DATABRICKS_SQL_WAREHOUSE_ID`, `DATABRICKS_CATALOG`, `DATABRICKS_SCHEMA`, and the `DATABRICKS_*` release/adapter/SHA-256 pins from `backend/.env`
- **Optional Weather / Session:** `GOOGLE_WEATHER_API_KEY`, `NASA_POWER_DAILY_URL`, `SESSION_SECRET`

**Do NOT set in Vercel:** `USE_SUPABASE=false` (production requires Supabase Auth), `NEXT_PUBLIC_API_BASE_URL`, `BACKEND_API_URL`, `PORT`, `FLASK_DEBUG`, `START_PYTHON_SERVICES`, `PYTHON_EXECUTABLE`, or `SONAR_*`.

---

## 4. Verification Summary

- **Frontend (`frontend/`):** `npm run lint` (ESLint) and `npm run build` (`next build --webpack`) passed after each configuration change, including the final catch-all fix (`f9666fe`), producing App routes (`/`, `/_not-found`, `/login`) and Pages API route (`/api/[...path]`).
- **Backend (`backend/`):** `npx tsc --noEmit` and `npx tsx --test tests/http-boundaries.test.ts` (12/12 subtests) passed after the `backend/src/server.ts` updates.
- **Live Vercel Smoke Check:** Visit `https://<your-site>.vercel.app/api/health` (expects `{"status":"ok", ...}`) and sign in at `/login` using a Supabase-provisioned account.
