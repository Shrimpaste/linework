import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import { Icon } from './icons'
import { useReducedMotion } from './Ink'

type SplitProps = {
  value: number
  onChange: (position: number) => void
  before: ReactNode
  after: ReactNode
  label?: string
}

/** Panels always share the full coordinate space. Only the clipping changes. */
export function SplitView({ before, after, value, onChange, label = 'Compare' }: SplitProps) {
  const host = useRef<HTMLDivElement>(null)
  const position = Math.min(100, Math.max(0, value))
  const move = (ev: PointerEvent) => {
    if (!host.current) return
    const box = host.current.getBoundingClientRect()
    onChange(Math.round(100 * Math.min(1, Math.max(0, (ev.clientX - box.left) / box.width))))
  }
  return (
    <div
      className="lw-split"
      ref={host}
      style={{ '--seam': position + '%' } as CSSProperties}
    >
      <div className="lw-split-left">{before}</div>
      <div className="lw-split-right">{after}</div>
      <div
        className="lw-divider"
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={position}
        aria-valuetext={position + '%'}
        aria-label={label}
        onPointerDown={(ev) => {
          if (ev.button !== 0) return
          ev.currentTarget.setPointerCapture(ev.pointerId)
          move(ev)
        }}
        onPointerMove={(ev) => {
          if (ev.currentTarget.hasPointerCapture(ev.pointerId)) move(ev)
        }}
        onKeyDown={(ev) => {
          const step = ev.shiftKey ? 10 : 2
          const actions: Record<string, number> = {
            ArrowLeft: -step,
            ArrowDown: -step,
            ArrowUp: step,
            ArrowRight: step,
            Home: -100,
            End: 100,
          }
          if (!Object.hasOwn(actions, ev.key)) return
          ev.preventDefault()
          onChange(Math.min(100, Math.max(0, position + actions[ev.key])))
        }}
      >
        <span>
          <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
            <path
              d="M7 4 3 8l4 4M13 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </div>
  )
}

type FrameStripProps = {
  count: number
  value: number
  onChange: (frame: number) => void
  renderFrame?: (frame: number) => ReactNode
  label?: string
}

export function FrameStrip({
  count,
  value,
  onChange,
  renderFrame,
  label = 'Frames',
}: FrameStripProps) {
  const group = useId()
  return (
    <div className="lw-frames" role="radiogroup" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <label key={i} data-selected={value === i}>
          <input
            type="radio"
            checked={value === i}
            name={group}
            onChange={() => onChange(i)}
            aria-label={'Frame ' + (i + 1)}
          />
          {renderFrame?.(i)}
          <span>{String(i + 1).padStart(2, '0')}</span>
        </label>
      ))}
    </div>
  )
}

type PaneProps = {
  title: string
  children: ReactNode
  onClose?: () => void
  width?: number
  initialPosition?: { x: number; y: number }
  initialAlign?: 'center' | 'right'
}

/** Place inside a positioned parent. The title bar is both a drag handle
 * and a keyboard target for moving the window without a pointer. */
export function FloatingWindow({
  title,
  children,
  onClose,
  width = 330,
  initialPosition,
  initialAlign = 'center',
}: PaneProps) {
  const windowRef = useRef<HTMLDivElement>(null)
  const delta = useRef<{ x: number; y: number } | null>(null)
  const position = useRef(initialPosition)
  const [expanded, setExpanded] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const reduced = useReducedMotion()
  const titleId = useId()
  const contentId = useId()
  const animation = useRef<Animation | null>(null)
  const from = useRef<Keyframe | null>(null)

  // Only animate the window bounds. Text and strokes stay at their natural scale.
  const measure = (node: HTMLElement): Keyframe => ({
    left: node.offsetLeft + 'px',
    top: node.offsetTop + 'px',
    width: node.offsetWidth + 'px',
    height: node.offsetHeight + 'px',
  })
  function place(x?: number, y?: number) {
    const win = windowRef.current,
      host = win?.parentElement
    if (!win || !host || !host.clientWidth || !host.clientHeight) return
    const w = host.clientWidth - win.offsetWidth,
      h = host.clientHeight - win.offsetHeight
    const fit = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)))
    if (x !== undefined && y !== undefined) position.current = { x: fit(x, w), y: fit(y, h) }
    const left = position.current?.x ?? (initialAlign === 'right' ? w : w / 2)
    const top = position.current?.y ?? h / 2
    win.style.left = (expanded ? 0 : fit(left, w)) + 'px'
    win.style.top = (expanded ? 0 : fit(top, h)) + 'px'
  }
  function change(action: 'size' | 'fold') {
    const node = windowRef.current!
    from.current = measure(node)
    animation.current?.cancel()
    animation.current = null
    if (action === 'fold') {
      // Hold the title bar in place while folding. Maximized windows reopen
      // maximized and dragged windows keep their original coordinates.
      if (!expanded && !minimized && !position.current) {
        position.current = { x: node.offsetLeft, y: node.offsetTop }
      }
      setMinimized(!minimized)
    } else {
      setExpanded(!expanded)
      setMinimized(false)
    }
  }
  useLayoutEffect(() => {
    const win = windowRef.current
    if (!win?.parentElement) return
    const sync = () => {
      if (!animation.current) place()
    }
    sync()
    const start = from.current
    from.current = null
    if (start && !reduced && typeof win.animate === 'function') {
      const next = measure(win)
      const fx = win.animate([start, next], {
        duration: start.width === next.width ? 235 : 320,
        easing: 'cubic-bezier(.22,.78,.21,1)',
      })
      animation.current = fx
      fx.onfinish = () => {
        if (animation.current !== fx) return
        animation.current = null
        sync()
      }
    }
    const observer = new ResizeObserver(sync)
    observer.observe(win.parentElement)
    observer.observe(win)
    return () => {
      observer.disconnect()
      animation.current?.cancel()
      animation.current = null
    }
  }, [expanded, minimized, reduced, width, initialAlign])
  return (
    <div
      ref={windowRef}
      className="lw-window"
      role="region"
      aria-labelledby={titleId}
      data-expanded={expanded}
      data-minimized={minimized}
      style={{ width: expanded ? '100%' : width }}
    >
      <div className="lw-window-bar">
        <div
          className="lw-handle"
          id={titleId}
          role="group"
          tabIndex={0}
          aria-label={title + ' — drag or use arrow keys to move'}
          onPointerDown={(e) => {
            if (e.button !== 0 || expanded) return
            const w = windowRef.current!
            animation.current?.finish()
            delta.current = { x: e.clientX - w.offsetLeft, y: e.clientY - w.offsetTop }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!delta.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return
            place(e.clientX - delta.current.x, e.clientY - delta.current.y)
          }}
          onLostPointerCapture={() => {
            delta.current = null
          }}
          onKeyDown={(e) => {
            if (expanded || !e.key.startsWith('Arrow')) return
            e.preventDefault()
            animation.current?.finish()
            const w = windowRef.current!,
              step = e.shiftKey ? 30 : 8
            place(
              w.offsetLeft + step * (+(e.key === 'ArrowRight') - +(e.key === 'ArrowLeft')),
              w.offsetTop + step * (+(e.key === 'ArrowDown') - +(e.key === 'ArrowUp'))
            )
          }}
        >
          <svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true">
            <path
              d="M1 1h2v2H1zM5 1h2v2H5zM1 6h2v2H1zM5 6h2v2H5zM1 11h2v2H1zM5 11h2v2H5z"
              fill="currentColor"
            />
          </svg>
          <span>{title}</span>
        </div>
        <button
          type="button"
          aria-label={minimized ? 'Restore' : 'Minimize'}
          aria-expanded={!minimized}
          aria-controls={contentId}
          onClick={() => change('fold')}
        >
          <Icon name={minimized ? 'down' : 'minus'} size={15} />
        </button>
        <button
          type="button"
          aria-label={expanded ? 'Restore size' : 'Maximize'}
          onClick={() => change('size')}
        >
          <Icon name={expanded ? 'copy' : 'expand'} size={14} />
        </button>
        {onClose && (
          <button type="button" aria-label="Close window" onClick={onClose}>
            <Icon name="close" size={15} />
          </button>
        )}
      </div>
      <div
        className="lw-window-content"
        id={contentId}
        inert={minimized}
        aria-hidden={minimized}
      >
        {children}
      </div>
    </div>
  )
}
