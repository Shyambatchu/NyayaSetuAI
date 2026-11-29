from datetime import date

from app.rag.retrieval import parse_law_as_of, parse_references


def refs(q):
    return [(r.act_id, r.number) for r in parse_references(q)]


def test_parse_references():
    assert refs("What does Article 21 of the Constitution protect?") == [("act-coi", "21")]
    assert refs("What replaced IPC Section 302 in the BNS?") == [("act-ipc", "302")]
    assert refs("punishment under Section 999 of the Bharatiya Nyaya Sanhita") == [
        ("act-bns", "999")
    ]
    assert refs("what is 420 ipc") == [("act-ipc", "420")]
    assert refs("article 21a") == [("act-coi", "21A")]
    assert refs("Can I express my opinions freely?") == []


def test_law_as_of():
    today = date(2026, 11, 28)
    assert parse_law_as_of("I was cheated in March 2024", today) == "2024-03-15"
    assert parse_law_as_of("What is the punishment for murder?", today) == "2026-11-28"


def test_section_pairs_with_nearest_act_name():
    from app.rag.retrieval import normalize_native

    def r(q):
        return [(x.act_id, x.number) for x in parse_references(normalize_native(q))]

    assert r("IPC की धारा 302 की जगह BNS में क्या आया?") == [("act-ipc", "302")]
    assert r("what is in section 103 of the new bns law") == [("act-bns", "103")]
