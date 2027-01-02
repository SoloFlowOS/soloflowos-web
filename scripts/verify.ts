import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { parseHTML } from 'linkedom'
import { ORIGIN, products } from '../src/site.config'
import { alternates } from '../src/seo/sitemap'

const blocked =
  /\u7384\u5b66|\u6613\u5b66|\u516b\u5b57|\u7d2b\u5fae|\u5360\u661f|\u661f\u76d8|\u98ce\u6c34|\u547d\u7406|\u7b97\u547d|\u5854\u7f57|\u65af\u5143|\u7075\u8fd0\u732b|\u5468\u6613|\u516d\u723b|\u5947\u95e8|astrology|horoscope|zodiac|feng shui|fengshui|bazi|tarot|fortune-telling|numerology/i
const slogans =
  /Revolutionize|Supercharge|Unleash|game-changer|next-gen|cutting-edge|seamless|10x|赋能|颠覆|一站式|黑科技/i
export function firewall(data: string, file = 'input') {
  for (const pattern of [blocked, /solo(?:flow)(?!os)/i]) {
    const hit = data.match(pattern)
    if (hit) throw Error(`Brand firewall: ${file}: ${hit[0]}`)
  }
  const warning = data.match(slogans)
  if (warning) console.warn(file, warning[0])
}
export function verify() {
  const files = readdirSync('dist', { recursive: true, encoding: 'utf8' }).map((s) => s.replaceAll('\\', '/'))
  const html = files.filter((file) => file.endsWith('.html'))
  assert.equal(html.length, 6)
  const routes = new Set(['/', '/zh/', '/privacy/', '/zh/privacy/'])
  for (const file of files) {
    if (!/\.(html|txt|xml|css|js|svg)$/i.test(file)) continue
    const data = readFileSync('dist/' + file, 'utf8')
    firewall(data, file)
    if (/\.(css|js)$/.test(file)) {
      assert.match(file, /^assets\/site\.[0-9a-f]{8}\.(css|js)$/)
      assert(gzipSync(data).length <= (file.endsWith('js') ? 5 : 14) * 1024)
    }
    if (!file.endsWith('.html')) continue
    assert(Buffer.byteLength(data) <= 60 * 1024)
    const { document: d } = parseHTML(data)
    const all = (sel: string) => Array.from(d.querySelectorAll(sel))
    const zh = file.startsWith('zh/'),
      lang = zh ? 'zh-CN' : 'en'
    assert.equal(d.documentElement.lang, lang)
    assert.equal(all('h1').length, 1)
    if (!zh)
      assert.doesNotMatch(
        data.replace(/lang="zh-CN"( aria-current="true")?>中文<\/a>/g, ''),
        /[\u3400-\u9fff]/,
      )
    for (const el of all('*')) {
      for (const a of el.attributes) assert(!/^(style$|on\w+)/i.test(a.name), a.name)
    }
    const scripts = all('script')
    const ld = scripts.filter((x) => x.getAttribute('type') === 'application/ld+json')
    for (const script of scripts.filter((s) => !ld.includes(s)))
      assert(script.getAttribute('src') && !script.textContent?.trim())
    for (const el of all('[href],[src]')) {
      const href = el.getAttribute('href') ?? el.getAttribute('src')!
      if (href.startsWith('#')) {
        assert(d.getElementById(href.slice(1)), href)
        continue
      }
      const u = new URL(href, ORIGIN)
      if (u.origin !== ORIGIN) {
        assert.equal(el.localName, 'a')
        if (u.href === 'https://github.com/SoloFlowOS') {
          assert.equal(el.getAttribute('rel'), 'noopener noreferrer')
          continue
        }
        const allowed = products.some(({ urls, inspector }) => {
          const url = urls[zh ? 'zh' : 'en']
          return u.href === url || (inspector && u.href === url + inspector)
        })
        assert(allowed, u.href)
        assert.equal(el.getAttribute('rel'), 'noopener')
      } else {
        assert(routes.has(u.pathname) || files.includes(u.pathname.slice(1)), href)
        if (u.hash)
          assert(
            parseHTML(readFileSync('dist' + u.pathname + 'index.html', 'utf8')).document.getElementById(
              u.hash.slice(1),
            ),
            href,
          )
      }
    }
    if (file.endsWith('404.html')) {
      assert(d.querySelector('meta[name="robots"][content="noindex"]'))
      assert.equal(all('link[rel=canonical],link[hreflang]').length + ld.length, 0)
      continue
    }
    const privacy = file.includes('privacy/'),
      refs = alternates(privacy)
    assert.equal(d.querySelector('link[rel=canonical]')?.getAttribute('href'), refs[lang])
    assert.equal(all('link[hreflang]').length, 3)
    for (const [key, url] of Object.entries(refs))
      assert.equal(d.querySelector(`link[hreflang="${key}"]`)?.getAttribute('href'), url)
    assert.equal(ld.length, 1)
    const graph = JSON.parse(ld[0].textContent!)['@graph']
    assert.equal(graph.length, privacy ? 1 : 5)
    if (!privacy) {
      const list = graph.find((n: { '@type': string }) => n['@type'] === 'ItemList')
      assert.equal(list.numberOfItems, 4)
      assert.equal(list.itemListElement.length, 4)
      assert.equal(all('#tools .tool-card .status.live').length, 4)
      products.forEach(({ urls, repository }, i) => {
        const url = urls[zh ? 'zh' : 'en']
        const { item } = list.itemListElement[i]
        assert.equal(item.url, url)
        assert.equal(item.codeRepository, repository)
        assert.equal(item['@id'], new URL('/#app', url).href)
        assert.equal(all(`#tools .tool-card a[href="${url}"]`).length, 1)
        assert.equal(all(`footer a[href="${url}"]`).length, 1)
      })
      const faq = graph.find((n: { '@type': string }) => n['@type'] === 'FAQPage')
      const entries = all('.faq-item')
      assert.equal(faq.mainEntity.length, 6)
      assert.equal(entries.length, 6)
      entries.forEach((el, i) => {
        assert.equal(el.querySelector('summary')?.textContent, faq.mainEntity[i].name)
        assert.equal(el.querySelector('.faq-a p')?.textContent, faq.mainEntity[i].acceptedAnswer.text)
      })
    }
    const image = new URL(d.querySelector('meta[property="og:image"]')!.getAttribute('content')!)
    assert(image.origin === ORIGIN && existsSync('dist' + image.pathname))
    const png = readFileSync('dist' + image.pathname)
    assert(png.length <= 300 * 1024 && png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630)
  }
}
