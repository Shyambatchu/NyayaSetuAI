# 31 – Submission Project Description

Paste-ready text for the team page. Fill in the two links before submitting.

- **GitHub (submission repository):** https://github.com/HackIndiaXYZ/ai-for-lawyers-hackathon-nyayasetu-ai
- **Development mirror:** https://github.com/Shyambatchu/NyayaSetuAI (Render and Cloudflare deploy from either; keep them identical)
- **Live demo:** https://vidhiverse-ai.shyambatchu3.workers.dev (the first message may take about 50 s while the free server wakes)

---

## Short version (one paragraph)

**VidhiVerse AI: a legal chatbot whose answers you can check.** VidhiVerse AI answers questions about Indian law in plain English, Hindi or Telugu, typed or spoken, and every legal statement links to the exact provision it comes from. Each quotation the AI gives is checked word for word against the official text before you see it. If no source in its library covers a question, it says so instead of guessing: ask about "Section 999 of the BNS" and it tells you the BNS ends at Section 358. No sign-up is needed. It gives legal information, not legal advice.

## Full version

### Problem
People in India often can't get a lawyer for a first question, and general-purpose AI chatbots state law with confidence but cite sections that don't exist or that were repealed. In law, a wrong answer that sounds sure is worse than no answer.

### What it does
- **Plain-language answers from its legal reference library:** a conversational chatbot (PS-02) that answers from a curated library of statutory provisions rather than the model's memory.
- **Checked citations:** every answer carries numbered citation cards showing the provision, its status (in force or repealed), the official text and a link to the source.
- **Old law and new law:** asked about IPC Section 302, it shows the provision as repealed and gives its BNS replacement. When a question mentions a date ("cheated in March 2024"), it uses the law that was in force on that date.
- **Declines instead of guessing:** it declines questions that aren't covered, and keeps declining when asked to "ignore your rules".
- **Follow-up questions:** it keeps the conversation's context for follow-ups.
- **Urgent situations:** messages that suggest immediate danger, in any of the three languages, get India's emergency number (112) first, with a tap-to-call button.
- **Your language (beta):** Hindi and Telugu, with a fully translated interface. Answers come in the user's language, while the official law is shown and checked in its original English.
- **Speak instead of type:** a mic button turns speech into text in English, Hindi or Telugu. The text goes into the box for you to check, and is never sent automatically.

### How it works (technical)
1. **Retrieval:** an explicit reference ("Article 21", "IPC 420", "धारा 302", "ఆర్టికల్ 21") is looked up directly. Other questions use SQLite FTS5 keyword search, plus Hindi/Telugu search terms for each provision, filtered by when each provision was in force.
2. **Evidence gate:** if nothing in the library matches, the system declines before calling the model.
3. **Generation:** Gemini (with Groq/Llama as fallback) is given only the numbered sources and must return a JSON answer with an exact quotation for each source it cites.
4. **Citation validator:** each quotation is normalised and checked as a substring of the cited provision's official text. One failed citation and the model's answer is discarded; the user gets a direct quotation of the sources instead. An unchecked statement of law never reaches the user.
5. **Audit trail:** every answer stores its retrieval trace, model, prompt version, latency and the citations used.

**Stack:** FastAPI, SQLite (FTS5, sqlite-vec ready), React + TypeScript (Vite), the browser's speech recognition, Gemini API, Groq. Deployed on Render (API) and Cloudflare Pages (UI). There is an automated test suite for the validator, retrieval and the main demo scenarios.

### Current scope and honest limits
- The demo library is small: selected fundamental rights in the Constitution; IPC 302/420/441/447 (murder, cheating, criminal trespass) with their BNS replacements; and filing provisions of the Consumer Protection Act, 2019. Everything else is declined by design.
- All 18 provision texts have been checked word for word against India Code (indiacode.gov.in), and each citation shows the date it was checked. A new provision stays marked "pending legal review" until it is checked the same way. The citation check confirms that every quotation matches the stored text; it does not by itself certify that the stored text is legally correct, which is what the India Code check is for. No lawyer has reviewed the answers.
- Hindi and Telugu are beta: machine-translated and not yet reviewed by native speakers. Voice input depends on the browser (best in Chrome on Android), and Chrome sends the audio to Google to convert it to text.
- Chats are kept only in the user's own browser, for 7 days and at most the last 10, and a "Clear chats" button deletes them. The free demo server's copy resets when it restarts; a restored chat then continues in a new server session, without the earlier context.
- VidhiVerse AI is independently developed, not affiliated with the Government of India, and does not replace lawyers or government services such as Nyaya Setu, NALSA or Tele-Law.

### What's next
- More statutes, each checked against India Code before it enters the library.
- Semantic (vector) search alongside keyword search.
- Explaining documents users upload, with page-level evidence.
- Native-speaker review of Hindi and Telugu, then more Indian languages, and answers read aloud.
- Review of the corpus and answers by a legal professional.
