import { FIELD_MAP, type BriefField, type FieldStatus } from '@/lib/brief/fields'
import { cn } from '@/lib/utils'
import { STATUS_STYLES } from './status-badge'

interface ReadinessScoreProps {
  fields: BriefField[]
  score: { resolved: number; total: number; percent: number }
}

const LEGEND: FieldStatus[] = ['confirmed', 'agreed', 'unclear', 'missing']

export function ReadinessScore({ fields, score }: ReadinessScoreProps) {
  const counts = LEGEND.map((s) => ({ status: s, n: fields.filter((f) => f.status === s).length }))

  return (
    <section aria-labelledby="score-heading" className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="score-heading" className="text-sm font-medium text-muted-foreground">
            Brief completeness
          </h2>
          <p className="flex items-baseline gap-2">
            <span className="font-mono text-5xl font-medium tracking-tight">{score.percent}%</span>
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-lg">
            {score.resolved}
            <span className="text-muted-foreground"> / {score.total}</span>
          </p>
          <p className="text-xs text-muted-foreground">fields resolved</p>
        </div>
      </div>

      <div
        className="flex h-3 gap-1"
        role="img"
        aria-label={`${score.resolved} of ${score.total} tracked fields resolved`}
      >
        {fields.map((f) => (
          <span
            key={f.id}
            title={`${FIELD_MAP[f.id].label}: ${f.status}`}
            className={cn('flex-1 rounded-sm', STATUS_STYLES[f.status].bar)}
          />
        ))}
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {counts.map(({ status, n }) => (
          <li key={status} className="flex items-center gap-1.5">
            <span className={cn('size-2 rounded-sm', STATUS_STYLES[status].bar)} aria-hidden="true" />
            <span className="capitalize">{status}</span>
            <span className="font-mono text-foreground">{n}</span>
          </li>
        ))}
      </ul>

      <p className="border-t pt-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
        resolved (confirmed + agreed) ÷ tracked fields. A coverage measure — not a probability that
        the project will succeed.
      </p>
    </section>
  )
}
