import type { SiteContent } from '../content/types'
import { escapeHtml as e } from './escape'
export function privacy(c: SiteContent) {
  const p = c.privacy
  return `<div class="shell shell-narrow standalone"><article class="card privacy"><h1>${e(p.h1)}</h1><p>${e(p.intro)}</p>
 ${p.sections.map(([title, body]) => `<h2>${e(title)}</h2><p>${e(body)}</p>`).join('')}
 <p class="caption">${e(p.updated)}</p></article></div>`
}
