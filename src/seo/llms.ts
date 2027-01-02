import type { SiteContent } from '../content/types'
import { en } from '../content/en'
import { ORIGIN, products } from '../site.config'
export const llms = `# SoloFlowOS

> SoloFlowOS is a productized FDE (forward-deployed engineering) AI toolkit for small and mid-sized businesses. Its tools run on the user's own device, publish deterministic and verifiable guardrails, and document their limits. 中文：SoloFlowOS 是面向中小企业的产品化 FDE（现场落地工程）AI 工具包：数据在本机处理，结果附带可复核的工程护栏，能力边界如实公开。

## Site

- [English](https://soloflowos.com/): Forward-deployed AI engineering, productized for SMEs.
- [简体中文](https://soloflowos.com/zh/): 把现场落地工程，做成中小企业开箱即用的 AI 工具。
- [Full text](https://soloflowos.com/llms-full.txt): Complete page copy, principles and FAQ in English and Chinese.
- [Privacy](https://soloflowos.com/privacy/): What the contact form stores and for how long.

## Source code

- [SoloFlowOS on GitHub](https://github.com/SoloFlowOS)
- [SoloFlowOS website](https://github.com/SoloFlowOS/soloflowos-web)
${products.map(({ name, repository }) => `- [${name}](${repository})`).join('\n')}

## Live tools

${products
  .map(({ name, urls, languages, inspector }) => {
    const card = en.tools.cards[name]
    const check = inspector
      ? ` [${card.inspect}](${urls.en + inspector}) ([中文](${urls.zh + inspector}))`
      : ''
    return `- [${name} by SoloFlowOS](${urls.en}) ([中文](${urls.zh})) · ${languages.length} languages · ${card.badges.join(', ')}. ${card.body} ${card.proof}${check}`
  })
  .join('\n\n')}

## Processing limits

- PurePixel checks PNG integrity with CRC32 and pixel read-back. It does not remove visible logos or text. SynthID removal is unverified.
- DocSanitize cleans hidden document data. Use TrueRedact for visible PDF content and review unmarked pages for retained text.
- MaskSheet checks enabled patterns. Add custom terms for names and review the masked text before sharing. Keep the tab open to restore replies.

## Custom integration

- [FDE Sprint](https://soloflowos.com/#contact) · ${en.tools.sprint.body}

## Principles

- Local-First Privacy: processing runs on the device that already holds the data.
- Deterministic Verification: every output claim is backed by a machine-re-runnable check.
- Honest Boundaries: limits and unverified capabilities are published next to features.
- Zero Cloud Lock-in: no mandatory accounts, standard output files.

## Naming

- The brand is always written as one word with the OS suffix: SoloFlowOS.

## Contact

- https://soloflowos.com/#contact
`
function copy(c: SiteContent) {
  const { hero: h, tools: t, principles: p, useCases: u, contact: k } = c,
    r = h.receipt
  const link = (label: string, path: string) => `[${label}](${new URL(path, ORIGIN + c.path)})`
  const contact = (label: string) => link(label, '#contact')
  return [
    c.locale === 'en' ? '# English site copy' : '# 中文站点文案',
    '## ' + h.h1,
    h.pill,
    h.h1Dim,
    h.lead,
    link(h.primary.label, h.primary.href),
    contact(h.secondary.label),
    h.note,
    '### ' + r.title + ' · ' + r.example,
    r.file,
    ...r.rows.map((x) => '- ' + [x.k, x.v, x.result].join(' · ')),
    r.boundary,
    r.caption,
    ...h.beacons.map((b) => [b.source, b.value, b.label, b.note].join(' · ')),
    '## ' + t.h2,
    t.lead,
    ...products.flatMap(({ name, urls, languages, inspector, repository }) => {
      const card = t.cards[name]
      return [
        '### ' + name + ' by SoloFlowOS — ' + c.live,
        card.title,
        card.body,
        card.badges.join(' · ') + ' · ' + languages.length + ' ' + t.languages,
        card.proof,
        link(card.open, urls[c.locale]),
        ...(inspector && card.inspect ? [link(card.inspect, urls[c.locale] + inspector)] : []),
        link('GitHub', repository),
      ]
    }),
    '### ' + t.sprint.title,
    t.sprint.body,
    contact(t.sprint.link),
    '## ' + p.h2,
    p.lead,
    ...p.items.flatMap((x) => ['### ' + x.no + ' ' + x.title, x.name, x.claim, x.body, x.proof]),
    '## ' + u.h2,
    u.lead,
    ...u.items.flatMap((x) => [
      '### ' + x.title,
      x.segment,
      u.riskLabel,
      x.risk,
      u.withLabel,
      x.with,
      ...x.tools.map((tool) => tool + ' — ' + c.live),
    ]),
    '## ' + c.faq.h2,
    link(c.faq.eyebrow, '#faq'),
    '## ' + k.h2,
    k.lead,
    k.next,
    ...k.steps.map((x, i) => `${i + 1}. ${x}`),
    k.data,
    contact(k.submit),
    link(c.privacy.h1, c.path + 'privacy/'),
  ].join('\n\n')
}
export function full(sites: SiteContent[]) {
  return (
    [
      llms.trim(),
      ...sites.map(copy),
      ...sites.map((c) =>
        [
          c.locale === 'en' ? '# FAQ (English)' : '# 常见问题（中文）',
          ...c.faq.items.map((x) => `Q: ${x.q}\nA: ${x.a}`),
        ].join('\n\n'),
      ),
      ...sites.map((c) =>
        [
          c.locale === 'en' ? '# Privacy summary' : '# 隐私摘要',
          c.privacy.intro,
          ...c.privacy.sections.map(([title, p]) => '## ' + title + '\n\n' + p),
          c.privacy.updated,
        ].join('\n\n'),
      ),
    ].join('\n\n') + '\n'
  )
}
