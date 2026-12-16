import { useRef, useState } from 'react'
import { Ink, Paper, Sketch } from './kit/Ink'
import { oval } from './kit/pen'

export function Mark() {
  return <Sketch className="mark" viewBox="0 0 44 44">
    <Ink width={3.5} roughness={.4} d="M4 26C1 16 33 8 39 15C46 25 9 38 5 31C-3 20 23 2 29 5C39 10 20 43 15 39C5 34 8 4 14 5C15 5 41 33 35 36C28 41 5 16 7 11" />
  </Sketch>
}

export function Underline({ short = false }: { short?: boolean }) {
  return <Sketch className="underline" viewBox="0 0 100 14" preserveAspectRatio="none">
    <Ink width={short ? 3.5 : 4.1} roughness={.52} taper={.55} d={short ? 'M3 9 Q40 3 97 7' : 'M2 10 Q45 0 98 5 Q48 6 17 13'} />
  </Sketch>
}

const circle = 'M56 178C56 112 102 53 179 50C247 46 297 92 300 156C304 221 250 285 191 286C116 289 56 247 56 178Z'
const loops = 'M9 266C66 277 157 205 120 182C83 159 53 268 143 235C242 199 271 60 200 94C142 122 97 291 226 227C272 204 294 243 267 257'
const paper = '#faf9f5'
const indexFinger = 'M577 187 C541 176 522 131 482 117 C454 108 406 98 381 99 C369 100 362 102 353 111 L317 151 C296 176 318 193 340 178 L374 148 L409 161'
const palm = 'M359 191 C342 198 330 213 341 225 C349 236 369 230 377 223 C365 235 371 255 393 252 C391 268 403 278 420 279 C445 281 459 273 478 278 Q499 284 525 310'
const thumb = 'M463 212 Q442 199 428 181 C411 159 392 142 375 155 C355 169 380 197 397 215 C412 232 415 248 432 254'

export function Artwork() {
  const ref = useRef<HTMLButtonElement>(null)
  const [replay, setReplay] = useState(0)
  const animate = () => {
    if (ref.current?.getAnimations({ subtree:true }).some(x => x.playState === 'running')) return
    setReplay(v => v + 1)
  }
  return <button ref={ref} className="artwork" aria-label="Redraw illustration" onClick={animate}>
    <Sketch key={replay} viewBox="0 0 604 348" className={replay ? 'redrawing' : ''}>
      <Paper d={circle} color="var(--clay)" width={7} roughness={.74} seed={6} />
      <path d={circle} fill="url(#print)" />
      <g className="flecks">
        <Ink d="M83 51 L68 31 M112 40 Q110 30 115 17 M62 74 L38 68" width={5.9} seed={5} taper={.3} />
        <Paper d="M274 40 Q295 40 300 20 Q299 39 314 45 Q296 45 291 64 Q291 46 274 40Z" roughness={.54} />
        <Ink d="M563 114 L581 98 M573 136 Q582 133 596 135" width={5.8} seed={16} />
      </g>
      <g className="drawn-loop">
        <Ink d={loops} width={7.25} seed={25} taper={.42} />
      </g>
      <g className="drawing-hand">
        <Paper color={paper} d={indexFinger + ' L359 191' + palm.slice(8) + ' L577 187Z'} />
        <Ink d={indexFinger} width={7.4} seed={19} />
        <Ink d={palm} width={7} seed={8} />
        <Ink d="M376 224 L392 214 M393 252 Q400 252 409 245" width={6} seed={18} />
        <Paper color={paper} d="M265 257L296 196L466 24 Q475 14 495 37 Q503 45 498 51 L326 225Z" />
        <Ink width={7.2} d="M265 257 L296 196 L466 24 Q475 14 495 37 Q503 45 498 51 L326 225 L265 257Z" seed={11} />
        <Paper d="M265 257 L278 232 L291 243Z" />
        <Ink d="M295 196 Q319 198 326 225 M311 205 L458 54 M450 40 Q470 45 481 68" seed={4} width={5.4} />
        <Paper color={paper} d={thumb + ' L467 234Z'} />
        <Ink d={thumb} width={7.9} seed={13} />
      </g>
      <Paper d={oval(331,293,4)} />
      <Ink d="M350 276 Q363 283 366 295 M309 281L307 297" seed={21} width={5.6} />
    </Sketch>
  </button>
}

/** Granulation is static. Only the contour of the ink moves. */
export function PrintGrain() {
  return <svg width="0" height="0" className="print-defs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="speckle"><feTurbulence type="fractalNoise" baseFrequency=".73" numOctaves="3" stitchTiles="stitch" result="noise"/>
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer><feFuncA type="linear" slope=".35" /></feComponentTransfer>
      </filter>
      <pattern id="print" width="140" height="140" patternUnits="userSpaceOnUse">
        <rect x="-1" y="-1" width="142" height="142" filter="url(#speckle)" />
      </pattern>
    </defs>
  </svg>
}
