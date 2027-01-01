import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { build, transform } from 'esbuild'
import { en } from '../src/content/en'
import { zh } from '../src/content/zh'
import { layout } from '../src/render/layout'
import { home } from '../src/render/home'
import { privacy } from '../src/render/privacy'
import { notFound } from '../src/render/notFound'
import { llms, full } from '../src/seo/llms'
import { robots } from '../src/seo/robots'
import { sitemap } from '../src/seo/sitemap'
import { verify } from './verify'

function write(path: string, data: string | Uint8Array) {
  const file = 'dist' + path
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, data)
  return path
}
function asset(ext: string, data: string | Uint8Array) {
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 8)
  return write(`/assets/site.${hash}.${ext}`, data)
}
rmSync('dist', { recursive: true, force: true })
cpSync('public', 'dist', { recursive: true })
const source = ['tokens', 'base', 'components']
  .map((n) => readFileSync('src/styles/' + n + '.css', 'utf8'))
  .join('\n')
const css = asset('css', (await transform(source, { loader: 'css', minify: true, charset: 'utf8' })).code)
const js = asset(
  'js',
  (
    await build({
      entryPoints: ['src/client/site.ts'],
      bundle: true,
      format: 'esm',
      minify: true,
      target: 'es2020',
      write: false,
    })
  ).outputFiles[0].contents,
)
const sites = [en, zh]
for (const c of sites) {
  write(c.path + 'index.html', layout(c, 'home', home(c), { css, js }))
  write(c.path + 'privacy/index.html', layout(c, 'privacy', privacy(c), { css, js }))
  write(c.path + '404.html', layout(c, '404', notFound(c), { css, js }))
}
write('/robots.txt', robots)
write('/sitemap.xml', sitemap())
write('/llms.txt', llms)
write('/llms-full.txt', full(sites))
verify()
console.log('Verified 6 pages, FAQ parity, metadata, CSP, links, asset budgets and brand firewall.', css, js)
