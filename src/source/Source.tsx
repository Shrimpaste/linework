import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { FileTree, FloatingWindow } from '../kit'
import { Icon } from '../kit/icons'
import { MotionControls } from '../motion'
import { Plate, catalog } from '../catalog'
import { exampleFiles } from '../examples'
import { useVariations } from '../Variations'
import { Copy } from '../Copy'
import { examplePath, readKit, sizeOf } from './bundle'
import type { Bundle } from './bundle'
import { Console } from './Console'
import './source.css'
const Document = lazy(() => import('./Document'))

function Preview({
  index,
  change,
  open,
  close,
}: {
  index: number
  change: (n: number) => void
  open: (path: string) => void
  close: () => void
}) {
  const item = catalog[index]
  const { selection } = useVariations()
  const file = examplePath(item.id, selection[item.id] ?? 0)
  const show = (offset: number) => change((index + offset + catalog.length) % catalog.length)
  return (
    <div className="source-window">
      <FloatingWindow
        title={file.split('/').at(-1)!}
        width={318}
        onClose={close}
        initialAlign="right"
      >
        <div className="preview-panel">
          <Plate key={item.id} item={item} />
          <div className="preview-controls">
            <button
              className="quiet-icon"
              aria-label="Previous component"
              onClick={() => show(-1)}
            >
              <Icon name="back" size={16} />
            </button>
            <button
              className="text-button"
              aria-label={'Open ' + item.name + ' example'}
              onClick={() => open(file)}
            >
              <Icon name="code" size={17} />
              {item.name}
            </button>
            <button
              className="quiet-icon"
              aria-label="Next component"
              onClick={() => show(1)}
            >
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </div>
      </FloatingWindow>
    </div>
  )
}

function Workspace({
  kit,
  path,
  inspect,
}: {
  kit: Bundle
  path: string
  inspect: () => Promise<Bundle>
}) {
  const narrow = () => window.matchMedia('(max-width:800px)').matches
  const [files, expand] = useState(() => !narrow())
  const [preview, show] = useState<number | undefined>(() =>
    path || innerWidth < 1030 ? undefined : 1
  )
  const toggle = useRef<HTMLButtonElement>(null)
  const positions = useRef(new Map<string, ScrollToOptions>())
  const source = kit.files.get(path)
  const { select } = useVariations()
  const file = useMemo(() => exampleFiles.find((f) => f.path === path), [path])
  const sample = catalog.findIndex((item) => item.id === file?.id)
  const terminal = !path
  function open(next: string) {
    location.hash = 'source' + (next ? '/' + next : '')
    show(undefined)
    if (narrow()) expand(false)
  }

  useEffect(() => {
    const mobile = window.matchMedia('(max-width:800px)')
    const change = () => {
      expand(!mobile.matches)
      if (mobile.matches) show(undefined)
    }
    mobile.addEventListener('change', change)
    return () => mobile.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (path) show(undefined)
  }, [path])
  function reveal() {
    if (preview !== undefined) show(undefined)
    else {
      if (file) select(file.id, file.index)
      show(sample >= 0 ? sample : 1)
    }
  }

  return (
    <div
      className="source-workspace"
      data-files={files}
      onKeyDown={(ev) => {
        if (ev.key !== 'Escape' || ev.defaultPrevented) return
        if (preview !== undefined) show(undefined)
        else if (narrow() && files) {
          expand(false)
          toggle.current?.focus()
        }
      }}
    >
      <div className="source-toolbar">
        <button
          type="button"
          className="text-button tree-toggle-button"
          ref={toggle}
          onClick={() => expand(!files)}
          aria-expanded={files}
          aria-controls="source-tree"
        >
          <Icon name="panel" size={17} />
          Files
        </button>
        <span className="sep" />
        <button
          type="button"
          className="terminal-tab"
          aria-pressed={terminal}
          aria-label="Console"
          title="Console"
          onClick={() => open('')}
        >
          <Icon name="terminal" size={17} />
          <span>Console</span>
        </button>
        {!terminal && (
          <button className="file-tab" onClick={() => open('')} aria-label={'Close ' + path}>
            <span className="file-prefix">{path.slice(0, path.lastIndexOf('/') + 1)}</span>
            <span>{path.split('/').at(-1)}</span>
            <Icon name="close" size={14} />
          </button>
        )}
        <div className="source-actions">
          {source && <Copy text={source} />}
          {(terminal || sample >= 0) && (
            <button
              className="text-button preview-toggle"
              aria-pressed={preview !== undefined}
              aria-label="Preview"
              title="Preview"
              onClick={reveal}
            >
              <Icon name="eye" size={16} />
              <span>Preview</span>
            </button>
          )}
        </div>
      </div>
      <div className="source-panes">
        <div className="file-fold" inert={!files} aria-hidden={!files}>
          <aside className="file-rail" aria-label="Package files" id="source-tree">
            <div className="files-scroll">
              <FileTree
                paths={kit.paths}
                value={path}
                onOpen={open}
                defaultOpen={['src', 'src/kit']}
                label="linework.zip"
              />
            </div>
            <div className="package-info">
              {kit.paths.length} files <span>{sizeOf(kit.bytes)}</span>
            </div>
          </aside>
        </div>
        <div className="source-panel" data-preview={preview !== undefined}>
          <div hidden={!terminal} className="terminal-panel">
            <Console kit={kit} open={open} preview={show} inspect={inspect} />
          </div>
          {!terminal &&
            (source === undefined ? (
              <div className="file-error">
                File not found. <button onClick={() => open('')}>Return to console</button>
              </div>
            ) : (
              <Suspense fallback={<div className="file-error">Opening file…</div>}>
                <Document
                  key={path}
                  path={path}
                  text={source}
                  positions={positions.current}
                />
              </Suspense>
            ))}
          {preview !== undefined && (
            <Preview
              index={preview}
              change={show}
              close={() => show(undefined)}
              open={open}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default function Source({ path }: { path: string }) {
  const [kit, load] = useState<Bundle>()
  const [error, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const signal = new AbortController()
    fail(false)
    readKit(signal.signal)
      .then((value) => {
        if (!signal.signal.aborted) load(value)
      })
      .catch(() => {
        if (!signal.signal.aborted) fail(true)
      })
    return () => signal.abort()
  }, [attempt])
  async function inspect() {
    const fresh = await readKit()
    load(fresh)
    return fresh
  }
  return (
    <main className="source">
      <div className="work-heading">
        <h1>Source</h1>
        <div className="work-buttons">
          <MotionControls />
        </div>
      </div>
      {kit ? (
        <Workspace kit={kit} path={path} inspect={inspect} />
      ) : (
        <div role="status" className="loading-kit">
          {error ? (
            <>
              Could not open linework.zip.{' '}
              <button className="text-button" onClick={() => retry(attempt + 1)}>
                Retry
              </button>
            </>
          ) : (
            'Opening linework.zip…'
          )}
        </div>
      )}
    </main>
  )
}
