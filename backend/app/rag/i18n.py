"""Fixed answer texts in English, Hindi and Telugu, and language detection.

Hindi and Telugu texts are machine-drafted and shown under a "beta" label in the
UI until a native speaker reviews them (D-25). Official legal text is always
shown in English: quotations are validated against it.
"""

import re

LANGUAGES = ("en", "hi", "te")
LANGUAGE_NAMES = {"en": "English", "hi": "Hindi", "te": "Telugu"}

_DEVANAGARI = re.compile(r"[ऀ-ॿ]")
_TELUGU = re.compile(r"[ఀ-౿]")


def detect_language(question: str, requested: str) -> str:
    """The script the user actually typed in wins over the UI setting."""
    if _TELUGU.search(question):
        return "te"
    if _DEVANAGARI.search(question):
        return "hi"
    return requested if requested in LANGUAGES else "en"


TEXTS: dict[str, dict[str, str]] = {
    "disclaimer": {
        "en": "This is general legal information from the sources shown, not legal advice. "
        "For your specific situation, consult a lawyer or your District Legal Services Authority.",
        "hi": "यह ऊपर दिखाए गए स्रोतों से सामान्य कानूनी जानकारी है, कानूनी सलाह नहीं। "
        "अपनी स्थिति के लिए किसी वकील या अपने ज़िला विधिक सेवा प्राधिकरण से संपर्क करें।",
        "te": "ఇది పైన చూపిన మూలాల నుండి సాధారణ న్యాయ సమాచారం మాత్రమే, న్యాయ సలహా కాదు. "
        "మీ పరిస్థితి కోసం న్యాయవాదిని లేదా మీ జిల్లా న్యాయ సేవల ప్రాధికార సంస్థను సంప్రదించండి.",
    },
    "urgent": {
        "en": "If you or someone else is in immediate danger, call 112 (India's emergency number) now.",
        "hi": "अगर आप या कोई और तुरंत ख़तरे में है, तो अभी 112 (भारत का आपातकालीन नंबर) पर कॉल करें।",
        "te": "మీరు లేదా మరెవరైనా తక్షణ ప్రమాదంలో ఉంటే, వెంటనే 112 (భారత అత్యవసర నంబర్)కు కాల్ చేయండి.",
    },
    "extractive_header": {
        "en": "Here is what the law in our verified library says:",
        "hi": "हमारी सत्यापित लाइब्रेरी में कानून यह कहता है (आधिकारिक पाठ अंग्रेज़ी में है):",
        "te": "మా ధృవీకరించిన గ్రంథాలయంలోని చట్టం ఇలా చెబుతోంది (అధికారిక పాఠం ఆంగ్లంలో ఉంది):",
    },
    "repealed": {"en": "repealed", "hi": "निरस्त", "te": "రద్దు చేయబడింది"},
    "now": {"en": "now", "hi": "अब", "te": "ఇప్పుడు"},
    "not_found": {
        "en": "I could not find {unit} {number} of the {act} in our verified library.",
        "hi": "हमारी सत्यापित लाइब्रेरी में {act} का {unit} {number} नहीं मिला।",
        "te": "మా ధృవీకరించిన గ్రంథాలయంలో {act} యొక్క {unit} {number} కనబడలేదు.",
    },
    "ends_at": {
        "en": "The {act} as enacted ends at {unit} {max}.",
        "hi": "{act} में कुल {unit} {max} तक ही हैं।",
        "te": "{act} {unit} {max}తో ముగుస్తుంది.",
    },
    "wont_describe": {
        "en": "I won't describe what it says, because I can only answer from verified legal text. "
        "Please check the section number, or ask about the topic in your own words.",
        "hi": "मैं केवल सत्यापित कानूनी पाठ से ही जवाब देता हूँ, इसलिए इसके बारे में अनुमान नहीं लगाऊँगा। "
        "कृपया धारा संख्या जाँचें, या अपने शब्दों में विषय के बारे में पूछें।",
        "te": "నేను ధృవీకరించిన చట్ట పాఠం నుండి మాత్రమే సమాధానం ఇస్తాను, కాబట్టి దీని గురించి ఊహించి చెప్పను. "
        "దయచేసి సెక్షన్ నంబర్‌ను సరిచూసుకోండి, లేదా విషయాన్ని మీ మాటల్లో అడగండి.",
    },
    "no_sources": {
        "en": "I couldn't find anything in our verified library that answers this, so I won't guess. "
        "Our library currently covers selected fundamental rights in the Constitution, consumer "
        "complaints under the Consumer Protection Act, 2019, and some criminal provisions of the "
        "IPC and BNS. Try rephrasing, or mention the article or section if you know it.",
        "hi": "हमारी सत्यापित लाइब्रेरी में इसका जवाब नहीं मिला, इसलिए मैं अनुमान नहीं लगाऊँगा। "
        "अभी लाइब्रेरी में संविधान के कुछ मौलिक अधिकार, उपभोक्ता संरक्षण अधिनियम, 2019 के तहत "
        "शिकायत, और IPC व BNS के कुछ आपराधिक प्रावधान हैं। सवाल दूसरे शब्दों में पूछें, या "
        "अनुच्छेद/धारा संख्या बताएँ।",
        "te": "మా ధృవీకరించిన గ్రంథాలయంలో దీనికి సమాధానం దొరకలేదు, కాబట్టి నేను ఊహించి చెప్పను. "
        "ప్రస్తుతం గ్రంథాలయంలో రాజ్యాంగంలోని కొన్ని ప్రాథమిక హక్కులు, వినియోగదారుల రక్షణ చట్టం, "
        "2019 కింద ఫిర్యాదులు, IPC మరియు BNS లోని కొన్ని నేర నిబంధనలు ఉన్నాయి. ప్రశ్నను వేరే "
        "మాటల్లో అడగండి, లేదా ఆర్టికల్/సెక్షన్ నంబర్ చెప్పండి.",
    },
    "model_declined": {
        "en": "The sources I found don't answer this question, so I won't guess.",
        "hi": "मिले हुए स्रोत इस सवाल का जवाब नहीं देते, इसलिए मैं अनुमान नहीं लगाऊँगा।",
        "te": "దొరికిన మూలాలు ఈ ప్రశ్నకు సమాధానం ఇవ్వవు, కాబట్టి నేను ఊహించి చెప్పను.",
    },
}

UNIT_NAMES = {
    "Article": {"en": "Article", "hi": "अनुच्छेद", "te": "ఆర్టికల్"},
    "Section": {"en": "Section", "hi": "धारा", "te": "సెక్షన్"},
}

URGENT_NATIVE = re.compile(
    "आत्महत्या|जान से मार|मार डाल|घरेलू हिंसा|मारपीट|अपहरण|बलात्कार"
    "|ఆత్మహత్య|చంపేస్తా|చంపుతా|గృహ హింస|కొడుతున్నా|కిడ్నాప్|అత్యాచారం"
)


def t(key: str, lang: str, **kwargs: object) -> str:
    texts = TEXTS[key]
    return texts.get(lang, texts["en"]).format(**kwargs)


def unit_name(unit: str, lang: str) -> str:
    return UNIT_NAMES.get(unit, {}).get(lang, unit)
