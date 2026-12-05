'use client'

import { AlertTriangle, ArrowRight, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SAMPLE_REQUESTS } from '@/lib/brief/samples'

interface RequestInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onManual: () => void
  loading: boolean
  error: string | null
  compact: boolean
}

export function RequestInput({
  value,
  onChange,
  onSubmit,
  onManual,
  loading,
  error,
  compact,
}: RequestInputProps) {
  return (
    <section aria-labelledby="request-heading" className="no-print flex flex-col gap-4">
      {!compact && (
        <div className="flex max-w-2xl flex-col gap-3 pt-4 md:pt-10">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Project Readiness Engine
          </p>
          <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
            Know what could derail a project before a line of code is written.
          </h1>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Paste a client request. BriefReady separates what is stated from what still needs a
            decision, and every confirmed item points back to the client&apos;s own words.
          </p>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
        className="flex flex-col gap-3 rounded-xl border bg-card p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <label id="request-heading" htmlFor="request" className="flex items-center gap-2 text-sm font-medium">
            <span className="font-mono text-xs text-muted-foreground">1</span>
            Client request
          </label>
          <span className="font-mono text-xs text-muted-foreground">{value.length}/6000</span>
        </div>
        <textarea
          id="request"
          value={value}
          maxLength={6000}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              onSubmit()
            }
          }}
          rows={compact ? 3 : 5}
          placeholder="Paste the message exactly as the client sent it…"
          className="w-full resize-y rounded-lg border bg-background p-3 text-sm leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        />
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Try:</span>
            {SAMPLE_REQUESTS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => onChange(s.text)}
                className="rounded-full border px-2.5 py-1 text-xs transition-colors hover:border-primary hover:text-primary"
              >
                {s.label}
              </button>
            ))}
          </div>
          <Button type="submit" size="lg" disabled={loading || value.trim().length < 3} className="px-4">
            {loading ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Assessing…
              </>
            ) : (
              <>
                Assess readiness
                <ArrowRight aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your text is sent to an AI model for extraction only. It is not saved. Avoid pasting
          confidential client data.
        </p>
        {error && (
          <div role="alert" className="flex flex-col gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm md:flex-row md:items-center md:justify-between">
            <p className="flex items-start gap-2 text-destructive">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
            <div className="flex gap-2">
              <Button type="submit" variant="outline" size="sm">Retry</Button>
              <Button type="button" variant="outline" size="sm" onClick={onManual}>
                Review manually
              </Button>
            </div>
          </div>
        )}
      </form>
    </section>
  )
}
