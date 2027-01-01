import { validate } from '../validation'
import type { SiteContent } from '../content/types'

const menu = document.querySelector<HTMLDetailsElement>('.nav-menu')
if (menu) {
  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && (!menu.contains(event.target) || event.target.closest('a')))
      menu.open = false
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false
      menu.querySelector('summary')?.focus()
    }
  })
}
function enhance(form: HTMLFormElement) {
  const feedback: SiteContent['contact']['feedback'] = JSON.parse(form.dataset.feedback!)
  const topic = form.querySelector<HTMLSelectElement>('#inquiry-topic')!
  const button = form.querySelector('button')!
  const status = form.querySelector<HTMLElement>('[role=status]')!
  const control = (key: string) => document.getElementById('inquiry-' + key)
  function clear(key: string) {
    const el = control(key)
    el?.removeAttribute('aria-invalid')
    el?.removeAttribute('aria-describedby')
    const error = document.getElementById('err-' + key)
    if (error) error.textContent = ''
  }
  function announce(text: string, ok = false) {
    status.className = ok ? 'verify' : 'failure'
    status.querySelector('span')!.textContent = text
  }
  function invalid(fields: string[], data: Record<string, unknown>) {
    announce(feedback.invalid)
    for (const key of fields) {
      const el = control(key),
        error = document.getElementById('err-' + key)
      if (!el || !error) continue
      el.setAttribute('aria-invalid', 'true')
      el.setAttribute('aria-describedby', error.id)
      error.textContent =
        key === 'consent'
          ? feedback.consent
          : key === 'message' && String(data.message).trim().length < 10
            ? feedback.short
            : !String(data[key]).trim()
              ? feedback.required
              : key === 'email'
                ? feedback.email
                : feedback.invalid
    }
    control(fields[0])?.focus()
  }
  for (const a of document.querySelectorAll<HTMLElement>('[data-topic]')) {
    a.addEventListener('click', () => {
      topic.value = a.dataset.topic!
      clear('topic')
    })
  }
  form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLElement) clear(event.target.getAttribute('name') ?? '')
  })
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (button.disabled) return
    const entries = new FormData(form)
    const data = { ...Object.fromEntries(entries), consent: entries.has('consent') }
    const { fields, value } = validate(data)
    if (fields.length) return invalid(fields, data)
    button.disabled = true
    status.className = ''
    status.querySelector('span')!.textContent = ''
    try {
      const res = await fetch('/api/v1/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = (await res.json()) as { ok: boolean; status?: string; fields?: string[] }
      if (res.status === 200 && result.ok && result.status === 'recorded') {
        form.reset()
        announce(
          feedback.success.replace('{email}', () => value.email),
          true,
        )
        status.focus()
      } else if (res.status === 400) invalid(result.fields ?? [], data)
      else announce(res.status === 429 ? feedback.limited : feedback.failed)
    } catch {
      announce(feedback.failed)
    } finally {
      button.disabled = false
    }
  })
  form.querySelector('fieldset')!.disabled = false
}
const form = document.querySelector('form')
if (form) enhance(form)
