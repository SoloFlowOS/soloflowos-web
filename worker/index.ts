// worker/index.ts
import { withBeacon } from './beacon'
import { inquiry } from './inquiry'
import { finalize, json, textAssets } from './headers'

export type Env = Partial<Omit<Cloudflare.Env, 'ASSETS' | 'INQUIRY_KV'>> & {
  NOTIFY_FROM?: string
  NOTIFY_TO?: string
  CF_WEB_ANALYTICS_TOKEN?: string
  ASSETS: Pick<Cloudflare.Env['ASSETS'], 'fetch'>
  INQUIRY_KV?: Pick<Cloudflare.Env['INQUIRY_KV'], 'put'>
}

const domain = 'soloflowos.com'

const redirects = new Map([
  ['/zh', '/zh/'],
  ['/en', '/'],
  ['/en/', '/'],
  ['/index.html', '/'],
  ['/zh/index.html', '/zh/'],
  ['/privacy', '/privacy/'],
  ['/privacy/index.html', '/privacy/'],
  ['/zh/privacy', '/zh/privacy/'],
  ['/zh/privacy/index.html', '/zh/privacy/'],
])

const pages = new Map([
  ['/', '/index.html'],
  ['/zh/', '/zh/index.html'],
  ['/privacy/', '/privacy/index.html'],
  ['/zh/privacy/', '/zh/privacy/index.html'],
])

function redirect(url: URL, path: string) {
  const target = new URL(url)
  target.pathname = path
  return finalize(new Response(null, { status: 301, headers: { Location: target.href } }), path)
}

async function notFound(request: Request, url: URL, env: Env) {
  const page = url.pathname.startsWith('/zh/') ? '/zh/404.html' : '/404.html'
  const asset = await env.ASSETS.fetch(new Request(new URL(page, url), { method: 'GET' }))
  const body = request.method === 'HEAD' ? null : asset.body
  const response = new Response(body, { status: 404, headers: asset.headers })
  response.headers.set('X-Robots-Tag', 'noindex')
  return withBeacon(finalize(response, page), env.CF_WEB_ANALYTICS_TOKEN)
}

export default {
  async fetch(request: Request, env: Env, ctx?: Pick<ExecutionContext, 'waitUntil'>): Promise<Response> {
    const url = new URL(request.url)
    if (url.hostname === 'www.' + domain) {
      url.protocol = 'https:'
      url.host = domain
      url.port = ''
      return finalize(new Response(null, { status: 301, headers: { Location: url.href } }), url.pathname)
    }
    const path = url.pathname
    const read = request.method === 'GET' || request.method === 'HEAD'

    if (path === '/api/v1/health')
      return read
        ? json(
            {
              ok: true,
              service: 'soloflowos-web',
              domain,
              version: env.APP_VERSION || '1.0.0',
              inquiry: {
                enabled: env.INQUIRY_ENABLED !== 'false',
                storage: env.INQUIRY_KV ? 'bound' : 'unbound',
                rateLimit: env.INQUIRY_LIMITER ? 'bound' : 'unbound',
              },
              timestamp: new Date().toISOString(),
            },
            200,
            request.method === 'HEAD',
          )
        : json({ ok: false, error: 'method_not_allowed' }, 405, false, { Allow: 'GET, HEAD' })
    if (path === '/api/v1/inquiry')
      return request.method === 'POST'
        ? inquiry(request, env, ctx)
        : json({ ok: false, error: 'method_not_allowed' }, 405, request.method === 'HEAD', { Allow: 'POST' })
    if (path.startsWith('/api/'))
      return json({ ok: false, error: 'not_found' }, 404, request.method === 'HEAD')

    if (!read)
      return finalize(
        new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } }),
        path,
      )

    const target = redirects.get(path)
    if (target) return redirect(url, target)

    if (path.endsWith('.txt') && !textAssets.has(path)) return notFound(request, url, env)
    const page = pages.get(path)
    if (!page && /(?:\.html|%2ehtml)$/i.test(path)) return notFound(request, url, env)

    const asset = await env.ASSETS.fetch(page ? new Request(new URL(page, url), request) : request)
    if (asset.status === 404 || (!page && asset.headers.get('Content-Type')?.startsWith('text/html')))
      return notFound(request, url, env)
    const response = new Response(request.method === 'HEAD' ? null : asset.body, asset)
    return withBeacon(finalize(response, page ?? path), env.CF_WEB_ANALYTICS_TOKEN)
  },
}
