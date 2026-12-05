import {
  FIELD_MAP,
  type BriefField,
  type DecisionStage,
  type FieldId,
  type RiskCategory,
} from './fields'

export type RiskLevel = 'high' | 'medium' | 'low'

export interface RiskSignal {
  fieldId: FieldId
  category: RiskCategory
  severity: RiskLevel
  trigger: string
  impact: string
}

export const isResolved = (f: BriefField) => f.status === 'confirmed' || f.status === 'agreed'

export function trackedFields(fields: BriefField[], tracked: FieldId[]) {
  return fields.filter((f) => tracked.includes(f.id))
}

export function computeScore(fields: BriefField[]) {
  const resolved = fields.filter(isResolved).length
  const total = fields.length
  return { resolved, total, percent: total === 0 ? 0 : Math.round((resolved / total) * 100) }
}

export function computeRisks(fields: BriefField[]): { level: RiskLevel; signals: RiskSignal[] } {
  const signals: RiskSignal[] = fields
    .filter((f) => !isResolved(f))
    .map((f) => {
      const def = FIELD_MAP[f.id]
      const severity: RiskLevel =
        f.status === 'missing' && def.core
          ? 'high'
          : f.status === 'missing' || def.stage === 'unblock'
            ? 'medium'
            : 'low'
      return {
        fieldId: f.id,
        category: def.risk,
        severity,
        trigger: `${def.label} is ${f.status}`,
        impact: def.impact,
      }
    })

  const blocking = signals.some(
    (s) => FIELD_MAP[s.fieldId].stage !== 'refine' && FIELD_MAP[s.fieldId].core,
  )
  const level: RiskLevel =
    blocking || signals.filter((s) => s.severity === 'high').length >= 2
      ? 'high'
      : signals.length > 0
        ? 'medium'
        : 'low'

  return { level, signals }
}

const STAGE_ORDER: DecisionStage[] = ['unblock', 'define', 'refine']

export function orderOpenDecisions(fields: BriefField[]) {
  return fields
    .filter((f) => !isResolved(f))
    .sort((a, b) => {
      const da = FIELD_MAP[a.id]
      const db = FIELD_MAP[b.id]
      return STAGE_ORDER.indexOf(da.stage) - STAGE_ORDER.indexOf(db.stage) || da.priority - db.priority
    })
}
