export type Lang = 'en' | 'hi' | 'te'

export const LANGS: { code: Lang; label: string; htmlLang: string }[] = [
  { code: 'en', label: 'English', htmlLang: 'en' },
  { code: 'hi', label: 'हिंदी', htmlLang: 'hi' },
  { code: 'te', label: 'తెలుగు', htmlLang: 'te' },
]

type Strings = {
  heroTitle: string
  heroSubtitle: string
  trust: [string, string][]
  tryAsking: string
  starters: string[]
  placeholder: string
  send: string
  disclaimer: string
  notAffiliated: string
  betaNote: string
  declined: string
  thinking: string
  serverDown: string
  sendFailed: string
  inForce: string
  repealed: (until: string | null) => string
  verified: (date: string | null) => string
  pendingReview: string
  replacedBy: string
  showText: string
  hideText: string
  officialSource: string
  sources: string
  newChat: string
  urgentBadge: string
  micLabel: string
  micStopLabel: string
  listening: string
  micDenied: string
  micError: string
  voiceNote: string
  aiExplanationLabel: string
  officialQuotationLabel: string
  quotedText: string
  inForceSince: (date: string) => string
  feedbackPrompt: string
  feedback: { helpful: string; not_helpful: string; incorrect_citation: string; incorrect_explanation: string }
  feedbackThanks: string
  rateLimited: string
}

const en: Strings = {
  heroTitle: 'Know your rights, in plain language',
  heroSubtitle: 'Ask a legal question in English, Hindi or Telugu. Every answer shows the exact law it comes from.',
  trust: [
    ['📜', 'Answers only from official legal text'],
    ['✅', 'Every quote checked against the source'],
    ['🛑', 'Says so when it doesn’t know'],
  ],
  tryAsking: 'Try asking',
  starters: [
    'What does Article 21 of the Constitution protect?',
    'The phone I bought is defective and the shop won’t refund me. What can I do?',
    'What replaced IPC Section 302 in the BNS?',
    'What are my rights if the police arrest me?',
  ],
  placeholder: 'Ask about your rights, a notice, or a law…',
  send: 'Send',
  disclaimer: 'Information, not legal advice. Answers are not reviewed by a lawyer.',
  notAffiliated: 'Independent project. Not affiliated with the Government of India.',
  betaNote: '',
  declined: 'Not in verified library, so no answer given',
  thinking: 'Checking the law…',
  serverDown: 'Could not reach the server. It may be waking up. Please reload in a minute.',
  sendFailed: 'The message could not be sent. Please try again.',
  inForce: 'In force',
  repealed: (until) => `Repealed${until ? ` (in force until ${until})` : ''}`,
  verified: (date) => `Text verified${date ? ` ${date}` : ''}`,
  pendingReview: 'Text pending legal review',
  replacedBy: 'Replaced by',
  showText: 'Show official text',
  hideText: 'Hide official text',
  officialSource: 'Official source',
  sources: 'Sources',
  newChat: 'New chat',
  urgentBadge: 'Emergency help: 112',
  micLabel: 'Speak your question',
  micStopLabel: 'Stop listening',
  listening: 'Listening… speak now. Check the text before sending.',
  micDenied: 'Microphone access is blocked. Allow it in your browser settings, or type instead.',
  micError: 'Couldn’t hear that. Please try again, or type your question.',
  voiceNote: 'Your browser converts speech to text (Chrome uses Google).',
  aiExplanationLabel: 'AI explanation. Every citation was checked; read the official text below.',
  officialQuotationLabel: 'Official text, quoted directly from the law',
  quotedText: 'Quoted from the official text',
  inForceSince: (date) => `In force since ${date}`,
  feedbackPrompt: 'Was this answer right?',
  feedback: {
    helpful: 'Helpful',
    not_helpful: 'Not helpful',
    incorrect_citation: 'Wrong citation',
    incorrect_explanation: 'Wrong explanation',
  },
  feedbackThanks: 'Thank you. Your feedback was recorded.',
  rateLimited: 'Too many messages in a short time. Please wait a minute and try again.',
}

const hi: Strings = {
  heroTitle: 'अपने अधिकार जानें, आसान भाषा में',
  heroSubtitle: 'हिंदी, अंग्रेज़ी या तेलुगु में कानूनी सवाल पूछें। हर जवाब के साथ वह असली कानून दिखता है जिससे वह आया है।',
  trust: [
    ['📜', 'जवाब सिर्फ़ आधिकारिक कानूनी पाठ से'],
    ['✅', 'हर उद्धरण स्रोत से मिलाकर जाँचा जाता है'],
    ['🛑', 'पता न हो तो साफ़ बताता है'],
  ],
  tryAsking: 'ये पूछकर देखें',
  starters: [
    'संविधान का अनुच्छेद 21 क्या सुरक्षा देता है?',
    'मेरा खरीदा हुआ फ़ोन खराब है और दुकानदार रिफंड नहीं दे रहा। मैं क्या करूँ?',
    'IPC की धारा 302 की जगह BNS में क्या आया?',
    'पुलिस गिरफ्तार करे तो मेरे क्या अधिकार हैं?',
  ],
  placeholder: 'अपने अधिकार, किसी नोटिस या कानून के बारे में पूछें…',
  send: 'भेजें',
  disclaimer: 'यह जानकारी है, कानूनी सलाह नहीं। जवाबों की समीक्षा वकील ने नहीं की है।',
  notAffiliated: 'स्वतंत्र परियोजना। भारत सरकार से संबद्ध नहीं।',
  betaNote: 'बीटा: हिंदी अनुवाद मशीन द्वारा तैयार है। आधिकारिक कानूनी पाठ अंग्रेज़ी में दिखाया जाता है।',
  declined: 'सत्यापित लाइब्रेरी में नहीं मिला, इसलिए जवाब नहीं दिया',
  thinking: 'कानून जाँचा जा रहा है…',
  serverDown: 'सर्वर से संपर्क नहीं हो पाया। वह शुरू हो रहा होगा। एक मिनट बाद पेज फिर से खोलें।',
  sendFailed: 'संदेश नहीं भेजा जा सका। कृपया फिर से कोशिश करें।',
  inForce: 'लागू',
  repealed: (until) => `निरस्त${until ? ` (${until} तक लागू)` : ''}`,
  verified: (date) => `पाठ सत्यापित${date ? ` ${date}` : ''}`,
  pendingReview: 'पाठ की कानूनी समीक्षा बाकी',
  replacedBy: 'इसकी जगह',
  showText: 'आधिकारिक पाठ देखें (अंग्रेज़ी)',
  hideText: 'आधिकारिक पाठ छिपाएँ',
  officialSource: 'आधिकारिक स्रोत',
  sources: 'स्रोत',
  newChat: 'नई बातचीत',
  urgentBadge: 'आपात सहायता: 112',
  micLabel: 'अपना सवाल बोलें',
  micStopLabel: 'सुनना बंद करें',
  listening: 'सुन रहा हूँ… अब बोलें। भेजने से पहले टेक्स्ट जाँच लें।',
  micDenied: 'माइक्रोफ़ोन की अनुमति बंद है। ब्राउज़र सेटिंग में अनुमति दें, या टाइप करें।',
  micError: 'आवाज़ समझ नहीं आई। फिर से बोलें, या अपना सवाल टाइप करें।',
  voiceNote: 'आपका ब्राउज़र आवाज़ को टेक्स्ट में बदलता है (Chrome में Google)।',
  aiExplanationLabel: 'AI द्वारा समझाया गया। हर उद्धरण जाँचा गया है; नीचे आधिकारिक पाठ पढ़ें।',
  officialQuotationLabel: 'कानून का आधिकारिक पाठ, सीधे उद्धृत',
  quotedText: 'आधिकारिक पाठ से उद्धरण',
  inForceSince: (date) => `${date} से लागू`,
  feedbackPrompt: 'क्या यह जवाब सही था?',
  feedback: {
    helpful: 'मददगार',
    not_helpful: 'मददगार नहीं',
    incorrect_citation: 'गलत स्रोत',
    incorrect_explanation: 'गलत व्याख्या',
  },
  feedbackThanks: 'धन्यवाद। आपकी प्रतिक्रिया दर्ज हो गई।',
  rateLimited: 'कम समय में बहुत सारे संदेश। कृपया एक मिनट रुककर फिर कोशिश करें।',
}

const te: Strings = {
  heroTitle: 'మీ హక్కులను సులభమైన భాషలో తెలుసుకోండి',
  heroSubtitle: 'తెలుగు, హిందీ లేదా ఆంగ్లంలో న్యాయ ప్రశ్న అడగండి. ప్రతి సమాధానం అది ఏ చట్టం నుండి వచ్చిందో చూపిస్తుంది.',
  trust: [
    ['📜', 'సమాధానాలు అధికారిక చట్ట పాఠం నుండే'],
    ['✅', 'ప్రతి ఉల్లేఖనం మూలంతో సరిచూడబడుతుంది'],
    ['🛑', 'తెలియకపోతే స్పష్టంగా చెబుతుంది'],
  ],
  tryAsking: 'ఇలా అడిగి చూడండి',
  starters: [
    'రాజ్యాంగంలోని ఆర్టికల్ 21 దేనిని రక్షిస్తుంది?',
    'నేను కొన్న ఫోన్ పాడైంది, దుకాణదారుడు రీఫండ్ ఇవ్వడం లేదు. నేను ఏమి చేయాలి?',
    'IPC సెక్షన్ 302 స్థానంలో BNS లో ఏమి వచ్చింది?',
    'పోలీసులు అరెస్టు చేస్తే నా హక్కులు ఏమిటి?',
  ],
  placeholder: 'మీ హక్కులు, నోటీసు లేదా చట్టం గురించి అడగండి…',
  send: 'పంపండి',
  disclaimer: 'ఇది సమాచారం మాత్రమే, న్యాయ సలహా కాదు. సమాధానాలను న్యాయవాది సమీక్షించలేదు.',
  notAffiliated: 'స్వతంత్ర ప్రాజెక్ట్. భారత ప్రభుత్వంతో సంబంధం లేదు.',
  betaNote: 'బీటా: తెలుగు అనువాదం యంత్రం ద్వారా తయారైంది. అధికారిక చట్ట పాఠం ఆంగ్లంలో చూపబడుతుంది.',
  declined: 'ధృవీకరించిన గ్రంథాలయంలో లేదు, కాబట్టి సమాధానం ఇవ్వలేదు',
  thinking: 'చట్టాన్ని పరిశీలిస్తోంది…',
  serverDown: 'సర్వర్‌ను చేరుకోలేకపోయాం. అది ప్రారంభమవుతూ ఉండవచ్చు. ఒక నిమిషం తర్వాత పేజీని మళ్లీ తెరవండి.',
  sendFailed: 'సందేశం పంపడం సాధ్యం కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
  inForce: 'అమలులో ఉంది',
  repealed: (until) => `రద్దు చేయబడింది${until ? ` (${until} వరకు అమలులో)` : ''}`,
  verified: (date) => `పాఠం ధృవీకరించబడింది${date ? ` ${date}` : ''}`,
  pendingReview: 'పాఠం న్యాయ సమీక్ష పెండింగ్‌లో ఉంది',
  replacedBy: 'దీని స్థానంలో',
  showText: 'అధికారిక పాఠం చూపించు (ఆంగ్లం)',
  hideText: 'అధికారిక పాఠం దాచు',
  officialSource: 'అధికారిక మూలం',
  sources: 'మూలాలు',
  newChat: 'కొత్త సంభాషణ',
  urgentBadge: 'అత్యవసర సహాయం: 112',
  micLabel: 'మీ ప్రశ్నను మాట్లాడండి',
  micStopLabel: 'వినడం ఆపు',
  listening: 'వింటోంది… ఇప్పుడు మాట్లాడండి. పంపే ముందు టెక్స్ట్‌ను సరిచూసుకోండి.',
  micDenied: 'మైక్రోఫోన్ అనుమతి నిలిపివేయబడింది. బ్రౌజర్ సెట్టింగ్‌లలో అనుమతించండి, లేదా టైప్ చేయండి.',
  micError: 'మాట వినబడలేదు. మళ్లీ ప్రయత్నించండి, లేదా మీ ప్రశ్నను టైప్ చేయండి.',
  voiceNote: 'మీ బ్రౌజర్ మాటను టెక్స్ట్‌గా మారుస్తుంది (Chromeలో Google).',
  aiExplanationLabel: 'AI వివరణ. ప్రతి ఉల్లేఖనం సరిచూడబడింది; కింద అధికారిక పాఠం చదవండి.',
  officialQuotationLabel: 'చట్టం యొక్క అధికారిక పాఠం, నేరుగా ఉల్లేఖించబడింది',
  quotedText: 'అధికారిక పాఠం నుండి ఉల్లేఖనం',
  inForceSince: (date) => `${date} నుండి అమలులో ఉంది`,
  feedbackPrompt: 'ఈ సమాధానం సరైనదేనా?',
  feedback: {
    helpful: 'ఉపయోగపడింది',
    not_helpful: 'ఉపయోగపడలేదు',
    incorrect_citation: 'తప్పు మూలం',
    incorrect_explanation: 'తప్పు వివరణ',
  },
  feedbackThanks: 'ధన్యవాదాలు. మీ అభిప్రాయం నమోదైంది.',
  rateLimited: 'తక్కువ సమయంలో చాలా సందేశాలు. దయచేసి ఒక నిమిషం ఆగి మళ్లీ ప్రయత్నించండి.',
}

export const STRINGS: Record<Lang, Strings> = { en, hi, te }

export function initialLang(): Lang {
  const saved = localStorage.getItem('vidhiverse_lang')
  if (saved === 'en' || saved === 'hi' || saved === 'te') return saved
  const browser = navigator.language.slice(0, 2)
  return browser === 'hi' || browser === 'te' ? browser : 'en'
}
