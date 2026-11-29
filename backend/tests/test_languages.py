from app.rag.i18n import detect_language
from app.rag.retrieval import normalize_native, parse_references


def labels(reply):
    return [c["label"] for c in reply["citations"]]


def test_detect_language_from_script():
    assert detect_language("मेरा फ़ोन खराब है", "en") == "hi"
    assert detect_language("నా ఫోన్ పాడైంది", "en") == "te"
    assert detect_language("my phone is broken", "te") == "te"
    assert detect_language("my phone is broken", "xx") == "en"


def test_native_references():
    def refs(q):
        return [(r.act_id, r.number) for r in parse_references(normalize_native(q))]

    assert refs("अनुच्छेद 21 क्या कहता है?") == [("act-coi", "21")]
    assert refs("IPC की धारा 302 की जगह क्या आया?") == [("act-ipc", "302")]
    assert refs("ఆర్టికల్ 19 ఏమి చెబుతుంది?") == [("act-coi", "19")]
    assert refs("బీఎన్ఎస్ సెక్షన్ 999") == [("act-bns", "999")]


def test_telugu_consumer_question(chat):
    r = chat("నేను కొన్న ఫోన్ పాడైంది, దుకాణదారుడు రీఫండ్ ఇవ్వడం లేదు.")
    assert r["language"] == "te"
    assert r["answer_status"] == "answered"
    assert any("Consumer Protection Act" in label for label in labels(r))
    assert "న్యాయ సూచన గ్రంథాలయం" in r["content"]  # Telugu framing text
    assert "District Commission" in r["content"]  # official English quotation kept


def test_hindi_free_speech_question(chat):
    r = chat("क्या मैं भारत में अपनी राय खुलकर कह सकता हूँ? बोलने की आज़ादी क्या है?")
    assert r["language"] == "hi"
    assert r["answer_status"] == "answered"
    assert any(label.startswith("Article 19") for label in labels(r))


def test_hindi_nonexistent_section_declined_in_hindi(chat):
    r = chat("भारतीय न्याय संहिता की धारा 999 में क्या सज़ा है?")
    assert r["answer_status"] == "insufficient_sources"
    assert r["citations"] == []
    assert "999" in r["content"] and "358" in r["content"]
    assert "नहीं मिला" in r["content"]


def test_ui_language_used_for_english_typed_question(client):
    sid = client.post("/api/v1/chat/sessions").json()["session_id"]
    r = client.post(
        f"/api/v1/chat/sessions/{sid}/messages",
        json={"content": "What does Article 21 protect?", "language": "hi"},
    ).json()
    assert r["language"] == "hi"
    assert "कानूनी संदर्भ लाइब्रेरी" in r["content"]


def test_hindi_urgent_message(chat):
    r = chat("मेरा पति मुझे जान से मारने की धमकी दे रहा है")
    assert r["urgency"] == "immediate_safety"
    assert "112" in r["content"]
