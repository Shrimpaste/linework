import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const packages = [
  'react',
  'react-dom',
  'scheduler',
  'fflate',
  'highlight.js',
  '@fontsource/ibm-plex-mono',
  '@fontsource-variable/source-serif-4',
  '@fontsource-variable/dm-sans',
  '@fontsource-variable/jetbrains-mono',
]
const notices = (
  await Promise.all(
    packages.map(
      async (name) =>
        name + '\n\n' + (await readFile('node_modules/' + name + '/LICENSE', 'utf8'))
    )
  )
).join('\n\n')
const escapeHTML = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const encoded = (mime, bytes) =>
  'data:' + mime + ';base64,' + Buffer.from(bytes).toString('base64')

// Keep the web build split by route. Build in memory a second time for a
// single downloadable HTML document with no file:// module or fetch requests.
const { output } = await build({
  logLevel: 'error',
  build: {
    write: false,
    copyPublicDir: false,
    modulePreload: false,
    cssCodeSplit: false,
    assetsInlineLimit: () => true,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const find = (name) => output.find((o) => o.fileName === name)?.source
const scripts = output.filter((o) => o.type === 'chunk')
const styles = output.filter((o) => o.fileName.endsWith('.css'))
assert.equal(scripts.length, 1)
assert.equal(styles.length, 1)
const archives = []
for (const name of ['linework', 'linework-loaders']) {
  const file = name + '.zip'
  const zip = await readFile('dist/' + file)
  assert.ok(zip.equals(Buffer.from(find(file))))
  archives.push(
    '<meta name="' + name + '-archive" content="' + encoded('application/zip', zip) + '">'
  )
}
const icon = encoded('image/svg+xml', await readFile('public/mark.svg'))
const html = find('index.html')
  .replace(/\.\/mark\.svg(?:\?v=\d+)?/, icon)
  .replace(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + styles[0].source + '</style>')
  .replace('</head>', () => archives.join('') + '</head>')
  .replace(
    '</body>',
    () =>
      '<template id="notices"><pre>' +
      escapeHTML(notices) +
      '</pre></template>' +
      '<script type="module">' +
      scripts[0].code.replace(/<\/script/gi, '<\\/script') +
      '</script></body>'
  )
assert.ok(html.includes('@font-face') && !html.includes('src="./assets/'))
await writeFile('dist/notices.txt', notices)
await writeFile('dist/Linework.html', html)
console.log(
  'Portable · dist/Linework.html · ' + Math.round(Buffer.byteLength(html) / 1024) + ' KiB'
)
