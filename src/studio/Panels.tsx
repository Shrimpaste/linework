import { memo, useId, useMemo, useRef, useState } from 'react'
import type { ReactNode, CSSProperties } from 'react'
import { Ink, Picker, Sketch } from '../kit'
import { Icon } from '../kit/icons'
import type { IconName } from '../kit/icons'
import type { Color, Palette } from '../palettes'
import { palettes, toneNames } from '../palettes'
import type { Layer } from '../studies'
import { firstPath, readCurve, parts } from './curves'
import type { Render } from './render'
import type { Brush } from './Board'
import { Art } from './Board'

const resolutions = [12, 10, 6, 5, 4, 3].map((n, i) => {
  const count = 2 + i
  const gap = 20 / count
  return {
    value: n,
    label: 720 / n + ' × ' + 420 / n,
    icon: (
      <Sketch viewBox="0 0 21 21" width="21" height="21">
        {Array.from({ length: count * count }, (_, j) => (
          <rect
            key={j}
            x={(j % count) * gap}
            y={Math.floor(j / count) * gap}
            width={gap * 0.7}
            height={gap * 0.7}
            fill="currentColor"
          />
        ))}
      </Sketch>
    ),
  }
})

type ActionProps = {
  icon: IconName
  label: string
  press: () => void
  tip?: string
  active?: boolean
  disabled?: boolean
  children?: ReactNode
  className?: string
}
export function Action({
  icon,
  label,
  tip,
  press,
  active,
  disabled,
  children,
  className = '',
}: ActionProps) {
  return (
    <button
      type="button"
      className={'studio-action ' + className}
      aria-label={label}
      title={tip ?? label}
      aria-pressed={active}
      onClick={press}
      disabled={disabled}
    >
      <Icon name={icon} size={17} />
      {children}
    </button>
  )
}

const Thumbnail = memo(function Thumbnail({ layer }: { layer: Layer }) {
  const paths = layer.paths.filter((p) => !p.knockout)
  const handles = paths.flatMap((p) => readCurve(p.d).handles)
  const xs = handles.map((p) => p.x),
    ys = handles.map((p) => p.y)
  const left = Math.min(...xs),
    top = Math.min(...ys)
  const width = Math.max(...xs) - left,
    height = Math.max(...ys) - top
  const pad = Math.max(8, 0.14 * Math.max(width, height))
  const view = [left - pad, top - pad, width + pad * 2, height + pad * 2].join(' ')
  return (
    <Sketch viewBox={view} className="thumbnail">
      {paths.map((p, i) => (
        <path
          key={i}
          fill={p.mode === 'paper' ? 'currentColor' : 'none'}
          d={p.d}
          strokeWidth={p.mode === 'paper' ? 0 : 1.35}
          vectorEffect="non-scaling-stroke"
          stroke="currentColor"
          strokeLinecap="round"
        />
      ))}
    </Sketch>
  )
})

type LayersProps = {
  layers: Layer[]
  selected?: Layer
  hover?: string
  choose: (l: Layer, child?: number) => void
  child?: number
  change: (l: Layer) => void
  isolate: (name?: string) => void
  reset: () => void
  pristine: boolean
}
type BranchProps = Pick<LayersProps, 'choose' | 'change' | 'isolate' | 'child'> & {
  l: Layer
  index: number
  active: boolean
  hovered: boolean
}
function Branch({ l, index, active, hovered, choose, isolate, change, child }: BranchProps) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()
  const folder = useRef<HTMLDivElement>(null)
  const rows = useMemo(() => (expanded ? parts(l) : []), [expanded, l])
  const [last, setLast] = useState(rows)
  function flip(show: boolean) {
    if (show === expanded) return
    if (!show) {
      setLast(rows)
      if (active && child !== undefined) choose(l)
    }
    setExpanded(show)
  }
  return (
    <div
      className="tree-branch"
      style={{ '--row': Math.min(index, 10) } as CSSProperties}
      onKeyDown={(ev) => {
        if (ev.key === 'ArrowRight') flip(true)
        else if (ev.key === 'ArrowLeft') {
          if (expanded)
            folder.current?.querySelector('button')?.focus({ preventScroll: true })
          flip(false)
        } else return
        ev.preventDefault()
        ev.stopPropagation()
      }}
    >
      <div
        className="layer"
        ref={folder}
        data-active={active}
        data-hover={hovered}
        data-muted={!!l.hidden}
        onMouseLeave={() => isolate()}
      >
        <button
          className="tree-toggle"
          onClick={() => flip(!expanded)}
          aria-expanded={expanded}
          aria-controls={id}
          aria-label={(expanded ? 'Collapse ' : 'Expand ') + l.name}
        >
          <Icon name="down" size={13} />
        </button>
        <button
          className="layer-name"
          onClick={() => choose(l)}
          aria-pressed={active}
          title={l.name}
        >
          <span
            onMouseEnter={() => {
              if (!l.hidden) isolate(l.name)
            }}
            onMouseLeave={() => isolate()}
          >
            <Thumbnail layer={l} />
          </span>
          <span>{l.name}</span>
        </button>
        <Action
          icon={l.hidden ? 'hidden' : 'eye'}
          label={(l.hidden ? 'Show ' : 'Hide ') + l.name}
          press={() => {
            isolate()
            change({ ...l, hidden: !l.hidden })
          }}
        />
      </div>
      <div
        className="layer-children"
        id={id}
        data-open={expanded}
        inert={!expanded}
        aria-hidden={!expanded}
        onTransitionEnd={(ev) => {
          if (ev.target !== ev.currentTarget || ev.propertyName !== 'grid-template-rows')
            return
          if (!expanded) {
            setLast([])
            return
          }
          const scroller = folder.current?.closest('.layer-list')
          if (!scroller || !folder.current) return
          const max =
            folder.current.getBoundingClientRect().top - scroller.getBoundingClientRect().top
          const overlap =
            ev.currentTarget.getBoundingClientRect().bottom -
            scroller.getBoundingClientRect().bottom
          if (overlap > 0 && max > 0)
            scroller.scrollBy({ top: Math.min(overlap + 4, max), behavior: 'smooth' })
        }}
      >
        <div className="layer-cut">
          <div className="parts-list">
            {(expanded ? rows : last).map((piece, i) => (
              <button
                key={i}
                onClick={() => choose(l, i)}
                style={{ '--part': Math.min(i, 8) } as CSSProperties}
                aria-pressed={active && child === i}
                title={'Edit ' + piece.name}
              >
                <span className="part-node" />
                {piece.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
export function Layers({
  layers,
  selected,
  hover,
  choose,
  change,
  isolate,
  reset,
  pristine,
  child,
}: LayersProps) {
  const [open, setOpen] = useState(true)
  const id = useId()
  return (
    <aside aria-label="Layers" className="layers">
      <h2 className="panel-head">
        <button
          className="layers-heading"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={id}
        >
          <Icon name="down" size={14} />
          <span>Layers</span>
          <span className="layer-count">{String(layers.length).padStart(2, '0')}</span>
        </button>
      </h2>
      <div className="layer-list">
        <div
          className="tree-reveal"
          id={id}
          data-open={open}
          inert={!open}
          aria-hidden={!open}
        >
          <div className="layer-cut">
            {layers.length ? (
              [...layers]
                .reverse()
                .map((l, index) => (
                  <Branch
                    key={l.name}
                    {...{ l, index, choose, change, isolate, child }}
                    active={selected === l}
                    hovered={hover === l.name}
                  />
                ))
            ) : (
              <p className="empty-layers">Draw to add a layer.</p>
            )}
          </div>
        </div>
      </div>
      <button className="text-button reset-plate" onClick={reset} disabled={pristine}>
        <Icon name="reset" size={14} />
        Reset drawing
      </button>
    </aside>
  )
}

const swatches: Color[] = ['ink', 'signal', 'leaf', 'mist', 'pink', 'paper']
type InspectorProps = {
  theme: Palette
  layer?: Layer
  pen: boolean
  brush: Brush
  paint: (color: Color) => void
  resize: (width: number, done: boolean) => void
  strength: number
  setStrength: (n: number) => void
  reveal: () => void
  remove: () => void
  compare: () => void
  model: Render
  frame: number
  size: number
  setSize: (n: number) => void
  isGrid: boolean
}
export function Inspector({
  theme,
  layer,
  pen,
  brush,
  paint,
  resize,
  strength,
  setStrength,
  reveal,
  remove,
  compare,
  model,
  frame,
  size,
  setSize,
  isGrid,
}: InspectorProps) {
  const main = layer && firstPath(layer)
  const color = pen || !layer ? brush.color : layer.color
  const width = pen || !main ? brush.width : main.width
  const disabled = !pen && !layer
  const count = useMemo(
    () =>
      layer?.paths.reduce(
        (sum, p) =>
          p.knockout ? sum : sum + readCurve(p.d).handles.filter((h) => !h.control).length,
        0
      ),
    [layer]
  )
  return (
    <aside className="inspector" aria-label="Inspector">
      <div className="panel-head">
        <h2>{pen ? 'Pen' : (layer?.name ?? 'Inspector')}</h2>
        {!pen && layer && (
          <>
            <Action label="Show path" icon="code" press={reveal} />
            <Action label={'Delete ' + layer.name} icon="clear" press={remove} />
          </>
        )}
      </div>
      <div className="ink-settings">
        <div className="swatches">
          <div className="property-title">
            Color <span>{palettes[theme][color]}</span>
          </div>
          <div role="group" aria-label="Ink color">
            {swatches.map((t) => (
              <button
                key={t}
                title={toneNames[t]}
                aria-label={toneNames[t]}
                disabled={disabled}
                aria-pressed={color === t}
                style={{ backgroundColor: 'var(--' + t + ')' }}
                onClick={() => paint(t)}
              />
            ))}
          </div>
        </div>
        <div className="size-field">
          {pen || main?.mode === 'ink' ? (
            <>
              <label className="property-title" htmlFor="brush-width">
                Stroke<span>{width} px</span>
              </label>
              <input
                type="range"
                min="1"
                max="20"
                step=".05"
                id="brush-width"
                value={width}
                onChange={(e) => resize(+e.target.value, false)}
                onKeyUp={(e) => resize(+e.currentTarget.value, true)}
                onPointerUp={(e) => resize(+e.currentTarget.value, true)}
                onPointerCancel={(e) => resize(+e.currentTarget.value, true)}
                onBlur={(e) => resize(+e.currentTarget.value, true)}
              />
              <Sketch viewBox="0 0 190 44" className="pen-proof">
                <Ink
                  d="M12 32C46 32 43 8 63 12C84 15 72 40 120 24Q157 12 178 16"
                  width={width}
                  color={'var(--' + color + ')'}
                  still
                />
              </Sketch>
            </>
          ) : (
            <div className="property-title">
              Anchors <span>{count ?? 0}</span>
            </div>
          )}
        </div>
        <div className="strength-field">
          <label className="property-title" htmlFor="amplitude">
            Boil strength <span>{Math.round(strength * 100)}%</span>
          </label>
          <input
            type="range"
            id="amplitude"
            min="0"
            max="2.5"
            step=".05"
            value={strength}
            onChange={(e) => setStrength(+e.target.value)}
          />
        </div>
      </div>
      <div className="pixel-proof">
        <div className="property-title">
          Pixels
          <Picker
            label="Pixel resolution"
            value={size}
            onChange={setSize}
            align="end"
            className="dot-size"
            menuClass="resolution-options"
            options={resolutions}
          />
        </div>
        <button
          type="button"
          onClick={compare}
          aria-label={isGrid ? 'View ink' : 'Compare ink and pixels'}
          title={isGrid ? 'View ink' : 'Compare ink and pixels'}
        >
          <Sketch viewBox="0 0 720 420">
            <Art {...{ model, theme, size, frame }} grid />
          </Sketch>
          <Icon name="expand" size={14} />
        </button>
      </div>
    </aside>
  )
}
