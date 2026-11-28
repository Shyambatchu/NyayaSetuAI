# VidhiVerse AI – Frontend

React + TypeScript (Vite) chat UI for the VidhiVerse AI legal chatbot.

## Run

```bash
npm install
npm run dev      # http://localhost:5173, expects the backend at http://localhost:8000
npm run build    # production build into dist/
npx oxlint src   # lint
```

Environment (`.env`, see `.env.example`):

| Variable | Default | Meaning |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | Backend API; set to the Render URL when deploying |
| `VITE_APP_NAME` | `VidhiVerse AI` | Product name (kept configurable, D-17) |
| `VITE_APP_TAGLINE` | `Understand Law. Access Justice.` | Header tagline |

## Structure

| File | What it does |
|---|---|
| `src/App.tsx` | Chat screen: start screen, messages, composer, language switch, guest session (re-created if the server was reset) |
| `src/components/Citations.tsx` | `[S1]` markers in answers and the citation cards (status badges, official text, source link) |
| `src/i18n.ts` | All UI text in English, Hindi and Telugu (Hindi/Telugu are beta, pending native review) |
| `src/useSpeechInput.ts` | Voice input through the browser's speech recognition (`en-IN`/`hi-IN`/`te-IN`); fills the text box, never auto-sends |
| `src/components/Logo.tsx` | Logo mark and wordmark |

Voice input works in Chrome, Edge and Safari, on `https://` pages or `localhost`. The mic button is hidden where the browser has no speech recognition.

Deployment: Cloudflare Pages with root `frontend`, build `npm run build`, output `dist`, and `VITE_API_BASE_URL` set. See `docs/hackathon/29-development-roadmap.md` §0.
