@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Next.js web app of the engineering thesis project (grants and public funding for Polish SMEs, org `inzynierka-cdv`). It lets a user:
- sign up and log in;
- fill in the company profile (lookup in public registers) and project preferences;
- browse funding calls matched to the company, with an eligibility verdict per call;
- keep a shortlist;
- walk through a guided grant application.

The only backend is `backend-api`.

Stack:
- Next.js 16 (App Router, `cacheComponents`, Turbopack), React 19;
- TanStack Query for server state, Zustand for local state (`src/stores/`);
- react-hook-form + zod (`src/lib/schemas/`);
- Tailwind 4.

Read `AGENTS.md` above: this Next.js version differs from older ones, so check `node_modules/next/dist/docs/` before using an API.

## Commands

```bash
npm ci
npm run dev           # http://localhost:3000, expects backend-api on http://localhost:8080
npm run build         # production build; also catches prerender errors (see below)
npm run lint
npm test              # vitest (unit tests next to the code: *.test.ts)
npm run test:e2e      # Playwright, starts `npm run dev`; the backend is mocked (e2e/demo-backend.ts)
npm run api:gen       # regenerate src/api/generated/schema.ts from a running backend's /openapi.json
```

## Layout

- `src/app/` – routes: `(auth)/login|register`, `(workspace)/calls`, `calls/[id]`, `calls/[id]/apply`, `onboarding/company|preferences`, `shortlist`.
- `src/api/` – `http.ts` (fetch wrapper, `ApiError`, `credentials` for the session cookie), `clients/*` per backend domain, `query-keys.ts`, `index.ts` (the `api` object components use), `generated/` (do not edit).
- `src/components/` – per feature (`calls`, `application`, `company`, ...) plus shared `ui/`.
- `src/lib/` – pure logic with unit tests: `application/` (grant application flow), `labels.ts` (including `activityProfileLabels`), `schemas/`, `mocks/`.

## Things that are easy to get wrong

- **Mocks:** calls always come from the backend (`/calls`). In e2e tests `e2e/demo-backend.ts` fakes the whole backend, with calls from `e2e/fixtures/calls.json`; keep test data there, not in `src/`. Application definitions (`src/lib/mocks/applications`) are still mocks: the backend has no endpoint for them yet. `NEXT_PUBLIC_USE_MOCKS=true` mocks the company lookup.
- **`cacheComponents` prerenders pages at build time.** A client component that reads `useParams` / `useSearchParams` must sit inside `<Suspense>`, or `next build` fails (it works in `next dev`).
- **`NEXT_PUBLIC_*` values are baked in at build time.** In Docker they are build args, so changing them needs a new image:
  - `NEXT_PUBLIC_API_URL` defaults to `http://localhost:8080` in dev and to `/api` in the image;
  - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is empty by default, so the Google button is hidden. In CI `.github/workflows/deploy.yml` passes it as a build arg from the Actions variable `GOOGLE_CLIENT_ID` (through the `build_args` input of the shared `build-deploy.yml`). It must equal the backend's `GOOGLE_CLIENT_ID`.
  
  `http.ts` resolves a relative `API_BASE` against `window.location.origin`.
- **The activity profile taxonomy** (`activityProfileLabels`) is duplicated in `backend-api` (`app/companies/activity.py`) and `loader-api`. Change all three together. The same goes for `ai_fields`, the offer fields filled in by the LLM, which the UI marks with an asterisk.
- **Code lists from the regulamin facts** are duplicated too: cost types (`costTypeLabels`, the loader's `silver.cost_type`, the backend's `COST_TYPES`), KIS (`specialisationLabels`), applicant types (`beneficiaryLabels`) and area kinds. `src/lib/labels.test.ts` pins the cost types and compares the codes with the backend's `ProjectSuggestion` type, so regenerate `src/api/generated/schema.ts` after a backend change. An `ai_fields` kind of `document` means the model quoted the value from the regulamin; the reason's `evidence` and `documentUrl` show that quote on the call's page.

## Deployment

A push to `main` runs `.github/workflows/deploy.yml`. That workflow calls the shared `build-deploy.yml` from the `deploy` repo, which builds `frontend:<git-sha>` from the `Dockerfile` and deploys it to `vm-api`.

The `Dockerfile` has three stages:
1. `npm ci`;
2. `next build` with `output: "standalone"`;
3. `node server.js` as user `node` on port 3000.

On `vm-api`, nginx serves `/` from the frontend and `/api/` from the backend on the same host, so there is no CORS. The session cookie is `Secure`.
