export const securityHeaders = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; manifest-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; upgrade-insecure-requests",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
}
export const textAssets = new Set(['/robots.txt', '/llms.txt', '/llms-full.txt', '/9f4c2a8e7b1d6035a2e4c9f8b71d3e60.txt'])

export function finalize(response: Response, path: string) {
  const h = response.headers
  for (const [key, value] of Object.entries(securityHeaders)) h.set(key, value)
  let cache = 'public, max-age=86400'
  if (response.status === 405) cache = 'no-store'
  else if (response.status !== 301) {
    if (path.endsWith('.html')) {
      cache = 'public, max-age=0, must-revalidate'
      h.set('Content-Type', 'text/html; charset=utf-8')
    } else if (path.startsWith('/assets/')) cache = 'public, max-age=31536000, immutable'
    else if (textAssets.has(path) || path === '/sitemap.xml') {
      cache = 'public, max-age=3600'
      h.set('Content-Type', (path.endsWith('.xml') ? 'application/xml' : 'text/plain') + '; charset=utf-8')
    }
  }
  h.set('Cache-Control', cache)
  return response
}
export function json(data: unknown, status = 200, head = false, extra: Record<string, string> = {}) {
  return new Response(head ? null : JSON.stringify(data), {
    status,
    headers: {
      ...securityHeaders,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      ...extra,
    },
  })
}
