# ScamShield deployment record

Last repository/deployment configuration review: **29 December 2026**  
Branch: `main`  
Current hosting: **Netlify frontend + Render FastAPI backend + Supabase + Sarvam AI**

> This file records repository configuration and verification performed through GitHub. It does not claim that a live provider deployment was inspected or that a production release was smoke-tested.

## Current architecture

| Component | Current provider | Responsibility |
|---|---|---|
| Web frontend | Netlify | React/Vite static site |
| API backend | Render | FastAPI, rule checks, Sarvam API calls |
| Authentication | Supabase Auth | Email/password and Google OAuth |
| User data | Supabase PostgreSQL | Analysis and voice-conversation history |
| Profile images | Supabase Storage | User avatars |
| AI services | Sarvam | 105B analysis/chat, Document AI Parse, Saaras, Bulbul and Translate |

Request flow: Browser → Netlify → Render FastAPI → Sarvam. The browser also connects directly to Supabase for authentication, history and avatar storage. Keep Sarvam credentials on Render only.

## Current Netlify configuration

The repository's `netlify.toml` configures:

- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `dist`
- SPA fallback: all paths serve `/index.html`

Required Netlify build environment variables:

- `VITE_API_BASE_URL`: Render API origin
- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase publishable/anon key

The stale frontend package lock was removed because it did not contain the declared Supabase client dependency. The CI workflow uses `npm install` and a successful production build was verified. Keep dependency installation and build behavior aligned when configuring hosting.

## Render backend configuration

Required environment variables:

- `SARVAM_API_KEY`: private Sarvam API key
- `SARVAM_MODEL`: currently `sarvam-105b`
- `FRONTEND_ORIGINS`: comma-separated exact frontend origins

Example (replace with the actual production domains):

```env
FRONTEND_ORIGINS=https://YOUR-NETLIFY-SITE.netlify.app,https://YOUR-PAGES-SITE.pages.dev
```

The FastAPI CORS allow-list includes the known legacy frontend origins and reads additional exact origins from `FRONTEND_ORIGINS`. It allows the Authorization header and OPTIONS preflight requests. Do not set a wildcard origin.

## Cloudflare Pages migration target

**Status: planned; not yet deployed or production-verified.**

Use these settings when creating the Pages project from the GitHub repository:

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Root directory | `frontend` |
| Build command | `npm install --no-audit --no-fund && npm run build` |
| Build output directory | `dist` |
| Node.js | `22.16.0` (repository pin in `frontend/.nvmrc`) |

Set the same three frontend build variables used on Netlify:

- `VITE_API_BASE_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Cutover checklist

- [ ] Create the Cloudflare Pages project connected to `main`.
- [ ] Set the build settings and environment variables above.
- [ ] Add the Pages production origin to Render's `FRONTEND_ORIGINS`.
- [ ] Add the Pages domain to Supabase Auth Site URL and allowed Redirect URLs.
- [ ] Verify Google OAuth redirect behavior on the Pages domain.
- [ ] Smoke-test sign-in, text/image/audio analysis, voice chat, spoken warning, complaint drafting, family warning, practice game, history, profile and avatar upload.
- [ ] Check browser console, Render logs and Supabase policies.
- [ ] Keep Netlify live until all checks pass; only then switch the custom domain/retire Netlify.

The current app uses state-based navigation. No Cloudflare Worker or custom path rewrite is required for the existing frontend.

## Database and auth deployment notes

- Enable RLS on `public.analysis_history`.
- Ensure owner-only SELECT, INSERT, UPDATE and DELETE policies exist.
- The UPDATE policy is needed because later voice turns update an existing saved conversation.
- Configure the public `avatars` bucket with owner-folder upload policies.
- Add each production frontend origin to Supabase Auth redirect configuration.
- Do not place a Supabase service-role key in frontend environment variables.

The README contains the example SQL. Review live Supabase policies before applying it; do not blindly create duplicate policies.

## Verification performed on 29 December 2026

Latest reviewed source commit:

`9b9269c45ba706ae56d7dc999880b36065dfb221`

GitHub Actions workflow: `.github/workflows/ci.yml`

- Frontend: Vite production build **passed** (2,294 modules transformed).
- Backend: pytest **passed** (31 tests).
- One non-blocking Starlette/httpx deprecation warning remains in the test environment.

The workflow runs on pushes and pull requests to `main`. These checks validate the source build and backend unit tests; they do not prove that live Render, Supabase, Sarvam or Netlify services are healthy.

## Known production hardening work

The backend's Sarvam-backed routes are not currently protected by application-level Supabase token authentication or distributed rate limiting. CORS is not authentication and does not stop non-browser clients. Before unrestricted public use, add server-side identity validation, per-user/IP quotas, upload/request-size limits and abuse monitoring. This requires a deliberate backend/API security change and should not be confused with the hosting migration.
