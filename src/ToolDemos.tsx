import { useMemo, useState } from 'react'
import {
  FileTree,
  Flower,
  WaveFrame,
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
import { mark } from './mark'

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
    <label className="lw-prompt">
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

export function TraceDemo() {
  const [run, refresh] = useState(0)
  const steps = useMemo(() => {
    const draw = makePen(mark.d, mark)
    const variants = Array.from({ length: 5 }, (_, n) => draw(n))
    const size = new TextEncoder().encode(variants.join('')).byteLength
    return [
      { name: 'Read path', result: (mark.d.match(/C/g) ?? []).length + ' curves' },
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

export function SplitDemo() {
  const [pct, setPct] = useState(51)
  return (
    <div className="demo-compare lw-proof">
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

export function ReelDemo() {
  const [value, set] = useState(2)
  return (
    <div className="lw-reel">
      <WaveFrame frame={value} />
      <FrameStrip
        count={5}
        value={value}
        onChange={set}
        renderFrame={(i) => <WaveFrame frame={i} thumbnail />}
      />
    </div>
  )
}
