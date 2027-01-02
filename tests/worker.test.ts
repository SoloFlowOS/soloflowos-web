import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import worker, { type Env } from '../worker/index'
const indexNow = '9f4c2a8e7b1d6035a2e4c9f8b71d3e60'
const security = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; manifest-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; upgrade-insecure-requests",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
}
const origin = 'https://soloflowos.com'
const api = '/api/v1/inquiry'
const health = '/api/v1/health'
const valid = {
  name: '  Jane Doe  ',
  email: '  JANE@EXAMPLE.ORG  ',
  company: ' Acme ',
  teamSize: '11-50',
  topic: 'fde-sprint',
  message: 'First line\nSecond line',
  locale: 'en',
  consent: true,
  website: '',
}

function setup() {
  const assets = vi.fn(async (input: RequestInfo | URL) => {
    const r = input instanceof Request ? input : new Request(input)
    const path = new URL(r.url).pathname
    if (path === '/' + indexNow + '.txt') return new Response(readFileSync('dist' + path, 'utf8'))
    if (r.headers.has('if-none-match')) return new Response(null, { status: 304 })
    if (
      !/^\/(?:(?:zh\/)?(?:privacy\/)?index\.html|(?:zh\/)?404\.html|assets\/site\.abc12345\.css|robots\.txt|llms(-full)?\.txt|sitemap\.xml|favicon\.svg|og-en\.png)$/.test(
        path,
      )
    )
      return new Response(null, { status: 404 })
    return new Response(path)
  })
  const put = vi.fn(async (_key: string, _value: unknown, _options?: unknown) => {})
  const limit = vi.fn(async (_input: { key: string }) => ({ success: true }))
  const env: Env = {
    ASSETS: { fetch: assets },
    INQUIRY_KV: { put },
    INQUIRY_LIMITER: { limit },
    ALLOWED_ORIGINS: origin,
  }
  function send(path: string, method = 'GET', headers: Record<string, string> = {}, body?: string) {
    const request = new Request(new URL(path, origin), { method, headers, body })
    Object.defineProperty(request, 'cf', { value: { country: 'SG' } })
    return worker.fetch(request, env)
  }
  function post(input: unknown = valid, headers: Record<string, string> = {}) {
    return send(
      api,
      'POST',
      {
        'Content-Type': 'application/json; charset=utf-8',
        Origin: origin,
        'CF-Connecting-IP': '192.0.2.9',
        'User-Agent': 'TestAgent',
        ...headers,
      },
      typeof input === 'string' ? input : JSON.stringify(input),
    )
  }
  return { send, post, env, put, limit, assets }
}
describe('canonical pages', () => {
  it.each(['/', '/zh/', '/privacy/', '/zh/privacy/'])('%s maps to exact HTML', async (path) => {
    const { send, assets } = setup()
    const res = await send(path)
    expect(res.status).toBe(200)
    expect(await res.text()).toBe(path + 'index.html')
    expect((assets.mock.calls[0][0] as Request).url).toBe(origin + path + 'index.html')
    expect(res.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate')
    expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8')
    const head = await send(path, 'HEAD')
    expect(head.status).toBe(200)
    expect(head.body).toBeNull()
    expect((await send(path, 'GET', { 'If-None-Match': 'x' })).status).toBe(304)
  })
  it.each([
    ['/zh', '/zh/'],
    ['/en', '/'],
    ['/en/', '/'],
    ['/index.html', '/'],
    ['/zh/index.html', '/zh/'],
    ['/privacy', '/privacy/'],
    ['/privacy/index.html', '/privacy/'],
    ['/zh/privacy', '/zh/privacy/'],
    ['/zh/privacy/index.html', '/zh/privacy/'],
  ])('%s → %s', async (from, to) => {
    for (const query of ['', '?x=1&ref=%2F']) {
      const res = await setup().send(from + query)
      expect(res.status).toBe(301)
      expect(res.headers.get('location')).toBe(origin + to + query)
      expect(res.headers.get('cache-control')).toBe('public, max-age=86400')
    }
  })
  it.each(['GET', 'HEAD', 'POST'])('www precedes other routes for %s', async (method) => {
    const res = await setup().send('http://www.soloflowos.com/zh/path?a=%20&b=2', method)
    expect(res.status).toBe(301)
    expect(res.headers.get('location')).toBe(origin + '/zh/path?a=%20&b=2')
  })
  it.each(['/nope', '/zh/nope', '/404.html', '/zh/404.html', '/foo.html', '/ZH/', '/assets/missing.css'])(
    '%s is a real localized 404',
    async (path) => {
      const { send } = setup(),
        res = await send(path)
      expect(res.status).toBe(404)
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex')
      expect(await res.text()).toBe(path.startsWith('/zh/') ? '/zh/404.html' : '/404.html')
      expect((await send(path, 'HEAD')).body).toBeNull()
    },
  )
  it.each([
    ['/', 'POST', 'GET, HEAD'],
    [health, 'POST', 'GET, HEAD'],
    [api, 'GET', 'POST'],
    [api, 'OPTIONS', 'POST'],
  ])('%s %s rejects unsupported methods', async (path, method, allow) => {
    const res = await setup().send(path, method)
    expect(res.status).toBe(405)
    expect(res.headers.get('allow')).toBe(allow)
    expect(res.headers.has('Access-Control-Allow-Origin')).toBe(false)
  })
  it('returns JSON for unknown APIs', async () => {
    const res = await setup().send('/api/v1/unknown')
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ ok: false, error: 'not_found' })
  })
  it('reports binding state, version and timestamp', async () => {
    const { env, send } = setup()
    const res = await send(health)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      ok: true,
      service: 'soloflowos-web',
      domain: 'soloflowos.com',
      version: '1.0.0',
      inquiry: { enabled: true, storage: 'bound', rateLimit: 'bound' },
      timestamp: expect.stringMatching(/T.*Z$/),
    })
    delete env.INQUIRY_KV
    delete env.INQUIRY_LIMITER
    env.APP_VERSION = '2.0'
    env.INQUIRY_ENABLED = 'false'
    expect(await (await send(health)).json()).toMatchObject({
      version: '2.0',
      inquiry: { enabled: false, storage: 'unbound', rateLimit: 'unbound' },
    })
    for (const path of [health, api, '/api/unknown']) expect((await send(path, 'HEAD')).body).toBeNull()
  })
})
describe('response policies', () => {
  it.each([
    ['/', 'GET'],
    ['/zh', 'GET'],
    ['/assets/site.abc12345.css', 'GET'],
    ['/missing', 'GET'],
    ['/', 'POST'],
    [health, 'GET'],
    [api, 'GET'],
  ])('%s %s carries all seven headers', async (path, method) => {
    const res = await setup().send(path, method)
    for (const [k, v] of Object.entries(security)) expect(res.headers.get(k)).toBe(v)
    if (path.startsWith('/api/')) {
      expect(res.headers.get('cache-control')).toBe('no-store')
      expect(res.headers.get('content-type')).toBe('application/json; charset=utf-8')
      expect(res.headers.get('x-robots-tag')).toBe('noindex')
    }
  })
  it.each([
    '/' + indexNow + '.txt',
    '/robots.txt',
    '/llms.txt',
    '/llms-full.txt',
    '/sitemap.xml',
    '/assets/site.abc12345.css',
    '/favicon.svg',
    '/og-en.png',
  ])('cache and MIME %s', async (path) => {
    const res = await setup().send(path)
    expect(res.status).toBe(200)
    if (path === '/' + indexNow + '.txt') expect(await res.text()).toBe(indexNow)
    if (path.endsWith('.txt') || path.endsWith('.xml')) {
      expect(res.headers.get('content-type')).toBe(
        (path.endsWith('.xml') ? 'application/xml' : 'text/plain') + '; charset=utf-8',
      )
      expect(res.headers.get('cache-control')).toBe('public, max-age=3600')
    } else
      expect(res.headers.get('cache-control')).toBe(
        path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
      )
  })
})
describe('inquiries', () => {
  it.each(['purepixel-teams', 'docsanitize-teams', 'trueredact-teams', 'masksheet-teams'])(
    'accepts and records %s in both languages without a message',
    async (topic) => {
      vi.spyOn(console, 'info').mockImplementation(() => {})
      for (const locale of ['en', 'zh']) {
        const { post, put } = setup()
        const response = await post({ ...valid, topic, locale, message: '' })
        expect(response.status).toBe(200)
        expect(JSON.parse(String(put.mock.calls[0][1]))).toMatchObject({ topic, locale, message: '' })
      }
    },
  )
  it('stores only permitted fields for one year, rate limits on a digest and redacts logs', async () => {
    const { post, put, limit } = setup()
    const logs = (['log', 'warn', 'error', 'info', 'debug'] as const).map((level) =>
      vi.spyOn(console, level).mockImplementation(() => {}),
    )
    const res = await post({ ...valid, unknown: 'private' })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, status: 'recorded' })
    expect(limit).toHaveBeenCalledWith({ key: createHash('sha256').update('192.0.2.9').digest('hex') })
    const [key, data, options] = put.mock.calls[0]
    expect(key).toMatch(/^inquiry:\d{8}T\d{6}Z:[0-9a-f-]{36}$/)
    expect(JSON.parse(String(data))).toEqual({
      name: 'Jane Doe',
      company: 'Acme',
      email: 'jane@example.org',
      teamSize: valid.teamSize,
      topic: valid.topic,
      message: valid.message,
      locale: 'en',
      country: 'SG',
      receivedAt: expect.stringMatching(/T.*Z$/),
      source: 'soloflowos.com',
    })
    expect(options).toEqual({ expirationTtl: 31536000 })
    expect(logs.flatMap((x) => x.mock.calls)).toEqual([
      ['inquiry', { locale: 'en', topic: 'fde-sprint', storage: 'kv' }],
    ])
  })
  it.each([
    ['name', undefined],
    ['name', 'a'.repeat(81)],
    ['name', 'a\0b'],
    ['email', 'bad'],
    ['email', 'bad@domain'],
    ['email', 'a@b..c'],
    ['email', 'a'.repeat(251) + '@x.y'],
    ['company', 'a'.repeat(121)],
    ['company', false],
    ['teamSize', '10'],
    ['topic', 'test'],
    ['message', 'short'],
    ['message', '1234567890\t!'],
    ['message', 'a'.repeat(2001)],
    ['locale', 'fr'],
    ['consent', false],
    ['consent', 'true'],
  ])('rejects invalid %s', async (field, value) => {
    const { post, put } = setup()
    const res = await post({ ...valid, [String(field)]: value })
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ ok: false, error: 'invalid_request', fields: [field] })
    expect(put).not.toHaveBeenCalled()
  })
  it('lists every invalid field in order', async () => {
    expect(await (await setup().post({ topic: 'other', company: 2, teamSize: 3 })).json()).toMatchObject({
      fields: ['name', 'email', 'company', 'teamSize', 'message', 'locale', 'consent'],
    })
  })
  it.each(['null', '[]', '{', '42', '"hello"'])('rejects %s', async (body) => {
    const res = await setup().post(body)
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ ok: false, error: 'invalid_request' })
  })
  it('checks enablement, origin, media type and declared or streamed bytes before parsing', async () => {
    const { env, post } = setup()
    for (const [data, headers, status, error] of [
      ['{}', { Origin: 'https://evil.example' }, 403, 'forbidden_origin'],
      ['{}', { 'Content-Type': 'text/plain' }, 415, 'unsupported_media_type'],
      ['{}', { 'Content-Length': '8193' }, 413, 'payload_too_large'],
      ['x'.repeat(8193), {}, 413, 'payload_too_large'],
      ['图'.repeat(2800), {}, 413, 'payload_too_large'],
      [' '.repeat(8190) + '{}', {}, 400, 'invalid_request'],
    ] as const) {
      const res = await post(data, headers)
      expect(res.status).toBe(status)
      expect(await res.json()).toMatchObject({ error })
    }
    env.INQUIRY_ENABLED = 'false'
    expect(await (await post()).json()).toEqual({ ok: false, error: 'inquiry_disabled' })
  })
  it('silently discards honeypots', async () => {
    const { post, put, limit } = setup()
    const info = vi.spyOn(console, 'info')
    const res = await post({ ...valid, website: 'x' })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, status: 'recorded' })
    for (const mock of [put, limit, info]) expect(mock).not.toHaveBeenCalled()
  })
  it('enforces limits and fails closed if storage is unavailable', async () => {
    const { env, post, limit, put } = setup()
    limit.mockResolvedValueOnce({ success: false })
    const res = await post()
    expect(res.status).toBe(429)
    expect(res.headers.get('retry-after')).toBe('60')
    expect(await res.json()).toEqual({ ok: false, error: 'rate_limited' })
    expect(put).not.toHaveBeenCalled()
    delete env.INQUIRY_LIMITER
    put.mockRejectedValueOnce(Error('test'))
    for (const bound of [true, false]) {
      if (!bound) delete env.INQUIRY_KV
      const response = await post({ ...valid, topic: 'purepixel-teams', message: '' })
      expect(response.status).toBe(503)
      expect(await response.json()).toEqual({ ok: false, error: 'storage_unavailable' })
    }
  })
})
