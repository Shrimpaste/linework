// Run against the release files on a separate local port, never a user's
// open tab or development server. Set LINEWORK_BROWSER to a Playwright channel.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { build, preview } from 'vite'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { strFromU8, unzipSync } from 'fflate'
import { example, exampleFiles, examples } from '../src/examples.ts'
import { poses } from '../src/kit/pen.ts'
import { loaderSvg } from '../src/loaderSvg.ts'
import { variants } from '../src/kit/variants.ts'
import { loaderFrames } from '../src/kit/loading.ts'

const channel =
  process.env.LINEWORK_BROWSER || (process.platform === 'win32' ? 'msedge' : undefined)
const out = '.qa/release'
await mkdir(out, { recursive: true })
await build({ logLevel: 'error' })
await import('../scripts/portable.mjs')
const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' })
const origin = server.resolvedUrls.local[0]
const errors = []
let browser
const button = (root, name) => root.getByRole('button', { name, exact: true })
const combo = (root, name) => root.getByRole('combobox', { name, exact: true })
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function tab(width = 1366, height = 848, motion = 'no-preference') {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: width < 650,
    reducedMotion: motion,
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text().slice(0, 300))
  })
  page.on('requestfailed', (r) => {
    if (!r.failure()?.errorText.includes('ABORTED')) errors.push(r.url())
  })
  return page
}
async function audit(page, where) {
  const result = await new AxeBuilder({ page }).analyze()
  assert.deepEqual(
    result.violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary]),
    [],
    where
  )
}
async function capture(page, tag) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: out + '/' + tag + '.png', fullPage: true })
}
async function waitForRoute(p, hash) {
  await p.waitForFunction((hash) => location.hash === hash, hash)
  await p.waitForSelector('main:visible h1')
}
async function assertViewport(page, tag) {
  const dims = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
  assert.ok(dims[0] <= dims[1], tag + ' overflows ' + dims.join('/'))
}
async function motion(p) {
  const line = p.locator('.artwork g').nth(3).locator('path').first()
  const fingerprint = () => line.getAttribute('d')
  const a = await fingerprint()
  await pause(280)
  assert.notEqual(await fingerprint(), a)
  const b = p.getByRole('switch', { name: 'Line boil' })
  await b.click()
  const paused = await fingerprint()
  await pause(320)
  assert.equal(await fingerprint(), paused)
  assert.equal(
    await p.locator('.artwork').evaluate((el) => getComputedStyle(el).pointerEvents),
    'none'
  )
  assert.equal(await p.locator('audio,video').count(), 0)
  await b.click()
  const fps = combo(p, 'Frame rate')
  await fps.click()
  const list = p.getByRole('listbox', { name: 'Frame rate' })
  const trigger = await fps.boundingBox()
  await pause(220)
  const menu = await list.boundingBox()
  assert.ok(Math.abs(trigger.width - menu.width) <= 1 && Math.abs(trigger.x - menu.x) <= 1)
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  assert.equal(await fps.innerText(), '12 fps')
  await fps.click()
  await p.keyboard.press('Escape')
  assert.equal(await fps.getAttribute('aria-expanded'), 'false')
}
async function walkGallery(p) {
  const card = (name) => p.getByRole('article', { name, exact: true })
  const shell = p.locator('.library')
  assert.equal(await shell.locator('article:visible').count(), 18)
  await motion(p)
  await button(card('Button'), 'Send').click()
  assert.ok(await button(card('Button'), 'Sent').isVisible())
  const sky = card('Switch').getByRole('switch')
  await sky.click()
  assert.equal(await sky.getAttribute('aria-checked'), 'false')
  const amount = card('Slider').getByRole('slider')
  await amount.focus()
  await p.keyboard.press('End')
  assert.equal(await amount.inputValue(), '100')
  const tree = card('File tree').getByRole('tree')
  await tree.getByRole('treeitem', { name: 'kit' }).click()
  await pause(350)
  assert.equal(await tree.getByRole('treeitem', { name: 'Ink.tsx' }).count(), 0)
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  assert.equal(
    await tree.getByRole('treeitem', { name: 'pen.ts' }).getAttribute('aria-selected'),
    'true'
  )
  await card('Pixel type').getByRole('textbox').fill('STUDIO-02')
  assert.ok(await card('Pixel type').getByRole('img', { name: 'STUDIO-02' }).isVisible())
  await button(card('Tool chain'), 'Run again').click()
  assert.equal(await card('Tool chain').locator('li').count(), 3)
  await card('Checkbox').locator('label').nth(1).click()
  assert.equal(await card('Checkbox').getByRole('checkbox').nth(1).isChecked(), true)
  await button(card('Loader'), 'Pause spinner').click()
  assert.equal(
    await card('Loader').locator('.lw-loading').getAttribute('data-paused'),
    'true'
  )
  await button(card('Stepper'), 'Increase Copies').click()
  assert.equal(await card('Stepper').locator('output').innerText(), '4')
  await card('Text field').getByRole('textbox').fill('Draft')
  await button(card('Text field'), 'Clear input').click()
  assert.equal(await card('Text field').getByRole('textbox').inputValue(), '')
  await button(card('Favorite'), 'Favorite').click()
  assert.equal(
    await button(card('Favorite'), 'Favorite').getAttribute('aria-pressed'),
    'false'
  )
  await card('Rating').locator('label').last().click()
  assert.equal(await card('Rating').getByRole('radio').last().isChecked(), true)
  await windowMotion(card('Window'))
  const divider = card('Split view').getByRole('slider')
  await divider.focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await divider.getAttribute('aria-valuenow'), '53')
  await card('Frame strip').locator('label').last().click()
  assert.equal(await card('Frame strip').getByRole('radio').last().isChecked(), true)
  await card('Segmented control').locator('label').nth(1).click()
  assert.equal(await card('Segmented control').getByRole('radio').nth(1).isChecked(), true)
  const color = combo(card('Select'), 'Color')
  await color.click()
  await p.keyboard.press('End')
  await p.keyboard.press('Enter')
  assert.equal(await color.innerText(), 'Iris')
  await card('Progress').locator('.lw-advance').click()
  assert.equal(
    await card('Progress').getByRole('progressbar').getAttribute('aria-valuenow'),
    '80'
  )
  await button(p, 'Tools').click()
  assert.equal(await shell.locator('article:visible').count(), 6)
  await button(p, 'All').click()
  await button(p, 'Reset components').click()
  assert.equal(await sky.getAttribute('aria-checked'), 'true')
  await card('Switch').locator('.caption').click()
  const dialog = p.getByRole('dialog')
  await dialog.locator('.hljs-keyword').first().waitFor()
  assert.match(
    await dialog.locator('code').evaluate((el) => getComputedStyle(el).fontFamily),
    /JetBrains Mono/
  )
  await button(dialog, 'Copy code').click()
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /checked=\{on\}/)
  await audit(p, 'example')
  await p.keyboard.press('Escape')
  await p.evaluate(() => scrollTo(0, 0))
  await pause(360)
  await audit(p, 'component gallery')
  await capture(p, 'gallery')
  console.log('✓ All 18 controls, gallery filters, code, window transitions, motion')
}

async function styles(p) {
  const card = (name) => p.getByRole('article', { name, exact: true })
  const radio = (root, name) => root.getByRole('radio', { name, exact: true })
  await p.goto(origin + '?ink=clay#components/loader', { waitUntil: 'networkidle' })
  const loader = card('Loader')
  const rect = await loader.boundingBox()
  assert.ok(rect.y > 0 && rect.y + rect.height < p.viewportSize().height)
  const art = loader.locator('.lw-loading')
  const drawing = () => art.locator('svg').innerHTML()
  const running = await drawing()
  await pause(340)
  assert.notEqual(await drawing(), running)
  await button(loader, 'Pause spinner').click()
  const paused = await drawing()
  await pause(310)
  assert.equal(await drawing(), paused)
  const frame = async () => Number(await art.getAttribute('data-frame'))
  const n = await frame()
  await button(loader, 'Previous loader frame').click()
  assert.equal(await frame(), ((n + 58) % 60) + 1)
  await button(loader, 'Next loader frame').click()
  assert.equal(await drawing(), paused)
  const toggle = button(loader, 'Resume spinner')
  await toggle.press('ArrowRight')
  assert.equal(await frame(), (n % 60) + 1)
  await toggle.press('ArrowLeft')
  const rectDrag = await toggle.boundingBox()
  const x = rectDrag.x + rectDrag.width / 2,
    y = rectDrag.y + rectDrag.height / 2
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x + 97, y + 2, { steps: 12 })
  await p.mouse.up()
  await pause(180)
  assert.equal(await frame(), ((n + 11) % 60) + 1)
  assert.equal(await art.getAttribute('data-paused'), 'true')
  await radio(loader, 'Rays').focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await art.getAttribute('data-variant'), 'circle')
  assert.equal(await art.getAttribute('data-paused'), 'true')
  for (const name of variants.Loader) {
    await loader.locator('input[value="' + name + '"]').check()
    assert.equal(await art.getAttribute('data-variant'), name)
  }
  await button(loader, 'Resume spinner').click()
  await loader.locator('.caption').click()
  const modal = p.getByRole('dialog')
  await radio(modal, 'Orbit').check()
  await combo(modal, 'Frame rate').click()
  await p.getByRole('option', { name: '12 fps', exact: true }).click()
  const code = modal.locator('code')
  await code.locator('.hljs-keyword').first().waitFor()
  assert.match(await code.innerText(), /variant="orbit"/)
  assert.match(await code.innerText(), /fps=\{12\}/)
  const [download] = await Promise.all([
    p.waitForEvent('download'),
    button(modal, 'Download animated SVG').click(),
  ])
  assert.equal(await readFile(await download.path(), 'utf8'), loaderSvg('orbit', 12))
  await audit(p, 'loader detail')
  await capture(p, 'loader-detail')
  await modal.getByRole('link', { name: 'React' }).click()
  await waitForRoute(p, '#source/src/variants/Loader/Orbit.tsx')
  const panel = p.locator('.source')
  await panel.locator('.reader-code').waitFor()
  await button(panel, 'Preview').click()
  await panel.locator('.lw-loading[data-variant="orbit"]').waitFor()
  await button(panel, 'Console').click()
  const prompt = panel.getByRole('textbox', { name: 'Kit command' })
  await prompt.fill('preview loader wave')
  await prompt.press('Enter')
  await panel.locator('.lw-loading[data-variant="wave"]').waitFor()
  await button(panel, 'Open Loader example').click()
  await waitForRoute(p, '#source/src/variants/Loader/Wave.tsx')
  await panel.locator('.reader-code code').waitFor()
  assert.match(await panel.locator('.reader-code code').innerText(), /variant="wave"/)
  await p.locator('nav a[href="#components"]').click()
  await waitForRoute(p, '#components')
  const send = card('Button'),
    sky = card('Switch'),
    slider = card('Slider')
  await radio(send, 'Post').check()
  await button(send, 'Send').click()
  assert.ok(await button(send, 'Sent').isVisible())
  await radio(send, 'Terminal').check()
  assert.ok(await button(send, 'Sent').isVisible())
  await radio(sky, 'Lamp').check()
  await sky.getByRole('switch').click()
  await radio(sky, 'Binary').check()
  assert.equal(await sky.getByRole('switch').getAttribute('aria-checked'), 'false')
  await radio(slider, 'Ruler').check()
  await slider.getByRole('slider').press('ArrowRight')
  await radio(slider, 'Levels').check()
  assert.equal(await slider.getByRole('slider').inputValue(), '64')
  const favorite = card('Favorite'),
    progress = card('Progress')
  await radio(favorite, 'Bookmark').check()
  await button(favorite, 'Favorite').click()
  await radio(favorite, 'Star').check()
  assert.equal(await button(favorite, 'Favorite').getAttribute('aria-pressed'), 'false')
  await radio(progress, 'Dial').check()
  await progress.locator('.lw-advance').click()
  await radio(progress, 'Blocks').check()
  assert.equal(await progress.getByRole('progressbar').getAttribute('aria-valuenow'), '80')
  await progress.locator('.lw-advance').click()
  await pause(350)
  await progress.screenshot({ path: out + '/complete.png' })
  await button(p, 'Reset components').click()
  assert.ok(await radio(loader, 'Rays').isChecked())
  await button(p, 'Controls').click()
  assert.ok(await loader.isHidden())
  await p.locator('nav a[href="#about"]').click()
  await waitForRoute(p, '#about')
  await p.goto(origin + '?ink=clay#components/loader')
  await loader.waitFor()
  await p.waitForFunction(() => {
    const rect = document.getElementById('components/loader').getBoundingClientRect()
    return rect.y > 0 && rect.bottom < innerHeight
  })
  console.log(
    '✓ Style selectors, retained control state, SVG download, per-style previews and code'
  )
}

async function checkLoaderFiles() {
  const files = unzipSync(await readFile('dist/linework-loaders.zip'))
  const p = await tab(96, 96)
  await p.context().setOffline(true)
  for (const name of variants.Loader) {
    const text = strFromU8(files['linework-loaders/' + name + '.svg'])
    assert.equal(text, loaderSvg(name))
    const file = resolve(out, 'loader-' + name + '.svg')
    await writeFile(file, text)
    await p.goto(pathToFileURL(file).href)
    const sequence = await p.evaluate((count) => {
      const fx = document.getAnimations()
      for (const a of fx) a.pause()
      const items = Array.from(document.querySelectorAll('g'))
      return Array.from({ length: count * 2 }, (_, i) => {
        for (const a of fx) a.currentTime = (i + 0.45) * 125
        return items.flatMap((el, k) =>
          Number(getComputedStyle(el).opacity) === 1 ? [k] : []
        )
      })
    }, loaderFrames(name).length)
    assert.deepEqual(
      sequence,
      sequence.map((_, i) => [i % loaderFrames(name).length]),
      name
    )
  }
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.waitForFunction(() => document.getAnimations().length === 0)
  assert.equal(
    await p
      .locator('g')
      .first()
      .evaluate((el) => getComputedStyle(el).opacity),
    '1'
  )
  await p.close()
  console.log(
    '✓ Offline playback of six standalone SVGs for two full loops, including reduced motion fallback'
  )
}

async function windowMotion(root) {
  const win = root.locator('.lw-window').first()
  await win.scrollIntoViewIfNeeded()
  const handle = win.locator('.lw-handle').first()
  await handle.press('ArrowRight')
  const size = () =>
    win.evaluate((el) => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight])
  const first = await size()
  for (const action of [
    'Minimize',
    'Restore',
    'Maximize',
    'Minimize',
    'Restore',
    'Restore size',
  ]) {
    await button(win, action).first().click()
    const tween = await win.evaluate(async (el) => {
      const fx = el
        .getAnimations()
        .find((a) => a.effect?.getKeyframes().some((frame) => 'height' in frame))
      if (!fx) return false
      fx.pause()
      fx.currentTime = 70
      const mid = el.offsetHeight
      const list = fx.effect.getKeyframes().map((frame) => Number.parseInt(frame.height))
      fx.finish()
      await fx.finished
      return mid > Math.min(...list) && mid < Math.max(...list)
    })
    assert.ok(tween, action + ' should interpolate geometry')
    if (action === 'Minimize') assert.ok((await size())[3] <= 40)
  }
  assert.deepEqual(await size(), first)
}
async function saveSVG(p) {
  const [file] = await Promise.all([
    p.waitForEvent('download'),
    button(p, 'Export SVG').click(),
  ])
  const svg = await readFile(await file.path(), 'utf8')
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|<script/)
  assert.ok(
    await p.evaluate(
      (text) =>
        !new DOMParser().parseFromString(text, 'image/svg+xml').querySelector('parsererror'),
      svg
    )
  )
  return svg
}
async function openExport(svg, tag) {
  const file = resolve(out, tag + '.svg')
  await writeFile(file, svg)
  const p = await tab(720, 420)
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(file).href)
  assert.equal(await p.evaluate(() => document.contentType), 'image/svg+xml')
  const sequence = await p.evaluate(
    ({ count, fps }) => {
      const art = document.documentElement
      const groups = [...art.children].filter((g) => g.querySelector('animate'))
      art.pauseAnimations()
      if (!groups.length) return []
      return Array.from({ length: count + 1 }, (_, i) => {
        art.setCurrentTime((i + 0.5) / fps)
        return groups.flatMap((g, index) =>
          +getComputedStyle(g).opacity === 1 ? [index] : []
        )
      })
    },
    { count: poses.length, fps: 12 }
  )
  await p.screenshot({ path: out + '/' + tag + '.png' })
  if (sequence.length) {
    assert.deepEqual(
      sequence,
      [...poses, poses[0]].map((n) => [n])
    )
    // Check that the embedded paper pattern actually paints pixels.
    const grain = await p.screenshot()
    await p.locator('use').evaluateAll((nodes) => nodes.forEach((n) => n.remove()))
    assert.ok(!grain.equals(await p.screenshot()))
  }
  await p.close()
  return sequence
}
async function studio(p) {
  await p.locator('nav a[href="#studio"]').click()
  await waitForRoute(p, '#studio')
  await pause(640)
  assert.equal(await p.locator('select:visible').count(), 0)
  const root = p.locator('.studio')
  const rail = root.locator('.layer-list')
  await capture(p, 'studio')
  await audit(p, 'studio')
  assert.equal(await rail.locator('.layer').count(), 9)
  const menu = combo(root, 'Drawing')
  await menu.click()
  await pause(370)
  const list = p.getByRole('listbox', { name: 'Drawing' })
  assert.ok(Math.abs((await menu.boundingBox()).width - (await list.boundingBox()).width) < 1)
  await p.getByRole('option', { name: 'Orbit.svg' }).click()
  await pause(420)
  assert.equal(await rail.locator('.layer').count(), 7)
  await menu.click()
  await p.getByRole('option', { name: 'Pencil.svg' }).click()
  await pause(480)
  const title = root.locator('.layers-heading')
  await title.click()
  await pause(320)
  assert.equal(await title.getAttribute('aria-expanded'), 'false')
  await title.click()
  await pause(90)
  const opacity = await rail
    .locator('.layer')
    .evaluateAll((rows) => rows.map((el) => +getComputedStyle(el).opacity))
  assert.ok(opacity[0] > opacity.at(-1), 'staggered layer disclosure')
  await button(root, 'Expand Loop').click()
  await button(rail, 'Curve 03').click()
  await button(root.getByRole('group', { name: 'View', exact: true }), 'Ink').click()
  await pause(380)
  const knobs = root.locator('[data-handle]')
  assert.equal(await knobs.count(), 4)
  await capture(p, 'curve')
  const anchor = knobs.first()
  const box = await anchor.boundingBox()
  const before = await anchor.getAttribute('transform')
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await p.mouse.down()
  await p.mouse.move(box.x - 36, box.y + 23, { steps: 7 })
  await p.mouse.up()
  assert.notEqual(await anchor.getAttribute('transform'), before)
  await button(root, 'Undo').click()
  await button(root, 'Redo').click()
  await button(root, 'Show path').click()
  await root.locator('.curve-source').waitFor()
  await button(root, 'Close window').click()
  await button(root, 'Hide Disc').click()
  await button(root, 'Show Disc').click()
  const animated = await saveSVG(p)
  assert.equal(animated.match(/<animate/g)?.length, 5)
  assert.equal((await openExport(animated, 'linework-ink')).length, poses.length + 1)
  await root.locator('.lw-frames label').nth(3).click()
  assert.equal(await root.getByRole('switch').getAttribute('aria-checked'), 'false')
  await button(root, 'Split').click()
  const divider = root.getByRole('slider', { name: 'Ink to pixels' })
  await divider.press('Shift+ArrowRight')
  assert.equal(await divider.getAttribute('aria-valuenow'), '59')
  await combo(root, 'Pixel resolution').click()
  await p.getByRole('option', { name: '144 × 84' }).click()
  const svg = await saveSVG(p)
  assert.match(svg, /crispEdges/)
  assert.match(svg, /clipPath/)
  assert.doesNotMatch(svg, /<animate/)
  const paths = await root
    .locator('.drawing-sheet > g:first-child path:not([fill^="url"])')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('d')))
  assert.ok(paths.length > 0 && paths.every((path) => svg.includes('d="' + path + '"')))
  assert.deepEqual(await openExport(svg, 'linework-split'), [])
  await menu.click()
  await p.getByRole('option', { name: 'Blank.svg' }).click()
  assert.ok(await button(root, 'Export SVG').isDisabled())
  const paper = await root.locator('.artboard').boundingBox()
  await p.mouse.move(paper.x + 30, paper.y + 55)
  await p.mouse.down()
  await p.mouse.move(paper.x + paper.width - 45, paper.y + paper.height - 65, { steps: 22 })
  await p.mouse.up()
  assert.ok(await button(root, 'Stroke 1').isVisible())
  await button(root, 'Clear drawing').click()
  await button(root, 'Undo').click()
  assert.equal(await rail.locator('.layer').count(), 1)
  await menu.click()
  await p.getByRole('option', { name: 'Pencil.svg' }).click()
  assert.equal(await rail.locator('.layer').count(), 9)
  await button(root, 'Play frames').click()
  console.log('✓ Studio menu, layers, curve editing, history, pen and exported SVG')
}

async function source(p) {
  const [file] = await Promise.all([
    p.waitForEvent('download'),
    p.locator('header .download').click(),
  ])
  const archive = await readFile(await file.path())
  const entries = unzipSync(archive)
  for (const { id, index, path } of exampleFiles)
    assert.equal(
      strFromU8(entries['linework/' + path]),
      example(id, index ? '../../kit' : '../kit', index) + '\n'
    )
  const hash = createHash('sha256').update(archive).digest('hex')
  for (const id of Object.keys(examples))
    assert.ok(entries['linework/src/examples/' + id + '.tsx'])
  await p.locator('nav a[href="#source"]').click()
  const panel = p.locator('.source')
  await panel.locator('.terminal-output').waitFor()
  await pause(650)
  await capture(p, 'source')
  await audit(p, 'source explorer')
  await button(panel, 'Calculate SHA-256').click()
  assert.ok((await panel.locator('.hash-info').first().textContent()).includes(hash))
  await button(panel, 'Calculate SHA-256').click()
  const prompt = panel.getByRole('textbox', { name: 'Kit command' })
  const run = async (cmd) => {
    await prompt.fill(cmd)
    await prompt.press('Enter')
  }
  await run('preview slider')
  await panel.locator('.source-window .lw-range').waitFor()
  await button(panel, 'Open Slider example').click()
  const code = panel.locator('.reader-code code')
  await code.waitFor()
  const expected = strFromU8(entries['linework/src/examples/SpringSlider.tsx'])
  assert.equal(await code.textContent(), expected)
  await button(panel, 'Copy').click()
  // The Windows clipboard converts LF to CRLF. File text above stays byte-for-byte.
  assert.equal(
    (await p.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n'),
    expected
  )
  await pause(400)
  await capture(p, 'code')
  await button(panel, 'Preview').click()
  await windowMotion(panel.locator('.source-window'))
  await button(panel, 'Close window').click()
  await button(panel, 'Console').click()
  await run('open pen.ts')
  await waitForRoute(p, '#source/src/kit/pen.ts')
  await code.waitFor()
  assert.equal(await code.textContent(), strFromU8(entries['linework/src/kit/pen.ts']))
  await audit(p, 'code view')
  const reader = panel.locator('.reader-code')
  await reader.evaluate((el) => (el.scrollTop = 247))
  await p.locator('nav a[href="#about"]').click()
  await waitForRoute(p, '#about')
  assert.equal(await p.title(), 'About — Linework')
  assert.equal(await p.locator('nav [aria-current="page"]').innerText(), 'About')
  // A retry on a still-moving link can make Playwright scroll the page again.
  await p
    .locator('.about')
    .evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)))
  await p.evaluate(() => window.scrollTo(0, 432))
  await p.locator('.about a[href="#source/src/kit/index.ts"]').click()
  await waitForRoute(p, '#source/src/kit/index.ts')
  await code.waitFor()
  assert.equal(await p.evaluate(() => scrollY), 0)
  await p.goBack()
  await waitForRoute(p, '#about')
  await p.waitForFunction(() => scrollY === 432)
  await p.goBack()
  await waitForRoute(p, '#source/src/kit/pen.ts')
  await p.waitForFunction(() => document.querySelector('.reader-code')?.scrollTop === 247)
  assert.equal(await p.title(), 'pen.ts — Linework')
  await button(panel, 'Console').click()
  await prompt.press('ArrowUp')
  assert.equal(await prompt.inputValue(), 'open pen.ts')
  await run('clear')
  assert.equal(await panel.locator('.command-entry').count(), 0)
  await run('inspect')
  await panel.locator('.hash-info').waitFor({ state: 'attached' })
  await run('ls')
  await panel.locator('.inline-files').getByText('README.md', { exact: true }).last().click()
  await waitForRoute(p, '#source/README.md')
  await panel.getByRole('treeitem', { name: 'package.json' }).click()
  await waitForRoute(p, '#source/package.json')
  await p.locator('nav a[href="#about"]').click()
  await waitForRoute(p, '#about')
  assert.equal(await p.evaluate(() => scrollY), 0)
  assert.equal(await p.getByRole('dialog').count(), 0)
  assert.ok(await p.getByRole('heading', { name: 'About Linework' }).isVisible())
  await pause(410)
  await audit(p, 'about')
  await capture(p, 'about')
  await p.goBack()
  await waitForRoute(p, '#source/package.json')
  await code.waitFor()
  assert.equal(await code.textContent(), strFromU8(entries['linework/package.json']))
  console.log('✓ Kit archive hash, console, source files, preview and About history')
}

async function narrow() {
  const p = await tab(375, 812, 'reduce')
  await p.goto(origin, { waitUntil: 'networkidle' })
  const line = p.locator('.artwork path').first()
  const still = await line.getAttribute('d')
  await pause(340)
  assert.equal(await line.getAttribute('d'), still)
  assert.equal(
    await p.getByRole('switch', { name: 'Line boil' }).getAttribute('aria-checked'),
    'false'
  )
  const menu = p.locator('.menu')
  const loader = p.locator('article[aria-label="Loader"]')
  await loader.getByRole('radio', { name: 'Pixels' }).tap()
  assert.equal(await loader.locator('.lw-loading').getAttribute('data-paused'), 'true')
  await button(loader, 'Resume spinner').tap()
  const pixels = loader.locator('.lw-loading path')
  const frame = await pixels.getAttribute('d')
  await pause(320)
  assert.notEqual(await pixels.getAttribute('d'), frame)
  await button(loader, 'Pause spinner').tap()
  await loader.locator('.caption').tap()
  const modal = p.getByRole('dialog')
  await modal.locator('code .hljs-keyword').first().waitFor()
  await p.setViewportSize({ width: 320, height: 568 })
  const narrowCode = modal.locator('pre')
  assert.ok(await narrowCode.evaluate((el) => el.scrollWidth <= el.clientWidth))
  assert.ok(await modal.evaluate((el) => el.scrollHeight <= el.clientHeight))
  await button(modal, 'Close').tap()
  await p.setViewportSize({ width: 375, height: 812 })
  await p.evaluate(() => scrollTo(0, 0))
  await menu.tap()
  assert.ok(await p.locator('nav').isVisible())
  await audit(p, 'mobile navigation')
  await capture(p, 'mobile-menu')
  await p.locator('nav a[href="#studio"]').tap()
  await waitForRoute(p, '#studio')
  assert.equal(await menu.getAttribute('aria-expanded'), 'false')
  await combo(p, 'Drawing').tap()
  await p.getByRole('option', { name: 'Ridge.svg' }).tap()
  await combo(p, 'Frame rate').tap()
  await p.getByRole('option', { name: '6 fps', exact: true }).tap()
  await p.locator('.panel-picker').getByText('Inspector').tap()
  await combo(p, 'Pixel resolution').tap()
  await p.getByRole('option', { name: '180 × 105' }).tap()
  await capture(p, 'mobile-studio')
  await assertViewport(p, 'mobile-studio')
  await menu.tap()
  await p.locator('nav a[href="#source"]').tap()
  await p.locator('.console').waitFor()
  await button(p.locator('.source'), 'Files').tap()
  await p.getByRole('treeitem', { name: 'examples', exact: true }).tap()
  await p.getByRole('treeitem', { name: 'SkySwitch.tsx' }).tap()
  await p.locator('.reader-code').waitFor()
  await audit(p, 'mobile reader')
  await button(p.locator('.source'), 'Preview').tap()
  await p.locator('.source-window .lw-sky').tap()
  await capture(p, 'mobile-preview')
  for (const route of ['components', 'studio', 'source', 'about']) {
    await p.goto(origin + '#' + route)
    await p.waitForSelector('main:visible h1')
    for (const width of [320, 355, 390, 620, 740, 800, 831, 960, 962, 1024, 1131, 1440]) {
      await p.setViewportSize({ width, height: 810 })
      await pause(55)
      await assertViewport(p, route + ' at ' + width)
    }
  }
  await p.close()
  console.log('✓ Reduced motion, touch input, expanded menus, 48 responsive page sizes')
}

async function offline() {
  const p = await tab()
  await p.context().setOffline(true)
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await p.goto(pathToFileURL(resolve('dist/Linework.html')).href)
  await p.locator('.hero').waitFor()
  assert.equal(await p.locator('.library article').count(), 18)
  await p.locator('.palette-trigger').click()
  await button(p, 'Pine').click()
  assert.equal(await p.locator('html').getAttribute('data-palette'), 'pine')
  await p.locator('nav a[href="#studio"]').click()
  await p.locator('.drawing-sheet').first().waitFor()
  await p.locator('nav a[href="#source"]').click()
  await p.locator('.source .hash-info').waitFor({ state: 'attached' })
  const [download] = await Promise.all([
    p.waitForEvent('download'),
    p.locator('header .download').click(),
  ])
  assert.ok(
    (await readFile(await download.path())).equals(await readFile('dist/linework.zip'))
  )
  await p.locator('nav a[href="#about"]').click()
  const [loaders] = await Promise.all([
    p.waitForEvent('download'),
    p.getByRole('link', { name: 'animated SVGs' }).click(),
  ])
  assert.ok(
    (await readFile(await loaders.path())).equals(await readFile('dist/linework-loaders.zip'))
  )
  await p.close()
  console.log(
    '✓ Offline HTML, palette, local editor, source and identical kit and SVG downloads'
  )
}

try {
  browser = await chromium.launch({ channel, headless: true })
  const desktop = await tab()
  await desktop.goto(origin, { waitUntil: 'networkidle' })
  await walkGallery(desktop)
  await studio(desktop)
  await source(desktop)
  await styles(desktop)
  await desktop.close()
  await narrow()
  await offline()
  await checkLoaderFiles()
  assert.deepEqual(errors, [])
  console.log('✓ Clean browser log and accessibility scans')
} catch (e) {
  if (errors.length) console.error(errors)
  const p = browser?.contexts().at(-1)?.pages().at(-1)
  if (p && !p.isClosed()) await capture(p, 'failed').catch(() => {})
  throw e
} finally {
  await browser?.close()
  await server.close()
}
