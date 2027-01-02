import { join, delimiter } from 'node:path'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { Resvg } from '@resvg/resvg-js'

const cards = [
  {
    heading: 'Productized FDE AI<br>Toolkit for SMEs',
    sub: 'Local-first tools with guardrails you can verify.',
    chips: ['0 bytes uploaded', 'PSNR ≥ 42.5 dB', 'IHDR · IDAT · IEND'],
    rows: ['Processed on-device', 'PNG allow-list', 'CRC32 + read-back', 'PSNR ≥ 42.5 dB', 'SSIM ≥ 0.995'],
    status: 'Live',
  },
  {
    heading: '面向中小企业的产品化<br>FDE AI 工具包',
    sub: '本机处理，护栏可核验，边界如实写明。',
    chips: ['0 字节上传', 'PSNR ≥ 42.5 dB', 'IHDR · IDAT · IEND'],
    rows: ['本机处理', 'PNG 白名单', 'CRC32 + 回读', 'PSNR ≥ 42.5 dB', 'SSIM ≥ 0.995'],
    status: '已上线',
  },
]
const mark = readFileSync('public/favicon.svg', 'utf8')
function png(width: number) {
  return new Resvg(mark, { fitTo: { mode: 'width', value: width } }).render().asPng()
}
writeFileSync('public/brand/soloflowos-mark-512.png', png(512))
writeFileSync('public/apple-touch-icon.png', png(180))
const icon = png(32)
const header = Buffer.from([0, 0, 1, 0, 1, 0, 32, 32, 0, 0, 1, 0, 32, 0, 0, 0, 0, 0, 22, 0, 0, 0])
header.writeUInt32LE(icon.length, 14)
writeFileSync('public/favicon.ico', Buffer.concat([header, icon]))

const executablePath = [
  process.env.CHROME_PATH,
  process.env.ProgramFiles && join(process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe'),
  process.env['ProgramFiles(x86)'] && join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe'),
  ...(process.env.PATH ?? '').split(delimiter).filter(Boolean).map((dir) => join(dir, 'chromium')),
].find((p) => p && existsSync(p))
const browser = await chromium.launch({ executablePath })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  for (const [i, c] of cards.entries()) {
    const lang = i ? 'zh' : 'en'
    await page.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8">
 <style>
 *{box-sizing:border-box;margin:0}
 body{font-family:'Segoe UI','Microsoft YaHei',sans-serif;color:#111827;background:#f5f5f7}
 html:lang(zh) body{font-family:'Microsoft YaHei','Segoe UI',sans-serif}
 b{font-weight:600}
 header,h1,p,article,footer,aside{position:absolute;left:72px}
 header,div,aside,span,section{display:flex;align-items:center}
 header{top:72px;gap:16px;font-size:34px;font-weight:600}
 header svg{width:56px;height:56px}
 h1{top:196px;width:640px;font-size:60px;line-height:68px;letter-spacing:${i ? '0' : '-.03em'}}
 p{top:356px;font-size:26px;line-height:36px;color:#4b5563;width:620px}
 footer,aside{font:500 20px Consolas,'Microsoft YaHei',monospace}
 footer{top:538px;color:#6b7280}
 aside{top:470px;gap:12px;white-space:nowrap}
 aside span,article{background:white;border:1px solid rgba(15,23,42,.08)}
 aside span{border-radius:99px;padding:0 11px;height:48px;gap:8px}
 span:before{content:'';background:#059669;border-radius:50%;width:8px;height:8px}
 article{left:760px;top:120px;width:368px;height:390px;border-radius:24px;padding:24px;box-shadow:0 1px 2px #0f172a0d,0 18px 44px #0f172a12}
 div,section{justify-content:space-between;font-size:20px}
 div{margin-bottom:20px;font-weight:600;height:30px}
 small{font-size:13px;font-weight:500;color:#6b7280}
 div span{font-size:14px;gap:6px;color:#047857;background:#05966917;border-radius:99px;padding:5px 10px}
 section{margin-top:8px;height:52px;padding:0 14px;background:#fafafb;border:1px solid #0f172a0d;border-radius:12px}
 section svg{width:22px;height:22px}
 </style><body>
 <header>${mark}SoloFlowOS</header><h1>${c.heading}</h1><p>${c.sub}</p>
 <aside>${c.chips.map((x) => `<span>${x}</span>`).join('')}</aside><footer>soloflowos.com</footer>
 <article><div><b>PurePixel <small>by SoloFlowOS</small></b><span>${c.status}</span></div>
 ${c.rows.map((row) => `<section>${row}<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6" stroke="#059669" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></section>`).join('')}</article>`)
    const fits = await page.evaluate(async () => {
      await document.fonts.ready
      return (
        document.querySelector('h1')!.offsetHeight <= 136 &&
        document.querySelector('aside')!.getBoundingClientRect().right < 750
      )
    })
    if (!fits) throw Error('OG text overflow: ' + lang)
    const data = await page.screenshot({ path: `public/og-${lang}.png` })
    writeFileSync(`public/og/soloflowos-${lang}.png`, data)
    console.log(lang, data.readUInt32BE(16), data.readUInt32BE(20), data.length)
  }
} finally {
  await browser.close()
}
