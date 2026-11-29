import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { AnswerText, CitationList, SourceChips, type Citation } from './components/Citations'
import { Composer } from './components/Composer'
import { Icon, type IconName } from './components/Icons'
import { Logo, LogoMark } from './components/Logo'
import { LANGS, STRINGS, initialLang, type Lang } from './i18n'
import { useSpeechInput } from './useSpeechInput'
import { useSpeechOutput } from './useSpeechOutput'

const READ_ALOUD_KEY = 'vidhiverse_read_aloud'
function initialReadAloud(): boolean {
  try {
    return localStorage.getItem(READ_ALOUD_KEY) === 'on'
  } catch {
    return false
  }
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1'
const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'VidhiVerse AI'
const APP_TAGLINE = import.meta.env.VITE_APP_TAGLINE ?? 'Understand Law. Access Justice.'
const LANG_STORAGE_KEY = 'vidhiverse_lang'
// Older builds kept only the server session across reloads, so follow-ups silently used a
// conversation that was no longer on screen. Now the whole chat is restored with it (see
// loadChats), and this old key is removed.
const LEGACY_SESSION_KEY = 'vidhiverse_session_id'
// Wide screens show full citation cards in a side panel; narrower ones show them inline.
const WIDE_QUERY = '(min-width: 1280px)'

type FeedbackKind = 'helpful' | 'not_helpful' | 'incorrect_citation' | 'incorrect_explanation'
const FEEDBACK_ICONS: Record<FeedbackKind, IconName> = {
  helpful: 'thumbUp',
  not_helpful: 'thumbDown',
  incorrect_citation: 'flag',
  incorrect_explanation: 'flag',
}

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  answerStatus?: string | null
  answerMode?: 'ai_explanation' | 'official_quotation' | 'decline'
  citations?: Citation[]
  urgency?: string
  language?: Lang
  feedback?: FeedbackKind
}

type Chat = { id: string; sessionId: string | null; title: string; messages: Message[]; lang: Lang; updatedAt: number }
type ErrorKey = 'serverDown' | 'sendFailed' | 'rateLimited'

// Chats survive a page refresh, but only in this browser's own storage, and only for a
// short while: legal questions can be personal and phones are often shared.
const CHATS_KEY = 'vidhiverse_chats_v1'
const MAX_SAVED_CHATS = 10
const KEEP_MS = 7 * 24 * 60 * 60 * 1000

type SavedChats = { currentId: string | null; chats: Chat[] }

function isChat(c: unknown): c is Chat {
  const x = c as Chat
  return !!x && typeof x.id === 'string' && Array.isArray(x.messages) && typeof x.updatedAt === 'number'
    && (['en', 'hi', 'te'] as string[]).includes(x.lang)
}

function loadChats(): { current: Chat | null; history: Chat[] } {
  try {
    const raw = localStorage.getItem(CHATS_KEY)
    if (!raw) return { current: null, history: [] }
    const saved = JSON.parse(raw) as SavedChats
    const cutoff = Date.now() - KEEP_MS
    const chats = (Array.isArray(saved.chats) ? saved.chats : [])
      .filter(isChat)
      .filter((c) => c.updatedAt >= cutoff)
      .map((c) => {
        // A question still waiting for its answer when the page closed is dropped.
        const messages = c.messages.at(-1)?.role === 'user' ? c.messages.slice(0, -1) : c.messages
        return { ...c, messages }
      })
      .filter((c) => c.messages.length > 0)
      .slice(0, MAX_SAVED_CHATS)
    const current = chats.find((c) => c.id === saved.currentId) ?? null
    return { current, history: chats.filter((c) => c !== current) }
  } catch {
    return { current: null, history: [] }
  }
}

function saveChats(currentId: string, chats: Chat[]) {
  try {
    const keep = chats.filter((c) => c.messages.length > 0).slice(0, MAX_SAVED_CHATS)
    if (keep.length === 0) localStorage.removeItem(CHATS_KEY)
    else localStorage.setItem(CHATS_KEY, JSON.stringify({ currentId, chats: keep } satisfies SavedChats))
  } catch {
    // storage full or unavailable: chats simply aren't kept
  }
}

class SessionExpiredError extends Error {}
class RateLimitedError extends Error {}

async function createSession(): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/chat/sessions`, { method: 'POST' })
  if (response.status === 429) throw new RateLimitedError()
  if (!response.ok) throw new Error('failed to create session')
  const data = await response.json()
  return data.session_id as string
}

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

const newChatId = () => crypto.randomUUID()

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

export default function App() {
  const [boot] = useState(loadChats)
  const [lang, setLang] = useState<Lang>(() => boot.current?.lang ?? initialLang())
  const [sessionId, setSessionId] = useState<string | null>(boot.current?.sessionId ?? null)
  const [chatId, setChatId] = useState<string>(() => boot.current?.id ?? newChatId())
  const [messages, setMessages] = useState<Message[]>(boot.current?.messages ?? [])
  const [history, setHistory] = useState<Chat[]>(boot.history)
  const [updatedAt, setUpdatedAt] = useState<number>(boot.current?.updatedAt ?? Date.now())
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null)
  const [failedQuestion, setFailedQuestion] = useState<string | null>(null)
  const [navOpen, setNavOpen] = useState(false) // drawer on tablet / mobile
  const [navCollapsed, setNavCollapsed] = useState(false) // desktop sidebar
  const [activeAnswerId, setActiveAnswerId] = useState<string | null>(null)
  const [highlight, setHighlight] = useState<{ id: string; marker: string } | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const drawerRef = useRef<HTMLElement>(null)
  const isWide = useMediaQuery(WIDE_QUERY)
  const s = STRINGS[lang]
  const speech = useSpeechInput(lang, setInput)
  const voice = useSpeechOutput()
  const [autoRead, setAutoRead] = useState<boolean>(initialReadAloud)

  useEffect(() => {
    try {
      localStorage.setItem(READ_ALOUD_KEY, autoRead ? 'on' : 'off')
    } catch {
      // storage unavailable
    }
  }, [autoRead])

  function toggleAutoRead() {
    if (autoRead) voice.stop()
    setAutoRead((v) => !v)
  }

  const startSession = useCallback(() => {
    freshSession()
      .then((id) => {
        setSessionId(id)
        setErrorKey(null)
      })
      .catch((err) => setErrorKey(err instanceof RateLimitedError ? 'rateLimited' : 'serverDown'))
  }, [])

  useEffect(() => {
    if (!sessionId) startSession()
    // Only on first load and after a reset; startSession is stable.
  }, [sessionId, startSession])

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang)
    } catch {
      // storage unavailable
    }
    document.documentElement.lang = LANGS.find((l) => l.code === lang)?.htmlLang ?? 'en'
  }, [lang])

  useEffect(() => {
    if (messages.length === 0) return
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, sending])

  // Drawer: close on Escape, move focus into it when it opens.
  useEffect(() => {
    if (!navOpen) return
    drawerRef.current?.querySelector<HTMLElement>('button, a')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setNavOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navOpen])

  const latestAnswer = [...messages].reverse().find((m) => m.role === 'assistant' && m.citations?.length)
  const panelAnswer = messages.find((m) => m.id === activeAnswerId) ?? latestAnswer

  async function submit(content: string) {
    const trimmed = content.trim()
    if (!trimmed || !sessionId || sending) return

    speech.stop()
    speech.clearError()
    voice.stop()
    setInput('')
    setErrorKey(null)
    setFailedQuestion(null)
    setSending(true)
    setNavOpen(false)
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'user', content: trimmed }])

    try {
      let reply
      try {
        reply = await sendMessage(sessionId, trimmed, lang)
      } catch (err) {
        // The demo server's database resets on restart, so a session can vanish.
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
          language: reply.language,
        },
      ])
      setActiveAnswerId(reply.citations?.length ? reply.id : null)
      setUpdatedAt(Date.now())
      if (autoRead) {
        // After the answer is on screen, and outside the send logic: a speech problem
        // can never turn a delivered answer into "could not be sent".
        const spokenLang = (reply.language as Lang) ?? lang
        window.setTimeout(() => voice.speak(reply.id, reply.content, spokenLang), 0)
      }
    } catch (err) {
      setErrorKey(err instanceof RateLimitedError ? 'rateLimited' : 'sendFailed')
      setFailedQuestion(trimmed)
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setSending(false)
    }
  }

  function retry() {
    if (errorKey === 'serverDown' || !sessionId) {
      startSession()
      return
    }
    if (failedQuestion) void submit(failedQuestion)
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

  // Keep the current conversation in "Recent chats" before switching away from it.
  function stashCurrent() {
    if (messages.length === 0) return
    const title = messages.find((m) => m.role === 'user')?.content ?? s.newChat
    setHistory((prev) => [{ id: chatId, sessionId, title, messages, lang, updatedAt }, ...prev.filter((c) => c.id !== chatId)])
  }

  function newChat() {
    voice.stop()
    stashCurrent()
    setChatId(newChatId())
    setMessages([])
    setUpdatedAt(Date.now())
    setActiveAnswerId(null)
    setErrorKey(null)
    setFailedQuestion(null)
    setInput('')
    setNavOpen(false)
    setSessionId(null) // triggers a fresh session
  }

  // One conversation, one language: switching language mid-chat starts a fresh chat in
  // the new language and keeps the previous one under "Recent chats".
  function changeLanguage(next: Lang) {
    if (next === lang) return
    voice.stop()
    if (messages.length > 0) newChat()
    setLang(next)
  }

  function openChat(chat: Chat) {
    if (chat.id === chatId) {
      setNavOpen(false)
      return
    }
    stashCurrent()
    setChatId(chat.id)
    setMessages(chat.messages)
    setSessionId(chat.sessionId)
    setUpdatedAt(chat.updatedAt)
    setLang(chat.lang) // a conversation reopens in the language it was held in
    setActiveAnswerId(null)
    setErrorKey(null)
    setNavOpen(false)
  }

  function openSource(messageId: string, marker: string) {
    setActiveAnswerId(messageId)
    setHighlight({ id: messageId, marker })
    requestAnimationFrame(() => {
      const id = isWide ? `panel-${messageId}-${marker}` : `cite-${messageId}-${marker}`
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
    window.setTimeout(() => setHighlight(null), 1600)
  }

  const recent: Chat[] = [
    ...(messages.length
      ? [{ id: chatId, sessionId, title: messages.find((m) => m.role === 'user')?.content ?? '', messages, lang, updatedAt }]
      : []),
    ...history.filter((c) => c.id !== chatId),
  ]

  useEffect(() => {
    saveChats(chatId, recent)
    // recent is derived from exactly these values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId, messages, history, sessionId, lang, updatedAt])

  function clearChats() {
    if (!window.confirm(s.clearConfirm)) return
    voice.stop()
    setHistory([])
    setChatId(newChatId())
    setMessages([])
    setUpdatedAt(Date.now())
    setActiveAnswerId(null)
    setErrorKey(null)
    setFailedQuestion(null)
    setNavOpen(false)
    setSessionId(null)
    try {
      localStorage.removeItem(CHATS_KEY)
    } catch {
      // storage unavailable
    }
  }

  const inWelcome = messages.length === 0 && !sending

  const langSwitch = (
    <div className="lang-switch" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          className={l.code === lang ? 'lang-option active' : 'lang-option'}
          aria-pressed={l.code === lang}
          aria-label={l.label}
          onClick={() => changeLanguage(l.code)}
          disabled={sending}
        >
          <span className="lang-long">{l.label}</span>
          <span className="lang-short" aria-hidden="true">
            {l.short}
          </span>
        </button>
      ))}
    </div>
  )

  const topicIcon: Record<string, IconName> = { constitution: 'scale', criminal: 'gavel', consumer: 'cart' }

  return (
    <div className={`shell${navCollapsed ? ' nav-collapsed' : ''}${navOpen ? ' nav-open' : ''}`}>
      {/* Sidebar: persistent on desktop, drawer on tablet and mobile */}
      <aside className="sidebar" ref={drawerRef} aria-label="Navigation">
        <div className="sidebar-head">
          <Logo name={APP_NAME} />
          <button type="button" className="icon-button drawer-close" onClick={() => setNavOpen(false)} aria-label={s.closeMenu}>
            <Icon name="close" />
          </button>
        </div>
        <p className="sidebar-tagline">{APP_TAGLINE}</p>

        <button type="button" className="new-chat-button" onClick={newChat}>
          <Icon name="plus" />
          {s.newChat}
        </button>

        <nav className="sidebar-section" aria-label={s.recentChats}>
          <h2 className="sidebar-heading">{s.recentChats}</h2>
          {recent.length === 0 ? (
            <p className="sidebar-empty">{s.noRecent}</p>
          ) : (
            <ul className="recent-list">
              {recent.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className={c.id === chatId ? 'recent-item active' : 'recent-item'}
                    aria-current={c.id === chatId ? 'true' : undefined}
                    onClick={() => openChat(c)}
                  >
                    <Icon name="chat" size={16} />
                    <span>{c.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="sidebar-note">{s.savedNote}</p>
          {recent.length > 0 && (
            <button type="button" className="clear-chats" onClick={clearChats} disabled={sending}>
              <Icon name="close" size={16} />
              {s.clearChats}
            </button>
          )}
        </nav>

        <nav className="sidebar-section" aria-label={s.topicsHeading}>
          <h2 className="sidebar-heading">{s.topicsHeading}</h2>
          <ul className="topic-list">
            {s.topics.map((t) => (
              <li key={t.key}>
                <button type="button" className="topic-item" onClick={() => void submit(t.question)} disabled={!sessionId || sending}>
                  <Icon name={topicIcon[t.key]} size={18} />
                  <span>{t.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-foot">
          <p>{s.disclaimer}</p>
          <p>{s.notAffiliated}</p>
        </div>
      </aside>
      <div className="scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />

      <div className="main">
        <header className="topbar">
          <button type="button" className="icon-button nav-toggle" onClick={() => setNavOpen(true)} aria-label={s.menu}>
            <Icon name="menu" />
          </button>
          <button
            type="button"
            className="icon-button collapse-toggle"
            onClick={() => setNavCollapsed((v) => !v)}
            aria-label={navCollapsed ? s.menu : s.closeMenu}
            aria-pressed={!navCollapsed}
          >
            <Icon name="sidebar" />
          </button>
          <div className="topbar-brand">
            <LogoMark size={30} />
            <span className="topbar-name">{APP_NAME}</span>
          </div>
          <div className="topbar-spacer" />
          {voice.supported && (
            <button
              type="button"
              className={autoRead ? 'icon-button read-toggle on' : 'icon-button read-toggle'}
              onClick={toggleAutoRead}
              aria-pressed={autoRead}
              aria-label={autoRead ? s.readAloudOn : s.readAloudOff}
              title={autoRead ? s.readAloudOn : s.readAloudOff}
            >
              <Icon name={autoRead ? 'speaker' : 'speakerOff'} />
            </button>
          )}
          {langSwitch}
          {!inWelcome && (
            <button type="button" className="icon-button topbar-new" onClick={newChat} aria-label={s.newChat} title={s.newChat}>
              <Icon name="plus" />
            </button>
          )}
        </header>

        {s.betaNote && <div className="beta-note">{s.betaNote}</div>}

        <div className="scroll" ref={scrollRef}>
          {inWelcome ? (
            <section className="welcome" aria-labelledby="welcome-title">
              <div className="welcome-brand">
                <LogoMark size={52} />
                <p className="welcome-eyebrow">{APP_TAGLINE}</p>
              </div>
              <h1 id="welcome-title">{s.welcomeTitle}</h1>
              <p className="welcome-intro">{s.welcomeIntro}</p>

              <Composer
                value={input}
                onChange={setInput}
                onSubmit={() => void submit(input)}
                disabled={!sessionId || sending}
                busy={sending}
                placeholder={s.welcomePlaceholder}
                speech={speech}
                s={s}
                variant="hero"
              />
              {(speech.listening || speech.error) && (
                <p className={speech.error ? 'voice-status voice-status-error' : 'voice-status'} aria-live="polite">
                  {speech.error ? s[speech.error] : `${s.listening} ${s.voiceNote}`}
                </p>
              )}
              {errorKey && (
                <div className="error-banner" role="alert">
                  <Icon name="alert" />
                  <span>{s[errorKey]}</span>
                  <button type="button" className="retry-button" onClick={retry}>
                    <Icon name="refresh" size={16} />
                    {s.retry}
                  </button>
                </div>
              )}

              <h2 className="section-label">{s.suggestedHeading}</h2>
              <div className="suggested-grid">
                {s.suggested.map((q) => (
                  <button key={q} type="button" className="suggested-card" disabled={!sessionId} onClick={() => void submit(q)}>
                    <span>{q}</span>
                    <Icon name="send" size={18} />
                  </button>
                ))}
              </div>

              <h2 className="section-label">{s.topicsHeading}</h2>
              <div className="topic-chips">
                {s.topics.map((t) => (
                  <button key={t.key} type="button" className="topic-chip" disabled={!sessionId} onClick={() => void submit(t.question)}>
                    <Icon name={topicIcon[t.key]} size={18} />
                    {t.label}
                  </button>
                ))}
              </div>

              <ul className="trust-row">
                {s.trust.map(([icon, label]) => (
                  <li key={label}>
                    <span className="trust-icon">
                      <Icon name={icon as IconName} size={18} />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>

              <p className="welcome-disclaimer">
                {s.disclaimer} {s.notAffiliated}
              </p>
            </section>
          ) : (
            <div className="conversation" aria-live="polite">
              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="msg msg-user">
                    <div className="bubble-user">{m.content}</div>
                  </div>
                ) : (
                  <article key={m.id} className="msg msg-assistant" aria-label={s.assistant}>
                    <div className="avatar" aria-hidden="true">
                      <LogoMark size={30} />
                    </div>
                    <div className="answer">
                      {m.urgency === 'immediate_safety' && (
                        <a className="urgent-callout" href="tel:112">
                          <Icon name="phone" />
                          <span>{s.urgentBadge}</span>
                        </a>
                      )}
                      {m.answerMode && m.answerMode !== 'decline' && (
                        <p className={`mode-pill mode-${m.answerMode}`}>
                          {m.answerMode === 'ai_explanation' ? s.aiExplanationLabel : s.officialQuotationLabel}
                        </p>
                      )}
                      <div className="answer-card">
                        <AnswerText content={m.content} onMarker={(marker) => openSource(m.id, marker)} />
                      </div>
                      {m.language && m.language !== 'en' && !!m.citations?.length && STRINGS[m.language].sourceLanguageNote && (
                        <p className="language-note">{STRINGS[m.language].sourceLanguageNote}</p>
                      )}
                      {m.answerStatus === 'insufficient_sources' && <p className="decline-pill">{s.declined}</p>}

                      {!!m.citations?.length &&
                        (isWide ? (
                          <SourceChips citations={m.citations} onOpen={(marker) => openSource(m.id, marker)} s={s} />
                        ) : (
                          <CitationList
                            citations={m.citations}
                            idPrefix={`cite-${m.id}`}
                            s={s}
                            highlight={highlight?.id === m.id ? highlight.marker : null}
                          />
                        ))}

                      {voice.supported &&
                        (() => {
                          const answerLang = m.language ?? lang
                          const available = voice.canSpeak(answerLang)
                          const playing = voice.speakingId === m.id
                          return (
                            <button
                              type="button"
                              className={playing ? 'listen-button playing' : 'listen-button'}
                              onClick={() => (playing ? voice.stop() : voice.speak(m.id, m.content, answerLang))}
                              disabled={!available}
                              aria-pressed={playing}
                              title={available ? undefined : STRINGS[answerLang].noVoice}
                            >
                              <Icon name={playing ? 'stopSquare' : 'speaker'} size={16} />
                              {playing ? s.stopListening : s.listen}
                              {!available && <span className="listen-note">· {STRINGS[answerLang].noVoice}</span>}
                            </button>
                          )
                        })()}
                      {m.feedback ? (
                        <p className="feedback-thanks" role="status">
                          <Icon name="check" size={16} />
                          {s.feedbackThanks}
                        </p>
                      ) : (
                        <div className="feedback-row" role="group" aria-label={s.feedbackPrompt}>
                          <span className="feedback-prompt">{s.feedbackPrompt}</span>
                          {(Object.keys(FEEDBACK_ICONS) as FeedbackKind[])
                            .filter((k) => m.citations?.length || k === 'helpful' || k === 'not_helpful')
                            .map((k) => (
                              <button key={k} type="button" className="feedback-button" onClick={() => void rate(m.id, k)}>
                                <Icon name={FEEDBACK_ICONS[k]} size={15} />
                                {s.feedback[k]}
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </article>
                ),
              )}

              {sending && (
                <div className="msg msg-assistant" aria-live="polite">
                  <div className="avatar" aria-hidden="true">
                    <LogoMark size={30} />
                  </div>
                  <div className="answer">
                    <div className="answer-card skeleton">
                      <span className="typing-label">
                        <span className="typing-dots" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                        {s.thinking}
                      </span>
                      <span className="skeleton-line" />
                      <span className="skeleton-line short" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {!inWelcome && (
          <div className="dock">
            {errorKey && (
              <div className="error-banner" role="alert">
                <Icon name="alert" />
                <span>{s[errorKey]}</span>
                <button type="button" className="retry-button" onClick={retry}>
                  <Icon name="refresh" size={16} />
                  {s.retry}
                </button>
              </div>
            )}
            {(speech.listening || speech.error) && (
              <p className={speech.error ? 'voice-status voice-status-error' : 'voice-status'} aria-live="polite">
                {speech.error ? s[speech.error] : `${s.listening} ${s.voiceNote}`}
              </p>
            )}
            <Composer
              value={input}
              onChange={setInput}
              onSubmit={() => void submit(input)}
              disabled={!sessionId || sending}
              busy={sending}
              placeholder={s.placeholder}
              speech={speech}
              s={s}
              variant="dock"
              autoFocus={isWide}
            />
            <p className="dock-disclaimer">{s.disclaimer}</p>
          </div>
        )}
      </div>

      {/* Sources panel: wide screens only; narrower screens show the cards inline */}
      {isWide && (
        <aside className="sources-panel" aria-label={s.sourcesTitle}>
          <h2 className="panel-title">{s.sourcesTitle}</h2>
          {panelAnswer?.citations?.length ? (
            <>
              {panelAnswer.language && panelAnswer.language !== 'en' && STRINGS[panelAnswer.language].sourceLanguageNote && (
                <p className="language-note">{STRINGS[panelAnswer.language].sourceLanguageNote}</p>
              )}
              <CitationList
                key={panelAnswer.id}
                citations={panelAnswer.citations}
                idPrefix={`panel-${panelAnswer.id}`}
                s={s}
                highlight={highlight?.id === panelAnswer.id ? highlight.marker : null}
              />
            </>
          ) : (
            <p className="panel-empty">{s.sourcesEmpty}</p>
          )}
        </aside>
      )}
    </div>
  )
}
