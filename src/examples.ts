export const examples = {
  FileTree: 'const [file, setFile] = useState("src/kit/pen.ts")\nreturn <FileTree paths={["src/kit/Ink.tsx", "src/kit/pen.ts", "src/main.tsx"]} value={file} onOpen={setFile} />',
  PixelText: '<PixelText text="Pixel" pixel={6} cursor />',
  ToolChain: '<ToolChain steps={[{ name: "Read path", result: "6 curves" }, { name: "Draw frames", result: "5 paths" }]} />',
  FloatingWindow: '<div style={{position:"relative", height:220}}>\n  <FloatingWindow title="Sketch" width={220}>\n    <p>Preview</p>\n  </FloatingWindow>\n</div>',
  SplitView: 'const [split, setSplit] = useState(50)\nreturn <div style={{height:180}}>\n  <SplitView value={split} onChange={setSplit} before={<span>Ink</span>} after={<span>Type</span>} />\n</div>',
  FrameStrip: 'const [frame, setFrame] = useState(0)\nreturn <FrameStrip count={5} value={frame} onChange={setFrame} />',
  SendButton: '<SendButton label="Send" done="Sent" />',
  SkySwitch: 'const [on, setOn] = useState(true)\nreturn <SkySwitch label="Daylight" checked={on} onChange={setOn} />',
  SpringSlider: 'const [value, setValue] = useState(63)\nreturn <SpringSlider label="Amount" value={value} onChange={setValue} />',
  TickBox: 'const [done, setDone] = useState(false)\nreturn <TickBox label="Sketch" checked={done} onChange={setDone} />',
  Rosette: '<Rosette label="Loading" />',
  Stepper: 'const [n, setN] = useState(3)\nreturn <Stepper label="Copies" value={n} onChange={setN} />',
  TextField: 'const [text, setText] = useState("")\nreturn <TextField label="Name" placeholder="Your name" value={text} onChange={setText} />',
  Heart: 'const [liked, setLiked] = useState(true)\nreturn <Heart checked={liked} onChange={setLiked} />',
  Rating: 'const [rating, setRating] = useState(3)\nreturn <Rating value={rating} onChange={setRating} />',
  Segments: 'const [medium, setMedium] = useState("Ink")\nreturn <Segments label="Medium" options={["Ink", "Chalk", "Pen"]} value={medium} onChange={setMedium} />',
  SwatchSelect: 'const [color, setColor] = useState("Clay")\nreturn <SwatchSelect label="Color" options={{ Clay: "#d77757", Moss: "#768b6b", Iris: "#9091bd" }} value={color} onChange={setColor} />',
  Progress: '<Progress value={60} />',
} as const

export function example(id: keyof typeof examples, folder = "./kit") {
  const body = examples[id].startsWith('const') ? examples[id] : 'return ' + examples[id]
  return (body.startsWith('const') ? 'import { useState } from "react"\n' : '')
    + 'import { ' + id + ' } from "' + folder + '"\n\n'
    + 'export default function Example() {\n  ' + body.replaceAll('\n','\n  ') + '\n}'
}

