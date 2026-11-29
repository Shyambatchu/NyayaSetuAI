import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lang } from './i18n'

/** Minimal typing for the browser Web Speech API (not in every TS DOM lib). */
type RecognitionResultList = ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>
type Recognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: { results: RecognitionResultList }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}
type RecognitionCtor = new () => Recognition

const SPEECH_LANG: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN' }

function recognitionCtor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export type SpeechError = 'micDenied' | 'micError'

/**
 * Voice input: the browser turns speech into text, which is put in the text box
 * for the user to check. Nothing is sent automatically, because a misheard
 * section number ("302" vs "320") would change the legal answer.
 */
const IS_ANDROID = /Android/i.test(navigator.userAgent)
const SILENCE_MS = 2200 // stop this long after the last recognised words
const NO_SPEECH_MS = 8000 // stop if nothing is said at all
const MAX_LISTEN_MS = 45000 // hard cap for one recording

export function useSpeechInput(lang: Lang, onText: (text: string) => void) {
  const [supported] = useState(() => recognitionCtor() !== null)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<SpeechError | null>(null)
  const recognitionRef = useRef<Recognition | null>(null)

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
  }, [])

  const start = useCallback(
    (existingText: string) => {
      const Ctor = recognitionCtor()
      if (!Ctor || recognitionRef.current) return
      setError(null)

      const recognition = new Ctor()
      recognition.lang = SPEECH_LANG[lang]
      recognition.interimResults = true
      // Desktop: keep listening through natural pauses in a longer question, and stop
      // after a short silence. Android Chrome repeats words in continuous mode, so it
      // keeps the single-phrase mode, which ends at the speaker's pause by itself.
      recognition.continuous = !IS_ANDROID
      recognition.maxAlternatives = 1

      const prefix = existingText.trim() ? `${existingText.trim()} ` : ''
      let heardAnything = false
      let silenceTimer: number | undefined
      const stopAfter = (ms: number) => {
        window.clearTimeout(silenceTimer)
        silenceTimer = window.setTimeout(() => recognition.stop(), ms)
      }
      const hardStop = window.setTimeout(() => recognition.stop(), MAX_LISTEN_MS)
      stopAfter(NO_SPEECH_MS)

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0].transcript)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
        if (transcript) heardAnything = true
        onText(prefix + transcript)
        if (recognition.continuous) stopAfter(SILENCE_MS)
        else window.clearTimeout(silenceTimer) // single-phrase mode ends on its own
      }
      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') setError('micDenied')
        else if (event.error !== 'aborted') setError('micError')
      }
      recognition.onend = () => {
        window.clearTimeout(silenceTimer)
        window.clearTimeout(hardStop)
        // Not current any more means it was cancelled (language switch, unmount): no error.
        const cancelled = recognitionRef.current !== recognition
        if (!cancelled) recognitionRef.current = null
        setListening(false)
        if (!cancelled && !heardAnything) setError((current) => current ?? 'micError')
      }

      recognitionRef.current = recognition
      try {
        recognition.start()
        setListening(true)
      } catch {
        recognitionRef.current = null
        setError('micError')
      }
    },
    [lang, onText],
  )

  // Switching language mid-sentence or leaving the page ends the current recording.
  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current
      recognitionRef.current = null
      recognition?.abort()
    }
  }, [lang])

  return { supported, listening, error, start, stop, clearError: () => setError(null) }
}
