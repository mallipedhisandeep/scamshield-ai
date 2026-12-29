import { useState, useRef, useEffect } from "react";
import { useAuth } from "./lib/AuthContext.jsx";
import { useLanguage } from "./LanguageContext.jsx";
import ProfileSettings from "./ProfileSettings.jsx";
import FamilyWarning from "./FamilyWarning.jsx";
import SpotTheScam from "./SpotTheScam.jsx";
import ReportHelper from "./ReportHelper.jsx";
import { supabase } from "./lib/supabase";
import {
  ShieldCheck,
  ScanSearch,
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  Languages,
  Sparkles,
  AudioLines,
  UserRound,
  LogOut,
  History,
  Mic,
  MicOff,
  LayoutDashboard, FileText, AudioWaveform, Image as ImageIcon,
  MessageCircle, ClipboardList, ShieldAlert, Settings, ChevronRight
} from "lucide-react";
const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://scamshield-api-rgyx.onrender.com").replace(/\/+$/, "");

const example = "Dear customer, your bank KYC has expired. Your account will be blocked today. Click this link immediately and verify your Aadhaar and OTP.";

export default function App() {
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [accountOpen, setAccountOpen] = useState(false);
  const [activePage, setActivePage] = useState("home");
  function navigateTo(page) {
    setActivePage(page);
    setAccountOpen(false);
    setError("");
    setResult(null);
    setAudioUrl("");
  }
  const [historyItems, setHistoryItems] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [historyError, setHistoryError] = useState("");
  // Keep each analysis tool's input isolated so content never leaks between workspaces.
  const [textMessage, setTextMessage] = useState("");
  const [audioMessage, setAudioMessage] = useState("");
  const [screenshotMessage, setScreenshotMessage] = useState("");
  const message = activePage === "audio"
    ? audioMessage
    : activePage === "screenshot"
      ? screenshotMessage
      : textMessage;
  function setMessage(value) {
    if (activePage === "audio") setAudioMessage(value);
    else if (activePage === "screenshot") setScreenshotMessage(value);
    else setTextMessage(value);
  }

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [audioFile, setAudioFile] = useState(null);
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [parsingImage, setParsingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [recordingQuestion, setRecordingQuestion] = useState(false);
  const [processingVoiceQuestion, setProcessingVoiceQuestion] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceQuestionReply, setVoiceQuestionReply] = useState(false);
  const [voiceState, setVoiceState] = useState("idle");
  const [voiceMessages, setVoiceMessages] = useState([]);
  const [elderMode, setElderMode] = useState(false);

  const recorderRef = useRef(null);
  const recordingChunksRef = useRef([]);
  const voiceAudioRef = useRef(null);
  const voiceStreamRef = useRef(null);
  const voiceContextRef = useRef(null);
  const voiceAnalyserRef = useRef(null);
  const voiceRafRef = useRef(null);
  const voiceActiveRef = useRef(false);
  const voiceSpeakingRef = useRef(false);
  const voiceHistoryRef = useRef([]);
  const voiceRecorderRef = useRef(null);
  const voiceChunksRef = useRef([]);
  const voiceSegmentStartedRef = useRef(0);
  const voiceLastSpeechRef = useRef(0);
  const voiceSpeechFramesRef = useRef(0);
  const voiceSourceRef = useRef(null);
  const voiceIdleSinceRef = useRef(0);
  const voiceHistoryRecordIdRef = useRef(null);

  useEffect(() => () => {
    voiceActiveRef.current = false;
    if (voiceRafRef.current) cancelAnimationFrame(voiceRafRef.current);
    voiceStreamRef.current?.getTracks().forEach(track => track.stop());
    if (voiceContextRef.current && voiceContextRef.current.state !== "closed") voiceContextRef.current.close().catch(() => {});
  }, []);

  async function loadHistory() {
    const { data, error } = await supabase.from("analysis_history")
      .select("id,input_type,language,input_text,risk_score,risk_level,summary,analysis_result,created_at")
      .order("created_at", { ascending: false }).limit(50);
    if (error) setHistoryError(error.message);
    else setHistoryItems(data || []);
  }

  async function deleteHistoryItem(id) {
    const { error } = await supabase.from("analysis_history").delete().eq("id", id);
    if (error) setHistoryError(error.message);
    else setHistoryItems(items => items.filter(item => item.id !== id));
  }

  async function analyze() {
    setError("");
    setResult(null);
    setAudioUrl("");
    if (message.trim().length < 10) {
      setError(t("Paste a message with at least 10 characters to analyse."));
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message.trim(), language }),
      });
      const responseText = await response.text();
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `The analysis API returned HTML instead of JSON (HTTP ${response.status}). ` +
          "Check VITE_API_BASE_URL and confirm it points to the Render API."
        );
      }
      if (!response.ok) throw new Error(data.detail || "Analysis failed. Please try again.");
      setResult(data);
      const inputType = activePage === "audio" ? "audio" : activePage === "screenshot" ? "image" : "text";
      const { error: saveError } = await supabase.from("analysis_history").insert({
        user_id: user.id, input_type: inputType, language,
        input_text: message.trim(), risk_score: data.risk_score,
        risk_level: data.risk_level, summary: data.summary, analysis_result: data
      });
      if (saveError) setError(t("Analysis completed, but saving to history failed: ") + saveError.message);
    } catch (err) {
      setError(err.message || "Could not reach ScamShield. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }


async function generateVoiceWarning() {
  if (!result) return;
  setError("");
  setSpeaking(true);
  setAudioUrl("");
  setVoiceQuestionReply(false);
  try {
    const levelText = result.risk_level === "high" ? "High risk" : result.risk_level === "medium" ? "Medium risk" : "Low risk";
    const localizedIntro = {
      English: `ScamShield assessment. ${levelText}. `,
      Telugu: result.risk_level === "high"
        ? "స్కామ్‌షీల్డ్ హెచ్చరిక. ప్రమాద స్థాయి ఎక్కువగా ఉంది. "
        : result.risk_level === "medium"
          ? "స్కామ్‌షీల్డ్ హెచ్చరిక. మధ్యస్థ ప్రమాద సూచనలు ఉన్నాయి. "
          : "స్కామ్‌షీల్డ్ సమాచారం. తక్కువ ప్రమాద సూచనలు గుర్తించబడ్డాయి. ",
      Hindi: result.risk_level === "high"
        ? "स्कैमशील्ड चेतावनी। जोखिम का स्तर अधिक है। "
        : result.risk_level === "medium"
          ? "स्कैमशील्ड चेतावनी। मध्यम जोखिम के संकेत हैं। "
          : "स्कैमशील्ड जानकारी। कम जोखिम के संकेत मिले हैं। ",
    };
    const safetyMessage = {
      English: "Do not click suspicious links or share OTPs, passwords, PINs or banking details. Verify directly through the official bank app or website.",
      Telugu: "అనుమానాస్పద లింక్‌లను తెరవవద్దు. OTPలు, పాస్‌వర్డ్‌లు, PINలు లేదా బ్యాంకింగ్ వివరాలను ఎవరికీ చెప్పవద్దు. బ్యాంక్ అధికారిక యాప్ లేదా వెబ్‌సైట్ ద్వారా మాత్రమే నిర్ధారించుకోండి.",
      Hindi: "संदिग्ध लिंक न खोलें। OTP, पासवर्ड, PIN या बैंकिंग जानकारी किसी के साथ साझा न करें। केवल बैंक के आधिकारिक ऐप या वेबसाइट से पुष्टि करें।",
    };
    const actions = (result.recommended_actions || []).slice(0, 3).join(". ");
    const speechText = `${localizedIntro[language]}${safetyMessage[language]} ${actions}`.slice(0, 2450);
    const response = await fetch(`${API_BASE}/api/speak-warning`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: speechText,
        language,
        risk_level: result.risk_level,
        elder_mode: elderMode,
      }),
    });
    if (!response.ok) {
      let detail = "Could not generate the spoken warning.";
      try { const data = await response.json(); detail = data.detail || detail; } catch {}
      throw new Error(detail);
    }
    const blob = await response.blob();
    const nextUrl = URL.createObjectURL(blob);
    setAudioUrl(nextUrl);
  } catch (err) {
    setError(err.message || "Could not generate the spoken warning.");
  } finally {
    setSpeaking(false);
  }
}



async function transcribeAudio() {
  if (!audioFile) {
    setError(t("Please select an audio recording first."));
    return;
  }

  setError("");
  setResult(null);
  setTranscript("");
  setTranscribing(true);

  try {
    const formData = new FormData();
    formData.append("file", audioFile);

    const response = await fetch(`${API_BASE}/api/transcribe`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Audio transcription failed.");
    }

    setTranscript(data.transcript);
    setAudioMessage(data.transcript);

  } catch (err) {
    setError(err.message || "Could not transcribe audio.");
  } finally {
    setTranscribing(false);
  }
}


function stopVoiceResources() {
  voiceActiveRef.current = false;
  if (voiceAudioRef.current) voiceAudioRef.current.pause();
  if (voiceSourceRef.current) {
    try { voiceSourceRef.current.stop(); } catch {}
    voiceSourceRef.current = null;
  }
  if (voiceRafRef.current) cancelAnimationFrame(voiceRafRef.current);
  voiceRafRef.current = null;
  if (voiceRecorderRef.current && voiceRecorderRef.current.state !== "inactive") {
    try { voiceRecorderRef.current.stop(); } catch {}
  }
  voiceStreamRef.current?.getTracks().forEach(track => track.stop());
  voiceStreamRef.current = null;
  voiceAnalyserRef.current = null;
  if (voiceContextRef.current && voiceContextRef.current.state !== "closed") {
    voiceContextRef.current.close().catch(() => {});
  }
  voiceContextRef.current = null;
  setRecordingQuestion(false);
  setProcessingVoiceQuestion(false);
  setVoiceState("idle");
}

function beginVoiceActivityDetection() {
  if (!voiceActiveRef.current || !voiceAnalyserRef.current) return;
  if (voiceRafRef.current) cancelAnimationFrame(voiceRafRef.current);
  voiceIdleSinceRef.current = Date.now();
  const analyser = voiceAnalyserRef.current;
  const samples = new Float32Array(analyser.fftSize);
  const tick = () => {
    if (!voiceActiveRef.current || !voiceAnalyserRef.current) return;
    analyser.getFloatTimeDomainData(samples);
    let energy = 0;
    for (let i = 0; i < samples.length; i++) energy += samples[i] * samples[i];
    const rms = Math.sqrt(energy / samples.length);
    const now = Date.now();
    const recorder = voiceRecorderRef.current;

    if (!recorder || recorder.state === "inactive") {
      if (rms > 0.025) {
        voiceSpeechFramesRef.current += 1;
        voiceIdleSinceRef.current = now;
      } else {
        voiceSpeechFramesRef.current = 0;
      }
      if (voiceSpeechFramesRef.current >= 3) startVoiceUtterance();
      if (voiceIdleSinceRef.current && now - voiceIdleSinceRef.current > 20000) {
        stopVoiceResources();
        setError("I didn't hear anything for 20 seconds, so I ended voice mode. Tap Start and speak when you're ready.");
        return;
      }
    } else if (recorder.state === "recording") {
      if (rms > 0.018) voiceLastSpeechRef.current = now;
      const silentLongEnough = now - voiceLastSpeechRef.current > 1100;
      const utteranceTooLong = now - voiceSegmentStartedRef.current > 24000;
      if (silentLongEnough || utteranceTooLong) {
        try { recorder.stop(); } catch {}
      }
    }
    voiceRafRef.current = requestAnimationFrame(tick);
  };
  voiceRafRef.current = requestAnimationFrame(tick);
}

function startVoiceUtterance() {
  if (!voiceActiveRef.current || !voiceStreamRef.current || voiceRecorderRef.current?.state === "recording") return;
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  const mimeType = candidates.find(type => MediaRecorder.isTypeSupported(type));
  let recorder;
  try {
    recorder = new MediaRecorder(voiceStreamRef.current, mimeType ? { mimeType } : undefined);
  } catch {
    setError(t("This browser cannot record microphone audio. Please try the latest Chrome or Safari."));
    stopVoiceResources();
    return;
  }
  voiceChunksRef.current = [];
  voiceRecorderRef.current = recorder;
  voiceSegmentStartedRef.current = Date.now();
  voiceLastSpeechRef.current = Date.now();
  voiceSpeechFramesRef.current = 0;
  setVoiceState("listening");
  recorder.ondataavailable = event => {
    if (event.data?.size) voiceChunksRef.current.push(event.data);
  };
  recorder.onerror = () => {
    setError(t("Microphone recording failed. Please check microphone permissions."));
    if (voiceActiveRef.current) beginVoiceActivityDetection();
  };
  recorder.onstop = async () => {
    const actualType = recorder.mimeType || mimeType || "audio/webm";
    const extension = actualType.includes("mp4") ? "mp4" : "webm";
    const blob = new Blob(voiceChunksRef.current, { type: actualType });
    voiceRecorderRef.current = null;
    if (blob.size < 1200 || !voiceActiveRef.current) {
      if (voiceActiveRef.current) beginVoiceActivityDetection();
      return;
    }
    await processVoiceTurn(blob, extension);
  };
  recorder.start(200);
}

async function processVoiceTurn(blob, extension) {
  if (!voiceActiveRef.current) return;
  if (voiceRafRef.current) cancelAnimationFrame(voiceRafRef.current);
  voiceRafRef.current = null;
  setProcessingVoiceQuestion(true);
  setVoiceState("thinking");
  try {
    const formData = new FormData();
    formData.append("file", blob, `voice-turn.${extension}`);
    const transcriptionResponse = await fetch(`${API_BASE}/api/transcribe`, { method: "POST", body: formData });
    const transcriptionData = await transcriptionResponse.json().catch(() => ({}));
    if (!transcriptionResponse.ok) throw new Error(transcriptionData.detail || "I couldn't hear that clearly. Please try again.");
    const spokenText = (transcriptionData.transcript || "").trim();
    if (spokenText.length < 2) {
      setVoiceState("listening");
      setProcessingVoiceQuestion(false);
      if (voiceActiveRef.current) beginVoiceActivityDetection();
      return;
    }

    const detectedCode = (transcriptionData.language_code || "").toLowerCase();
    const detectedLanguage = detectedCode.startsWith("te") ? "Telugu" : detectedCode.startsWith("hi") ? "Hindi" : detectedCode.startsWith("en") ? "English" : language;
    setLanguage(detectedLanguage);
    const nextHistory = voiceHistoryRef.current.slice(-10);
    const userEntry = { role: "user", content: spokenText };
    setVoiceMessages(items => [...items, userEntry]);
    const chatResponse = await fetch(`${API_BASE}/api/voice-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: spokenText, history: nextHistory, language: detectedLanguage }),
    });
    const chatData = await chatResponse.json().catch(() => ({}));
    if (!chatResponse.ok) throw new Error(chatData.detail || "The voice assistant couldn't respond. Please try again.");
    const reply = (chatData.reply || "").trim();
    if (!reply) throw new Error("The voice assistant returned an empty reply.");
    const assistantEntry = { role: "assistant", content: reply };
    voiceHistoryRef.current = [...nextHistory, userEntry, assistantEntry].slice(-12);
    const completeConversation = voiceHistoryRef.current;
    setVoiceMessages(items => [...items, assistantEntry]);

    // Persist after every completed reply so the conversation survives refreshes.
    const conversationRecord = {
      user_id: user.id,
      input_type: "audio",
      language: detectedLanguage,
      input_text: completeConversation.map(item => `${item.role === "user" ? "You" : "ScamShield"}: ${item.content}`).join("\\n\\n"),
      risk_score: 0,
      risk_level: "low",
      summary: "Voice conversation",
      analysis_result: { type: "voice_conversation", messages: completeConversation }
    };
    let saveResult;
    if (voiceHistoryRecordIdRef.current) {
      saveResult = await supabase.from("analysis_history")
        .update(conversationRecord).eq("id", voiceHistoryRecordIdRef.current).eq("user_id", user.id);
    } else {
      saveResult = await supabase.from("analysis_history")
        .insert(conversationRecord).select("id").single();
      if (!saveResult.error) voiceHistoryRecordIdRef.current = saveResult.data.id;
    }
    if (saveResult.error) {
      setError(t("Conversation is active, but saving it to history failed: ") + saveResult.error.message);
    }

    const speechResponse = await fetch(`${API_BASE}/api/speak-warning`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: reply,
        language: detectedLanguage,
        elder_mode: elderMode,
      }),
    });
    if (!speechResponse.ok) {
      const speechError = await speechResponse.json().catch(() => ({}));
      throw new Error(speechError.detail || "I couldn't play the spoken reply.");
    }
    const audioBlob = await speechResponse.blob();
    const nextUrl = URL.createObjectURL(audioBlob);
    setAudioUrl(nextUrl);
    setVoiceQuestionReply(true);
    setVoiceState("speaking");
    setProcessingVoiceQuestion(false);
    // The audio element is unlocked by the Start button on most mobile browsers.
    requestAnimationFrame(async () => {
      const player = voiceAudioRef.current;
      if (!player || !voiceActiveRef.current) return;
      player.src = nextUrl;
      player.load();
      try {
        await player.play();
      } catch {
        // Mobile Safari/Chrome can reject HTMLAudioElement autoplay after network awaits.
        // The AudioContext was resumed directly from the user's Start tap, so use it
        // for the automatic response while retaining this single player for replay.
        try {
          const context = voiceContextRef.current;
          if (!context || context.state === "closed") throw new Error("Audio context unavailable");
          if (context.state === "suspended") await context.resume();
          const bytes = await audioBlob.arrayBuffer();
          const decoded = await context.decodeAudioData(bytes.slice(0));
          const source = context.createBufferSource();
          source.buffer = decoded;
          source.connect(context.destination);
          voiceSourceRef.current = source;
          source.onended = () => {
            voiceSourceRef.current = null;
            if (voiceActiveRef.current) {
              setVoiceState("listening");
              beginVoiceActivityDetection();
            }
          };
          source.start(0);
          setVoiceState("speaking");
        } catch {
          setVoiceState("tap-to-play");
          setError(t("Tap Play on the audio player to hear the reply. ScamShield will listen again after playback."));
        }
      }
    });
  } catch (err) {
    setError(err.message || "Voice conversation failed.");
    setVoiceState("listening");
    setProcessingVoiceQuestion(false);
    if (voiceActiveRef.current) setTimeout(() => beginVoiceActivityDetection(), 700);
  }
}

async function toggleVoiceQuestion() {
  if (voiceActiveRef.current) {
    stopVoiceResources();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    setError(t("Voice mode is not supported in this browser. Use HTTPS with the latest Chrome or Safari."));
    return;
  }
  setError("");
  setVoiceMessages([]);
  voiceHistoryRef.current = [];
  voiceHistoryRecordIdRef.current = null;
  setVoiceTranscript("");
  setResult(null);
  setAudioUrl("");
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("Audio processing is not supported in this browser.");
    const context = new AudioContextClass();
    await context.resume();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    voiceStreamRef.current = stream;
    voiceContextRef.current = context;
    voiceAnalyserRef.current = analyser;
    voiceActiveRef.current = true;
    voiceIdleSinceRef.current = Date.now();
    setRecordingQuestion(true);
    setVoiceState("listening");
    setProcessingVoiceQuestion(false);
    beginVoiceActivityDetection();
  } catch (err) {
    stopVoiceResources();
    setError(err.name === "NotAllowedError"
      ? "Microphone access was denied. Allow microphone access in your browser settings and try again."
      : err.message || "Could not start the microphone. Please try again.");
  }
}

async function readScreenshot() {
  if (!imageFile) {
    setError(t("Please select a screenshot first."));
    return;
  }
  setError("");
  setResult(null);
  setParsingImage(true);
  try {
    const formData = new FormData();
    formData.append("file", imageFile);
    const languageCode = language === "Telugu" ? "te-IN" : language === "Hindi" ? "hi-IN" : "en-IN";
    formData.append("language", languageCode);
    const response = await fetch(`${API_BASE}/api/parse-image`, {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Could not read the screenshot.");
    setScreenshotMessage(data.extracted_text);
  } catch (err) {
    setError(err.message || "Could not read screenshot.");
  } finally {
    setParsingImage(false);
  }
}



async function downloadPDFReport() {
  if (!result) return;
  setError("");
  setDownloadingPdf(true);
  try {
    const inputType = activePage === "audio" ? "audio" : activePage === "screenshot" ? "image" : "text";
    let imageData = null;
    if (inputType === "image" && imageFile) {
      imageData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read the selected screenshot."));
        reader.readAsDataURL(imageFile);
      });
    }
    const response = await fetch(`${API_BASE}/api/report/pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input_type: inputType,
        input_text: message.trim(),
        language,
        report: result,
        image_data: imageData,
        image_name: imageFile?.name || null,
      }),
    });
    if (!response.ok) {
      let detail = "Could not generate the PDF report.";
      try { const data = await response.json(); detail = data.detail || detail; } catch {}
      throw new Error(detail);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `scamshield-report-${new Date().toISOString().slice(0, 10)}.pdf`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    setError(err.message || "Could not download the PDF report.");
  } finally {
    setDownloadingPdf(false);
  }
}

  const level = result?.risk_level || "low";

  return (
    <div className="app-shell dashboard-shell">
      <aside className="app-sidebar">
        <a className="brand sidebar-brand" href="#" onClick={event => { event.preventDefault(); navigateTo("home"); }}><span className="brand-icon"><ShieldCheck size={22}/></span><span>Scam<span className="brand-accent">Shield</span></span></a>
        <div className="sidebar-label">{t("WORKSPACE")}</div>
        {[["home","Overview",LayoutDashboard],["text","Text Detection",FileText],["audio","Audio Analysis",AudioWaveform],["screenshot","Screenshot Analysis",ImageIcon],["ask","Ask It Out",MessageCircle],["report","I Got Scammed",ShieldAlert],["practice","Spot the Scam",ClipboardList],["history","Analysis History",History],["profile","Profile Settings",Settings]].map(([key,label,Icon]) => <button key={key} className={"sidebar-link " + (activePage === key ? "active" : "")} onClick={() => { if(key==="history"){navigateTo("history");loadHistory();} else if(key==="profile"){navigateTo("profile");} else navigateTo(key); }}><Icon size={18}/><span>{t(label)}</span>{activePage===key && <ChevronRight size={15}/>}</button>)}
        <div className="sidebar-language">
          <label htmlFor="global-language"><Languages size={16}/><span>{t("Website language")}</span></label>
          <select id="global-language" value={language} onChange={event => setLanguage(event.target.value)}>
            <option value="English">English</option><option value="Telugu">తెలుగు</option><option value="Hindi">हिन्दी</option>
          </select>
        </div>
        <div className="sidebar-bottom"><span className="sidebar-status-dot"/>{t("Protection workspace")}</div>
      </aside>
      <div className="dashboard-main">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-icon"><ShieldCheck size={22} /></span><span>Scam<span className="brand-accent">Shield</span></span></a>
        <div className="account-area">
          <span className="top-pill"><span className="live-dot" /> {t("AI-powered protection")}</span>
          <button className="account-button" onClick={() => setAccountOpen(!accountOpen)}><UserRound size={17} /><span>{user.user_metadata?.full_name || user.email?.split("@")[0] || "Account"}</span></button>
          {accountOpen && <div className="account-menu">
            <div className="account-email">{user.email}</div>
            <button onClick={async () => { navigateTo("history"); setAccountOpen(false); await loadHistory(); }}><History size={16} /> {t("Analysis history")}</button>
            <button onClick={() => { navigateTo("profile"); setAccountOpen(false); }}><UserRound size={16} /> {t("Profile settings")}</button>
            <button onClick={() => supabase.auth.signOut()}><LogOut size={16} /> {t("Sign out")}</button>
          </div>}
        </div>
      </header>


      <main className="main" data-page={activePage}>
        {activePage === "history" && <section className="standalone-page history-page">
          <div className="standalone-page-heading"><div><div className="step-label">{t("YOUR ACCOUNT")}</div><h1>{t("Analysis History")}</h1><p>{t("Review and manage your previous scam checks and voice conversations.")}</p></div><button className="history-refresh" onClick={loadHistory}><History size={16}/> Refresh</button></div>
          {historyError && <p className="auth-message error">{historyError}</p>}
          {historyItems.length === 0 ? <div className="history-empty standalone-empty"><History size={32}/><h3>{t("No saved reports yet")}</h3><p>{t("Your completed scam checks will appear here.")}</p></div> : <div className="history-page-list">
            {historyItems.map(item => <article className="history-item" key={item.id}>
              <div className="history-item-top">{item.analysis_result?.type === "voice_conversation" ? <span className="risk-badge">{t("Voice conversation")}</span> : <span className={"risk-badge " + item.risk_level}>{t(item.risk_level)} {t("risk")} · {item.risk_score}/100</span>}<span>{new Date(item.created_at).toLocaleString()}</span></div>
              {item.analysis_result?.type === "voice_conversation" ? <div className="history-conversation">{Array.isArray(item.analysis_result.messages) && item.analysis_result.messages.length > 0 ? item.analysis_result.messages.map((entry, index) => <p key={index}><strong>{entry.role === "user" ? t("You") : "ScamShield"}:</strong> {entry.content}</p>) : item.input_text ? item.input_text.split(/\\n\\n/).filter(Boolean).map((line, index) => <p key={index}>{line}</p>) : <p className="history-transcript-empty">{t("No transcript was saved for this older voice session.")}</p>}</div> : <p>{item.summary || item.input_text || t("Scam analysis")}</p>}
              <div className="history-item-bottom"><span>{item.analysis_result?.type === "voice_conversation" ? t("Voice chat") : `${item.input_type} · ${item.language}`}</span><button onClick={() => deleteHistoryItem(item.id)}>{t("Delete")}</button></div>
            </article>)}
          </div>}
        </section>}
        {activePage === "profile" && <section className="standalone-page profile-page"><ProfileSettings user={user} inline /></section>}
        {activePage === "home" && <section className="dashboard-home">
          <div className="dashboard-welcome"><div><div className="eyebrow"><Sparkles size={14}/> YOUR DIGITAL SAFETY WORKSPACE</div><h1>{t("Good to see you.")}<br/><span>{t("Stay one step safer.")}</span></h1><p className="hero-copy">{t("Choose a tool to get started. Each feature has its own dedicated workspace.")}</p></div><div className="dashboard-shield"><ShieldCheck size={58}/><span>Pause. Check. Stay protected.</span></div></div>
          <div className="dashboard-section-title"><div><div className="step-label">{t("YOUR TOOLS")}</div><h2>{t("What would you like to do?")}</h2></div><span>{t("6 tools available")}</span></div>
          <div className="feature-grid">
            {[["text","Text Detection","Check suspicious SMS, WhatsApp messages and copied text.","Paste text and get a clear risk assessment.",FileText,"jade"],["audio","Audio Analysis","Transcribe suspicious calls and analyse the conversation.","Upload or record audio, review the transcript and analyse.",AudioWaveform,"blue"],["screenshot","Screenshot Analysis","Extract text from message screenshots and check it.","Upload an image, review extracted text and analyse.",ImageIcon,"violet"],["ask","Ask It Out","Talk naturally with ScamShield and ask safety questions.","Voice conversation in English, Hindi or Telugu.",MessageCircle,"jade"],["report","I Got Scammed","Prepare a structured cybercrime complaint draft.","Organise incident details and evidence.",ShieldAlert,"rose"],["practice","Spot the Scam","Practise identifying scam calls with examples.","Learn warning signs through short scenarios.",ClipboardList,"amber"]].map(([key,title,desc,sub,Icon,tint])=><button key={key} className="feature-card" onClick={()=>navigateTo(key)}><span className={"feature-icon "+tint}><Icon size={22}/></span><span className="feature-card-title">{t(title)}</span><span className="feature-card-desc">{t(desc)}</span><span className="feature-card-foot">{t(sub)}<ChevronRight size={16}/></span></button>)}
          </div>
          <div className="dashboard-bottom-grid"><button className="dashboard-utility-card" onClick={()=>{navigateTo("history");loadHistory();}}><History size={20}/><span><strong>Analysis History</strong><small>{t("Review your previous checks")}</small></span><ChevronRight size={17}/></button><button className="dashboard-utility-card" onClick={()=>{navigateTo("profile");}}><Settings size={20}/><span><strong>Profile Settings</strong><small>{t("Manage your account")}</small></span><ChevronRight size={17}/></button></div>
        </section>}
        <section className="hero">
          <div className="eyebrow"><Sparkles size={14} /> {t("DIGITAL SAFETY, IN YOUR LANGUAGE")}</div>
          <h1>{activePage === "text" ? <>{t("Text Detection.")}</> : activePage === "audio" ? <>{t("Audio Analysis.")}</> : activePage === "screenshot" ? <>{t("Screenshot Analysis.")}</> : activePage === "ask" ? <>{t("Ask It Out.")}</> : activePage === "report" ? <>{t("I Got Scammed")}<br/><span>{t("Let's report it.")}</span></> : activePage === "practice" ? <>{t("Spot the Scam")}</> : <>{t("Pause. Check.")}<br/><span>{t("Stay protected.")}</span></>}</h1>
          <p className="hero-copy">{t("Not sure about a message? Let ScamShield explain the warning signs before you take action.")}</p>
        </section>
        <ReportHelper />

        <section className="doubt-section">
          <div className="doubt-section-heading">
            <div className="doubt-icon"><Mic size={21} /></div>
            <div>
              <div className="step-label">{t("QUICK HELP · ASK & UNDERSTAND")}</div>
              <h2>{t("Got a question? Ask ScamShield.")}</h2>
              <p>{t("Ask anything about suspicious messages, scam warning signs or how to stay safe. Talk naturally in English, Hindi or Telugu.")}</p>
            </div>
          </div>
                    <div className="voice-question-card">
            <label className="elder-mode-toggle">
              <input
                type="checkbox"
                checked={elderMode}
                onChange={event => setElderMode(event.target.checked)}
              />
              <span><strong>{t("Elder mode")}</strong><small>{t("Slower speech and one simple spoken instruction")}</small></span>
            </label>
            <div className="audio-heading">
              <span><Mic size={18} /></span>
              <div>
                <strong>{t("Talk to ScamShield")}</strong>
                <p>{t("Speak naturally in English, Hindi or Telugu. I'll listen, reply aloud and keep listening until you end the conversation.")}</p>
              </div>
            </div>
            <button className={recordingQuestion ? "voice-question-button recording" : "voice-question-button"} onClick={toggleVoiceQuestion}>
              {recordingQuestion ? <><MicOff size={18} /> {t("End conversation")}</> : <><Mic size={18} /> {t("Start voice conversation")}</>}
            </button>
            {recordingQuestion && <p className="voice-recording-status"><span /> {voiceState === "thinking" ? "Thinking..." : voiceState === "speaking" ? "Speaking..." : voiceState === "tap-to-play" ? "Tap Play to hear my reply." : "Listening… speak whenever you're ready."}</p>}
            {voiceMessages.length > 0 && <div className="voice-chat-transcript" aria-live="polite">
              {voiceMessages.map((item, index) => <div className={item.role === "user" ? "voice-chat-message user" : "voice-chat-message assistant"} key={index}>
                <strong>{item.role === "user" ? "You" : "ScamShield"}</strong><p>{item.content}</p>
              </div>)}
            </div>}
          </div>
          {audioUrl && voiceQuestionReply && <div className="shared-audio-player" aria-label="ScamShield spoken audio">
            <audio
              ref={voiceAudioRef}
              className="voice-player"
              controls
              autoPlay
              preload="auto"
              src={audioUrl}
              onPlay={() => setVoiceState("speaking")}
              onEnded={() => {
                if (voiceActiveRef.current) {
                  setVoiceState("listening");
                  setProcessingVoiceQuestion(false);
                  beginVoiceActivityDetection();
                }
              }}
            >{t("Your browser does not support audio playback.")}</audio>
          </div>}
          <SpotTheScam elderMode={elderMode} />
        </section>

        <section className="workspace">
          <div className="input-card">
            <div className="section-heading">
              <div><div className="step-label">{t("01 / MESSAGE CHECK")}</div><h2>{t("What did you receive?")}</h2></div>
              <span className="input-icon"><ScanSearch size={21} /></span>
            </div>
            <label htmlFor="message">{t("Paste the suspicious SMS, WhatsApp message or text from a call")}</label>
            <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} placeholder={t("Paste the message here. You can remove personal details first...")} maxLength={8000} />


<div className="image-upload">
  <div className="audio-heading">
    <span><ScanSearch size={17} /></span>
    <div>
      <strong>{t("Check a message screenshot")}</strong>
      <p>{t("Upload an SMS or WhatsApp screenshot. Sarvam Document AI will extract the text.")}</p>
    </div>
  </div>
  <input
    type="file"
    accept="image/png,image/jpeg,image/tiff,.png,.jpg,.jpeg,.tif,.tiff"
    onChange={(e) => {
      const selected = e.target.files?.[0] || null;
      setImageFile(selected);
      setError("");
      setResult(null);
      setImagePreview(selected ? URL.createObjectURL(selected) : "");
    }}
  />
  {imagePreview && <img className="screenshot-preview" src={imagePreview} alt="Selected message screenshot preview" />}
  <button className="transcribe-button" onClick={readScreenshot} disabled={!imageFile || parsingImage}>
    {parsingImage ? <><LoaderCircle className="spin" size={17} /> {t("Reading screenshot...")}</> : <> <ScanSearch size={17} /> {t("Extract text with Sarvam")}</>}
  </button>
  <p className="image-hint">{t("Extracted text will appear in the message box. Review it, then click Analyse message.")}</p>
</div>

<div className="audio-upload">
  <div className="audio-heading">
    <span> <ScanSearch size={17} /> </span>
    <div>
      <strong>{t("Analyse a suspicious call")}</strong>
      <p>{t("Upload a recording and let Saaras convert speech into text.")}</p>
    </div>
  </div>

  <input
    type="file"
    accept=".wav,.mp3,.aac,.flac,.ogg,.opus,.m4a,.mp4,.aiff,.amr,.wma,.webm,audio/*"
    onChange={(e) => {
      setAudioFile(e.target.files?.[0] || null);
      setTranscript("");
      setError("");
      setResult(null);
    }}
  />

  {audioFile && (
    <p className="selected-audio">
      Selected: {audioFile.name}
    </p>
  )}

  <button
    className="transcribe-button"
    onClick={transcribeAudio}
    disabled={!audioFile || transcribing}
  >
    {transcribing ? (
      <>
        <LoaderCircle className="spin" size={17} />
        Transcribing audio...
      </>
    ) : (
      <>
        <AudioLines size={17} />
        Transcribe with Saaras
      </>
    )}
  </button>

  {transcript && (
    <div className="transcript-box">
      <strong>{t("Transcription complete")}</strong>
      <p>{transcript}</p>
      <span>{t("Transcript added to the message box. Click Analyse message below.")}</span>
    </div>
  )}
</div>

            <div className="textarea-footer"><button className="text-button" onClick={() => { setMessage(example); setResult(null); setError(""); }}>{t("Try a sample message")}</button><span>{message.length}/8000</span></div>
            <div className="controls">
              <div className="language-control"><Languages size={17} /><span>{t("Analysis language")}</span><strong>{t(language)}</strong></div>
              <button className="analyze-button" onClick={analyze} disabled={loading || message.trim().length < 10}>
                {loading ? <><LoaderCircle className="spin" size={18} /> {t("Checking...")}</> : <>{t("Analyse message")} <ScanSearch size={18} /></>}
              </button>
            </div>
            {error && <div className="error-box"><AlertTriangle size={17} />{error}</div>}
            <p className="privacy-note"><ShieldCheck size={14} /> {t("For your privacy, remove personal details before uploading messages, screenshots or recordings.")}</p>
          </div>

          <div className="result-card">
            {!result && !loading && <div className="empty-state"><div className="empty-icon"><ShieldCheck size={34} /></div><div className="step-label">{t("02 / YOUR SAFETY REPORT")}</div><h2>{t("Your analysis appears here")}</h2><p>{t("Paste a message and select Analyse. ScamShield will look for pressure tactics, requests for sensitive information and other warning signs.")}</p><div className="empty-tags"><span>{t("Risk assessment")}</span><span>{t("Evidence")}</span><span>{t("Next steps")}</span></div></div>}
            {loading && <div className="empty-state"><LoaderCircle className="spin loading-icon" size={38} /><h2>{t("Reviewing the message...")}</h2><p>{t("ScamShield is checking the wording for common fraud indicators.")}</p></div>}
            {result && <div className="report">
              <div className="report-top"><div><div className="step-label">{t("02 / YOUR SAFETY REPORT")}</div><h2>{t("Analysis complete")}</h2></div><span className={`risk-badge ${level}`}>{t(level)} {t("risk")}</span></div>
              <button className="pdf-download-button" onClick={downloadPDFReport} disabled={downloadingPdf}>{downloadingPdf ? <><LoaderCircle className="spin" size={17} /> Preparing PDF...</> : <>{t("Download report as PDF")} <span aria-hidden="true">↓</span></>}</button>
              <div className={`score-panel ${level}`}><div><span className="score-label">{t("HEURISTIC RISK SCORE")}</span><div className="score-number">{result.risk_score}<small>/100</small></div></div><div className="score-symbol"><AlertTriangle size={25} /></div></div>
              <p className="summary">{result.summary}</p>
              {(level === "medium" || level === "high") && <FamilyWarning result={result} inputText={message} />}
              <div className="voice-warning">
                <button className="transcribe-button" onClick={generateVoiceWarning} disabled={speaking}>
                  {speaking ? <><LoaderCircle className="spin" size={17} /> {t("Creating voice warning...")}</> : <><AudioLines size={17} /> {t("Listen to safety warning")}</>}
                </button>
            {audioUrl && !voiceQuestionReply && <div className="shared-audio-player" aria-label="ScamShield spoken audio">
              <audio
                ref={voiceAudioRef}
                className="voice-player"
                controls
                autoPlay={false}
                preload="auto"
                src={audioUrl}
              >{t("Your browser does not support audio playback.")}</audio>
            </div>}
                <p className="image-hint">{t("Safety warning and spoken doubt replies use this one shared audio player.")}</p>
              </div>
              <div className="report-section"><h3>{t("Warning signs found")}</h3>
                {result.detected_tactics?.length ? result.detected_tactics.map((t, i) => <div className="tactic" key={i}><div className="tactic-title"><AlertTriangle size={16} />{t.name}</div><blockquote>“{t.evidence}”</blockquote><p>{t.explanation}</p></div>) : <div className="no-signs"><CheckCircle2 size={17} /> {t("No clear scam tactic was identified in this text. Stay cautious.")}</div>}
              </div>
              <div className="report-section"><h3>{t("What you should do")}</h3><ul className="actions">{result.recommended_actions?.map((a, i) => <li key={i}><CheckCircle2 size={16} />{a}</li>)}</ul></div>
              <p className="disclaimer">{result.disclaimer}</p>
            </div>}
          </div>
        </section>

        <footer><span>SCAMSHIELD · DIGITAL SAFETY</span><span>{t("Pause before you pay.")}</span></footer>
      </main>
      </div>
    </div>
  );
}
