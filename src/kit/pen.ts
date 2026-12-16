/** A pressure-sensitive pen, expressed in SVG viewBox units.
 * The tiny path grammar keeps both the components and the exporter DOM-free.
 * Use absolute M, L, H, V, Q, C and Z commands. */
export type Point = [number, number]
export type PenMode = 'ink' | 'paper' | 'line'
type Sample = { x: number; y: number; s: number; nx: number; ny: number }
type Contour = { points: Sample[]; closed: boolean }
export const poses = [0, 1, 2, 3, 1, 4, 2, 0, 3, 4] as const
const TAU = 2 * Math.PI
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const distance = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1])
const num = (n: number) => Math.round(n * 100) / 100
const pair = (x: number, y: number) => num(x) + ',' + num(y)

function hash(n: number) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1
}

function noise(x: number, seed: number) {
  const i = Math.floor(x)
  const f = x - i
  return lerp(hash(seed + i), hash(seed + i + 1), f * f * (3 - 2 * f))
}

function contour(path: Point[], closed: boolean): Contour {
  let s = 0
  if (closed && path.length > 1 && distance(path[0], path.at(-1)!) < 0.05) path.pop()
  const points = path.map(([x, y], i) => {
    const prev = path[i - 1] ?? (closed ? path.at(-1)! : path[i])
    const next = path[i + 1] ?? (closed ? path[0] : path[i])
    const len = Math.max(0.001, distance(prev, next))
    if (i > 0) s += distance(prev, path[i])
    return { x, y, s, nx: (prev[1] - next[1]) / len, ny: (next[0] - prev[0]) / len }
  })
  return { points, closed }
}

function flatten(d: string, spacing: number) {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.?\d+)(?:e[-+]?\d+)?/g) ?? []
  const curves: Contour[] = []
  let path: Point[] = []
  let index = 0
  let cmd = ''
  const read = () => {
    const n = Number(tokens[index++])
    if (!Number.isFinite(n)) throw Error('Missing coordinates in pen path: ' + d.slice(0, 70))
    return n
  }
  const point = (): Point => [read(), read()]
  function segment(p: Point, q: Point, a?: Point, b?: Point) {
    const len = a && b ? distance(p, a) + distance(a, b) + distance(b, q) : distance(p, q)
    const n = Math.min(4096, Math.ceil(len / spacing))
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        u = 1 - t
      if (a && b) {
        const axis = (j: number) =>
          u * u * u * p[j] + 3 * u * u * t * a[j] + 3 * u * t * t * b[j] + t * t * t * q[j]
        path.push([axis(0), axis(1)])
      } else path.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)])
    }
  }
  while (index < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[index])) cmd = tokens[index++]
    const p = path.at(-1)
    if (cmd === 'M') {
      if (path.length > 1) curves.push(contour(path, false))
      path = [point()]
      cmd = 'L'
    } else if (!p) throw Error('A pen path must start with M.')
    else if (cmd === 'L') segment(p, point())
    else if (cmd === 'H') segment(p, [read(), p[1]])
    else if (cmd === 'V') segment(p, [p[0], read()])
    else if (cmd === 'Q') {
      const a = point(),
        q = point()
      const ctrl = (v: Point): Point => [lerp(v[0], a[0], 2 / 3), lerp(v[1], a[1], 2 / 3)]
      segment(p, q, ctrl(p), ctrl(q))
    } else if (cmd === 'C') {
      const a = point(),
        b = point()
      segment(p, point(), a, b)
    } else if (cmd === 'Z') {
      segment(p, path[0])
      if (path.length > 2) curves.push(contour(path, true))
      cmd = ''
      path = []
    } else throw Error('Unsupported pen command: ' + cmd)
  }
  if (path.length > 1) curves.push(contour(path, false))
  return curves
}

type PenOptions = {
  width?: number
  seed?: number
  roughness?: number
  mode?: PenMode
  taper?: number
}

/** Sample once, then redraw the same stroke with independent edge and pressure changes.
 * Static irregularities remain visible when motion is turned off. */
export function makePen(path: string, options: PenOptions = {}) {
  const { width = 3, seed = 0, roughness = 1, mode = 'ink', taper = 0.16 } = options
  const size = Math.max(0.55, Math.pow(width / 3, 0.72))
  const sections = flatten(path, Math.min(2.5, 1.45 * size))
  const pen = (pose: number, strength = 1) => {
    return sections
      .map(({ points, closed }, j) => {
        const base = 918155 + seed * 197 + j * 1553
        const key = base + (1 + pose) * 9199
        const last = points.at(-1)!.s
        const left: string[] = [],
          right: string[] = []
        let startCap = '',
          endCap = ''
        for (const { x, y, s, nx, ny } of points) {
          // Distance along the contour drives the noise, even through a tight turn.
          const phase = s / size
          const tooth = noise(phase * 0.57, base + 700)
          const gesture =
            noise(phase / 14, base) * 0.56 + noise(phase / 4.7, base + 90) * 0.24
          const variation = noise(phase / 17, key) * 0.67 + noise(phase / 6, key + 30) * 0.21
          const offset = (gesture + 0.115 * tooth + strength * variation) * size * roughness
          const xx = x + nx * offset,
            yy = y + ny * offset
          if (mode !== 'ink') {
            left.push(pair(xx, yy))
            continue
          }
          const cap = closed
            ? 1
            : 1 - taper * Math.exp(-Math.min(s, last - s) / (width * 1.85))
          const pressure =
            1 +
            0.155 * noise(phase / 23, base + 221) +
            0.085 * noise(phase / 6.6, base + 49) +
            0.048 * tooth +
            0.082 * strength * noise(phase / 11, key + 61)
          const r = width * 0.5 * pressure * cap
          const l = pair(xx + nx * r, yy + ny * r),
            h = pair(xx - nx * r, yy - ny * r)
          left.push(l)
          right.push(h)
          if (!closed && (s === 0 || s === last)) {
            const arc = 'A' + num(r) + ' ' + num(r) + ' 0 0 0 '
            if (s === 0) startCap = arc + l
            else endCap = arc + h
          }
        }
        const a = 'M' + left.join('L')
        if (mode !== 'ink') return a + (closed || mode === 'paper' ? 'Z' : '')
        if (closed) return a + 'ZM' + right.reverse().join('L') + 'Z'
        return a + endCap + 'L' + right.reverse().join('L') + startCap + 'Z'
      })
      .join('')
  }
  return pen
}

export function oval(x: number, y: number, rx: number, ry = rx, tilt = 0) {
  const pts: Point[] = Array.from({ length: 12 }, (_, i) => {
    const a = (i * TAU) / 12
    return [x + rx * Math.cos(a) + tilt * Math.sin(a), y + ry * Math.sin(a)]
  })
  return smoothPath(pts, true)
}

export function smoothPath(pts: Point[], closed = false): string {
  if (pts.length < 2) return ''
  let path = 'M' + pair(...pts[0])
  const n = pts.length
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const a = pts[i - 1] ?? (closed ? pts[n - 1] : pts[i]),
      b = pts[i]
    const c = pts[(i + 1) % n],
      d = pts[i + 2] ?? (closed ? pts[(i + 2) % n] : c)
    path +=
      'C' +
      pair(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6) +
      ' ' +
      pair(c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6) +
      ' ' +
      pair(...c)
  }
  return path + (closed ? 'Z' : '')
}
