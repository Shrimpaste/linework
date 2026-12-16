import { useEffect, useId, useRef, useState } from 'react'
import { Ink, Paper, Sketch } from './Ink'
import { oval, smoothPath } from './pen'
import type { Point } from './pen'

const cream = 'var(--lw-paper, #faf9f5)'
const accent = 'var(--lw-accent, #cc6040)'
const heart = 'M53 84C43 76 9 54 9 31C9 8 40 2 52 27C66 -1 97 11 96 34C94 53 68 76 53 84Z'

export function Heart({ checked, onChange, label = 'Favorite' }: {
  checked: boolean; onChange: (checked: boolean) => void; label?: string
}) {
  return <button className="lw lw-heart" type="button" aria-label={label} aria-pressed={checked} onClick={() => onChange(!checked)}>
    <Sketch viewBox="0 0 106 96">
      <g className="lw-heart-shape">
        <Paper d={heart} color={checked ? accent : cream} width={4} seed={17} />
        <Ink d={heart} width={4.25} seed={17} />
        <Ink d="M23 34Q22 26 30 24" color={checked ? cream : 'currentColor'} width={3.3} seed={8} />
      </g>
      <Ink className="lw-heart-burst" d="M19 -6L11 -17 M49 2L49 -20 M82 -4L93 -18 M1 13 L-13 3 M105 12L121 1 M111 41L122 43 M-3 41L-15 44" width={4} seed={6} />
    </Sketch>
  </button>
}

function petals(n: number) {
  const pts: Point[] = Array.from({length: n * 10 + 1}, (_, i) => {
    const t = (i * Math.PI * 2) / (n*10)
    const r = 31 + 17 * Math.sin(n*t)
    return [60 + r * Math.cos(t), 60 + r * Math.sin(t)]
  })
  return smoothPath(pts.slice(0,-1),true)
}
const rosette = petals(10)

export function Rosette({ label = 'Loading', paused = false }: { label?: string; paused?: boolean }) {
  return <span role="status" aria-label={label} className="lw lw-loading" data-paused={paused}>
    <Sketch viewBox="0 0 120 120">
      <Ink d={rosette} seed={5} width={3.9} />
      <Paper d={oval(60,60,7.5,8)} color="currentColor" />
    </Sketch>
  </span>
}

const star = 'M23 4 L29 17 L43 18 L32 28 L35 42 L23 34 L10 41 L13 27 L3 17 L17 16 Z'
export function Rating({ value, onChange, label = 'Rating' }: {
  value: number; onChange: (v: number) => void; label?: string
}) {
  const [preview,setPreview] = useState(0)
  const name = useId()
  return <div className="lw lw-rating" role="radiogroup" aria-label={label} onPointerLeave={() => setPreview(0)}>
    {[1,2,3,4,5].map(n => <label key={n} onPointerEnter={e => { if (e.pointerType !== 'touch') setPreview(n) }}>
      <input type="radio" name={name} value={n} checked={value === n} aria-label={n + ' of 5'}
        onChange={() => { onChange(n); setPreview(0) }} />
      <Sketch viewBox="0 0 46 46">
        <Paper d={star} color={(preview || value) >= n ? '#efa94f' : cream} roughness={.6} seed={n*10} />
        <Ink d={star} width={2.55} roughness={.68} seed={n*10} />
      </Sketch>
    </label>)}
  </div>
}

const progress = 'M20 5L215 5C235 5 235 34 215 34L20 34C-1 34 0 5 20 5Z'
const hatch = Array.from({length: 39}, (_, i) => 'M' + (i * 6) + ' 30L' + (i * 6 + 11) + ' 9').join('')
export function Progress({ value, label = 'Progress' }: { value: number; label?: string }) {
  const pct = Math.max(0,Math.min(100,Math.round(value)))
  const id = 'bar' + useId().replaceAll(':','')
  return <div className="lw lw-progress" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
    <Sketch viewBox="0 0 235 39">
      <defs><clipPath id={id}><rect x="8" y="9" width="219" height="21" rx="11"/></clipPath></defs>
      <Paper d={progress} color={cream} seed={32} />
      <Ink d={progress} width={2.65} seed={32} roughness={.84} />
      <g clipPath={'url(#' + id + ')'}>
        <g className="lw-bar" style={{ clipPath: 'inset(0 '+ (100-pct) +'% 0 0)' }}>
          <Ink d={hatch} width={4.1} roughness={.76} seed={13} taper={0} />
        </g>
      </g>
    </Sketch>
    <span>{pct}%</span>
  </div>
}

export function Segments({ options, value, onChange, label }: {
  options: string[]; value: string; onChange: (value: string) => void; label: string
}) {
  const name = useId()
  const selected = Math.max(0,options.indexOf(value))
  return <div className="lw lw-segments" role="radiogroup" aria-label={label}>
    <Sketch className="lw-scribble" style={{width: 100/options.length + '%', transform: 'translateX('+selected*100+'%)'}} viewBox="0 0 98 52" preserveAspectRatio="none">
      <Ink width={2.55} seed={14} d="M75 9C39 -3 0 13 6 34C13 58 97 48 93 23C90 8 63 4 49 5" />
    </Sketch>
    {options.map(text => <label key={text}>
      <input type="radio" name={name} checked={text === value} onChange={() => onChange(text)} />
      <span>{text}</span>
    </label>)}
  </div>
}

export function SwatchSelect({ options, value, onChange, label }: {
  options: Record<string, string>; value: string; onChange: (value: string) => void; label: string
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const names = Object.keys(options)
  const [cursor,setCursor] = useState(0)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const close = (ev: PointerEvent) => { if (!root.current?.contains(ev.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])
  function choose(key: string) {
    if (key in options) onChange(key)
    setOpen(false)
    trigger.current?.focus({preventScroll:true})
  }
  function chip(key: string) {
    return <><Sketch viewBox="0 0 30 30"><Paper d={oval(15,15,10.5,11)} color={options[key]} seed={3} /></Sketch>{key}</>
  }
  const frame = 'M12 5L170 4 Q177 4 177 12L176 44Q176 51 168 51L11 51 Q4 51 4 43 L4 12 Q4 5 12 5Z'
  return <div className="lw lw-select" ref={root} onBlur={ev => {
    if (!ev.currentTarget.contains(ev.relatedTarget)) setOpen(false)
  }}>
    <button type="button" ref={trigger} role="combobox" aria-label={label}
      aria-expanded={open} aria-controls={id} aria-activedescendant={open ? id + cursor : undefined}
      onClick={() => { setCursor(names.indexOf(value)); setOpen(!open) }}
      onKeyDown={ev => {
        const k = ev.key
        if (k === 'Escape' && open) {
          ev.stopPropagation()
          ev.preventDefault()
          setOpen(false)
        } else if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End') {
          ev.preventDefault()
          setCursor(k === 'Home' ? 0 : k === 'End' ? names.length - 1 : ((open ? cursor : names.indexOf(value)) + (k === 'ArrowUp' ? -1 : 1) + names.length) % names.length)
          setOpen(true)
        } else if (open && (k === 'Enter' || k === ' ')) {
          ev.preventDefault()
          choose(names[cursor])
        } else if (k.length === 1 && /[a-z]/i.test(k)) {
          const index = names.findIndex(name => name.toLowerCase().startsWith(k.toLowerCase()))
          if (index >= 0) { setOpen(true); setCursor(index) }
        }
      }}>
      <Sketch className="lw-fill" viewBox="0 0 181 56" preserveAspectRatio="none">
        <Paper d={frame} color={cream} seed={30} />
        <Ink d={frame} width={2.45} seed={30} />
      </Sketch>
      <span>{chip(value)}</span>
      <Sketch className="lw-caret" viewBox="0 0 24 24"><Ink width={2.6} d="M4 9L12 16L20 9" roughness={.6}/></Sketch>
    </button>
    <div hidden={!open} role="listbox" id={id} aria-label={label} className="lw-options">
      {names.map((key,i) => <div key={key} role="option" id={id+i} aria-selected={key===value} data-focused={i===cursor}
        onPointerMove={() => setCursor(i)} onMouseDown={e => e.preventDefault()} onClick={() => choose(key)}>{chip(key)}</div>)}
    </div>
  </div>
}
