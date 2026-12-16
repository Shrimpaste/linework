import { loaderFrames } from './kit/loading.ts'
import type { Variant } from './kit/variants.ts'
import { palettes } from './palettes.ts'
import type { Palette } from './palettes.ts'

/** Each exposure references the same outlines as the React component.
 * The first cel stays visible when motion is reduced or CSS is unavailable. */
export function loaderSvg(variant: Variant<'Loader'>, fps = 8, theme: Palette = 'clay') {
  const frames = loaderFrames(variant)
  const { ink, paper } = palettes[theme]
  const key = 'lw-' + variant
  const sec = (n: number) => Number((n / fps).toFixed(8)) + 's'
  const paths = new Map<string, string>()
  function use(d?: string, attrs = '') {
    if (!d) return ''
    if (!paths.has(d)) paths.set(d, key + '-' + paths.size)
    return '<use href="#' + paths.get(d) + '"' + attrs + '/>'
  }

  const drawings = frames
    .map((frame, i) => {
      const turn =
        frame.turn === undefined ? '' : ' transform="rotate(' + frame.turn + ' 50 50)"'
      const body =
        use(frame.ink, turn) +
        use(frame.far) +
        use(frame.paper, ' fill="' + paper + '"') +
        use(frame.front) +
        use(frame.near)
      const delay = i ? '-' + sec(frames.length - i) : '0s'
      return (
        '<g class="' +
        key +
        '" opacity="' +
        Number(i === 0) +
        '" style="animation-delay:' +
        delay +
        '">' +
        body +
        '</g>'
      )
    })
    .join('\n')
  const defs = Array.from(paths, ([d, id]) => '<path id="' + id + '" d="' + d + '"/>').join(
    '\n'
  )
  const style =
    '@keyframes ' +
    key +
    '{0%{opacity:1}' +
    100 / frames.length +
    '%,100%{opacity:0}}' +
    '@media (prefers-reduced-motion:no-preference){.' +
    key +
    '{animation:' +
    key +
    ' ' +
    sec(frames.length) +
    ' step-end infinite}}'
  const edges = variant === 'pixels' ? ' shape-rendering="crispEdges"' : ''
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 100 100" role="img" aria-label="Loading" fill="' +
    ink +
    '"' +
    edges +
    '>\n' +
    '<style>' +
    style +
    '</style>\n<defs>' +
    defs +
    '</defs>\n' +
    drawings +
    '\n</svg>\n'
  )
}
