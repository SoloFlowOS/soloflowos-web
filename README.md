# SoloFlowOS

**Productized FDE AI Toolkit for SMEs**

[English](https://soloflowos.com/) · [简体中文](https://soloflowos.com/zh/) · [GitHub organization](https://github.com/SoloFlowOS)

SoloFlowOS turns forward-deployed engineering (FDE) work into tools that small and mid-sized teams can run themselves. This repository contains the bilingual product site, privacy pages and inquiry endpoint.

## Flagship tool

[PurePixel by SoloFlowOS](https://purepixel.soloflowos.com/en/) helps teams inspect image metadata before handing files to a client. It rebuilds a PNG in a browser Web Worker and checks the exported pixels without uploading the image. See the [PurePixel repository](https://github.com/SoloFlowOS/purepixel-web) for processing modes and limits.

[DocSanitize by SoloFlowOS](https://docsanitize.soloflowos.com/) cleans DOCX and PDF files in a local Web Worker. It verifies the exported copy by reading it back before enabling download. [Source](https://github.com/SoloFlowOS/docsanitize-web).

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

SoloFlowOS 面向中小企业，把现场交付中的工程经验做成可直接使用的 AI 工具。本仓库包含中英文官网、隐私页与咨询接口。旗舰工具 [PurePixel](https://purepixel.soloflowos.com/) 在浏览器本机检查图片元数据、重建 PNG 并核验输出。[DocSanitize](https://docsanitize.soloflowos.com/zh/) 在本机清理 DOCX 和 PDF，回读核验通过后才提供下载。
