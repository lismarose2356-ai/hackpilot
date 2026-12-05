'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FIELD_MAP, STAGE_LABELS, type BriefField } from '@/lib/brief/fields'
import { orderOpenDecisions } from '@/lib/brief/readiness'

export function QuestionLadder({ fields }: { fields: BriefField[] }) {
  const open = orderOpenDecisions(fields)
  const [copied, setCopied] = useState(false)

  async function copyAll() {
    const text = [
      'A few questions so we can plan this properly:',
      '',
      ...open.map((f, i) => `${i + 1}. ${f.question}`),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy the questions below:', text)
    }
  }

  return (
    <section aria-labelledby="ladder-heading" className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="ladder-heading" className="text-sm font-medium">
            Client-ready question ladder
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Ordered by what unblocks planning first. Ask the top one if you only ask one.
          </p>
        </div>
        {open.length > 0 && (
          <Button size="sm" variant="outline" onClick={copyAll}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy all'}
          </Button>
        )}
      </div>

      {open.length === 0 ? (
        <p className="rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground">
          Every tracked field is resolved. No questions needed.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {open.map((f, i) => {
            const def = FIELD_MAP[f.id]
            return (
              <li key={f.id} className="flex gap-3 rounded-lg border p-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary font-mono text-xs text-primary-foreground">
                  {i + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-sm leading-relaxed">{f.question}</p>
                  <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                    {STAGE_LABELS[def.stage]} · {def.label}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <p aria-live="polite" className="sr-only">
        {copied ? 'Questions copied to clipboard' : ''}
      </p>
    </section>
  )
}
