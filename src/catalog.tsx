import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Heart,
  Progress,
  Rating,
  Loader,
  Segments,
  SendButton,
  SkySwitch,
  SpringSlider,
  Stepper,
  SwatchSelect,
  TextField,
  TickBox,
  variants,
} from './kit'
import { StyleStrip, useVariations } from './Variations'
import { Icon } from './kit/icons'
import { examples } from './examples'
import { useMotion } from './motion'
import { PixelDemo, ReelDemo, SplitDemo, TraceDemo, TreeDemo, WindowDemo } from './ToolDemos'

export const groups = ['All', 'Controls', 'Selection', 'Feedback', 'Tools'] as const
export type Group = (typeof groups)[number]
type Entry = {
  name: string
  id: keyof typeof examples
  group: Exclude<Group, 'All'>
  demo: (props: { index: number }) => ReactNode
}

function SwitchExample({ index }: { index: number }) {
  const [on, set] = useState(true)
  return (
    <SkySwitch
      label="Daylight"
      checked={on}
      onChange={set}
      variant={variants.SkySwitch[index]}
    />
  )
}
function SliderExample({ index }: { index: number }) {
  const [amount, set] = useState(63)
  return (
    <SpringSlider
      label="Amount"
      value={amount}
      onChange={set}
      variant={variants.SpringSlider[index]}
    />
  )
}
function Checklist() {
  const [checked, set] = useState([true, false, false])
  return (
    <div className="checklist">
      {['Sketch', 'Review', 'Publish'].map((text, i) => (
        <TickBox
          key={text}
          checked={checked[i]}
          label={text}
          onChange={(v) => set(checked.map((c, j) => (i === j ? v : c)))}
        />
      ))}
    </div>
  )
}
function StepExample() {
  const [amount, set] = useState(3)
  return <Stepper label="Copies" value={amount} onChange={set} />
}
function TextExample() {
  const [text, set] = useState('')
  return <TextField label="Name" value={text} onChange={set} placeholder="Your name" />
}
function FavoriteExample({ index }: { index: number }) {
  const [value, set] = useState(true)
  return <Heart checked={value} onChange={set} variant={variants.Heart[index]} />
}
function RatingExample() {
  const [stars, set] = useState(3)
  return <Rating value={stars} onChange={set} />
}
function ModeExample() {
  const [mode, set] = useState('Ink')
  return (
    <Segments label="Medium" options={['Ink', 'Chalk', 'Pen']} value={mode} onChange={set} />
  )
}
function SwatchExample() {
  const [color, set] = useState('Clay')
  return (
    <SwatchSelect
      label="Color"
      options={{ Clay: '#d77757', Moss: '#768b6b', Iris: '#9091bd' }}
      value={color}
      onChange={set}
    />
  )
}
function ProgressExample({ index }: { index: number }) {
  const [percent, set] = useState(60)
  return (
    <button
      type="button"
      className="lw-advance"
      aria-label={'Advance progress, ' + percent + '%'}
      onClick={() => set(percent === 100 ? 0 : percent + 20)}
    >
      <Progress value={percent} variant={variants.Progress[index]} />
    </button>
  )
}
function SpinnerExample({ index }: { index: number }) {
  const { running } = useMotion()
  const [paused, set] = useState(!running)
  const [offset, seek] = useState(0)
  const drag = useRef({ x: 0, moved: false })
  useEffect(() => set(!running), [running])
  function step(delta: number) {
    set(true)
    seek((n) => n + delta)
  }
  return (
    <div
      className="spin-player"
      role="group"
      aria-label="Loader playback"
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        step(e.key === 'ArrowRight' ? 1 : -1)
      }}
    >
      <button
        type="button"
        className="spin-demo"
        aria-label={paused ? 'Resume spinner' : 'Pause spinner'}
        aria-pressed={paused}
        aria-keyshortcuts="ArrowLeft ArrowRight"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          drag.current = { x: e.clientX, moved: false }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!e.isPrimary || !e.currentTarget.hasPointerCapture(e.pointerId)) return
          const frames = Math.trunc((e.clientX - drag.current.x) / 8)
          if (!frames) return
          drag.current.x += frames * 8
          drag.current.moved = true
          step(frames)
        }}
        onClick={(e) => {
          if (!e.detail || !drag.current.moved) set(!paused)
        }}
      >
        <Loader variant={variants.Loader[index]} paused={paused} frameOffset={offset} />
        <span>
          <Icon name={paused ? 'play' : 'pause'} size={16} />
        </span>
      </button>
      {paused && (
        <>
          <button
            type="button"
            className="prev-frame"
            aria-label="Previous loader frame"
            onClick={() => step(-1)}
          >
            <Icon name="back" size={18} />
          </button>
          <button
            type="button"
            className="next-frame"
            aria-label="Next loader frame"
            onClick={() => step(1)}
          >
            <Icon name="arrow" size={18} />
          </button>
        </>
      )}
    </div>
  )
}

export const catalog: Entry[] = [
  {
    name: 'Button',
    id: 'SendButton',
    group: 'Controls',
    demo: ({ index }) => <SendButton variant={variants.SendButton[index]} />,
  },
  { name: 'Switch', id: 'SkySwitch', group: 'Selection', demo: SwitchExample },
  { name: 'Slider', id: 'SpringSlider', group: 'Controls', demo: SliderExample },
  { name: 'File tree', id: 'FileTree', group: 'Tools', demo: TreeDemo },
  { name: 'Pixel type', id: 'PixelText', group: 'Tools', demo: PixelDemo },
  { name: 'Tool chain', id: 'ToolChain', group: 'Tools', demo: TraceDemo },
  { name: 'Checkbox', id: 'TickBox', group: 'Selection', demo: Checklist },
  { name: 'Loader', id: 'Loader', group: 'Feedback', demo: SpinnerExample },
  { name: 'Stepper', id: 'Stepper', group: 'Controls', demo: StepExample },
  { name: 'Text field', id: 'TextField', group: 'Controls', demo: TextExample },
  { name: 'Favorite', id: 'Heart', group: 'Feedback', demo: FavoriteExample },
  { name: 'Rating', id: 'Rating', group: 'Feedback', demo: RatingExample },
  { name: 'Window', id: 'FloatingWindow', group: 'Tools', demo: WindowDemo },
  { name: 'Split view', id: 'SplitView', group: 'Tools', demo: SplitDemo },
  { name: 'Frame strip', id: 'FrameStrip', group: 'Tools', demo: ReelDemo },
  { name: 'Segmented control', id: 'Segments', group: 'Selection', demo: ModeExample },
  { name: 'Select', id: 'SwatchSelect', group: 'Selection', demo: SwatchExample },
  { name: 'Progress', id: 'Progress', group: 'Feedback', demo: ProgressExample },
]

export function Plate({ item }: { item: Entry }) {
  const Demo = item.demo
  const { selection } = useVariations()
  return (
    <div
      className="plate"
      style={{ backgroundColor: 'var(--stock-' + catalog.indexOf(item) + ')' }}
    >
      <Demo index={selection[item.id] ?? 0} />
      <StyleStrip id={item.id} label={item.name} />
    </div>
  )
}
