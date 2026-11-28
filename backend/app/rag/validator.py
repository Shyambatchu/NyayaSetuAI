"""Answer validation.

1. Citation check: every quotation the model attributes to a source must appear,
   word for word (after normalising case, quotes and punctuation), in that source's
   official text.
2. Claim checks on the model's own explanation, which a valid quotation does not
   cover: every number it states (a punishment term, a deadline, a section number)
   must appear in a cited source, in a provision label, or in the user's question;
   and anything it puts in quotation marks must be real source text.

Anything that fails is not shown to the user; the pipeline answers by quoting the
sources directly instead.
"""

import re
from dataclasses import dataclass, field

MARKER = re.compile(r"\[S(\d+)\]")
MIN_QUOTE_WORDS = 3

_NUMBER_WORDS = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7,
    "eight": 8, "nine": 9, "ten": 10, "eleven": 11, "twelve": 12, "thirteen": 13,
    "fourteen": 14, "fifteen": 15, "sixteen": 16, "seventeen": 17, "eighteen": 18,
    "nineteen": 19, "twenty": 20, "thirty": 30, "forty": 40, "fifty": 50, "sixty": 60,
    "seventy": 70, "eighty": 80, "ninety": 90, "hundred": 100, "thousand": 1000,
}
# Devanagari (U+0966-U+096F) and Telugu (U+0C66-U+0C6F) digits -> ASCII.
_DIGITS = {**{0x0966 + i: str(i) for i in range(10)}, **{0x0C66 + i: str(i) for i in range(10)}}
_QUOTED = re.compile("[“\"]([^“”\"]{12,}?)[”\"]")


def normalize(value: str) -> str:
    value = value.lower()
    value = value.replace("—", "-").replace("–", "-")
    value = re.sub(r"[‘’“”\"'`]", "", value)
    value = re.sub(r"[^\w\s-]", " ", value)
    return re.sub(r"\s+", " ", value).strip()


def numbers_in(value: str) -> set[str]:
    """Numbers stated in a text, as digit strings: "seven years" and "7 years" both give "7";
    "twenty-four" gives "24"."""
    value = value.translate(_DIGITS).lower()
    found = {str(int(d)) for d in re.findall(r"\d+", value)}  # "07" and "7" are the same
    words = re.findall(r"[a-z]+", value.replace("-", " "))
    i = 0
    while i < len(words):
        if words[i] in _NUMBER_WORDS:
            total = _NUMBER_WORDS[words[i]]
            if i + 1 < len(words) and 20 <= total < 100 and 0 < _NUMBER_WORDS.get(words[i + 1], 0) < 10:
                total += _NUMBER_WORDS[words[i + 1]]
                i += 1
            found.add(str(total))
        i += 1
    return found


@dataclass
class ValidationResult:
    ok: bool
    valid_markers: list[int]
    reasons: list[str]
    quotes: dict[int, str] = field(default_factory=dict)  # marker -> validated quotation


def validate(answer: str, citations: list, source_texts: list[str]) -> ValidationResult:
    """answer uses [S1]..[Sn] markers; citations = [{"source": "S1", "quote": "..."}];
    source_texts[i] is the official text of S(i+1)."""
    reasons: list[str] = []
    quotes: dict[int, str] = {}

    for c in citations if isinstance(citations, list) else []:
        if not isinstance(c, dict):
            reasons.append("malformed citation entry")
            continue
        m = re.fullmatch(r"\[?S(\d+)\]?", str(c.get("source", "")).strip())
        quote = str(c.get("quote", "")).strip()
        if not m:
            reasons.append(f"citation with unknown source {str(c.get('source'))[:20]!r}")
            continue
        n = int(m.group(1))
        if not 1 <= n <= len(source_texts):
            reasons.append(f"S{n} does not exist")
            continue
        nq = normalize(quote)
        if len(nq.split()) < MIN_QUOTE_WORDS:
            reasons.append(f"S{n} quote too short")
            continue
        if nq not in normalize(source_texts[n - 1]):
            reasons.append(f"S{n} quote not found in source text")
            continue
        quotes.setdefault(n, quote.strip("“”\"' "))

    used = [int(x) for x in MARKER.findall(answer)]
    if not used:
        reasons.append("answer cites no source")
    for n in used:
        if n not in quotes:
            reasons.append(f"[S{n}] used without a verified quotation")

    ok = bool(used) and all(n in quotes for n in used)
    return ValidationResult(
        ok=ok, valid_markers=sorted(set(used) & set(quotes)), reasons=reasons, quotes=quotes
    )


def unsupported_claims(
    answer: str, cited_texts: list[str], allowed_context: list[str]
) -> list[str]:
    """Claims in the model's explanation that no cited source supports.

    cited_texts: official texts of the sources the answer cites.
    allowed_context: other text a number may legitimately come from -- the question,
    provision labels (section numbers, act years), validity dates.
    """
    problems: list[str] = []
    body = MARKER.sub(" ", answer)
    allowed = set().union(*(numbers_in(t) for t in [*cited_texts, *allowed_context])) if (
        cited_texts or allowed_context
    ) else set()
    for number in sorted(numbers_in(body) - allowed - {"112"}):
        problems.append(f"number {number} is not in the cited sources")

    sources_norm = [normalize(t) for t in cited_texts]
    for quoted in _QUOTED.findall(body):
        nq = normalize(quoted)
        if len(nq.split()) >= MIN_QUOTE_WORDS and not any(nq in s for s in sources_norm):
            problems.append("quoted text is not in the cited sources")
    return problems
