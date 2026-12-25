import { useState } from "react";
import { ShieldCheck, ScanSearch, AlertTriangle, CheckCircle2, LoaderCircle, Languages, Sparkles } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const example = "Dear customer, your bank KYC has expired. Your account will be blocked today. Click this link immediately and verify your Aadhaar and OTP.";

export default function App() {
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState("English");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze() {
    setError("");
    setResult(null);
    if (message.trim().length < 10) {
      setError("Paste a message with at least 10 characters to analyse.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message.trim(), language }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Analysis failed. Please try again.");
      setResult(data);
    } catch (err) {
      setError(err.message || "Could not reach ScamShield. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  // A low score is not proof that a message is genuine or safe.
  const level = result?.risk_level || "low";
  const riskLabel = level === "high" ? "Several warning signs" : level === "medium" ? "Some warning signs" : "Few warning signs";

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-icon"><ShieldCheck size={22} /></span><span>Scam<span className="brand-accent">Shield</span></span></a>
        <span className="top-pill"><span className="live-dot" /> AI-powered protection</span>
      </header>

      <main className="main">
        <section className="hero">
          <div className="eyebrow"><Sparkles size={14} /> DIGITAL SAFETY, IN YOUR LANGUAGE</div>
          <h1>Pause. Check.<br /><span>Stay protected.</span></h1>
          <p className="hero-copy">Not sure about a message? Let ScamShield explain the warning signs before you take action.</p>
        </section>

        <section className="workspace">
          <div className="input-card">
            <div className="section-heading">
              <div><div className="step-label">01 / MESSAGE CHECK</div><h2>What did you receive?</h2></div>
              <span className="input-icon"><ScanSearch size={21} /></span>
            </div>
            <label htmlFor="message">Paste the suspicious SMS, WhatsApp message or text from a call</label>
            <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Paste the message here. You can remove personal details first..." maxLength={8000} />
            <div className="textarea-footer"><button className="text-button" onClick={() => { setMessage(example); setResult(null); setError(""); }}>Try a sample message</button><span>{message.length}/8000</span></div>
            <div className="controls">
              <label className="language-control"><Languages size={17} /><span>Explain in</span>
                <select value={language} onChange={e => setLanguage(e.target.value)}><option>English</option><option>Telugu</option><option>Hindi</option></select>
              </label>
              <button className="analyze-button" onClick={analyze} disabled={loading || message.trim().length < 10}>
                {loading ? <><LoaderCircle className="spin" size={18} /> Checking...</> : <>Analyse message <ScanSearch size={18} /></>}
              </button>
            </div>
            {error && <div className="error-box"><AlertTriangle size={17} />{error}</div>}
            <p className="privacy-note"><ShieldCheck size={14} /> Day 1 prototype: avoid entering real personal, banking or confidential information.</p>
          </div>

          <div className="result-card">
            {!result && !loading && <div className="empty-state"><div className="empty-icon"><ShieldCheck size={34} /></div><div className="step-label">02 / YOUR SAFETY REPORT</div><h2>Your analysis appears here</h2><p>Paste a message and select Analyse. ScamShield will look for pressure tactics, requests for sensitive information and other warning signs.</p><div className="empty-tags"><span>Risk assessment</span><span>Evidence</span><span>Next steps</span></div></div>}
            {loading && <div className="empty-state"><LoaderCircle className="spin loading-icon" size={38} /><h2>Reviewing the message...</h2><p>ScamShield is checking the wording for common fraud indicators.</p></div>}
            {result && <div className="report">
              <div className="report-top"><div><div className="step-label">02 / YOUR SAFETY REPORT</div><h2>Analysis complete</h2></div><span className={`risk-badge ${level}`}>{riskLabel}</span></div>
              <div className={`score-panel ${level}`}><div><span className="score-label">HEURISTIC WARNING SCORE · NOT A FRAUD PROBABILITY</span><div className="score-number">{result.risk_score}<small>/100</small></div></div><div className="score-symbol"><AlertTriangle size={25} /></div></div>
              <p className="summary">{result.summary}</p>
              <div className="report-section"><h3>Warning signs found</h3>
                {result.detected_tactics?.length ? result.detected_tactics.map((t, i) => <div className="tactic" key={i}><div className="tactic-title"><AlertTriangle size={16} />{t.name}</div><blockquote>“{t.evidence}”</blockquote><p>{t.explanation}</p></div>) : <div className="no-signs"><CheckCircle2 size={17} /> No clear scam tactic was identified in this text. This does not prove the message is genuine.</div>}
              </div>
              <div className="report-section"><h3>What you should do</h3><ul className="actions">{result.recommended_actions?.map((a, i) => <li key={i}><CheckCircle2 size={16} />{a}</li>)}</ul></div>
              <p className="disclaimer">{result.disclaimer}</p>
            </div>}
          </div>
        </section>
        <footer><span>SCAMSHIELD · DAY 1 PROTOTYPE</span><span>Think before you tap.</span></footer>
      </main>
    </div>
  );
}
