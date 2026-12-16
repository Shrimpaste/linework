import { useState } from 'react'
import type { ReactNode } from 'react'
import { Heart, Progress, Rating, Rosette, Segments, SendButton, SkySwitch, SpringSlider, Stepper, SwatchSelect, TextField, TickBox } from './kit'
import { Icon } from './kit/icons'
import { examples } from './examples'
import { useMotion } from './motion'
import { PixelDemo, ReelDemo, SplitDemo, TraceDemo, TreeDemo, WindowDemo } from './ToolDemos'

export const groups = ['All', 'Controls', 'Selection', 'Feedback', 'Tools'] as const
export type Group = (typeof groups)[number]
type Entry = {
  name: string
  id: keyof typeof examples
  group: Exclude<Group,'All'>
  color: string
  demo: () => ReactNode
}

function SwitchExample() {
  const [on, set] = useState(true)
  return <SkySwitch label="Daylight" checked={on} onChange={set} />
}
function SliderExample() {
  const [amount, set] = useState(63)
  return <SpringSlider label="Amount" value={amount} onChange={set} />
}
function Checklist() {
  const [checked, set] = useState([true, false, false])
  return <div className="checklist">{['Sketch', 'Review', 'Publish'].map((text,i) =>
    <TickBox key={text} checked={checked[i]} label={text} onChange={v => set(checked.map((c,j) => i === j ? v : c))} />)}</div>
}
function StepExample() {
  const [amount, set] = useState(3)
  return <Stepper label="Copies" value={amount} onChange={set} />
}
function TextExample() {
  const [text, set] = useState('')
  return <TextField label="Name" value={text} onChange={set} placeholder="Your name" />
}
function FavoriteExample() {
  const [value, set] = useState(true)
  return <Heart checked={value} onChange={set} />
}
function RatingExample() {
  const [stars, set] = useState(3)
  return <Rating value={stars} onChange={set}/>
}
function ModeExample() {
  const [mode, set] = useState('Ink')
  return <Segments label="Medium" options={['Ink','Chalk','Pen']} value={mode} onChange={set} />
}
function SwatchExample() {
  const [color,set] = useState('Clay')
  return <SwatchSelect label="Color" options={{Clay:'#d77757', Moss:'#768b6b', Iris:'#9091bd'}} value={color} onChange={set} />
}
function ProgressExample() {
  const [percent,set] = useState(60)
  return <button type="button" className="progress-demo" aria-label={'Advance progress, ' + percent + '%'}
    onClick={() => set(percent === 100 ? 0 : percent + 20)}><Progress value={percent} /></button>
}
function SpinnerExample() {
  const { running } = useMotion()
  const [paused,set] = useState(false)
  return <button type="button" className="spin-demo" aria-label={paused ? 'Resume spinner' : 'Pause spinner'}
    aria-pressed={paused} onClick={() => set(!paused)}>
    <Rosette paused={!running || paused} />
    <span><Icon name={paused ? 'play':'pause'} size={16}/></span>
  </button>
}

export const catalog: Entry[] = [
  { name:'Button', id:'SendButton', group:'Controls', color:'#efc5af', demo: () => <SendButton /> },
  { name:'Switch', id:'SkySwitch', group:'Selection', color:'#c2d5cf', demo: SwitchExample },
  { name:'Slider', id:'SpringSlider', group:'Controls', color:'#cecee6', demo: SliderExample },
  { name:'File tree', id:'FileTree', group:'Tools', color:'#e9e4db', demo: TreeDemo },
  { name:'Pixel type', id:'PixelText', group:'Tools', color:'#22221f', demo: PixelDemo },
  { name:'Tool chain', id:'ToolChain', group:'Tools', color:'#e5dfc6', demo: TraceDemo },
  { name:'Checkbox', id:'TickBox', group:'Selection', color:'#e6dfd1', demo: Checklist },
  { name:'Loader', id:'Rosette', group:'Feedback', color:'#e69c7e', demo: SpinnerExample },
  { name:'Stepper', id:'Stepper', group:'Controls', color:'#e8dbab', demo: StepExample },
  { name:'Text field', id:'TextField', group:'Controls', color:'#c7d6e4', demo: TextExample },
  { name:'Favorite', id:'Heart', group:'Feedback', color:'#e7d1cc', demo: FavoriteExample },
  { name:'Rating', id:'Rating', group:'Feedback', color:'#d3dac1', demo: RatingExample },
  { name:'Window', id:'FloatingWindow', group:'Tools', color:'#d0c9df', demo: WindowDemo },
  { name:'Split view', id:'SplitView', group:'Tools', color:'#eac6ab', demo: SplitDemo },
  { name:'Frame strip', id:'FrameStrip', group:'Tools', color:'#c7d9d5', demo: ReelDemo },
  { name:'Segmented control', id:'Segments', group:'Selection', color:'#e6d4b8', demo: ModeExample },
  { name:'Select', id:'SwatchSelect', group:'Selection', color:'#cccfbd', demo: SwatchExample },
  { name:'Progress', id:'Progress', group:'Feedback', color:'#d4c9da', demo: ProgressExample },
]

export function Plate({ item }: { item: Entry }) {
  const Demo = item.demo
  return <div className="plate" style={{ backgroundColor:item.color }}><Demo /></div>
}
