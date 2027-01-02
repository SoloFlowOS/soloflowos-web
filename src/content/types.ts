export type Locale = 'en' | 'zh'
export type Status = 'live' | 'dev' | 'soon'
export type Topic =
  'fde-sprint' | 'purepixel-teams' | 'docsanitize-teams' | 'flowguard-early-access' | 'other'

export interface SiteContent {
  locale: Locale
  htmlLang: 'en' | 'zh-CN'
  path: '/' | '/zh/'
  meta: { title: string; description: string; ogTitle: string; ogImage: string; ogImageAlt: string }
  statusLabel: Record<Status, string>
  nav: {
    skip: string
    tools: string
    principles: string
    useCases: string
    contact: string
    brandSub: string
    menu: string
  }
  hero: {
    pill: string
    h1: string
    h1Dim: string
    lead: string
    primary: { label: string; href: string }
    secondary: { label: string; href: '#contact' }
    note: string
    receipt: {
      title: string
      file: string
      example: string
      rows: { k: string; v: string; result: string; tone: 'ok' | 'rm' }[]
      boundary: string
      caption: string
    }
    beacons: { source: string; value: string; label: string; note: string }[]
  }
  tools: { eyebrow: string; h2: string; lead: string; flagship: Flagship; cards: ToolCard[] }
  principles: {
    eyebrow: string
    h2: string
    lead: string
    items: { no: string; name: string; title: string; claim: string; body: string; proof: string }[]
  }
  useCases: {
    eyebrow: string
    h2: string
    lead: string
    riskLabel: string
    withLabel: string
    items: {
      segment: string
      title: string
      risk: string
      with: string
      tools: { name: string; status: Status }[]
    }[]
  }
  faq: { eyebrow: string; h2: string; items: { q: string; a: string }[] }
  contact: ContactContent
  footer: { lines: string[]; company: string; machines: string }
  privacy: {
    title: string
    description: string
    h1: string
    intro: string
    sections: [string, string][]
    updated: string
  }
  notFound: { title: string; h1: string; body: string; back: string }
}

interface Flagship {
  title: string
  body: string
  badges: string[]
  open: string
  limits: string
  panel: string
  guards: [string, string][]
  boundary: string
  app: { description: string; applicationSubCategory: string; featureList: string[] }
}
type ToolCard = {
  name: string
  title: string
  body: string
  sub: string
  list: string[]
  link: string
} & (
  | { status: 'live'; href: string; topic?: never }
  | { status: 'dev' | 'soon'; href?: never; topic: Topic }
)
export type Field = 'name' | 'email' | 'company' | 'teamSize' | 'topic' | 'message' | 'consent' | 'website'
interface ContactContent {
  eyebrow: string
  h2: string
  lead: string
  next: string
  steps: string[]
  data: string
  labels: Record<Field, string>
  select: string
  topics: Record<Topic, string>
  placeholder: string
  submit: string
  sending: string
  feedback: Record<
    'required' | 'email' | 'short' | 'consent' | 'success' | 'invalid' | 'limited' | 'failed' | 'noscript',
    string
  >
}
