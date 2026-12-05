import { ShieldCheck } from 'lucide-react'

export function SiteHeader() {
  return (
    <header className="no-print border-b bg-card">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-md bg-primary font-mono text-sm font-bold text-primary-foreground"
          >
            B/
          </span>
          <span className="text-base font-semibold tracking-tight">BriefReady</span>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-4" aria-hidden="true" />
          <span>Nothing is stored</span>
        </p>
      </div>
    </header>
  )
}
