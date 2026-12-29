# ScamShield AI

**Pause. Check. Stay protected.**

ScamShield AI is a multilingual digital-safety web application that helps people assess suspicious SMS/WhatsApp messages, screenshots and call recordings; understand possible scam tactics; and decide what to do next. It also provides voice-based guidance, complaint-drafting assistance, family-warning messages and scam-awareness practice.

> **Safety notice:** ScamShield is an awareness and decision-support tool, not a fraud-detection authority. Its 0–100 score is a heuristic warning indicator, not a calibrated probability that something is fraudulent. A low score does not prove that a message, caller or link is safe. Never share OTPs, UPI PINs, passwords, CVVs or banking credentials.

## Live application

- **Web app:** https://scamshield-ai-12m.pages.dev
- **Backend API:** https://scamshield-api-rgyx.onrender.com
- **Source code:** https://github.com/mallipedhisandeep/scamshield-ai

The backend runs on Render's free tier and may sleep after a period of inactivity. The first request after inactivity can take longer or fail while the service wakes up; wait briefly and retry. This is a hosting cold-start limitation, not an indication that an input is safe or fraudulent.

## What ScamShield does

### 1. Text analysis
- Accepts pasted SMS, WhatsApp messages, copied text and transcripts.
- Sends the text to Sarvam 105B and combines the model's assessment with deterministic rule-based warning-sign checks.
- Presents a heuristic risk score, risk level, plain-language summary, detected tactics, quoted evidence and recommended actions.
- Risk labels are derived from the score: **Low (0–29), Medium (30–69), High (70–100)**.

### 2. Screenshot analysis
- Accepts message screenshots (JPG, PNG or TIFF).
- Uses Sarvam Document AI Parse to extract visible text.
- Lets the user review and edit the extracted text before analysis through the same text-analysis workflow.

### 3. Audio analysis
- Accepts a suspicious call recording.
- Uses Sarvam Saaras v4 for speech-to-text transcription.
- Displays the transcript for review and then submits it to the same analysis workflow used for typed text. This avoids maintaining a separate scam-scoring workflow for audio.

### 4. Multilingual voice assistant
- Supports spoken interactions in English, Hindi and Telugu through the browser microphone.
- Saaras transcribes the user's speech, Sarvam 105B generates a response, and Sarvam Bulbul generates spoken output.
- Includes an Elder Mode with slower speech and simpler spoken guidance.
- Signed-in users can save supported voice conversations in their account history.

### 5. Spoken safety warnings
- Converts an analysis warning into speech using Sarvam Bulbul v4 Flash.
- Uses a shared audio playback experience for spoken warnings and voice-assistant replies.

### 6. Complaint report helper
- Accepts a typed incident description or a recorded/uploaded audio account of an incident.
- Redacts selected sensitive information before processing, supports Telugu/Hindi-to-English translation for drafting, and extracts structured complaint details.
- Lets users review and edit fields such as incident timeline, date/time, amount, payment method, bank/app, transaction reference and contact details.
- Produces an editable English complaint draft that can be copied or downloaded.
- **It does not file or submit a complaint**, contact a bank, or contact law-enforcement authorities. Users must verify every generated field before using the draft.

### 7. Warn my family
- Creates a contextual scam-warning message using the selected interface language.
- Lets the user edit, copy or open the message in WhatsApp.
- Nothing is sent automatically; the user chooses the recipient and confirms the message in WhatsApp.

### 8. Spot the Scam practice game
- Provides five randomized fictional call scenarios.
- Supports English, Hindi and Telugu scenarios with generated practice audio and readable transcripts.
- Scores the user's choices and explains warning signs and safer actions.
- Scenarios are fictional training material and do not verify any real caller.

### 9. Accounts, profile and history
- Supabase email/password sign-up and sign-in, Google OAuth and password-reset flow.
- Profile-name editing, avatar upload and password change for email/password accounts.
- Review and delete saved analysis reports and supported voice conversations.
- User-owned history must be protected by Supabase Row Level Security (RLS).

### 10. PDF reports
- Generates a downloadable PDF for a completed analysis.
- Includes the risk score/level, summary, evidence, recommendations and safety disclaimer.
- Screenshot reports may include the source image; audio reports include the transcript rather than embedding the original recording.

## Languages

The interface and supported language-aware experiences include:
- English
- Telugu
- Hindi

The global language selector controls the interface language. Analysis/report language and the spoken language for a conversation may be separate feature-level choices.

## How a typical analysis works

1. The user enters text, uploads a screenshot, or uploads a call recording.
2. For screenshots, Document AI Parse extracts text. For audio, Saaras transcribes speech.
3. The user can review extracted/transcribed text before analysis.
4. The FastAPI backend combines Sarvam 105B output with deterministic rule-based warning-sign checks.
5. The backend validates the structured result and aligns the risk label with its heuristic score.
6. The frontend displays the findings and practical next steps. The user can optionally request a spoken warning.
7. Signed-in users can save supported results to their Supabase history.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, JavaScript, Lucide React |
| Backend | Python, FastAPI, Pydantic, Uvicorn |
| AI scam analysis and conversation | Sarvam 105B |
| Screenshot text extraction | Sarvam Document AI Parse |
| Speech-to-text | Sarvam Saaras v4 |
| Text-to-speech | Sarvam Bulbul v4 Flash |
| Translation | Sarvam Translate |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL |
| File storage | Supabase Storage (profile avatars) |
| Frontend hosting | Cloudflare Pages |
| Backend hosting | Render |
| CI | GitHub Actions (frontend build and backend tests) |

### Sarvam product usage

- **Sarvam 105B:** text scam analysis, scam-tactic explanations and voice-assistant responses.
- **Saaras v4:** transcription of uploaded call recordings and voice input.
- **Document AI Parse:** extraction of text from suspicious-message screenshots.
- **Bulbul v4 Flash:** spoken safety warnings and voice-assistant responses.
- **Sarvam Translate:** translation support in the complaint report helper.

## Architecture

```text
Browser (React + Vite on Cloudflare Pages)
       |
       | HTTPS API requests
       v
FastAPI backend (Render)
       |
       +---- Sarvam 105B
       +---- Sarvam Document AI Parse
       +---- Sarvam Saaras v4
       +---- Sarvam Bulbul v4 Flash
       +---- Sarvam Translate

Browser --------------------> Supabase
                               +-- Auth
                               +-- PostgreSQL analysis history
                               +-- Storage (avatars)
```

Sarvam API credentials are kept on the backend. The browser uses the Supabase publishable/anon key; database and storage access must be restricted with appropriate RLS and Storage policies.

## Repository structure

```text
scamshield-ai/
├── .github/
│   └── workflows/
│       └── ci.yml
├── .gitignore
├── DEPLOYMENT.md
├── README.md
├── backend/
│   ├── .env.example
│   ├── main.py
│   ├── report_helper.py
│   ├── requirements.txt
│   └── tests/
│       ├── test_main.py
│       └── test_report_helper.py
├── frontend/
│   ├── .env.example
│   ├── .nvmrc
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── AuthPage.jsx
│       ├── FamilyWarning.jsx
│       ├── LanguageContext.jsx
│       ├── ProfileSettings.jsx
│       ├── ReportHelper.css
│       ├── ReportHelper.jsx
│       ├── SpotTheScam.jsx
│       ├── styles.css
│       ├── main.jsx
│       └── lib/
│           ├── AuthContext.jsx
│           └── supabase.js
└── netlify.toml
```

## Run locally

### Prerequisites
- Python 3.10 or newer (CI currently uses Python 3.11).
- Node.js version pinned in `frontend/.nvmrc` (currently 22.16.0).
- A Sarvam API key with access to the required services.
- A Supabase project configured for Auth, PostgreSQL history and avatar Storage.

### 1. Configure and run the backend

From the repository root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set the private backend values in `backend/.env`:

```env
SARVAM_API_KEY=your_private_sarvam_api_key
SARVAM_MODEL=sarvam-105b
FRONTEND_ORIGINS=http://localhost:5173
```

Start the API:

```bash
uvicorn main:app --reload --reload-exclude ".venv/*" --port 8000
```

Backend base URL: `http://127.0.0.1:8000`  
Health check: `http://127.0.0.1:8000/health`

### 2. Configure and run the frontend

Open a second terminal from the repository root:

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

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### 3. Configure Supabase

1. Create/open a Supabase project and enable Email authentication.
2. If Google sign-in is required, configure the Google OAuth provider and its callback URL in Supabase and Google Cloud.
3. Add local and production frontend URLs to the Supabase Auth Site URL and allowed Redirect URLs.
4. Create the history table and owner-only policies below, after checking whether equivalent objects already exist.
5. Create a Storage bucket named `avatars`. Configure policies so authenticated users can upload only into their own user-ID folder. Public read access is used by the current avatar URL display flow; review whether that matches your privacy requirements.

Example SQL for analysis history:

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

The UPDATE policy is needed when later voice turns update an existing saved conversation. Do not blindly rerun policy creation statements if policies with the same names already exist. Confirm the actual schema expected by the current frontend before applying SQL to an existing production database.

## Backend API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Root/API information |
| GET | `/health` | Health check |
| POST | `/api/analyze` | Analyze submitted text |
| POST | `/api/parse-image` | Extract text from an image |
| POST | `/api/transcribe` | Transcribe uploaded audio |
| POST | `/api/voice-chat` | Generate a voice-assistant response |
| POST | `/api/speak-warning` | Generate spoken warning audio |
| POST | `/api/report-helper` | Prepare structured complaint draft |
| POST | `/api/report/pdf` | Generate a PDF report |

## Production deployment

### Cloudflare Pages (frontend)

The production frontend is deployed at:

`https://scamshield-ai-12m.pages.dev`

Repository build configuration:

| Setting | Value |
|---|---|
| Framework | React / Vite |
| Root directory | `frontend` |
| Build command | `npm install --no-audit --no-fund && npm run build` |
| Build output | `dist` |
| Node.js | `22.16.0` |

Required Cloudflare Pages environment variables:

- `VITE_API_BASE_URL=https://scamshield-api-rgyx.onrender.com`
- `VITE_SUPABASE_URL` = Supabase project URL
- `VITE_SUPABASE_ANON_KEY` = Supabase publishable/anon key

### Render (backend)

The production API is deployed at:

`https://scamshield-api-rgyx.onrender.com`

Required Render environment variables:

- `SARVAM_API_KEY`: private Sarvam API key.
- `SARVAM_MODEL`: currently `sarvam-105b`.
- CORS is configured in `backend/main.py` with an explicit frontend-origin allow-list. If the frontend domain changes, update the allow-list and redeploy the backend.

Render's free service may spin down after inactivity. The first request can be delayed while the service starts. For a live demonstration, open the app and warm up the backend shortly before the demo.

### Supabase production configuration

- Set the Cloudflare Pages URL as the Auth Site URL.
- Add the exact production URL and any required OAuth callback/redirect URLs to the allowed redirect list.
- Confirm RLS is enabled and policies restrict each user's history to their own `auth.uid()`.
- Confirm avatar Storage policies are scoped to the authenticated user's folder.
- Never put a Supabase service-role key in frontend variables.

## Tests and continuous integration

Run backend tests:

```bash
cd backend
pip install -r requirements.txt pytest
PYTHONPATH=. pytest -q
```

Run the frontend production build:

```bash
cd frontend
npm install
npm run build
```

GitHub Actions runs the frontend build and backend tests on pushes and pull requests to `main`. A successful CI run verifies the build and automated tests; it does not guarantee that live Render, Supabase or Sarvam integrations are healthy. Perform a browser smoke test after deployment.

## Security, privacy and responsible use

- Never commit `.env` files, API keys, service-role keys, OAuth secrets or user passwords.
- Keep `SARVAM_API_KEY` on the backend only.
- The Supabase browser key is designed to be public, but it is safe only when RLS and Storage policies are correctly configured.
- CORS is not authentication. The current Sarvam-backed API endpoints do not implement full application-level Supabase token authorization or distributed rate limiting. Add server-side identity validation, quotas/rate limits, upload-size limits and abuse monitoring before unrestricted public use.
- Avoid uploading real OTPs, PINs, passwords, CVVs, full card/account numbers or other unnecessary sensitive information.
- Review AI-generated findings and complaint drafts; they may be incomplete or incorrect.

## Known limitations

- Risk scores are heuristic indicators, not fraud probabilities.
- ScamShield cannot guarantee scam detection, verify a caller's identity or certify a URL as safe.
- Speech transcription and screenshot extraction depend on input quality and provider availability.
- AI features depend on Sarvam service availability, model access and API credits.
- Authentication, saved history and avatars depend on correct Supabase configuration and policies.
- The free-tier Render backend may have a cold start after inactivity.

## Project status

ScamShield is a working prototype built for digital-safety awareness. Features and provider integrations should be considered verified only to the extent that they have been tested in the deployed environment. The repository's CI checks are not end-to-end production certification.
