'use client'

import { useState } from 'react'
import { Check, Copy, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FIELD_MAP, type BriefField, type FieldId } from '@/lib/brief/fields'
import { isResolved, orderOpenDecisions, type RiskLevel } from '@/lib/brief/readiness'
import { StatusBadge } from './status-badge'
import type { Tradeoff } from './tradeoff-assistant'

interface ReadinessSnapshotProps {
  request: string
  fields: BriefField[]
  score: { resolved: number; total: number; percent: number }
  riskLevel: RiskLevel
  tradeoff: Tradeoff | null
  onUpdate: (id: FieldId, patch: Partial<BriefField>) => void
}

export function ReadinessSnapshot({ request, fields, score, riskLevel, tradeoff, onUpdate }: ReadinessSnapshotProps) {
  const [title, setTitle] = useState('Untitled project')
  const [copied, setCopied] = useState(false)
  const resolved = fields.filter(isResolved)
  const open = orderOpenDecisions(fields)
  const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })

  async function copyMarkdown() {
    const lines = [
      `# ${title} — Readiness Snapshot`,
      `${date} · ${score.resolved}/${score.total} fields resolved (${score.percent}%) · Risk: ${riskLevel}`,
      '',
      '## Original request',
      `> ${request.replace(/\n/g, '\n> ')}`,
      '',
      '## Agreed scope',
      ...(resolved.length
        ? resolved.map(
            (f) =>
              `- **${FIELD_MAP[f.id].label}** (${f.status}): ${f.value}${f.evidence ? ` — source: "${f.evidence}"` : ''}`,
          )
        : ['- Nothing agreed yet.']),
      '',
      '## Open decisions',
      ...(open.length
        ? open.map((f) => `- **${FIELD_MAP[f.id].label}** (${f.status}) — owner: ${f.owner || 'unassigned'}. ${f.question}`)
        : ['- None.']),
      ...(tradeoff ? ['', '## Chosen trade-off', `- ${tradeoff.label} (capacity: ${tradeoff.capacity})`] : []),
      '',
      '_This snapshot records decisions. It is not a contract, legal advice, or a guarantee of scope._',
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy the snapshot text below:', lines.join('\n'))
    }
  }

  return (
    <section aria-labelledby="snapshot-heading" className="flex flex-col gap-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Review, assign owners, then share or print.</p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={copyMarkdown}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy as text'}
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer aria-hidden="true" />
            Print / PDF
          </Button>
        </div>
      </div>

      <article className="print-only-surface flex flex-col gap-6 rounded-xl border bg-card p-5 md:p-8">
        <header className="flex flex-col gap-3 border-b pb-5">
          <p className="font-mono text-[11px] uppercase tracking-widest text-primary">Readiness snapshot · {date}</p>
          <label htmlFor="snapshot-title" className="sr-only">Project name</label>
          <input
            id="snapshot-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="-mx-1 rounded-md bg-transparent px-1 text-2xl font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
          />
          <h2 id="snapshot-heading" className="sr-only">Readiness snapshot</h2>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Completeness</dt>
              <dd className="font-mono">{score.resolved}/{score.total} · {score.percent}%</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Risk</dt>
              <dd className="font-mono capitalize">{riskLevel}</dd>
            </div>
            {tradeoff && (
              <div className="flex gap-2">
                <dt className="text-muted-foreground">Trade-off</dt>
                <dd>{tradeoff.label}</dd>
              </div>
            )}
          </dl>
        </header>

        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Original request</h3>
          <blockquote className="whitespace-pre-wrap border-l-2 border-primary pl-4 text-sm italic leading-relaxed">
            {request}
          </blockquote>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Agreed scope ({resolved.length})
          </h3>
          {resolved.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing agreed yet.</p>
          ) : (
            <ul className="flex flex-col divide-y">
              {resolved.map((f) => (
                <li key={f.id} className="flex flex-col gap-1 py-3 first:pt-0 md:flex-row md:gap-6">
                  <div className="flex items-center gap-2 md:w-56 md:shrink-0">
                    <StatusBadge status={f.status} />
                    <span className="text-sm font-medium">{FIELD_MAP[f.id].label}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm leading-relaxed">{f.value}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {f.evidence ? `Source: “${f.evidence}”` : 'Source: team decision'}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Open decisions ({open.length})
          </h3>
          {open.length === 0 ? (
            <p className="text-sm text-muted-foreground">None — every tracked field is resolved.</p>
          ) : (
            <ul className="flex flex-col divide-y">
              {open.map((f) => (
                <li key={f.id} className="flex flex-col gap-2 py-3 first:pt-0 md:flex-row md:items-start md:gap-6">
                  <div className="flex items-center gap-2 md:w-56 md:shrink-0">
                    <StatusBadge status={f.status} />
                    <span className="text-sm font-medium">{FIELD_MAP[f.id].label}</span>
                  </div>
                  <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{f.question}</p>
                  <div className="flex items-center gap-2 md:w-48">
                    <label htmlFor={`owner-${f.id}`} className="text-xs text-muted-foreground">Owner</label>
                    <input
                      id={`owner-${f.id}`}
                      value={f.owner}
                      onChange={(e) => onUpdate(f.id, { owner: e.target.value })}
                      placeholder="Unassigned"
                      className="h-8 w-full min-w-0 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="border-t pt-4 text-xs leading-relaxed text-muted-foreground">
          This snapshot records decisions. It is not a contract, legal advice, or a guarantee of
          scope. Completeness is a coverage ratio, not a probability of success.
        </footer>
      </article>
      <p aria-live="polite" className="sr-only">{copied ? 'Snapshot copied to clipboard' : ''}</p>
    </section>
  )
}
