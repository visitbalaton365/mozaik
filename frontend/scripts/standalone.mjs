/** A single local demo for review. Keep it outside the PWA deployment directory. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { extname } from 'node:path'

const dist = new URL('../dist/', import.meta.url)
const read = (path) => readFileSync(new URL(path, dist), 'utf8')
const types = {
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
}
function embed(text) {
  return text.replace(/\/(fonts|images|icons)\/[\w.-]+\.(?:woff2|webp|svg|png)/g, (url) => {
    const bytes = readFileSync(new URL(url.slice(1), dist))
    return 'data:' + types[extname(url)] + ';base64,' + bytes.toString('base64')
  })
}
const original = read('index.html')
const entry = original.match(/src="\/(assets\/[^"]+\.js)"/)?.[1]
const cssFile = original.match(/href="\/(assets\/[^"]+\.css)"/)?.[1]
if (!entry || !cssFile) throw Error('Missing Vite entry')
const script = embed(read(entry)).replace(/<\/script/gi, '<\\/script')
const css = embed(read(cssFile))
const licenses = ['../../LICENSE', '../SHADCN-LICENSE', 'fonts/OFL.txt', 'THIRD-PARTY-NOTICES.md']
  .map(read)
  .join('\n\n')
  .replace(/<\/script/gi, '<\\/script')
const html = embed(original.replace(/<link[^>]*>|<script[^>]*><\/script>/g, ''))
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    '</body>',
    () =>
      '<script type="text/plain" id="licenses">' +
      licenses +
      '</script><script type="module">' +
      script +
      '</script></body>',
  )
const output = new URL('../../dist/', import.meta.url)
mkdirSync(output, { recursive: true })
writeFileSync(new URL('Mozaik_demo.html', output), html)
console.log('dist/Mozaik_demo.html')
