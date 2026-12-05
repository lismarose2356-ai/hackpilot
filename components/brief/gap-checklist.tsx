'use client'

import { FIELD_DEFS, type BriefField, type FieldId } from '@/lib/brief/fields'
import { StatusBadge } from './status-badge'

interface GapChecklistProps {
  fields: BriefField[]
  tracked: FieldId[]
  onToggle: (id: FieldId) => void
}

export function GapChecklist({ fields, tracked, onToggle }: GapChecklistProps) {
  const optional = FIELD_DEFS.filter((f) => !f.core)

  return (
    <section aria-labelledby="gap-heading" className="flex flex-col gap-3 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 id="gap-heading" className="text-sm font-medium">
          Requirement gap predictor
        </h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Optional prompts for website projects. Turn on only what applies — nothing is added to
          scope automatically.
        </p>
      </div>
      <ul className="flex flex-col divide-y">
        {optional.map((def) => {
          const field = fields.find((f) => f.id === def.id)
          const on = tracked.includes(def.id)
          return (
            <li key={def.id} className="flex items-center justify-between gap-3 py-2.5">
              <label htmlFor={`track-${def.id}`} className="flex min-w-0 cursor-pointer flex-col gap-0.5">
                <span className="flex items-center gap-2 text-sm font-medium">
                  {def.label}
                  {on && field && <StatusBadge status={field.status} />}
                </span>
                <span className="text-xs text-muted-foreground">{def.description}</span>
              </label>
              <button
                id={`track-${def.id}`}
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => onToggle(def.id)}
                className="relative h-5 w-9 shrink-0 rounded-full bg-muted transition-colors aria-checked:bg-primary"
              >
                <span className="sr-only">Track {def.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute top-0.5 size-4 rounded-full bg-card shadow transition-all ${on ? 'left-4.5' : 'left-0.5'}`}
                />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
