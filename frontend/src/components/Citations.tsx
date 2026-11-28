import { Fragment, useState } from 'react'

export type Citation = {
  marker: string
  act_title: string
  label: string
  heading: string | null
  text: string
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

function CitationCard({ citation, messageId }: { citation: Citation; messageId: string }) {
  const [open, setOpen] = useState(false)
  const repealed = citation.effective_status === 'repealed'
  const verified = citation.validation_status === 'verified'

  return (
    <li className="citation-card" id={`cite-${messageId}-${citation.marker}`}>
      <div className="citation-head">
        <span className="citation-marker">{citation.marker.slice(1)}</span>
        <div className="citation-title">
          <strong>{citation.label}</strong>
          {citation.heading && <span className="citation-heading">{citation.heading}</span>}
        </div>
      </div>

      <div className="citation-badges">
        {repealed ? (
          <span className="badge badge-repealed">
            Repealed{citation.valid_to ? ` (in force until ${citation.valid_to})` : ''}
          </span>
        ) : (
          <span className="badge badge-inforce">In force</span>
        )}
        {verified ? (
          <span className="badge badge-verified">
            Text verified{citation.last_verified_at ? ` ${citation.last_verified_at.slice(0, 10)}` : ''}
          </span>
        ) : (
          <span className="badge badge-pending">Text pending legal review</span>
        )}
      </div>

      {citation.replaced_by && <p className="citation-replaced">Replaced by {citation.replaced_by}</p>}

      <button type="button" className="citation-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Hide official text' : 'Show official text'}
      </button>
      {open && <blockquote className="citation-text">{citation.text}</blockquote>}

      <a className="citation-source" href={citation.source_url} target="_blank" rel="noreferrer">
        Official source ↗
      </a>
    </li>
  )
}

export function CitationList({ citations, messageId }: { citations: Citation[]; messageId: string }) {
  if (citations.length === 0) return null
  return (
    <ol className="citation-list" aria-label="Sources">
      {citations.map((c) => (
        <CitationCard key={c.marker} citation={c} messageId={messageId} />
      ))}
    </ol>
  )
}
