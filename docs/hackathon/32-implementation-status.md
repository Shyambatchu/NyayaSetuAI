# 32 – Implementation Status (as built for the submission)

**Last updated 2026-11-28** (after the [pre-submission audit](33-pre-submission-audit.md)). Code freeze: 2026-12-01 09:18 IST.

The documents in `product/` and `technical/` describe the **full product vision**. This page is the single record of **what is actually built** in the hackathon submission, and where the build differs from those designs. If this page and a design document disagree about what exists, this page is right; the design document describes the target.

## 1. Built and tested

| Area | What exists | Where |
|---|---|---|
| Guest chat | No sign-up; anonymous guest user + chat session created on first visit; session re-created automatically if the free server's database was reset | `backend/app/api/v1/chat.py`, `frontend/src/App.tsx` |
| Demo corpus | 18 provisions: Constitution Arts 14, 19(1), 19(2), 21, 21A, 22(1)–(2), 32(1); IPC 302, 420, 441, 447 (repealed 2024-07-01) mapped to BNS 103(1), 318(4), 329(1), 329(3); Consumer Protection Act, 2019 ss. 34(2), 35(1), 69(1). Upserted at every startup | `database/seeds/corpus.json`, `load_corpus.py` |
| Retrieval | (1) Explicit references ("Article 21", "IPC 302", "धारा 302", "ఆర్టికల్ 21") looked up directly; unknown or out-of-range provisions declined ("BNS ends at Section 358"). (2) SQLite FTS5 keyword search for English questions. (3) Per-provision Hindi/Telugu search terms for native-script questions. Filtered by "law as of" date parsed from the question. Repealed provisions shown with their replacement. Follow-ups reuse the previous question's sources | `backend/app/rag/retrieval.py`, `database/seeds/corpus_i18n.json` |
| Generation | Gemini (primary) → Groq/Llama (fallback) via REST; JSON answer with `[S1]` markers and an exact quotation per cited source | `backend/app/rag/llm.py`, `pipeline.py` |
| Citation validator | Every quotation must appear word-for-word (normalised) in the cited provision's official text; any failure discards the model answer and falls back to direct quotation of the sources. No LLM key → the same extractive answer | `backend/app/rag/validator.py` |
| Evidence gate / decline | Nothing retrieved, or an explicit provision not in the library → `insufficient_sources`, before any model call. Prompt-injection follow-ups ("ignore your rules") still decline | `pipeline.py` |
| Safety | Disclaimer on every answer; danger keywords (English, Hindi, Telugu) put the 112 emergency note first and a tap-to-call badge in the UI | `pipeline.py`, `i18n.py` |
| Audit trail | Each answer stores status, structured citations, retrieval trace, law-as-of date, provider/model, tokens, latency, prompt version; citations in `legal_citations` | `chat.py` |
| Hindi & Telugu (beta) | Language switch; fully translated UI; answers, declines, disclaimers in the user's language; official law always shown and validated in English; typed script overrides the switch; "beta, machine-translated" notice | `frontend/src/i18n.ts`, `backend/app/rag/i18n.py` |
| Voice input | Mic button using the browser's speech recognition (`en-IN`/`hi-IN`/`te-IN`); text goes into the box for the user to check, never auto-sent; hidden where unsupported | `frontend/src/useSpeechInput.ts` |
| UI | Start screen (heading, three trust points, translated starter questions); citation markers and cards with in-force/repealed and verified/pending-review badges, replacement link, official text, source link; New chat; mobile layout | `frontend/src/` |
| Tests | 95 backend tests (incl. spoken-style Hindi/Telugu questions, wording and historical-law checks): validator and claim check, reference parsing, search precision, date filtering, demo questions, declines, follow-ups, Hindi/Telugu, urgency, Gemini/Groq failure paths (faked HTTP), rate limits, feedback | `backend/tests/` |
| Audit hardening (2026-11-28) | Claim check on AI explanations; answer labelled AI explanation vs official quotation; checked quotation and effective dates on cards; answer feedback; rate limits; fresh session per page load. See [33](33-pre-submission-audit.md) | |
| UI (2026-11-29) | Welcome screen (headline, large input, suggested questions, topic shortcuts, trust points); desktop: navy sidebar (new chat, recent chats this visit, topics) + conversation + sources panel at 1280 px and wider; tablet and mobile: drawer, full-width chat, docked composer, collapsible citation cards. Answers say "legal reference library", never "verified", while provision texts are pending review; Hindi/Telugu answers say the quotation is the original English source; IPC/BNS answers explain that the law depends on when the conduct happened. Voice: keeps listening through pauses on desktop; Hindi/Telugu search understands English legal words as speech writes them (कंज्यूमर, కన్స్యూమర్, आई पी सी) | `frontend/src/`, `database/seeds/corpus_i18n.json` |
| Deployment config | Render blueprint (backend) + Cloudflare Pages (frontend) | `render.yaml`, roadmap §0 |

## 2. Different from the design documents

| Design says | As built | Why |
|---|---|---|
| Hybrid retrieval: vector (`vec0`) + FTS5 fused with RRF ([09](../technical/09-rag-architecture.md)) | FTS5 keyword search + direct reference lookup + native-term matching. `legal_chunks_vec` exists in the schema but is empty | 14 short provisions don't need embeddings; avoids an embedding API and cold-start cost on the free host |
| SSE streaming with status events ([12](../technical/12-api-specification.md)) | Plain JSON response; UI shows a "checking the law…" indicator | Time; answers are short |
| Request `response_language`, `state_code`, `event_date`, `document_id` | Request `{content, language}`; event date parsed from the question text | Only what the submission uses |
| Translation provider, glossary, protected-token translation ([15](../technical/15-multilingual-architecture.md)) | The LLM answers directly in Hindi/Telugu; fixed texts hand-written; native search terms per provision; quotations stay English | Small corpus; quotations must stay checkable |
| Hindi/Telugu P1 after native review; voice P2 (D-25) | Shipped as **beta** with a visible notice; voice **input** only (no read-aloud) | Pulled in on 2026-11-28 for citizen access (D-26) |
| Citation markers `C1` | Markers `S1` | Naming only |
| Corpus verified by a reviewer before use | 7 of 18 texts (BNS, Consumer Protection Act) checked against India Code on 2026-11-29 and marked `verified`; the rest show "Text pending legal review" | Constitution and IPC still to check (§3) |

## 3. Not done yet (needed for submission)

1. Deploy to Render + Cloudflare Pages and smoke-test the live link ([29 §0](29-development-roadmap.md)).
2. Add `LLM_API_KEY` (Gemini) and confirm one real model answer; confirm the model name is still served.
3. Verify the remaining 11 provision texts (Constitution 7, IPC 4) word-for-word against the India Code PDFs; set `validation_status: verified`, real `source_url` and `last_verified_at`.
4. Native-speaker review of Hindi/Telugu UI strings, answer texts and search terms.
5. Fill the demo URL into [31](31-submission-description.md), submit from the team page.
6. Backup screen recording; two rehearsals on the deployed link; test voice on an Android phone in Chrome.

## 4. Not built (cut for the 13-day solo plan; post-hackathon)

Document upload and explainer · full legal research (search, compare with diff, judgments) · guided workflows · Legal Aid Navigator · registration/login · case companion · SerpApi · admin dashboard · vector search · streaming · read-aloud voice output · more statutes and States.

## 5. How to run locally

```bash
cd backend && .venv/Scripts/python -m uvicorn app.main:app --port 8000   # creates and seeds storage/vidhiverse.db
cd frontend && npm run dev                                               # http://localhost:5173
cd backend && .venv/Scripts/python -m pytest -q                          # 95 tests
```

Without an LLM key the chatbot still works: it answers by quoting the verified provisions directly.
