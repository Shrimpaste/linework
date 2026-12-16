import { useEffect, useRef, useState } from 'react'
import { Ink, Paper, Sketch } from './Ink'
import { oval } from './pen'

const cream = 'var(--lw-paper, #faf9f5)'
const sun = 'var(--lw-sun, #d97757)'

type ToggleProps = { checked: boolean; onChange: (checked: boolean) => void; label: string }
type NumberProps = { value: number; onChange: (value: number) => void; label: string }

export function SendButton({
  label = 'Send',
  done = 'Sent',
  onSend,
}: {
  label?: string
  done?: string
  onSend?: () => void
}) {
  const [sent, setSent] = useState(false)
  useEffect(() => {
    if (!sent) return
    const timer = setTimeout(() => setSent(false), 1700)
    return () => clearTimeout(timer)
  }, [sent])
  const box =
    'M13 5 Q58 3 124 5 Q133 5 133 14 L132 48 Q131 57 123 57 L13 58 Q5 58 5 50 L4 14 Q4 5 13 5Z'
  return (
    <button
      type="button"
      className="lw lw-send"
      data-sent={sent}
      onClick={() => {
        if (!sent) {
          setSent(true)
          onSend?.()
        }
      }}
    >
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

export function SkySwitch({ checked, onChange, label }: ToggleProps) {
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

export function SpringSlider({ value, onChange, label }: NumberProps) {
  const x = 10 + Math.max(0, Math.min(value, 100)) * 2.28
  const count = 5
  const pitch = (x - 10) / count
  const height = Math.min(1, value / 30)
  let spring = 'M10 37'
  for (let i = 0; i < count; i++) {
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
