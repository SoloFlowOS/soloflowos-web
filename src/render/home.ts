import { products } from '../site.config'
import type { SiteContent } from '../content/types'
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
 <div class="actions"><a class="btn btn-primary btn-lg" href="${h.primary.href}">${h.primary.label}${icon('arrow')}</a>
 <a class="btn btn-ghost btn-lg" data-topic="fde-sprint" href="${h.secondary.href}">${h.secondary.label}</a></div><p class="caption">${h.note}</p></div>
 <figure class="receipt card"><div class="receipt-head"><strong>${icon('shield', 20)}${r.title}</strong><span class="badge">${r.example}</span></div>
 <code class="filename">${r.file}</code>
 ${r.rows.map((row) => `<div class="guard-row"><span>${row.k}</span><code>${row.v}</code><span class="st ${row.tone}">${row.result}</span></div>`).join('')}
 ${boundary(r.boundary)}<figcaption class="caption">${e(r.caption)}</figcaption></figure></div>
 <ul class="beacons grid">${h.beacons.map((b) => `<li class="beacon card"><p class="eyebrow">${b.source}</p><strong>${b.value}</strong><span>${b.label}</span><p class="caption">${e(b.note)}</p></li>`).join('')}</ul></section>`
}
export function home(c: SiteContent) {
  const { tools, principles, useCases: u, faq } = c
  const status = `<span class="status live">${c.live}</span>`
  const sprint = tools.sprint
  return (
    hero(c) +
    `
 <section id="tools" aria-labelledby="tools-h" class="shell">${heading('tools', tools)}
 <div class="grid duo">${products
   .map(({ name, urls, languages, inspector }) => {
     const card = tools.cards[name]
     const href = urls[c.locale]
     return `<article class="card tool-card">
 <div class="product"><span translate="no">${name} <small>by SoloFlowOS</small></span>${status}</div>
 <h3>${e(card.title)}</h3><p>${e(card.body)}</p>
 <div class="badges">${card.badges.map((x) => `<code class="badge">${e(x)}</code>`).join('')}<span class="caption">${languages.length} ${tools.languages}</span></div>
 <p class="caption">${e(card.proof)}</p>
 <div class="actions"><a class="btn btn-primary" href="${href}" rel="noopener">${e(card.open)}${icon('external', 12)}</a>
 ${inspector && card.inspect ? `<a class="link" href="${href + inspector}" rel="noopener">${e(card.inspect)}${icon('external', 12)}</a>` : ''}</div></article>`
   })
   .join('')}</div>
 <aside class="card sprint"><div><h3>${e(sprint.title)}</h3><p>${e(sprint.body)}</p></div>
 <a class="btn btn-ghost btn-lg" href="#contact" data-topic="fde-sprint">${e(sprint.link)}${icon('arrow')}</a></aside></section>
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
 <div class="tools-used">${item.tools.map((t) => `<span>${t} ${status}</span>`).join('')}</div></article>`,
   )
   .join('')}</div></section>
 <section id="faq" aria-labelledby="faq-h" class="shell shell-narrow">${heading('faq', faq)}
 <div class="card faq">${faq.items.map(({ q, a }) => `<details class="faq-item"><summary><h3>${e(q)}</h3><span class="faq-chev" aria-hidden="true"></span></summary><div class="faq-a"><p>${e(a)}</p></div></details>`).join('')}</div></section>` +
    contact(c)
  )
}
