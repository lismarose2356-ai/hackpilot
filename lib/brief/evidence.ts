import { FIELD_DEFS, type BriefField, type ExtractedStatus, type FieldId } from './fields'

export interface RawExtraction {
  id: FieldId
  status: ExtractedStatus
  value: string
  evidence: string
  ambiguity: string
  question: string
}

export interface TextRange {
  start: number
  end: number
}

function normalizeQuotes(text: string) {
  return text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Quote normalisation is a 1:1 character swap, so match offsets map back onto the original text.
export function findExcerpt(source: string, excerpt: string): TextRange | null {
  const cleaned = normalizeQuotes(excerpt)
    .trim()
    .replace(/^["'\s]+/, '')
    .replace(/["'\s.,;:!?]+$/, '')
  if (cleaned.length < 2) return null
  const pattern = cleaned.split(/\s+/).map(escapeRegExp).join('\\s+')
  const match = new RegExp(pattern, 'i').exec(normalizeQuotes(source))
  return match ? { start: match.index, end: match.index + match[0].length } : null
}

export function emptyField(id: FieldId): BriefField {
  const def = FIELD_DEFS.find((f) => f.id === id)!
  return {
    id,
    status: 'missing',
    value: '',
    evidence: null,
    note: 'Not specified in the request.',
    suggestion: '',
    question: def.defaultQuestion,
    owner: '',
    decidedAt: null,
  }
}

export function validateExtraction(source: string, raw: RawExtraction[]): BriefField[] {
  return FIELD_DEFS.map((def) => {
    const base = emptyField(def.id)
    const item = raw.find((r) => r.id === def.id)
    if (!item) return base

    const range = item.evidence ? findExcerpt(source, item.evidence) : null
    const verified = range ? source.slice(range.start, range.end) : null
    const question = item.question.trim() || def.defaultQuestion

    if (item.status === 'confirmed') {
      if (verified) {
        return { ...base, status: 'confirmed', value: item.value.trim() || verified, evidence: verified, note: '', question }
      }
      return {
        ...base,
        status: 'unclear',
        suggestion: item.value.trim(),
        note: 'The model claimed this was stated, but no matching excerpt exists in the request. Downgraded for review.',
        question,
      }
    }

    if (item.status === 'unclear' && verified) {
      return {
        ...base,
        status: 'unclear',
        evidence: verified,
        note: item.ambiguity.trim() || 'Mentioned, but open to interpretation.',
        question,
      }
    }

    return { ...base, question }
  })
}
