import { STATUS_LABELS, type FieldStatus } from '@/lib/brief/fields'
import { cn } from '@/lib/utils'

export const STATUS_STYLES: Record<FieldStatus, { badge: string; bar: string; mark: string }> = {
  confirmed: {
    badge: 'bg-primary text-primary-foreground',
    bar: 'bg-primary',
    mark: 'bg-primary/20 text-foreground decoration-primary',
  },
  agreed: {
    badge: 'border border-primary text-primary',
    bar: 'bg-primary/55',
    mark: 'bg-primary/20 text-foreground decoration-primary',
  },
  unclear: {
    badge: 'bg-warning text-warning-foreground',
    bar: 'bg-warning',
    mark: 'bg-warning/30 text-foreground decoration-warning',
  },
  missing: {
    badge: 'border border-dashed border-destructive text-destructive',
    bar: 'bg-destructive/25',
    mark: '',
  },
}

export function StatusBadge({ status, className }: { status: FieldStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded-sm px-1.5 font-mono text-[11px] font-medium uppercase tracking-wide',
        STATUS_STYLES[status].badge,
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
