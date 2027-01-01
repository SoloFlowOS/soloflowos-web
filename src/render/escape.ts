export function escapeHtml(s: string) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
export function escapeAttr(s: string) {
  return escapeHtml(s).replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replaceAll('<', '\\u003c')
}
