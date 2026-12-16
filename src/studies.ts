import { oval, smoothPath } from './kit/pen.ts'
import type { Color } from './palettes.ts'
import type { Point } from './kit/pen.ts'

export type Stroke = {
  d: string
  width: number
  seed: number
  mode: 'ink' | 'paper'
  roughness?: number
  taper?: number
  knockout?: boolean
}
export type Layer = {
  name: string
  color: Color
  paths: Stroke[]
  hidden?: boolean
}
export type Study = { name: string; layers: Layer[]; select: string }
export const layer = (name: string, color: Color, ...paths: Stroke[]): Layer => ({
  name,
  color,
  paths,
})
export const stroke = (d: string, width: number, seed: number, taper = 0.16): Stroke => ({
  d,
  width,
  seed,
  taper,
  mode: 'ink',
})
const fill = (d: string, seed = 0, width = 3, roughness = 1): Stroke => ({
  d,
  seed,
  mode: 'paper',
  width,
  roughness,
})
const mask = (d: string) => ({ ...fill(d), knockout: true })

// Letterpress artwork, shared by the cover and the editor. Keep the small
// inset on all sides of the plate so the drawing can be extended in Studio.
function inset(path: Stroke) {
  let axis = 0
  const d = path.d.replace(/-?\d+(?:\.\d+)?/g, (n) =>
    String(Math.round((+n + (axis++ % 2 ? 36 : 58)) * 100) / 100)
  )
  return { ...path, d }
}
const circle =
  'M56 178C56 112 102 53 179 50C247 46 297 92 300 156C304 221 250 285 191 286C116 289 56 247 56 178Z'
const loops =
  'M9 266C66 277 157 205 120 182C83 159 53 268 143 235C242 199 271 60 200 94C142 122 97 291 218 230C251 213 236 258 265 257'
const indexFinger =
  'M577 187 C541 176 522 131 482 117 C454 108 406 92 377 96 C364 98 357 102 346 113 L309 151 C290 171 309 195 332 177 L374 142 L409 161'
const palm =
  'M359 191 C342 198 330 213 341 225 C349 236 369 230 377 223 C365 235 371 255 393 252 C391 268 403 278 420 279 C445 281 459 273 478 278 Q499 284 525 310'
const thumb =
  'M463 212 Q442 199 428 181 C411 159 392 142 375 155 C355 169 380 197 397 215 C412 232 415 248 432 254'
export const hand: Study = {
  name: 'Pencil',
  select: 'Loop',
  layers: [
    layer('Disc', 'signal', fill(circle, 6, 7, 0.74)),
    layer(
      'Rays',
      'ink',
      stroke('M83 51 L68 31 M112 40 Q110 30 115 17 M62 74 L38 68', 5.9, 5, 0.3),
      stroke('M563 114 L581 98 M573 136 Q582 133 596 135', 5.8, 16)
    ),
    layer(
      'Spark',
      'ink',
      fill('M274 40 Q295 40 300 20 Q299 39 314 45 Q296 45 291 64 Q291 46 274 40Z', 0, 3, 0.54)
    ),
    layer('Loop', 'ink', stroke(loops, 7.25, 25, 0.42)),
    layer(
      'Hand',
      'ink',
      mask(indexFinger + ' ' + palm.replace('M', 'L') + ' L577 187Z'),
      stroke(indexFinger, 7.4, 19),
      stroke(palm, 7, 8),
      stroke('M376 224 L392 214 M393 252 Q400 252 409 245', 6, 18)
    ),
    layer(
      'Pencil',
      'ink',
      mask('M265 257L296 196L466 24 Q475 14 495 37 Q503 45 498 51 L326 225Z'),
      stroke(
        'M265 257 L296 196 L466 24 Q475 14 495 37 Q503 45 498 51 L326 225 L265 257Z',
        7.2,
        11
      )
    ),
    layer(
      'Graphite',
      'ink',
      fill('M265 257 L278 232 L291 243Z'),
      stroke('M295 196 Q319 198 326 225 M311 205 L458 54 M450 40 Q470 45 481 68', 5.4, 4)
    ),
    layer('Thumb', 'ink', mask(thumb + ' L467 234Z'), stroke(thumb, 7.9, 13)),
    layer(
      'Marks',
      'ink',
      fill(oval(331, 293, 4)),
      stroke('M350 276 Q363 283 366 295 M309 281L307 297', 5.6, 21)
    ),
  ].map((l) => ({ ...l, paths: l.paths.map(inset) })),
}

// An open spiral crosses the rim twice. There is no clipped duplicate
// under the planet. The background layer and front arc can be edited apart.
const sphere =
  'M236 215C235 145 299 87 367 91C449 92 503 146 501 215C500 289 435 341 358 338C286 335 234 285 236 215Z'
const orbit: Study = {
  name: 'Orbit',
  select: 'Orbit',
  layers: [
    layer(
      'Back arc',
      'ink',
      stroke('M110 315C81 271 232 174 383 118C492 77 610 69 612 107', 6.6, 9)
    ),
    layer('Planet', 'signal', fill(sphere, 16, 8, 0.86)),
    layer(
      'Meridian',
      'paper',
      stroke(
        'M264 266C286 318 408 281 448 220C491 154 459 123 423 116C348 104 280 168 311 201C339 233 425 149 386 137C328 123 255 190 264 266Z',
        5,
        13
      )
    ),
    layer(
      'Orbit',
      'ink',
      stroke(
        'M612 107 C612 151 469 238 343 283 C240 320 122 338 110 315 C99 297 121 264 154 239',
        7,
        22,
        0.27
      )
    ),
    layer(
      'Satellite',
      'ink',
      fill(oval(513, 205, 17, 16, -2), 6),
      fill(oval(169, 220, 8, 7), 7)
    ),
    layer(
      'Glints',
      'ink',
      fill('M137 111Q170 111 181 67Q177 107 207 116Q175 115 164 155Q168 119 137 111Z', 5),
      fill('M511 293Q545 290 544 253Q546 291 575 294Q545 293 539 333Q542 301 511 293Z', 17)
    ),
    layer(
      'Ticks',
      'ink',
      stroke(
        'M231 89L249 109 M262 70Q265 86 269 90 M571 221L605 207 M575 242L596 248 M155 356L163 345 M178 357L182 345',
        5,
        32,
        0.36
      )
    ),
  ],
}

function ridge(i: number) {
  const row: Point[] = []
  for (let x = 0; x <= 36; x++) {
    const axis = x / 36
    const y =
      211 +
      i * 14 -
      97 * Math.exp(-(((x - 13 - i * 0.37) / 4.3) ** 2)) -
      63 * Math.exp(-(((x - 23 + i * 0.28) / 3.5) ** 2)) +
      11 * Math.sin(0.53 * x + i * 0.34) +
      3 * Math.cos(x * 1.4 + i * 0.6)
    row.push([76 + 568 * axis + 7 * Math.sin(i * 0.6 + axis * 3), y])
  }
  return smoothPath(row)
}
const signal: Study = {
  name: 'Ridge',
  select: 'Summit',
  layers: [
    layer('Sun', 'signal', fill(oval(457, 142, 83, 80, -5), 16, 7, 0.9)),
    layer('Summit', 'ink', mask(ridge(0) + ' L650 355 L75 360 Z'), stroke(ridge(0), 5.6, 6)),
    ...Array.from({ length: 5 }, (_, i) =>
      layer(
        'Contour ' + (i + 1),
        'ink',
        stroke(ridge(i * 2 + 1), 3.1 + i * 0.28, i + 14, 0.44),
        stroke(ridge(i * 2 + 2), 3.4 + i * 0.2, i + 7, 0.45)
      )
    ),
    layer(
      'Horizon',
      'ink',
      stroke('M64 152H192 M82 129H139 M542 167L661 167 M566 185H634', 3.6, 9)
    ),
    layer(
      'Flare',
      'ink',
      stroke('M216 99L195 76 M242 85L234 56 M275 78L285 54 M301 91L325 72', 5, 22)
    ),
  ],
}
export const studies: Study[] = [
  hand,
  orbit,
  signal,
  { name: 'Blank', layers: [], select: '' },
]
