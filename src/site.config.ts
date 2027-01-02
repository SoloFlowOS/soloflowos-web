export const ORIGIN = 'https://soloflowos.com'
export const CONTACT_EMAIL = 'hello@soloflowos.com'
const languages = ['en', 'zh', 'ja', 'ko', 'de', 'es', 'fr']
export const products = [
  {
    name: 'PurePixel',
    urls: { en: 'https://purepixel.soloflowos.com/en/', zh: 'https://purepixel.soloflowos.com/' },
    repository: 'https://github.com/SoloFlowOS/purepixel-web',
    languages: [...languages, 'zh-Hant'],
    inspector: 'inspect/',
  },
  {
    name: 'DocSanitize',
    urls: { en: 'https://docsanitize.soloflowos.com/', zh: 'https://docsanitize.soloflowos.com/zh/' },
    repository: 'https://github.com/SoloFlowOS/docsanitize-web',
    languages,
    inspector: null,
  },
  {
    name: 'TrueRedact',
    urls: { en: 'https://redact.soloflowos.com/', zh: 'https://redact.soloflowos.com/zh/' },
    repository: 'https://github.com/SoloFlowOS/trueredact-web',
    languages,
    inspector: 'check/',
  },
  {
    name: 'MaskSheet',
    urls: { en: 'https://mask.soloflowos.com/', zh: 'https://mask.soloflowos.com/zh/' },
    repository: 'https://github.com/SoloFlowOS/masksheet-web',
    languages,
    inspector: null,
  },
] as const
export type ProductName = (typeof products)[number]['name']
export const COPYRIGHT = '© 2026–2027 SoloFlowOS'
export const BUILD_DATE = new Date().toISOString().slice(0, 10)
