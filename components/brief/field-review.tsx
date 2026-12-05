'use client'

import { useEffect, useState } from 'react'
import { Check, Pencil, Quote, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FIELD_MAP, type BriefField, type FieldId } from '@/lib/brief/fields'
import { cn } from '@/lib/utils'
import { StatusBadge } from './status-badge'

interface FieldReviewProps {
  fields: BriefField[]
  activeField: FieldId | null
  onActivate: (id: FieldId | null) => void
  onUpdate: (id: FieldId, patch: Partial<BriefField>) => void
}

export function FieldReview({ fields, activeField, onActivate, onUpdate }: FieldReviewProps) {
  return (
    <section aria-labelledby="fields-heading" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="fields-heading" className="text-sm font-medium">
          Field review
        </h2>
        <span className="text-xs text-muted-foreground">Facts stay separate from suggestions</span>
      </div>
      <ul className="flex flex-col gap-3">
        {fields.map((f) => (
          <FieldCard
            key={f.id}
            field={f}
            active={activeField === f.id}
            onActivate={onActivate}
            onUpdate={onUpdate}
          />
        ))}
      </ul>
    </section>
  )
}

function FieldCard({
  field,
  active,
  onActivate,
  onUpdate,
}: {
  field: BriefField
  active: boolean
  onActivate: (id: FieldId | null) => void
  onUpdate: (id: FieldId, patch: Partial<BriefField>) => void
}) {
  const def = FIELD_MAP[field.id]
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(field.value)

  useEffect(() => {
    setDraft(field.value)
  }, [field.value])

  function recordDecision() {
    const value = draft.trim()
    if (!value) return
    onUpdate(field.id, {
      status: 'agreed',
      value,
      note: 'Decided by the team.',
      decidedAt: new Date().toISOString(),
    })
    setEditing(false)
  }

  function reopen() {
    onUpdate(field.id, {
      status: field.evidence ? 'unclear' : 'missing',
      value: '',
      note: field.evidence ? 'Reopened for review.' : 'Not specified in the request.',
      decidedAt: null,
    })
    setDraft('')
  }

  return (
    <li
      id={`field-${field.id}`}
      onMouseEnter={() => field.evidence && onActivate(field.id)}
      onMouseLeave={() => onActivate(null)}
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-card p-4 transition-shadow',
        active && 'ring-2 ring-ring',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold">{def.label}</h3>
          <p className="text-xs text-muted-foreground">{def.description}</p>
        </div>
        <StatusBadge status={field.status} className="shrink-0" />
      </div>

      {field.value && !editing && (
        <p className="text-sm leading-relaxed">{field.value}</p>
      )}

      {field.evidence && (
        <p className="flex items-start gap-2 rounded-md bg-muted/60 px-3 py-2 font-mono text-xs leading-relaxed">
          <Quote className="mt-0.5 size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>
            <span className="sr-only">Source excerpt: </span>&ldquo;{field.evidence}&rdquo;
          </span>
        </p>
      )}

      {field.status !== 'confirmed' && field.note && (
        <p className="text-sm leading-relaxed text-muted-foreground">{field.note}</p>
      )}

      {field.suggestion && field.status !== 'agreed' && (
        <p className="rounded-md border border-dashed px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          <span className="font-mono uppercase">Unverified suggestion · </span>
          {field.suggestion}
        </p>
      )}

      {editing ? (
        <div className="flex flex-col gap-2">
          <label htmlFor={`draft-${field.id}`} className="text-xs font-medium">
            Record what was decided
          </label>
          <input
            id={`draft-${field.id}`}
            value={draft}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return
                recordDecision()
              }
              if (e.key === 'Escape') setEditing(false)
            }}
            placeholder={def.defaultQuestion}
            className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={recordDecision} disabled={!draft.trim()}>
              <Check aria-hidden="true" />
              Mark agreed
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {field.status !== 'confirmed' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setDraft(field.value)
                setEditing(true)
              }}
            >
              <Pencil aria-hidden="true" />
              {field.status === 'agreed' ? 'Edit decision' : 'Record decision'}
            </Button>
          )}
          {field.status === 'agreed' && (
            <Button size="sm" variant="ghost" onClick={reopen}>
              <RotateCcw aria-hidden="true" />
              Reopen
            </Button>
          )}
        </div>
      )}
    </li>
  )
}
