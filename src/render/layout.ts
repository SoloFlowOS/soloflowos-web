import type { SiteContent } from '../content/types'
import { COPYRIGHT, ORIGIN } from '../site.config'
import { alternates } from '../seo/sitemap'
import { schema } from './schema'
import { escapeAttr as attr, escapeHtml as e, jsonLd } from './escape'
import { icon } from './icons'

type Page = 'home' | 'privacy' | '404'
function metadata(c: SiteContent, page: Page) {
  if (page === '404') return '<meta name="robots" content="noindex">'
  const privacy = page === 'privacy'
  const refs = alternates(privacy),
    url = refs[c.htmlLang]
  const { ogImage, ogImageAlt } = c.meta
  const title = privacy ? c.privacy.title : c.meta.ogTitle
  const description = privacy ? c.privacy.description : c.meta.description
  const og = {
    type: 'website',
    site_name: 'SoloFlowOS',
    title,
    description,
    url,
    locale: c.locale === 'en' ? 'en_US' : 'zh_CN',
    'locale:alternate': c.locale === 'en' ? 'zh_CN' : 'en_US',
    image: ORIGIN + ogImage,
    'image:width': '1200',
    'image:height': '630',
    'image:alt': ogImageAlt,
  }
  const twitter = { card: 'summary_large_image', title, description, image: og.image }
  return `<meta name="description" content="${attr(description)}">
 <link rel="canonical" href="${url}">
 ${Object.entries(refs)
   .map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}">`)
   .join('\n')}
 ${Object.entries(og)
   .map(([k, v]) => `<meta property="og:${k}" content="${attr(v)}">`)
   .join('\n')}
 ${Object.entries(twitter)
   .map(([k, v]) => `<meta name="twitter:${k}" content="${attr(v)}">`)
   .join('\n')}
 <script type="application/ld+json">${jsonLd(schema(c, privacy))}</script>`
}
export function layout(c: SiteContent, page: Page, body: string, assets: { css: string; js: string }) {
  const home = page === 'home',
    zh = c.locale === 'zh'
  const n = c.nav,
    f = c.footer
  const path = home ? '' : c.path,
    tail = page === 'privacy' ? 'privacy/' : ''
  const title = home ? c.meta.title : page === 'privacy' ? c.privacy.title : c.notFound.title
  const brand = `<a class="brand" href="${c.path}"><img src="/favicon.svg" width="28" height="28" alt=""><span><span class="brand-name" translate="no">SoloFlowOS</span><small>${e(n.brandSub)}</small></span></a>`
  const nav = `<a href="${path}#tools">${n.tools}</a><a href="${path}#principles">${n.principles}</a><a href="${path}#use-cases">${n.useCases}</a>`
  const contact = `<a class="btn btn-primary btn-sm" href="${path}#contact">${n.contact}</a>`
  const languages = `<a href="/${tail}" hreflang="en" lang="en"${zh ? '' : ' aria-current="true"'}>EN</a><a href="/zh/${tail}" hreflang="zh-CN" lang="zh-CN"${zh ? ' aria-current="true"' : ''}>中文</a>`
  return `<!doctype html>
<html lang="${c.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="theme-color" content="#f5f5f7">
<meta name="color-scheme" content="light">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="${assets.css}">
<script type="module" src="${assets.js}"></script>
${metadata(c, page)}
</head>
<body>
<a class="skip" href="#main">${n.skip}</a>
<header class="topbar"><div class="shell topbar-in">${brand}
<nav aria-label="${zh ? '主导航' : 'Primary'}" class="nav-links">${nav}</nav>
<div class="nav-r"><nav aria-label="${zh ? '语言' : 'Language'}" class="lang">${languages}</nav>${contact}
<details class="nav-menu"><summary>${n.menu}</summary><nav aria-label="${zh ? '移动导航' : 'Mobile'}" class="card">${nav}${contact}</nav></details></div></div></header>
<main id="main">${body}</main>
<footer class="site-foot"><div class="shell">
<div class="foot-grid"><div>${brand}${f.lines.map((line) => `<p>${e(line)}</p>`).join('')}</div>
<div><h2 class="eyebrow">${n.tools}</h2><a href="${c.hero.primary.href}" rel="noopener">PurePixel by SoloFlowOS ${icon('external', 12)}</a>
${c.tools.cards
  .map((card) => {
    const label = card.name + ' — ' + c.statusLabel[card.status]
    if (card.href) return `<a href="${card.href}" rel="noopener">${card.name} by SoloFlowOS ${icon('external', 12)}</a>`
    return card.topic === 'fde-sprint'
      ? `<a href="${path}#contact" data-topic="fde-sprint">${label}</a>`
      : `<span>${label}</span>`
  })
  .join('')}</div>
<div><h2 class="eyebrow">${f.company}</h2><a href="${path}#principles">${n.principles}</a><a href="${path}#use-cases">${n.useCases}</a><a href="${path}#contact">${n.contact}</a><a href="${c.path}privacy/">${c.privacy.h1}</a><a href="https://github.com/SoloFlowOS" rel="noopener noreferrer">GitHub</a></div>
<div><h2 class="eyebrow">${f.machines}</h2>${['llms.txt', 'llms-full.txt', 'sitemap.xml'].map((file) => `<a href="/${file}">${file}</a>`).join('')}</div></div>
<div class="foot-end"><span>${COPYRIGHT}</span>${languages}</div></div></footer>
</body></html>`
}
