import { useLanguage } from "./LanguageContext.jsx";\nimport { useMemo, useState } from "react";

const SAFETY = {
  English: {
    account: "Do not open its links or share OTPs, PINs, passwords or banking details. Verify only through the official app or website. If money was lost, call India’s cybercrime helpline 1930.",
    payment: "Do not transfer money, scan payment codes or approve unexpected requests. Verify independently. If money was lost, call India’s cybercrime helpline 1930.",
    general: "Do not click links, send money or share OTPs, PINs, passwords or banking details. Verify through an official channel. If money was lost, call India’s cybercrime helpline 1930."
  },
  Hindi: {
    account: "इसके लिंक न खोलें और OTP, PIN, पासवर्ड या बैंकिंग जानकारी साझा न करें। केवल आधिकारिक ऐप या वेबसाइट से पुष्टि करें। पैसे खोए हैं तो साइबर हेल्पलाइन 1930 पर कॉल करें।",
    payment: "पैसे ट्रांसफर न करें और अनजान भुगतान अनुरोध स्वीकार न करें। स्वतंत्र रूप से पुष्टि करें। पैसे खोए हैं तो साइबर हेल्पलाइन 1930 पर कॉल करें।",
    general: "लिंक न खोलें, पैसे न भेजें और OTP, PIN, पासवर्ड या बैंकिंग जानकारी साझा न करें। आधिकारिक माध्यम से पुष्टि करें। पैसे खोए हैं तो साइबर हेल्पलाइन 1930 पर कॉल करें।"
  },
  Telugu: {
    account: "దీనిలోని లింక్‌లు తెరవవద్దు; OTP, PIN, పాస్‌వర్డ్ లేదా బ్యాంకింగ్ వివరాలు పంచుకోవద్దు. అధికారిక యాప్ లేదా వెబ్‌సైట్‌లో నిర్ధారించండి. డబ్బు పోతే 1930కు కాల్ చేయండి.",
    payment: "డబ్బు పంపవద్దు; అనుకోని చెల్లింపు అభ్యర్థనలను ఆమోదించవద్దు. స్వతంత్రంగా నిర్ధారించండి. డబ్బు పోతే 1930కు కాల్ చేయండి.",
    general: "లింక్‌లు తెరవవద్దు, డబ్బు పంపవద్దు; OTP, PIN, పాస్‌వర్డ్ లేదా బ్యాంకింగ్ వివరాలు పంచుకోవద్దు. అధికారిక మార్గంలో నిర్ధారించండి. డబ్బు పోతే 1930కు కాల్ చేయండి."
  }
};

function describeMessage(input = "", result = {}) {
  const text = String(input).toLowerCase();
  const signals = [result?.summary, ...(result?.detected_tactics || []).map(item => item?.name)].filter(Boolean).join(" ").toLowerCase();
  if (/\bkyc\b|know your customer/.test(text)) {
    if (/block|suspend|deactivat|clos|restrict|freeze/.test(text)) return {
      kind: "account",
      English: "The message claims your bank account will be blocked or restricted unless you complete KYC.",
      Hindi: "संदेश में दावा है कि KYC पूरी न करने पर आपका बैंक खाता ब्लॉक या प्रतिबंधित हो जाएगा।",
      Telugu: "KYC పూర్తి చేయకపోతే మీ బ్యాంక్ ఖాతా బ్లాక్ అవుతుందని ఈ సందేశం చెబుతోంది।"
    };
    return { kind: "account", English: "The message asks you to complete bank KYC or update account details.", Hindi: "संदेश आपसे बैंक KYC पूरी करने या खाते की जानकारी अपडेट करने को कहता है।", Telugu: "బ్యాంక్ KYC పూర్తి చేయాలని లేదా ఖాతా వివరాలు అప్‌డేట్ చేయాలని ఈ సందేశం కోరుతోంది।" };
  }
  if (/account.{0,35}(block|suspend|deactivat|clos|freeze)|(block|suspend|deactivat|clos|freeze).{0,35}account/.test(text)) return {
    kind: "account", English: "The message threatens to block, suspend or close your account unless you take action.",
    Hindi: "संदेश कार्रवाई न करने पर आपका खाता ब्लॉक, सस्पेंड या बंद करने की धमकी देता है।",
    Telugu: "చర్య తీసుకోకపోతే మీ ఖాతాను బ్లాక్ లేదా నిలిపివేస్తామని ఈ సందేశం బెదిరిస్తోంది।"
  };
  if (/upi|payment|transfer|send money|pay now|refund|deposit/.test(text)) return {
    kind: "payment", English: "The message asks you to make a payment, transfer money or act on a refund.",
    Hindi: "संदेश आपसे भुगतान, पैसे ट्रांसफर या रिफंड से जुड़ी कार्रवाई करने को कहता है।",
    Telugu: "చెల్లింపు చేయాలని, డబ్బు బదిలీ చేయాలని లేదా రీఫండ్ కోసం చర్య తీసుకోవాలని ఈ సందేశం కోరుతోంది।"
  };
  if (/prize|lottery|winner|won\b|reward|gift/.test(text)) return {
    kind: "general", English: "The message claims you have won a prize or reward and prompts you to claim it.",
    Hindi: "संदेश में इनाम या पुरस्कार जीतने का दावा करके उसे प्राप्त करने को कहा गया है।",
    Telugu: "బహుమతి గెలుచుకున్నారని చెబుతూ దాన్ని క్లెయిమ్ చేయమని ఈ సందేశం కోరుతోంది।"
  };
  if (/delivery|parcel|package|customs|courier/.test(text)) return {
    kind: "general", English: "The message refers to a parcel or delivery problem and asks you to take action.",
    Hindi: "संदेश पार्सल या डिलीवरी की समस्या बताकर आपसे कार्रवाई करने को कहता है।",
    Telugu: "పార్సెల్ లేదా డెలివరీ సమస్య ఉందని చెబుతూ చర్య తీసుకోవాలని ఈ సందేశం కోరుతోంది।"
  };
  if (/kyc|account|bank|identity|verification|otp|password|pin|aadhaar|credential/.test(signals)) return {
    kind: "account", English: "The message appears to concern account access or identity verification.",
    Hindi: "यह संदेश खाते तक पहुँच या पहचान सत्यापन से जुड़ा लगता है।",
    Telugu: "ఈ సందేశం ఖాతా యాక్సెస్ లేదా గుర్తింపు ధృవీకరణకు సంబంధించినదిగా కనిపిస్తోంది।"
  };
  if (/payment|transfer|upi|money|refund|fee|deposit|invoice/.test(signals)) return {
    kind: "payment", English: "The message appears to concern a payment or money transfer.",
    Hindi: "यह संदेश भुगतान या पैसे ट्रांसफर से जुड़ा लगता है।",
    Telugu: "ఈ సందేశం చెల్లింపు లేదా డబ్బు బదిలీకి సంబంధించినదిగా కనిపిస్తోంది।"
  };
  return {
    kind: "general", English: "The message contains signs that may indicate a scam.",
    Hindi: "इस संदेश में संभावित स्कैम के संकेत दिखाई देते हैं।",
    Telugu: "ఈ సందేశంలో స్కామ్‌కు సంబంధించిన సూచనలు కనిపిస్తున్నాయి।"
  };
}

export default function FamilyWarning({ result, reportLanguage = "English", inputText = "" }) {
  const [expanded, setExpanded] = useState(false);
  const [language, setLanguage] = useState(["English", "Hindi", "Telugu"].includes(reportLanguage) ? reportLanguage : "English");
  const [warning, setWarning] = useState("");
  const [error, setError] = useState("");
  const description = useMemo(() => describeMessage(inputText, result), [inputText, result]);
  const template = `Scam alert: ${description[language]} ${SAFETY[language][description.kind]}`;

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
          <select id="family-warning-language" value={language} onChange={event => { setLanguage(event.target.value); setWarning(`Scam alert: ${description[event.target.value]} ${SAFETY[event.target.value][description.kind]}`); setError(""); }}>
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
