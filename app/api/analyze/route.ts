import { generateText, Output } from 'ai'
import { z } from 'zod'
import { FIELD_DEFS, FIELD_IDS } from '@/lib/brief/fields'
import { validateExtraction } from '@/lib/brief/evidence'

export const maxDuration = 60

const MAX_LENGTH = 6000

type FieldId = (typeof FIELD_IDS)[number]
type Status = 'confirmed' | 'unclear' | 'missing'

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
- "unclear": the request mentions it, but vaguely (e.g. "quickly", "modern", "soon", "warm and friendly"). Copy the vague phrase verbatim into "evidence" and explain the ambiguity without choosing a meaning for the client.
- "missing": not mentioned. Leave value and evidence empty.
- Subjective style words (modern, clean, warm, friendly, simple) without a reference example are always "unclear", never "confirmed".
- Do not infer what clients "usually" want. Do not assume budgets, time zones, or intent.
- Questions must be polite, plain language, and free of jargon.`

const QUESTIONS: Record<string, string> = {
  outcome: 'What exactly should this project deliver, and who is it for?',
  deadline: 'What is the exact date you need this live, and is it fixed?',
  deliverables: 'Which pages or features do you need, and which are optional?',
  visual_direction: 'Can you share two or three example sites or colours you like, and anything to avoid?',
  content_owner: 'Who will write the text and supply images, logos and other files, and by when?',
  acceptance: 'How will we agree the work is finished, and who signs it off?',
  audience: 'Who are the main visitors or users, and what should they be able to do?',
  forms_integrations:
    'Do you need forms, payments, bookings or any connection to other tools? What should happen when someone submits?',
  hosting: 'Do you already have a domain name and hosting, or should we arrange them?',
  accessibility: 'Are there accessibility needs, such as readable text, keyboard use or screen reader support?',
  privacy_data: 'Will the site collect personal information, and if so what should happen to it?',
}

function fallbackExtract(source: string) {
  const sentences = (source.match(/[^.!?\n]+[.!?]?/g) || []).map((s) => s.trim()).filter(Boolean)
  const sentenceWith = (re: RegExp) => sentences.find((s) => re.test(s)) || ''
  const firstMatch = (patterns: RegExp[]) => {
    for (const re of patterns) {
      const m = re.exec(source)
      if (m && m[0]) return m[0].trim()
    }
    return ''
  }

  const monthName =
    '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'

  const concreteDeadline = firstMatch([
    new RegExp(
      '\\b(?:live by|launch(?:ed)? by|due by|due|by|before|on)\\s+\\d{1,2}(?:st|nd|rd|th)?\\s+' +
        monthName +
        '\\b(?:,?\\s+\\d{4})?',
      'i',
    ),
    new RegExp(
      '\\b(?:live by|launch(?:ed)? by|due by|due|by|before|on)\\s+' +
        monthName +
        '\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?',
      'i',
    ),
    /\b(?:by|before|due(?: by)?)\s+\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/i,
    /\b(?:in|within)\s+\d+\s+(?:days?|weeks?|months?)\b/i,
  ])
  const vagueDeadline = firstMatch([
    /\b(?:soon|quickly|as soon as possible|asap|immediately|urgent(?:ly)?|right away)\b/i,
  ])

  const outcome = sentenceWith(
    /\b(?:build|create|develop|make|design|redo|revamp|launch)\b|\b(?:need|want|looking for)\b[^.!?\n]*\b(?:website|site|app|application|portfolio|platform|store|dashboard|page)\b/i,
  )
  const deliverables = sentenceWith(
    /\b(?:home|landing|menu|about|contact|pricing|blog|product|gallery)\s+pages?\b|\bcontact form\b|\bcase studies\b|\bcheckout\b|\bdashboard\b/i,
  )

  const styleWord =
    /\b(?:modern|clean|minimal|bold|playful|warm|friendly|premium|professional|attractive|beautiful|nice|simple|elegant|fresh)\b/i
  const styleSentence = sentenceWith(styleWord)
  const hasReference =
    /\b(?:looks? like|similar to|inspired by|reference|example)\b|https?:\/\/|www\./i.test(styleSentence)

  const contentOwner = sentenceWith(
    /\b(?:write|writes|provide|provides|supply|supplies|have|has)\b[^.!?\n]*\b(?:text|copy|content|photos?|images?|logos?|assets?)\b/i,
  )
  const acceptance = sentenceWith(
    /\b(?:sign[- ]?off|approve|approval|acceptance|final version|done means|definition of done)\b/i,
  )
  const audience = sentenceWith(
    /\b(?:audience|customers?|visitors?|users?|clients?|buyers?|students|parents|members)\b/i,
  )
  const integrations = sentenceWith(
    /\b(?:contact form|payments?|checkout|booking|calendar|api|integrations?|stripe|paypal|whatsapp|newsletter)\b/i,
  )
  const hosting = sentenceWith(
    /\b(?:hosting|hosted|domain|vercel|netlify|aws|server|deployment|deployed)\b/i,
  )
  const accessibility = sentenceWith(
    /\b(?:accessibility|accessible|wcag|screen reader|keyboard navigation|colou?r contrast)\b/i,
  )
  const privacy = sentenceWith(
    /\b(?:privacy|personal data|data protection|gdpr|cookies?|analytics|pii)\b/i,
  )

  const field = (id: FieldId, evidence: string, status?: Status, ambiguity = '') => {
    const st: Status = status || (evidence ? 'confirmed' : 'missing')
    return {
      id,
      status: st,
      value: st === 'confirmed' ? evidence : '',
      evidence: evidence || '',
      ambiguity,
      question: st === 'confirmed' ? '' : QUESTIONS[id] || '',
    }
  }

  return [
    field('outcome', outcome),
    concreteDeadline
      ? field('deadline', concreteDeadline)
      : vagueDeadline
        ? field(
            'deadline',
            vagueDeadline,
            'unclear',
            'A time is mentioned vaguely, but no concrete date is stated.',
          )
        : field('deadline', ''),
    field('deliverables', deliverables),
    styleSentence
      ? hasReference
        ? field('visual_direction', styleSentence, 'confirmed')
        : field(
            'visual_direction',
            styleSentence,
            'unclear',
            'The style is described only in subjective words. Ask for example sites, colours or a logo.',
          )
      : field('visual_direction', ''),
    field('content_owner', contentOwner),
    field('acceptance', acceptance),
    field('audience', audience),
    field('forms_integrations', integrations),
    field('hosting', hosting),
    field('accessibility', accessibility),
    field('privacy_data', privacy),
  ] as {
    id: FieldId
    status: Status
    value: string
    evidence: string
    ambiguity: string
    question: string
  }[]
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
    console.warn(
      '[briefready] extraction model unavailable; using local fallback:',
      error instanceof Error ? error.message : error,
    )
    return Response.json({
      fields: validateExtraction(source, fallbackExtract(source)),
      fallback: true,
    })
  }
}