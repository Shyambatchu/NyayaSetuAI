import { useEffect, useRef, useState } from 'react'
import './App.css'
import { AnswerText, CitationList, type Citation } from './components/Citations'
import { Logo } from './components/Logo'
import { LANGS, STRINGS, initialLang, type Lang } from './i18n'
import { useSpeechInput } from './useSpeechInput'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1'
const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'VidhiVerse AI'
const APP_TAGLINE = import.meta.env.VITE_APP_TAGLINE ?? 'Understand Law. Access Justice.'
const LANG_STORAGE_KEY = 'vidhiverse_lang'
// Older builds kept the chat session across reloads; the conversation then continued
// invisibly (the screen was empty but follow-ups used the old context). Every page
// load now starts a fresh session, and the stale key is removed.
const LEGACY_SESSION_KEY = 'vidhiverse_session_id'

type FeedbackKind = 'helpful' | 'not_helpful' | 'incorrect_citation' | 'incorrect_explanation'
const FEEDBACK_KINDS: FeedbackKind[] = ['helpful', 'not_helpful', 'incorrect_citation', 'incorrect_explanation']

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  answerStatus?: string | null
  answerMode?: 'ai_explanation' | 'official_quotation' | 'decline'
  citations?: Citation[]
  urgency?: string
  feedback?: FeedbackKind
}

async function createSession(): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/chat/sessions`, { method: 'POST' })
  if (!response.ok) throw new Error('failed to create session')
  const data = await response.json()
  return data.session_id as string
}

class SessionExpiredError extends Error {}
class RateLimitedError extends Error {}

async function sendMessage(sessionId: string, content: string, language: Lang) {
  const response = await fetch(`${API_BASE_URL}/chat/sessions/${sessionId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, language }),
  })
  if (response.status === 404) throw new SessionExpiredError()
  if (response.status === 429) throw new RateLimitedError()
  if (!response.ok) throw new Error('failed to send message')
  return response.json()
}

async function sendFeedback(sessionId: string, messageId: string, kind: FeedbackKind) {
  const response = await fetch(`${API_BASE_URL}/chat/messages/${messageId}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, kind }),
  })
  if (!response.ok) throw new Error('failed to send feedback')
}

async function freshSession(): Promise<string> {
  try {
    localStorage.removeItem(LEGACY_SESSION_KEY)
  } catch {
    // storage unavailable: nothing to clean up
  }
  return createSession()
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [errorKey, setErrorKey] = useState<'serverDown' | 'sendFailed' | 'rateLimited' | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const s = STRINGS[lang]
  const speech = useSpeechInput(lang, setInput)

  useEffect(() => {
    if (sessionId) return
    freshSession()
      .then(setSessionId)
      .catch(() => setErrorKey('serverDown'))
  }, [sessionId])

  useEffect(() => {
    localStorage.setItem(LANG_STORAGE_KEY, lang)
    document.documentElement.lang = LANGS.find((l) => l.code === lang)?.htmlLang ?? 'en'
  }, [lang])

  useEffect(() => {
    if (messages.length === 0) return
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
    el.style.overflowY = el.scrollHeight > 160 ? 'auto' : 'hidden'
  }, [input])

  async function submit(content: string) {
    const trimmed = content.trim()
    if (!trimmed || !sessionId || sending) return

    speech.stop()
    speech.clearError()
    setInput('')
    setErrorKey(null)
    setSending(true)
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'user', content: trimmed }])

    try {
      let reply
      try {
        reply = await sendMessage(sessionId, trimmed, lang)
      } catch (err) {
        // The demo server's database resets on restart, so a stored session can vanish.
        if (!(err instanceof SessionExpiredError)) throw err
        const freshId = await freshSession()
        setSessionId(freshId)
        reply = await sendMessage(freshId, trimmed, lang)
      }
      setMessages((prev) => [
        ...prev,
        {
          id: reply.id,
          role: 'assistant',
          content: reply.content,
          answerStatus: reply.answer_status,
          answerMode: reply.answer_mode,
          citations: reply.citations ?? [],
          urgency: reply.urgency,
        },
      ])
    } catch (err) {
      setErrorKey(err instanceof RateLimitedError ? 'rateLimited' : 'sendFailed')
    } finally {
      setSending(false)
      textareaRef.current?.focus()
    }
  }

  async function rate(messageId: string, kind: FeedbackKind) {
    if (!sessionId) return
    try {
      await sendFeedback(sessionId, messageId, kind)
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, feedback: kind } : m)))
    } catch {
      setErrorKey('sendFailed')
    }
  }

  async function newChat() {
    setMessages([])
    setErrorKey(null)
    try {
      setSessionId(await freshSession())
    } catch {
      setErrorKey('serverDown')
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-row">
          <Logo name={APP_NAME} />
          <div className="header-actions">
            <div className="lang-switch" role="group" aria-label="Language">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={l.code === lang ? 'lang-option active' : 'lang-option'}
                  aria-pressed={l.code === lang}
                  onClick={() => setLang(l.code)}
                >
                  {l.label}
                </button>
              ))}
            </div>
            {messages.length > 0 && (
              <button type="button" className="new-chat" onClick={() => void newChat()}>
                {s.newChat}
              </button>
            )}
          </div>
        </div>
        <p className="tagline">{APP_TAGLINE}</p>
      </header>

      {s.betaNote && <div className="beta-note">{s.betaNote}</div>}

      <main className="chat">
        {messages.length === 0 && (
          <section className="hero">
            <h1>{s.heroTitle}</h1>
            <p className="hero-subtitle">{s.heroSubtitle}</p>
            <ul className="trust-list">
              {s.trust.map(([icon, label]) => (
                <li key={label}>
                  <span aria-hidden="true">{icon}</span>
                  {label}
                </li>
              ))}
            </ul>
            <p className="try-asking">{s.tryAsking}</p>
            <div className="starter-chips">
              {s.starters.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="chip"
                  disabled={!sessionId}
                  onClick={() => void submit(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          </section>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`message message-${message.role}`}>
            {message.urgency === 'immediate_safety' && (
              <a className="urgent-badge" href="tel:112">
                {s.urgentBadge}
              </a>
            )}
            {message.role === 'assistant' && message.answerMode && message.answerMode !== 'decline' && (
              <div className={`answer-mode answer-mode-${message.answerMode}`}>
                {message.answerMode === 'ai_explanation' ? s.aiExplanationLabel : s.officialQuotationLabel}
              </div>
            )}
            <div className="message-bubble">
              {message.role === 'assistant' ? (
                <AnswerText content={message.content} messageId={message.id} />
              ) : (
                message.content
              )}
            </div>
            {message.answerStatus === 'insufficient_sources' && (
              <div className="message-status">{s.declined}</div>
            )}
            {message.citations && (
              <CitationList citations={message.citations} messageId={message.id} strings={s} />
            )}
            {message.role === 'assistant' &&
              (message.feedback ? (
                <p className="feedback-thanks" role="status">
                  {s.feedbackThanks}
                </p>
              ) : (
                <div className="feedback-row" role="group" aria-label={s.feedbackPrompt}>
                  <span className="feedback-prompt">{s.feedbackPrompt}</span>
                  {FEEDBACK_KINDS.filter(
                    (kind) => message.citations?.length || kind === 'helpful' || kind === 'not_helpful',
                  ).map((kind) => (
                    <button key={kind} type="button" className="feedback-button" onClick={() => void rate(message.id, kind)}>
                      {s.feedback[kind]}
                    </button>
                  ))}
                </div>
              ))}
          </div>
        ))}

        {sending && (
          <div className="message message-assistant">
            <div className="message-bubble typing" aria-live="polite">
              <span className="typing-indicator" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="typing-label">{s.thinking}</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {errorKey && (
        <div className="error-banner" role="alert">
          {s[errorKey]}
        </div>
      )}

      {(speech.listening || speech.error) && (
        <div className={speech.error ? 'voice-status voice-status-error' : 'voice-status'} aria-live="polite">
          {speech.error ? s[speech.error] : `${s.listening} ${s.voiceNote}`}
        </div>
      )}

      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault()
          void submit(input)
        }}
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              void submit(input)
            }
          }}
          placeholder={s.placeholder}
          aria-label={s.placeholder}
          disabled={!sessionId || sending}
          rows={1}
        />
        {speech.supported && (
          <button
            type="button"
            className={speech.listening ? 'mic-button listening' : 'mic-button'}
            onClick={() => (speech.listening ? speech.stop() : speech.start(input))}
            disabled={!sessionId || sending}
            aria-label={speech.listening ? s.micStopLabel : s.micLabel}
            aria-pressed={speech.listening}
            title={`${speech.listening ? s.micStopLabel : s.micLabel}. ${s.voiceNote}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
              <path
                d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
        <button type="submit" disabled={!sessionId || sending || !input.trim()}>
          {s.send}
        </button>
      </form>

      <footer className="disclaimer-footer">
        <span>{s.disclaimer}</span>
        <span>{s.notAffiliated}</span>
      </footer>
    </div>
  )
}
