import { useState } from 'react'
import type { ReactNode } from 'react'
import { Heart, Progress, Rating, Rosette, Segments, SendButton, SkySwitch, SpringSlider, Stepper, SwatchSelect, TextField, TickBox } from './kit'
import { Icon } from './kit/icons'
import { useMotion } from './motion'

export const groups = ['All', 'Controls', 'Selection', 'Feedback'] as const
export type Group = (typeof groups)[number]
type Entry = {
  name: string
  id: string
  group: Exclude<Group,'All'>
  color: string
  demo: () => ReactNode
  code: string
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
  { name:'Button', id:'SendButton', group:'Controls', color:'#efc5af', demo: () => <SendButton />,
    code:'<SendButton label="Send" done="Sent" />' },
  { name:'Switch', id:'SkySwitch', group:'Selection', color:'#c2d5cf', demo: SwitchExample,
    code:'const [on, setOn] = useState(true)\nreturn <SkySwitch label="Daylight" checked={on} onChange={setOn} />' },
  { name:'Slider', id:'SpringSlider', group:'Controls', color:'#cecee6', demo: SliderExample,
    code:'const [value, setValue] = useState(63)\nreturn <SpringSlider label="Amount" value={value} onChange={setValue} />' },
  { name:'Checkbox', id:'TickBox', group:'Selection', color:'#e6dfd1', demo: Checklist,
    code:'const [done, setDone] = useState(false)\nreturn <TickBox label="Sketch" checked={done} onChange={setDone} />' },
  { name:'Loader', id:'Rosette', group:'Feedback', color:'#e69c7e', demo: SpinnerExample,
    code:'<Rosette label="Loading" />' },
  { name:'Stepper', id:'Stepper', group:'Controls', color:'#e8dbab', demo: StepExample,
    code:'const [n, setN] = useState(3)\nreturn <Stepper label="Copies" value={n} onChange={setN} />' },
  { name:'Text field', id:'TextField', group:'Controls', color:'#c7d6e4', demo: TextExample,
    code:'const [text, setText] = useState("")\nreturn <TextField label="Name" placeholder="Your name" value={text} onChange={setText} />' },
  { name:'Favorite', id:'Heart', group:'Feedback', color:'#e7d1cc', demo: FavoriteExample,
    code:'const [liked, setLiked] = useState(true)\nreturn <Heart checked={liked} onChange={setLiked} />' },
  { name:'Rating', id:'Rating', group:'Feedback', color:'#d3dac1', demo: RatingExample,
    code:'const [rating, setRating] = useState(3)\nreturn <Rating value={rating} onChange={setRating} />' },
  { name:'Segmented control', id:'Segments', group:'Selection', color:'#e6d4b8', demo: ModeExample,
    code:'const [medium, setMedium] = useState("Ink")\nreturn <Segments label="Medium" options={["Ink", "Chalk", "Pen"]} value={medium} onChange={setMedium} />' },
  { name:'Select', id:'SwatchSelect', group:'Selection', color:'#cccfbd', demo: SwatchExample,
    code:'const [color, setColor] = useState("Clay")\nreturn <SwatchSelect label="Color" options={{ Clay: "#d77757", Moss: "#768b6b", Iris: "#9091bd" }} value={color} onChange={setColor} />' },
  { name:'Progress', id:'Progress', group:'Feedback', color:'#d4c9da', demo: ProgressExample,
    code:'<Progress value={60} />' },
]

export function example(item: Entry) {
  const body = item.code.startsWith('const') ? item.code : 'return ' + item.code
  return (body.startsWith('const') ? 'import { useState } from "react"\n' : '')
    + 'import { ' + item.id + ' } from "./kit"\n\n'
    + 'export default function Example() {\n  ' + body.replaceAll('\n','\n  ') + '\n}'
}

export function Plate({ item }: { item: Entry }) {
  const Demo = item.demo
  return <div className="plate" style={{ backgroundColor:item.color }}><Demo /></div>
}
