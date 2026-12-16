import test from 'node:test'
import assert from 'node:assert/strict'
import { makePen, oval, smoothPath, poses } from '../src/kit/pen.ts'
import { moveLayer, parts, readCurve, simplify, withWidth } from '../src/studio/curves.ts'
import { hand, layer, stroke, studies } from '../src/studies.ts'
import {
  chooseLayer,
  createHistory,
  record,
  selectedDrawing,
  travel,
} from '../src/studio/history.ts'
import { exportDrawing, render } from '../src/studio/render.ts'
import { matchFile } from '../src/source/bundle.ts'
import { example, examples } from '../src/examples.ts'

const loop = hand.layers.find((l) => l.name === 'Loop')
test('a gesture has repeatable, distinct poses and retains pressure when still', () => {
  const path = 'M22 81 C97 35 104 7 84 16 Q29 61 120 91'
  const a = makePen(path, { width: 5, seed: 71 }),
    b = makePen(path, { width: 5, seed: 71 })
  const frames = poses.map((n) => a(n))
  assert.equal(new Set(frames).size, 5)
  assert.deepEqual(
    frames,
    poses.map((n) => b(n))
  )
  assert.equal(a(0, 0), a(3, 0))
  assert.ok(a(0, 0).includes('A'))
  assert.ok(a(0, 0).endsWith('Z'))
  assert.notEqual(a(1), makePen(path, { width: 5, seed: 40 })(1))
})

test('closed shapes and open strokes produce valid geometry, malformed data fails fast', () => {
  assert.match(makePen(oval(54, 29, 11))(0), /ZM.+Z$/)
  assert.equal(smoothPath([[1, 2]]), '')
  assert.match(makePen('M0 2H20V19L5 8Z', { mode: 'paper' })(2), /^M[^A]+Z$/)
  assert.throws(() => makePen('M20 3A2 2 0 0 1 0 0'), /Unsupported/)
  assert.throws(() => makePen('M0 2Q30 9'), /Missing/)
  for (const s of studies) {
    const art = render(s.layers)
    for (let i = 0; i < 5; i++) {
      for (const item of art.frame(i)) {
        assert.ok(item.d.startsWith('M'))
        assert.doesNotMatch(item.d, /NaN|Infinity|undefined/)
      }
    }
    for (const l of s.layers) {
      for (const sub of parts(l)) {
        assert.ok(sub.to > sub.from)
        assert.doesNotThrow(() => makePen(sub.d)(0))
      }
    }
  }
})

test('a layer discloses its true paths, and a moved anchor carries the two neighboring handles', () => {
  assert.equal(parts(loop).length, 5)
  assert.deepEqual(
    parts(hand.layers.find((l) => l.name === 'Hand')).map((p) => p.name),
    ['Index', 'Palm', 'Folds']
  )
  const before = readCurve(loop.paths[0].d).handles
  const after = readCurve(moveLayer(loop, 8, -3, { path: 0, handle: 3 }).paths[0].d).handles
  for (const i of [2, 3, 4]) {
    assert.ok(Math.abs(after[i].x - before[i].x - 8) < 0.00001)
    assert.ok(Math.abs(after[i].y - before[i].y + 3) < 0.00001)
  }
  for (const i of [0, 1, 5, 6, 7]) assert.deepEqual(before[i], after[i])
  const thick = withWidth(loop, 10)
  assert.equal(thick.paths[0].width, 10)
  assert.equal(loop.paths[0].width, 7.25)
})

test('a paper cutout follows the moving contour', () => {
  const pencil = hand.layers.find((l) => l.name === 'Pencil')
  const moved = moveLayer(pencil, 25, 19, { path: 1, handle: 1 })
  const points = moved.paths.map((p) => readCurve(p.d).handles)
  assert.deepEqual(points[0][1], points[1][1])
  const movedAll = moveLayer(layer('Test', 'ink', stroke('M1 1H10V20', 2, 7)), 4, 7)
  assert.equal(movedAll.paths[0].d, 'M5,8L14,8L14,27')
})

test('freehand decimation preserves corners and endpoints', () => {
  assert.deepEqual(
    simplify([
      [4, 5],
      [6, 5],
      [9, 5],
      [17, 5],
      [17, 21],
    ]),
    [
      [4, 5],
      [17, 5],
      [17, 21],
    ]
  )
  const pts = [
    [1, 2],
    [12, 20],
    [17, 5],
    [1, 2],
  ]
  assert.deepEqual(simplify(pts), pts)
})

test('history is nondestructive, bounded, and removes the redo branch after an edit', () => {
  let h = createHistory(hand)
  h = chooseLayer(h, 'Disc')
  h = record(h, [])
  assert.equal(selectedDrawing(h).layers.length, 0)
  h = travel(h, -1)
  assert.equal(selectedDrawing(h).selection, 'Disc')
  h = record(h, [loop])
  assert.deepEqual(selectedDrawing(travel(h, 1)).layers, [loop])
  assert.equal(h.snapshots.length, 2)
  for (let i = 0; i < 104; i++) h = record(h, [loop])
  assert.equal(h.snapshots.length, 80)
  assert.equal(travel(h, 1000).at, 79)
  assert.equal(travel(h, -1000).at, 0)
  assert.equal(hand.layers.length, 9)
})

test('SVG export omits hidden layers and honors the chosen still or playback rate', () => {
  const art = render([loop, { ...loop, hidden: true }], 1.7)
  const options = {
    fps: 8,
    playing: false,
    frame: 4,
    theme: 'clay',
    mode: 'Ink',
    size: 5,
    split: 36,
  }
  const still = exportDrawing(art, options)
  assert.doesNotMatch(still, /animate/)
  assert.equal(still.match(/<path/g).length, 1)
  assert.ok(still.includes(art.frame(4)[0].d))
  const movie = exportDrawing(art, { ...options, playing: true })
  assert.equal(movie.match(/<animate/g).length, 5)
  assert.match(movie, /dur="1.25s"/)
  assert.match(movie, /calcMode="discrete"/)
})

test('examples use the correct relative import both in the clipboard and in the archive', () => {
  assert.equal(Object.keys(examples).length, 18)
  for (const id of Object.keys(examples)) {
    assert.ok(example(id).includes("from './kit'"))
    assert.ok(example(id, '../kit').includes("from '../kit'"))
    assert.ok(example(id).includes('<' + id))
  }
})

test('the local file resolver only returns an existing path in the kit', () => {
  const paths = ['src/kit/pen.ts', 'src/examples/SkySwitch.tsx', 'README.md']
  assert.equal(matchFile(paths, 'pen'), paths[0])
  assert.equal(matchFile(paths, './src/examples/Skyswitch.tsx'), paths[1])
  assert.equal(matchFile(paths, 'readme.md'), paths[2])
  assert.equal(matchFile(paths, '../README.md'), undefined)
  assert.equal(matchFile(paths, 'folders/elsewhere'), undefined)
})
