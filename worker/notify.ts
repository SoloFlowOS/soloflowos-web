import type { Env } from './index'

function base64(value: string) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(value)))
}

function subjectHeader(subject: string) {
  // Fold encoded words without splitting UTF-8 code points.
  const words: string[] = []
  let chunk = ''
  for (const char of subject) {
    if (base64(chunk + char).length > 60) {
      words.push(chunk)
      chunk = ''
    }
    chunk += char
  }
  return [...words, chunk].map((word) => `=?UTF-8?B?${base64(word)}?=`).join('\r\n ')
}

export async function notify(env: Env, subject: string, body: string) {
  try {
    const from = env.NOTIFY_FROM || 'alerts@soloflowos.com'
    const to = env.NOTIFY_TO
    if (!to || !env.LEAD_MAILER) return
    if (![from, to].every((address) => /^[^\s@<>,]+@[^\s@<>,]+$/.test(address))) throw new Error()
    const { EmailMessage } = await import('cloudflare:email')
    const raw = [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: ${subjectHeader(subject)}`,
      `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
      `Message-ID: <${crypto.randomUUID()}@${from.split('@')[1]}>`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=utf-8',
      'Content-Transfer-Encoding: base64',
      '',
      base64(body.replace(/\r?\n/g, '\r\n'))
        .match(/.{1,76}/g)
        ?.join('\r\n'),
      '',
    ].join('\r\n')
    await env.LEAD_MAILER.send(new EmailMessage(from, to, raw))
  } catch {
    console.error('lead_mail_failed')
  }
}
