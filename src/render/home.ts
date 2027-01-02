import type { SiteContent, Status } from '../content/types'
import { escapeHtml as e } from './escape'
import { icon } from './icons'
import { contact } from './contact'

function heading(id: string, section: { eyebrow: string; h2: string; lead?: string }) {
  return `<div class="heading"><p class="eyebrow">${section.eyebrow}</p><h2 id="${id}-h">${e(section.h2)}</h2>${section.lead ? `<p class="lead">${e(section.lead)}</p>` : ''}</div>`
}
const boundary = (s: string) => `<div class="boundary">${icon('info')}<span>${e(s)}</span></div>`

function hero(c: SiteContent) {
  const h = c.hero,
    r = h.receipt
  const keepPhrase = (text: string, phrase: string) =>
    e(text).replace(phrase, '<span class="phrase">' + phrase + '</span>')
  return `<section id="top" aria-labelledby="top-h" class="shell hero">
 <div class="hero-grid"><div><p class="pill-local">${e(h.pill)}</p>
 <h1 id="top-h">${keepPhrase(h.h1, '开箱即用')}</h1><p class="dim">${keepPhrase(h.h1Dim, '可核验')}</p><p class="lead">${e(h.lead)}</p>
 <div class="actions"><a class="btn btn-primary btn-lg" href="${h.primary.href}" rel="noopener">${h.primary.label}${icon('external', 12)}</a>
 <a class="btn btn-ghost btn-lg" data-topic="fde-sprint" href="${h.secondary.href}">${h.secondary.label}</a></div><p class="caption">${h.note}</p></div>
 <figure class="receipt card"><div class="receipt-head"><strong>${icon('shield', 20)}${r.title}</strong><span class="badge">${r.example}</span></div>
 <code class="filename">${r.file}</code>
 ${r.rows.map((row) => `<div class="guard-row"><span>${row.k}</span><code>${row.v}</code><span class="st ${row.tone}">${row.result}</span></div>`).join('')}
 ${boundary(r.boundary)}<figcaption class="caption">${e(r.caption)}</figcaption></figure></div>
 <ul class="beacons grid">${h.beacons.map((b) => `<li class="beacon card"><p class="eyebrow">${b.source}</p><strong>${b.value}</strong><span>${b.label}</span><p class="caption">${e(b.note)}</p></li>`).join('')}</ul></section>`
}
export function home(c: SiteContent) {
  const { tools, principles, useCases: u, faq } = c,
    f = tools.flagship,
    url = c.hero.primary.href
  const status = (s: Status) => `<span class="status ${s}">${c.statusLabel[s]}</span>`
  return (
    hero(c) +
    `
 <section id="tools" aria-labelledby="tools-h" class="shell">${heading('tools', tools)}
 <article class="card card-flagship"><div>
 <div class="product"><span translate="no">PurePixel <small>by SoloFlowOS</small></span>${c.locale === 'zh' ? '<span class="alias">纯像素净化</span>' : ''}${status('live')}</div>
 <h3>${e(f.title)}</h3><p>${e(f.body)}</p>
 <div class="badges">${f.badges.map((x) => `<code class="badge">${x}</code>`).join('')}</div>
 <div class="actions"><a class="btn btn-primary" href="${url}" rel="noopener">${f.open}${icon('external', 12)}</a>
 <a class="link" href="${url}#limits" rel="noopener">${f.limits}${icon('external', 12)}</a></div></div>
 <div class="guardrails"><h3>${f.panel}</h3>${f.guards.map(([k, v]) => `<div class="guard-row"><span>${k}</span><code>${v}${icon('check')}</code></div>`).join('')}${boundary(f.boundary)}</div></article>
 <div class="grid trio">${tools.cards
   .map(
     (card, i) => `<article class="card roadmap">
 <div class="product">${icon(i === 0 ? 'file' : i === 1 ? 'branch' : 'shield', 20)}${card.name}${status(card.status)}</div>
 <h3>${e(card.title)}</h3><p>${e(card.body)}</p><p class="caption">${card.sub}</p>
 ${card.href ? `<div class="badges">${card.list.map(x => `<code class="badge">${e(x)}</code>`).join('')}</div>` : card.list.length ? `<ul>${card.list.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : ''}
 <a class="link" href="${card.href ?? '#contact'}" ${card.href ? 'rel="noopener"' : `data-topic="${card.topic}"`}>${card.link}${icon('arrow')}</a></article>`,
   )
   .join('')}</div></section>
 <section id="principles" aria-labelledby="principles-h"><div class="shell">${heading('principles', principles)}
 <div class="grid duo">${principles.items
   .map(
     (p) => `<article class="principle">
 <div class="between"><code>${p.no}</code><span class="eyebrow" lang="en">${p.name}</span></div><h3>${e(p.title)}</h3>
 <strong>${e(p.claim)}</strong><p>${e(p.body)}</p><div class="proof">${icon('check')}<span>${e(p.proof)}</span></div></article>`,
   )
   .join('')}</div></div></section>
 <section id="use-cases" aria-labelledby="use-cases-h" class="shell">${heading('use-cases', u)}
 <div class="grid trio">${u.items
   .map(
     (
       item,
     ) => `<article class="card usecase"><p class="eyebrow">${e(item.segment)}</p><h3>${e(item.title)}</h3>
 <strong>${u.riskLabel}</strong><p>${e(item.risk)}</p><strong>${u.withLabel}</strong><p>${e(item.with)}</p>
 <div class="tools-used">${item.tools.map((t) => `<span>${t.name} ${status(t.status)}</span>`).join('')}</div></article>`,
   )
   .join('')}</div></section>
 <section id="faq" aria-labelledby="faq-h" class="shell shell-narrow">${heading('faq', faq)}
 <div class="card faq">${faq.items.map(({ q, a }) => `<details class="faq-item"><summary><h3>${e(q)}</h3><span class="faq-chev" aria-hidden="true"></span></summary><div class="faq-a"><p>${e(a)}</p></div></details>`).join('')}</div></section>` +
    contact(c)
  )
}
