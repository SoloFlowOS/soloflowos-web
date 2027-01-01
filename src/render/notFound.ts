import type { SiteContent } from '../content/types'
import { escapeHtml as e } from './escape'
import { icon } from './icons'
export function notFound(c: SiteContent) {
  const p = c.notFound
  return `<div class="shell shell-narrow standalone missing"><code>HTTP 404</code><h1>${e(p.h1)}</h1><p>${e(p.body)}</p><div class="actions"><a class="btn btn-primary" href="${c.path}">${e(p.back)}</a><a class="btn btn-ghost" href="${c.hero.primary.href}" rel="noopener">${e(c.tools.flagship.open)}${icon('external', 12)}</a></div></div>`
}
