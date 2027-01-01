import { ORIGIN } from '../site.config'
export const robots = `User-agent: *
User-agent: Googlebot
User-agent: Bingbot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: GPTBot
User-agent: PerplexityBot
User-agent: ClaudeBot
User-agent: Claude-Web
User-agent: Applebot
User-agent: Bytespider
Allow: /
Disallow: /api/

Sitemap: ${ORIGIN}/sitemap.xml
# LLMs guide: ${ORIGIN}/llms.txt
# Full text: ${ORIGIN}/llms-full.txt
`
