import { variants } from './kit/variants.ts'
import type { VariantId } from './kit/variants.ts'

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
import { PixelText, Icon } from './kit'

export default function Example() {
  const [word, setWord] = useState('Pixel')
  return (
    <label className="lw-prompt">
      <PixelText
        text={word}
        pixel={6}
        cursor
      />
      <span>
        <Icon name="terminal" size={15} />
        <input
          aria-label="Pixel text"
          maxLength={9}
          spellCheck={false}
          value={word}
          onChange={(e) =>
            setWord(e.target.value)
          }
        />
      </span>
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
          result: '3 curves',
        },
        {
          name: 'Draw frames',
          result: '5 paths',
        },
        {
          name: 'Measure paths',
          result: '6.6 KiB',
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
import { SplitView, Flower } from './kit'

export default function Example() {
  const [split, setSplit] = useState(50)
  return (
    <div
      className="lw-proof"
      style={{ height: 180 }}
    >
      <SplitView
        value={split}
        onChange={setSplit}
        before={<Flower />}
        after={<Flower pixel />}
      />
    </div>
  )
}`,
  FrameStrip: `import { useState } from 'react'
import { FrameStrip, WaveFrame } from './kit'

export default function Example() {
  const [frame, setFrame] = useState(2)
  return (
    <div className="lw-reel">
      <WaveFrame frame={frame} />
      <FrameStrip
        count={5}
        value={frame}
        onChange={setFrame}
        renderFrame={(i) => (
          <WaveFrame frame={i} thumbnail />
        )}
      />
    </div>
  )
}`,
  SendButton: `import { SendButton } from './kit'

export default function Example() {
  return (
    <SendButton
      variant="paper"
      label="Send"
      done="Sent"
    />
  )
}`,
  SkySwitch: `import { useState } from 'react'
import { SkySwitch } from './kit'

export default function Example() {
  const [on, setOn] = useState(true)
  return (
    <SkySwitch
      variant="sky"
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
      variant="spring"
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
  Loader: `import {
  LineworkProvider,
  Loader,
} from './kit'

export default function Example() {
  return (
    <LineworkProvider fps={8}>
      <Loader variant="rays" />
    </LineworkProvider>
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
      variant="heart"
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
      className="lw-advance"
      aria-label={'Advance progress, ' + n + '%'}
      onClick={() =>
        setN(n === 100 ? 0 : n + 20)
      }
    >
      <Progress
        variant="hatch"
        value={n}
      />
    </button>
  )
}`,
} as const

export type ExampleId = keyof typeof examples

export function choices(id: ExampleId): readonly string[] {
  return Object.hasOwn(variants, id) ? variants[id as VariantId] : []
}

export function example(id: ExampleId, folder = './kit', index = 0, fps = 8) {
  const code = examples[id]
    .replace("'./kit'", "'" + folder + "'")
    .replace('fps={8}', 'fps={' + fps + '}')
  const variant = choices(id)[index]
  return variant ? code.replace(/variant="\w+"/, 'variant="' + variant + '"') : code
}

export function examplePath(id: ExampleId, index = 0) {
  const name = choices(id)[index]
  return index && name
    ? 'src/variants/' + id + '/' + name[0].toUpperCase() + name.slice(1) + '.tsx'
    : 'src/examples/' + id + '.tsx'
}

export const exampleFiles = (Object.keys(examples) as ExampleId[]).flatMap((id) =>
  Array.from({ length: choices(id).length || 1 }, (_, index) => ({
    id,
    index,
    path: examplePath(id, index),
  }))
)
