import { generateText, Output } from 'ai'
import { z } from 'zod'
import { FIELD_DEFS, FIELD_IDS } from '@/lib/brief/fields'
import { validateExtraction } from '@/lib/brief/evidence'

export const maxDuration = 60

const MAX_LENGTH = 6000

const extractionSchema = z.object({
  fields: z.array(
    z.object({
      id: z.enum(FIELD_IDS),
      status: z.enum(['confirmed', 'unclear', 'missing']),
      value: z.string().describe('Only what the request explicitly states. Empty unless confirmed.'),
      evidence: z
        .string()
        .describe('Exact verbatim substring copied from the request. Empty if missing.'),
      ambiguity: z.string().describe('For unclear: what exactly is open to interpretation.'),
      question: z
        .string()
        .describe('One plain-language question to ask the client. Empty if confirmed.'),
    }),
  ),
})

const fieldGuide = FIELD_DEFS.map((f) => `- ${f.id}: ${f.label} — ${f.description}`).join('\n')

const SYSTEM = `You classify a project request into requirement fields. You never invent details.

Fields:
${fieldGuide}

Rules for every field (return all ${FIELD_IDS.length}):
- "confirmed": the request explicitly and unambiguously states it. "evidence" MUST be an exact verbatim substring of the request.
- "unclear": the request mentions it, but vaguely (e.g. "quickly", "modern", "soon"). Copy the vague phrase verbatim into "evidence" and explain the ambiguity without choosing a meaning for the client.
- "missing": not mentioned. Leave value and evidence empty.
- Do not infer what clients "usually" want. Do not assume budgets, time zones, or intent.
- Questions must be polite, plain language, and free of jargon.`

function fallbackExtract(source: string) {
  const excerpts: Record<(typeof FIELD_IDS)[number], string[]> = {
    outcome: [],
    deadline: [],
    deliverables: [],
    visual_direction: [],
    content_owner: [],
    acceptance: [],
    audience: [],
    forms_integrations: [],
    hosting: [],
    accessibility: [],
    privacy_data: [],
  }

  const firstMatch = (patterns: RegExp[]) => {
    for (const pattern of patterns) {
      const match = pattern.exec(source)
      if (match?.[0]) return match[0].trim()
    }
    return ''
  }

  excerpts.outcome = [
    firstMatch([
      /\b(?:build|create|develop|make|design|redo|revamp|launch)\b[^.!?\n]*(?:website|site|app|application|portfolio|platform|store|dashboard|page)[^.!?\n]*/gi,
      /\b(?:website|site|app|application|portfolio|platform|store|dashboard)\b[^.!?\n]*\b(?:for|so|that|with)\b[^.!?\n]*[.!?]?/gi,
    ]),
  ].filter(Boolean)

  excerpts.deadline = [
    firstMatch([
      /\b(?:by|before|due|deadline|launch(?:ed)?|live)\b[^.!?\n]*\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)[^.!?\n]*|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|(?:soon|quickly|today|tomorrow)\b)[^.!?\n]*/gi,
      /\b(?:in|within)\s+\d+\s+(?:day|days|week|weeks|month|months)\b/gi,
    ]),
  ].filter(Boolean)

  excerpts.deliverables = [
    firstMatch([
      /\b(?:with|including|need(?:s)?|want(?:s)?|should show|pages?|features?|a)\b[^.!?\n]*(?:home page|landing page|menu page|contact form|case studies|about page|checkout|dashboard|page|pages|feature)[^.!?\n]*[.!?]?/gi,
      /\b(?:home page|landing page|menu page|contact form|case studies|about page|checkout|dashboard|[\w-]+ page)\b/gi,
    ]),
  ].filter(Boolean)

  excerpts.visual_direction = [
    firstMatch([
      /\b(?:it should (?:feel|look)|should (?:feel|look)|feel|look|style|theme|brand|warm|friendly|clean|modern|minimal|bold|playful)\b[^.!?\n]*[.!?]?/gi,
      /\blooks? like\s+[^.!?\n]+/gi,
    ]),
  ].filter(Boolean)

  excerpts.content_owner = [
    firstMatch([
      /\b(?:i|my|we|our|sister|team|company|client|designer)\s+(?:will|will not|can|will provide|has|have)[^.!?\n]*(?:write|copy|text|content|photos?|images?|assets?)[^.!?\n]*[.!?]?/gi,
      /\b(?:will write|provide|provides|have some|has some)\b[^.!?\n]*[.!?]?/gi,
    ]),
  ].filter(Boolean)

  excerpts.acceptance = [
    firstMatch([
      /\b(?:sign off|sign-off|approve|approval|acceptance|final version|done means|definition of done)\b[^.!?\n]*[.!?]?/gi,
    ]),
  ].filter(Boolean)

  excerpts.audience = [
    firstMatch([
      /\b(?:for|audience|customers?|users?|people|visitors?|clients?|applying for jobs|buyers?|members?)\b[^.!?\n]*[.!?]?/gi,
    ]),
  ].filter(Boolean)

  excerpts.forms_integrations = [
    firstMatch([
      /\b(?:contact form|form|payment|payments|checkout|book(?:ing)?|calendar|api|integrat(?:e|ion)|third-party|stripe|paypal)\b[^.!?\n]*[.!?]?/gi,
    ]),
  ].filter(Boolean)

  excerpts.hosting = [
    firstMatch([
      /\b(?:host(?:ed|ing)?|domain|vercel|netlify|aws|server|deployed?|deployment)\b[^.!?\n]*[.!?]?/gi,
    ]),
  ].filter(Boolean)

  excerpts.accessibility = [
    firstMatch([
      /\b(?:accessib(?:ility|le)|wcag|screen reader|keyboard navigation|colour contrast|color contrast)\b[^.!?\n]*[.!?]?/gi,
    ]),
  ].filter(Boolean)

  excerpts.privacy_data = [
    firstMatch([
      /\b(?:privacy|personal data|data protection|gdpr|collects?|cookies?|analytics|pii)\b[^.!?\n]*[.!?]?/gi,
    ]),
  ].filter(Boolean)

  const vagueEvidence = (phrases: RegExp[]) => firstMatch(phrases)

  return FIELD_IDS.map((id) => {
    const evidence = excerpts[id][0] ?? ''
    let status: 'confirmed' | 'unclear' | 'missing' = evidence ? 'confirmed' : 'missing'
    let value = evidence
    let ambiguity = ''
    let question = ''

    if (id === 'deadline') {
      const vague = vagueEvidence([/\b(?:soon|quickly|as soon as possible|immediately)\b/gi])
      if (!evidence && vague) {
        status = 'unclear'
        value = ''
        ambiguity = 'A time-related phrase is given, but no concrete deadline or time zone is stated.'
      }
    }

    if (id === 'visual_direction') {
      const vague = vagueEvidence([/\b(?:modern|clean|nice|good|premium|professional|attractive)\b/gi])
      if (vague) {
        status = evidence ? 'unclear' : 'unclear'
        value = ''
        ambiguity = 'The visual preference is subjective and needs reference examples or a clear style.'
      }
    }

    if (id === 'outcome' && evidence) {
      status = evidence.match(/\b(?:modern|quickly|soon|maybe|could|possibly)\b/i) ? 'unclear' : 'confirmed'
    }

    return {
      id,
      status,
      value,
      evidence: status === 'unclear' && !evidence
        ? vagueEvidence([/\b(?:modern|clean|nice|good|premium|professional|attractive|soon|quickly|as soon as possible|immediately)\b/gi])
        : evidence,
      ambiguity,
      question,
    }
  })
}

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = z.object({ request: z.string().trim().min(3).max(MAX_LENGTH) }).safeParse(body)
  if (!parsed.success) {
    return Response.json(
      { error: `Paste a request between 3 and ${MAX_LENGTH} characters.` },
      { status: 400 },
    )
  }

  const source = parsed.data.request

  try {
    const { output } = await generateText({
      model: 'openai/gpt-5-mini',
      system: SYSTEM,
      prompt: `Request:\n"""\n${source}\n"""`,
      output: Output.object({ schema: extractionSchema }),
    })

    return Response.json({ fields: validateExtraction(source, output.fields) })
  } catch (error) {
    console.warn('[briefready] extraction model unavailable; using local fallback:', error instanceof Error ? error.message : error)
    return Response.json({
      fields: validateExtraction(source, fallbackExtract(source)),
      fallback: true,
    })
  }
}
