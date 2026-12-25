# ScamShield

A multilingual scam-awareness assistant that analyses suspicious text and explains possible warning signs with practical safety steps.

## Day 1 prototype

- React + Vite frontend
- FastAPI backend
- Sarvam 105B Chat Completions V2 integration
- Explainable heuristic risk score, evidence quotes and recommended actions
- English, Telugu and Hindi explanation-language selection

## Project structure


scamshield-ai/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── .gitignore
└── README.md


## Run locally

### 1. Backend


cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env


Edit `backend/.env` and add your private Sarvam key:


SARVAM_API_KEY=your_private_key
SARVAM_MODEL=sarvam-105b


Start the API:


uvicorn main:app --reload --port 8000


Check `http://127.0.0.1:8000/health`.

### 2. Frontend

Open a second terminal:


cd frontend
npm install
cp .env.example .env
npm run dev


Open the local URL printed by Vite (normally `http://localhost:5173`).

## API

`POST /api/analyze`

Request:

json
{
  "text": "Your bank account will be blocked today. Share your OTP.",
  "language": "English"
}


The backend calls Sarvam's `POST https://api.sarvam.ai/v2/chat/completions` endpoint using the `api-subscription-key` header. The API key stays on the backend.

## Safety and limitations

- The score is a heuristic risk indicator, not a probability of fraud.
- ScamShield cannot prove that a message is genuine or fraudulent.
- Do not submit real people's private messages, OTPs, passwords or banking details during development.
- This prototype analyses pasted text only. Audio, screenshot OCR and speech output are planned for later milestones.

## Current status

Day 1 complete: Text-based scam analysis with Sarvam 105B, including English and Telugu functional tests.
