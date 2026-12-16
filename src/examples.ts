export const examples = {
  FileTree: `import { useState } from 'react'
import { FileTree } from './kit'

export default function Example() {
  const [file, setFile] = useState(
    'src/kit/pen.ts',
  )
  return (
    <FileTree
      paths={[
        'src/kit/Ink.tsx',
        'src/kit/pen.ts',
        'src/main.tsx',
      ]}
      value={file}
      onOpen={setFile}
    />
  )
}`,
  PixelText: `import { useState } from 'react'
import { PixelText } from './kit'

export default function Example() {
  const [word, setWord] = useState('Pixel')
  return (
    <label>
      <PixelText
        text={word}
        pixel={6}
        cursor
      />
      <input
        aria-label="Pixel text"
        maxLength={9}
        value={word}
        onChange={(e) =>
          setWord(e.target.value)
        }
      />
    </label>
  )
}`,
  ToolChain: `import { ToolChain } from './kit'

export default function Example() {
  return (
    <ToolChain
      steps={[
        {
          name: 'Read path',
          result: '7 curves',
        },
        {
          name: 'Draw frames',
          result: '5 paths',
        },
        {
          name: 'Measure paths',
          result: '25.6 KiB',
        },
      ]}
    />
  )
}`,
  FloatingWindow: `import {
  FloatingWindow,
  Sketch,
  Paper,
  Ink,
  oval,
} from './kit'

export default function Example() {
  return (
    <div
      style={{
        position: 'relative',
        height: 190,
      }}
    >
      <FloatingWindow
        title="Ink.svg"
        width={222}
      >
        <Sketch viewBox="0 0 180 80">
          <Paper
            d={oval(107, 33, 29, 28)}
            color="#d97757"
          />
          <Ink
            d={
              'M13 55 C49 75 65 12 45 33 ' +
              'C27 52 67 69 100 16 ' +
              'C125 -10 64 88 117 50 ' +
              'Q136 36 159 35'
            }
            width={3.6}
          />
        </Sketch>
      </FloatingWindow>
    </div>
  )
}`,
  SplitView: `import { useState } from 'react'
import { SplitView } from './kit'

export default function Example() {
  const [split, setSplit] = useState(50)
  return (
    <div style={{ height: 180 }}>
      <SplitView
        value={split}
        onChange={setSplit}
        before={<span>Ink</span>}
        after={<span>Type</span>}
      />
    </div>
  )
}`,
  FrameStrip: `import { useState } from 'react'
import { FrameStrip } from './kit'

export default function Example() {
  const [frame, setFrame] = useState(0)
  return (
    <FrameStrip
      count={5}
      value={frame}
      onChange={setFrame}
    />
  )
}`,
  SendButton: `import { SendButton } from './kit'

export default function Example() {
  return (
    <SendButton label="Send" done="Sent" />
  )
}`,
  SkySwitch: `import { useState } from 'react'
import { SkySwitch } from './kit'

export default function Example() {
  const [on, setOn] = useState(true)
  return (
    <SkySwitch
      label="Daylight"
      checked={on}
      onChange={setOn}
    />
  )
}`,
  SpringSlider: `import { useState } from 'react'
import { SpringSlider } from './kit'

export default function Example() {
  const [value, setValue] = useState(63)
  return (
    <SpringSlider
      label="Amount"
      value={value}
      onChange={setValue}
    />
  )
}`,
  TickBox: `import { useState } from 'react'
import { TickBox } from './kit'

export default function Example() {
  const [done, setDone] = useState(false)
  return (
    <TickBox
      label="Sketch"
      checked={done}
      onChange={setDone}
    />
  )
}`,
  Rosette: `import { useState } from 'react'
import { Rosette } from './kit'

export default function Example() {
  const [pause, setPause] = useState(false)
  return (
    <button
      type="button"
      aria-label="Pause"
      aria-pressed={pause}
      onClick={() => setPause(!pause)}
    >
      <Rosette paused={pause} />
    </button>
  )
}`,
  Stepper: `import { useState } from 'react'
import { Stepper } from './kit'

export default function Example() {
  const [n, setN] = useState(3)
  return (
    <Stepper
      label="Copies"
      value={n}
      onChange={setN}
    />
  )
}`,
  TextField: `import { useState } from 'react'
import { TextField } from './kit'

export default function Example() {
  const [text, setText] = useState('')
  return (
    <TextField
      label="Name"
      placeholder="Your name"
      value={text}
      onChange={setText}
    />
  )
}`,
  Heart: `import { useState } from 'react'
import { Heart } from './kit'

export default function Example() {
  const [liked, setLiked] = useState(true)
  return (
    <Heart
      checked={liked}
      onChange={setLiked}
    />
  )
}`,
  Rating: `import { useState } from 'react'
import { Rating } from './kit'

export default function Example() {
  const [rating, setRating] = useState(3)
  return (
    <Rating
      value={rating}
      onChange={setRating}
    />
  )
}`,
  Segments: `import { useState } from 'react'
import { Segments } from './kit'

export default function Example() {
  const [medium, setMedium] = useState('Ink')
  return (
    <Segments
      label="Medium"
      options={['Ink', 'Chalk', 'Pen']}
      value={medium}
      onChange={setMedium}
    />
  )
}`,
  SwatchSelect: `import { useState } from 'react'
import { SwatchSelect } from './kit'

export default function Example() {
  const [color, setColor] = useState('Clay')
  return (
    <SwatchSelect
      label="Color"
      options={{
        Clay: '#d77757',
        Moss: '#768b6b',
        Iris: '#9091bd',
      }}
      value={color}
      onChange={setColor}
    />
  )
}`,
  Progress: `import { useState } from 'react'
import { Progress } from './kit'

export default function Example() {
  const [n, setN] = useState(60)
  return (
    <button
      type="button"
      onClick={() =>
        setN(n === 100 ? 0 : n + 20)
      }
    >
      <Progress value={n} />
    </button>
  )
}`,
} as const

export function example(id: keyof typeof examples, folder = './kit') {
  return examples[id].replace("'./kit'", "'" + folder + "'")
}
