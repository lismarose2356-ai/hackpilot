'use client'

import { Fragment, useMemo } from 'react'
import { FIELD_MAP, type BriefField, type FieldId } from '@/lib/brief/fields'
import { findExcerpt } from '@/lib/brief/evidence'
import { cn } from '@/lib/utils'
import { STATUS_STYLES } from './status-badge'

interface EvidenceLensProps {
  request: string
  fields: BriefField[]
  activeField: FieldId | null
  onActivate: (id: FieldId | null) => void
}

interface Segment {
  text: string
  field?: BriefField
}

function buildSegments(request: string, fields: BriefField[]): Segment[] {
  const ranges = fields
    .filter((f) => f.evidence)
    .map((f) => ({ field: f, range: findExcerpt(request, f.evidence!) }))
    .filter((r): r is { field: BriefField; range: { start: number; end: number } } => !!r.range)
    .sort((a, b) => a.range.start - b.range.start)

  const segments: Segment[] = []
  let cursor = 0
  for (const { field, range } of ranges) {
    if (range.start < cursor) continue
    if (range.start > cursor) segments.push({ text: request.slice(cursor, range.start) })
    segments.push({ text: request.slice(range.start, range.end), field })
    cursor = range.end
  }
  if (cursor < request.length) segments.push({ text: request.slice(cursor) })
  return segments
}

export function EvidenceLens({ request, fields, activeField, onActivate }: EvidenceLensProps) {
  const segments = useMemo(() => buildSegments(request, fields), [request, fields])

  return (
    <section aria-labelledby="lens-heading" className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="lens-heading" className="text-sm font-medium">
          Evidence Lens
        </h2>
        <span className="font-mono text-[11px] text-muted-foreground">verbatim source</span>
      </div>
      <blockquote className="whitespace-pre-wrap rounded-lg bg-muted/60 p-4 text-[15px] leading-loose">
        {segments.length === 0 && <span className="text-muted-foreground">No request text.</span>}
        {segments.map((seg, i) =>
          seg.field ? (
            <button
              key={i}
              type="button"
              onMouseEnter={() => onActivate(seg.field!.id)}
              onMouseLeave={() => onActivate(null)}
              onFocus={() => onActivate(seg.field!.id)}
              onBlur={() => onActivate(null)}
              onClick={() =>
                document.getElementById(`field-${seg.field!.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
              aria-label={`${seg.text} — evidence for ${FIELD_MAP[seg.field.id].label} (${seg.field.status})`}
              className={cn(
                'rounded-sm px-0.5 underline decoration-2 underline-offset-4 transition-shadow',
                STATUS_STYLES[seg.field.status].mark,
                activeField === seg.field.id && 'ring-2 ring-ring',
              )}
            >
              {seg.text}
            </button>
          ) : (
            <Fragment key={i}>{seg.text}</Fragment>
          ),
        )}
      </blockquote>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Highlights are the exact phrases each field relies on. Unhighlighted text was not used as
        evidence.
      </p>
    </section>
  )
}
