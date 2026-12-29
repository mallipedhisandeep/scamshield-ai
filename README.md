# ScamShield

**Pause. Check. Stay protected.**

ScamShield is a multilingual digital-safety assistant. It helps people understand suspicious messages and calls, review warning signs, prepare safer next steps, protect family members, practise scam awareness, and prepare an editable cybercrime complaint draft.

> **Important:** ScamShield is an awareness aid, not a fraud-detection authority. Its 0–100 score is a heuristic warning indicator, not a calibrated probability of fraud. A low score does not prove that a message, caller, or link is safe.

## Languages

The website interface supports English, Telugu and Hindi through one global language selector. The selected language is persisted in the browser and shared by the sign-in screen, dashboard and feature workspaces. Analysis/report language and the language spoken in a conversation are separate choices where the feature requires them.

## Features

### 1. Text scam analysis
- Paste SMS, WhatsApp messages, copied text or a transcript.
- Sarvam 105B analysis is combined with deterministic rule-based warning-sign checks.
- Show the heuristic score, risk level, summary, tactics, quoted evidence and practical next steps.
- Risk labels are aligned with the score: Low (0–29), Medium (30–69), High (70–100).

### 2. Screenshot analysis
- Upload a message screenshot (JPG, PNG or TIFF).
- Sarvam Document AI Parse extracts text.
- Review/edit extracted text before submitting it to the same analysis workflow.

### 3. Audio transcription and analysis
- Upload a supported call recording.
- Sarvam Saaras v4 transcribes it.
- Review the transcript and submit it to the same analysis workflow.

### 4. Conversational voice assistant
- Talk naturally in English, Hindi or Telugu using the browser microphone.
- Saaras transcribes speech, Sarvam 105B generates the response, and Bulbul speaks the reply.
- Elder mode uses slower speech and simpler spoken instructions.
- Voice turns can be saved in the signed-in user's Supabase analysis history.

### 5. Spoken safety warning
- Generate a spoken warning from an analysis using Sarvam Bulbul v4 Flash.
- The app uses one shared audio player for the spoken warning and voice responses.

### 6. Complaint report helper
- Type an incident story or record/upload audio for transcription.
- Redact sensitive details, translate Telugu/Hindi input for drafting, and extract structured complaint fields.
- Review and edit the incident timeline, date/time, amount, payment method, bank/app, transaction reference and contact details.
- Prepare an editable English complaint draft that can be copied or downloaded.
- This is a draft only: ScamShield does not submit it to authorities or contact the user's bank.
- The evidence checklist is a reminder for the user; it is not proof that an item exists or has been uploaded.

### 7. Warn my family
- Generate a contextual warning using the current global interface language.
- Review and edit it, then manually share through WhatsApp or copy it.
- Nothing is sent until the user chooses a recipient and confirms in WhatsApp.

### 8. Spot the Scam practice game
- Five randomized fictional call scenarios.
- English, Hindi and Telugu scenarios with generated practice audio and readable transcripts.
- Score each round and review warning signs and safer actions.
- These are fictional training examples; a “safe” answer does not verify a real caller.

### 9. Accounts, profile and history
- Supabase email/password sign-up and sign-in, Google OAuth and password reset.
- Edit profile name, upload an avatar and change an email/password account password.
- Review and delete saved analysis reports and voice conversations.
- User-owned history must be protected by Supabase Row Level Security (RLS).

### 10. PDF reports
- Generate a downloadable PDF for a completed analysis.
- Includes the risk score/level, summary, evidence, recommendations and disclaimer.
- Screenshot reports may include the source image; audio reports include the transcript rather than the original recording.
- PDFs are generated on demand and returned to the browser.

## How the system works

1. The React/Vite frontend collects text, screenshot or audio input.
2. Screenshot input is parsed by Sarvam Document AI; audio input is transcribed by Saaras.
3. The FastAPI backend sends text to Sarvam 105B and combines model output with rule-based checks.
4. The backend validates the result and aligns the risk label with its heuristic score.
5. The frontend presents the report and can request a Bulbul spoken warning.
6. Signed-in users can save supported report/voice history to Supabase.

## Technology and hosting

| Layer | Technology / provider |
|---|---|
| Frontend | React, Vite, JavaScript, Lucide React |
| Current frontend hosting | Netlify |
| Planned frontend destination | Cloudflare Pages |
| Backend API | Python, FastAPI, Pydantic |
| Current backend hosting | Render |
| Scam analysis | Sarvam 105B |
| Screenshot extraction | Sarvam Document AI Parse |
| Speech-to-text | Sarvam Saaras v4 |
| Text-to-speech | Sarvam Bulbul v4 Flash |
| Authentication | Supabase Auth |
| Database/history | Supabase PostgreSQL |
| Profile pictures | Supabase Storage |
| CI | GitHub Actions (frontend build + backend tests) |

**Production request path:** Browser → Netlify frontend → Render FastAPI backend → Sarvam APIs. The frontend also connects directly to Supabase for Auth, history and avatar storage. Sarvam credentials must remain on the backend.

## Repository structure

```text
scamshield-ai/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── main.py
│   ├── report_helper.py
│   ├── requirements.txt
│   ├── .env.example
│   └── tests/
│       ├── test_main.py
│       └── test_report_helper.py
├── frontend/
│   ├── .nvmrc
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── AuthPage.jsx
│       ├── FamilyWarning.jsx
│       ├── LanguageContext.jsx
│       ├── ProfileSettings.jsx
│       ├── ReportHelper.jsx
│       ├── SpotTheScam.jsx
│       ├── styles.css
│       └── lib/
│           ├── AuthContext.jsx
│           └── supabase.js
└── netlify.toml
```

## Run locally

### Requirements
- Python 3.10+
- Node.js 22.12+ (the repository's `frontend/.nvmrc` pins Node 22.16.0)
- A Sarvam API key with access to the features/models used
- A Supabase project for Auth, history and avatars

### 1. Backend
From the repository root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set private values in `backend/.env`:

```env
SARVAM_API_KEY=your_private_sarvam_api_key
SARVAM_MODEL=sarvam-105b
FRONTEND_ORIGINS=http://localhost:5173
```

Run:

```bash
uvicorn main:app --reload --reload-exclude ".venv/*" --port 8000
```

The API is available at `http://127.0.0.1:8000`; health check: `/health`.

### 2. Frontend
Open another terminal from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
```

Set `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Then run:

```bash
npm run dev
```

### 3. Supabase setup
1. Enable Email authentication.
2. Enable Google OAuth and configure its provider credentials.
3. Add local and deployed frontend origins to Supabase Auth Site URL and allowed Redirect URLs.
4. Create the history table and owner-only policies below (review existing policies first to avoid duplicates).
5. Create a public Storage bucket named `avatars`; restrict uploads to authenticated users writing only in their own user-ID folder.

Example SQL (adjust if the table or policies already exist):

```sql
create table if not exists public.analysis_history (
  id bigint generated by default as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  input_type text not null check (input_type in ('text', 'audio', 'image')),
  language text not null,
  input_text text not null,
  risk_score integer not null check (risk_score between 0 and 100),
  risk_level text not null check (risk_level in ('low', 'medium', 'high')),
  summary text,
  analysis_result jsonb,
  created_at timestamptz not null default now()
);

alter table public.analysis_history enable row level security;

create policy "Users can read their own analysis history"
on public.analysis_history for select to authenticated
using (auth.uid() = user_id);

create policy "Users can insert their own analysis history"
on public.analysis_history for insert to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their own analysis history"
on public.analysis_history for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own analysis history"
on public.analysis_history for delete to authenticated
using (auth.uid() = user_id);

create index if not exists analysis_history_user_created_idx
on public.analysis_history (user_id, created_at desc);
```

The UPDATE policy matters because subsequent turns in a saved voice conversation update the existing history row. Do not blindly re-run policy creation SQL if equivalent policies already exist.

### 4. Backend API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/analyze` | Analyse submitted text |
| POST | `/api/parse-image` | Extract screenshot text |
| POST | `/api/transcribe` | Transcribe audio |
| POST | `/api/voice-chat` | Generate conversational response |
| POST | `/api/speak-warning` | Generate spoken safety warning |
| POST | `/api/report-helper` | Extract complaint fields and draft |
| POST | `/api/report/pdf` | Generate downloadable PDF |

## Deployment

### Current production setup
- Frontend: Netlify, built from `frontend`.
- Backend: Render, running the FastAPI application from `backend`.
- Supabase: Auth, PostgreSQL history and avatar Storage.
- Sarvam: API calls are made by the backend.

### Cloudflare Pages migration (planned)
The frontend is a static Vite app; the current state-based navigation does not require a Worker or custom path rewrites.

Cloudflare Pages settings:
- Framework preset: Vite
- Root directory: `frontend`
- Build command: `npm install --no-audit --no-fund && npm run build`
- Build output directory: `dist`
- Node.js: 22.12+ (set `NODE_VERSION=22.16.0` or use the repository `.nvmrc` if supported by the Pages build image)

Set these Pages build environment variables:
- `VITE_API_BASE_URL` = the existing Render API origin
- `VITE_SUPABASE_URL` = Supabase project URL
- `VITE_SUPABASE_ANON_KEY` = Supabase publishable/anon key

Before switching traffic:
1. Deploy the Pages project from GitHub.
2. Add the exact Cloudflare Pages production origin to Render's comma-separated `FRONTEND_ORIGINS` environment variable.
3. Add the Pages origin to Supabase Auth Site URL/allowed Redirect URLs and verify Google OAuth.
4. Test sign-in, text/image/audio analysis, voice chat, spoken warnings, complaint helper, family sharing, Spot the Scam, history and profile/avatar.
5. Keep Netlify active until the Cloudflare deployment passes those checks. Do not remove Netlify configuration until the migration is verified.

### Render environment variables
- `SARVAM_API_KEY`: private Sarvam credential.
- `SARVAM_MODEL`: model name, currently `sarvam-105b`.
- `FRONTEND_ORIGINS`: comma-separated exact browser origins, e.g. `https://your-site.pages.dev,https://your-custom-domain.example`.

CORS only controls browser cross-origin access; it is not API authentication.

## Security and known hardening work

- Never expose `SARVAM_API_KEY`, Supabase service-role credentials or OAuth secrets in frontend code.
- The Supabase browser key is the publishable/anon key; enforce RLS for all user-owned data.
- Verify Storage policies so users cannot upload into another user's avatar folder.
- The current backend CORS allow-list is explicit, but the Sarvam-backed API routes are not protected by application-level user authentication/rate limiting. CORS is not a security boundary. Before unrestricted public launch, add request throttling/quotas and upload/request-size limits, and consider validating Supabase access tokens server-side.
- Do not send OTPs, PINs, passwords, CVVs, full account/card numbers or other unnecessary sensitive details in test data.

## Limitations

- The risk score is heuristic, not a probability.
- ScamShield cannot guarantee detection, verify a caller's identity or certify a URL as safe.
- Transcription and screenshot extraction depend on input quality and upstream Sarvam availability.
- History, OAuth and avatars depend on correct Supabase configuration.
- AI features depend on Sarvam model access and available API credits.

## Tests and CI

Run backend tests:

```bash
cd backend
pip install -r requirements.txt pytest
pytest -q
```

Run frontend production build:

```bash
cd frontend
npm install
npm run build
```

GitHub Actions runs both checks on pushes and pull requests to `main`. A green build is a code/build check, not a substitute for live integration testing against Render, Supabase and Sarvam.
