"""Questions users actually asked during testing (2026-11-29)."""

import pytest


def labels(reply):
    return [c["label"] for c in reply["citations"]]


@pytest.mark.parametrize(
    "question",
    [
        # English, typed: "proceed" used to match "procedure"/"proceedings" (Articles 21, 32)
        "someone taken money from me, they kept IP will i get money from them or not how can i proceed with law?",
        # Telugu, spoken: same question (money recovery / insolvency petition)
        "కొంతమంది నా దగ్గర డబ్బులు తీసుకొని తర్వాత నేను డబ్బులు అడిగినప్పుడు ఆ డబ్బులు తిరిగి ఇవ్వకుండా "
        "ఐపీ పెట్టారు నేను వాళ్ళ దగ్గర నుంచి డబ్బులు ఎలా రాబట్టగలను ఆ న్యాయపరమైన గా ఎలానేమో వారిని ఇవ్వగలను",
    ],
)
def test_out_of_library_questions_decline_with_legal_aid_pointer(chat, question):
    r = chat(question)
    assert r["answer_status"] == "insufficient_sources", labels(r)
    assert r["citations"] == []
    assert any(w in r["content"] for w in ("Legal Services Authority", "ప్రాధికార సంస్థ", "विधिक सेवा"))


def test_procedure_word_does_not_pull_in_article_21():
    from app.rag.retrieval import query_terms

    assert "proceed" not in query_terms("how can i proceed with law")


def test_real_procedure_questions_still_work(chat):
    r = chat("Can the police arrest me without telling me the grounds?")
    assert any("Article 22" in x for x in labels(r))


def test_hours_question_still_finds_article_22(chat):
    r = chat("Can the police keep me for more than 24 hours without a magistrate?")
    assert any("Article 22" in x for x in labels(r))
