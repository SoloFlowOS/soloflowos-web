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
it('enforces the build checks across every output', () => verify())
it('rejects every forbidden phrase including spaced and mixed-case variants', () => {
  for (const word of '玄学 易学 八字 紫微 占星 星盘 风水 命理 算命 塔罗 斯元 灵运猫 周易 六爻 奇门 astrology horoscope zodiac fengshui bazi tarot fortune-telling numerology SoloFlow SOLOFLOW-test'
    .split(' ')
    .concat('Feng Shui')) {
    expect(() => firewall('x' + word + 'y')).toThrow('Brand firewall')
  }
  expect(() => firewall('SoloFlowOS soloflowos.com')).not.toThrow()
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
        /"(aggregateRating|review)"|"name":"(DocSanitize|FlowGuard|FDE Sprint)"/,
      )
      if (tail)
        expect(graph(path)).toEqual([
          expect.objectContaining({ '@type': 'WebPage', url: origin + c.path + tail }),
        ])
    })
    it('publishes only the live tool and all six FAQ pairs', () => {
      const nodes = graph(c.path + 'index.html')
      expect(nodes.map((n: { '@type': string }) => n['@type'])).toEqual([
        'Organization',
        'WebSite',
        'WebPage',
        'ItemList',
        'FAQPage',
      ])
      expect(nodes[0].sameAs).toEqual(['https://github.com/SoloFlowOS'])
      expect(nodes[3].itemListElement).toHaveLength(1)
      expect(nodes[3].itemListElement[0].item).toMatchObject({
        '@type': ['WebApplication', 'SoftwareSourceCode'],
        codeRepository: 'https://github.com/SoloFlowOS/purepixel-web',
        '@id': 'https://purepixel.soloflowos.com/#app',
        name: 'PurePixel by SoloFlowOS',
        url: c.hero.primary.href,
        publisher: { '@id': origin + '/#organization' },
      })
      const d = doc(c.path + 'index.html')
      expect(d.querySelectorAll('.roadmap .live,.roadmap .btn-primary')).toHaveLength(0)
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
    expect(url).toMatch(/^https:\/\/(?:(?:purepixel\.)?soloflowos\.com\/|github\.com\/SoloFlowOS(?:\/(?:soloflowos|purepixel)-web)?$)/)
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
