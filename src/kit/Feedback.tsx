import { useId, useState } from 'react'
import { Picker } from './Picker'
import { Ink, Paper, Sketch, useInkFrames } from './Ink'
import { oval } from './pen'
import { loaderFrames } from './loading'
import type { Variant } from './variants'

const cream = 'var(--lw-paper, #faf9f5)'
const accent = 'var(--lw-accent, #cc6040)'
const heart = 'M53 84C43 76 9 54 9 31C9 8 40 2 52 27C66 -1 97 11 96 34C94 53 68 76 53 84Z'
const bookmark = 'M25 8Q54 6 81 8L80 88L53 67L25 87Z'
const favoriteStar = 'M53 5L66 34L98 36L74 57L80 88L53 72L25 88L31 57L8 35L40 33Z'

export function Heart({
  checked,
  onChange,
  label = 'Favorite',
  variant = 'heart',
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  variant?: Variant<'Heart'>
}) {
  const d = { heart, bookmark, star: favoriteStar }[variant]
  const fill = variant === 'star' ? '#efa94f' : accent
  return (
    <button
      className="lw lw-heart"
      data-variant={variant}
      type="button"
      aria-label={label}
      aria-pressed={checked}
      onClick={() => onChange(!checked)}
    >
      <Sketch viewBox="0 0 106 96">
        <g className="lw-heart-shape">
          <Paper d={d} color={checked ? fill : cream} width={4} seed={17} />
          <Ink d={d} width={4.25} seed={17} />
          {variant === 'bookmark' ? (
            checked && (
              <Ink
                mode="line"
                className="lw-saved"
                pathLength={1}
                d="M39 38L49 49L69 25"
                width={4.5}
                color={cream}
                roughness={0.52}
              />
            )
          ) : (
            <Ink
              d={variant === 'heart' ? 'M23 34Q22 26 30 24' : 'M47 38L53 24'}
              color={checked ? cream : 'currentColor'}
              width={3.3}
              seed={8}
            />
          )}
        </g>
        <Ink
          className="lw-heart-burst"
          d="M19 -6L11 -17 M49 2L49 -20 M82 -4L93 -18 M1 13 L-13 3 M105 12L121 1 M111 41L122 43 M-3 41L-15 44"
          width={4}
          seed={6}
        />
      </Sketch>
    </button>
  )
}

type LoaderProps = {
  variant?: Variant<'Loader'>
  paused?: boolean
  /** Offset the playback position, in whole frames. Negative values wrap. */
  frameOffset?: number
  label?: string
  size?: number
}

export function Loader({
  label = 'Loading',
  paused,
  variant = 'rays',
  size = 96,
  frameOffset = 0,
}: LoaderProps) {
  const frames = loaderFrames(variant)
  const { ref, frame, still } = useInkFrames(frames.length, paused)
  const offset = Number.isFinite(frameOffset) ? Math.trunc(frameOffset) % frames.length : 0
  const position = (frame + offset + frames.length) % frames.length
  const { ink, turn, paper, front, near, far } = frames[position]
  return (
    <span
      role="status"
      aria-label={label}
      className="lw lw-loading"
      data-paused={still}
      data-variant={variant}
      data-frame={String(position + 1).padStart(2, '0')}
      data-frames={frames.length}
      style={{ width: size }}
    >
      <svg
        ref={ref}
        viewBox="0 0 100 100"
        fill="currentColor"
        aria-hidden="true"
        shapeRendering={variant === 'pixels' ? 'crispEdges' : undefined}
      >
        <path
          d={ink}
          transform={turn === undefined ? undefined : 'rotate(' + turn + ' 50 50)'}
        />
        {far && <path d={far} />}
        {paper && <path d={paper} fill={cream} />}
        {front && <path d={front} />}
        {near && <path d={near} />}
      </svg>
    </span>
  )
}

// Keep earlier kit imports working.
export { Loader as Rosette }

const star = 'M23 4 L29 17 L43 18 L32 28 L35 42 L23 34 L10 41 L13 27 L3 17 L17 16 Z'
export function Rating({
  value,
  onChange,
  label = 'Rating',
}: {
  value: number
  onChange: (v: number) => void
  label?: string
}) {
  const [preview, setPreview] = useState(0)
  const name = useId()
  return (
    <div
      className="lw lw-rating"
      role="radiogroup"
      aria-label={label}
      onPointerLeave={() => setPreview(0)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <label
          key={n}
          onPointerEnter={(e) => {
            if (e.pointerType !== 'touch') setPreview(n)
          }}
        >
          <input
            type="radio"
            name={name}
            value={n}
            checked={value === n}
            aria-label={n + ' of 5'}
            onChange={() => {
              onChange(n)
              setPreview(0)
            }}
          />
          <Sketch viewBox="0 0 46 46">
            <Paper
              d={star}
              color={(preview || value) >= n ? '#efa94f' : cream}
              roughness={0.6}
              seed={n * 10}
            />
            <Ink d={star} width={2.55} roughness={0.68} seed={n * 10} />
          </Sketch>
        </label>
      ))}
    </div>
  )
}

const progress = 'M20 5L215 5C235 5 235 34 215 34L20 34C-1 34 0 5 20 5Z'
const hatch = Array.from(
  { length: 39 },
  (_, i) => 'M' + i * 6 + ' 30L' + (i * 6 + 11) + ' 9'
).join('')
const ring = 'M51 9C77 9 94 29 93 51C92 74 76 94 51 93C26 93 9 74 9 51C9 27 26 9 51 9Z'
const blocks = Array.from({ length: 20 }, (_, i) => 'M' + (8 + i * 8) + ' 5h6v18h-6Z').join(
  ''
)

function Dial({ pct }: { pct: number }) {
  return (
    <Sketch viewBox="0 0 102 102">
      <Ink d={ring} width={6} roughness={0.39} opacity={0.18} />
      <Ink
        d={ring}
        mode="line"
        width={6.2}
        roughness={0.55}
        pathLength={100}
        strokeDasharray={100}
        strokeDashoffset={100 - pct}
        className="lw-arc"
      />
      <g className="lw-dial-tip" style={{ transform: 'rotate(' + pct * 3.6 + 'deg)' }}>
        <Paper d={oval(51, 9, 6.2)} color="var(--lw-sun,#d97757)" />
        <Ink d={oval(51, 9, 6.2)} width={1.9} roughness={0.48} />
      </g>
    </Sketch>
  )
}

function Blocks({ pct }: { pct: number }) {
  return (
    <Sketch viewBox="0 0 174 28" shapeRendering="crispEdges" fill="currentColor">
      <path d="M0 0H6V2H2V26H6V28H0Z M174 0H168V2H172V26H168V28H174Z" />
      <path d={blocks} opacity={0.18} />
      <path
        d={blocks}
        className="lw-bar"
        style={{ clipPath: 'inset(0 ' + (100 - pct) + '% 0 0) fill-box' }}
      />
    </Sketch>
  )
}

export function Progress({
  value,
  label = 'Progress',
  variant = 'hatch',
}: {
  value: number
  label?: string
  variant?: Variant<'Progress'>
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  const id = 'bar' + useId().replaceAll(':', '')
  return (
    <div
      className="lw lw-progress"
      data-variant={variant}
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {variant === 'dial' ? (
        <Dial pct={pct} />
      ) : variant === 'blocks' ? (
        <Blocks pct={pct} />
      ) : (
        <Sketch viewBox="0 0 235 39">
          <defs>
            <clipPath id={id}>
              <rect x="8" y="9" width="219" height="21" rx="11" />
            </clipPath>
          </defs>
          <Paper d={progress} color={cream} seed={32} />
          <Ink d={progress} width={2.65} seed={32} roughness={0.84} />
          <g clipPath={'url(#' + id + ')'}>
            <g className="lw-bar" style={{ clipPath: 'inset(0 ' + (100 - pct) + '% 0 0)' }}>
              <Ink d={hatch} width={4.1} roughness={0.76} seed={13} taper={0} />
            </g>
          </g>
        </Sketch>
      )}
      <span>{pct}%</span>
    </div>
  )
}

export function Segments({
  options,
  value,
  onChange,
  label,
}: {
  options: string[]
  value: string
  onChange: (value: string) => void
  label: string
}) {
  const name = useId()
  const selected = Math.max(0, options.indexOf(value))
  return (
    <div className="lw lw-segments" role="radiogroup" aria-label={label}>
      <Sketch
        className="lw-scribble"
        style={{
          width: 100 / options.length + '%',
          transform: 'translateX(' + selected * 100 + '%)',
        }}
        viewBox="0 0 98 52"
        preserveAspectRatio="none"
      >
        <Ink
          width={2.55}
          seed={14}
          d="M75 9C39 -3 0 13 6 34C13 58 97 48 93 23C90 8 63 4 49 5"
        />
      </Sketch>
      {options.map((text) => (
        <label key={text}>
          <input
            type="radio"
            name={name}
            checked={text === value}
            onChange={() => onChange(text)}
          />
          <span>{text}</span>
        </label>
      ))}
    </div>
  )
}

export function SwatchSelect({
  options,
  value,
  onChange,
  label,
}: {
  options: Record<string, string>
  value: string
  onChange: (value: string) => void
  label: string
}) {
  const chip = (key: string) => (
    <Sketch viewBox="0 0 30 30">
      <Paper d={oval(15, 15, 10.5, 11)} color={options[key]} seed={3} />
    </Sketch>
  )
  const frame =
    'M12 5L170 4 Q177 4 177 12L176 44Q176 51 168 51L11 51 Q4 51 4 43 L4 12 Q4 5 12 5Z'
  return (
    <div className="lw lw-select">
      <Picker
        label={label}
        value={value}
        onChange={onChange}
        align="center"
        menuClass="lw-color-options"
        options={Object.keys(options).map((key) => ({
          label: key,
          value: key,
          icon: chip(key),
        }))}
      >
        <Sketch className="lw-fill" viewBox="0 0 181 56" preserveAspectRatio="none">
          <Paper d={frame} color={cream} seed={30} />
          <Ink d={frame} width={2.45} seed={30} />
        </Sketch>
        <span>
          {options[value] && chip(value)}
          {value}
        </span>
        <Sketch className="lw-caret" viewBox="0 0 24 24">
          <Ink width={2.6} d="M4 9L12 16L20 9" roughness={0.6} />
        </Sketch>
      </Picker>
    </div>
  )
}
