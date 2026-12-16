import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Ink, Sketch } from './Ink'
import { Icon } from './icons'

type Option<T> = { value: T; label: string; icon?: ReactNode }
export type PickerProps<T extends string | number> = {
  label: string
  value: T
  onChange: (value: T) => void
  options: Option<T>[]
  className?: string
  menuClass?: string
  align?: 'start' | 'center' | 'end'
  children?: ReactNode
  inline?: boolean
}

/** The trigger retains keyboard focus. A manual popover can escape a
 * scrolling sidebar, clipped window, or card without losing its theme. */
export function Picker<T extends string | number>({
  label,
  value,
  onChange,
  options,
  className = '',
  menuClass = '',
  align = 'start',
  children,
  inline = false,
}: PickerProps<T>) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [open, toggle] = useState(false)
  const [cursor, point] = useState(0)
  const selected = options.findIndex((o) => o.value === value)
  const current = options[selected]
  const typed = useRef({ text: '', at: 0 })
  const reveal = (n: number) => {
    point(n)
    toggle(true)
  }
  const choose = (index: number) => {
    const item = options[index]
    toggle(false)
    trigger.current?.focus({ preventScroll: true })
    if (item) onChange(item.value)
  }
  useLayoutEffect(() => {
    const button = trigger.current
    const box = menu.current
    if (!open || !box || !button) return
    if (!inline) box.showPopover?.()
    const place = () => {
      if (inline) return
      const rect = button.getBoundingClientRect()
      const width = document.documentElement.clientWidth
      const height = window.innerHeight
      const margin = 10,
        gap = 6
      if (!rect.width || rect.top >= height || rect.bottom <= 0) {
        toggle(false)
        return
      }
      box.style.minWidth = Math.min(rect.width, width - 2 * margin) + 'px'
      const above = rect.top - margin - gap,
        below = height - rect.bottom - margin - gap
      const up = below < box.scrollHeight + 2 && above > below
      box.dataset.side = up ? 'above' : 'below'
      box.style.maxHeight = Math.max(40, Math.min(384, up ? above : below)) + 'px'
      const x =
        align === 'start'
          ? rect.left
          : align === 'end'
            ? rect.right - box.offsetWidth
            : rect.left + (rect.width - box.offsetWidth) / 2
      box.style.left =
        Math.round(Math.min(width - margin - box.offsetWidth, Math.max(margin, x))) + 'px'
      box.style.top =
        Math.round(up ? rect.top - gap - box.offsetHeight : rect.bottom + gap) + 'px'
    }
    const outside = (e: Event) => {
      const el = e.target as Node
      if (!box.contains(el) && !button.contains(el)) toggle(false)
    }
    place()
    const observer = new ResizeObserver(place)
    if (!inline) {
      observer.observe(button)
      observer.observe(box)
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
      if (box.isConnected && box.hidePopover && box.matches(':popover-open'))
        box.hidePopover()
    }
  }, [open, align, inline])
  useLayoutEffect(() => {
    if (!open || !menu.current || inline) return
    const box = menu.current,
      row = box.children[cursor] as HTMLElement
    if (!row) return
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - 4
    if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight + 4
  }, [open, cursor, inline])
  const keyboard = (ev: KeyboardEvent<HTMLButtonElement>) => {
    const k = ev.key,
      count = options.length
    if (ev.metaKey || ev.ctrlKey || !count) return
    if (k === 'Tab') {
      toggle(false)
      return
    }
    if (k === 'Escape' && open) toggle(false)
    else if (k === 'Enter' || k === ' ') open ? choose(cursor) : reveal(Math.max(0, selected))
    else if (k === 'ArrowUp' || k === 'ArrowDown')
      reveal(
        open ? (cursor + (k === 'ArrowUp' ? -1 : 1) + count) % count : Math.max(0, selected)
      )
    else if (k === 'Home' || k === 'End') reveal(k === 'Home' ? 0 : count - 1)
    else if (k.length === 1 && /[a-z0-9]/i.test(k)) {
      const now = performance.now()
      const prefix =
        (now - typed.current.at < 700 ? typed.current.text : '') + k.toLowerCase()
      const find = (s: string) =>
        options.findIndex((o) => o.label.toLowerCase().startsWith(s))
      const text = find(prefix) >= 0 ? prefix : k.toLowerCase()
      typed.current = { text, at: now }
      const i = find(text)
      if (i >= 0) reveal(i)
    } else return
    ev.stopPropagation()
    ev.preventDefault()
  }

  const list = (
    <div
      ref={menu}
      role="listbox"
      aria-label={label}
      id={id}
      popover={inline ? undefined : 'manual'}
      className={'lw-picker-list ' + menuClass}
    >
      {options.map((o, i) => (
        <div
          key={o.value}
          id={id + '-' + i}
          role="option"
          aria-selected={i === selected}
          data-focused={cursor === i}
          onMouseDown={(ev) => ev.preventDefault()}
          onPointerMove={(e) => {
            if (e.pointerType !== 'touch') point(i)
          }}
          onClick={() => choose(i)}
        >
          {o.icon && (
            <span className="lw-option-mark" aria-hidden="true">
              {o.icon}
            </span>
          )}
          <span className="lw-option-text">{o.label}</span>
          <Sketch viewBox="0 0 23 19" className="lw-option-tick">
            {i === selected && (
              <Ink d="M3 9Q7 12 9 16Q14 8 20 3" width={2.5} seed={8} roughness={0.42} still />
            )}
          </Sketch>
        </div>
      ))}
    </div>
  )
  return (
    <>
      <button
        type="button"
        role="combobox"
        className={'lw-picker ' + className}
        ref={trigger}
        aria-label={label}
        aria-controls={open ? id : undefined}
        aria-expanded={open}
        disabled={!options.length}
        aria-activedescendant={open ? id + '-' + cursor : undefined}
        aria-haspopup="listbox"
        onKeyDown={keyboard}
        onClick={() => (open ? toggle(false) : reveal(Math.max(0, selected)))}
      >
        {children ?? (
          <>
            <span>{current?.label ?? label}</span>
            <Icon name="down" size={14} className="lw-twist" />
          </>
        )}
      </button>
      {inline ? (
        <div className="lw-picker-slot" inert={!open} aria-hidden={!open} data-open={open}>
          <div className="lw-picker-cut">{list}</div>
        </div>
      ) : (
        open && list
      )}
    </>
  )
}
