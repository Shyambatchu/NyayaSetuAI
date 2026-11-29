import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lang } from './i18n'

/**
 * Read answers aloud with the browser's own speech synthesis (no extra service).
 * A language is only spoken with a voice for that language: Telugu text is never
 * read by an English voice. Long answers are split into sentences, because some
 * browsers cut a single long utterance off after about 15 seconds.
 */
const VOICE_LANG: Record<Lang, string[]> = {
  en: ['en-IN', 'en-GB', 'en-US', 'en'],
  hi: ['hi-IN', 'hi'],
  te: ['te-IN', 'te'],
}

const synth: SpeechSynthesis | null = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null

function pickVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | null {
  for (const code of VOICE_LANG[lang]) {
    const lower = code.toLowerCase()
    const matches = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lower))
    if (matches.length) {
      // Prefer natural/online voices where the browser offers them (Edge, Android).
      return matches.find((v) => /natural|online|google/i.test(v.name)) ?? matches[0]
    }
  }
  return null
}

/** Text a listener should hear: no [S1] markers, no URLs, sentence-sized chunks. */
export function speakableChunks(text: string): string[] {
  const clean = text
    .replace(/\s*\[S\d+\]/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[“”"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  const sentences = clean.match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g) ?? [clean]
  const chunks: string[] = []
  for (const s of sentences.map((x) => x.trim()).filter(Boolean)) {
    if (s.length <= 220) {
      chunks.push(s)
      continue
    }
    // Very long legal sentences: split on commas and semicolons.
    let current = ''
    for (const part of s.split(/(?<=[,;:—])\s+/)) {
      if ((current + ' ' + part).trim().length > 220 && current) {
        chunks.push(current.trim())
        current = part
      } else {
        current = `${current} ${part}`
      }
    }
    if (current.trim()) chunks.push(current.trim())
  }
  return chunks
}

export function useSpeechOutput() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => synth?.getVoices() ?? [])
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const runRef = useRef(0) // each speak() call gets a run number; stale callbacks are ignored

  useEffect(() => {
    if (!synth) return
    const load = () => setVoices(synth.getVoices())
    synth.addEventListener('voiceschanged', load)
    return () => synth.removeEventListener('voiceschanged', load)
  }, [])

  const stop = useCallback(() => {
    runRef.current += 1
    synth?.cancel()
    setSpeakingId(null)
  }, [])

  const canSpeak = useCallback((lang: Lang) => !!synth && pickVoice(voices, lang) !== null, [voices])

  const speak = useCallback(
    (id: string, text: string, lang: Lang) => {
      // Reading aloud is an extra: whatever goes wrong here must never affect the chat.
      try {
        if (!synth) return false
        const voice = pickVoice(voices, lang)
        if (!voice) return false
        synth.cancel()
        const run = ++runRef.current
        const chunks = speakableChunks(text)
        if (!chunks.length) return false
        setSpeakingId(id)
        chunks.forEach((chunk, i) => {
          const u = new SpeechSynthesisUtterance(chunk)
          if (voice instanceof SpeechSynthesisVoice) u.voice = voice
          u.lang = voice.lang
          u.rate = 0.95
          if (i === chunks.length - 1) {
            u.onend = () => runRef.current === run && setSpeakingId(null)
          }
          u.onerror = () => runRef.current === run && setSpeakingId(null)
          synth.speak(u)
        })
        return true
      } catch {
        setSpeakingId(null)
        return false
      }
    },
    [voices],
  )

  // Stop speaking when the page goes away.
  useEffect(() => () => synth?.cancel(), [])

  return { supported: !!synth, speakingId, speak, stop, canSpeak }
}
