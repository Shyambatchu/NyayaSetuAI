"""Questions as speech recognition writes them: English legal words in Devanagari or
Telugu script, spelled-out abbreviations, no punctuation."""

import pytest


def labels(reply):
    return [c["label"] for c in reply["citations"]]


@pytest.mark.parametrize(
    "question,expected",
    [
        ("मुझे कंज्यूमर कंप्लेंट कैसे करनी है", "Consumer Protection Act"),
        ("मेरा मोबाइल डिफेक्टिव है दुकानदार रिफंड नहीं दे रहा", "Consumer Protection Act"),
        ("आई पी सी 302 क्या है", "Section 302, Indian Penal Code"),
        ("बी एन एस सेक्शन 103 में क्या लिखा है", "Section 103(1), Bharatiya Nyaya Sanhita"),
        ("पुलिस ने मुझे अरेस्ट कर लिया मेरे क्या अधिकार हैं", "Article 22"),
        ("फ्रीडम ऑफ स्पीच क्या है", "Article 19"),
        ("मर्डर की सजा क्या है", "Bharatiya Nyaya Sanhita"),
        ("కన్స్యూమర్ కంప్లైంట్ ఎలా చేయాలి", "Consumer Protection Act"),
        ("నా మొబైల్ డిఫెక్టివ్ షాప్ వాళ్ళు రిఫండ్ ఇవ్వట్లేదు", "Consumer Protection Act"),
        ("ఐ పి సి 420 అంటే ఏమిటి", "Section 420, Indian Penal Code"),
        ("పోలీసులు నన్ను అరెస్ట్ చేశారు నా హక్కులు ఏమిటి", "Article 22"),
        ("ఫ్రీడమ్ ఆఫ్ స్పీచ్ అంటే ఏమిటి", "Article 19"),
        ("రాజ్యాంగంలో ఆర్టికల్ 21 ఏమి చెబుతుంది", "Article 21"),
    ],
)
def test_spoken_style_questions_find_the_right_law(chat, question, expected):
    r = chat(question)
    assert r["answer_status"] == "answered", r["content"][:200]
    assert any(expected in label for label in labels(r)), labels(r)


@pytest.mark.parametrize(
    "question",
    [
        "क्या फोन रिकॉर्ड करना ठीक है",
        "నా ఫోన్ కాల్ రికార్డ్ చేయవచ్చా",
        "पुलिस स्टेशन कहाँ है",
    ],
)
def test_generic_spoken_words_alone_do_not_match(chat, question):
    r = chat(question)
    assert r["answer_status"] == "insufficient_sources", labels(r)


def test_suggested_and_topic_questions_all_answer(chat):
    questions = [
        "How can I file a consumer complaint?",
        "What are my rights during an arrest?",
        "Is education free for children in India?",
        "Can I express my opinions freely?",
        "उपभोक्ता शिकायत कैसे दर्ज करूँ?",
        "गिरफ्तारी के दौरान मेरे क्या अधिकार हैं?",
        "क्या भारत में बच्चों की शिक्षा मुफ्त है?",
        "क्या मैं अपनी राय खुलकर कह सकता हूँ?",
        "వినియోగదారు ఫిర్యాదు ఎలా చేయాలి?",
        "అరెస్టు సమయంలో నా హక్కులు ఏమిటి?",
        "భారతదేశంలో పిల్లలకు విద్య ఉచితమా?",
        "భావ ప్రకటన స్వేచ్ఛ అంటే ఏమిటి?",
    ]
    for q in questions:
        r = chat(q)
        assert r["answer_status"] == "answered", (q, r["content"][:160])
