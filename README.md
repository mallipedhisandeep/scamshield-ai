# ScamShield

**Pause. Check. Stay protected.**

ScamShield is a multilingual scam-awareness application that helps people examine suspicious SMS messages, WhatsApp messages, call recordings, and message screenshots. It combines AI-generated analysis with rule-based warning-sign detection, then presents a risk indicator, supporting evidence, and practical next steps.

ScamShield has a **global website language setting** for English, Telugu and Hindi. The selected language persists across sign-in, dashboard and feature workspaces.

> **Important:** ScamShield is an awareness aid, not a fraud-detection authority. Its score is a heuristic warning indicator, not the probability that a message is fraudulent. A low score does not prove that a message, caller, or link is safe.

---

## Features

### 1. Analyse suspicious text
- Paste SMS, WhatsApp messages, or other suspicious text.
- Analyse text with Sarvam 105B.
- Combine model findings with deterministic, rule-based checks for common warning signs.
- Identify tactics such as urgency and pressure, account-blocking threats, KYC prompts, impersonation claims, suspicious links, requests for OTPs or credentials, and remote-access requests.
- Display quoted evidence, explanations, a summary, and recommended safety actions.

### 2. Read message screenshots
- Upload a JPG, PNG, or TIFF screenshot of a message.
- Extract readable text with Sarvam Document AI Parse.
- Review the extracted text in the message box before running the scam analysis.
- Screenshot uploads are limited to 10 MB by the backend.

### 3. Transcribe suspicious call recordings
- Upload an audio recording in supported formats, including WAV, MP3, AAC, FLAC, OGG, OPUS, M4A, MP4, AIFF, AMR, WMA, and WEBM.
- Convert speech to text with Sarvam Saaras v4.
- Review the transcript and send it to the same analysis flow used for text.
- Audio uploads are limited to 15 MB by the backend.

### 4. Listen to safety warnings
- Generate an audio warning from the analysis using Sarvam Bulbul v4 Flash, with delivery pace matched to the risk level.

### 5. Conversational voice assistant
- Talk naturally with ScamShield in English, Hindi or Telugu.
- Browser microphone capture, Saaras transcription, Sarvam 105B responses and Bulbul speech support conversational turns.
- Elder mode offers slower speech and simpler spoken instructions.

### 6. Complaint report helper
- Type or record an incident story, transcribe voice input, redact sensitive details and translate where required.
- Extract structured complaint fields and prepare an editable English complaint draft.
- Copy or download the draft; the app does not submit it to authorities or contact a bank.

### 7. Warn my family
- Generate a contextual warning in English, Hindi or Telugu.
- Review and edit the message before manually sharing it through WhatsApp.

### 8. Spot the Scam practice game
- Play five randomized fictional scam-awareness calls in English, Hindi or Telugu.
- Score each round and review warning signs and safer actions. Practice examples do not verify real callers.

### 9. Profile and analysis history
- Review and delete saved analysis reports and voice conversations.
- Update profile details, avatar and password.
- Hear the warning in English, Telugu, or Hindi. Optional Elder mode slows speech and adds one short, localized safety instruction.
- Play the generated WAV audio in the app.

### 5. Risk report and safety guidance
Each completed analysis can include:
- A heuristic score from 0 to 100.
- A risk label: Low, Medium, or High.
- A plain-language summary.
- Detected warning signs with evidence from the submitted content.
- Recommended actions to help the user respond safely.
- A disclaimer explaining the limitations of the assessment.

The backend keeps the risk label aligned with the score: Low (0–29), Medium (30–69), and High (70–100). Rule-based findings can raise the score when warning signs are present; this does not make the score a calibrated probability.

### 6. Accounts and profile settings
- Sign up and sign in with email and password.
- Continue with Google using Supabase Auth.
- Request a password-reset email.
- Update the profile name, upload an avatar and change an email/password login password.
- Choose a global website language (English, Telugu or Hindi); the selection is saved in the browser.
- Upload a profile picture (JPG, PNG, or WebP; maximum 3 MB).
- Change the account password for email/password accounts.
- Sign out.

### 7. Downloadable PDF reports
- Download a PDF copy of a completed analysis directly from the report panel.
- Text reports include the submitted text and full ScamShield analysis.
- Screenshot reports include the original uploaded image (when it can be decoded) and the extracted/submitted text, followed by the analysis.
- Audio reports include the transcript used for analysis. The original audio recording is intentionally not embedded.
- PDFs include the risk score and level, summary, detected warning signs and evidence, recommended actions, disclaimer, and generation timestamp.
- PDF files are generated on demand by the backend and are not stored by ScamShield.

### 8. Personal analysis history
- Save completed analyses to Supabase.
- Store the input type, selected explanation language, submitted text, risk score and level, summary, full analysis result, and timestamp.
- View recent reports from the account menu.
- Delete individual history entries.
- The database must have Row Level Security (RLS) policies that restrict records to their owning user.

---

## How it works

1. The user pastes text or uploads a screenshot/audio recording.
2. For screenshots, Document AI extracts the message text. For audio, Saaras transcribes the recording.
3. The user reviews the extracted text and chooses an explanation language.
4. The FastAPI backend sends the text to Sarvam 105B and supplements the response with rule-based warning-sign checks.
5. The backend validates the response and aligns the risk label with the heuristic score.
6. The frontend displays the safety report and can request a spoken warning from Bulbul.
7. When signed in, the completed report is saved to the user's Supabase analysis history.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| UI icons | Lucide React |
| Backend API | Python, FastAPI, Pydantic |
| AI scam analysis | Sarvam 105B Chat Completions |
| Screenshot text extraction | Sarvam Document AI Parse |
| Speech-to-text | Sarvam Saaras v4 |
| Text-to-speech | Sarvam Bulbul v4 Flash |
| Authentication | Supabase Auth |
| Database and report history | Supabase (PostgreSQL) |
| Profile pictures | Supabase Storage |
| Frontend deployment | Netlify (current); Cloudflare Pages (planned) |
| Backend deployment | Render |

---

## Project structure

```text
scamshield-ai/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   └── tests/
│       └── test_main.py
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── .env.example
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── AuthPage.jsx
│       ├── ProfileSettings.jsx
│       ├── main.jsx
│       ├── styles.css
│       └── lib/
│           ├── AuthContext.jsx
│           └── supabase.js
└── README.md
```

---

## Run locally

### Requirements

- Python 3.10 or newer
- Node.js and npm
- A Sarvam API key with access to the models/features used by the app
- A Supabase project for authentication, database history, and profile pictures

### 1. Configure the backend

From the repository root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Add your private Sarvam API key to `backend/.env`:

```env
SARVAM_API_KEY=your_private_sarvam_api_key
SARVAM_MODEL=sarvam-105b
```

Start the API:

```bash
uvicorn main:app --reload --reload-exclude ".venv/*" --port 8000
```

The API is available at `http://127.0.0.1:8000`. Check its health endpoint at `http://127.0.0.1:8000/health`.

### 2. Configure the frontend

Open another terminal from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
```

Set the frontend environment variables in `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Then start the frontend:

```bash
npm run dev
```

Vite normally serves the app at `http://127.0.0.1:5173`.

### 3. Configure Supabase

In your Supabase project:

1. Enable Email authentication.
2. Enable Google as an authentication provider and configure its OAuth client credentials.
3. Add your local and deployed frontend URLs to the Supabase Auth URL configuration (Site URL and allowed Redirect URLs).
4. Create the `analysis_history` table and enable RLS. The app expects the columns below.
5. Create a public Storage bucket named `avatars` for profile pictures and configure Storage policies so authenticated users can upload only to their own user-ID folder.

Example SQL for the analysis history table and owner-only access:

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
on public.analysis_history for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert their own analysis history"
on public.analysis_history for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their own analysis history"
on public.analysis_history for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own analysis history"
on public.analysis_history for delete
to authenticated
using (auth.uid() = user_id);

create index if not exists analysis_history_user_created_idx
on public.analysis_history (user_id, created_at desc);
```

If these policies already exist, do not create duplicate policies. Review the policies in the Supabase dashboard before applying the SQL again.

For the `avatars` bucket, the app stores the public avatar URL in the user's Supabase Auth metadata. Configure the bucket as public for image display, and restrict uploads to authenticated users writing under a path whose first folder is their own user ID. Do not allow users to overwrite another user's files.

### 4. Build for production

From the frontend directory:

```bash
npm run build
```

The production build is generated in `frontend/dist`.

---

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/api/analyze` | Analyse submitted message text |
| POST | `/api/parse-image` | Extract text from a screenshot |
| POST | `/api/transcribe` | Transcribe an audio recording |
| POST | `/api/speak-warning` | Generate a spoken safety warning |\n| POST | `/api/report/pdf` | Generate and download a PDF report |

### Example: analyse text

`POST /api/analyze`

Request body:

```json
{
  "text": "Your bank account will be blocked today. Share your OTP.",
  "language": "English"
}
```

The `language` value must be `English`, `Telugu`, or `Hindi`. Text length must be between 10 and 8,000 characters.

The backend uses the Sarvam Chat Completions endpoint. The API key is read only from the backend environment; never put it in frontend code.

---

## Privacy and security

- Keep the Sarvam API key on the backend. Never commit API keys, OAuth client secrets, service-role keys, or private environment files.
- The frontend uses the Supabase publishable/anon key. Do not use a Supabase service-role key in the browser.\n- PDF generation is request-based and temporary; generated PDFs are returned to the browser and are not persisted on the backend.
- Enable and verify Supabase RLS for analysis history. Client-side filtering is not a security boundary.
- Restrict avatar uploads to each authenticated user's own storage folder.
- Remove names, phone numbers, account details, OTPs, passwords, and other private information before submitting test content.
- Avoid uploading confidential messages or recordings unless you have permission and understand the applicable data handling terms.

## Limitations

- The risk score is heuristic and is not a statistically calibrated probability of fraud.
- A low score, missing warning signs, or a clean-looking report does not establish that a message or sender is genuine.
- ScamShield cannot guarantee detection of every scam, verify a sender's identity, certify URLs as safe, or replace official verification.
- Screenshot extraction and speech transcription depend on image/audio quality and the upstream Sarvam services. PDF reports do not embed the original audio file; they include the transcript used for analysis. Screenshot embedding may fall back to extracted text if an uploaded image cannot be decoded.
- Analysis history and profile-picture functionality depend on correct Supabase Auth, database, RLS, and Storage configuration.
- Availability of each AI feature depends on the configured Sarvam account, model access, and API credits.

## Testing

Backend tests are located in `backend/tests/`. With the backend virtual environment activated:

```bash
cd backend
pytest -q
```

Frontend production build check:

```bash
cd frontend
npm run build
```

Run these checks in your environment before describing a release as fully tested. Manual demonstrations or a successful deployment do not replace a representative accuracy evaluation.


## Current hosting and Cloudflare Pages migration

Current architecture: React/Vite frontend on Netlify, FastAPI backend on Render, Supabase Auth/PostgreSQL/Storage, and Sarvam APIs called only from the backend.

Cloudflare Pages settings when ready: framework Vite; root directory `frontend`; build command `npm run build`; output directory `dist`; Node.js 22.12 or newer. Configure `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` as build variables. Keep `SARVAM_API_KEY` only in Render.

Before deploying Cloudflare, add the exact Pages origin to Render's `FRONTEND_ORIGINS` comma-separated allow-list and to Supabase Auth Site URL/allowed redirect URLs. Test email and Google sign-in, all analysis modes, voice chat, spoken warnings, complaint drafting, family sharing, practice audio, history, profile/avatar and password changes. Keep Netlify until Cloudflare is verified. The current app uses state-based navigation; no custom path rewrite is required unless URL-based routes are added later.

CORS is not authentication. Add rate limits, quotas and request-size controls to public Sarvam-backed endpoints before unrestricted public launch.
