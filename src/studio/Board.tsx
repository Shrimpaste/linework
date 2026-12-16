import { memo, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { smoothPath, SplitView } from '../kit'
import type { Point } from '../kit'
import type { Layer, Stroke } from '../studies'
import type { Color, Palette } from '../palettes'
import { moveLayer, readCurve, simplify } from './curves'
import type { Vertex, Part } from './curves'
import { onDark } from './render'
import type { Render, ViewMode } from './render'

export type Tool = 'Select' | 'Points' | 'Pen'
export type Brush = { color: Color; width: number }
export type BoardProps = {
  tool: Tool
  theme: Palette
  mode: ViewMode
  brush: Brush
  selected?: Layer
  layers: Layer[]
  model: Render
  frame: number
  size: number
  isolate?: string
  part?: Part
  setSelected: (l: Layer) => void
  modify: (l?: Layer, commit?: boolean) => void
  draw: (d: string) => void
  setHover: (name?: string) => void
}

const coords = (e: PointerEvent<SVGSVGElement>): Point => {
  const inverse = e.currentTarget.getScreenCTM()!.inverse()
  const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(inverse)
  return [Math.min(720, Math.max(0, x)), Math.min(420, Math.max(0, y))]
}

type Drag = { id: number; points: Point[]; layer?: Layer; vertex?: Vertex; last?: Layer }

const Points = memo(function Points({
  path,
  index,
  part,
}: {
  path: Stroke
  index: number
  part?: Part
}) {
  if (part && part.path !== index) return null
  const { handles } = readCurve(path.d)
  const visible = (i: number) => !part || (i >= part.from && i <= part.to)
  return (
    <g className="control-lines">
      <path
        d={part?.d ?? path.d}
        fill="none"
        className={part ? 'spine partial' : 'spine'}
        vectorEffect="non-scaling-stroke"
      />
      {handles.map((p, i) =>
        !p.control || !visible(i)
          ? null
          : p.links.map((j) => (
              <line
                key={i + '-' + j}
                x1={p.x}
                y1={p.y}
                x2={handles[j].x}
                y2={handles[j].y}
                vectorEffect="non-scaling-stroke"
              />
            ))
      )}
      {handles.map(
        (p, i) =>
          visible(i) && (
            <g
              transform={'translate(' + p.x + ',' + p.y + ')'}
              key={i}
              data-handle={i}
              data-path={index}
            >
              {p.control ? (
                <circle r="4.5" />
              ) : (
                <rect x="-5" y="-5" width="10" height="10" rx="1" />
              )}
              <circle r="9" className="touch-target" />
            </g>
          )
      )}
    </g>
  )
})

export const Art = memo(function Art({
  model,
  theme,
  frame,
  size,
  grid = false,
  isolate,
  grain = true,
}: {
  model: Render
  theme: Palette
  frame: number
  size: number
  grid?: boolean
  isolate?: string
  grain?: boolean
}) {
  if (grid)
    return (
      <g shapeRendering="crispEdges">
        <rect width="720" height="420" fill="var(--coal)" />
        {model.pixels(frame, size).map((p) => (
          <path key={p.color} d={p.d} fill={onDark(p.color, theme)} />
        ))}
      </g>
    )
  return (
    <g>
      {model.frame(frame).map((p, i) => (
        <g key={i} opacity={isolate && p.name !== isolate ? 0.15 : 1}>
          <path d={p.d} fill={'var(--' + p.color + ')'} />
          {grain && p.grain && <path d={p.d} fill="url(#print)" />}
        </g>
      ))}
    </g>
  )
})

function Sheet(props: BoardProps & { grid?: boolean }) {
  const {
    tool,
    layers,
    selected,
    model,
    frame,
    size,
    theme,
    brush,
    grid,
    setSelected,
    modify,
    draw,
    setHover,
    isolate,
  } = props
  const input = useRef<Drag | null>(null)
  const [draft, setDraft] = useState('')
  const hit = (e: PointerEvent) =>
    (e.target as Element).closest<SVGGElement>('[data-layer]')?.dataset.layer
  function start(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || input.current || !e.isPrimary) return
    const drag: Drag = { id: e.pointerId, points: [coords(e)] }
    if (tool !== 'Pen') {
      const handle = (e.target as Element).closest<SVGGElement>('[data-handle]')?.dataset
      if (handle && selected) {
        drag.layer = selected
        drag.vertex = { path: Number(handle.path), handle: Number(handle.handle) }
      } else {
        const name = hit(e)
        drag.layer = layers.find((l) => l.name === name)
        if (!drag.layer) return
        setSelected(drag.layer)
      }
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    input.current = drag
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const drag = input.current
    if (!drag || drag.id !== e.pointerId) {
      if (tool !== 'Pen' && e.pointerType === 'mouse') setHover(hit(e))
      return
    }
    const q = coords(e)
    if (drag.layer) {
      const [x, y] = drag.points[0]
      if (!drag.last && Math.hypot(q[0] - x, q[1] - y) < 2) return
      drag.last = moveLayer(drag.layer, q[0] - x, q[1] - y, drag.vertex)
      modify(drag.last)
    } else {
      const p = drag.points.at(-1)!
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 2) return
      drag.points.push(q)
      setDraft(smoothPath(drag.points))
    }
  }
  function end(e: PointerEvent<SVGSVGElement>, cancel = false) {
    const drag = input.current
    if (!drag || drag.id !== e.pointerId) return
    input.current = null
    setDraft('')
    if (cancel) {
      modify()
      return
    }
    if (drag.layer) {
      if (drag.last) modify(drag.last, true)
      return
    }
    const [x, y] = drag.points[0]
    draw(
      smoothPath(
        drag.points.length < 2
          ? [
              [x, y],
              [x + 0.25, y],
            ]
          : simplify(drag.points)
      )
    )
  }

  return (
    <svg
      viewBox="0 0 720 420"
      className="drawing-sheet"
      role="img"
      aria-label={grid ? 'Pixel drawing' : 'Ink drawing'}
      data-tool={tool}
      data-grid={!!grid}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={(e) => end(e)}
      onPointerLeave={() => setHover()}
      onPointerCancel={(e) => end(e, true)}
      onLostPointerCapture={(e) => end(e, true)}
    >
      <Art {...{ model, theme, frame, size, grid, isolate }} />
      {tool !== 'Pen' &&
        layers.map(
          (layer) =>
            !layer.hidden && (
              <g key={layer.name} data-layer={layer.name}>
                {layer.paths.map((p, i) => (
                  <path
                    key={i}
                    d={p.d}
                    stroke="transparent"
                    fill="transparent"
                    pointerEvents={p.mode === 'ink' ? 'stroke' : 'all'}
                    strokeWidth={Math.max(p.width, 13)}
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                  />
                ))}
              </g>
            )
        )}
      {tool === 'Points' &&
        selected &&
        !selected.hidden &&
        selected.paths.map(
          (p, i) => !p.knockout && <Points key={i} path={p} index={i} part={props.part} />
        )}
      {draft && (
        <path
          d={draft}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={brush.width}
          stroke={grid ? onDark(brush.color, theme) : 'var(--' + brush.color + ')'}
        />
      )}
    </svg>
  )
}

export function Board(
  props: BoardProps & { split: number; setSplit: (pct: number) => void }
) {
  const { mode, split, setSplit } = props
  return (
    <div className="artboard">
      {mode === 'Split' ? (
        <SplitView
          value={split}
          onChange={setSplit}
          label="Ink to pixels"
          before={<Sheet {...props} />}
          after={<Sheet {...props} grid />}
        />
      ) : (
        <Sheet {...props} grid={mode === 'Pixels'} />
      )}
    </div>
  )
}
