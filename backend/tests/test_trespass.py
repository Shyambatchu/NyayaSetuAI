"""Criminal trespass (BNS 329, formerly IPC 441/447), added 2026-11-29 after a user's
spoken Telugu question about land encroachment was declined."""

import pytest


def labels(reply):
    return [c["label"] for c in reply["citations"]]


@pytest.mark.parametrize(
    "question,lang",
    [
        ("ఒక వ్యక్తి తప్పుడుగా నా స్థలంలో ఆక్రమించాడు దీనినేను అలాగా ఎదుర్కోవాలి", "te"),
        ("किसी ने मेरी ज़मीन पर कब्ज़ा कर लिया है, मैं क्या करूँ?", "hi"),
        ("Someone has wrongly occupied my land. What can I do?", "en"),
        ("My neighbour trespassed into my house", "en"),
    ],
)
def test_encroachment_questions_find_current_trespass_law(chat, question, lang):
    r = chat(question)
    assert r["answer_status"] == "answered", r["content"][:200]
    assert r["language"] == lang
    ls = labels(r)
    assert any("Section 329(1), Bharatiya Nyaya Sanhita" in x for x in ls), ls
    assert not any("Indian Penal Code" in x for x in ls), ls  # today's law only


def test_trespass_punishment_current_law():
    from app.rag.retrieval import parse_references

    assert [(x.act_id, x.number) for x in parse_references("BNS section 329")] == [("act-bns", "329")]


def test_trespass_punishment_question(chat):
    r = chat("What is the punishment for criminal trespass?")
    ls = labels(r)
    assert any("Section 329(3), Bharatiya Nyaya Sanhita" in x for x in ls), ls


def test_trespass_before_july_2024_uses_ipc_with_note(chat):
    r = chat("Someone trespassed into my house in March 2024")
    ls = labels(r)
    assert any("Section 441, Indian Penal Code" in x for x in ls), ls
    assert any("Section 329(1), Bharatiya Nyaya Sanhita" in x for x in ls), ls
    assert "depends on when the conduct took place" in r["content"]


def test_ipc_447_maps_to_bns_329_3(chat):
    r = chat("What replaced IPC Section 447?")
    ls = labels(r)
    assert ls[0].startswith("Section 447, Indian Penal Code")
    assert "Section 329(3), Bharatiya Nyaya Sanhita, 2023" in ls


@pytest.mark.parametrize(
    "question",
    ["मेरी ज़मीन की रजिस्ट्री कैसे होती है", "నా భూమి రిజిస్ట్రేషన్ ఎలా చేయాలి"],
)
def test_land_words_alone_do_not_match_trespass(chat, question):
    r = chat(question)
    assert r["answer_status"] == "insufficient_sources", labels(r)
