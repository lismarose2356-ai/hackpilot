'use client'

import { useMemo, useRef, useState } from 'react'
import { CORE_FIELD_IDS, FIELD_IDS, type BriefField, type FieldId } from '@/lib/brief/fields'
import { emptyField } from '@/lib/brief/evidence'
import { computeRisks, computeScore, trackedFields } from '@/lib/brief/readiness'
import { cn } from '@/lib/utils'
import { SiteHeader } from './site-header'
import { RequestInput } from './request-input'
import { ReadinessScore } from './readiness-score'
import { RiskPanel } from './risk-panel'
import { EvidenceLens } from './evidence-lens'
import { FieldReview } from './field-review'
import { QuestionLadder } from './question-ladder'
import { GapChecklist } from './gap-checklist'
import { TradeoffAssistant, type Tradeoff } from './tradeoff-assistant'
import { ReadinessSnapshot } from './readiness-snapshot'

type Tab = 'assess' | 'resolve' | 'snapshot'

const TABS: { id: Tab; label: string }[] = [
  { id: 'assess', label: 'Assess' },
  { id: 'resolve', label: 'Resolve' },
  { id: 'snapshot', label: 'Snapshot' },
]

export function BriefWorkspace() {
  const [request, setRequest] = useState('')
  const [analyzedRequest, setAnalyzedRequest] = useState('')
  const [fields, setFields] = useState<BriefField[] | null>(null)
  const [tracked, setTracked] = useState<FieldId[]>(CORE_FIELD_IDS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('assess')
  const [activeField, setActiveField] = useState<FieldId | null>(null)
  const [tradeoff, setTradeoff] = useState<Tradeoff | null>(null)
  const analysisSequence = useRef(0)

  const visible = useMemo(() => (fields ? trackedFields(fields, tracked) : []), [fields, tracked])
  const score = useMemo(() => computeScore(visible), [visible])
  const risks = useMemo(() => computeRisks(visible), [visible])

  async function analyze() {
    const text = request.trim()
    if (!text || loading) return
    const sequence = ++analysisSequence.current
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: text }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Analysis failed.')
      if (sequence !== analysisSequence.current) return
      setFields(data.fields)
      setAnalyzedRequest(text)
      setTradeoff(null)
      setTab('assess')
    } catch (e) {
      if (sequence === analysisSequence.current) {
        setError(e instanceof Error ? e.message : 'Analysis failed.')
      }
    } finally {
      if (sequence === analysisSequence.current) setLoading(false)
    }
  }

  function startManualReview() {
    setFields(FIELD_IDS.map(emptyField))
    setAnalyzedRequest(request.trim())
    setError(null)
    setTab('assess')
  }

  function updateField(id: FieldId, patch: Partial<BriefField>) {
    setFields((prev) => prev?.map((f) => (f.id === id ? { ...f, ...patch } : f)) ?? prev)
  }

  function toggleTracked(id: FieldId) {
    setTracked((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]))
  }

  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-16 pt-6 md:px-6">
        <RequestInput
          value={request}
          onChange={setRequest}
          onSubmit={analyze}
          onManual={startManualReview}
          loading={loading}
          error={error}
          compact={fields !== null}
        />

        {fields && (
          <section aria-label="Readiness review" className="flex flex-col gap-5">
            <div
              role="tablist"
              aria-label="Workflow stage"
              className="no-print flex w-full gap-1 rounded-lg border bg-card p-1 md:w-fit"
            >
              {TABS.map((t, i) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors md:flex-none',
                    tab === t.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <span className="font-mono text-xs opacity-70">{i + 2}</span>
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'assess' && (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="flex flex-col gap-5">
                  <ReadinessScore fields={visible} score={score} />
                  <EvidenceLens
                    request={analyzedRequest}
                    fields={visible}
                    activeField={activeField}
                    onActivate={setActiveField}
                  />
                  <RiskPanel risks={risks} />
                </div>
                <FieldReview
                  fields={visible}
                  activeField={activeField}
                  onActivate={setActiveField}
                  onUpdate={updateField}
                />
              </div>
            )}

            {tab === 'resolve' && (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
                <QuestionLadder fields={visible} />
                <div className="flex flex-col gap-5">
                  <TradeoffAssistant fields={visible} value={tradeoff} onChange={setTradeoff} />
                  <GapChecklist fields={fields} tracked={tracked} onToggle={toggleTracked} />
                </div>
              </div>
            )}

            {tab === 'snapshot' && (
              <ReadinessSnapshot
                request={analyzedRequest}
                fields={visible}
                score={score}
                riskLevel={risks.level}
                tradeoff={tradeoff}
                onUpdate={updateField}
              />
            )}
          </section>
        )}
      </main>
    </div>
  )
}
