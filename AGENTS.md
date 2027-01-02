# SoloFlowOS 母品牌网站

面向中小企业的产品化 FDE AI 工具包。英文首页 /，简体中文 /zh/，隐私页各追加 privacy/。每种语言有独立的真实 404。禁止语言自动跳转、第三方脚本、分析、云字体和水合。

- SoloFlowOS 必须连写并保留 OS。只展示本品牌的工程工具，不出现个人署名、其他业务、虚构背书或未核实能力。不要放宽 scripts/verify.ts 的禁词表或简称检测。
- src/content 是双语文案源，页面、FAQ、JSON-LD 和机器可读全文同步生成。PurePixel 和 DocSanitize 已列为上线产品。未发布产品不列为应用实体。不得声称能清除 SynthID 或保证合规。
- 构建期 TypeScript 预渲染，Worker 负责规范路径、缓存、安全头、健康检查与咨询。保留 HSTS 仅当前域。敏感表单内容不得写日志，KV 保留 365 天，写入失败必须返回 503。
- npm ci 安装，复制 .dev.vars.example 为 .dev.vars 后 npm run dev 本机调试。npm run og 用本机 Chrome 和微软雅黑生成品牌资产，可用 CHROME_PATH 指定 Chromium。提交 public 下生成的图标与分享图。
- npm run check 顺序执行 typecheck、build、test。修改绑定后运行 npx wrangler types --include-runtime false --strict-vars false。验证只使用本地 KV 或测试替身。
- 已上线生产域：`https://soloflowos.com/`（母站）、`https://purepixel.soloflowos.com/`、`https://docsanitize.soloflowos.com/`；AutoWorker 后台已解耦至 `https://app.soloflowos.com/`（`noindex`）。官方公开技术发布渠道：`https://github.com/SoloFlowOS`、`https://dev.to/soloflowos`、`https://soloflowos.hashnode.dev`、`https://alternativeto.net/user/soloflowos/`（严禁在公开仓库写入个人邮箱、本机路径或账号凭证）。未经明确授权不得部署、修改 DNS 或推送。
