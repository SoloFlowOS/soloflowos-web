import { ORIGIN, BUILD_DATE } from '../site.config'
export function alternates(privacy: boolean) {
  const path = privacy ? 'privacy/' : ''
  const en = ORIGIN + '/' + path
  return { en, 'zh-CN': ORIGIN + '/zh/' + path, 'x-default': en }
}
export function sitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[false, true]
  .flatMap((privacy) => {
    const refs = alternates(privacy)
    return [refs.en, refs['zh-CN']].map(
      (url) => `  <url>
    <loc>${url}</loc>
    <lastmod>${BUILD_DATE}</lastmod>
${Object.entries(refs)
  .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`)
  .join('\n')}
  </url>`,
    )
  })
  .join('\n')}
</urlset>\n`
}
