import { useEffect, useRef } from 'react'
import type { UiStrings } from '../i18n'
import { Icon } from './Icons'

type Speech = {
  supported: boolean
  listening: boolean
  start: (existing: string) => void
  stop: () => void
}

export function Composer({
  value,
  onChange,
  onSubmit,
  disabled,
  busy,
  placeholder,
  speech,
  s,
  variant,
  autoFocus = false,
}: {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  disabled: boolean
  busy: boolean
  placeholder: string
  speech: Speech
  s: UiStrings
  variant: 'hero' | 'dock'
  autoFocus?: boolean
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const max = variant === 'hero' ? 200 : 160

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, max)}px`
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden'
  }, [value, max])

  useEffect(() => {
    if (autoFocus && !busy) ref.current?.focus({ preventScroll: true })
  }, [autoFocus, busy])

  return (
    <form
      className={`composer composer-${variant}`}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <textarea
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            onSubmit()
          }
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        disabled={disabled}
        rows={variant === 'hero' ? 2 : 1}
      />
      <div className="composer-actions">
        {speech.supported && (
          <button
            type="button"
            className={speech.listening ? 'icon-button mic-button listening' : 'icon-button mic-button'}
            onClick={() => (speech.listening ? speech.stop() : speech.start(value))}
            disabled={disabled}
            aria-label={speech.listening ? s.micStopLabel : s.micLabel}
            aria-pressed={speech.listening}
            title={`${speech.listening ? s.micStopLabel : s.micLabel}. ${s.voiceNote}`}
          >
            <Icon name="mic" />
          </button>
        )}
        <button type="submit" className="send-button" disabled={disabled || busy || !value.trim()} aria-label={s.send}>
          <span className="send-label">{s.send}</span>
          <Icon name="send" />
        </button>
      </div>
    </form>
  )
}
