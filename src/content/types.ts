import type { ProductName } from '../site.config'
import type { Topic } from '../validation'

export type Locale = 'en' | 'zh'
export interface SiteContent {
  locale: Locale
  htmlLang: 'en' | 'zh-CN'
  path: '/' | '/zh/'
  meta: { title: string; description: string; ogTitle: string; ogImage: string; ogImageAlt: string }
  live: string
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
    primary: { label: string; href: '#tools' }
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
  tools: {
    eyebrow: string
    h2: string
    lead: string
    languages: string
    cards: Record<ProductName, ToolCard>
    sprint: { title: string; body: string; link: string }
  }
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
      tools: ProductName[]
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

interface ToolCard {
  title: string
  body: string
  proof: string
  badges: string[]
  open: string
  inspect?: string
}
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
