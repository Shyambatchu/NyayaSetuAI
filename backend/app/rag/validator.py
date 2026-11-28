"""Citation validator: every quotation the model attributes to a source must
appear, word for word, in that source's official text. Anything that fails is
not shown to the user."""

import re
from dataclasses import dataclass

MARKER = re.compile(r"\[S(\d+)\]")
MIN_QUOTE_WORDS = 3


def normalize(value: str) -> str:
    value = value.lower()
    value = value.replace("\u2014", "-").replace("\u2013", "-")
    value = re.sub(r"[\u2018\u2019\u201c\u201d\"'`]", "", value)
    value = re.sub(r"[^\w\s-]", " ", value)
    return re.sub(r"\s+", " ", value).strip()


@dataclass
class ValidationResult:
    ok: bool
    valid_markers: list[int]
    reasons: list[str]


def validate(answer: str, citations: list[dict], source_texts: list[str]) -> ValidationResult:
    """answer uses [S1]..[Sn] markers; citations = [{"source": "S1", "quote": "..."}];
    source_texts[i] is the official text of S(i+1)."""
    reasons: list[str] = []
    supported: set[int] = set()

    for c in citations:
        m = re.fullmatch(r"\[?S(\d+)\]?", str(c.get("source", "")).strip())
        quote = str(c.get("quote", ""))
        if not m:
            reasons.append(f"citation with unknown source {c.get('source')!r}")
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
        supported.add(n)

    used = [int(x) for x in MARKER.findall(answer)]
    if not used:
        reasons.append("answer cites no source")
    for n in used:
        if n not in supported:
            reasons.append(f"[S{n}] used without a verified quotation")

    ok = bool(used) and all(n in supported for n in used)
    return ValidationResult(ok=ok, valid_markers=sorted(set(used) & supported), reasons=reasons)
