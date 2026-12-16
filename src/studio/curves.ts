import type { Point } from '../kit/pen.ts'
import type { Layer, Stroke } from '../studies.ts'

const round = (n: number) => Math.round(n * 100) / 100
export type Handle = {
  x: number
  y: number
  // Controls have one anchor, endpoints have zero, one or two handles.
  control: boolean
  links: number[]
}
export type Curve = {
  handles: Handle[]
  groups: { command: string; start: number; count: number }[]
}

// Normalize straight axes and keep curve handles linked to the adjacent
// anchors. The source in every study uses absolute SVG coordinates.
export function readCurve(d: string): Curve {
  const handles: Handle[] = []
  const groups: Curve['groups'] = []
  let move = -1
  const attach = (a: number, b: number) => {
    handles[a].links.push(b)
    handles[b].links.push(a)
  }
  for (const match of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    let command = match[1]
    const nums = (match[2].match(/[-+]?(?:\d*\.?\d+)(?:e[-+]?\d+)?/g) ?? []).map(Number)
    const start = handles.length
    if (command === 'H') {
      command = 'L'
      nums.push(handles.at(-1)!.y)
    }
    if (command === 'V') {
      command = 'L'
      nums.unshift(handles.at(-1)!.x)
    }
    if (command === 'M') move = start
    const count = nums.length / 2
    for (let i = 0; i < count; i++) {
      const control = (command === 'C' || command === 'Q') && i < count - 1
      handles.push({ x: nums[i * 2], y: nums[i * 2 + 1], control, links: [] })
    }
    groups.push({ command, start, count })
    if (command === 'C' || command === 'Q') {
      attach(start - 1, start)
      attach(start + count - 2, start + count - 1)
    }
    if (command === 'Z' && move >= 0 && move < start - 1) {
      const end = handles[start - 1],
        first = handles[move]
      if (first.x === end.x && first.y === end.y) attach(move, start - 1)
    }
  }
  return { handles, groups }
}

function writeCurve(curve: Curve, dx: number, dy: number, point?: number) {
  const targets = new Set<number>()
  if (point !== undefined) {
    const { control, links } = curve.handles[point]
    targets.add(point)
    if (!control)
      for (const i of links) {
        targets.add(i)
        const h = curve.handles[i]
        if (!h.control) for (const j of h.links) targets.add(j)
      }
  }
  const coords = curve.handles.map(({ x, y }, i) => {
    if (point === undefined || targets.has(i)) {
      x += dx
      y += dy
    }
    return round(x) + ',' + round(y)
  })
  return curve.groups
    .map((g) => g.command + coords.slice(g.start, g.start + g.count).join(' '))
    .join('')
}

export type Vertex = { path: number; handle: number }

export type Part = { name: string; path: number; from: number; to: number; d: string }
const labels: Record<string, string[]> = {
  Hand: ['Index', 'Palm', 'Folds'],
  Rays: ['Left', 'Right'],
  Graphite: ['Tip', 'Edges'],
  Marks: ['Dot', 'Dashes'],
}

/** Prefer a named stroke if the layer contains several marks. Otherwise
 * expose the actual cubic/line segments, with their original handle indices. */
export function parts(layer: Layer): Part[] {
  const paths = layer.paths.map((p, i) => ({ p, i })).filter(({ p }) => !p.knockout)
  if (paths.length > 1)
    return paths.map(({ p, i }, j) => ({
      name: labels[layer.name]?.[j] ?? 'Path ' + (j + 1),
      path: i,
      from: 0,
      to: readCurve(p.d).handles.length - 1,
      d: p.d,
    }))
  const { p, i } = paths[0]
  const { handles, groups } = readCurve(p.d)
  const segments = groups.filter((g) => g.count && g.command !== 'M')
  const chunk = Math.max(1, Math.ceil(segments.length / 18))
  const list: Part[] = []
  const coords = (a: number, b: number) =>
    handles
      .slice(a, b)
      .map((h) => h.x + ',' + h.y)
      .join(' ')
  for (let j = 0; j < segments.length; j += chunk) {
    const range = segments.slice(j, j + chunk)
    const first = range[0],
      last = range.at(-1)!
    const from = first.start - 1,
      to = last.start + last.count - 1
    const name = chunk > 1 ? 'Section' : first.command === 'L' ? 'Line' : 'Curve'
    const d =
      'M' +
      coords(from, from + 1) +
      range.map((g) => g.command + coords(g.start, g.start + g.count)).join('')
    list.push({
      path: i,
      name: name + ' ' + String(list.length + 1).padStart(2, '0'),
      from,
      to,
      d,
    })
  }
  return list
}
export function moveLayer(original: Layer, dx: number, dy: number, vertex?: Vertex): Layer {
  if (!dx && !dy) return original
  const { paths } = original
  const master = vertex && readCurve(paths[vertex.path].d)
  const handle = vertex && master?.handles[vertex.handle]
  return {
    ...original,
    paths: paths.map((s, i) => {
      if (!vertex) return { ...s, d: writeCurve(readCurve(s.d), dx, dy) }
      if (i === vertex.path && master)
        return { ...s, d: writeCurve(master, dx, dy, vertex.handle) }
      // A piece of paper under an open contour shares some of its points.
      // Moving a point on the contour should also move its cutout.
      if (!s.knockout || !handle) return s
      const paper = readCurve(s.d)
      const j = paper.handles.findIndex((p) => p.x === handle.x && p.y === handle.y)
      if (j === -1) return s
      return { ...s, d: writeCurve(paper, dx, dy, j) }
    }),
  }
}

export const firstPath = (l: Layer) =>
  l.paths.find((p) => p.mode === 'ink') ?? l.paths.find((p) => !p.knockout)!

export function withWidth(l: Layer, n: number) {
  const before = firstPath(l).width
  const update = (p: Stroke) =>
    p.mode !== 'ink' ? p : { ...p, width: round(Math.max(0.75, (p.width * n) / before)) }
  return { ...l, paths: l.paths.map(update) }
}

// Simplify dense pointer samples before converting them into editable Bézier
// segments. Preserve both endpoints, including a returning pen stroke.
export function simplify(points: Point[], tolerance = 1.65): Point[] {
  if (points.length < 3) return points
  const pending = [[0, points.length - 1]]
  const keep = new Set([0, points.length - 1])
  while (pending.length) {
    const [a, b] = pending.pop()!
    const [x, y] = points[a],
      dx = points[b][0] - x,
      dy = points[b][1] - y
    let split = -1,
      max = tolerance * tolerance
    const denom = dx * dx + dy * dy || 1
    for (let i = a + 1; i < b; i++) {
      const u = points[i][0] - x,
        v = points[i][1] - y
      const t = Math.max(0, Math.min(1, (u * dx + v * dy) / denom))
      const sq = (u - t * dx) ** 2 + (v - t * dy) ** 2
      if (sq > max) {
        split = i
        max = sq
      }
    }
    if (split < 0) continue
    keep.add(split)
    pending.push([a, split], [split, b])
  }
  return points.filter((_, i) => keep.has(i))
}
