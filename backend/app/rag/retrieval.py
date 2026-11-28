"""Retrieval over the verified legal corpus.

Two paths, merged:
1. Explicit references ("Article 21", "Section 302 IPC", "BNS 999") are looked up
   directly. A reference to a provision that isn't in the library is reported as
   not found -- the answer must decline, never guess.
2. Keyword search (SQLite FTS5, BM25) for plain-language questions, filtered to
   provisions in force on the question's date ("law as of").

Vector search is not used in this build: sections are short and keyword search
with plain-language search terms covers the demo corpus. legal_chunks_vec stays
in the schema for when embeddings are added.
"""

import json
import re
from dataclasses import dataclass, field
from datetime import date
from pathlib import Path

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

CORPUS_FILE = Path(__file__).resolve().parents[3] / "database" / "seeds" / "corpus.json"

STOPWORDS = set(
    """a an the and or but if of to in on at by for with from as is are was were be been being
    i me my we our you your he she it they them his her their this that these those what which who
    whom whose when where why how can could should would will shall may might must do does did
    done have has had not no yes so than then there here about into over under up down out off
    any all some more most other such only own same very just also too get got want wants tell
    please law laws legal india indian rights right section article act under without within
    being person people someone something anything everything every each give given make made
    know need needs like still ever never even really much many thing things way ways time
    times year years day days able allowed happen happens happened okay mean means said says
    say tell told ask asked going come came""".split()
)

MONTHS = {
    m: i
    for i, m in enumerate(
        [
            "january",
            "february",
            "march",
            "april",
            "may",
            "june",
            "july",
            "august",
            "september",
            "october",
            "november",
            "december",
        ],
        start=1,
    )
}


@dataclass
class Act:
    id: str
    short_title: str
    unit: str
    max_unit: int
    aliases: list[str]


@dataclass
class Reference:
    act_id: str
    number: str  # e.g. "21", "21A", "302"
    raw: str


@dataclass
class Passage:
    chunk_id: str
    section_id: str
    source_id: str
    act_id: str
    act_title: str
    unit: str
    section_number: str
    heading: str | None
    text: str
    source_url: str
    effective_status: str
    validation_status: str
    valid_from: str
    valid_to: str | None
    last_verified_at: str | None
    replaced_by: str | None = None  # e.g. "BNS Section 103(1)"

    @property
    def label(self) -> str:
        return f"{self.unit} {self.section_number}, {self.act_title}"


@dataclass
class RetrievalResult:
    passages: list[Passage] = field(default_factory=list)
    not_found: list[str] = field(default_factory=list)  # human-readable explanations
    law_as_of: str = ""
    used_history: bool = False


def load_acts() -> dict[str, Act]:
    corpus = json.loads(CORPUS_FILE.read_text(encoding="utf-8"))
    return {
        a["id"]: Act(a["id"], a["short_title"], a["unit"], a["max_unit"], a["aliases"])
        for a in corpus["acts"]
    }


ACTS = load_acts()


def _alias_pattern() -> str:
    aliases = sorted({al for a in ACTS.values() for al in a.aliases}, key=len, reverse=True)
    return "|".join(re.escape(a) for a in aliases)


_ALIAS = _alias_pattern()
_NUM = r"(\d{1,4}[a-z]?)"
# "section 302 of the ipc", "section 302 ipc", "s. 302 ipc"
_SEC_THEN_ACT = re.compile(
    rf"\b(?:section|sec\.?|s\.)\s*{_NUM}(?:\s*\(\d+\))?\s*(?:of\s+)?(?:the\s+)?({_ALIAS})\b"
)
# "ipc section 302", "ipc 302", "bns s. 103"
_ACT_THEN_SEC = re.compile(rf"\b({_ALIAS})\s*(?:section|sec\.?|s\.)?\s*{_NUM}\b")
# "302 ipc"
_NUM_THEN_ACT = re.compile(rf"\b{_NUM}\s+(?:of\s+)?(?:the\s+)?({_ALIAS})\b")
_ARTICLE = re.compile(rf"\b(?:article|art\.)\s*{_NUM}\b")


def _act_for_alias(alias: str) -> str:
    for act in ACTS.values():
        if alias in act.aliases:
            return act.id
    raise KeyError(alias)


def parse_references(question: str) -> list[Reference]:
    q = question.lower()
    refs: list[Reference] = []
    seen: set[tuple[str, str]] = set()

    def add(act_id: str, number: str, raw: str) -> None:
        key = (act_id, number.upper())
        if key not in seen:
            seen.add(key)
            refs.append(Reference(act_id, number.upper(), raw))

    for m in _SEC_THEN_ACT.finditer(q):
        add(_act_for_alias(m.group(2)), m.group(1), m.group(0))
    for m in _ACT_THEN_SEC.finditer(q):
        add(_act_for_alias(m.group(1)), m.group(2), m.group(0))
    for m in _NUM_THEN_ACT.finditer(q):
        add(_act_for_alias(m.group(2)), m.group(1), m.group(0))
    for m in _ARTICLE.finditer(q):
        add("act-coi", m.group(1), m.group(0))
    return refs


def parse_law_as_of(question: str, today: date | None = None) -> str:
    """The date whose law applies: an explicit month/year or year in the question, else today."""
    today = today or date.today()
    q = question.lower()
    m = re.search(r"\b(" + "|".join(MONTHS) + r")\s+(19\d{2}|20\d{2})\b", q)
    if m:
        return date(int(m.group(2)), MONTHS[m.group(1)], 15).isoformat()
    m = re.search(r"\b(?:in|during|on|since|year)\s+(19\d{2}|20\d{2})\b", q)
    if m:
        year = int(m.group(1))
        return (today if year == today.year else date(year, 7, 1)).isoformat()
    return today.isoformat()


def fts_query(question: str) -> str | None:
    words = re.findall(r"[a-z]{3,}", question.lower())
    terms = [w for w in dict.fromkeys(words) if w not in STOPWORDS]
    if not terms:
        return None
    # Prefix match so "cheated" also finds "cheats"/"cheating" (porter stems help too).
    return " OR ".join(f'"{t}"*' if len(t) >= 5 else f'"{t}"' for t in terms)


_PASSAGE_SQL = """
SELECT c.id, s.id, s.source_id, a.id, a.short_title, s.section_number, s.heading,
       s.text_original, src.source_url, s.effective_status, s.validation_status,
       s.valid_from, s.valid_to, s.last_verified_at,
       (SELECT na.short_title || '|' || ns.section_number
          FROM section_concordance sc
          JOIN legal_sections ns ON ns.id = sc.new_section_id
          JOIN legal_acts na ON na.id = ns.act_id
         WHERE sc.old_section_id = s.id LIMIT 1) AS replaced_by
FROM legal_chunks c
JOIN legal_sections s ON s.id = c.section_id
JOIN legal_acts a ON a.id = s.act_id
JOIN legal_sources src ON src.id = s.source_id
"""

USABLE_STATUSES = "('verified','needs_review')"


def _to_passage(row) -> Passage:
    replaced_by = None
    if row[14]:
        title, number = row[14].split("|", 1)
        replaced_by = f"Section {number}, {title}"
    act = ACTS[row[3]]
    return Passage(
        chunk_id=row[0],
        section_id=row[1],
        source_id=row[2],
        act_id=row[3],
        act_title=row[4],
        unit=act.unit,
        section_number=row[5],
        heading=row[6],
        text=row[7],
        source_url=row[8],
        effective_status=row[9],
        validation_status=row[10],
        valid_from=row[11],
        valid_to=row[12],
        last_verified_at=row[13],
        replaced_by=replaced_by,
    )


async def lookup_reference(session: AsyncSession, ref: Reference) -> list[Passage]:
    # section_number is stored with its subsection, e.g. "19(1)"; match the base number exactly.
    rows = (
        await session.execute(
            text(
                _PASSAGE_SQL
                + f" WHERE s.act_id = :act AND s.validation_status IN {USABLE_STATUSES}"
                " AND (upper(s.section_number) = :num OR upper(s.section_number) LIKE :num || '(%')"
                " ORDER BY s.section_number"
            ),
            {"act": ref.act_id, "num": ref.number},
        )
    ).all()
    return [_to_passage(r) for r in rows]


async def replacement_for(session: AsyncSession, section_id: str) -> list[Passage]:
    rows = (
        await session.execute(
            text(
                _PASSAGE_SQL + " JOIN section_concordance sc ON sc.new_section_id = s.id"
                f" WHERE sc.old_section_id = :old AND s.validation_status IN {USABLE_STATUSES}"
            ),
            {"old": section_id},
        )
    ).all()
    return [_to_passage(r) for r in rows]


def explain_not_found(ref: Reference) -> str:
    act = ACTS[ref.act_id]
    base = f"I could not find {act.unit} {ref.number} of the {act.short_title} in our verified library."
    digits = re.match(r"\d+", ref.number)
    if digits and int(digits.group()) > act.max_unit:
        base += f" The {act.short_title} as enacted ends at {act.unit} {act.max_unit}."
    return base


async def keyword_search(
    session: AsyncSession, question: str, law_as_of: str, limit: int = 3
) -> list[Passage]:
    query = fts_query(question)
    if not query:
        return []
    rows = (
        await session.execute(
            text(
                _PASSAGE_SQL + " JOIN legal_chunks_fts f ON f.rowid = c.rowid"
                " WHERE legal_chunks_fts MATCH :q"
                f" AND c.validation_status IN {USABLE_STATUSES}"
                " AND c.valid_from <= :asof AND (c.valid_to IS NULL OR c.valid_to >= :asof)"
                " ORDER BY bm25(legal_chunks_fts) LIMIT :limit"
            ),
            {"q": query, "asof": law_as_of, "limit": limit},
        )
    ).all()
    return [_to_passage(r) for r in rows]


async def retrieve(
    session: AsyncSession, question: str, previous_question: str | None = None
) -> RetrievalResult:
    result = RetrievalResult(law_as_of=parse_law_as_of(question))
    refs = parse_references(question)

    for ref in refs:
        found = await lookup_reference(session, ref)
        if found:
            result.passages.extend(found)
        else:
            result.not_found.append(explain_not_found(ref))

    if not refs:
        result.passages = await keyword_search(session, question, result.law_as_of)
        # Follow-up with nothing searchable of its own ("what if I post it online?",
        # "tell me anyway"): fall back to the previous question's context.
        if not result.passages and previous_question:
            previous = await retrieve(session, previous_question)
            result.passages = previous.passages
            result.not_found = previous.not_found
            result.used_history = True

    # A repealed provision is shown with the provision that replaced it.
    replacements: list[Passage] = []
    for p in result.passages:
        if p.replaced_by:
            replacements.extend(await replacement_for(session, p.section_id))
    result.passages.extend(replacements)

    # Dedupe, keep order.
    unique: dict[str, Passage] = {}
    for p in result.passages:
        unique.setdefault(p.chunk_id, p)
    result.passages = list(unique.values())[:4]
    return result
