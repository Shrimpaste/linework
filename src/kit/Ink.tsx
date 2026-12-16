import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react'
import type { ReactNode, SVGProps } from 'react'
import { makePen, poses } from './pen.ts'
import type { PenMode } from './pen.ts'

type Frame = (pose: number) => void
const query = '(prefers-reduced-motion: reduce)'
const listen = (callback: () => void) => {
  const media = window.matchMedia(query)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}
export function useReducedMotion() {
  return useSyncExternalStore(
    listen,
    () => window.matchMedia(query).matches,
    () => true
  )
}

// One clock per provider. Only visible ink paths subscribe. No React tree
// updates and no layout reads are needed for a line-boil frame.
function makeClock() {
  const targets = new Map<SVGElement, Set<Frame>>()
  const visible = new Set<SVGElement>()
  let observer: IntersectionObserver | undefined
  let index = 0
  function observe(node: SVGElement, callback: Frame) {
    const svg = node.ownerSVGElement ?? node
    if (!targets.has(svg)) {
      targets.set(svg, new Set())
      if (typeof IntersectionObserver !== 'undefined') {
        observer ??= new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              const target = e.target as SVGElement
              if (e.isIntersecting && targets.has(target)) visible.add(target)
              else visible.delete(target)
            }
          },
          { rootMargin: '32px' }
        )
        observer.observe(svg)
      } else visible.add(svg)
    }
    targets.get(svg)!.add(callback)
    return () => {
      const set = targets.get(svg)
      set?.delete(callback)
      if (!set?.size) {
        targets.delete(svg)
        visible.delete(svg)
        observer?.unobserve(svg)
      }
    }
  }
  function tick() {
    index = (index + 1) % poses.length
    for (const el of visible) targets.get(el)?.forEach((fn) => fn(poses[index]))
  }
  return { observe, tick }
}
const Context = createContext<{
  clock?: ReturnType<typeof makeClock>
  strength: number
  active: boolean
}>({
  strength: 1,
  active: false,
})

export type MotionProps = {
  children: ReactNode
  /** Defaults to the system motion preference. */
  running?: boolean
  fps?: number
  strength?: number
}

export function LineworkProvider({ children, running, fps = 8, strength = 1 }: MotionProps) {
  const reduced = useReducedMotion()
  const active = (running ?? !reduced) && strength > 0 && fps > 0
  const clock = useMemo(makeClock, [])
  const value = useMemo(() => ({ clock, strength, active }), [clock, strength, active])
  useEffect(() => {
    if (!active) return
    let timer: number | undefined
    const sync = () => {
      window.clearInterval(timer)
      if (!document.hidden) timer = window.setInterval(clock.tick, 1000 / Math.min(24, fps))
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [clock, active, fps])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

type PenProps = Omit<SVGProps<SVGPathElement>, 'd' | 'width' | 'color' | 'ref' | 'mode'> & {
  d: string
  width?: number
  color?: string
  seed?: number
  mode?: PenMode
  roughness?: number
  taper?: number
  still?: boolean
}

/** Ink draws pressure outlines. Paper fills a silhouette. Line keeps a real
 * center stroke for dash/reveal animations. */
export function Ink({
  d,
  width = 3,
  color = 'currentColor',
  seed = 0,
  roughness = 1,
  taper = 0.16,
  mode = 'ink',
  still = false,
  ...attrs
}: PenProps) {
  const element = useRef<SVGPathElement>(null)
  const { clock, strength, active } = useContext(Context)
  const frames = useMemo(() => {
    const pen = makePen(d, { width, seed, roughness, mode, taper })
    const cache: string[] = []
    return (pose: number) => (cache[pose] ??= pen(pose, strength))
  }, [d, width, seed, roughness, mode, taper, strength])
  useLayoutEffect(() => {
    const node = element.current
    if (!node) return
    node.setAttribute('d', frames(0))
    if (!clock || !active || still) return
    return clock.observe(node, (pose) =>
      node.setAttribute('d', frames((pose + Math.abs(seed)) % 5))
    )
  }, [frames, clock, active, still, seed])
  return mode === 'line' ? (
    <path
      ref={element}
      d={frames(0)}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinejoin="round"
      strokeLinecap="round"
      {...attrs}
    />
  ) : (
    <path ref={element} d={frames(0)} fill={color} {...attrs} />
  )
}

export function Paper(props: Omit<PenProps, 'mode'>) {
  return <Ink {...props} mode="paper" />
}

export function Sketch({ children, viewBox, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {children}
    </svg>
  )
}
