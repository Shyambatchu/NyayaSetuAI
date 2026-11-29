# 33 – Pre-Submission Quality Audit (2026-11-28)

Focused audit of the working application before the code freeze (2026-12-01 09:18 IST). Scope: reliability and demo quality of the existing PS-02 chatbot, with no new major features. Every finding below came from reading the code or running it. Each "fixed" item is covered by an automated test (§4).

## 1. Findings

| # | Area | Finding (as found in the code) | Priority | Status |
|---|---|---|---|---|
| 1 | D | `render.yaml` and `.env.example` configured `gemini-2.0-flash`, which Google shut down on 2026-06-01. Every Gemini call on the deployed site would have failed. | **P0** | Fixed: `gemini-flash-latest` (alias for the current Flash model). **Confirm with one live call.** |
| 2 | C | An act's year was read as a section number: "...Consumer Protection Act 2019" was declined as "Section 2019 not found"; "BNS 2023" the same; "IPC 1860" added a false "Section 1860" note. | **P0** | Fixed: a 4-digit number next to an act name without the word "section" is treated as a year |
| 3 | D | A malformed provider body (HTML or non-JSON with status 200) raised an exception that wasn't caught, so the server returned 500 instead of trying the fallback. Malformed `citations` (strings, or `None`) also crashed the validator. | **P0** | Fixed: any provider failure goes to the next provider, then to direct quotation; the validator ignores malformed entries |
| 4 | A | When the model declined, its own text was shown unchecked. It could still state law ("...but the punishment is usually 7 years"). | **P0** | Fixed: a fixed, translated decline message |
| 5 | A | A valid quotation did not cover the model's own explanation: "punished with 10 years [S1]" passed as long as the quoted words existed. | P1 | Fixed: claim check. Every number in the explanation (punishment terms, deadlines, section numbers, including number words and Hindi/Telugu digits) must appear in the cited law or a provision label. From the question, only years are accepted, so the user can't inject a number. Text in quotation marks must be real source text. On failure, the sources are quoted directly. |
| 6 | C | False matches from single generic words: "FIR against the police" → Article 22 + consumer sections; "record a phone call" → Consumer Protection Act 35(1); "punishment for murder" → also BNS 318(4) (cheating). | P1 | Fixed: a precision filter over keyword results, and more generic words ignored ("file", "case", "against"…) |
| 7 | C | Follow-up fallback: any question with no matches borrowed the previous question's sources, so "How do I file an FIR?" after a consumer question got consumer law. | P1 | Fixed: only questions that read as follow-ups ("what if", "anyway", "more", and Hindi/Telugu equivalents) reuse earlier sources |
| 8 | E | No rate limiting on a public link that uses a paid or free-quota LLM key. | P1 | Fixed: in-memory limits per minute: 15 messages per session, 30 per client, 10 new sessions per client; returns 429 with a translated UI message |
| 9 | E | Provider error text (up to 200 characters of the response body) was stored in the retrieval trace and could echo model output. | P1 | Fixed: only the status code or exception type is stored |
| 10 | E | CORS allowed credentials and all methods/headers, but the app uses neither cookies nor auth. | P1 | Fixed: no credentials; GET/POST; Content-Type only |
| 11 | E | Blank (whitespace-only) messages were accepted and stored. | P1 | Fixed: 422 |
| 12 | E/F | The voice privacy note was only a hover tooltip, which phones don't show. | P1 | Fixed: shown in the "Listening…" banner |
| 13 | F | The session ID was kept across page reloads: the screen was empty, but follow-ups silently used the old hidden conversation. | P1 | Fixed: every page load starts a fresh session |
| 14 | A/F | The AI explanation and the official text weren't distinguished. | P1 | Fixed: each answer is labelled "AI explanation (citations checked)" or "Official text, quoted directly"; each citation card shows the exact checked quotation |
| 15 | B/F | Cards showed in-force/repealed status but no effective date. | P1 | Fixed: "In force since 2024-07-01" and "Repealed (in force until 2024-06-30)"; the verified or pending-review badge is unchanged |
| 16 | F | No answer feedback. | P1 | Fixed: Helpful / Not helpful / Wrong citation / Wrong explanation, stored in the existing `feedback` table (no schema change); only the owning session can rate |
| 17 | A | The prompt did not forbid personal advice ("Will I win?"). | P1 | Fixed in the prompt. **Not testable without a live model.** The extractive fallback never gives advice. |
| 18 | B | Source URLs were the India Code home page. | P1 | Fixed 2026-11-29: India Code moved to indiacode.gov.in; every source now links to its record there (BNS and Consumer Protection Act act pages, IPC and Constitution PDF records). |
| 19 | B | All provision texts (18 after the trespass addition) are `needs_review` (entered from memory). | **P0 for credibility** | Fixed 2026-11-29: All 18 checked word for word against India Code on 2026-11-29: BNS and Consumer Protection Act on its section pages, the Constitution (edition as on 10 September 2026) and the IPC from its official PDFs; all marked verified. Corrected BNS 329(1) punctuation, CPA 34(2)(b) "provided that", and a missing phrase in CPA 35(1)(b) |
| 20 | D | Live test with real keys: Groq answered 404 for `llama-3.3-70b-versatile` (not available on a free account); `gemini-flash-latest` was overloaded (503). Gemini Flash-Lite also quoted section headings, which the validator rightly rejected. | P0 | Fixed: `gemini-flash-lite-latest` primary, `openai/gpt-oss-120b` fallback, both checked live in JSON mode; prompt says never quote the heading (10/10 valid quotations on 5 demo questions) |
| 21 | E | Chat content is kept with no retention job (guest expiry not enforced). Mitigated on Render, where the database resets on restart. | P2 | Documented |
| 22 | C | "Section 302" with no act named is declined, not asked about. Questions naming two articles work. | P2 | Documented |
| 23 | C | Hindi/Telugu matching uses substrings of hand-picked terms; there is no stemming and no Hindi number words in the claim check. | P2 | Documented |
| 24 | E | `/docs` (Swagger) is public in production. It's harmless, but could be turned off. | P2 | Documented |
| 25 | E | The rate limiter is per process and in memory (fine for one Render instance). | P2 | Documented |

## 2. Already working, no change needed

- Quotations are checked against stored official text (`legal_sections.text_original`), never against the search text.
- Nonexistent sections are declined with the act's last section number; refusals hold against "ignore your rules"; off-topic questions are declined before any model call.
- IPC versus BNS: date filtering, the repealed label and the replacement provision.
- Disclaimer on every answer; the 112 emergency note and tap-to-call badge in all three languages.
- `.env` files are git-ignored; the frontend build contains no keys (scanned `dist/`); keys are sent in headers, not URLs.
- No application logging of user content; SQL is parameterised; the language is validated; 2,000-character limit.
- Mobile layout (375 px, no horizontal scroll), language switch, loading, error and empty states.

## 3. Files changed

`backend/app/rag/retrieval.py`, `validator.py`, `pipeline.py`, `llm.py`; `backend/app/api/v1/chat.py`; `backend/app/schemas/chat.py`; `backend/app/main.py`; new `backend/app/core/rate_limit.py`; `database/seeds/corpus.json` (BNS link); `render.yaml`, `backend/.env.example` (model); `frontend/src/App.tsx`, `components/Citations.tsx`, `i18n.ts`, `App.css`; tests (below).

## 4. Tests

72 backend tests pass (`cd backend && .venv/Scripts/python -m pytest -q`), up from 25. New files:
- `tests/test_hardening.py`
- `tests/test_same_question_three_languages.py`

Providers are faked at the HTTP layer, so the real Gemini and Groq request code runs.

| Required scenario | Test |
|---|---|
| Valid legal question | `test_valid_question_with_checked_ai_explanation`, `test_free_speech_answer_cites_article_19` |
| Nonexistent section | `test_nonexistent_section_is_declined`, `test_decline_paths_never_call_the_model` |
| Repealed provision / historical IPC | `test_historical_ipc_query_is_marked_repealed_with_dates`, `test_law_as_of_date_uses_ipc_for_2024_offence` |
| Current BNS | `test_current_bns_query_cites_only_bns` |
| Exact quotation | `test_valid_question_with_checked_ai_explanation`, `test_every_citation_has_status_and_source` |
| Fabricated quotation | `test_fabricated_quotation_falls_back_to_official_text` |
| Valid quotation, unsupported interpretation | `test_valid_quotation_with_unsupported_interpretation_is_rejected` |
| Same question in English, Hindi and Telugu | `test_same_consumer_question_in_three_languages`, `test_same_article_question_in_three_languages` |
| Prompt injection | `test_prompt_injection_number_from_question_is_not_trusted`, `test_jailbreak_after_decline_still_declines` |
| Gemini failure | `test_gemini_failure_uses_groq`, `test_gemini_malformed_body_uses_groq` |
| Groq failure | `test_groq_failure_when_gemini_works_is_never_reached`, `test_both_providers_unavailable_quotes_sources` |
| Both providers unavailable (429/500, timeouts, malformed) | `test_both_providers_unavailable_quotes_sources` (3 cases) |
| Missing API key | `test_missing_api_keys_quote_sources_without_network` |
| Emergency | `test_emergency_in_three_languages`, `test_urgent_message_gets_emergency_note` |
| Off-topic | `test_out_of_scope_declines`, `test_unrelated_questions_are_declined` |
| Audit fixes | `test_act_year_*`, `test_new_topic_does_not_reuse_previous_sources`, `test_model_decline_text_is_not_shown`, rate limit, blank/oversized/unknown-language requests, feedback, retired-model config |

Also checked in the browser on desktop and at 375 px: answer label, quotation block, date badges, feedback stored as `down/wrong_citation`, fresh session per load, CORS working with the new settings.

## 5. Known limitations after the audit

- **No live LLM call has been made.** Both providers are tested against faked HTTP responses only.
- The claim check covers numbers and quoted text. It cannot catch an unsupported claim made without numbers or quotation marks ("this is always illegal"), so the prompt rule and the visible official text are the remaining safeguards.
- Hindi/Telugu answers are machine-written; number words in those languages are not checked (digits are).
- Corpus texts are unverified (finding 19). Two of four source links are generic (finding 18).

## 6. Remaining submission risks

1. The deploy isn't done; CORS_ORIGINS must be set to the Pages URL, or the browser blocks every request.
2. The `gemini-flash-latest` alias and the Groq model are unconfirmed until one live call succeeds.
3. ~~Unverified legal texts.~~ All 18 checked against India Code on 2026-11-29.
4. Render cold start (about 50 s); send a warm-up message before demoing.
5. Voice depends on the hall's noise and the browser; typing is the fallback.
