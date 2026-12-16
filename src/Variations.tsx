import { createContext, useContext, useId, useState } from 'react'
import type { ReactNode } from 'react'
import type { ExampleId } from './examples'
import type { Variant, VariantId } from './kit/variants'
import { choices } from './examples'
import './variations.css'

// A miniature of each drawing doubles as its selector. Keep the thumbnails
// still, so the selected component is the only moving subject on the plate.
const marks: Record<Variant<VariantId>, string> = {
  rays: 'M13 2Q11 6 12 8 M21 9L16 10 M19 20L15 15 M11 22L12 17 M2 16L8 14 M4 5L9 9',
  circle: 'M12 3C21 2 24 15 17 20C9 25 0 17 4 8',
  dots: 'M4 12h.1M12 12h.1M20 12h.1',
  wave: 'M1 12C7 -5 9 29 15 13Q19 3 23 12',
  orbit: 'M6 14A7 7 0 1 1 7 16M18 7C31 4 10 22 2 18Q0 16 6 12',
  pixels: 'M2 2h5v5H2zM10 2h5v5h-5zM18 2h4v4h-4zM18 10h3v3h-3zM2 10h5v5H2zM3 18h3v3H3z',
  paper: 'M3 6H21V18H3Z M8 12H16M13 9L16 12L13 15',
  post: 'M2 5L22 5L22 19L2 19ZM2 6L12 14L22 6',
  terminal: 'M4 5L11 12L4 19M12 19H21',
  sky: 'M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
  lamp: 'M9 16C9 13 5 13 5 9a7 7 0 1 1 14 0C19 13 15 13 15 16ZM9 19H15 M11 22H13',
  binary: 'M3 9A3 3 0 0 1 9 9V15A3 3 0 0 1 3 15ZM15 9L18 6V18M15 18H21',
  spring: 'M1 12Q3 1 5 12T9 12T13 12T17 12T21 12',
  ruler: 'M2 6V18H22V6H2ZM7 6V10M12 6V13M17 6V10',
  levels: 'M3 18V13M9 18V6M15 18V9M21 18V3',
  heart: 'M12 20C-7 8 6 -1 12 8C18 -1 31 8 12 20Z',
  bookmark: 'M6 3H18V21L12 16L6 21Z',
  star: 'M12 2L15 9L22 9L17 14L18 21L12 17L6 21L7 14L2 9L9 9Z',
  hatch: 'M2 9H22V16H2ZM4 16L8 9M9 16L13 9',
  dial: 'M4 17C-3 1 25 -3 21 16Q17 22 10 21M12 12L15 7',
  blocks: 'M3 8H7V16H3ZM11 8H15V16H11ZM19 8H22V16H19Z',
}

type Selection = Partial<Record<ExampleId, number>>
type Controls = {
  selection: Selection
  select: (id: ExampleId, n: number) => void
  clear: () => void
}

const Drawings = createContext<Controls | null>(null)

export function Variations({ children }: { children: ReactNode }) {
  const [selection, set] = useState<Selection>({})
  const select = (id: ExampleId, n: number) =>
    set((prev) => (prev[id] === n ? prev : { ...prev, [id]: n }))
  return (
    <Drawings.Provider value={{ selection, select, clear: () => set({}) }}>
      {children}
    </Drawings.Provider>
  )
}

export function useVariations() {
  return useContext(Drawings)!
}

export function StyleStrip({ id, label }: { id: ExampleId; label: string }) {
  const { selection, select } = useVariations()
  const group = useId()
  const items = choices(id)
  if (!items.length) return null
  return (
    <div className="style-strip" role="radiogroup" aria-label={label + ' style'}>
      {items.map((key, i) => {
        const name = key[0].toUpperCase() + key.slice(1)
        return (
          <label title={name} key={key}>
            <input
              type="radio"
              name={group}
              value={key}
              aria-label={name}
              checked={(selection[id] ?? 0) === i}
              onChange={() => select(id, i)}
            />
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
              <path
                d={marks[key as Variant<VariantId>]}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={key === 'pixels' ? 'currentColor' : 'none'}
                stroke={key === 'pixels' ? 'none' : 'currentColor'}
                strokeWidth={key === 'dots' ? 4 : 2}
              />
            </svg>
          </label>
        )
      })}
    </div>
  )
}
