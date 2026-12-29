import { useMemo, useState } from "react";

const TEMPLATES = {
  English: {
    account: "This message looks like an account or identity-verification scam. Do not click its links or share OTPs, PINs, passwords or banking details. Verify only through the official app or website. If you lost money, call India’s cybercrime helpline 1930 immediately.",
    payment: "This message looks like a payment or money-transfer scam. Do not send money, scan payment codes or approve unexpected requests. Verify independently with the person or organisation. If you lost money, call India’s cybercrime helpline 1930 immediately.",
    general: "This message has signs of a possible scam. Do not click links, send money or share OTPs, PINs, passwords or banking details. Verify through an official channel. If you lost money, call India’s cybercrime helpline 1930 immediately."
  },
  Hindi: {
    account: "यह संदेश अकाउंट या पहचान सत्यापन से जुड़ा संभावित स्कैम लगता है। लिंक न खोलें और OTP, PIN, पासवर्ड या बैंकिंग जानकारी साझा न करें। केवल आधिकारिक ऐप या वेबसाइट से जाँचें। पैसे खोए हैं तो तुरंत साइबर हेल्पलाइन 1930 पर कॉल करें।",
    payment: "यह संदेश भुगतान या पैसे ट्रांसफर कराने वाला संभावित स्कैम लगता है। पैसे न भेजें और अनजान पेमेंट अनुरोध स्वीकार न करें। संबंधित संस्था से सीधे पुष्टि करें। पैसे खोए हैं तो तुरंत साइबर हेल्पलाइन 1930 पर कॉल करें।",
    general: "इस संदेश में संभावित स्कैम के संकेत हैं। लिंक न खोलें, पैसे न भेजें और OTP, PIN, पासवर्ड या बैंकिंग जानकारी साझा न करें। आधिकारिक माध्यम से पुष्टि करें। पैसे खोए हैं तो तुरंत साइबर हेल्पलाइन 1930 पर कॉल करें।"
  },
  Telugu: {
    account: "ఈ సందేశం ఖాతా లేదా గుర్తింపు ధృవీకరణకు సంబంధించిన స్కామ్‌లా కనిపిస్తోంది. లింక్‌లు తెరవవద్దు; OTP, PIN, పాస్‌వర్డ్ లేదా బ్యాంకింగ్ వివరాలు పంచుకోవద్దు. అధికారిక యాప్ లేదా వెబ్‌సైట్‌లోనే తనిఖీ చేయండి. డబ్బు పోగొట్టుకుంటే వెంటనే 1930కు కాల్ చేయండి.",
    payment: "ఈ సందేశం చెల్లింపు లేదా డబ్బు బదిలీ స్కామ్‌లా కనిపిస్తోంది. డబ్బు పంపవద్దు; అనుకోని చెల్లింపు అభ్యర్థనలను ఆమోదించవద్దు. సంబంధిత వ్యక్తి లేదా సంస్థను నేరుగా సంప్రదించి నిర్ధారించండి. డబ్బు పోగొట్టుకుంటే వెంటనే 1930కు కాల్ చేయండి.",
    general: "ఈ సందేశంలో స్కామ్ అయ్యే అవకాశం సూచించే లక్షణాలు ఉన్నాయి. లింక్‌లు తెరవవద్దు, డబ్బు పంపవద్దు; OTP, PIN, పాస్‌వర్డ్ లేదా బ్యాంకింగ్ వివరాలు పంచుకోవద్దు. అధికారిక మార్గంలో నిర్ధారించండి. డబ్బు పోగొట్టుకుంటే వెంటనే 1930కు కాల్ చేయండి."
  }
};

function getScamKind(result) {
  const signals = [
    result?.summary,
    ...(result?.detected_tactics || []).map(item => item?.name)
  ].filter(Boolean).join(" ").toLowerCase();
  if (/kyc|account|bank|identity|verification|otp|password|pin|aadhaar|credential/.test(signals)) return "account";
  if (/payment|transfer|upi|money|refund|fee|deposit|invoice/.test(signals)) return "payment";
  return "general";
}

export default function FamilyWarning({ result, reportLanguage = "English" }) {
  const [expanded, setExpanded] = useState(false);
  const [language, setLanguage] = useState(["English", "Hindi", "Telugu"].includes(reportLanguage) ? reportLanguage : "English");
  const [warning, setWarning] = useState("");
  const [error, setError] = useState("");
  const kind = useMemo(() => getScamKind(result), [result]);
  const template = TEMPLATES[language][kind];

  function openPreview() {
    setWarning(template);
    setError("");
    setExpanded(true);
  }

  async function copyWarning() {
    try {
      await navigator.clipboard.writeText(warning);
      setError("");
    } catch {
      setError("Could not copy automatically. Please select and copy the warning text.");
    }
  }

  const whatsappUrl = "https://wa.me/?text=" + encodeURIComponent(warning);

  return (
    <section className="family-warning" aria-label="Warn my family">
      {!expanded ? (
        <button type="button" className="family-warning-trigger" onClick={openPreview}>Warn my family</button>
      ) : (
        <div className="family-warning-panel">
          <div className="family-warning-heading">
            <div><h3>Warn my family</h3><p>Review and edit this warning before sharing.</p></div>
            <button type="button" className="family-warning-close" onClick={() => setExpanded(false)} aria-label="Close warning preview">×</button>
          </div>
          <label className="family-warning-label" htmlFor="family-warning-language">Warning language</label>
          <select id="family-warning-language" value={language} onChange={event => { setLanguage(event.target.value); setWarning(TEMPLATES[event.target.value][kind]); setError(""); }}>
            <option>English</option><option>Hindi</option><option>Telugu</option>
          </select>
          <label className="family-warning-label" htmlFor="family-warning-text">Editable message</label>
          <textarea id="family-warning-text" value={warning} onChange={event => setWarning(event.target.value)} rows={5} maxLength={1000} />
          {error && <p className="family-warning-error" role="alert">{error}</p>}
          <div className="family-warning-actions">
            <a href={warning.trim() ? whatsappUrl : undefined} target="_blank" rel="noopener noreferrer" onClick={event => { if (!warning.trim()) { event.preventDefault(); setError("Please enter a warning before sharing."); } }}>Share on WhatsApp</a>
            <button type="button" onClick={copyWarning} disabled={!warning.trim()}>Copy</button>
          </div>
          <p className="family-warning-note">Nothing is sent until you choose a recipient and confirm in WhatsApp.</p>
        </div>
      )}
    </section>
  );
}
