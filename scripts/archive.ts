import { readFileSync, readdirSync } from 'node:fs'
import { strToU8, zipSync } from 'fflate'
import type { Plugin } from 'vite'
import { example, exampleFiles } from '../src/examples'
import { variants } from '../src/kit/variants'
import { loaderSvg } from '../src/loaderSvg'

function loaderBundle() {
  const files = Object.fromEntries(
    variants.Loader.map((name) => [
      'linework-loaders/' + name + '.svg',
      strToU8(loaderSvg(name)),
    ])
  )
  return zipSync(files, { level: 6, mtime: new Date(2025, 0, 1) })
}

function bundle() {
  const files: Record<string, Uint8Array> = {}
  const add = (path: string, text: string) => (files['linework/' + path] = strToU8(text))
  for (const name of readdirSync('src/kit')) {
    if (/\.(tsx?|css)$/.test(name))
      add('src/kit/' + name, readFileSync('src/kit/' + name, 'utf8'))
  }
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  const { react, 'react-dom': dom } = pkg.dependencies
  const { '@types/react': t1, '@types/react-dom': t2, vite, typescript } = pkg.devDependencies
  add(
    'package.json',
    JSON.stringify(
      {
        name: 'linework-starter',
        version: pkg.version,
        private: true,
        type: 'module',
        scripts: { dev: 'vite', build: 'tsc --noEmit && vite build' },
        dependencies: { react, 'react-dom': dom },
        devDependencies: { '@types/react': t1, '@types/react-dom': t2, vite, typescript },
      },
      null,
      2
    )
  )
  const config = JSON.parse(readFileSync('tsconfig.json', 'utf8'))
  for (const { id, path, index } of exampleFiles) {
    add(path, example(id, index ? '../../kit' : '../kit', index) + '\n')
  }
  config.compilerOptions.types = ['vite/client']
  config.include = ['src']
  add('tsconfig.json', JSON.stringify(config, null, 2))
  add(
    'index.html',
    '<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Linework</title></head><body style="margin:0"><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>'
  )
  add(
    'src/main.tsx',
    `import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { LineworkProvider, SkySwitch, SendButton, SpringSlider } from './kit'

function App() {
  const [day, setDay] = useState(true)
  const [value, setValue] = useState(63)
  return <LineworkProvider fps={8}>
    <main style={{display:'flex', alignItems:'center', justifyContent:'center', gap:56,
      flexWrap:'wrap', minHeight:'100svh', background:'#faf9f5', fontFamily:'system-ui'}}>
      <SendButton />
      <SkySwitch label="Daylight" checked={day} onChange={setDay} />
      <SpringSlider label="Amount" value={value} onChange={setValue} />
    </main>
  </LineworkProvider>
}

createRoot(document.getElementById('root')!).render(<App />)
`
  )
  add('README.md', readFileSync('src/kit/README.md', 'utf8'))
  // A content-identical archive should keep its hash across requests.
  return zipSync(files, { level: 6, mtime: new Date(2025, 0, 1) })
}

export function downloadKit(): Plugin {
  const archives = { 'linework.zip': bundle, 'linework-loaders.zip': loaderBundle }
  return {
    name: 'linework-archive',
    configureServer(server) {
      for (const [file, create] of Object.entries(archives)) {
        server.middlewares.use('/' + file, (_req, res) => {
          res.setHeader('Content-Type', 'application/zip')
          res.setHeader('Content-Disposition', 'attachment; filename="' + file + '"')
          res.end(create())
        })
      }
    },
    generateBundle() {
      for (const [fileName, create] of Object.entries(archives))
        this.emitFile({ type: 'asset', fileName, source: create() })
    },
  }
}
