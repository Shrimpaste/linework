import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from './kit/icons'
import { paletteKeys, palettes, setPalette } from './palettes'
import type { Palette } from './palettes'

function Swatches({ name }: { name: Palette }) {
  const p = palettes[name]
  return (
    <span aria-hidden="true" className="palette-dots">
      {[p.accent, p.signal, p.mist].map((color) => (
        <i key={color} style={{ backgroundColor: color }} />
      ))}
    </span>
  )
}
export function PaletteMenu({
  value,
  change,
}: {
  value: Palette
  change: (key: Palette) => void
}) {
  const [open, show] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const outside = (ev: Event) => {
      if (!root.current?.contains(ev.target as Node)) show(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  function select(name: Palette) {
    setPalette(name)
    change(name)
    try {
      localStorage.setItem('linework-palette', name)
    } catch {
      /* Optional. */
    }
    const url = new URL(location.href)
    url.searchParams.set('ink', name)
    window.history.replaceState(window.history.state, '', url)
    show(false)
    trigger.current?.focus({ preventScroll: true })
  }
  return (
    <div
      className="palette-menu"
      ref={root}
      onKeyDown={(ev) => {
        if (ev.key === 'Escape' && open) {
          show(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        className="palette-trigger"
        ref={trigger}
        aria-expanded={open}
        aria-controls={id}
        aria-label={'Palette, ' + palettes[value].name}
        title="Palette"
        onClick={() => show(!open)}
      >
        <Swatches name={value} />
      </button>
      <div id={id} className="palette-list" hidden={!open} role="group" aria-label="Palette">
        {paletteKeys.map((key) => (
          <button key={key} aria-pressed={key === value} onClick={() => select(key)}>
            <Swatches name={key} />
            {palettes[key].name}
            {key === value && <Icon name="check" size={15} />}
          </button>
        ))}
      </div>
    </div>
  )
}
