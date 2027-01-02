# SoloFlowOS

**Productized FDE AI Toolkit for SMEs**

[English](https://soloflowos.com/) · [简体中文](https://soloflowos.com/zh/) · [GitHub organization](https://github.com/SoloFlowOS)

SoloFlowOS turns forward-deployed engineering (FDE) work into tools that small and mid-sized teams can run themselves. This repository contains the bilingual product site, privacy pages and inquiry endpoint.

## Four live browser tools

All four tools process files or text on the device and check the exported result.

| Tool | What it checks | Links |
| --- | --- | --- |
| [PurePixel by SoloFlowOS](https://purepixel.soloflowos.com/en/) | A Web Worker strips prompts, ComfyUI workflows, EXIF and C2PA metadata. PNG output allows only IHDR, IDAT and IEND. Universal mode checks PSNR ≥ 42.5 dB and SSIM ≥ 0.995. | [Read-only inspector](https://purepixel.soloflowos.com/en/inspect/) · [Source](https://github.com/SoloFlowOS/purepixel-web) |
| [DocSanitize by SoloFlowOS](https://docsanitize.soloflowos.com/) | Reopens DOCX, PDF, XLSX and PPTX exports to verify cleanup of metadata, comments, supported revisions, hidden sheets and speaker notes as applicable. The 90-file synthetic corpus was tested with desktop Word, Excel, PowerPoint and libqpdf. | [Source](https://github.com/SoloFlowOS/docsanitize-web) |
| [TrueRedact by SoloFlowOS](https://redact.soloflowos.com/) | Burns irreversible redactions into rasterized pages, strips metadata and XMP and writes a classic xref and one `%%EOF`. Export requires seven read-back checks to pass. PyMuPDF, pdfplumber and pypdf recovered zero characters on tested redacted pages. Untouched pages may retain text. | [Fake-redaction check](https://redact.soloflowos.com/check/) · [Source](https://github.com/SoloFlowOS/trueredact-web) |
| [MaskSheet by SoloFlowOS](https://mask.soloflowos.com/) | Masks personal data and cloud or AI API secrets in plain text, CSV/TSV, JSON string values, logs and `.env` files. Includes Luhn, IBAN mod-97 and GB 11643-1999 validation. All six checks must pass. Restore AI replies in the same tab. | [Source](https://github.com/SoloFlowOS/masksheet-web) |

PurePixel supports eight languages (zh, en, ja, zh-Hant, ko, de, es, fr). The other three support seven (en, zh, ja, ko, de, es, fr). [FDE Sprint](https://soloflowos.com/#contact) is available by inquiry for custom integration of one workflow.

The product catalog in `src/site.config.ts` supplies localized URLs, source repositories and language lists. English and Chinese copy in `src/content/` feeds the cards, structured data and machine-readable summaries.

## Local development

Use Node.js 22.12+ and npm. Run `npm ci`, then copy `.dev.vars.example` to `.dev.vars` if the local file does not already exist. Keep local settings private.

```sh
npm run dev
```

TypeScript templates render both languages at build time. esbuild bundles browser assets. The Cloudflare Worker serves static files, handles redirects and stores inquiries in Workers KV. Local development uses Wrangler's local bindings.

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check Worker, build and browser code |
| `npm run build` | Generate `dist/` and verify links, structured data, brand rules and asset sizes |
| `npm test` | Run Vitest against the built site and simulated Worker bindings |
| `npm run check` | Run all three in order |

## 中文简述

SoloFlowOS 面向中小企业，把现场交付中的工程经验做成可直接使用的 AI 工具。本仓库包含中英文官网、隐私页与咨询接口。

- [PurePixel](https://purepixel.soloflowos.com/) 清理图片元数据，也可[只读检查图片](https://purepixel.soloflowos.com/inspect/)。
- [DocSanitize](https://docsanitize.soloflowos.com/zh/) 清理并回读核验 DOCX、PDF、XLSX 和 PPTX。
- [TrueRedact](https://redact.soloflowos.com/zh/) 永久遮盖 PDF 选区，也可[检测虚假遮盖](https://redact.soloflowos.com/zh/check/)。
- [MaskSheet](https://mask.soloflowos.com/zh/) 在使用 AI 前可逆脱敏，在同一标签页一键还原回复。

如需定制接入，请通过 [FDE Sprint 咨询](https://soloflowos.com/zh/#contact) 描述工作流。
