# ScamShield

ScamShield is a multilingual scam-awareness prototype. It analyses pasted message text and explains possible warning signs with practical safety steps.

## Day 1 implementation

- React + Vite frontend
- FastAPI backend
- Sarvam 105B Chat Completions integration
- Structured response with a heuristic warning score, evidence quotes, detected tactics, and recommended actions
- Explanation-language options: English, Telugu, and Hindi
- Initial manual functional checks using fabricated suspicious and genuine-looking messages, including Telugu output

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
│       ├── main.jsx
│       └── styles.css
├── .gitignore
└── README.md
```

## Run locally

### Backend

From the repository root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Add your private Sarvam key to `backend/.env`:

```env
SARVAM_API_KEY=your_private_key
SARVAM_MODEL=sarvam-105b
```

Start the API:

```bash
uvicorn main:app --reload --reload-exclude ".venv/*" --port 8000
```

Check http://127.0.0.1:8000/health.

### Frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Vite normally serves the app at http://127.0.0.1:5173.

### Backend tests

From the backend directory, with its virtual environment activated:

```bash
pytest -q
```

## API

`POST /api/analyze`

Example request:

```json
{
  "text": "Your bank account will be blocked today. Share your OTP.",
  "language": "English"
}
```

The backend calls Sarvam's `POST https://api.sarvam.ai/v2/chat/completions` endpoint using the `api-subscription-key` header. The API key is read from the backend environment and must never be placed in frontend code.

## Safety and limitations

- The score is a heuristic warning indicator, not a probability of fraud.
- A low score or absence of detected tactics does not prove that a message is genuine or safe.
- ScamShield is an awareness aid, not a substitute for checking with an organisation through its independently verified official app, website, or phone number.
- Do not submit real people's private messages, OTPs, passwords, banking details, or other confidential information during development.
- The current prototype analyses pasted text only. Audio transcription, screenshot extraction, and spoken warnings are planned next milestones.
- Initial manual checks used fabricated samples; they are not a representative accuracy evaluation.

## Current status

**Day 1 complete:** Text-based scam analysis using Sarvam 105B, with initial English and Telugu functional checks. Audio, screenshot, and voice features remain planned.


## Day 2 implementation — Audio scam detection

- Integrated Sarvam Saaras v4 speech-to-text through the FastAPI backend.
- Added audio recording upload to the React frontend.
- Added transcript display and automatic insertion into the message input.
- Connected the transcript to Sarvam 105B for scam analysis.
- Generated structured safety reports containing heuristic risk scores, detected tactics, evidence and recommended actions.
- Successfully tested the end-to-end flow with a fabricated bank KYC scam-call recording in M4A format.

### Audio API

`POST /api/transcribe`

Accepts an audio file as multipart form data and returns the transcript, detected language metadata and transcription model.

The backend validates the file format and upload size before forwarding it to Sarvam Saaras v4.

The audio transcript can then be analysed using the existing `POST /api/analyze` endpoint.

### Current capabilities

- Pasted message analysis using Sarvam 105B.
- Audio transcription using Sarvam Saaras v4.
- Scam analysis of transcribed call recordings.
- English, Telugu and Hindi explanation options in the text-analysis interface.

Audio transcription and scam analysis were demonstrated end to end using a fabricated English KYC scam-call recording. Broader language and audio-format testing remains ongoing.


## Day 4 – Multilingual Voice Warning Testing

ScamShield uses Sarvam Bulbul to generate spoken safety warnings in English, Telugu and Hindi.

### Test cases

| Test | What to verify | Status |
|---|---|---|
| English voice | Warning plays clearly in English | Pending |
| Telugu voice | Telugu pronunciation and clarity | Pending |
| Hindi voice | Hindi pronunciation and clarity | Pending |
| Audio playback | Play, pause and regenerated audio work | Pending |
| Error handling | Missing API key and backend errors are handled | Pending |
| Text analysis | Existing scam analysis still works | Pending |
| Audio transcription | Existing transcription still works | Pending |
| Screenshot analysis | Screenshot extraction still works | Pending |

### Testing procedure

1. Select a language.
2. Submit a suspicious test message.
3. Wait for the safety report.
4. Click **Listen to safety warning**.
5. Check audio clarity and whether the warning communicates useful safety actions.
6. Repeat in all supported languages.
7. Record actual test results and issues.

**Note:** Tests must be marked as passed only after successful execution.
