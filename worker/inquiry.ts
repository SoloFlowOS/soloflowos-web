import { notify } from './notify'
import type { Env } from './index'
import { json } from './headers'
import { validate } from '../src/validation'

const maxBytes = 8192
const failure = (status: number, error: string) => json({ ok: false, error }, status)
const recorded = () => json({ ok: true, status: 'recorded' })

async function readBody(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const bytes = new Uint8Array(maxBytes)
  let length = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (length + value.byteLength > maxBytes) {
        void reader.cancel().catch(() => {})
        return 'overflow' as const
      }
      bytes.set(value, length)
      length += value.byteLength
    }
    const data: unknown = JSON.parse(
      new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length)),
    )
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

export async function inquiry(request: Request, env: Env, ctx?: Pick<ExecutionContext, 'waitUntil'>) {
  if (env.INQUIRY_ENABLED === 'false') return failure(403, 'inquiry_disabled')
  const h = request.headers,
    origin = h.get('Origin')
  const allowed = (env.ALLOWED_ORIGINS ?? 'https://soloflowos.com')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (origin !== null && !allowed.includes(origin)) return failure(403, 'forbidden_origin')
  if (h.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return failure(415, 'unsupported_media_type')
  if (Number(h.get('Content-Length')) > maxBytes) return failure(413, 'payload_too_large')
  const input = await readBody(request)
  if (input === 'overflow') return failure(413, 'payload_too_large')
  if (!input) return failure(400, 'invalid_request')
  const { value, fields, honeypot } = validate(input)
  if (fields.length) return json({ ok: false, error: 'invalid_request', fields }, 400)
  if (honeypot) return recorded()
  if (env.INQUIRY_LIMITER) {
    const ip = new TextEncoder().encode(h.get('CF-Connecting-IP') ?? '')
    const digest = await crypto.subtle.digest('SHA-256', ip)
    const key = Array.from(new Uint8Array(digest), (x) => x.toString(16).padStart(2, '0')).join('')
    try {
      if (!(await env.INQUIRY_LIMITER.limit({ key })).success)
        return json({ ok: false, error: 'rate_limited' }, 429, false, { 'Retry-After': '60' })
    } catch {
      return failure(503, 'rate_limit_unavailable')
    }
  }
  if (!env.INQUIRY_KV) return failure(503, 'storage_unavailable')
  const receivedAt = new Date().toISOString()
  const stamp = receivedAt.slice(0, 19).replace(/[-:]/g, '') + 'Z'
  const country = request.cf?.country ?? null
  const key = `inquiry:${stamp}:${crypto.randomUUID()}`
  try {
    await env.INQUIRY_KV.put(
      key,
      JSON.stringify({ ...value, receivedAt, country, source: 'soloflowos.com' }),
      { expirationTtl: 31536000 },
    )
  } catch {
    return failure(503, 'storage_unavailable')
  }
  if (ctx && env.LEAD_MAILER && env.NOTIFY_TO) {
    const body = [
      `Record Key: ${key}`,
      `Name: ${value.name}`,
      `Email: ${value.email}`,
      `Company: ${value.company}`,
      `Team Size: ${value.teamSize}`,
      `Topic/Use Case: ${value.topic}`,
      `Locale: ${value.locale}`,
      `Timestamp: ${receivedAt}`,
      `Message: ${value.message}`,
    ].join('\n')
    ctx.waitUntil(notify(env, `[SoloFlowOS] New FDE Inquiry (${value.locale})`, body))
  }
  console.info('inquiry', { topic: value.topic, locale: value.locale, storage: 'kv' })
  return recorded()
}
