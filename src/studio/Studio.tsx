import { useEffect, useMemo, useRef, useState } from 'react'
import { FloatingWindow, FrameStrip, Picker, poses, Sketch } from '../kit'
import { Icon } from '../kit/icons'
import { Copy } from '../Copy'
import { MotionControls, useMotion } from '../motion'
import type { Palette } from '../palettes'
import { layer, stroke, studies } from '../studies'
import type { Layer } from '../studies'
import { Art, Board } from './Board'
import type { Tool, Brush } from './Board'
import { Action, Layers, Inspector } from './Panels'
import { firstPath, moveLayer, parts, withWidth } from './curves'
import {
  chooseLayer,
  createHistory,
  record,
  replaceLayer,
  selectedDrawing,
  travel,
} from './history'
import type { History } from './history'
import { exportDrawing, render } from './render'
import type { ViewMode } from './render'
import './studio.css'

function DrawingIcon({ layers }: { layers: Layer[] }) {
  const plate = useMemo(() => render(layers), [layers])
  if (!layers.some((l) => !l.hidden))
    return (
      <span className="blank-paper">
        <Icon name="plus" size={14} />
      </span>
    )
  return (
    <Sketch viewBox="0 0 720 420" width="48" height="28">
      {plate.frame(0).map((p, i) => (
        <path key={i} d={p.d} fill={'var(--' + p.color + ')'} />
      ))}
    </Sketch>
  )
}

function usePlayback(active: boolean) {
  const { running, fps, toggle } = useMotion()
  const [frame, show] = useState(0)
  useEffect(() => {
    if (!running || !active) return
    let i = poses.indexOf(frame as (typeof poses)[number])
    const id = setInterval(() => {
      if (document.hidden) return
      i = (i + 1) % poses.length
      show(poses[i])
    }, 1000 / fps)
    return () => clearInterval(id)
  }, [running, fps, active])
  function seek(n: number) {
    if (running) toggle()
    show(n)
  }
  return { frame, running, seek, toggle, fps }
}

function pathData(layer: Layer) {
  return layer.paths
    .filter((p) => !p.knockout)
    .map((p) => p.d)
    .join(' ')
}
function PathViewer({ layer, close }: { layer: Layer; close: () => void }) {
  const d = pathData(layer)
  return (
    <FloatingWindow title={layer.name + '.svg'} width={355} onClose={close}>
      <div className="curve-source">
        <div className="curve-source-top">
          <span>Path data</span>
          <Copy text={d} />
        </div>
        <pre tabIndex={0}>
          <code>{d.replace(/([MLCQHVZ])/g, '\n$1 ').trim()}</code>
        </pre>
      </div>
    </FloatingWindow>
  )
}

export function Studio({ theme, active }: { theme: Palette; active: boolean }) {
  const [chosen, choose] = useState(0)
  const study = studies[chosen]
  const [books, setBooks] = useState(() => studies.map(createHistory))
  const history = books[chosen]
  const current = selectedDrawing(history)
  const [draft, setDraft] = useState<Layer>()
  const [hover, setHover] = useState<string>()
  const [isolate, setIsolate] = useState<string>()
  const [tool, setTool] = useState<Tool>('Select')
  const [mode, setMode] = useState<ViewMode>('Split')
  const [brush, setBrush] = useState<Brush>({ color: 'ink', width: 6 })
  const [size, setSize] = useState(6)
  const [strength, setStrength] = useState(1)
  const [split, setSplit] = useState(49)
  const [panel, setPanel] = useState<'layers' | 'settings'>('layers')
  const [pathOpen, setPathOpen] = useState(false)
  const [child, setChild] = useState<number>()
  const windowHost = useRef<HTMLDivElement>(null)
  const layers = useMemo(
    () => (draft ? replaceLayer(current.layers, draft) : current.layers),
    [current.layers, draft]
  )
  const selected = layers.find((l) => l.name === current.selection)
  const part = useMemo(
    () => (selected && child !== undefined ? parts(selected)[child] : undefined),
    [selected, child]
  )
  const pen = tool === 'Pen'
  const original = current.layers.find((l) => l.name === current.selection)
  const saved = useMemo(() => render(current.layers, strength), [current.layers, strength])
  const model = useMemo(
    () => (draft ? render(layers, strength) : saved),
    [layers, strength, draft, saved]
  )
  const { frame, running, seek, toggle, fps } = usePlayback(active)
  const hasArt = layers.some((l) => !l.hidden)
  function save(update: (history: History) => History) {
    setBooks((all) => all.map((h, i) => (chosen === i ? update(h) : h)))
  }
  function commit(layers: Layer[], select?: string) {
    setDraft(undefined)
    save((h) => record(h, layers, select))
  }
  function modify(l?: Layer, done = false) {
    if (done && l) commit(replaceLayer(current.layers, l), l.name)
    else setDraft(l)
  }
  function changeTool(t: Tool) {
    setTool(t)
    setChild(undefined)
    setIsolate(undefined)
    setHover(undefined)
    if (t === 'Pen') {
      setPanel('settings')
      setPathOpen(false)
    }
  }
  function pick(l: Layer, index?: number) {
    if (index !== undefined) changeTool('Points')
    else if (pen || child !== undefined) changeTool('Select')
    setChild(index)
    if (index !== undefined && l.hidden) modify({ ...l, hidden: false }, true)
    else save((h) => chooseLayer(h, l.name))
  }
  function switchStudy(index: number) {
    choose(index)
    setDraft(undefined)
    changeTool(selectedDrawing(books[index]).layers.length ? 'Select' : 'Pen')
    setPathOpen(false)
  }
  function draw(d: string) {
    let index = layers.length + 1
    while (layers.some((l) => l.name === 'Stroke ' + index)) index++
    const l = layer(
      'Stroke ' + index,
      brush.color,
      stroke(d, brush.width, index * 7 + 31, 0.42)
    )
    commit([...layers, l], l.name)
  }
  function clearAll() {
    commit([])
    changeTool('Pen')
  }
  function remove() {
    if (!selected) return
    setChild(undefined)
    const rest = layers.filter((l) => l !== selected)
    commit(rest)
    if (!rest.length) changeTool('Pen')
    setPathOpen(false)
  }
  function step(delta: number) {
    setDraft(undefined)
    setChild(undefined)
    save((h) => travel(h, delta))
    setPathOpen(false)
  }
  function download() {
    const svg = exportDrawing(model, {
      theme,
      mode,
      split,
      size,
      frame,
      fps,
      playing: running && strength > 0,
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    a.download = 'linework-' + study.name.toLowerCase() + '-' + mode.toLowerCase() + '.svg'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1500)
  }
  useEffect(() => {
    if (!active) return
    function keys(e: KeyboardEvent) {
      if (e.defaultPrevented || document.querySelector('dialog[open]')) return
      const target = e.target as HTMLElement
      if (
        target.closest(
          'input,textarea,select,[role=combobox],[role=slider],.lw-window,.palette-menu,header'
        )
      )
        return
      const cmd = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()
      if (cmd && key === 'z') step(e.shiftKey ? 1 : -1)
      else if (cmd && key === 'y') step(1)
      else if (cmd || e.altKey) return
      else if (key === 'b') changeTool('Pen')
      else if (key === 'v') changeTool('Select')
      else if (key === 'a') changeTool('Points')
      else if (key === 'escape') {
        setPathOpen(false)
        changeTool('Select')
      } else if (key === ' ' && !target.closest('button,a')) toggle()
      else if (!pen && selected && (key === 'delete' || key === 'backspace')) remove()
      else if (!pen && selected && key.startsWith('arrow')) {
        const amount = e.shiftKey ? 10 : 1
        modify(
          moveLayer(
            selected,
            amount * (Number(key === 'arrowright') - Number(key === 'arrowleft')),
            amount * (Number(key === 'arrowdown') - Number(key === 'arrowup'))
          ),
          true
        )
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  })

  return (
    <main className="studio">
      <div className="work-heading">
        <h1>Studio</h1>
        <div className="work-buttons">
          <MotionControls />
          <button className="solid export" disabled={!hasArt} onClick={download}>
            <Icon name="download" size={16} />
            Export SVG
          </button>
        </div>
      </div>
      <div className="workbench" data-panel={panel}>
        <div className="bench-bar">
          <Picker
            inline
            className="sketch-choice"
            menuClass="sketch-options"
            label="Drawing"
            value={chosen}
            onChange={switchStudy}
            options={studies.map((s, i) => ({
              label: s.name + '.svg',
              value: i,
              icon: <DrawingIcon layers={selectedDrawing(books[i]).layers} />,
            }))}
          >
            <Icon name="file" size={17} />
            <span>{study.name}.svg</span>
            <Icon name="down" size={14} className="lw-twist" />
          </Picker>
          <div className="drawing-tools" role="group" aria-label="Drawing tools">
            <Action
              icon="pointer"
              label="Select"
              tip="Select and move (V)"
              active={tool === 'Select'}
              press={() => changeTool('Select')}
            />
            <Action
              icon="bezier"
              label="Edit points"
              tip="Edit points (A)"
              active={tool === 'Points'}
              press={() => changeTool('Points')}
            />
            <Action
              icon="pen"
              label="Pen"
              tip="Pen (B)"
              active={pen}
              press={() => changeTool('Pen')}
            />
            <span className="sep" />
            <Action icon="undo" label="Undo" disabled={!history.at} press={() => step(-1)} />
            <Action
              icon="redo"
              label="Redo"
              disabled={history.at === history.snapshots.length - 1}
              press={() => step(1)}
            />
            <Action
              icon="clear"
              label="Clear drawing"
              disabled={!layers.length}
              press={clearAll}
            />
          </div>
          <div className="view-picker" role="group" aria-label="View">
            {(['Ink', 'Split', 'Pixels'] as const).map((m) => (
              <button
                type="button"
                key={m}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="bench-main">
          <Layers
            key={study.name}
            {...{ layers, selected, hover, child }}
            choose={pick}
            change={(l) => modify(l, true)}
            isolate={setIsolate}
            pristine={current.layers === study.layers}
            reset={() => {
              commit(study.layers, study.select)
              changeTool(study.layers.length ? 'Select' : 'Pen')
            }}
          />
          <div className="work-center">
            <div className="drawing-bed" ref={windowHost}>
              <div className="artboard-frame">
                <Board
                  {...{
                    tool,
                    mode,
                    model,
                    frame,
                    theme,
                    size,
                    selected,
                    layers,
                    brush,
                    split,
                    setSplit,
                    setHover,
                    isolate,
                    part,
                    setSelected: pick,
                    modify,
                    draw,
                  }}
                />
              </div>
              <div className="canvas-info">
                <span>720 × 420</span>
                <span>
                  {pen
                    ? 'Pen'
                    : part
                      ? selected?.name + ' / ' + part.name
                      : tool === 'Points'
                        ? 'Edit points'
                        : selected?.name}
                </span>
              </div>
              {pathOpen && selected && (
                <PathViewer layer={selected} close={() => setPathOpen(false)} />
              )}
            </div>
            <div className="filmstrip">
              <Action
                icon={running ? 'pause' : 'play'}
                label={running ? 'Pause frames' : 'Play frames'}
                press={toggle}
              />
              <FrameStrip
                value={running ? -1 : frame}
                count={5}
                onChange={seek}
                renderFrame={(n) => (
                  <Sketch viewBox="0 0 720 420">
                    <Art model={saved} theme={theme} size={size} frame={n} grain={false} />
                  </Sketch>
                )}
              />
              <span className="fps-readout">{fps} fps</span>
            </div>
          </div>
          <div className="panel-picker">
            <Action
              label="Layers"
              icon="layers"
              active={panel === 'layers'}
              press={() => setPanel('layers')}
            >
              Layers
            </Action>
            <Action
              label="Inspector"
              icon="settings"
              active={panel === 'settings'}
              press={() => setPanel('settings')}
            >
              Inspector
            </Action>
          </div>
          <Inspector
            {...{
              theme,
              pen,
              brush,
              strength,
              setStrength,
              model,
              frame,
              size,
              setSize,
              remove,
            }}
            layer={selected}
            reveal={() => {
              setPathOpen(true)
              windowHost.current?.scrollIntoView({ block: 'nearest' })
            }}
            paint={(color) => {
              if (pen) setBrush({ ...brush, color })
              else if (selected) modify({ ...selected, color }, true)
            }}
            resize={(width, done) => {
              if (pen) setBrush({ ...brush, width })
              else if (original) {
                if (width === firstPath(original).width) setDraft(undefined)
                else modify(withWidth(original, width), done)
              }
            }}
            isGrid={mode !== 'Ink'}
            compare={() => setMode(mode === 'Ink' ? 'Split' : 'Ink')}
          />
        </div>
      </div>
    </main>
  )
}
