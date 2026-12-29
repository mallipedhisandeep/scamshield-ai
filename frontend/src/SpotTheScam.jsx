import { useEffect, useRef, useState } from "react";

const PRACTICE_CALLS = {
  English: [
    {
      type: "scam",
      title: "Digital arrest threat",
      transcript: "Caller: This is an officer calling about a legal case linked to your identity. You must stay on this video call and transfer money to a verification account. Do not tell anyone, or you will be arrested.\nYou: I will verify this independently.\nCaller: You must act immediately.",
      signs: "The caller invents a digital-arrest threat, demands secrecy and pressures you to transfer money. Government agencies do not conduct arrests over video calls or demand payments to avoid arrest.",
      action: "End the call. Do not transfer money or share personal details. Verify through the agency’s official website. If money was lost, call 1930."
    },
    {
      type: "safe",
      title: "Routine delivery update",
      transcript: "Caller: Hello, I’m calling from the delivery team. Your parcel is scheduled for delivery today. No payment is due. If you are unavailable, you can reschedule through the retailer’s official app.\nYou: Thank you. I’ll check the app.",
      signs: "The caller gives a routine update, does not ask for money or sensitive information, and directs you to the official app. Still, caller identity cannot be confirmed from this practice script alone.",
      action: "Check the order in the retailer’s official app. Never share an OTP or pay an unexpected fee with a caller."
    },
    {
      type: "scam",
      title: "Urgent KYC warning",
      transcript: "Caller: Your bank KYC is incomplete. Your account will be blocked in thirty minutes. Tell me the OTP you just received so I can update your details.\nYou: I will contact my bank directly.\nCaller: Then your account may be frozen.",
      signs: "The caller creates urgency, threatens account blocking and asks for an OTP. Banks do not need your OTP, PIN or password over a phone call.",
      action: "Do not share the OTP or follow caller-provided links. Contact your bank using the number on its official website or app."
    },
    {
      type: "safe",
      title: "Family check-in",
      transcript: "Caller: Hi, it’s me. I’m on my way home and wanted to check whether we need anything from the shop.\nYou: Please bring some fruit.\nCaller: Sure, see you soon.",
      signs: "There is no request for money, credentials or secrecy. However, a familiar-sounding voice alone does not prove identity; impersonation is possible.",
      action: "For any unusual money request, hang up and call your family member back using a number you already know."
    },
    {
      type: "scam",
      title: "UPI refund trick",
      transcript: "Caller: Your refund is ready. Open your UPI app and approve the collect request to receive the money. Enter your UPI PIN to claim the refund.\nYou: I thought refunds are credited automatically.\nCaller: This is the only way to receive it.",
      signs: "The caller asks you to approve a collect request and enter your UPI PIN. A UPI PIN authorises a payment; it is not needed to receive money.",
      action: "Decline the request. Never enter your UPI PIN to receive a refund. Check refund status in the merchant’s official app."
    }
  ],
  Hindi: [
    {
      type: "scam",
      title: "डिजिटल अरेस्ट की धमकी",
      transcript: "कॉलर: आपकी पहचान से जुड़े कानूनी मामले में आपका नाम है। गिरफ्तारी से बचने के लिए वीडियो कॉल पर रहें और एक सत्यापन खाते में पैसे भेजें। किसी को मत बताइए।\nआप: मैं इसकी स्वतंत्र रूप से पुष्टि करूँगा।\nकॉलर: आपको तुरंत कार्रवाई करनी होगी।",
      signs: "कॉलर फर्जी गिरफ्तारी का डर दिखाता है, गोपनीयता मांगता है और पैसे भेजने का दबाव डालता है। कोई सरकारी एजेंसी वीडियो कॉल पर गिरफ्तारी या गिरफ्तारी रोकने के लिए भुगतान नहीं मांगती।",
      action: "कॉल काट दें। पैसे या निजी जानकारी साझा न करें। संबंधित एजेंसी की आधिकारिक वेबसाइट से पुष्टि करें। पैसे खोए हैं तो 1930 पर कॉल करें।"
    },
    {
      type: "safe",
      title: "डिलीवरी की सामान्य जानकारी",
      transcript: "कॉलर: नमस्ते, मैं डिलीवरी टीम से बोल रहा हूँ। आपका पार्सल आज आने वाला है। कोई भुगतान बाकी नहीं है। आप उपलब्ध न हों तो रिटेलर के आधिकारिक ऐप से समय बदल सकते हैं।\nआप: धन्यवाद, मैं ऐप में देख लूँगा।",
      signs: "कॉलर सामान्य डिलीवरी जानकारी देता है, पैसे या संवेदनशील जानकारी नहीं मांगता और आधिकारिक ऐप देखने को कहता है। फिर भी केवल इस बातचीत से कॉलर की पहचान पक्की नहीं होती।",
      action: "रिटेलर के आधिकारिक ऐप में ऑर्डर देखें। कॉल पर किसी को OTP न बताएं और अनजान शुल्क न दें।"
    },
    {
      type: "scam",
      title: "KYC अपडेट की जल्दी",
      transcript: "कॉलर: आपके बैंक की KYC अधूरी है। तीस मिनट में खाता बंद हो जाएगा। अभी आया OTP बताइए, मैं जानकारी अपडेट कर देता हूँ।\nआप: मैं सीधे बैंक से संपर्क करूँगा।\nकॉलर: फिर आपका खाता फ्रीज़ हो सकता है।",
      signs: "कॉलर जल्दबाजी करता है, खाता बंद होने की धमकी देता है और OTP मांगता है। बैंक फोन पर आपका OTP, PIN या पासवर्ड नहीं मांगते।",
      action: "OTP न बताएं और कॉलर के लिंक न खोलें। बैंक की आधिकारिक वेबसाइट या ऐप से संपर्क करें।"
    },
    {
      type: "safe",
      title: "परिवार का सामान्य फोन",
      transcript: "कॉलर: नमस्ते, मैं घर आ रहा हूँ। पूछना था कि दुकान से कुछ लाना है क्या?\nआप: थोड़ा फल ले आना।\nकॉलर: ठीक है, मिलता हूँ।",
      signs: "इस बातचीत में पैसे, पासवर्ड या गोपनीयता की मांग नहीं है। फिर भी केवल जानी-पहचानी आवाज़ से पहचान साबित नहीं होती।",
      action: "अगर पैसे की कोई असामान्य मांग हो, कॉल काटकर परिवार के पहले से सेव नंबर पर वापस फोन करें।"
    },
    {
      type: "scam",
      title: "UPI रिफंड का बहाना",
      transcript: "कॉलर: आपका रिफंड तैयार है। पैसे पाने के लिए UPI ऐप में आया collect request स्वीकार करें और UPI PIN डालें।\nआप: रिफंड पाने के लिए PIN क्यों चाहिए?\nकॉलर: रिफंड पाने का यही तरीका है।",
      signs: "कॉलर collect request स्वीकार करने और UPI PIN डालने को कहता है। UPI PIN से भुगतान अधिकृत होता है; पैसे पाने के लिए इसकी जरूरत नहीं होती।",
      action: "अनुरोध अस्वीकार करें। रिफंड पाने के लिए UPI PIN न डालें। व्यापारी के आधिकारिक ऐप में स्थिति देखें।"
    }
  ],
  Telugu: [
    {
      type: "scam",
      title: "డిజిటల్ అరెస్ట్ బెదిరింపు",
      transcript: "కాల్ చేసిన వ్యక్తి: మీ గుర్తింపుతో ఒక చట్టపరమైన కేసు ఉందని సమాచారం. అరెస్టు కాకుండా ఉండాలంటే వీడియో కాల్‌లో ఉండి ధృవీకరణ ఖాతాకు డబ్బు పంపండి. ఎవరికీ చెప్పకండి.\nమీరు: నేను స్వతంత్రంగా నిర్ధారించుకుంటాను.\nకాల్ చేసిన వ్యక్తి: వెంటనే చేయాలి.",
      signs: "కాల్ చేసిన వ్యక్తి అరెస్టు భయం చూపిస్తూ, విషయం రహస్యంగా ఉంచమని, డబ్బు పంపమని ఒత్తిడి చేస్తున్నాడు. ప్రభుత్వ సంస్థలు వీడియో కాల్‌లో అరెస్టు చేయవు లేదా అరెస్టు తప్పించేందుకు డబ్బు అడగవు.",
      action: "కాల్ కట్ చేయండి. డబ్బు లేదా వ్యక్తిగత వివరాలు ఇవ్వవద్దు. అధికారిక వెబ్‌సైట్‌లో నిర్ధారించండి. డబ్బు పోతే 1930కు కాల్ చేయండి."
    },
    {
      type: "safe",
      title: "డెలివరీ సమాచారం",
      transcript: "కాల్ చేసిన వ్యక్తి: నమస్కారం, నేను డెలివరీ టీమ్ నుంచి మాట్లాడుతున్నాను. మీ పార్సెల్ ఈరోజు వస్తుంది. ఎలాంటి చెల్లింపు అవసరం లేదు. మీరు అందుబాటులో లేకపోతే రిటైలర్ అధికారిక యాప్‌లో సమయం మార్చుకోవచ్చు.\nమీరు: ధన్యవాదాలు, యాప్‌లో చూస్తాను.",
      signs: "ఇది సాధారణ డెలివరీ సమాచారం. డబ్బు లేదా రహస్య వివరాలు అడగడం లేదు; అధికారిక యాప్ చూడమని చెబుతోంది. అయినా ఈ స్క్రిప్ట్‌తో మాత్రమే కాలర్ గుర్తింపును నిర్ధారించలేం.",
      action: "రిటైలర్ అధికారిక యాప్‌లో ఆర్డర్‌ను తనిఖీ చేయండి. OTP చెప్పవద్దు; అనుకోని ఫీజు చెల్లించవద్దు."
    },
    {
      type: "scam",
      title: "అత్యవసర KYC హెచ్చరిక",
      transcript: "కాల్ చేసిన వ్యక్తి: మీ బ్యాంక్ KYC పూర్తి కాలేదు. ముప్పై నిమిషాల్లో ఖాతా బ్లాక్ అవుతుంది. ఇప్పుడే వచ్చిన OTP చెప్పండి, వివరాలు అప్‌డేట్ చేస్తాను.\nమీరు: నేను నేరుగా బ్యాంకును సంప్రదిస్తాను.\nకాల్ చేసిన వ్యక్తి: అప్పుడు ఖాతా నిలిపివేయబడవచ్చు.",
      signs: "కాల్ చేసిన వ్యక్తి తొందరపెడుతూ, ఖాతా బ్లాక్ అవుతుందని బెదిరిస్తూ OTP అడుగుతున్నాడు. బ్యాంకులు ఫోన్‌లో OTP, PIN లేదా పాస్‌వర్డ్ అడగవు.",
      action: "OTP చెప్పవద్దు; కాలర్ పంపిన లింక్‌లు తెరవవద్దు. బ్యాంక్ అధికారిక యాప్ లేదా వెబ్‌సైట్ ద్వారా సంప్రదించండి."
    },
    {
      type: "safe",
      title: "కుటుంబ సభ్యుడి సాధారణ కాల్",
      transcript: "కాల్ చేసిన వ్యక్తి: హాయ్, ఇంటికి వస్తున్నాను. దుకాణం నుంచి ఏమైనా తీసుకురావాలా అని అడుగుదామని ఫోన్ చేశాను.\nమీరు: కొంచెం పండ్లు తీసుకురా.\nకాల్ చేసిన వ్యక్తి: సరే, కలుద్దాం.",
      signs: "ఈ సంభాషణలో డబ్బు, పాస్‌వర్డ్ లేదా రహస్య సమాచారం అడగడం లేదు. అయినా తెలిసిన గొంతు మాత్రమే వ్యక్తి గుర్తింపుకు రుజువు కాదు.",
      action: "డబ్బు కోసం అసాధారణ అభ్యర్థన వస్తే, కాల్ కట్ చేసి మీకు ముందే తెలిసిన నంబర్‌కు తిరిగి కాల్ చేయండి."
    },
    {
      type: "scam",
      title: "UPI రీఫండ్ మోసం",
      transcript: "కాల్ చేసిన వ్యక్తి: మీ రీఫండ్ సిద్ధంగా ఉంది. డబ్బు పొందడానికి UPI యాప్‌లో వచ్చిన collect request ఆమోదించి UPI PIN నమోదు చేయండి.\nమీరు: రీఫండ్ కోసం PIN ఎందుకు?\nకాల్ చేసిన వ్యక్తి: ఇదే ఒక్క మార్గం.",
      signs: "కాల్ చేసిన వ్యక్తి collect request ఆమోదించి UPI PIN నమోదు చేయమంటున్నాడు. UPI PIN చెల్లింపును ఆమోదిస్తుంది; డబ్బు స్వీకరించడానికి అవసరం లేదు.",
      action: "అభ్యర్థనను తిరస్కరించండి. రీఫండ్ పొందడానికి UPI PIN నమోదు చేయవద్దు. వ్యాపారి అధికారిక యాప్‌లో తనిఖీ చేయండి."
    }
  ]
};

const LANGUAGE_CODES = { English: "en-IN", Hindi: "hi-IN", Telugu: "te-IN" };

export default function SpotTheScam({ reportLanguage = "English" }) {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState(["English", "Hindi", "Telugu"].includes(reportLanguage) ? reportLanguage : "English");
  const [round, setRound] = useState(0);
  const [choice, setChoice] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef(null);
  const requestRef = useRef(null);
  const currentCall = PRACTICE_CALLS[language][round];

  function stopAudio() {
    requestRef.current?.abort();
    requestRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
    }
    setAudioUrl(previous => {
      if (previous) URL.revokeObjectURL(previous);
      return "";
    });
    setAudioLoading(false);
  }

  useEffect(() => {
    if (!open || finished) return undefined;
    const controller = new AbortController();
    requestRef.current = controller;
    let objectUrl = "";
    let cancelled = false;
    async function loadCall() {
      setAudioLoading(true);
      setAudioError("");
      try {
        const response = await fetch("/api/speak-warning", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: `Practice example phone call. ${currentCall.transcript}`,
            language: LANGUAGE_CODES[language]
          }),
          signal: controller.signal
        });
        if (!response.ok) throw new Error("Audio is unavailable. You can read the practice transcript instead.");
        const blob = await response.blob();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setAudioUrl(objectUrl);
        setAudioLoading(false);
        requestAnimationFrame(() => {
          if (!cancelled && audioRef.current) {
            audioRef.current.play().catch(() => setAudioError("Tap Replay to hear the call, or use the transcript below."));
          }
        });
      } catch (error) {
        if (error.name !== "AbortError" && !cancelled) {
          setAudioError(error.message || "Audio could not be played. Use the transcript below.");
          setAudioLoading(false);
        }
      }
    }
    loadCall();
    return () => {
      cancelled = true;
      controller.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute("src");
        audioRef.current.load();
      }
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, finished, round, language]);

  function closeGame() {
    stopAudio();
    setOpen(false);
    setChoice(null);
    setFinished(false);
  }

  function startGame() {
    stopAudio();
    setRound(0);
    setChoice(null);
    setScore(0);
    setFinished(false);
    setOpen(true);
  }

  function submitChoice(value) {
    if (choice) return;
    stopAudio();
    setChoice(value);
    if (value === currentCall.type) setScore(previous => previous + 1);
  }

  function nextRound() {
    stopAudio();
    if (round === 4) {
      setFinished(true);
      return;
    }
    setRound(previous => previous + 1);
    setChoice(null);
  }

  function replay() {
    if (!audioUrl || !audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => setAudioError("Tap the audio player to start playback."));
  }

  return (
    <section className="spot-scam">
      <div className="spot-scam-intro">
        <div><span className="spot-scam-kicker">PRACTICE YOUR INSTINCTS</span><h3>Spot the Scam</h3><p>Listen to five fictional calls. Decide whether each one is a scam or safe.</p></div>
        <button type="button" className="spot-scam-launch" onClick={startGame}>Practise</button>
      </div>
      {open && (
        <div className="spot-scam-overlay" role="dialog" aria-modal="true" aria-labelledby="spot-scam-title">
          <div className="spot-scam-dialog">
            <div className="spot-scam-header">
              <div><span className="spot-scam-kicker">PRACTICE EXAMPLE · FICTIONAL CALLS</span><h2 id="spot-scam-title">Spot the Scam</h2></div>
              <button type="button" className="spot-scam-close" onClick={closeGame} aria-label="Close practice">×</button>
            </div>
            <label className="spot-scam-language">Language
              <select value={language} onChange={event => { stopAudio(); setLanguage(event.target.value); setChoice(null); setFinished(false); setRound(0); setScore(0); }}>
                <option>English</option><option>Hindi</option><option>Telugu</option>
              </select>
            </label>
            {!finished ? (
              <>
                <div className="spot-scam-progress"><span>Round {round + 1} of 5</span><span>Score: {score}</span></div>
                <div className="spot-scam-progress-track"><span style={{ width: `${(round + 1) * 20}%` }} /></div>
                <div className="spot-scam-call">
                  <span className="spot-scam-example-label">PRACTICE EXAMPLE · NOT A REAL CALL</span>
                  <h3>{currentCall.title}</h3>
                  <p>Listen to the fictional caller, or read the transcript.</p>
                  {audioLoading && <p className="spot-scam-status">Preparing practice audio…</p>}
                  {audioUrl && <audio ref={audioRef} src={audioUrl} controls preload="auto" />}
                  {audioError && <p className="spot-scam-audio-error" role="status">{audioError}</p>}
                  <button type="button" className="spot-scam-replay" onClick={replay} disabled={!audioUrl}>Replay call</button>
                  <details className="spot-scam-transcript" open><summary>Show call transcript</summary><p>{currentCall.transcript}</p></details>
                </div>
                {!choice ? (
                  <div className="spot-scam-choices"><p>What do you think?</p><div><button type="button" onClick={() => submitChoice("scam")}>Scam</button><button type="button" onClick={() => submitChoice("safe")}>Safe</button></div></div>
                ) : (
                  <div className={`spot-scam-feedback ${choice === currentCall.type ? "correct" : "incorrect"}`}>
                    <h3>{choice === currentCall.type ? "Correct!" : "Not quite."} This call is {currentCall.type === "scam" ? "a scam" : "safe"}.</h3>
                    <strong>Warning signs / what to notice</strong><p>{currentCall.signs}</p>
                    <strong>What to do</strong><p>{currentCall.action}</p>
                    <button type="button" className="spot-scam-next" onClick={nextRound}>{round === 4 ? "See my score" : "Next round"}</button>
                  </div>
                )}
              </>
            ) : (
              <div className="spot-scam-finish">
                <span className="spot-scam-kicker">PRACTICE COMPLETE</span><h3>Your score</h3><div className="spot-scam-score">{score}<small>/5</small></div>
                <p>{score === 5 ? "Excellent work! You spotted all five practice calls." : score >= 3 ? "Good effort. Review the explanations to sharpen your scam-detection skills." : "Keep practising. Look for pressure, secrecy and requests for money or sensitive details."}</p>
                <button type="button" className="spot-scam-next" onClick={startGame}>Play again</button>
              </div>
            )}
            <p className="spot-scam-disclaimer">All calls are fictional training examples. A “safe” answer does not verify a real caller’s identity.</p>
          </div>
        </div>
      )}
    </section>
  );
}
