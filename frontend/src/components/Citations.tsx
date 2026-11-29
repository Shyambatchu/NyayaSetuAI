import { Fragment, useState } from 'react'
import type { UiStrings } from '../i18n'
import { Icon } from './Icons'

export type Citation = {
  marker: string
  act_title: string
  label: string
  heading: string | null
  text: string
  quote: string | null
  source_url: string
  effective_status: string
  validation_status: string
  valid_from: string
  valid_to: string | null
  last_verified_at: string | null
  replaced_by: string | null
}

const MARKER = /\[(S\d+)\]/g

/** Answer text with [S1] markers turned into small buttons that open their source. */
export function AnswerText({
  content,
  onMarker,
}: {
  content: string
  onMarker: (marker: string) => void
}) {
  const parts = content.split(MARKER)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <button
            key={i}
            type="button"
            className="cite-marker"
            onClick={() => onMarker(part)}
            aria-label={`Source ${part.slice(1)}`}
          >
            {part.slice(1)}
          </button>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

function Badges({ citation, s }: { citation: Citation; s: UiStrings }) {
  const repealed = citation.effective_status === 'repealed'
  const verified = citation.validation_status === 'verified'
  return (
    <div className="badges">
      {repealed ? (
        <span className="badge badge-repealed">{s.repealed(citation.valid_to)}</span>
      ) : (
        <span className="badge badge-inforce">{s.inForceSince(citation.valid_from)}</span>
      )}
      {/* Never say "verified" unless the stored text really has been checked. */}
      {verified ? (
        <span className="badge badge-verified">{s.verified(citation.last_verified_at?.slice(0, 10) ?? null)}</span>
      ) : (
        <span className="badge badge-pending">{s.pendingReview}</span>
      )}
    </div>
  )
}

export function CitationCard({
  citation,
  domId,
  s,
  highlighted = false,
}: {
  citation: Citation
  domId: string
  s: UiStrings
  highlighted?: boolean
}) {
  const [open, setOpen] = useState(false)
  return (
    <li className={highlighted ? 'citation-card highlighted' : 'citation-card'} id={domId}>
      <div className="citation-head">
        <span className="citation-marker" aria-hidden="true">
          {citation.marker.slice(1)}
        </span>
        <div className="citation-title" lang="en">
          <strong>{citation.label}</strong>
          {citation.heading && <span className="citation-heading">{citation.heading}</span>}
        </div>
      </div>

      <Badges citation={citation} s={s} />

      {citation.quote && (
        <figure className="citation-quote">
          <figcaption>{s.quotedText}</figcaption>
          <blockquote lang="en">“{citation.quote}”</blockquote>
        </figure>
      )}

      {citation.replaced_by && (
        <p className="citation-replaced">
          {s.replacedBy}: <span lang="en">{citation.replaced_by}</span>
        </p>
      )}

      <div className="citation-actions">
        <button type="button" className="text-button" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <span className={open ? 'chevron open' : 'chevron'}>
            <Icon name="chevron" size={16} />
          </span>
          {open ? s.hideText : s.showText}
        </button>
        <a className="text-button" href={citation.source_url} target="_blank" rel="noreferrer">
          {s.officialSource}
          <Icon name="external" size={14} />
        </a>
      </div>
      {open && (
        <blockquote className="citation-text" lang="en">
          {citation.text}
        </blockquote>
      )}
    </li>
  )
}

export function CitationList({
  citations,
  idPrefix,
  s,
  highlight,
}: {
  citations: Citation[]
  idPrefix: string
  s: UiStrings
  highlight?: string | null
}) {
  if (citations.length === 0) return null
  return (
    <ol className="citation-list" aria-label={s.sources}>
      {citations.map((c) => (
        <CitationCard
          key={c.marker}
          citation={c}
          domId={`${idPrefix}-${c.marker}`}
          s={s}
          highlighted={highlight === c.marker}
        />
      ))}
    </ol>
  )
}

/** Compact source chips shown under an answer on wide screens, where full cards live in the side panel. */
export function SourceChips({
  citations,
  onOpen,
  s,
}: {
  citations: Citation[]
  onOpen: (marker: string) => void
  s: UiStrings
}) {
  if (citations.length === 0) return null
  return (
    <div className="source-chips" aria-label={s.sources}>
      {citations.map((c) => (
        <button key={c.marker} type="button" className="source-chip" onClick={() => onOpen(c.marker)} lang="en">
          <span className="source-chip-num">{c.marker.slice(1)}</span>
          <span className="source-chip-label">{c.label}</span>
          {c.effective_status === 'repealed' && <span className="source-chip-flag">{s.repealed(null)}</span>}
        </button>
      ))}
    </div>
  )
}
