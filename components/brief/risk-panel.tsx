import { RISK_LABELS, type RiskCategory } from '@/lib/brief/fields'
import type { RiskLevel, RiskSignal } from '@/lib/brief/readiness'
import { cn } from '@/lib/utils'

const LEVEL_STYLES: Record<RiskLevel, string> = {
  high: 'bg-destructive text-primary-foreground',
  medium: 'bg-warning text-warning-foreground',
  low: 'bg-primary text-primary-foreground',
}

const LEVEL_COPY: Record<RiskLevel, string> = {
  high: 'High — review before kickoff',
  medium: 'Medium — clarify soon',
  low: 'Low — ready to plan',
}

const CATEGORIES: RiskCategory[] = ['scope', 'delivery', 'dependency', 'communication']

export function RiskPanel({ risks }: { risks: { level: RiskLevel; signals: RiskSignal[] } }) {
  return (
    <section aria-labelledby="risk-heading" className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="risk-heading" className="text-sm font-medium">
          Risk intelligence
        </h2>
        <span className={cn('rounded-sm px-2 py-0.5 font-mono text-[11px] font-medium uppercase', LEVEL_STYLES[risks.level])}>
          {LEVEL_COPY[risks.level]}
        </span>
      </div>

      <ul className="grid grid-cols-2 gap-2">
        {CATEGORIES.map((c) => {
          const n = risks.signals.filter((s) => s.category === c).length
          return (
            <li key={c} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
              <span className="text-muted-foreground">{RISK_LABELS[c]}</span>
              <span className={cn('font-mono', n > 0 ? 'text-foreground' : 'text-muted-foreground')}>{n}</span>
            </li>
          )
        })}
      </ul>

      {risks.signals.length > 0 ? (
        <ul className="flex flex-col divide-y">
          {risks.signals.map((s) => (
            <li key={s.fieldId} className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0">
              <p className="flex items-center gap-2 font-mono text-xs">
                <span
                  aria-hidden="true"
                  className={cn('size-2 rounded-full', s.severity === 'high' ? 'bg-destructive' : s.severity === 'medium' ? 'bg-warning' : 'bg-muted-foreground')}
                />
                <span className="uppercase text-muted-foreground">{RISK_LABELS[s.category]}</span>
                <span>· {s.trigger}</span>
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">{s.impact}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No unresolved tracked fields. Nothing is flagged.</p>
      )}

      <p className="border-t pt-3 text-[11px] leading-relaxed text-muted-foreground">
        Every signal names its trigger. These are rule-based warnings, not predicted outcomes.
      </p>
    </section>
  )
}
