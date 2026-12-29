import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Clipboard, Download, Mic, MicOff, ShieldAlert, Upload, WandSparkles } from "lucide-react";
import "./ReportHelper.css";
import { useLanguage } from "./LanguageContext.jsx";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://scamshield-api-rgyx.onrender.com").replace(/\/+$/, "");
const EMPTY_FIELDS = {
  incident_timeline: "Not provided",
  incident_date_time: "Not provided",
  amount_lost: "Not provided",
  payment_method: "Not provided",
  bank_or_app: "Not provided",
  transaction_reference: "Not provided",
  scammer_contact: "Not provided",
};

function redactSensitiveText(value) {
  return String(value || "")
    .replace(/(otp|one[- ]time password|verification code|security code|pin|upi pin|cvv|ओटीपी|पिन|ఓటీపీ|సీవీవీ)(\s*(?:is|was|:|=|है|అంటే)?\s*)\d[\d\s-]{2,17}\b/gi, "$1$2[REDACTED]")
    .replace(/(password|passcode|पासवर्ड|పాస్‌వర్డ్)(\s*(?:is|was|:|=|है|అంటే)\s*)[^\s,;]+/gi, "$1$2[REDACTED]")
    .replace(/(account number|a\/c number|card number|debit card|credit card|aadhaar number|aadhaar|आधार नंबर|आधार संख्या|ఆధార్ నంబర్|ఆధార్ సంఖ్య)(\s*(?:is|was|ending in|:|=|है|అంటే)?\s*)[\dXx*][\d\sXx*-]{3,24}/gi, "$1$2[REDACTED]")
    .trim();
}

const FIELD_LABELS = [
  ["incident_timeline", "What happened, in order"],
  ["incident_date_time", "Date and time"],
  ["amount_lost", "Amount lost"],
  ["payment_method", "Payment method"],
  ["bank_or_app", "Bank or app used"],
  ["transaction_reference", "Transaction reference"],
  ["scammer_contact", "Scammer's number, UPI ID or link"],
];

const EVIDENCE_ITEMS = [
  "Screenshots of chats, profiles, websites or payment requests",
  "Transaction receipts or bank statements showing the disputed transfer",
  "Call logs and available call details",
  "SMS, WhatsApp messages and emails related to the incident",
];

export default function ReportHelper() {
  const { language, t } = useLanguage();
  const [story, setStory] = useState("");

  const [audioFile, setAudioFile] = useState(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [draft, setDraft] = useState("");
  const [hasDraft, setHasDraft] = useState(false);
  const [copied, setCopied] = useState(false);
  const [evidenceChecked, setEvidenceChecked] = useState([]);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try { recorderRef.current.stop(); } catch {}
    }
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  async function toggleRecording() {
    setError("");
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(t("Voice recording is not supported in this browser. Please upload an audio file or type your story."));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const formats = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
      const mimeType = formats.find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      recorder.ondataavailable = event => {
        if (event.data?.size) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => setError(t("Recording failed. Please try again or upload an audio file."));
      recorder.onstop = () => {
        const type = recorder.mimeType || mimeType || "audio/webm";
        const extension = type.includes("mp4") ? "mp4" : "webm";
        const blob = new Blob(chunksRef.current, { type });
        if (blob.size) setAudioFile(new File([blob], `scam-story.${extension}`, { type }));
        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      };
      recorder.start(200);
      setRecording(true);
    } catch {
      setError(t("Microphone access was not granted. Please allow microphone access or upload an audio file."));
    }
  }

  async function transcribeStory() {
    if (!audioFile) {
      setError(t("Record your story or choose an audio file first."));
      return;
    }
    setError("");
    setTranscribing(true);
    try {
      const form = new FormData();
      form.append("file", audioFile);
      const response = await fetch(`${API_BASE}/api/transcribe`, { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || "Could not transcribe the recording.");
      const safeTranscript = redactSensitiveText(data.transcript);
      if (!safeTranscript) throw new Error("No usable speech was found. Please try again or type your story.");
      setStory(previous => previous ? `${previous}\n${safeTranscript}` : safeTranscript);
    } catch (err) {
      setError(err.message || t("Audio transcription failed. Please try again."));
    } finally {
      setTranscribing(false);
    }
  }

  async function generateDraft() {
    const safeStory = redactSensitiveText(story);
    if (!safeStory) {
      setError(t("Please type your story or transcribe a recording before generating the complaint."));
      return;
    }
    setError("");
    setGenerating(true);
    setHasDraft(false);
    try {
      const response = await fetch(`${API_BASE}/api/report-helper`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ story: safeStory, language, evidence_items: evidenceChecked }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || "Could not prepare the complaint. Please try again.");
      const nextFields = {};
      for (const key of Object.keys(EMPTY_FIELDS)) {
        nextFields[key] = redactSensitiveText(data[key] || "Not provided") || "Not provided";
      }
      setFields(nextFields);
      setDraft(redactSensitiveText(data.complaint_draft || ""));
      setHasDraft(true);
    } catch (err) {
      setError(err.message || t("Report generation failed. Please try again."));
    } finally {
      setGenerating(false);
    }
  }

  function updateField(key, value) {
    setFields(previous => ({ ...previous, [key]: redactSensitiveText(value) }));
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(t("Clipboard access was blocked. Select the complaint text and copy it manually."));
    }
  }

  function downloadDraft() {
    const blob = new Blob([draft], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "cybercrime-complaint-draft.txt";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="report-helper" aria-labelledby="report-helper-title">
      <div className="report-helper-heading">
        <span className="report-helper-icon"><ShieldAlert size={22} /></span>
        <div>
          <div className="report-helper-kicker">{t("NEED HELP AFTER A SCAM?")}</div>
          <h2 id="report-helper-title">{t("I got scammed, help me report it")}</h2>
          <p>{t("Tell us what happened. ScamShield will prepare an editable complaint draft from the facts you provide.")}</p>
        </div>
      </div>

      <div className="report-helper-emergency" role="alert">
        <strong><AlertTriangle size={18} /> {t("Act immediately if money was lost")}</strong>
        <p>{t("Call")} <b>1930</b> {t("and contact your bank immediately to report the transaction and request help. Then report the incident at")} <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer">cybercrime.gov.in</a>.</p>
      </div>

      <div className="report-helper-privacy">
        <b>{t("Privacy and safety:")}</b> {t("Your story is sent to Sarvam AI for transcription (if you use voice), translation and drafting. ScamShield does not save it to its database or write it to app logs. Sensitive details are redacted from the transcript before report extraction. Never say or enter an OTP, PIN, password, CVV, Aadhaar number, or full account or card number.")}
      </div>

      <div className="report-helper-input">
        <div className="report-helper-controls">
          <label htmlFor="report-helper-language">{t("Story language")}</label>
          <select id="report-helper-language" value={language} disabled aria-label={t("Story language")}>
            <option>English</option>
            <option>Hindi</option>
            <option>Telugu</option>
          </select>
        </div>
        <label htmlFor="report-helper-story">{t("Describe what happened")}</label>
        <textarea
          id="report-helper-story"
          value={story}
          onChange={event => setStory(redactSensitiveText(event.target.value))}
          rows={5}
          maxLength={8000}
          placeholder={t("For example: Someone called me claiming to be from my bank. They asked me to make a UPI payment, and money was deducted...")}
        />
        <div className="report-helper-voice">
          <button type="button" className={recording ? "report-helper-secondary is-recording" : "report-helper-secondary"} onClick={toggleRecording}>
            {recording ? <><MicOff size={17} /> {t("Stop recording")}</> : <><Mic size={17} /> {t("Record your story")}</>}
          </button>
          <label className="report-helper-file">
            <Upload size={17} /> {t("Choose audio")}
            <input type="file" accept="audio/*,.wav,.mp3,.m4a,.webm,.ogg,.opus" onChange={event => setAudioFile(event.target.files?.[0] || null)} />
          </label>
          <button type="button" className="report-helper-secondary" onClick={transcribeStory} disabled={!audioFile || recording || transcribing}>
            {transcribing ? t("Transcribing...") : t("Transcribe with Saaras")}
          </button>
        </div>
        {audioFile && <p className="report-helper-file-name">Selected recording: {audioFile.name}</p>}
        <button type="button" className="report-helper-primary" onClick={generateDraft} disabled={generating || recording || !story.trim()}>
          {generating ? t("Preparing your complaint...") : <><WandSparkles size={17} /> {t("Generate complaint draft")}</>}
        </button>
        {error && <p className="report-helper-error" role="alert">{error}</p>}
      </div>

      <div className="report-helper-evidence">
        <h3>{t("Evidence checklist")}</h3>
        <p>{t("Keep any evidence you already have. Do not delay contacting your bank or 1930 to collect it.")}</p>
        {EVIDENCE_ITEMS.map(item => (
          <label key={item}>
            <input
              type="checkbox"
              checked={evidenceChecked.includes(item)}
              onChange={event => setEvidenceChecked(previous => event.target.checked ? [...previous, item] : previous.filter(value => value !== item))}
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>

      {hasDraft && (
        <div className="report-helper-output">
          <div className="report-helper-output-heading">
            <div><h3>{t("Review and edit the extracted details")}</h3><p>{t("Anything not stated in your story is marked “Not provided”. Correct anything that needs changing.")}</p></div>
          </div>
          <div className="report-helper-fields">
            {FIELD_LABELS.map(([key, label]) => (
              <label key={key}>
                <span>{t(label)}</span>
                <textarea rows={key === "incident_timeline" ? 3 : 2} value={fields[key] === "Not provided" ? t("Not provided") : fields[key]} onChange={event => updateField(key, event.target.value)} />
              </label>
            ))}
          </div>
          <label className="report-helper-draft-label" htmlFor="report-helper-draft">{t("English complaint draft (editable)")}</label>
          <textarea id="report-helper-draft" className="report-helper-draft" value={draft} onChange={event => setDraft(redactSensitiveText(event.target.value))} rows={13} />
          <div className="report-helper-actions">
            <button type="button" className="report-helper-primary" onClick={copyDraft}><Clipboard size={17} /> {copied ? <><Check size={16} /> {t("Copied")}</> : t("Copy complaint")}</button>
            <button type="button" className="report-helper-secondary" onClick={downloadDraft}><Download size={17} /> {t("Download .txt")}</button>
          </div>
          <p className="report-helper-no-submit">{t("This is only a draft. ScamShield will not submit it to any authority or contact your bank.")}</p>
        </div>
      )}
    </section>
  );
}
