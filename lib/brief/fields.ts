export type FieldStatus = 'confirmed' | 'agreed' | 'unclear' | 'missing'
export type ExtractedStatus = Exclude<FieldStatus, 'agreed'>
export type RiskCategory = 'scope' | 'delivery' | 'dependency' | 'communication'
export type DecisionStage = 'unblock' | 'define' | 'refine'

export const FIELD_IDS = [
  'outcome',
  'deadline',
  'deliverables',
  'visual_direction',
  'content_owner',
  'acceptance',
  'audience',
  'forms_integrations',
  'hosting',
  'accessibility',
  'privacy_data',
] as const

export type FieldId = (typeof FIELD_IDS)[number]

export interface FieldDef {
  id: FieldId
  label: string
  description: string
  core: boolean
  risk: RiskCategory
  stage: DecisionStage
  priority: number
  impact: string
  defaultQuestion: string
}

export const FIELD_DEFS: FieldDef[] = [
  {
    id: 'outcome',
    label: 'Project outcome',
    description: 'What is being built or delivered.',
    core: true,
    risk: 'scope',
    stage: 'define',
    priority: 1,
    impact: 'Without an agreed outcome, every later decision rests on a guess.',
    defaultQuestion: 'What should exist when this project is finished, and what is it for?',
  },
  {
    id: 'deadline',
    label: 'Deadline',
    description: 'A concrete date or time constraint, including time zone.',
    core: true,
    risk: 'delivery',
    stage: 'unblock',
    priority: 0,
    impact: 'No fixed date means capacity and scope cannot be planned against anything.',
    defaultQuestion: 'What launch date should we plan for, and which time zone applies?',
  },
  {
    id: 'deliverables',
    label: 'Deliverables / pages',
    description: 'The concrete pages, features, or artefacts expected.',
    core: true,
    risk: 'scope',
    stage: 'define',
    priority: 2,
    impact: 'Unlisted deliverables are the most common source of scope creep and rework.',
    defaultQuestion: 'Which pages or features are needed, and what should each one help people do?',
  },
  {
    id: 'visual_direction',
    label: 'Visual direction',
    description: 'Style, references, or brand constraints.',
    core: true,
    risk: 'communication',
    stage: 'refine',
    priority: 3,
    impact: 'Subjective words like "modern" are read differently by each person.',
    defaultQuestion: 'Could you share one or two reference examples that show the look you have in mind?',
  },
  {
    id: 'content_owner',
    label: 'Content / asset owner',
    description: 'Who provides copy, images, and other assets.',
    core: true,
    risk: 'dependency',
    stage: 'refine',
    priority: 4,
    impact: 'Work stalls when nobody owns copy and images.',
    defaultQuestion: 'Who will provide the copy and images, and by when?',
  },
  {
    id: 'acceptance',
    label: 'Approval / acceptance',
    description: 'Who signs off and what "done" means.',
    core: true,
    risk: 'communication',
    stage: 'refine',
    priority: 5,
    impact: 'Without a definition of done, the project can never be clearly finished.',
    defaultQuestion: 'Who gives final approval, and what needs to be true for the work to count as done?',
  },
  {
    id: 'audience',
    label: 'Target audience',
    description: 'Who the result is for.',
    core: false,
    risk: 'communication',
    stage: 'define',
    priority: 6,
    impact: 'Design and content decisions drift without a known audience.',
    defaultQuestion: 'Who is the main audience, and what should they be able to do?',
  },
  {
    id: 'forms_integrations',
    label: 'Forms & integrations',
    description: 'Contact forms, payments, third-party tools.',
    core: false,
    risk: 'scope',
    stage: 'define',
    priority: 7,
    impact: 'Integrations discovered late are expensive to add.',
    defaultQuestion: 'Does the project need any forms, payments, or connections to other tools?',
  },
  {
    id: 'hosting',
    label: 'Hosting & domain',
    description: 'Where it runs and who owns the accounts.',
    core: false,
    risk: 'dependency',
    stage: 'refine',
    priority: 8,
    impact: 'Launch can be blocked by missing domain or hosting access.',
    defaultQuestion: 'Where should this be hosted, and who owns the domain and hosting accounts?',
  },
  {
    id: 'accessibility',
    label: 'Accessibility',
    description: 'Accessibility standards or needs.',
    core: false,
    risk: 'scope',
    stage: 'refine',
    priority: 9,
    impact: 'Retrofitting accessibility late costs more than planning for it.',
    defaultQuestion: 'Are there accessibility standards or specific needs we should design for?',
  },
  {
    id: 'privacy_data',
    label: 'Privacy & data',
    description: 'Personal data collected and how it is handled.',
    core: false,
    risk: 'dependency',
    stage: 'refine',
    priority: 10,
    impact: 'Collecting personal data may bring obligations that need a decision owner.',
    defaultQuestion: 'Will the project collect personal data, and who decides how it is handled?',
  },
]

export const FIELD_MAP = Object.fromEntries(FIELD_DEFS.map((f) => [f.id, f])) as Record<
  FieldId,
  FieldDef
>

export const CORE_FIELD_IDS = FIELD_DEFS.filter((f) => f.core).map((f) => f.id)

export interface BriefField {
  id: FieldId
  status: FieldStatus
  value: string
  evidence: string | null
  note: string
  suggestion: string
  question: string
  owner: string
  decidedAt: string | null
}

export const RISK_LABELS: Record<RiskCategory, string> = {
  scope: 'Scope',
  delivery: 'Delivery',
  dependency: 'Dependency',
  communication: 'Communication',
}

export const STAGE_LABELS: Record<DecisionStage, string> = {
  unblock: 'Unblock',
  define: 'Define',
  refine: 'Refine',
}

export const STATUS_LABELS: Record<FieldStatus, string> = {
  confirmed: 'Confirmed',
  agreed: 'Agreed',
  unclear: 'Unclear',
  missing: 'Missing',
}
