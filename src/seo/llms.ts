import type { SiteContent } from '../content/types'
import { ORIGIN } from '../site.config'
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
- [PurePixel](https://github.com/SoloFlowOS/purepixel-web)

- [DocSanitize](https://github.com/SoloFlowOS/docsanitize-web)

## Live tools

- [PurePixel by SoloFlowOS](https://purepixel.soloflowos.com/en/) ([中文](https://purepixel.soloflowos.com/)): Sanitizes AI images before commercial delivery. Strips prompts, ComfyUI workflows, EXIF/GPS, XMP, ICC and C2PA data, rebuilds a clean PNG and attempts to weaken classic invisible watermarks (LSB, DWT-DCT). Runs 100% in a browser Web Worker; images are never uploaded. Product guide: https://purepixel.soloflowos.com/llms.txt

- [DocSanitize by SoloFlowOS](https://docsanitize.soloflowos.com/) ([中文](https://docsanitize.soloflowos.com/zh/)): DOCX + PDF · 0 bytes uploaded · Read-back verified. Clear document properties, XMP and comments or keep reviews with anonymized names. Visible content is not redacted. [Guide](https://docsanitize.soloflowos.com/llms.txt)

## Verifiable facts about PurePixel

- PNG output allows only the IHDR, IDAT and IEND chunks, verified with CRC32 and pixel read-back.
- Universal mode quality guardrail: RGB PSNR ≥ 42.5 dB, luminance SSIM ≥ 0.995, per-channel change ≤ 5/255. Below threshold it reduces strength or keeps the original pixels.
- Google SynthID removal is unverified: no detector is integrated. PurePixel does not claim to remove SynthID.
- It does not remove visible logos or text.
- Free tier: up to 5 images per batch with local ZIP export.

## In development (not released, no release date)

- FlowGuard: guardrails and audit logs for multi-agent and automation workflows in SMEs.
- FDE Sprint: fixed-scope FDE engagement for one workflow; collecting interest via the contact form.

## Principles

- Local-First Privacy: processing runs on the device that already holds the data.
- Deterministic Verification: every output claim is backed by a machine-re-runnable check.
- Honest Boundaries: limits and unverified capabilities are published next to features.
- Zero Cloud Lock-in: no mandatory accounts, standard output files.

## Naming

- The brand is always written as one word with the OS suffix: SoloFlowOS. The first product is named "PurePixel by SoloFlowOS".

## Contact

- https://soloflowos.com/#contact
`
function copy(c: SiteContent) {
  const { hero: h, tools: t, principles: p, useCases: u, contact: k } = c,
    r = h.receipt,
    f = t.flagship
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
    '### PurePixel by SoloFlowOS — ' + c.statusLabel.live,
    f.title,
    f.body,
    f.badges.join(' · '),
    link(f.open, h.primary.href),
    link(f.limits, h.primary.href + '#limits'),
    f.panel,
    ...f.guards.map((pair) => '- ' + pair.join(' · ')),
    f.boundary,
    ...t.cards.flatMap((x) => [
      '### ' + x.name + ' — ' + c.statusLabel[x.status],
      x.title,
      x.body,
      x.sub,
      ...x.list.map((s) => '- ' + s),
      x.href ? link(x.link, x.href) : contact(x.link),
    ]),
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
      ...x.tools.map((tool) => tool.name + ' — ' + c.statusLabel[tool.status]),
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
