import type { SiteContent } from '../content/types'
import { ORIGIN, PUREPIXEL_URLS, DOCSANITIZE_URLS, CONTACT_EMAIL } from '../site.config'
const common = [
  {
    '@type': 'Organization',
    '@id': 'https://soloflowos.com/#organization',
    name: 'SoloFlowOS',
    url: 'https://soloflowos.com/',
    sameAs: ['https://github.com/SoloFlowOS'],
    logo: {
      '@type': 'ImageObject',
      '@id': 'https://soloflowos.com/#logo',
      url: 'https://soloflowos.com/brand/soloflowos-mark-512.png',
      contentUrl: 'https://soloflowos.com/brand/soloflowos-mark-512.png',
      width: 512,
      height: 512,
      caption: 'SoloFlowOS',
    },
    image: {
      '@id': 'https://soloflowos.com/#logo',
    },
    description:
      'SoloFlowOS builds productized forward-deployed engineering (FDE) AI tools for small and mid-sized businesses: local-first processing, deterministic and verifiable guardrails, and documented limits.',
    disambiguatingDescription:
      'SoloFlowOS, written as one word, is a B2B AI toolkit brand for SMEs and is not affiliated with similarly named products.',
    slogan: 'Forward-deployed AI engineering, productized for SMEs.',
    knowsAbout: [
      'Forward deployed engineering',
      'Local-first software',
      'AI image metadata sanitization',
      'Content provenance and C2PA metadata',
      'Invisible watermark analysis',
      'Automation guardrails and audit logging',
    ],
    email: CONTACT_EMAIL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: CONTACT_EMAIL,
      url: 'https://soloflowos.com/#contact',
      availableLanguage: ['en', 'zh-CN'],
    },
  },
  {
    '@type': 'WebSite',
    '@id': 'https://soloflowos.com/#website',
    url: 'https://soloflowos.com/',
    name: 'SoloFlowOS',
    description: 'Productized FDE AI Toolkit for SMEs.',
    publisher: {
      '@id': 'https://soloflowos.com/#organization',
    },
    inLanguage: ['en', 'zh-CN'],
  },
]
export function schema(c: SiteContent, privacy: boolean) {
  const url = ORIGIN + c.path + (privacy ? 'privacy/' : '')
  const ref = (anchor: string) => ({ '@id': url + '#' + anchor })
  const organization = { '@id': ORIGIN + '/#organization' }
  const page = {
    '@type': 'WebPage',
    ...ref('webpage'),
    url,
    name: privacy ? c.privacy.title : c.meta.title,
    inLanguage: c.htmlLang,
    isPartOf: { '@id': ORIGIN + '/#website' },
  }
  if (privacy) return { '@context': 'https://schema.org', '@graph': [{ ...page, publisher: organization }] }
  const app = {
    '@type': ['WebApplication', 'SoftwareSourceCode'],
    codeRepository: 'https://github.com/SoloFlowOS/purepixel-web',
    '@id': PUREPIXEL_URLS.zh + '#app',
    name: 'PurePixel by SoloFlowOS',
    alternateName: c.locale === 'zh' ? ['PurePixel', 'PurePixel 纯像素净化'] : 'PurePixel',
    url: PUREPIXEL_URLS[c.locale],
    sameAs: PUREPIXEL_URLS[c.locale === 'zh' ? 'en' : 'zh'],
    ...c.tools.flagship.app,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any (modern web browser)',
    browserRequirements: 'Requires JavaScript, Web Workers and Canvas',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: organization,
    inLanguage: ['en', 'zh-CN'],
  }
  const documents = {
    '@type': ['WebApplication', 'SoftwareSourceCode'],
    '@id': DOCSANITIZE_URLS.en + '#app',
    name: 'DocSanitize by SoloFlowOS',
    codeRepository: 'https://github.com/SoloFlowOS/docsanitize-web',
    url: DOCSANITIZE_URLS[c.locale],
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (modern web browser)',
    isAccessibleForFree: true,
    publisher: organization,
    inLanguage: ['en', 'zh-CN'],
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...common,
      {
        ...page,
        description: c.meta.description,
        about: organization,
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: ORIGIN + c.meta.ogImage,
          width: 1200,
          height: 630,
        },
        mainEntity: ref('tools'),
      },
      {
        '@type': 'ItemList',
        ...ref('tools'),
        name: 'SoloFlowOS ' + c.tools.eyebrow.toLowerCase(),
        itemListOrder: 'https://schema.org/ItemListUnordered',
        numberOfItems: 2,
        itemListElement: [{ '@type': 'ListItem', position: 1, item: app }, { '@type': 'ListItem', position: 2, item: documents }],
      },
      {
        '@type': 'FAQPage',
        ...ref('faq'),
        inLanguage: c.htmlLang,
        isPartOf: ref('webpage'),
        mainEntity: c.faq.items.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  }
}
