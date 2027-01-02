import { describe, it, expect } from 'vitest'
import { parseHTML } from 'linkedom'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { verify, firewall } from '../scripts/verify'
import { en } from '../src/content/en'
import { zh } from '../src/content/zh'
import { jsonLd } from '../src/render/escape'

const read = (path: string) => readFileSync('dist' + path, 'utf8')
const doc = (path: string) => parseHTML(read(path)).document
function graph(path: string) {
  const script = doc(path).querySelector('script[type="application/ld+json"]')
  return JSON.parse(script!.textContent!)['@graph']
}
const origin = 'https://soloflowos.com'
const expected = [
  {
    name: 'PurePixel',
    host: 'purepixel',
    inspector: 'inspect/',
    facts: ['ComfyUI', 'C2PA', 'IHDR', '42.5 dB', '0.995'],
  },
  { name: 'DocSanitize', host: 'docsanitize', facts: ['DOCX', 'PDF', 'XLSX', 'PPTX', '90', 'libqpdf'] },
  {
    name: 'TrueRedact',
    host: 'redact',
    inspector: 'check/',
    facts: ['%%EOF', 'xref', 'PyMuPDF', 'pdfplumber', 'pypdf'],
  },
  {
    name: 'MaskSheet',
    host: 'mask',
    facts: ['CSV/TSV', 'JSON', '.env', 'Luhn', 'IBAN mod-97', 'GB 11643-1999'],
  },
]
it('enforces the build checks across every output', () => verify())
it('rejects every forbidden phrase including spaced and mixed-case variants', () => {
  for (const word of '\u7384\u5b66 \u6613\u5b66 \u516b\u5b57 \u7d2b\u5fae \u5360\u661f \u661f\u76d8 \u98ce\u6c34 \u547d\u7406 \u7b97\u547d \u5854\u7f57 \u65af\u5143 \u7075\u8fd0\u732b \u5468\u6613 \u516d\u723b \u5947\u95e8 astrology horoscope zodiac fengshui bazi tarot fortune-telling numerology Solo\u0046low SOLO\u0046LOW-test'
    .split(' ')
    .concat('Feng Shui')) {
    expect(() => firewall('x' + word + 'y')).toThrow('Brand firewall')
  }
  expect(() => firewall('SoloFlowOS soloflowos.com')).not.toThrow()
})
it('keeps the public product copy free of private paths, personal addresses and roadmap entries', () => {
  const files = [readFileSync('README.md', 'utf8'), read('/llms.txt'), read('/llms-full.txt')]
  for (const prefix of ['/', '/zh/'])
    for (const name of ['index.html', 'privacy/index.html', '404.html']) files.push(read(prefix + name))
  for (const text of files) {
    firewall(text)
    expect(text).not.toMatch(/[a-z]:[\\/]+users[\\/]|FlowGuard|coming soon|即将推出|研发中/i)
    for (const email of text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) ?? [])
      expect(['hello@soloflowos.com', 'you@company.com']).toContain(email)
  }
})
it('escapes embedded closing tags in schema', () => {
  const data = { name: '</script>' }
  expect(jsonLd(data)).not.toContain('<')
  expect(JSON.parse(jsonLd(data))).toEqual(data)
})
it('uses one organization and website for both languages', () => {
  const a = graph('/index.html'),
    b = graph('/zh/index.html')
  expect(a.slice(0, 2)).toEqual(b.slice(0, 2))
  expect(a[0]['@id']).toBe(origin + '/#organization')
  expect(a[1]['@id']).toBe(origin + '/#website')
})
for (const c of [en, zh])
  describe(c.locale, () => {
    it.each(['', 'privacy/'])('has complete metadata for /%s', (tail) => {
      const path = c.path + tail + 'index.html'
      const d = doc(path)
      expect(d.title).toBe(tail ? c.privacy.title : c.meta.title)
      expect(d.querySelector('meta[name=description]')?.getAttribute('content')).toBe(
        tail ? c.privacy.description : c.meta.description,
      )
      for (const key of [
        'type',
        'site_name',
        'title',
        'description',
        'url',
        'locale',
        'locale:alternate',
        'image',
        'image:width',
        'image:height',
        'image:alt',
      ]) {
        expect(d.querySelector(`meta[property="og:${key}"]`)?.getAttribute('content')).toBeTruthy()
      }
      for (const key of ['card', 'title', 'description', 'image'])
        expect(d.querySelector(`meta[name="twitter:${key}"]`)?.getAttribute('content')).toBeTruthy()
      expect(d.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
        origin + '/og-' + c.locale + '.png',
      )
      expect(d.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(origin + c.path + tail)
      expect(JSON.stringify(graph(path))).not.toMatch(
        /"(aggregateRating|review)"|"name":"(FlowGuard|FDE Sprint)"/,
      )
      if (tail)
        expect(graph(path)).toEqual([
          expect.objectContaining({ '@type': 'WebPage', url: origin + c.path + tail }),
        ])
    })
    it('links four live apps to their publisher and keeps custom integration inquiry-only', () => {
      const nodes = graph(c.path + 'index.html')
      expect(nodes.map((n: { '@type': string }) => n['@type'])).toEqual([
        'Organization',
        'WebSite',
        'WebPage',
        'ItemList',
        'FAQPage',
      ])
      expect(nodes[0].sameAs).toEqual(['https://github.com/SoloFlowOS'])
      expect(nodes[0]['@reverse'].publisher).toEqual(
        expected.map(({ host }) => ({ '@id': 'https://' + host + '.soloflowos.com/#app' })),
      )
      expect(nodes[3].numberOfItems).toBe(4)
      expect(nodes[3].itemListElement).toHaveLength(4)
      expect(JSON.stringify(nodes)).not.toMatch(/"price"|"aggregateRating"|"review"/)
      const d = doc(c.path + 'index.html')
      expect(d.querySelectorAll('#tools .tool-card')).toHaveLength(4)
      expect(d.querySelectorAll('#tools .status.live')).toHaveLength(4)
      expect(d.querySelector('#tools .sprint a[href="#contact"][data-topic="fde-sprint"]')).not.toBeNull()
      expect(d.querySelector('#inquiry-topic option[value="fde-sprint"]')).not.toBeNull()
      expect(d.querySelectorAll('#inquiry-topic option[value$="-teams"]')).toHaveLength(4)
    })
    it.each(expected)(
      'publishes $name across cards, schema, footer, inquiries and machine-readable text',
      ({ name, host, inspector, facts }) => {
        const base = 'https://' + host + '.soloflowos.com/'
        const href = base + (name === 'PurePixel' ? (c.locale === 'en' ? 'en/' : '') : c.path.slice(1))
        const repo = 'https://github.com/SoloFlowOS/' + name.toLowerCase() + '-web'
        const path = c.path + 'index.html'
        const d = doc(path)
        const i = expected.findIndex((x) => x.name === name)
        const entry = graph(path)[3].itemListElement[i]
        expect(entry).toMatchObject({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': ['WebApplication', 'SoftwareApplication', 'SoftwareSourceCode'],
            '@id': base + '#app',
            name: name + ' by SoloFlowOS',
            url: href,
            codeRepository: repo,
            publisher: { '@id': origin + '/#organization' },
          },
        })
        const languages = ['en', 'zh', 'ja', 'ko', 'de', 'es', 'fr']
        if (name === 'PurePixel') languages.push('zh-Hant')
        expect(entry.item.inLanguage).toEqual(languages)
        const card = d.querySelectorAll('#tools .tool-card')[i]
        expect(card.querySelector('.product')?.textContent).toContain(name + ' by SoloFlowOS')
        expect(card.querySelector('.status')?.textContent).toBe(c.locale === 'en' ? 'Live' : '已上线')
        expect(card.querySelector('.btn')?.getAttribute('href')).toBe(href)
        if (inspector) expect(card.querySelector('.link')?.getAttribute('href')).toBe(href + inspector)
        for (const fact of facts) expect(card.textContent).toContain(fact)
        for (const tail of ['index.html', 'privacy/index.html', '404.html']) {
          const links = doc(c.path + tail).querySelectorAll('footer a[href="' + href + '"]')
          expect(links).toHaveLength(1)
          expect(links[0].textContent).toContain(name + ' by SoloFlowOS')
        }
        const topic = name.toLowerCase() + '-teams'
        expect(d.querySelector('option[value="' + topic + '"]')?.textContent).toContain(name)
        expect(d.querySelector('#faq')?.textContent).toContain(name)
        for (const text of [read('/llms.txt'), read('/llms-full.txt'), readFileSync('README.md', 'utf8')]) {
          expect(text).toContain(name + ' by SoloFlowOS')
          expect(text).toContain('(' + repo + ')')
          expect(text).toContain('(' + href + ')')
        }
      },
    )
    it('mirrors all six visible FAQ pairs in the full text', () => {
      const d = doc(c.path + 'index.html')
      expect(d.querySelectorAll('.faq-item')).toHaveLength(6)
      for (const { q, a } of c.faq.items) expect(read('/llms-full.txt')).toContain('Q: ' + q + '\nA: ' + a)
    })
    it('omits indexing hints from error pages', () => {
      const d = doc(c.path + '404.html')
      expect(d.querySelector('meta[name=robots]')?.getAttribute('content')).toBe('noindex')
      expect(
        d.querySelector('link[hreflang],link[rel=canonical],script[type="application/ld+json"]'),
      ).toBeNull()
    })
  })
it('lists four canonical URLs with reciprocal alternates and no error pages', () => {
  const xml = read('/sitemap.xml')
  expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1])).toEqual(
    ['/', '/zh/', '/privacy/', '/zh/privacy/'].map((x) => origin + x),
  )
  for (const [, part] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g))
    expect(part.match(/<xhtml:link /g)).toHaveLength(3)
  const robots = read('/robots.txt')
  expect(robots).toContain('Disallow: /api/')
  expect(robots).toContain('Sitemap: ' + origin + '/sitemap.xml')
  expect(read('/llms-full.txt').startsWith(read('/llms.txt'))).toBe(true)
  for (const [, url] of read('/llms-full.txt').matchAll(/\]\(([^)]+)\)/g))
    expect(url).toMatch(
      /^https:\/\/(?:(?:(?:purepixel|docsanitize|redact|mask)\.)?soloflowos\.com\/|github\.com\/SoloFlowOS(?:\/(?:soloflowos|purepixel|docsanitize|trueredact|masksheet)-web)?$)/,
    )
})
it('fingerprints CSS and JS by actual content and references them on every page', () => {
  const files = readdirSync('dist/assets')
  expect(files).toHaveLength(2)
  for (const file of files) {
    const hash = createHash('sha256')
      .update(read('/assets/' + file))
      .digest('hex')
      .slice(0, 8)
    expect(file.split('.')[1]).toBe(hash)
    for (const prefix of ['/', '/zh/'])
      for (const name of ['index.html', 'privacy/index.html', '404.html'])
        expect(read(prefix + name)).toContain('/assets/' + file)
  }
})
