export const sizes = ['1-10', '11-50', '51-200', '201+']
const topics = [
  'fde-sprint',
  'purepixel-teams',
  'docsanitize-teams',
  'trueredact-teams',
  'masksheet-teams',
  'other',
] as const
export type Topic = (typeof topics)[number]
const controls = /[\u0000-\u001f\u007f]/
const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/

export function validate(input: Record<string, unknown>) {
  const str = (key: string) => (typeof input[key] === 'string' ? input[key].trim() : '')
  const optional = (key: string) => input[key] === undefined || typeof input[key] === 'string'
  const name = str('name'),
    email = str('email'),
    company = str('company'),
    teamSize = str('teamSize'),
    topic = str('topic'),
    message = str('message'),
    locale = str('locale')
  const fields: string[] = []
  if (!name || name.length > 80 || controls.test(name)) fields.push('name')
  if (email.length > 254 || controls.test(email) || !emailPattern.test(email)) fields.push('email')
  if (!optional('company') || company.length > 120 || controls.test(company)) fields.push('company')
  if (!optional('teamSize') || (teamSize && !sizes.includes(teamSize))) fields.push('teamSize')
  if (!topics.some((key) => key === topic)) fields.push('topic')
  if (
    !optional('message') ||
    message.length > 2000 ||
    controls.test(message.replaceAll('\n', '')) ||
    (['fde-sprint', 'other'].includes(topic) && message.length < 10)
  )
    fields.push('message')
  if (locale !== 'en' && locale !== 'zh') fields.push('locale')
  if (input.consent !== true) fields.push('consent')
  return {
    fields,
    honeypot: Boolean(str('website')),
    value: { name, email: email.toLowerCase(), company, teamSize, topic, message, locale },
  }
}
