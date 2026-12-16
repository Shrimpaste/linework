// Every plate has a specific paper stock. The dark stock also backs the console.
export const palettes = {
  indigo: {
    name: 'Indigo',
    paper: '#f9f8f1',
    ink: '#191d25',
    accent: '#354db3',
    light: '#aebcfc',
    signal: '#d8e77c',
    pink: '#db7972',
    leaf: '#408474',
    mist: '#b2bbeb',
    plates: [
      '#bec7f1',
      '#dee99e',
      '#eec7b9',
      '#e7e5da',
      '#232631',
      '#c3ded7',
      '#ddd7ed',
      '#a7b5f0',
      '#f0d598',
      '#bcd9e6',
      '#ead0d4',
      '#d9e5bc',
      '#cedcb1',
      '#c5ccef',
      '#edc4aa',
      '#e5d7c7',
      '#bed7ce',
      '#dcd1e2',
    ],
  },
  pine: {
    name: 'Pine',
    paper: '#faf7ee',
    ink: '#17211f',
    accent: '#226551',
    light: '#a6daca',
    signal: '#edba55',
    pink: '#cb6951',
    leaf: '#697497',
    mist: '#96c2b5',
    plates: [
      '#aed1c5',
      '#eed497',
      '#c6c9e1',
      '#eae2d5',
      '#1b2c28',
      '#e6c5b1',
      '#dfd6c6',
      '#92beb0',
      '#e1c1b9',
      '#bfd7da',
      '#edd5c3',
      '#d1debb',
      '#c6c9e1',
      '#b5d5c9',
      '#ecd6a1',
      '#dcd2c1',
      '#cad1ac',
      '#dcc2bb',
    ],
  },
  clay: {
    name: 'Clay',
    paper: '#faf9f5',
    ink: '#191917',
    accent: '#c55d3c',
    light: '#eda385',
    signal: '#d97757',
    pink: '#b44e63',
    leaf: '#568778',
    mist: '#a7a5d1',
    plates: [
      '#efc5af',
      '#c2d5cf',
      '#cecee6',
      '#e9e4db',
      '#22221f',
      '#e5dfc6',
      '#e6dfd1',
      '#e69c7e',
      '#e8dbab',
      '#c7d6e4',
      '#e7d1cc',
      '#d3dac1',
      '#d0c9df',
      '#eac6ab',
      '#c7d9d5',
      '#e6d4b8',
      '#cccfbd',
      '#d4c9da',
    ],
  },
} as const
export type Palette = keyof typeof palettes
export type Color = 'ink' | 'paper' | 'accent' | 'signal' | 'pink' | 'leaf' | 'mist'
export const paletteKeys = ['clay', 'pine', 'indigo'] as const
export const toneNames: Record<Color, string> = {
  ink: 'Black',
  paper: 'Paper',
  accent: 'Accent',
  signal: 'Highlight',
  pink: 'Rose',
  leaf: 'Leaf',
  mist: 'Mist',
}

export function paletteFromUrl(): Palette | undefined {
  const name = new URLSearchParams(location.search).get('ink') as Palette | null
  if (name && Object.hasOwn(palettes, name)) return name
}
export function getPalette(): Palette {
  const url = paletteFromUrl()
  if (url) return url
  try {
    const saved = localStorage.getItem('linework-palette')
    if (saved && Object.hasOwn(palettes, saved)) return saved as Palette
  } catch {
    /* Persistence is optional. */
  }
  return 'clay'
}
export function setPalette(name: Palette) {
  const palette = palettes[name]
  const root = document.documentElement
  root.dataset.palette = name
  for (const key of [...(Object.keys(toneNames) as Color[]), 'light' as const]) {
    root.style.setProperty('--' + key, palette[key])
  }
  palette.plates.forEach((color, i) => root.style.setProperty('--stock-' + i, color))
  root.style.setProperty('--coal', palette.plates[4])
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', palette.paper)
}
