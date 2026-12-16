import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { Icon } from './icons'

// Five columns, seven rows. Each number is a row of five bits.
const alphabet: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  '0': [14, 17, 19, 21, 25, 17, 14],
  '1': [4, 12, 20, 4, 4, 4, 31],
  '2': [14, 17, 1, 2, 4, 8, 31],
  '3': [30, 1, 1, 14, 1, 1, 30],
  '4': [2, 6, 10, 18, 31, 2, 2],
  '5': [31, 16, 16, 30, 1, 1, 30],
  '6': [14, 16, 16, 30, 17, 17, 14],
  '7': [31, 1, 2, 4, 8, 8, 8],
  '8': [14, 17, 17, 14, 17, 17, 14],
  '9': [14, 17, 17, 15, 1, 1, 14],
  '?': [14, 17, 1, 2, 4, 0, 4],
  '!': [4, 4, 4, 4, 4, 0, 4],
  '.': [0, 0, 0, 0, 0, 6, 6],
  _: [0, 0, 0, 0, 0, 0, 31],
  '-': [0, 0, 0, 31, 0, 0, 0],
  '/': [1, 1, 2, 4, 8, 16, 16],
  ':': [0, 4, 4, 0, 4, 4, 0],
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '<': [0, 2, 4, 8, 4, 2, 0],
  '>': [0, 8, 4, 2, 4, 8, 0],
  '+': [0, 4, 4, 31, 4, 4, 0],
  '*': [0, 10, 4, 31, 4, 10, 0],
}
export function PixelText({
  text,
  pixel = 5,
  cursor = false,
}: {
  text: string
  pixel?: number
  cursor?: boolean
}) {
  const glyphs = Array.from(text.toUpperCase())
  const w = Math.max(1, glyphs.length * 6 - 1 + (cursor ? 6 : 0))
  let path = ''
  glyphs.forEach((ch, i) => {
    const rows = alphabet[ch] ?? alphabet['?']
    rows.forEach((row, y) => {
      for (let x = 0; x < 5; x++)
        if (row & (16 >> x)) path += 'M' + (i * 6 + x) + ' ' + y + 'h1v1h-1z'
    })
  })
  return (
    <svg
      className="lw-pixels"
      role="img"
      aria-label={text || 'Empty'}
      viewBox={'0 0 ' + w + ' 7'}
      width={w * pixel}
      height={7 * pixel}
      shapeRendering="crispEdges"
    >
      <path fill="currentColor" d={path} />
      {cursor && (
        <path
          className="lw-cursor"
          d={'M' + (w - 5) + ' 6h5v1h-5z'}
          fill="var(--lw-light, #eda385)"
        />
      )}
    </svg>
  )
}

type TreeNode = { name: string; path: string; parent: string; children?: TreeNode[] }
function makeTree(paths: string[]) {
  const roots: TreeNode[] = []
  const seen = new Map<string, TreeNode>()
  for (const file of paths) {
    let list = roots
    let parent = ''
    const names = file.split('/').filter(Boolean)
    names.forEach((name, i) => {
      const path = parent ? parent + '/' + name : name
      const folder = i < names.length - 1
      const node = seen.get(path) ?? { name, path, parent, children: folder ? [] : undefined }
      if (!seen.has(path)) {
        list.push(node)
        seen.set(path, node)
      }
      parent = path
      list = node.children ?? []
    })
  }
  function sort(nodes: TreeNode[]) {
    nodes.sort((a, b) => +!!b.children - +!!a.children || a.name.localeCompare(b.name))
    for (const n of nodes) if (n.children) sort(n.children)
  }
  sort(roots)
  return { roots, seen }
}

export type FileTreeProps = {
  paths: string[]
  value?: string
  label?: string
  onOpen: (path: string) => void
  defaultOpen?: string[]
}

/** A roving tab stop, Arrow/Home/End traversal and disclosure with height transitions. */
export function FileTree({
  paths,
  value,
  onOpen,
  defaultOpen = [],
  label = 'Files',
}: FileTreeProps) {
  const { roots, seen } = useMemo(() => makeTree(paths), [paths])
  const [open, setOpen] = useState(() => new Set(defaultOpen))
  const [cursor, setCursor] = useState<string>()
  const refs = useRef(new Map<string, HTMLButtonElement>())
  useEffect(() => {
    if (!value) return
    let parent = seen.get(value)?.parent
    const ancestors: string[] = []
    while (parent) {
      ancestors.push(parent)
      parent = seen.get(parent)?.parent
    }
    setOpen((old) =>
      ancestors.every((p) => old.has(p)) ? old : new Set([...old, ...ancestors])
    )
    setCursor(value)
  }, [value, seen])
  useEffect(() => {
    if (!value) return
    // Only scroll the nearest file rail, never the outer document.
    const row = refs.current.get(value)
    if (!row) return
    const reveal = () => {
      let rail = row.parentElement
      while (rail && !/^(auto|scroll)$/.test(getComputedStyle(rail).overflowY))
        rail = rail.parentElement
      if (!rail || !row.offsetWidth) return
      const rect = row.getBoundingClientRect(),
        box = rail.getBoundingClientRect()
      if (rect.bottom > box.bottom) rail.scrollTop += rect.bottom - box.bottom + 5
      else if (rect.top < box.top) rail.scrollTop -= box.top - rect.top + 5
    }
    // The ancestor folders may still be sliding open.
    const observer = new ResizeObserver(reveal)
    for (let n = row.parentElement; n && !n.matches('.lw-tree'); n = n.parentElement) {
      if (n.matches('.lw-children')) observer.observe(n)
    }
    reveal()
    return () => observer.disconnect()
  }, [value])

  const visible: TreeNode[] = []
  function visit(items: TreeNode[]) {
    for (const n of items) {
      visible.push(n)
      if (n.children && open.has(n.path)) visit(n.children)
    }
  }
  visit(roots)
  const focus = visible.some((n) => n.path === cursor) ? cursor : visible[0]?.path
  const focusRow = (path?: string) => {
    if (!path) return
    setCursor(path)
    refs.current.get(path)?.focus({ preventScroll: true })
    refs.current.get(path)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function choose(node: TreeNode) {
    setCursor(node.path)
    if (!node.children) {
      onOpen(node.path)
      return
    }
    const next = new Set(open)
    if (!next.delete(node.path)) next.add(node.path)
    setOpen(next)
  }
  function keydown(ev: KeyboardEvent, node: TreeNode) {
    const i = visible.indexOf(node)
    switch (ev.key) {
      case 'Home':
        focusRow(visible[0]?.path)
        break
      case 'End':
        focusRow(visible.at(-1)?.path)
        break
      case 'ArrowDown':
        focusRow(visible[i + 1]?.path)
        break
      case 'ArrowUp':
        focusRow(visible[i - 1]?.path)
        break
      case 'ArrowLeft':
        if (node.children && open.has(node.path)) choose(node)
        else focusRow(node.parent)
        break
      case 'ArrowRight':
        if (node.children && !open.has(node.path)) choose(node)
        else focusRow(node.children?.[0]?.path)
        break
      default:
        return
    }
    ev.preventDefault()
  }
  function render(nodes: TreeNode[], level: number): ReactNode {
    return nodes.map((n, i) => {
      const unfolded = open.has(n.path)
      return (
        <div
          key={n.path}
          className="lw-branch"
          role="none"
          style={{ '--index': Math.min(i, 8) } as CSSProperties}
        >
          <button
            type="button"
            role="treeitem"
            className="lw-tree-row"
            tabIndex={n.path === focus ? 0 : -1}
            aria-selected={n.children ? undefined : value === n.path}
            aria-expanded={n.children ? unfolded : undefined}
            aria-level={level}
            aria-posinset={i + 1}
            aria-setsize={nodes.length}
            ref={(el) => {
              if (el) refs.current.set(n.path, el)
              else refs.current.delete(n.path)
            }}
            title={n.path}
            onKeyDown={(ev) => keydown(ev, n)}
            onClick={() => choose(n)}
          >
            {n.children ? (
              <Icon name="down" size={13} className="lw-twist" />
            ) : (
              <span className="lw-spacer" />
            )}
            <Icon size={16} name={n.children ? 'folder' : 'file'} />
            <span>{n.name}</span>
          </button>
          {n.children && (
            <div
              className="lw-children"
              role="group"
              data-open={unfolded}
              inert={!unfolded}
              aria-hidden={!unfolded}
            >
              <div className="lw-cut">
                <div className="lw-guide" role="none">
                  {render(n.children, level + 1)}
                </div>
              </div>
            </div>
          )}
        </div>
      )
    })
  }
  return (
    <div role="tree" aria-label={label} className="lw-tree">
      {render(roots, 1)}
    </div>
  )
}

export type ToolStep = {
  name: string
  result?: ReactNode
  detail?: ReactNode
  state?: 'working' | 'done' | 'error'
}

function StepRow({ step, index }: { step: ToolStep; index: number }) {
  const [show, setShow] = useState(false)
  const id = useId()
  const body = (
    <>
      <span className="lw-node" aria-hidden="true" />
      {step.name}
      {step.detail && <Icon name="down" size={13} className="lw-twist" />}
    </>
  )
  return (
    <li
      className="lw-step"
      data-state={step.state ?? 'done'}
      style={{ '--index': index } as CSSProperties}
    >
      <div className="lw-cut">
        {step.detail ? (
          <button
            type="button"
            className="lw-step-name"
            onClick={() => setShow(!show)}
            aria-expanded={show}
            aria-controls={id}
          >
            {body}
          </button>
        ) : (
          <div className="lw-step-name">{body}</div>
        )}
        {step.result && <div className="lw-result">{step.result}</div>}
        {step.detail && (
          <div
            id={id}
            className="lw-children"
            data-open={show}
            inert={!show}
            aria-hidden={!show}
          >
            <div className="lw-cut">
              <div className="lw-detail">{step.detail}</div>
            </div>
          </div>
        )}
      </div>
    </li>
  )
}

/** Derive all labels and results from real work in the calling component.
 * Only the reveal is staggered. The component never delays the work itself. */
export function ToolChain({
  steps,
  label = 'Activity',
}: {
  steps: ToolStep[]
  label?: string
}) {
  return (
    <ol className="lw-chain" aria-label={label}>
      {steps.map((step, i) => (
        <StepRow key={step.name + i} index={i} step={step} />
      ))}
    </ol>
  )
}
