import { Fragment, useState } from 'react'
import type { STRINGS } from '../i18n'

type Strings = (typeof STRINGS)['en']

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

/** Answer text with [S1] markers turned into small links to their citation card. */
export function AnswerText({ content, messageId }: { content: string; messageId: string }) {
  const parts = content.split(MARKER)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <a key={i} className="cite-marker" href={`#cite-${messageId}-${part}`}>
            {part.slice(1)}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

function CitationCard({ citation, messageId, s }: { citation: Citation; messageId: string; s: Strings }) {
  const [open, setOpen] = useState(false)
  const repealed = citation.effective_status === 'repealed'
  const verified = citation.validation_status === 'verified'

  return (
    <li className="citation-card" id={`cite-${messageId}-${citation.marker}`}>
      <div className="citation-head">
        <span className="citation-marker">{citation.marker.slice(1)}</span>
        <div className="citation-title" lang="en">
          <strong>{citation.label}</strong>
          {citation.heading && <span className="citation-heading">{citation.heading}</span>}
        </div>
      </div>

      <div className="citation-badges">
        {repealed ? (
          <span className="badge badge-repealed">{s.repealed(citation.valid_to)}</span>
        ) : (
          <span className="badge badge-inforce">{s.inForceSince(citation.valid_from)}</span>
        )}
        {verified ? (
          <span className="badge badge-verified">{s.verified(citation.last_verified_at?.slice(0, 10) ?? null)}</span>
        ) : (
          <span className="badge badge-pending">{s.pendingReview}</span>
        )}
      </div>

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

      <button type="button" className="citation-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? s.hideText : s.showText}
      </button>
      {open && (
        <blockquote className="citation-text" lang="en">
          {citation.text}
        </blockquote>
      )}

      <a className="citation-source" href={citation.source_url} target="_blank" rel="noreferrer">
        {s.officialSource} ↗
      </a>
    </li>
  )
}

export function CitationList({
  citations,
  messageId,
  strings,
}: {
  citations: Citation[]
  messageId: string
  strings: Strings
}) {
  if (citations.length === 0) return null
  return (
    <ol className="citation-list" aria-label={strings.sources}>
      {citations.map((c) => (
        <CitationCard key={c.marker} citation={c} messageId={messageId} s={strings} />
      ))}
    </ol>
  )
}
