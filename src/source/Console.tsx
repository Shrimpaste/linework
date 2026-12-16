import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ToolChain, PixelText } from '../kit'
import { Icon } from '../kit/icons'
import { Copy } from '../Copy'
import { useMotion } from '../motion'
import { catalog } from '../catalog'
import { choices } from '../examples'
import { useVariations } from '../Variations'
import { examplePath, matchFile, normalize, sizeOf } from './bundle'
import type { Bundle } from './bundle'

type Props = {
  kit: Bundle
  inspect: () => Promise<Bundle>
  open: (path: string) => void
  preview: (index: number) => void
}
type Entry = { key: number; command: string; result: ReactNode }

function Inspection({ kit, open }: { kit: Bundle; open: Props['open'] }) {
  const examples = kit.examples.length
  return (
    <ToolChain
      label="Package inspection"
      steps={[
        {
          name: 'Read archive',
          result: 'linework.zip · ' + sizeOf(kit.bytes),
          detail: <span>{sizeOf(kit.total)} uncompressed</span>,
        },
        {
          name: 'Index files',
          result: kit.paths.length + ' files · ' + examples + ' examples',
          detail: (
            <div className="inline-files">
              {['src/kit/index.ts', 'src/main.tsx', 'README.md'].map((name) => (
                <button key={name} onClick={() => open(name)}>
                  {name}
                </button>
              ))}
            </div>
          ),
        },
        ...(kit.hash
          ? [
              {
                name: 'Calculate SHA-256',
                result: kit.hash.slice(0, 12) + '…' + kit.hash.slice(-8),
                detail: (
                  <div className="hash-info">
                    {kit.hash}
                    <Copy text={kit.hash} label="Copy hash" />
                  </div>
                ),
              },
            ]
          : []),
      ]}
    />
  )
}

const commands = [
  ['inspect', 'Read the kit'],
  ['ls', 'List files'],
  ['open <file>', 'View code'],
  ['preview <name> [style]', 'Open a component'],
  ['clear', 'Clear console'],
]
function Help() {
  return (
    <dl className="command-help">
      {commands.map(([name, detail]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Console({ kit, inspect, open, preview }: Props) {
  const { select, selection } = useVariations()
  const { running } = useMotion()
  const [entries, change] = useState<Entry[]>(() => [
    { key: 0, command: 'inspect linework.zip', result: <Inspection kit={kit} open={open} /> },
  ])
  const output = useRef<HTMLDivElement>(null)
  const prompt = useRef<HTMLInputElement>(null)
  const history = useRef<string[]>([])
  const nextId = useRef(1)
  const [text, setText] = useState('')
  const [cursor, seek] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!output.current || entries.length < 2) return
    const box = output.current
    const last = box.querySelector<HTMLElement>('.command-entry:last-child')
    if (!last) return
    // A long listing starts with the first file. A short result stays at the prompt.
    const scroll = () => {
      const overflow =
        last.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom
      if (overflow > 0)
        box.scrollTop += Math.min(
          overflow + 12,
          Math.max(0, last.getBoundingClientRect().top - box.getBoundingClientRect().top)
        )
    }
    scroll()
    const observer = new ResizeObserver(scroll)
    observer.observe(last)
    return () => observer.disconnect()
  }, [entries])

  async function run(raw: string) {
    const command = raw.trim()
    if (!command || busy) return
    setText('')
    history.current = [...history.current.slice(-39), command]
    seek(history.current.length)
    const [verb, ...rest] = command.split(/\s+/)
    const arg = rest.join(' ')
    let result: ReactNode
    const matches = (name: string) =>
      catalog.find(
        (c) => normalize(name) === normalize(c.name) || normalize(name) === normalize(c.id)
      )
    const full = matches(arg)
    const target = full ?? matches(rest.slice(0, -1).join(' '))
    const index = target && !full ? choices(target.id).indexOf(rest.at(-1)!.toLowerCase()) : 0
    const example = index < 0 ? undefined : target
    const selected = full ? (selection[full.id] ?? 0) : index
    switch (verb.toLowerCase()) {
      case 'clear':
        change([])
        prompt.current?.focus()
        return
      case 'help':
        result = <Help />
        break
      case 'ls': {
        const filtered = kit.paths.filter((p) => p.startsWith(arg))
        result = filtered.length ? (
          <div className="inline-files">
            {filtered.map((name) => (
              <button key={name} onClick={() => open(name)}>
                {name}
              </button>
            ))}
          </div>
        ) : (
          'No files found.'
        )
        break
      }
      case 'inspect': {
        if (arg && arg !== 'linework.zip') {
          result = 'Only linework.zip is available.'
          break
        }
        setBusy(true)
        try {
          result = <Inspection kit={await inspect()} open={open} />
        } catch {
          result = 'Could not read linework.zip.'
        } finally {
          setBusy(false)
        }
        break
      }
      case 'open': {
        const file =
          matchFile(kit.paths, arg) ?? (example && examplePath(example.id, selected))
        if (file) {
          open(file)
          result = (
            <button onClick={() => open(file)} className="console-link">
              {file}
            </button>
          )
        } else result = arg ? 'File not found. Run ls to list files.' : 'Usage: open <file>'
        break
      }
      case 'preview': {
        if (example) {
          const path = examplePath(example.id, selected)
          select(example.id, selected)
          preview(catalog.indexOf(example))
          result = (
            <button onClick={() => open(path)} className="console-link">
              {path.split('/').at(-1)}
            </button>
          )
        } else if (target && choices(target.id).length) {
          result = (
            <div className="inline-files">
              {choices(target.id).map((style, i) => (
                <button
                  key={style}
                  onClick={() => {
                    select(target.id, i)
                    preview(catalog.indexOf(target))
                  }}
                >
                  {style}
                </button>
              ))}
            </div>
          )
        } else {
          result = (
            <div className="inline-files">
              {catalog.map((item, i) => (
                <button key={item.id} onClick={() => preview(i)}>
                  {item.name}
                </button>
              ))}
            </div>
          )
        }
        break
      }
      default:
        result = 'Unknown command. Type help for commands.'
    }
    const key = nextId.current++
    change((old) => [...old.slice(-24), { key, command, result }])
    if (verb !== 'open') prompt.current?.focus({ preventScroll: true })
  }
  return (
    <div className="console">
      <div
        className="terminal-output"
        role="region"
        aria-label="Console output"
        tabIndex={0}
        ref={output}
      >
        <div className="terminal-title">
          <PixelText text="Linework" pixel={6} cursor={running} />
        </div>
        <div className="session-output" aria-live="polite">
          {entries.map((e) => (
            <div key={e.key} className="command-entry">
              <div className="command">
                <span aria-hidden="true">›</span>
                {e.command}
              </div>
              <div className="response">{e.result}</div>
            </div>
          ))}
          {busy && <div className="command-entry">Reading linework.zip…</div>}
        </div>
      </div>
      <div className="console-foot">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(text)
          }}
        >
          <label>
            <span aria-hidden="true">›</span>
            <input
              ref={prompt}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={128}
              onKeyDown={(e) => {
                const k = e.key
                if (k === 'Escape') setText('')
                if (k !== 'ArrowUp' && k !== 'ArrowDown') return
                e.preventDefault()
                const next = Math.max(
                  0,
                  Math.min(history.current.length, cursor + (k === 'ArrowUp' ? -1 : 1))
                )
                setText(history.current[next] ?? '')
                seek(next)
              }}
              spellCheck={false}
              aria-label="Kit command"
              placeholder="Type a command"
              autoComplete="off"
              autoCapitalize="none"
            />
          </label>
          <button type="submit" aria-label="Run command" disabled={busy || !text.trim()}>
            <Icon name="enter" size={17} />
          </button>
        </form>
        <div className="command-examples" role="group" aria-label="Suggested commands">
          {['help', 'ls', 'inspect', 'preview slider'].map((word) => (
            <button disabled={busy} key={word} onClick={() => run(word)}>
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
