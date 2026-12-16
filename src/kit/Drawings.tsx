import { Sketch, Ink, Paper } from './Ink'
import { oval } from './pen'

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
      <Sketch viewBox="-2 -1 23 19" className="lw-flower" shapeRendering="crispEdges">
        <path d={pixelPath} fill="currentColor" />
        <path d="M8 5H11V7H8Z" fill="var(--lw-sun, #d97757)" />
      </Sketch>
    )
  return (
    <Sketch className="lw-flower" viewBox="0 0 158 136">
      <Ink d={stem} width={3.5} />
      <Paper d={flower} color="var(--lw-paper, #faf9f5)" />
      <Ink d={flower} width={3.6} seed={2} />
      <Paper d={oval(77, 51, 9, 9.5)} color="var(--lw-sun, #d97757)" />
    </Sketch>
  )
}

const samples = [
  'M5 16 C14 16 18 13 24 16 Q32 17 44 16',
  'M5 16 C14 16 18 6 24 16 Q32 24 44 16',
  'M5 16 C14 13 18 1 24 16 Q32 32 44 16',
  'M5 16 C7 3 16 3 24 16 C32 30 39 31 44 16',
  'M5 16 C15 -5 24 36 30 16 Q36 2 44 16',
]

export function WaveFrame({
  frame,
  thumbnail = false,
}: {
  frame: number
  thumbnail?: boolean
}) {
  return (
    <Sketch viewBox="0 0 49 32">
      <Ink
        d={samples[frame] ?? samples[0]}
        width={thumbnail ? 2.1 : 1.45}
        roughness={0.4}
        still={thumbnail}
      />
    </Sketch>
  )
}
