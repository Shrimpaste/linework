import { useEffect, useRef, useState } from 'react'
import { Ink, Paper, Sketch } from './Ink'
import { PixelText } from './Developer'
import type { Variant } from './variants'
import { oval } from './pen'

const cream = 'var(--lw-paper, #faf9f5)'
const sun = 'var(--lw-sun, #d97757)'

type ToggleProps = { checked: boolean; onChange: (checked: boolean) => void; label: string }
type NumberProps = { value: number; onChange: (value: number) => void; label: string }

const mail = 'M13 42L143 42L142 100Q80 102 14 100Z'
const note = 'M28 20Q67 18 129 19L128 77L29 76Z'
const fold = 'M13 42L72 76Q79 80 85 75L143 42'
const seal = oval(78, 78, 11, 11.6)

function Envelope({ label, done }: { label: string; done: string }) {
  return (
    <Sketch viewBox="0 0 156 111">
      <Paper d={mail} color={sun} />
      <g className="lw-mail-back">
        <Paper d={fold} color={sun} />
        <Ink d={fold} width={2.6} />
      </g>
      <g className="lw-note">
        <Paper d={note} color={cream} seed={3} />
        <Ink d={note} width={2.5} seed={3} />
        <text x="78" y="46" textAnchor="middle" fill="currentColor">
          {label}
        </text>
      </g>
      <Paper d={fold + ' L142 100Q80 102 14 100Z'} color={cream} />
      <Ink d={fold + ' L142 100Q80 102 14 100Z'} width={2.8} />
      <Ink d="M15 99L57 69M103 68L141 98" width={2.25} roughness={0.6} />
      <g className="lw-mail-flap">
        <Paper d={fold + 'Z'} color={cream} />
        <Ink d={fold + 'Z'} width={2.7} />
        <text x="78" y="62" textAnchor="middle" fill="currentColor">
          {done}
        </text>
      </g>
      <g className="lw-seal">
        <Paper d={seal} color={sun} />
        <Ink d={seal} width={2.1} />
        <Ink d="M73 78L77 82L84 74" width={2.4} roughness={0.38} />
      </g>
    </Sketch>
  )
}

export function SendButton({
  label = 'Send',
  done = 'Sent',
  onSend,
  variant = 'paper',
}: {
  label?: string
  done?: string
  onSend?: () => void
  variant?: Variant<'SendButton'>
}) {
  const [sent, setSent] = useState(false)
  useEffect(() => {
    if (!sent) return
    const timer = setTimeout(() => setSent(false), 1700)
    return () => clearTimeout(timer)
  }, [sent])
  const send = () => {
    if (!sent) {
      setSent(true)
      onSend?.()
    }
  }
  if (variant !== 'paper')
    return (
      <button
        type="button"
        className={'lw lw-send-' + variant}
        data-sent={sent}
        aria-label={sent ? done : label}
        aria-live="polite"
        onClick={send}
      >
        {variant === 'post' ? (
          <Envelope label={label} done={done} />
        ) : (
          <span key={String(sent)}>
            <Sketch viewBox="0 0 8 7" shapeRendering="crispEdges">
              <path
                fill="currentColor"
                d={
                  sent
                    ? 'M0 3H2V4H3V5H4V3H5V2H6V1H7V0H8V3H7V4H6V5H5V6H4V7H2V6H1V5H0Z'
                    : 'M1 0H3V1H4V2H5V3H6V4H5V5H4V6H3V7H1V6H2V5H3V4H4V3H3V2H2V1H1Z'
                }
              />
            </Sketch>
            <PixelText text={sent ? done : label} pixel={3} />
          </span>
        )}
      </button>
    )
  const box =
    'M13 5 Q58 3 124 5 Q133 5 133 14 L132 48 Q131 57 123 57 L13 58 Q5 58 5 50 L4 14 Q4 5 13 5Z'
  return (
    <button type="button" className="lw lw-send" data-sent={sent} onClick={send}>
      <Sketch className="lw-send-shadow" viewBox="0 0 138 64">
        <Paper d={box} seed={12} />
      </Sketch>
      <span className="lw-send-top">
        <Sketch className="lw-fill" viewBox="0 0 138 64" preserveAspectRatio="none">
          <Paper color={sent ? '#20201e' : cream} d={box} seed={1} />
          <Ink d={box} width={2.65} seed={1} />
        </Sketch>
        <span aria-live="polite">{sent ? done : label}</span>
        <Sketch viewBox="0 0 24 24" className="lw-send-icon" key={String(sent)}>
          {sent ? (
            <Ink
              d="M2 12 L9 19 L22 4"
              mode="line"
              pathLength="1"
              width={2.6}
              roughness={0.35}
            />
          ) : (
            <Ink d="M2 12 Q12 11 22 12 M14 4 L22 12 L14 20" width={2.35} roughness={0.33} />
          )}
        </Sketch>
      </span>
      <Sketch viewBox="0 0 188 94" className="lw-accents">
        <Ink
          d="M157 15L169 3 M163 28L182 21 M164 45L176 46 M24 71L14 85 M14 58L3 62"
          width={3.3}
          seed={8}
          taper={0.28}
        />
      </Sketch>
    </button>
  )
}

const capsule = 'M40 9 C-4 10 -4 73 41 73 L107 72 C149 72 152 8 106 9 Q73 8 40 9Z'
const cloud = 'M24 52C10 52 11 37 25 39 C25 22 49 20 53 37 C70 33 73 51 57 51Z'

const glass = 'M45 90C45 74 29 71 28 50C26 9 91 6 92 48C93 69 76 76 75 89Z'

function Bulb({ on }: { on: boolean }) {
  return (
    <Sketch viewBox="0 0 120 122">
      <Ink
        className="lw-glow"
        width={3.5}
        seed={21}
        taper={0.35}
        roughness={0.52}
        d="M60 4L60 12M28 10L35 18M8 35L18 38M7 67L18 63M94 11L86 19M113 33L102 37M113 65L103 62"
      />
      <Paper d={glass} color={on ? sun : cream} className="lw-switch-bg" seed={4} />
      <Ink d={glass} width={3.3} seed={4} />
      <Ink
        d="M54 86L49 56L56 62L61 53L65 61L72 55L66 86"
        width={2.5}
        roughness={0.51}
        seed={12}
      />
      <Ink
        d="M40 44Q41 34 52 32"
        width={3.8}
        color={on ? cream : 'currentColor'}
        roughness={0.46}
        taper={0.42}
      />
      <Paper d="M43 86L77 86L76 104Q73 108 68 109Q60 121 52 109L44 106Z" />
      <Ink d="M48 94L72 91 M49 102L71 99" width={3} color={cream} roughness={0.44} />
    </Sketch>
  )
}

function BinarySwitch() {
  return (
    <Sketch viewBox="0 0 152 74" shapeRendering="crispEdges">
      <path fill="currentColor" d="M8 3H144V9H150V65H144V71H8V65H2V9H8Z" />
      <path
        fill={cream}
        fillRule="evenodd"
        d="M38 23H43V47H50V51H30V47H38V30H32V26H38Z
      M103 23H119V27H123V47H119V51H103V47H99V27H103ZM105 28V46H117V28Z"
      />
      <g className="lw-bit">
        <path d="M10 11H73V63H10Z" />
        <path fill="currentColor" d="M31 28H35V46H31ZM40 28H44V46H40ZM49 28H53V46H49Z" />
      </g>
    </Sketch>
  )
}

export function SkySwitch({
  checked,
  onChange,
  label,
  variant = 'sky',
}: ToggleProps & { variant?: Variant<'SkySwitch'> }) {
  if (variant !== 'sky')
    return (
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        className={'lw lw-switch-' + variant}
        onClick={() => onChange(!checked)}
      >
        {variant === 'lamp' ? <Bulb on={checked} /> : <BinarySwitch />}
      </button>
    )
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      className="lw lw-sky"
      onClick={() => onChange(!checked)}
    >
      <Sketch viewBox="0 0 148 82" className="lw-fill">
        <Paper
          d={capsule}
          seed={22}
          color={checked ? cream : '#282824'}
          className="lw-switch-bg"
        />
        <Ink d={capsule} width={3.2} seed={22} />
        <g className="lw-cloud">
          <Paper d={cloud} color={cream} />
          <Ink d={cloud} width={2} roughness={0.48} />
        </g>
        <g className="lw-stars">
          <Paper
            color={cream}
            roughness={0.3}
            d="M75 30 Q84 30 86 20 Q86 29 94 31 Q85 32 84 40 Q83 32 75 30Z M100 49 Q109 48 110 39 Q110 48 118 49 Q111 51 109 59 Q109 50 100 49Z"
          />
          <Paper color={cream} d={oval(81, 54, 1.8) + oval(111, 27, 2)} roughness={0.35} />
        </g>
        <g className="lw-orb">
          <g className="lw-sun">
            <Paper d={oval(42, 41, 17.8, 18.6)} color={sun} seed={18} />
            <Ink d={oval(42, 41, 17.8, 18.6)} width={2.3} seed={18} roughness={0.6} />
            <Ink
              d="M42 14L42 19 M55 18L53 22 M65 28L61 30 M69 41L64 41 M65 55L61 52 M54 64L52 60 M41 68L41 63 M28 64L30 60 M19 54L23 52 M15 41L20 41 M19 27L23 30 M28 18L31 22"
              width={2.7}
              roughness={0.47}
              seed={5}
            />
          </g>
          <Paper
            className="lw-moon"
            d="M48 21 C35 42 55 53 62 50 C49 74 17 61 20 39 Q24 16 48 21Z"
            color={cream}
          />
        </g>
      </Sketch>
    </button>
  )
}

function Ruler({ x }: { x: number }) {
  const marks = Array.from({ length: 41 }, (_, i) => {
    const px = 10 + i * 5.7
    return 'M' + px + ' 36V' + (i % 10 === 0 ? 12 : i % 5 === 0 ? 18 : 26)
  }).join('')
  return (
    <>
      <Ink d="M8 36Q124 37 240 36" width={2.6} roughness={0.48} />
      <Ink d={marks} width={1.6} seed={27} roughness={0.35} />
      {[0, 50, 100].map((n) => (
        <text
          key={n}
          x={10 + n * 2.28}
          y="61"
          textAnchor="middle"
          className="lw-scale-label"
          fill="currentColor"
        >
          {n}
        </text>
      ))}
      <g transform={'translate(' + x + ' 36)'}>
        <Ink d="M0 -31V0" width={2.9} color="var(--lw-accent,#c55d3c)" roughness={0.42} />
        <g className="lw-knob">
          <Paper d="M-9 -34H9L0 -22Z" color={sun} />
          <Ink d="M-9 -34H9L0 -22Z" width={2.1} roughness={0.42} />
        </g>
      </g>
    </>
  )
}

const levels = [
  2, 3, 5, 4, 3, 6, 8, 5, 4, 2, 3, 5, 6, 8, 9, 6, 5, 3, 4, 5, 3, 4, 7, 8, 6, 4, 2, 3, 5, 3, 2,
  1, 3,
]
function Levels({ x }: { x: number }) {
  return (
    <g shapeRendering="crispEdges">
      {levels.map((h, i) => {
        const px = 10 + i * 7.125
        return (
          <path
            key={i}
            d={Array.from(
              { length: h },
              (_, j) => 'M' + (px - 2.5) + ' ' + (37 - h * 3 + j * 6) + 'h5v4h-5Z'
            ).join('')}
            fill="currentColor"
            opacity={px <= x ? 1 : 0.23}
          />
        )
      })}
      <g transform={'translate(' + x + ' 37)'}>
        <path d="M-1.5 -31H1.5V31H-1.5ZM-5 -34H5V-29H-5Z" fill="var(--lw-accent,#c55d3c)" />
      </g>
    </g>
  )
}

export function SpringSlider({
  value,
  onChange,
  label,
  variant = 'spring',
}: NumberProps & { variant?: Variant<'SpringSlider'> }) {
  const x = 10 + Math.max(0, Math.min(value, 100)) * 2.28
  const count = 5
  const pitch = (x - 10) / count
  const height = Math.min(1, value / 30)
  let spring = 'M10 37'
  for (let i = 0; variant === 'spring' && i < count; i++) {
    const base = 10 + i * pitch
    const a = height * [24, 32, 30, 26, 22][i]
    spring +=
      ' C' +
      (base + pitch * 0.43) +
      ' ' +
      (37 - a * 1.52) +
      ' ' +
      (base + pitch * 0.68) +
      ' ' +
      (37 + a * 1.65) +
      ' ' +
      (base + pitch) +
      ' 37'
  }
  return (
    <div className="lw lw-range">
      <Sketch viewBox="0 0 248 74" className="lw-fill">
        {variant === 'ruler' ? (
          <Ruler x={x} />
        ) : variant === 'levels' ? (
          <Levels x={x} />
        ) : (
          <>
            <Ink
              d={'M' + x + ' 37L238 37'}
              width={2.3}
              roughness={0.46}
              color="#282826"
              seed={1}
            />
            {value > 0 && <Ink d={spring} width={3.6} seed={10} roughness={0.72} />}
            <Ink d="M9 32L9 42 M239 32L239 42" width={2.7} roughness={0.5} />
            <g transform={'translate(' + x + ', 37)'}>
              <g className="lw-knob">
                <Paper d={oval(0, 0, 12.2, 12.6)} seed={30} color={cream} />
                <Ink d={oval(0, 0, 12.2, 12.6)} width={3.1} seed={30} roughness={0.67} />
              </g>
            </g>
          </>
        )}
      </Sketch>
      <output aria-hidden="true" style={{ left: 4 + value * 0.92 + '%' }}>
        {value}
      </output>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

const square = 'M7 4Q18 3 27 4 Q30 4 30 8 L29 27 Q29 30 26 30 L6 30 Q3 30 4 26 L4 7 Q4 4 7 4Z'

export function TickBox({ checked, onChange, label }: ToggleProps) {
  return (
    <label className="lw lw-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <Sketch viewBox="0 0 35 35">
        <Paper d={square} color={cream} seed={4} roughness={0.65} />
        <Ink d={square} seed={4} width={2.4} roughness={0.6} />
        <Ink
          className="lw-tick"
          mode="line"
          width={3.5}
          d="M10 16L16 23Q24 10 34 3"
          pathLength={1}
          seed={7}
        />
      </Sketch>
      <span>
        {label}
        <Sketch viewBox="0 0 100 12" preserveAspectRatio="none">
          <Ink mode="line" pathLength="1" width={2.4} d="M1 9Q15 3 99 4" seed={3} />
        </Sketch>
      </span>
    </label>
  )
}

export function Stepper({
  value,
  onChange,
  label,
  min = 0,
  max = 99,
}: NumberProps & { min?: number; max?: number }) {
  return (
    <div className="lw lw-stepper" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={'Decrease ' + label}
      >
        <Sketch viewBox="0 0 48 48">
          <Paper d={oval(24, 24, 21)} seed={5} color={cream} />
          <Ink d={oval(24, 24, 21) + 'M15 24L33 24'} width={2.6} roughness={0.72} seed={5} />
        </Sketch>
      </button>
      <output aria-live="polite">
        <span key={value}>{value}</span>
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={'Increase ' + label}
      >
        <Sketch viewBox="0 0 48 48">
          <Paper d={oval(24, 24, 21)} seed={15} color={cream} />
          <Ink
            d={oval(24, 24, 21) + 'M15 24L33 24 M24 15L24 33'}
            width={2.6}
            roughness={0.72}
            seed={15}
          />
        </Sketch>
      </button>
    </div>
  )
}

export function TextField({
  value,
  onChange,
  label,
  placeholder = 'Type here',
}: {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const rect =
    'M12 4Q129 5 228 4Q237 4 237 13 L236 44Q236 52 228 52L12 53Q4 53 4 45L4 13 Q4 4 12 4Z'
  return (
    <div className="lw lw-field">
      <Sketch viewBox="0 0 242 57" className="lw-fill" preserveAspectRatio="none">
        <Paper d={rect} seed={22} color={cream} />
        <Ink d={rect} width={2.5} seed={22} />
      </Sketch>
      <input
        ref={input}
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear input"
          onClick={() => {
            onChange('')
            input.current?.focus()
          }}
        >
          <Sketch viewBox="0 0 24 24">
            <Ink width={2.4} d="M6 6 L18 18 M18 6 L6 18" />
          </Sketch>
        </button>
      )}
    </div>
  )
}
