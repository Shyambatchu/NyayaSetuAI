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
      recognition.continuous = false
      recognition.maxAlternatives = 1

      const prefix = existingText.trim() ? `${existingText.trim()} ` : ''
      let heardAnything = false

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0].transcript)
          .join('')
        if (transcript.trim()) heardAnything = true
        onText(prefix + transcript)
      }
      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') setError('micDenied')
        else if (event.error !== 'aborted') setError('micError')
      }
      recognition.onend = () => {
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
