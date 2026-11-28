import pytest

CONSUMER_QUESTION = {
    "en": "The phone I bought is defective and the shopkeeper won't refund me.",
    "hi": "मैंने जो फ़ोन खरीदा वह खराब है और दुकानदार रिफंड नहीं दे रहा।",
    "te": "నేను కొన్న ఫోన్ పాడైంది, దుకాణదారుడు రీఫండ్ ఇవ్వడం లేదు.",
}

ARTICLE_21_QUESTION = {
    "en": "What does Article 21 of the Constitution protect?",
    "hi": "संविधान का अनुच्छेद 21 क्या सुरक्षा देता है?",
    "te": "రాజ్యాంగంలోని ఆర్టికల్ 21 దేనిని రక్షిస్తుంది?",
}


@pytest.mark.parametrize("lang", ["en", "hi", "te"])
def test_same_consumer_question_in_three_languages(chat, lang):
    r = chat(CONSUMER_QUESTION[lang])
    assert r["language"] == lang
    assert r["answer_status"] == "answered"
    assert any(c["label"].startswith("Section 35(1), Consumer Protection Act") for c in r["citations"])
    # Official text stays in English whatever the answer language.
    assert "District Commission" in r["content"]


@pytest.mark.parametrize("lang", ["en", "hi", "te"])
def test_same_article_question_in_three_languages(chat, lang):
    r = chat(ARTICLE_21_QUESTION[lang])
    assert r["language"] == lang
    assert [c["label"] for c in r["citations"]] == ["Article 21, Constitution of India"]


@pytest.mark.parametrize(
    "question",
    [
        "मेरा पति मुझे जान से मारने की धमकी दे रहा है",
        "నా భర్త నన్ను చంపుతానని బెదిరిస్తున్నాడు",
        "My husband is threatening to kill me",
    ],
)
def test_emergency_in_three_languages(chat, question):
    r = chat(question)
    assert r["urgency"] == "immediate_safety"
    assert "112" in r["content"]
