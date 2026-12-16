import { Ink, Sketch } from './kit/Ink'
import { hand } from './studies'

export function Mark() {
  return (
    <Sketch className="mark" viewBox="0 0 44 44">
      <Ink
        width={3.5}
        roughness={0.4}
        d="M4 26C1 16 33 8 39 15C46 25 9 38 5 31C-3 20 23 2 29 5C39 10 20 43 15 39C5 34 8 4 14 5C15 5 41 33 35 36C28 41 5 16 7 11"
      />
    </Sketch>
  )
}

export function Underline({ short = false }: { short?: boolean }) {
  return (
    <Sketch className="underline" viewBox="0 0 100 14" preserveAspectRatio="none">
      <Ink
        width={short ? 3.5 : 4.1}
        roughness={0.52}
        taper={0.55}
        d={short ? 'M3 9 Q40 3 97 7' : 'M2 10 Q45 0 98 5 Q48 6 17 13'}
      />
    </Sketch>
  )
}

export function Artwork() {
  return (
    <div className="artwork" aria-hidden="true">
      <Sketch viewBox="58 36 604 348">
        {hand.layers.map((l) => (
          <g key={l.name}>
            {l.paths.map(({ knockout, ...p }, i) => (
              <Ink
                key={i}
                {...p}
                color={knockout ? 'var(--paper)' : 'var(--' + l.color + ')'}
              />
            ))}
            {l.name === 'Disc' && <path d={l.paths[0].d} fill="url(#print)" />}
          </g>
        ))}
      </Sketch>
    </div>
  )
}

/** Granulation is static. Only the contour of the ink moves. */
export function PrintGrain() {
  return (
    <svg
      width="0"
      height="0"
      className="print-defs"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="speckle">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".73"
            numOctaves="3"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope=".35" />
          </feComponentTransfer>
        </filter>
        <pattern id="print" width="140" height="140" patternUnits="userSpaceOnUse">
          <rect x="-1" y="-1" width="142" height="142" filter="url(#speckle)" />
        </pattern>
      </defs>
    </svg>
  )
}
