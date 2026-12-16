import { makePen, poses } from '../kit/pen.ts'
import { palettes } from '../palettes.ts'
import type { Palette, Color } from '../palettes.ts'
import type { Layer, Stroke } from '../studies.ts'

export type ViewMode = 'Ink' | 'Split' | 'Pixels'
type Shape = { d: string; mask?: { size: number; cutoff: number; indices: Uint16Array } }
export type Part = { name: string; d: string; color: Color; grain?: boolean; shape?: Shape }
export type Frame = Part[]
export type Render = ReturnType<typeof render>
type Prepared = { draw: ReturnType<typeof makePen>; strength: number; poses: Shape[] }

// Strokes are immutable across history snapshots. Moving a single point can
// reuse outlines AND pixel masks for all the unchanged marks on the page.
const cache = new WeakMap<Stroke, Prepared>()
function shapeFor(path: Stroke, n: number, strength: number) {
  let state = cache.get(path)
  if (!state) {
    state = { draw: makePen(path.d, path), strength, poses: [] }
    cache.set(path, state)
  }
  if (state.strength !== strength) {
    state.poses = []
    state.strength = strength
  }
  const pose = strength === 0 ? 0 : (n + path.seed) % 5
  return (state.poses[pose] ??= { d: state.draw(pose, strength) })
}

/** Ink, pixel conversion, the frame inspector and exports use the same
 * outlines. Each layer may contain a paper cutout under a pressure stroke. */
export function render(layers: Layer[], strength = 1) {
  const ink: Frame[] = []
  const bitmap = new Map<string, Frame>()
  function frame(n: number): Frame {
    if (ink[n]) return ink[n]
    return (ink[n] = layers.flatMap((layer) =>
      layer.hidden
        ? []
        : layer.paths.map((p) => {
            const shape = shapeFor(p, n, strength)
            return {
              name: layer.name,
              d: shape.d,
              shape,
              color: p.knockout ? ('paper' as const) : layer.color,
              grain: p.mode === 'paper' && !p.knockout && p.width >= 6,
            }
          })
    ))
  }
  function pixels(n: number, size: number) {
    const key = n + '-' + size
    let result = bitmap.get(key)
    if (!result) {
      result = pixelate(frame(n), size)
      bitmap.set(key, result)
    }
    return result
  }
  return { frame, pixels }
}

export function onDark(color: Color, theme: Palette) {
  const p = palettes[theme]
  return color === 'ink'
    ? p.paper
    : color === 'paper'
      ? p.plates[4]
      : color === 'accent'
        ? p.light
        : p[color]
}

// Render one layer at a time to a low-resolution alpha mask. Thresholding
// coverage instead of quantizing RGB preserves clean intersections between
// ink, negative space and the colored stock. Merge adjacent pixels into runs.
function pixelate(frame: Frame, size: number): Frame {
  const w = 720 / size,
    h = 420 / size
  const paper = document.createElement('canvas')
  paper.width = w
  paper.height = h
  const ctx = paper.getContext('2d', { willReadFrequently: true })!
  ctx.scale(1 / size, 1 / size)
  const grid = new Array<Color>(w * h).fill('paper')
  for (const path of frame) {
    const shape = path.shape!
    const cutoff = path.color === 'paper' ? 125 : Math.min(100, 550 / size)
    if (shape.mask?.size !== size || shape.mask.cutoff !== cutoff) {
      ctx.clearRect(0, 0, 720, 420)
      ctx.fill(new Path2D(shape.d))
      const rgba = ctx.getImageData(0, 0, w, h).data
      // The finest setting in Studio is 240 × 140, which fits 16-bit indices.
      const hits: number[] = []
      for (let i = 0; i < grid.length; i++) if (rgba[i * 4 + 3] > cutoff) hits.push(i)
      shape.mask = { size, cutoff, indices: Uint16Array.from(hits) }
    }
    for (const i of shape.mask.indices) grid[i] = path.color
  }
  const runs = new Map<Color, string>()
  for (let y = 0; y < h; y++) {
    let x = 0
    while (x < w) {
      const color = grid[y * w + x]
      const start = x
      while (x < w && grid[y * w + x] === color) x++
      if (color === 'paper') continue
      const sx = start * size,
        sy = y * size
      runs.set(
        color,
        (runs.get(color) ?? '') +
          'M' +
          sx +
          ' ' +
          sy +
          'H' +
          x * size +
          'V' +
          (sy + size) +
          'H' +
          sx +
          'Z'
      )
    }
  }
  return Array.from(runs, ([color, d]) => ({ color, d, name: color }))
}

export type PrintOptions = {
  fps: number
  playing: boolean
  frame: number
  theme: Palette
  mode: ViewMode
  split: number
  size: number
}

// Match the stationary grain used on the cover. The exported art is
// self-contained, including when opened as an image in a different document.
const grainDefs =
  '<defs><filter id="speckle">' +
  '<feTurbulence type="fractalNoise" baseFrequency=".73" numOctaves="3" stitchTiles="stitch"/>' +
  '<feColorMatrix type="saturate" values="0"/>' +
  '<feComponentTransfer><feFuncA type="linear" slope=".35"/></feComponentTransfer></filter>' +
  '<pattern id="print" width="140" height="140" patternUnits="userSpaceOnUse">' +
  '<rect x="-1" y="-1" width="142" height="142" filter="url(#speckle)"/></pattern></defs>'

export function exportDrawing(model: Render, options: PrintOptions) {
  const { fps, playing, frame, theme, mode, split, size } = options
  const p = palettes[theme]
  const showInk = mode !== 'Pixels',
    showGrid = mode !== 'Ink'
  const sash = Math.round(split * 7.2)
  const inkBackground = showInk
    ? '<rect width="720" height="420" fill="' + p.paper + '"/>'
    : ''
  const grain = showInk && model.frame(frame).some((t) => t.grain) ? grainDefs : ''
  const x = mode === 'Pixels' ? 0 : sash
  const clip = showGrid
    ? '<defs><clipPath id="pixels"><rect x="' +
      x +
      '" width="' +
      (720 - x) +
      '" height="420"/></clipPath></defs>'
    : ''
  const layer = (n: number) => {
    const ink = showInk
      ? model
          .frame(n)
          .map((t, i) => {
            if (!t.grain) return '<path d="' + t.d + '" fill="' + p[t.color] + '"/>'
            const id = 'mark-' + n + '-' + i
            return (
              '<g fill="' +
              p[t.color] +
              '"><path id="' +
              id +
              '" d="' +
              t.d +
              '"/></g>' +
              '<use href="#' +
              id +
              '" fill="url(#print)"/>'
            )
          })
          .join('')
      : ''
    const pixels = showGrid
      ? '<g clip-path="url(#pixels)" shape-rendering="crispEdges"><rect width="720" height="420" fill="' +
        onDark('paper', theme) +
        '"/>' +
        model
          .pixels(n, size)
          .map((t) => '<path d="' + t.d + '" fill="' + onDark(t.color, theme) + '"/>')
          .join('') +
        '</g>'
      : ''
    return ink + pixels
  }
  // Discrete opacity handles changes in vertex count in the pixel pass.
  // Without SMIL support the initial frame is still a complete drawing.
  const art = playing
    ? Array.from(
        { length: 5 },
        (_, n) =>
          '<g opacity="' +
          Number(n === 0) +
          '"><animate attributeName="opacity" calcMode="discrete" dur="' +
          poses.length / fps +
          's" repeatCount="indefinite" values="' +
          poses.map((i) => Number(n === i)).join(';') +
          '"/>' +
          layer(n) +
          '</g>'
      ).join('')
    : layer(frame)
  return (
    '<svg width="720" height="420" viewBox="0 0 720 420" xmlns="http://www.w3.org/2000/svg">' +
    grain +
    clip +
    inkBackground +
    art +
    '</svg>'
  )
}
