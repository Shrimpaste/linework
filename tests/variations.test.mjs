import assert from 'node:assert/strict'
import test from 'node:test'
import { variants } from '../src/kit/variants.ts'
import { loaderFrames } from '../src/kit/loading.ts'
import { loaderSvg } from '../src/loaderSvg.ts'
import { choices, example, exampleFiles, examplePath } from '../src/examples.ts'

test('every variant has its own resolvable example and uses the kit entry point', () => {
  const unique = new Set(exampleFiles.map((item) => item.path))
  assert.equal(unique.size, 33)
  assert.equal(unique.size, exampleFiles.length)
  for (const { id, index, path } of exampleFiles) {
    const dir = index ? '../../kit' : '../kit'
    const code = example(id, dir, index)
    assert.equal(path, examplePath(id, index))
    assert.ok(code.includes("from '" + dir + "'"))
    const name = choices(id)[index]
    if (name) {
      assert.ok(code.includes('variant="' + name + '"'))
      assert.ok(example(id, './kit', index).includes('variant="' + name + '"'))
    }
  }
  assert.ok(example('Loader', './kit', 2, 12).includes('fps={12}'))
})

test('the six rays rotate through each contraction and expansion without a seam', () => {
  const frames = loaderFrames('rays')
  assert.equal(frames.length, 60)
  const reach = (d) =>
    Math.max(
      ...Array.from(d.matchAll(/[ML]([.\d]+),([.\d]+)/g), ([, x, y]) =>
        Math.hypot(+x - 50, +y - 50)
      )
    )
  let sum = 0
  for (const [i, f] of frames.entries()) {
    assert.equal(f.ink.match(/M/g).length, 6)
    const delta = (frames[(i + 1) % frames.length].turn - f.turn + 360) % 360
    assert.ok(delta >= 3 && delta <= 9)
    sum += delta
    if (i % 10 === 0) {
      assert.ok(reach(frames[i + 5].ink) < reach(f.ink) * 0.76)
      assert.equal(frames[(i + 10) % frames.length].ink, f.ink)
    }
  }
  assert.equal(sum, 360)
})

test('each loader has distinct rendered frames and exports a self-contained animation', () => {
  for (const variant of variants.Loader) {
    const frames = loaderFrames(variant)
    assert.equal(new Set(frames.map((f) => JSON.stringify(f))).size, frames.length)
    for (const fps of [2, 4, 6, 8, 12, 16]) {
      const svg = loaderSvg(variant, fps)
      assert.equal(svg.match(/<g class=/g).length, frames.length)
      assert.ok(svg.includes('prefers-reduced-motion'))
      assert.doesNotMatch(svg, /<script|NaN|Infinity|undefined|href="(?!#)/)
      for (const [, id] of svg.matchAll(/href="#([^"]+)"/g))
        assert.ok(svg.includes('id="' + id + '"'))
    }
  }
})

test('the satellite moves above and below the planet on independent ink layers', () => {
  const frames = loaderFrames('orbit')
  frames.forEach((f, i) => {
    assert.equal(!!f.far, i >= 10)
    assert.equal(!!f.near, i < 10)
    assert.ok(f.paper && f.front && f.ink)
  })
})
