'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { FIELD_MAP, type BriefField } from '@/lib/brief/fields'
import { isResolved } from '@/lib/brief/readiness'
import { cn } from '@/lib/utils'

export type Priority = 'date' | 'scope' | 'both'

export interface Tradeoff {
  option: 'reduce-scope' | 'move-date' | 'phase'
  label: string
  capacity: string
  priority: Priority
}

const PRIORITIES: { id: Priority; label: string }[] = [
  { id: 'date', label: 'Date is fixed' },
  { id: 'scope', label: 'Scope is fixed' },
  { id: 'both', label: 'Both matter' },
]

const OPTIONS: { id: Tradeoff['option']; label: string; fits: Priority; body: string }[] = [
  {
    id: 'reduce-scope',
    label: 'Keep the date, reduce scope',
    fits: 'date',
    body: 'Agree which deliverables are essential for launch and defer the rest.',
  },
  {
    id: 'move-date',
    label: 'Keep the scope, revisit the date',
    fits: 'scope',
    body: 'Plan the full deliverable list against stated capacity and agree a new date together.',
  },
  {
    id: 'phase',
    label: 'Phase the delivery',
    fits: 'both',
    body: 'Ship a first phase by the date, then deliver remaining scope in a second agreed phase.',
  },
]

interface TradeoffAssistantProps {
  fields: BriefField[]
  value: Tradeoff | null
  onChange: (value: Tradeoff | null) => void
}

export function TradeoffAssistant({ fields, value, onChange }: TradeoffAssistantProps) {
  const [capacity, setCapacity] = useState(value?.capacity ?? '')
  const [priority, setPriority] = useState<Priority | null>(value?.priority ?? null)
  const ready = capacity.trim().length > 0 && priority !== null
  const openTiming = fields.filter(
    (f) => !isResolved(f) && (FIELD_MAP[f.id].risk === 'delivery' || FIELD_MAP[f.id].risk === 'scope'),
  )

  return (
    <section aria-labelledby="tradeoff-heading" className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 id="tradeoff-heading" className="text-sm font-medium">
          Negotiation assistant
        </h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Trade-offs, not guesses. Options appear only after you enter real capacity and the
          client&apos;s priority. No time estimates are invented.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="capacity" className="text-xs font-medium">
          Your real capacity
        </label>
        <input
          id="capacity"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          placeholder="e.g. 1 developer, evenings and weekends"
          className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs font-medium">Client&apos;s priority (as they stated it)</legend>
        <div className="flex flex-wrap gap-2">
          {PRIORITIES.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={priority === p.id}
              onClick={() => setPriority(p.id)}
              className="rounded-full border px-3 py-1 text-xs transition-colors aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {p.label}
            </button>
          ))}
        </div>
      </fieldset>

      {ready ? (
        <ul className="flex flex-col gap-2">
          {OPTIONS.map((o) => {
            const selected = value?.option === o.id
            return (
              <li key={o.id}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onChange(selected ? null : { option: o.id, label: o.label, capacity: capacity.trim(), priority: priority! })
                  }
                  className={cn(
                    'flex w-full flex-col gap-1 rounded-lg border p-3 text-left transition-colors hover:border-primary',
                    selected && 'border-primary bg-primary/10',
                  )}
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-medium">
                    {o.label}
                    {selected ? (
                      <Check className="size-4 text-primary" aria-hidden="true" />
                    ) : (
                      o.fits === priority && (
                        <span className="font-mono text-[10px] uppercase text-primary">fits priority</span>
                      )
                    )}
                  </span>
                  <span className="text-xs leading-relaxed text-muted-foreground">{o.body}</span>
                </button>
              </li>
            )
          })}
          {openTiming.length > 0 && (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Still open and affecting this choice:{' '}
              {openTiming.map((f) => FIELD_MAP[f.id].label).join(', ')}.
            </p>
          )}
        </ul>
      ) : (
        <p className="rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
          Enter capacity and a priority to compare options.
        </p>
      )}
    </section>
  )
}
