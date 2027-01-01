import type { Field, SiteContent } from '../content/types'
import { sizes } from '../validation'
import { escapeHtml as e, escapeAttr as attr } from './escape'
import { icon } from './icons'

export function contact(c: SiteContent) {
  const p = c.contact,
    l = p.labels
  const privacy = (s: string) =>
    e(s).replace(c.privacy.h1, `<a class="privacy-link" href="${c.path}privacy/">${c.privacy.h1}</a>`)
  const error = (key: string) => `<span class="error" id="err-${key}"></span>`
  function field(key: Field, control: string) {
    const label = e(l[key]).replace(/(\(required\)|（必填）)/, '<span class="required">$1</span>')
    return `<div class="field"><label for="inquiry-${key}">${label}</label>${control.replace('FIELD', `id="inquiry-${key}" name="${key}"`)}${error(key)}</div>`
  }
  const options = (items: Record<string, string>) =>
    `<option value="">${p.select}</option>${Object.entries(items)
      .map(([value, label]) => `<option value="${value}">${e(label)}</option>`)
      .join('')}`
  return `<section id="contact" class="shell" aria-labelledby="contact-h"><div>
 <p class="eyebrow">${p.eyebrow}</p><h2 id="contact-h">${e(p.h2)}</h2><p class="lead">${e(p.lead)}</p>
 <h3>${p.next}</h3><ol>${p.steps.map((step) => `<li>${e(step)}</li>`).join('')}</ol>
 <div class="data-note caption">${icon('lock')}<p>${privacy(p.data)}</p></div></div>
 <form class="card" action="/api/v1/inquiry" method="post" novalidate data-feedback="${attr(JSON.stringify(p.feedback))}">
 <noscript>${p.feedback.noscript}</noscript>
 <fieldset disabled>
 <div class="pairs">
 ${field('name', '<input FIELD type="text" autocomplete="name" maxlength="80" required>')}
 ${field('email', '<input FIELD type="email" autocomplete="email" maxlength="254" required placeholder="you@company.com">')}
 ${field('company', '<input FIELD type="text" autocomplete="organization" maxlength="120">')}
 ${field('teamSize', `<select FIELD>${options(Object.fromEntries(sizes.map((x) => [x, x.replace('-', '–')])))}</select>`)}
 </div>
 ${field('topic', `<select FIELD required>${options(p.topics)}</select>`)}
 ${field('message', `<textarea FIELD maxlength="2000" placeholder="${attr(p.placeholder)}"></textarea>`)}
 <div><label class="consent"><input type="checkbox" id="inquiry-consent" name="consent" required><span>${privacy(l.consent)}</span></label>${error('consent')}</div>
 <label class="trap" aria-hidden="true">${l.website}<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
 <input type="hidden" name="locale" value="${c.locale}">
 <button class="btn btn-primary btn-lg" type="submit"><span>${p.submit}</span><span class="busy">${p.sending}</span></button>
 </fieldset>
 <div role="status" aria-live="polite" tabindex="-1">${icon('check')}<span></span></div>
 </form></section>`
}
