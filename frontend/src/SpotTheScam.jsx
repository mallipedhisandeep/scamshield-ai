import { useEffect, useRef, useState } from "react";\nimport { useLanguage } from "./LanguageContext.jsx";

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


PRACTICE_CALLS.English.push(
  { type:"scam", title:"Fake job offer fee", transcript:"Caller: Congratulations, you have been selected for a work-from-home job. Pay a refundable registration fee today and send your identity documents on this chat.\nYou: I will verify the company first.\nCaller: The offer expires in ten minutes.", signs:"An upfront fee, extreme urgency and pressure to send identity documents are warning signs of a fake job offer.", action:"Do not pay or share documents. Verify the vacancy on the company’s official careers website." },
  { type:"safe", title:"Clinic appointment reminder", transcript:"Caller: Hello, this is a reminder that you have an appointment tomorrow. You can confirm or reschedule by calling the clinic using the number on its official website.\nYou: Thank you, I will check.", signs:"This reminder does not ask for payment, OTPs or sensitive details and suggests independently checking the clinic’s official contact information.", action:"Check your appointment in the clinic’s official app or call a number you already trust." },
  { type:"scam", title:"Electricity disconnection threat", transcript:"Caller: Your electricity will be disconnected tonight because of an unpaid bill. Install this remote support app and follow my instructions to restore the connection immediately.\nYou: I will check with the electricity provider.\nCaller: Do not delay.", signs:"Threatening immediate disconnection and asking you to install remote-access software are strong warning signs.", action:"End the call. Do not install remote-access apps. Check the bill through the provider’s official website or app." },
  { type:"safe", title:"Shop opening-hours enquiry", transcript:"Caller: Hello, our store closes at eight this evening. I am calling because you asked about today’s opening hours.\nYou: Thanks, that is all I needed.\nCaller: You are welcome.", signs:"The caller provides ordinary information and does not request money, credentials or personal data. Still, verify unexpected claims independently.", action:"If needed, check the store’s published hours through its official website." },
  { type:"scam", title:"Prize you never entered", transcript:"Caller: You have won a large cash prize in our lucky draw. To release it, pay a small processing charge and tell me the code sent to your phone.\nYou: I did not enter a draw.\nCaller: The offer is valid only now.", signs:"An unexpected prize, advance fee and request for a one-time code are classic fraud signals.", action:"Do not pay or share the code. Ignore the claim and verify only through the organisation’s official channels." }
);
PRACTICE_CALLS.Hindi.push(
  { type:"scam", title:"नकली नौकरी का ऑफर", transcript:"कॉलर: बधाई हो, आपको घर से काम करने वाली नौकरी के लिए चुना गया है। आज ही वापस मिलने वाली रजिस्ट्रेशन फीस दें और पहचान के दस्तावेज़ इस चैट पर भेजें।\nआप: पहले कंपनी की पुष्टि करूँगा।\nकॉलर: ऑफर दस मिनट में खत्म हो जाएगा।", signs:"पहले पैसे मांगना, बहुत जल्दी करने का दबाव और पहचान के दस्तावेज़ मांगना फर्जी नौकरी के संकेत हैं।", action:"पैसे या दस्तावेज़ न भेजें। कंपनी की आधिकारिक करियर वेबसाइट पर नौकरी की पुष्टि करें।" },
  { type:"safe", title:"क्लिनिक की अपॉइंटमेंट याद दिलाना", transcript:"कॉलर: नमस्ते, यह आपकी कल की अपॉइंटमेंट की याद दिलाने के लिए कॉल है। पुष्टि या समय बदलने के लिए क्लिनिक की आधिकारिक वेबसाइट पर दिया नंबर इस्तेमाल करें।\nआप: धन्यवाद, मैं जाँच करूँगा।", signs:"इस कॉल में भुगतान, OTP या निजी जानकारी नहीं मांगी जाती और आधिकारिक संपर्क से पुष्टि करने को कहा जाता है।", action:"क्लिनिक के आधिकारिक ऐप में अपॉइंटमेंट देखें या भरोसेमंद नंबर पर कॉल करें।" },
  { type:"scam", title:"बिजली काटने की धमकी", transcript:"कॉलर: बिल बकाया है, इसलिए आज रात बिजली काट दी जाएगी। बिजली वापस चालू करने के लिए यह रिमोट सपोर्ट ऐप इंस्टॉल करें और मेरे निर्देश मानें।\nआप: मैं बिजली कंपनी से पुष्टि करूँगा।\nकॉलर: देर मत कीजिए।", signs:"तुरंत बिजली काटने की धमकी और रिमोट एक्सेस ऐप इंस्टॉल करने को कहना खतरे के संकेत हैं।", action:"कॉल काट दें। रिमोट एक्सेस ऐप इंस्टॉल न करें। बिल आधिकारिक वेबसाइट या ऐप पर देखें।" },
  { type:"safe", title:"दुकान के समय की जानकारी", transcript:"कॉलर: नमस्ते, हमारी दुकान आज शाम आठ बजे बंद होगी। आपने आज के समय के बारे में पूछा था, इसलिए बता रहा हूँ।\nआप: धन्यवाद।\nकॉलर: आपका स्वागत है।", signs:"कॉलर सामान्य जानकारी देता है और पैसे, OTP या निजी जानकारी नहीं मांगता। फिर भी अनजान दावों की पुष्टि करें।", action:"दुकान के समय उसकी आधिकारिक वेबसाइट पर जाँचें।" },
  { type:"scam", title:"बिना भाग लिए इनाम", transcript:"कॉलर: आपने लकी ड्रॉ में बड़ा नकद इनाम जीता है। इनाम पाने के लिए प्रोसेसिंग फीस दें और फोन पर आया कोड बताएं।\nआप: मैंने किसी ड्रॉ में भाग नहीं लिया।\nकॉलर: ऑफर अभी खत्म हो जाएगा।", signs:"बिना भाग लिए इनाम, पहले फीस और OTP मांगना धोखाधड़ी के संकेत हैं।", action:"पैसे या कोड साझा न करें। संस्था के आधिकारिक माध्यम से ही पुष्टि करें।" }
);
PRACTICE_CALLS.Telugu.push(
  { type:"scam", title:"నకిలీ ఉద్యోగ ఆఫర్", transcript:"కాల్ చేసిన వ్యక్తి: అభినందనలు, ఇంటి నుంచి చేసే ఉద్యోగానికి మీరు ఎంపికయ్యారు. ఈరోజే తిరిగి ఇచ్చే రిజిస్ట్రేషన్ ఫీజు చెల్లించి, గుర్తింపు పత్రాలను ఈ చాట్‌లో పంపండి.\nమీరు: ముందుగా కంపెనీని నిర్ధారించుకుంటాను.\nకాల్ చేసిన వ్యక్తి: పది నిమిషాల్లో ఆఫర్ ముగుస్తుంది.", signs:"ముందుగా ఫీజు అడగడం, తొందరపెట్టడం, గుర్తింపు పత్రాలు కోరడం నకిలీ ఉద్యోగ ఆఫర్ సంకేతాలు.", action:"డబ్బు చెల్లించవద్దు, పత్రాలు పంపవద్దు. కంపెనీ అధికారిక కెరీర్ వెబ్‌సైట్‌లో ఉద్యోగాన్ని నిర్ధారించండి." },
  { type:"safe", title:"క్లినిక్ అపాయింట్‌మెంట్ గుర్తుచేయడం", transcript:"కాల్ చేసిన వ్యక్తి: నమస్కారం, రేపటి మీ అపాయింట్‌మెంట్‌ను గుర్తు చేస్తున్నాను. నిర్ధారించడానికి లేదా సమయం మార్చడానికి క్లినిక్ అధికారిక వెబ్‌సైట్‌లోని నంబర్‌కు కాల్ చేయండి.\nమీరు: ధన్యవాదాలు, తనిఖీ చేస్తాను.", signs:"ఈ కాల్‌లో డబ్బు, OTP లేదా రహస్య వివరాలు అడగడం లేదు; అధికారిక సంప్రదింపు ద్వారా నిర్ధారించమంటోంది.", action:"క్లినిక్ అధికారిక యాప్‌లో అపాయింట్‌మెంట్ చూడండి లేదా మీకు తెలిసిన నంబర్‌కు కాల్ చేయండి." },
  { type:"scam", title:"విద్యుత్ కనెక్షన్ కట్ చేస్తామనే బెదిరింపు", transcript:"కాల్ చేసిన వ్యక్తి: బిల్లు బాకీ ఉంది. ఈ రాత్రి మీ విద్యుత్ కనెక్షన్ కట్ అవుతుంది. తిరిగి కనెక్షన్ కోసం ఈ రిమోట్ సపోర్ట్ యాప్ ఇన్‌స్టాల్ చేసి నా సూచనలు పాటించండి.\nమీరు: విద్యుత్ సంస్థను సంప్రదించి నిర్ధారిస్తాను.\nకాల్ చేసిన వ్యక్తి: ఆలస్యం చేయకండి.", signs:"వెంటనే కనెక్షన్ కట్ చేస్తామని బెదిరించడం, రిమోట్ యాక్సెస్ యాప్ ఇన్‌స్టాల్ చేయమని అడగడం ప్రమాద సూచనలు.", action:"కాల్ కట్ చేయండి. రిమోట్ యాక్సెస్ యాప్ ఇన్‌స్టాల్ చేయవద్దు. అధికారిక వెబ్‌సైట్ లేదా యాప్‌లో బిల్లు తనిఖీ చేయండి." },
  { type:"safe", title:"దుకాణం పని వేళల సమాచారం", transcript:"కాల్ చేసిన వ్యక్తి: నమస్కారం, మా దుకాణం ఈరోజు రాత్రి ఎనిమిది గంటలకు మూసివేస్తుంది. మీరు పని వేళలు అడిగారు కాబట్టి తెలియజేస్తున్నాను.\nమీరు: ధన్యవాదాలు.\nకాల్ చేసిన వ్యక్తి: స్వాగతం.", signs:"సాధారణ సమాచారం మాత్రమే ఇస్తున్నారు; డబ్బు, OTP లేదా వ్యక్తిగత వివరాలు అడగడం లేదు. అయినా అవసరమైతే స్వతంత్రంగా నిర్ధారించండి.", action:"దుకాణం అధికారిక వెబ్‌సైట్‌లో పని వేళలను తనిఖీ చేయండి." },
  { type:"scam", title:"పాల్గొనని లక్కీ డ్రా బహుమతి", transcript:"కాల్ చేసిన వ్యక్తి: మీరు పెద్ద నగదు బహుమతి గెలుచుకున్నారు. బహుమతి పొందడానికి ప్రాసెసింగ్ ఫీజు చెల్లించి, మీ ఫోన్‌కు వచ్చిన కోడ్ చెప్పండి.\nమీరు: నేను ఏ డ్రాలో పాల్గొనలేదు.\nకాల్ చేసిన వ్యక్తి: ఈ ఆఫర్ ఇప్పుడే ముగుస్తుంది.", signs:"పాల్గొనని పోటీలో బహుమతి, ముందస్తు ఫీజు, OTP లేదా కోడ్ అడగడం మోసం సంకేతాలు.", action:"డబ్బు లేదా కోడ్ ఇవ్వవద్దు. సంస్థ అధికారిక మార్గాల ద్వారానే నిర్ధారించండి." }
);

function shuffledPracticeCalls(language, previousKey) {
  const source = PRACTICE_CALLS[language] || PRACTICE_CALLS.English;
  let selected = [];
  let key = "";
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const pool = [...source];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    selected = pool.slice(0, 5);
    key = selected.map(call => call.title).join("|");
    if (key !== previousKey) break;
  }
  return { selected, key };
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://scamshield-api-rgyx.onrender.com").replace(/\/+$/, "");

export default function SpotTheScam({ reportLanguage = "English", elderMode = false }) {\n  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState(["English", "Hindi", "Telugu"].includes(reportLanguage) ? reportLanguage : "English");
  useEffect(() => { if (["English", "Hindi", "Telugu"].includes(reportLanguage)) setLanguage(reportLanguage); }, [reportLanguage]);\n  const previousSetRef = useRef("");
  const [calls, setCalls] = useState(() => { const result = shuffledPracticeCalls(language, ""); previousSetRef.current = result.key; return result.selected; });
  const [round, setRound] = useState(0);
  const [choice, setChoice] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef(null);
  const requestRef = useRef(null);
  const currentCall = calls[round];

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
        const response = await fetch(`${API_BASE}/api/speak-warning`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: `Practice example phone call. ${currentCall.transcript}`,
            language,
            risk_level: currentCall.type === "scam" ? "high" : "low",
            elder_mode: elderMode,
            include_elder_instruction: false
          }),
          signal: controller.signal
        });
        if (!response.ok) throw new Error("Audio is unavailable. You can read the practice transcript instead.");
        const blob = await response.blob();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setAudioUrl(objectUrl);
        setAudioLoading(false);
        // Audio is prepared but never autoplayed. The user chooses when to play it.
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
  }, [open, finished, round, language, elderMode]);

  function closeGame() {
    stopAudio();
    setOpen(false);
    setChoice(null);
    setFinished(false);
  }

  function startGame() {
    stopAudio();
    const nextSet = shuffledPracticeCalls(language, previousSetRef.current);
    previousSetRef.current = nextSet.key;
    setCalls(nextSet.selected);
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
        <div><span className="spot-scam-kicker">{t("PRACTICE YOUR INSTINCTS")}</span><h3>{t("Spot the Scam")}</h3><p>{t("Listen to five fictional calls. Decide whether each one is a scam or safe.")}</p></div>
        <button type="button" className="spot-scam-launch" onClick={startGame}>{t("Practise")}</button>
      </div>
      {open && (
        <div className="spot-scam-game" aria-labelledby="spot-scam-title">
          <div className="spot-scam-dialog">
            <div className="spot-scam-header">
              <div><span className="spot-scam-kicker">PRACTICE EXAMPLE · FICTIONAL CALLS</span><h2 id="spot-scam-title">Spot the Scam</h2></div>
              <button type="button" className="spot-scam-close" onClick={closeGame} aria-label="Close practice">×</button>
            </div>
            <label className="spot-scam-language">Language
              <select value={language} onChange={event => { stopAudio(); const nextLanguage = event.target.value; setLanguage(nextLanguage); const nextSet = shuffledPracticeCalls(nextLanguage, previousSetRef.current); previousSetRef.current = nextSet.key; setCalls(nextSet.selected); setChoice(null); setFinished(false); setRound(0); setScore(0); }}>
                <option>English</option><option>Hindi</option><option>Telugu</option>
              </select>
            </label>
            {!finished ? (
              <>
                <div className="spot-scam-progress"><span>{t("Round")} {round + 1} {t("of")} 5</span><span>{t("Score")}: {score}</span></div>
                <div className="spot-scam-progress-track"><span style={{ width: `${(round + 1) * 20}%` }} /></div>
                <div className="spot-scam-call">
                  <span className="spot-scam-example-label">PRACTICE EXAMPLE · NOT A REAL CALL</span>
                  <h3>{currentCall.title}</h3>
                  <p>{t("Listen to the fictional caller, or read the transcript.")}</p>
                  {audioLoading && <p className="spot-scam-status">Preparing practice audio…</p>}
                  {audioUrl && <audio ref={audioRef} src={audioUrl} controls preload="auto" />}
                  {audioError && <p className="spot-scam-audio-error" role="status">{audioError}</p>}
                  <button type="button" className="spot-scam-replay" onClick={replay} disabled={!audioUrl}>{t("Play call")}</button>
                  <details className="spot-scam-transcript" open><summary>{t("Show call transcript")}</summary><p>{currentCall.transcript}</p></details>
                </div>
                {!choice ? (
                  <div className="spot-scam-choices"><p>{t("What do you think?")}</p><div><button type="button" onClick={() => submitChoice("scam")}>{t("Scam")}</button><button type="button" onClick={() => submitChoice("safe")}>{t("Safe")}</button></div></div>
                ) : (
                  <div className={`spot-scam-feedback ${choice === currentCall.type ? "correct" : "incorrect"}`}>
                    <h3>{choice === currentCall.type ? "Correct!" : "Not quite."} This call is {currentCall.type === "scam" ? "a scam" : "safe"}.</h3>
                    <strong>{t("Warning signs / what to notice")}</strong><p>{currentCall.signs}</p>
                    <strong>{t("What to do")}</strong><p>{currentCall.action}</p>
                    <button type="button" className="spot-scam-next" onClick={nextRound}>{round === 4 ? "See my score" : "Next round"}</button>
                  </div>
                )}
              </>
            ) : (
              <div className="spot-scam-finish">
                <span className="spot-scam-kicker">PRACTICE COMPLETE</span><h3>{t("Your score")}</h3><div className="spot-scam-score">{score}<small>/5</small></div>
                <p>{score === 5 ? "Excellent work! You spotted all five practice calls." : score >= 3 ? "Good effort. Review the explanations to sharpen your scam-detection skills." : "Keep practising. Look for pressure, secrecy and requests for money or sensitive details."}</p>
                <button type="button" className="spot-scam-next" onClick={startGame}>{t("Play again")}</button>
              </div>
            )}
            <p className="spot-scam-disclaimer">All calls are fictional training examples. A “safe” answer does not verify a real caller’s identity.</p>
          </div>
        </div>
      )}
    </section>
  );
}
