export type Lang = 'en' | 'hi' | 'te'

export const LANGS: { code: Lang; label: string; short: string; htmlLang: string }[] = [
  { code: 'en', label: 'English', short: 'EN', htmlLang: 'en' },
  { code: 'hi', label: 'हिंदी', short: 'हिं', htmlLang: 'hi' },
  { code: 'te', label: 'తెలుగు', short: 'తె', htmlLang: 'te' },
]

export type Topic = { key: 'constitution' | 'criminal' | 'consumer'; label: string; question: string }

type Strings = {
  welcomeTitle: string
  welcomeIntro: string
  trust: [string, string][]
  suggestedHeading: string
  suggested: string[]
  topicsHeading: string
  topics: Topic[]
  welcomePlaceholder: string
  placeholder: string
  send: string
  disclaimer: string
  notAffiliated: string
  betaNote: string
  declined: string
  thinking: string
  serverDown: string
  sendFailed: string
  retry: string
  repealed: (until: string | null) => string
  verified: (date: string | null) => string
  pendingReview: string
  replacedBy: string
  showText: string
  hideText: string
  officialSource: string
  sources: string
  sourcesTitle: string
  sourcesEmpty: string
  viewSources: string
  newChat: string
  recentChats: string
  noRecent: string
  savedNote: string
  clearChats: string
  clearConfirm: string
  menu: string
  closeMenu: string
  you: string
  assistant: string
  urgentBadge: string
  micLabel: string
  micStopLabel: string
  listening: string
  micDenied: string
  micError: string
  voiceNote: string
  aiExplanationLabel: string
  officialQuotationLabel: string
  sourceLanguageNote: string
  quotedText: string
  inForceSince: (date: string) => string
  feedbackPrompt: string
  feedback: { helpful: string; not_helpful: string; incorrect_citation: string; incorrect_explanation: string }
  feedbackThanks: string
  rateLimited: string
  readAloudOn: string
  readAloudOff: string
  listen: string
  stopListening: string
  noVoice: string
}

const en: Strings = {
  welcomeTitle: 'Understand your rights. Know where you stand.',
  welcomeIntro:
    'VidhiVerse AI explains Indian law in plain language and shows the exact legal text behind every answer, so you can check it yourself.',
  trust: [
    ['book', 'Answers only from its legal reference library'],
    ['check', 'Every quote checked against the source text'],
    ['stop', 'Says so when it doesn’t know'],
  ],
  suggestedHeading: 'Try asking',
  suggested: [
    'How can I file a consumer complaint?',
    'What are my rights during an arrest?',
    'Is education free for children in India?',
    'Can I express my opinions freely?',
  ],
  topicsHeading: 'Explore topics',
  topics: [
    { key: 'constitution', label: 'Constitution', question: 'What does Article 21 of the Constitution protect?' },
    { key: 'criminal', label: 'Criminal law', question: 'What replaced IPC Section 302 in the BNS?' },
    {
      key: 'consumer',
      label: 'Consumer rights',
      question: 'The phone I bought is defective and the shop won’t refund me. What can I do?',
    },
  ],
  welcomePlaceholder: 'Ask anything about your legal rights…',
  placeholder: 'Ask a follow-up or a new question…',
  send: 'Send',
  disclaimer: 'Information, not legal advice. Answers are not reviewed by a lawyer.',
  notAffiliated: 'Independent project. Not affiliated with the Government of India.',
  betaNote: '',
  declined: 'Not in our legal reference library, so no answer was given',
  thinking: 'Checking the law…',
  serverDown: 'Could not reach the server. It may be waking up; please try again in a minute.',
  sendFailed: 'The message could not be sent. Please try again.',
  retry: 'Try again',
  repealed: (until) => `Repealed${until ? ` (in force until ${until})` : ''}`,
  verified: (date) => `Text verified${date ? ` ${date}` : ''}`,
  pendingReview: 'Text pending legal review',
  replacedBy: 'Replaced by',
  showText: 'Show full source text',
  hideText: 'Hide full source text',
  officialSource: 'Open source',
  sources: 'Sources',
  sourcesTitle: 'Sources for this answer',
  sourcesEmpty: 'The legal sources behind an answer appear here.',
  viewSources: 'Sources',
  newChat: 'New chat',
  recentChats: 'Recent chats',
  noRecent: 'Your conversations appear here.',
  savedNote: 'Saved only on this device for 7 days (last 10 chats).',
  clearChats: 'Clear chats',
  clearConfirm: 'Delete all saved chats from this device? This cannot be undone.',
  menu: 'Open menu',
  closeMenu: 'Close menu',
  you: 'You',
  assistant: 'VidhiVerse AI',
  urgentBadge: 'Emergency help: call 112',
  micLabel: 'Speak your question',
  micStopLabel: 'Stop listening',
  listening: 'Listening… speak now. Check the text before sending.',
  micDenied: 'Microphone access is blocked. Allow it in your browser settings, or type instead.',
  micError: 'Couldn’t hear that. Please try again, or type your question.',
  voiceNote: 'Your browser converts speech to text (Chrome uses Google).',
  aiExplanationLabel: 'AI explanation · every citation checked against the source text',
  officialQuotationLabel: 'Source text, quoted directly',
  sourceLanguageNote: '',
  quotedText: 'Quoted source text',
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
  readAloudOn: 'Read answers aloud: on',
  readAloudOff: 'Read answers aloud: off',
  listen: 'Listen',
  stopListening: 'Stop',
  noVoice: 'This device has no voice for this language',
}

const hi: Strings = {
  welcomeTitle: 'अपने अधिकार समझें। जानें आप कहाँ खड़े हैं।',
  welcomeIntro:
    'VidhiVerse AI भारतीय कानून को आसान भाषा में समझाता है और हर जवाब के पीछे का असली कानूनी पाठ दिखाता है, ताकि आप खुद जाँच सकें।',
  trust: [
    ['book', 'जवाब सिर्फ़ इसकी कानूनी संदर्भ लाइब्रेरी से'],
    ['check', 'हर उद्धरण स्रोत पाठ से मिलाकर जाँचा जाता है'],
    ['stop', 'पता न हो तो साफ़ बताता है'],
  ],
  suggestedHeading: 'ये पूछकर देखें',
  suggested: [
    'उपभोक्ता शिकायत कैसे दर्ज करूँ?',
    'गिरफ्तारी के दौरान मेरे क्या अधिकार हैं?',
    'क्या भारत में बच्चों की शिक्षा मुफ्त है?',
    'क्या मैं अपनी राय खुलकर कह सकता हूँ?',
  ],
  topicsHeading: 'विषय देखें',
  topics: [
    { key: 'constitution', label: 'संविधान', question: 'संविधान का अनुच्छेद 21 क्या सुरक्षा देता है?' },
    { key: 'criminal', label: 'आपराधिक कानून', question: 'IPC की धारा 302 की जगह BNS में क्या आया?' },
    {
      key: 'consumer',
      label: 'उपभोक्ता अधिकार',
      question: 'मेरा खरीदा हुआ फ़ोन खराब है और दुकानदार रिफंड नहीं दे रहा। मैं क्या करूँ?',
    },
  ],
  welcomePlaceholder: 'अपने कानूनी अधिकारों के बारे में कुछ भी पूछें…',
  placeholder: 'आगे का सवाल या नया सवाल पूछें…',
  send: 'भेजें',
  disclaimer: 'यह जानकारी है, कानूनी सलाह नहीं। जवाबों की समीक्षा वकील ने नहीं की है।',
  notAffiliated: 'स्वतंत्र परियोजना। भारत सरकार से संबद्ध नहीं।',
  betaNote: 'बीटा: हिंदी अनुवाद मशीन द्वारा तैयार है। कानूनी पाठ मूल अंग्रेज़ी में दिखाया जाता है।',
  declined: 'कानूनी संदर्भ लाइब्रेरी में नहीं मिला, इसलिए जवाब नहीं दिया',
  thinking: 'कानून जाँचा जा रहा है…',
  serverDown: 'सर्वर से संपर्क नहीं हो पाया। वह शुरू हो रहा होगा; एक मिनट बाद फिर कोशिश करें।',
  sendFailed: 'संदेश नहीं भेजा जा सका। कृपया फिर से कोशिश करें।',
  retry: 'फिर कोशिश करें',
  repealed: (until) => `निरस्त${until ? ` (${until} तक लागू)` : ''}`,
  verified: (date) => `पाठ सत्यापित${date ? ` ${date}` : ''}`,
  pendingReview: 'पाठ की कानूनी समीक्षा बाकी',
  replacedBy: 'इसकी जगह',
  showText: 'पूरा स्रोत पाठ देखें (अंग्रेज़ी)',
  hideText: 'पूरा स्रोत पाठ छिपाएँ',
  officialSource: 'स्रोत खोलें',
  sources: 'स्रोत',
  sourcesTitle: 'इस जवाब के स्रोत',
  sourcesEmpty: 'जवाब के पीछे के कानूनी स्रोत यहाँ दिखते हैं।',
  viewSources: 'स्रोत',
  newChat: 'नई बातचीत',
  recentChats: 'हाल की बातचीत',
  noRecent: 'आपकी बातचीत यहाँ दिखेगी।',
  savedNote: 'सिर्फ़ इसी डिवाइस पर 7 दिन तक सहेजी जाती है (पिछली 10 बातचीत)।',
  clearChats: 'बातचीत मिटाएँ',
  clearConfirm: 'इस डिवाइस से सहेजी गई सारी बातचीत मिटा दें? यह वापस नहीं होगा।',
  menu: 'मेनू खोलें',
  closeMenu: 'मेनू बंद करें',
  you: 'आप',
  assistant: 'VidhiVerse AI',
  urgentBadge: 'आपात सहायता: 112 पर कॉल करें',
  micLabel: 'अपना सवाल बोलें',
  micStopLabel: 'सुनना बंद करें',
  listening: 'सुन रहा हूँ… अब बोलें। भेजने से पहले टेक्स्ट जाँच लें।',
  micDenied: 'माइक्रोफ़ोन की अनुमति बंद है। ब्राउज़र सेटिंग में अनुमति दें, या टाइप करें।',
  micError: 'आवाज़ समझ नहीं आई। फिर से बोलें, या अपना सवाल टाइप करें।',
  voiceNote: 'आपका ब्राउज़र आवाज़ को टेक्स्ट में बदलता है (Chrome में Google)।',
  aiExplanationLabel: 'AI व्याख्या · हर उद्धरण स्रोत पाठ से जाँचा गया',
  officialQuotationLabel: 'स्रोत पाठ, सीधे उद्धृत',
  sourceLanguageNote: 'व्याख्या हिंदी में है; उद्धृत कानूनी पाठ मूल अंग्रेज़ी स्रोत से है।',
  quotedText: 'मूल स्रोत पाठ (अंग्रेज़ी)',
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
  readAloudOn: 'जवाब बोलकर सुनाएँ: चालू',
  readAloudOff: 'जवाब बोलकर सुनाएँ: बंद',
  listen: 'सुनें',
  stopListening: 'रोकें',
  noVoice: 'इस डिवाइस पर इस भाषा की आवाज़ उपलब्ध नहीं है',
}

const te: Strings = {
  welcomeTitle: 'మీ హక్కులను అర్థం చేసుకోండి. మీ స్థితిని తెలుసుకోండి.',
  welcomeIntro:
    'VidhiVerse AI భారతీయ చట్టాన్ని సులభమైన భాషలో వివరిస్తుంది, ప్రతి సమాధానం వెనుక ఉన్న అసలు చట్ట పాఠాన్ని చూపిస్తుంది, కాబట్టి మీరే సరిచూసుకోవచ్చు.',
  trust: [
    ['book', 'సమాధానాలు దాని న్యాయ సూచన గ్రంథాలయం నుండే'],
    ['check', 'ప్రతి ఉల్లేఖనం మూల పాఠంతో సరిచూడబడుతుంది'],
    ['stop', 'తెలియకపోతే స్పష్టంగా చెబుతుంది'],
  ],
  suggestedHeading: 'ఇలా అడిగి చూడండి',
  suggested: [
    'వినియోగదారు ఫిర్యాదు ఎలా చేయాలి?',
    'అరెస్టు సమయంలో నా హక్కులు ఏమిటి?',
    'భారతదేశంలో పిల్లలకు విద్య ఉచితమా?',
    'భావ ప్రకటన స్వేచ్ఛ అంటే ఏమిటి?',
  ],
  topicsHeading: 'అంశాలు చూడండి',
  topics: [
    { key: 'constitution', label: 'రాజ్యాంగం', question: 'రాజ్యాంగంలోని ఆర్టికల్ 21 దేనిని రక్షిస్తుంది?' },
    { key: 'criminal', label: 'నేర చట్టం', question: 'IPC సెక్షన్ 302 స్థానంలో BNS లో ఏమి వచ్చింది?' },
    {
      key: 'consumer',
      label: 'వినియోగదారుల హక్కులు',
      question: 'నేను కొన్న ఫోన్ పాడైంది, దుకాణదారుడు రీఫండ్ ఇవ్వడం లేదు. నేను ఏమి చేయాలి?',
    },
  ],
  welcomePlaceholder: 'మీ చట్టపరమైన హక్కుల గురించి ఏదైనా అడగండి…',
  placeholder: 'తదుపరి ప్రశ్న లేదా కొత్త ప్రశ్న అడగండి…',
  send: 'పంపండి',
  disclaimer: 'ఇది సమాచారం మాత్రమే, న్యాయ సలహా కాదు. సమాధానాలను న్యాయవాది సమీక్షించలేదు.',
  notAffiliated: 'స్వతంత్ర ప్రాజెక్ట్. భారత ప్రభుత్వంతో సంబంధం లేదు.',
  betaNote: 'బీటా: తెలుగు అనువాదం యంత్రం ద్వారా తయారైంది. చట్ట పాఠం అసలు ఆంగ్లంలో చూపబడుతుంది.',
  declined: 'న్యాయ సూచన గ్రంథాలయంలో లేదు, కాబట్టి సమాధానం ఇవ్వలేదు',
  thinking: 'చట్టాన్ని పరిశీలిస్తోంది…',
  serverDown: 'సర్వర్‌ను చేరుకోలేకపోయాం. అది ప్రారంభమవుతూ ఉండవచ్చు; ఒక నిమిషం తర్వాత మళ్లీ ప్రయత్నించండి.',
  sendFailed: 'సందేశం పంపడం సాధ్యం కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
  retry: 'మళ్లీ ప్రయత్నించు',
  repealed: (until) => `రద్దు చేయబడింది${until ? ` (${until} వరకు అమలులో)` : ''}`,
  verified: (date) => `పాఠం ధృవీకరించబడింది${date ? ` ${date}` : ''}`,
  pendingReview: 'పాఠం న్యాయ సమీక్ష పెండింగ్‌లో ఉంది',
  replacedBy: 'దీని స్థానంలో',
  showText: 'పూర్తి మూల పాఠం చూపించు (ఆంగ్లం)',
  hideText: 'పూర్తి మూల పాఠం దాచు',
  officialSource: 'మూలం తెరవండి',
  sources: 'మూలాలు',
  sourcesTitle: 'ఈ సమాధానానికి మూలాలు',
  sourcesEmpty: 'సమాధానం వెనుక ఉన్న చట్ట మూలాలు ఇక్కడ కనిపిస్తాయి.',
  viewSources: 'మూలాలు',
  newChat: 'కొత్త సంభాషణ',
  recentChats: 'ఇటీవలి సంభాషణలు',
  noRecent: 'మీ సంభాషణలు ఇక్కడ కనిపిస్తాయి.',
  savedNote: 'ఈ పరికరంలో మాత్రమే 7 రోజులు సేవ్ అవుతాయి (చివరి 10 సంభాషణలు).',
  clearChats: 'సంభాషణలు తొలగించు',
  clearConfirm: 'ఈ పరికరంలో సేవ్ అయిన అన్ని సంభాషణలను తొలగించాలా? దీన్ని తిరిగి పొందలేరు.',
  menu: 'మెనూ తెరవండి',
  closeMenu: 'మెనూ మూసివేయండి',
  you: 'మీరు',
  assistant: 'VidhiVerse AI',
  urgentBadge: 'అత్యవసర సహాయం: 112కు కాల్ చేయండి',
  micLabel: 'మీ ప్రశ్నను మాట్లాడండి',
  micStopLabel: 'వినడం ఆపు',
  listening: 'వింటోంది… ఇప్పుడు మాట్లాడండి. పంపే ముందు టెక్స్ట్‌ను సరిచూసుకోండి.',
  micDenied: 'మైక్రోఫోన్ అనుమతి నిలిపివేయబడింది. బ్రౌజర్ సెట్టింగ్‌లలో అనుమతించండి, లేదా టైప్ చేయండి.',
  micError: 'మాట వినబడలేదు. మళ్లీ ప్రయత్నించండి, లేదా మీ ప్రశ్నను టైప్ చేయండి.',
  voiceNote: 'మీ బ్రౌజర్ మాటను టెక్స్ట్‌గా మారుస్తుంది (Chromeలో Google).',
  aiExplanationLabel: 'AI వివరణ · ప్రతి ఉల్లేఖనం మూల పాఠంతో సరిచూడబడింది',
  officialQuotationLabel: 'మూల పాఠం, నేరుగా ఉల్లేఖించబడింది',
  sourceLanguageNote: 'వివరణ తెలుగులో ఉంది; ఉల్లేఖించిన చట్ట పాఠం అసలు ఆంగ్ల మూలం నుండి వచ్చింది.',
  quotedText: 'అసలు మూల పాఠం (ఆంగ్లం)',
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
  readAloudOn: 'సమాధానాలు చదివి వినిపించు: ఆన్',
  readAloudOff: 'సమాధానాలు చదివి వినిపించు: ఆఫ్',
  listen: 'వినండి',
  stopListening: 'ఆపు',
  noVoice: 'ఈ పరికరంలో ఈ భాషకు గొంతు అందుబాటులో లేదు',
}

export const STRINGS: Record<Lang, Strings> = { en, hi, te }
export type UiStrings = Strings

export function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('vidhiverse_lang')
    if (saved === 'en' || saved === 'hi' || saved === 'te') return saved
  } catch {
    // storage unavailable
  }
  const browser = navigator.language.slice(0, 2)
  return browser === 'hi' || browser === 'te' ? browser : 'en'
}
