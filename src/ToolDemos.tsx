import { useMemo, useState } from 'react'
import {
  FileTree,
  FloatingWindow,
  FrameStrip,
  Ink,
  Paper,
  PixelText,
  Sketch,
  SplitView,
  ToolChain,
  makePen,
  oval,
} from './kit'
import { Icon } from './kit/icons'
import { useMotion } from './motion'

const files = ['src/kit/Ink.tsx', 'src/kit/pen.ts', 'src/main.tsx']
export function TreeDemo() {
  const [file, setFile] = useState('src/kit/Ink.tsx')
  return (
    <div className="demo-files">
      <FileTree
        paths={files}
        value={file}
        onOpen={setFile}
        defaultOpen={['src', 'src/kit']}
        label="Example code"
      />
    </div>
  )
}

export function PixelDemo() {
  const [word, setWord] = useState('Pixel')
  const { running } = useMotion()
  return (
    <label className="demo-pixels">
      <PixelText pixel={6} text={word} cursor={running} />
      <span>
        <Icon name="terminal" size={15} />
        <input
          type="text"
          maxLength={9}
          spellCheck="false"
          autoComplete="off"
          aria-label="Pixel text"
          value={word}
          onChange={(e) => setWord(e.target.value)}
        />
      </span>
    </label>
  )
}

const mark =
  'M4 26C1 16 33 8 39 15C46 25 9 38 5 31C-3 20 23 2 29 5C39 10 20 43 15 39C5 34 8 4 14 5C15 5 41 33 35 36C28 41 5 16 7 11'
export function TraceDemo() {
  const [run, refresh] = useState(0)
  const steps = useMemo(() => {
    const draw = makePen(mark, { width: 3.5, roughness: 0.4 })
    const variants = Array.from({ length: 5 }, (_, n) => draw(n))
    const size = new TextEncoder().encode(variants.join('')).byteLength
    return [
      { name: 'Read path', result: (mark.match(/C/g) ?? []).length + ' curves' },
      { name: 'Draw frames', result: variants.length + ' paths' },
      { name: 'Measure paths', result: (size / 1024).toFixed(1) + ' KiB' },
    ]
  }, [run])
  return (
    <div className="demo-steps">
      <ToolChain key={run} steps={steps} />
      <button
        type="button"
        className="quiet-icon"
        title="Run again"
        aria-label="Run again"
        onClick={() => refresh((n) => n + 1)}
      >
        <Icon name="reset" size={17} />
      </button>
    </div>
  )
}

const flower =
  'M66 58C30 66 29 33 59 40C32 9 73 3 77 30C90 1 121 27 95 42C126 29 131 70 94 60C120 84 85 102 77 70C64 94 38 82 66 58Z'
const stem =
  'M77 61Q87 82 73 121 M80 108Q59 87 38 95Q48 114 80 108 M80 97Q96 72 118 86Q104 105 80 97'
const gridFlower = [
  '0000011100011000000',
  '0000111110111100000',
  '0000111110111100000',
  '0011011111111001100',
  '0111111111111111110',
  '0111111100011111110',
  '0001111100011111100',
  '0000011111111100000',
  '0000111111111110000',
  '0000111101011110000',
  '0000011001001100000',
  '0000000001000000000',
  '0011100001011111000',
  '0001111101111100000',
  '0000111111000000000',
  '0000000001000000000',
  '0000000011000000000',
]
const pixelPath = gridFlower
  .map((row, y) =>
    Array.from(row)
      .map((c, x) => (c === '1' ? 'M' + x + ' ' + y + 'h1v1h-1z' : ''))
      .join('')
  )
  .join('')
export function Flower({ pixel = false }: { pixel?: boolean }) {
  if (pixel)
    return (
      <Sketch viewBox="-2 -1 23 19" className="demo-flower" shapeRendering="crispEdges">
        <path d={pixelPath} fill="currentColor" />
        <path d="M8 5H11V7H8Z" fill="var(--signal)" />
      </Sketch>
    )
  return (
    <Sketch className="demo-flower" viewBox="0 0 158 136">
      <Ink d={stem} width={3.5} />
      <Paper d={flower} color="var(--paper)" />
      <Ink d={flower} width={3.6} seed={2} />
      <Paper d={oval(77, 51, 9, 9.5)} color="var(--signal)" />
    </Sketch>
  )
}

export function SplitDemo() {
  const [pct, setPct] = useState(51)
  return (
    <div className="demo-compare">
      <SplitView value={pct} onChange={setPct} before={<Flower />} after={<Flower pixel />} />
    </div>
  )
}
export function WindowDemo() {
  return (
    <div className="demo-window">
      <FloatingWindow title="Ink.svg" width={222}>
        <div className="mini-print">
          <Sketch viewBox="0 0 180 80">
            <Paper d={oval(107, 33, 29, 28)} color="var(--signal)" />
            <Ink
              d="M13 55 C49 75 65 12 45 33 C27 52 67 69 100 16 C125 -10 64 88 117 50 Q136 36 159 35"
              width={3.6}
              roughness={0.72}
            />
          </Sketch>
        </div>
      </FloatingWindow>
    </div>
  )
}

const samples = [
  'M5 16 C14 16 18 13 24 16 Q32 17 44 16',
  'M5 16 C14 16 18 6 24 16 Q32 24 44 16',
  'M5 16 C14 13 18 1 24 16 Q32 32 44 16',
  'M5 16 C7 3 16 3 24 16 C32 30 39 31 44 16',
  'M5 16 C15 -5 24 36 30 16 Q36 2 44 16',
]
export function ReelDemo() {
  const [value, set] = useState(2)
  return (
    <div className="demo-reel">
      <Sketch viewBox="0 0 49 32" className="reel-drawing">
        <Ink d={samples[value]} width={1.45} roughness={0.4} />
      </Sketch>
      <FrameStrip
        count={5}
        value={value}
        onChange={set}
        renderFrame={(i) => (
          <Sketch viewBox="0 0 49 32">
            <Ink d={samples[i]} width={2.1} roughness={0.45} still />
          </Sketch>
        )}
      />
    </div>
  )
}
