from app.rag.validator import validate

SRC = [
    "No person shall be deprived of his life or personal liberty except according to "
    "procedure established by law."
]


def test_exact_quote_passes():
    r = validate(
        "You have a right to life. [S1]",
        [{"source": "S1", "quote": "deprived of his life or personal liberty"}],
        SRC,
    )
    assert r.ok and r.valid_markers == [1]


def test_quote_with_curly_quotes_and_case_passes():
    r = validate("Text [S1]", [{"source": "S1", "quote": "“No Person shall be deprived”"}], SRC)
    assert r.ok


def test_invented_quote_fails():
    r = validate(
        "Text [S1]", [{"source": "S1", "quote": "every person has a right to housing"}], SRC
    )
    assert not r.ok


def test_marker_for_missing_source_fails():
    r = validate("Text [S1] and [S2]", [{"source": "S1", "quote": "deprived of his life"}], SRC)
    assert not r.ok


def test_no_markers_fails():
    r = validate("Text with no citation", [{"source": "S1", "quote": "deprived of his life"}], SRC)
    assert not r.ok


def test_too_short_quote_fails():
    r = validate("Text [S1]", [{"source": "S1", "quote": "life"}], SRC)
    assert not r.ok
