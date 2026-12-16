import { makePen, oval, poses, smoothPath } from './pen.ts'
import type { Point } from './pen.ts'
import type { Variant } from './variants.ts'

type Style = Variant<'Loader'>
type Drawing = {
  ink: string
  turn?: number
  paper?: string
  front?: string
  near?: string
  far?: string
}
const tau = 2 * Math.PI

// One breath advances one spoke. The closer the tips draw together, the
// further the drawing turns between exposures. The paper never scales.
const exposure = [
  [1, 0],
  [0.94, 4],
  [0.73, 9],
  [0.43, 15],
  [0.14, 22],
  [0, 30],
  [0.09, 39],
  [0.38, 46],
  [0.7, 52],
  [0.91, 57],
]
// Direction, bow and reach of the six hand strokes.
const rays = [
  [-81, 2.3, 1],
  [-19, 0.9, -0.6],
  [39, 2.4, -1],
  [101, 1.2, 0.8],
  [159, 2, -1.4],
  [221, 1.6, 0.6],
]

function burst(step: number): string {
  const [open] = exposure[step]
  const path = rays
    .map(([angle, bow, reach]) => {
      const t = (angle * tau) / 360
      const point = (x: number, y: number) =>
        [50 + x * Math.cos(t) - y * Math.sin(t), 50 + x * Math.sin(t) + y * Math.cos(t)].join(
          ' '
        )
      const start = 10 + 6 * open
      const end = 25 + 14 * open + reach
      return (
        'M' +
        point(start, 0) +
        'Q' +
        point((start + end) / 2, 2 - bow * 2) +
        ' ' +
        point(end, 4)
      )
    })
    .join('')
  return makePen(path, {
    width: 7.35 - open,
    roughness: 0.47,
    seed: 26,
    taper: 0.24,
  })(poses[step])
}

const ring = makePen(
  'M30 23C53 7 86 24 85 51C85 70 72 86 51 86C31 86 14 71 14 51' +
    'C14 43 23 43 23 51C23 65 34 79 51 79C68 79 81 66 81 50C81 25 52 11 30 23Z',
  { mode: 'paper', width: 3.5, roughness: 0.43, seed: 14 }
)

function dots(step: number): Drawing {
  const heights = [0, 0.48, 0.87, 1, 0.86, 0.5, 0, -0.08, 0, 0, 0, 0]
  const path = [0, 1, 2]
    .map((i) => {
      const n = (step + 12 - i * 2) % 12
      const dy = heights[n]
      const squash = n === 7 ? 1.4 : n === 1 || n === 5 ? -0.85 : 0
      return oval(21 + i * 29, 56 - 18 * dy, 7.6 + squash, 7.6 - squash)
    })
    .join('')
  // Each landing gets its own outline, even when all three dots are level.
  return { ink: makePen(path, { mode: 'paper', seed: 4, roughness: 0.55 })(step) }
}

function wave(step: number): Drawing {
  const points: Point[] = Array.from({ length: 33 }, (_, i) => {
    const x = i / 32
    return [
      6 + x * 88,
      50 + 17 * Math.sin(Math.PI * x) * Math.sin(tau * (1.7 * x - step / 12)),
    ]
  })
  return { ink: makePen(smoothPath(points), { width: 4.5, seed: 17, taper: 0.46 })(step % 5) }
}

// The satellite passes behind the disc for half of its orbit.
const ellipse = (angle: number): Point => {
  const x = 43 * Math.cos(angle),
    y = 13 * Math.sin(angle)
  return [50 + x * 0.92 + y * 0.39, 50 - x * 0.39 + y * 0.92]
}
const half = (start: number) =>
  makePen(
    smoothPath(Array.from({ length: 17 }, (_, i) => ellipse(start + (Math.PI * i) / 16))),
    { width: 2.6, roughness: 0.4, seed: 9 }
  )
const near = half(0),
  far = half(Math.PI)
const planet = oval(50, 50, 23, 23.6)
const disc = makePen(planet, { mode: 'paper', seed: 5, roughness: 0.47 })
const rim = makePen(planet, { width: 3.2, seed: 5, roughness: 0.47 })
function orbit(step: number): Drawing {
  const pose = poses[step % 10]
  const [x, y] = ellipse((tau * step) / 20)
  const moon = makePen(oval(x, y, 5.4), { mode: 'paper', roughness: 0.43 })(pose)
  return {
    ink: far(pose),
    far: step >= 10 ? moon : undefined,
    paper: disc(pose),
    front: rim(pose) + near(pose),
    near: step < 10 ? moon : undefined,
  }
}

const cells = [
  [20, 20],
  [40, 20],
  [60, 20],
  [80, 20],
  [80, 40],
  [80, 60],
  [80, 80],
  [60, 80],
  [40, 80],
  [20, 80],
  [20, 60],
  [20, 40],
]
function pixels(step: number): Drawing {
  const ink = [8, 8, 7, 5, 3, 2]
    .map((r, i) => {
      const [x, y] = cells[(step + 12 - i) % 12]
      return 'M' + (x - r) + ' ' + (y - r) + 'h' + r * 2 + 'v' + r * 2 + 'h-' + r * 2 + 'Z'
    })
    .join('')
  return { ink }
}

const sequence = (count: number, draw: (n: number) => Drawing) =>
  Array.from({ length: count }, (_, i) => draw(i))

const books: Record<Style, () => Drawing[]> = {
  rays: () => {
    const strokes = exposure.map((_, i) => burst(i))
    return sequence(60, (n) => ({
      ink: strokes[n % 10],
      turn: Math.floor(n / 10) * 60 + exposure[n % 10][1],
    }))
  },
  circle: () => sequence(20, (n) => ({ ink: ring(poses[n % 10]), turn: n * 18 })),
  dots: () => sequence(12, dots),
  wave: () => sequence(12, wave),
  orbit: () => sequence(20, orbit),
  pixels: () => sequence(12, pixels),
}

// Only prepare a style when first used, then share it across instances.
const cache: Partial<Record<Style, Drawing[]>> = {}
export function loaderFrames(style: Style): readonly Drawing[] {
  return (cache[style] ??= books[style]())
}
