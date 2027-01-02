import { Buffer } from 'node:buffer'
import { readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import worker, { type Env } from '../worker'

vi.mock('cloudflare:email', () => ({
  EmailMessage: class {
    constructor(
      public from: string,
      public to: string,
      public raw: string,
    ) {}
  },
}))

const lead = {
  email: 'Lead@example.org',
  locale: 'zh',
  name: '测试',
  company: 'Example',
  teamSize: '1-10',
  topic: 'other',
  message: 'Hello world',
  consent: true,
}
const page = '<html><body>Test</body></html>'
function setup() {
  const put = vi.fn(async (_key: string, _value: string) => {})
  const send = vi.fn(async (_mail: unknown) => ({ messageId: 'mock' }))
  const tasks: Promise<unknown>[] = []
  const env: Env = {
    ASSETS: {
      fetch: async () => new Response(page, { headers: { 'Content-Type': 'text/html', ETag: 'original' } }),
    },
    INQUIRY_KV: { put },
    LEAD_MAILER: { send },
    NOTIFY_TO: 'team@example.org',
  }
  const post = (website = '') =>
    worker.fetch(
      new Request('https://example.org/api/v1/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...lead, website }),
      }),
      env,
      {
        waitUntil(task) {
          tasks.push(task)
        },
      },
    )
  return { env, post, put, send, tasks }
}

it('returns recorded before delivery and sends the saved record as UTF-8 MIME', async () => {
  const { post, put, send, tasks } = setup()
  let release!: () => void
  send.mockImplementation(
    () =>
      new Promise<{ messageId: string }>((resolve) => {
        release = () => resolve({ messageId: 'mock' })
      }),
  )
  const result = await post()
  expect(result.status).toBe(200)
  expect(await result.json()).toEqual({ ok: true, status: 'recorded' })
  await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(1))
  expect(put.mock.invocationCallOrder[0]).toBeLessThan(send.mock.invocationCallOrder[0])
  release()
  await Promise.all(tasks)
  const [key, value] = put.mock.calls[0]
  const { from, to, raw } = send.mock.calls[0][0] as { from: string; to: string; raw: string }
  expect(from).toBe('alerts@soloflowos.com')
  expect(to).toBe('team@example.org')
  const [headers, payload] = raw.split('\r\n\r\n')
  expect(headers).toContain(`From: ${from}\r\nTo: ${to}\r\n`)
  expect(headers).toMatch(/Date: .+ \+0000\r\nMessage-ID: <[\da-f-]+@soloflowos\.com>/)
  expect(headers).toContain(
    'MIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64',
  )
  const subject = [...headers.matchAll(/=\?UTF-8\?B\?([^?]+)\?=/g)]
    .map((match) => Buffer.from(match[1], 'base64').toString())
    .join('')
  expect(subject).toBe('[SoloFlowOS] New FDE Inquiry (zh)')
  const body = Buffer.from(payload, 'base64').toString()
  expect(body.split('\r\n')).toEqual(
    expect.arrayContaining([
      `Record Key: ${key}`,
      'Email: lead@example.org',
      'Locale: zh',
      `Timestamp: ${JSON.parse(value).receivedAt}`,
      'Name: 测试',
      'Company: Example',
      'Team Size: 1-10',
      'Topic/Use Case: other',
      'Message: Hello world',
    ]),
  )
})

it('keeps delivery failures private and preserves success', async () => {
  const { env, post, send, tasks } = setup()
  env.NOTIFY_FROM = 'sender@example.org'
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  send.mockRejectedValueOnce(new Error(lead.email))
  expect((await post()).status).toBe(200)
  await Promise.all(tasks)
  expect(send.mock.calls[0][0]).toMatchObject({ from: env.NOTIFY_FROM })
  expect(log.mock.calls).toEqual([['lead_mail_failed']])
  log.mockRestore()
})

it('skips mail on honeypot, failed writes, missing recipient or absent mailer', async () => {
  const { env, post, send, put, tasks } = setup()
  expect((await post('bot')).status).toBe(200)
  expect(put).not.toHaveBeenCalled()
  put.mockRejectedValueOnce(new Error())
  expect((await post()).status).toBe(503)
  delete env.NOTIFY_TO
  expect((await post()).status).toBe(200)
  env.NOTIFY_TO = 'team@example.org'
  delete env.LEAD_MAILER
  expect((await post()).status).toBe(200)
  await Promise.all(tasks)
  expect(send).not.toHaveBeenCalled()
})

it('skips mail when rate limited', async () => {
  const { env, post, tasks, send, put } = setup()
  env.INQUIRY_LIMITER = { limit: async () => ({ success: false }) }
  expect((await post()).status).toBe(429)
  await Promise.all(tasks)
  expect(put).not.toHaveBeenCalled()
  expect(send).not.toHaveBeenCalled()
})

it('allows the analytics origins and injects only an explicitly configured beacon', async () => {
  const { env } = setup()
  const get = (path = '/') => worker.fetch(new Request('https://example.org' + path), env)
  const original = await get()
  const csp = original.headers.get('Content-Security-Policy')
  expect(csp).toContain("script-src 'self' https://static.cloudflareinsights.com")
  expect(csp).toContain("connect-src 'self' https://cloudflareinsights.com")
  expect(csp).not.toContain('unsafe-inline')
  expect(await original.text()).toBe(page)
  env.CF_WEB_ANALYTICS_TOKEN = "'><script>"
  expect(await (await get()).text()).toBe(page)
  env.CF_WEB_ANALYTICS_TOKEN = 'test-token'
  const response = await get()
  expect(response.headers.has('etag')).toBe(false)
  const html = await response.text()
  expect(html).toContain(
    `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"test-token"}'></script></body>`,
  )
  expect(await (await get('/api/v1/health')).text()).not.toContain('test-token')
  env.ASSETS.fetch = async () => new Response(html, { headers: { 'Content-Type': 'text/html' } })
  expect(await (await get()).text()).toBe(html)
})

it('keeps recipient settings out of public config and checks the integration brand boundary', () => {
  const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'))
  expect(config.send_email).toEqual([{ name: 'LEAD_MAILER' }])
  expect(JSON.stringify(config)).not.toMatch(/NOTIFY_TO|NOTIFY_FROM|CF_WEB_ANALYTICS_TOKEN|@/)
  for (const file of ['worker/notify.ts', 'worker/beacon.ts', 'worker/inquiry.ts']) {
    const source = readFileSync(file, 'utf8')
    expect(source).not.toMatch(
      /\bsolo(?:Flow)(?!OS)\b(?!-purepixel)|\u7384\u5b66|\u6613\u5b66|\u98ce\u6c34|\u7075\u8fd0\u732b/i,
    )
    expect(source.match(/[\w.+-]+@[\w.-]+\.[a-z]+/gi) ?? []).toEqual(
      file.endsWith('notify.ts') ? ['alerts@soloflowos.com'] : [],
    )
  }
})
