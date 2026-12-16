import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { Ink, makePen, oval, poses, smoothPath } from './kit'
import type { Point } from './kit'
import { MotionControls, useMotion } from './motion'
import { Icon } from './kit/icons'

type Stroke = { d: string; color: string; width: number; seed: number }
const colors = ['#1c1b18','#d16b47','#558075','#7774aa']
const start: Stroke[] = [
  { d:'M163 354 Q240 355 267 333 C283 318 252 312 269 294 C289 273 350 345 413 315 C456 295 384 283 408 266 Q434 252 488 278 M327 353 Q379 379 434 341 Q461 320 519 333', color:colors[2], width:6, seed:8 },
  { d:'M339 330C355 269 354 204 339 154 M347 274C327 233 297 217 229 226C257 273 309 298 347 274 M346 239Q377 160 467 188Q409 254 346 239', color:colors[0], width:5, seed:4 },
  { d:'M338 152C237 220 236 106 311 123C236 76 323 23 340 103C368 18 449 69 368 125C476 90 411 218 355 151C375 253 281 217 338 152Z', color:colors[1], width:7, seed:13 },
  { d:oval(342,132,14), color:colors[0], width:6, seed:3 },
  { d:'M157 160Q179 157 181 128Q182 159 206 160Q181 166 180 188Q179 163 157 160Z M492 123L520 92 M511 136L540 131 M476 103L482 81', color:colors[0], width:4.5, seed:6 },
]
export function exportDrawing(data: Stroke[], fps: number, running: boolean) {
  const elements = data.map(s => {
    const draw = makePen(s.d, s)
    const frames = Array.from({length:5},(_,i)=>draw(i))
    const motion = running ? '<animate attributeName="d" dur="' + poses.length / fps
      + 's" values="' + poses.map(n => frames[(n+s.seed)%5]).join(';')
      + '" calcMode="discrete" repeatCount="indefinite"/>' : ''
    return '<path d="' + frames[0] + '" fill="' + s.color + '">' + motion + '</path>'
  })
  return '<svg width="720" height="420" viewBox="0 0 720 420" xmlns="http://www.w3.org/2000/svg">' + elements.join('') + '</svg>'
}

export function Playground() {
  const [color, setColor] = useState(colors[0])
  const [width,setWidth] = useState(5)
  const [history,setHistory] = useState<Stroke[][]>([start])
  const [index,setIndex] = useState(0)
  const [draft,setDraft] = useState('')
  const input = useRef<{id:number; points:Point[]}|null>(null)
  const {running,fps} = useMotion()
  const data = history[index]
  function commit(next:Stroke[]) {
    const steps = [...history.slice(0,index+1),next].slice(-80)
    setHistory(steps)
    setIndex(steps.length-1)
  }
  function coords(e: PointerEvent<SVGSVGElement>):Point {
    const mat = e.currentTarget.getScreenCTM()!
    return [(e.clientX-mat.e)/mat.a,(e.clientY-mat.f)/mat.d]
  }
  function begin(e:PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || input.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    input.current = {id:e.pointerId,points:[coords(e)]}
  }
  function move(e:PointerEvent<SVGSVGElement>) {
    if (e.pointerId !== input.current?.id) return
    const points = input.current.points
    const q = coords(e), p = points.at(-1)!
    if (Math.hypot(q[0]-p[0],q[1]-p[1]) < 2) return
    points.push(q)
    setDraft(smoothPath(points))
  }
  function end(e:PointerEvent<SVGSVGElement>) {
    if (e.pointerId !== input.current?.id) return
    const points = input.current.points
    const [x,y] = points[0]
    const d = points.length < 2 ? 'M'+x+' '+y+'L'+(x+.2)+' '+y : smoothPath(points)
    input.current = null
    setDraft('')
    commit([...data,{ d, color, width, seed:data.length + 21 }])
  }
  function download() {
    const blob = new Blob([exportDrawing(data,fps,running)],{type:'image/svg+xml'})
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'linework-drawing.svg'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  return <main className="playground">
    <div className="play-head"><h1>Playground</h1><MotionControls /></div>
    <div className="easel">
      <div className="drawboard">
        <svg role="img" aria-label="Freehand drawing surface" viewBox="0 0 720 420" onPointerDown={begin} onPointerMove={move}
          onPointerUp={end} onLostPointerCapture={end}>
          {data.map((s,i) => <Ink key={i} {...s} />)}
          <path d={draft} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={width} stroke={color} />
        </svg>
        <div className="tool-row">
          <button aria-label="Undo" title="Undo" disabled={!index} onClick={()=>setIndex(index-1)}><Icon name="undo"/></button>
          <button aria-label="Redo" title="Redo" disabled={index===history.length-1} onClick={()=>setIndex(index+1)}><Icon name="redo"/></button>
          <button disabled={!data.length} onClick={()=>commit([])}><Icon name="clear"/>Clear</button>
        </div>
      </div>
      <aside>
        <div className="setting"><h2>Ink</h2>
          <div className="tool-row">{colors.map((c,i)=><button key={c} className="dot" style={{backgroundColor:c}} onClick={()=>setColor(c)}
            aria-pressed={color===c} aria-label={['Black','Clay','Green','Violet'][i]}>{color===c&&<Icon name="check"/>}</button>)}</div>
        </div>
        <div className="setting"><label htmlFor="size">Stroke <span>{width} px</span></label>
          <input id="size" type="range" min="2" max="14" step="1" value={width} onChange={e=>setWidth(+e.target.value)} />
          <svg viewBox="0 0 190 50" aria-hidden="true"><Ink d="M10 30 C50 12 41 44 85 23 C124 5 126 39 180 18" width={width} color={color}/></svg>
        </div>
        <button className="solid" onClick={download} disabled={!data.length}>Export SVG <Icon name="download"/></button>
      </aside>
    </div>
  </main>
}
