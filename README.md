# ai-for-lawyers-hackathon-nyayasetu-ai
Hackathon team repository for NyayaSetu AI - [hackindia-team:ai-for-lawyers-hackathon:nyayasetu-ai]

---

# VidhiVerse AI

**Understand Law. Access Justice.**

AI-powered conversational legal information assistant for India.

VidhiVerse AI is an AI-powered conversational legal assistant that helps Indian citizens understand their legal rights and responsibilities, simplify legal documents, discover relevant laws and judgments, and identify appropriate next steps through reliable, source-backed explanations.

Built for the AI for Lawyers Hackathon 2026, **PS-02 – Access to Justice: Legal Information Chatbot**.

## Submission

| | |
|---|---|
| **Live demo** | **https://vidhiverse-ai.shyambatchu3.workers.dev** (no sign-up; the first question can take about 50 s while the free server wakes) |
| **Source code** | https://github.com/HackIndiaXYZ/ai-for-lawyers-hackathon-nyayasetu-ai (mirror: https://github.com/Shyambatchu/NyayaSetuAI) |
| **Demo video** | Coming soon |
| **Project description** | [docs/hackathon/31-submission-description.md](docs/hackathon/31-submission-description.md) |
| **Team** | NyayaSetu AI |

**Try these in the live demo:**
1. *What does Article 21 of the Constitution protect?* gives a checked answer with a citation card and a link to the official text.
2. *I was cheated in March 2024. Which law applies?* uses the IPC in force at the time, marks it repealed, and shows its BNS replacement.
3. *What is the punishment under Section 999 of the BNS?* is declined: the BNS ends at Section 358.
4. Switch to **हिं** or **తె** and ask in Hindi or Telugu, typed or with the microphone.

> **Status (2026-11-30): working prototype, deployed.** A citation-validated legal chatbot in English, Hindi and Telugu (beta), with voice input and read-aloud, is built, tested and live. See **[what is built](docs/hackathon/32-implementation-status.md)**. The rest of this page and the design docs describe the full product vision.
>
> **Independently developed.** Not affiliated with, or endorsed by, the Government of India, the Department of Justice or any government service, including NYAYA-SETU. It does not replace lawyers or government legal services. VidhiVerse AI is a working product name. Its trademark, domain and brand availability have not been verified ([D-17](docs/review/decision-register.md)).
>
> General legal information only, not legal advice.

## Built for the submission

- **Ask in English, Hindi or Telugu, typed or spoken.** Answers come in the user's language. The official law is quoted in English.
- **Every answer is checked against the law it cites.** Numbered citation cards show the provision, whether it is in force or repealed (for example, IPC 302 is shown with its BNS 103(1) replacement), the official text and a source link.
- **A quotation check:** the AI's quotations must match the official text word for word, or its answer is replaced by direct quotation of the sources.
- **It declines rather than guesses.** "BNS Section 999" gets "the BNS ends at Section 358", and the refusal holds even if the user asks it to ignore its rules.
- **The law as of a date:** "cheated in March 2024" uses the IPC, not the BNS.
- **No sign-up.** It works on mobile and still answers without an LLM key, by quoting the sources.
- **Library:** 18 provisions from the Constitution, IPC/BNS (murder, cheating, criminal trespass) and the Consumer Protection Act, 2019, each checked word for word against India Code (indiacode.gov.in) on 2026-11-29. No lawyer has reviewed the answers yet.
- **Chats stay on the device:** kept in the browser for 7 days (last 10 chats), with a button to clear them.

Run it: [docs/hackathon/32-implementation-status.md §5](docs/hackathon/32-implementation-status.md#5-how-to-run-locally).

## Full product vision

Ask a legal question in everyday language and have a conversation. The chatbot is the product. These capabilities support it:

| Capability | Priority | What it adds |
|---|---|---|
| **Intelligent Legal Conversation** | P0 | Follow-ups, simple explanations, relevant provisions and judgments, verified citations and official links |
| **AI Legal Document Understanding** | P0 | Ask about your notice or agreement; every finding shows an exact quotation and page |
| **Citation-Backed Legal Research** | P0 | Acts, amendments and judgments; current and historical comparison; never fabricated |
| **Guided Legal Assistance** | P1 | Your situation matched to legally reviewed workflows and official authorities |
| **Legal Aid Navigation** | P1 | Free legal aid, Legal Services Authorities, links to NALSA and Tele-Law |
| **Personal Legal Matter Companion** | P1, optional | Basic document organisation, timelines, user-confirmed reminders |

English is the complete experience. Hindi and Telugu ship as beta, pending native-speaker review. Additional Indian languages are P2. If it cannot verify something, it says so and does not invent it.

```mermaid
flowchart LR
    Q[Your question] --> C[Conversational chatbot]
    D[Your document] --> C
    C --> R[Hybrid search of verified law]
    R --> G[Generate from sources only]
    G --> V[Validate citations and evidence]
    V --> A[Answer + sources + next steps]
    A --> W[Reviewed workflows]
    A --> L[Legal aid and official services]
    R -. no evidence .-> N[Honest 'could not verify']
```

## Stack

**As built:** React + TypeScript (Vite), with browser speech recognition for voice input · Python, FastAPI · SQLite with FTS5 (one file, no server, no Docker) · Gemini, with Groq as fallback · Render and Cloudflare Pages.

**Planned in the full design:** Material UI, Redux Toolkit, PDF.js, sqlite-vec vector search with multilingual embeddings, PyMuPDF, Tesseract, and SerpApi for admin discovery.

## Documentation

**[Documentation index](docs/README.md)**. Start with the [canonical reference](docs/00-canonical-reference.md).

| Need | Go to |
|---|---|
| Product scope | [PRD](docs/product/03-product-requirements-document.md), [Feature specifications](docs/product/07-feature-specifications.md) |
| Architecture | [System architecture](docs/technical/08-system-architecture.md), [RAG](docs/technical/09-rag-architecture.md) |
| Data | [Database schema](docs/technical/11-database-schema.md), [Legal ingestion](docs/technical/10-legal-data-ingestion.md) |
| API | [API specification](docs/technical/12-api-specification.md) |
| Setup | [Local setup](docs/infrastructure/18-local-development-setup.md), [Installation](docs/infrastructure/21-installation-guide.md) |
| What is built | [Implementation status](docs/hackathon/32-implementation-status.md), [Submission description](docs/hackathon/31-submission-description.md) |
| Plan | [Roadmap](docs/hackathon/29-development-roadmap.md), [Implementation checklist](docs/review/implementation-checklist.md) |
| Open questions | [Decision register](docs/review/decision-register.md) |
| Risks | [Limitations and risks](docs/hackathon/30-known-limitations-and-risks.md) |

## Local URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger | http://localhost:8000/docs |
| Database | `storage/vidhiverse.db` (a file, not a URL) |

Never commit secrets. See [environment variables](docs/infrastructure/20-environment-variables.md).
