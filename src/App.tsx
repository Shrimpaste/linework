import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Artwork, Mark, PrintGrain, Underline } from './Artwork'
import { Icon } from './kit/icons'
import { LineworkProvider, useReducedMotion, variants } from './kit'
import { FrameRate, MotionContext, MotionControls, useMotion } from './motion'
import { loaderSvg } from './loaderSvg'
import { catalog, groups, Plate } from './catalog'
import { example, examplePath } from './examples'
import { Variations, useVariations } from './Variations'
import type { Group } from './catalog'
import { getPalette, setPalette } from './palettes'
import { PaletteMenu } from './PaletteMenu'
import { Studio } from './studio/Studio'
import { Copy } from './Copy'
import { About } from './About'
import { kitUrl } from './kitUrl'
import { pages, useNavigation } from './navigation'
const Source = lazy(() => import('./source/Source'))
const Syntax = lazy(() => import('./source/Document').then((m) => ({ default: m.Syntax })))

function Dialog({
  title,
  tools,
  children,
  close,
}: {
  title: string
  tools?: ReactNode
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-heading">
          <h2>{title}</h2>
          {tools}
          <button aria-label="Close" className="quiet-icon" onClick={close}>
            <Icon name="close" size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function Detail({ entry, close }: { entry: (typeof catalog)[number]; close: () => void }) {
  const { selection } = useVariations()
  const { fps } = useMotion()
  const index = selection[entry.id] ?? 0
  const loader = entry.id === 'Loader'
  const source = example(entry.id, './kit', index, fps)
  function save() {
    const variant = variants.Loader[index]
    const data = loaderSvg(variant, fps, getPalette())
    const link = document.createElement('a')
    link.download = 'linework-' + variant + '-' + fps + 'fps.svg'
    link.href = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' }))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1500)
  }
  return (
    <Dialog title={entry.name} tools={loader && <FrameRate />} close={close}>
      <Plate item={entry} />
      <div className="snippet-tools">
        <a
          href={'#source/' + examplePath(entry.id, index)}
          className="text-button"
          onClick={close}
        >
          React <Icon name="open" size={14} />
        </a>
        {loader && (
          <button
            className="text-button"
            type="button"
            aria-label="Download animated SVG"
            title="Download animated SVG"
            onClick={save}
          >
            <Icon name="download" size={15} />
            SVG
          </button>
        )}
        <Copy text={source} label="Copy code" />
      </div>
      <pre tabIndex={0}>
        <Suspense fallback={<code>{source}</code>}>
          <Syntax path={entry.id + '.tsx'} text={source} />
        </Suspense>
      </pre>
    </Dialog>
  )
}

function Gallery({ active, anchor }: { active: boolean; anchor?: string }) {
  const { clear } = useVariations()
  const [group, setGroup] = useState<Group>('All')
  const [version, setVersion] = useState(0)
  const [selected, setSelected] = useState<(typeof catalog)[number]>()
  useEffect(() => {
    if (!active) setSelected(undefined)
  }, [active])
  useLayoutEffect(() => {
    if (!anchor) return
    // Wait until React has revealed the plate, even after a previous filter.
    const plate = document.getElementById(anchor)
    if (!plate) return
    if (plate.hidden) setGroup('All')
    const id = requestAnimationFrame(() =>
      plate.scrollIntoView({ block: 'start', behavior: 'instant' })
    )
    return () => cancelAnimationFrame(id)
  }, [anchor])
  return (
    <main>
      <section className="hero" aria-labelledby="title">
        <div className="headline">
          <h1 id="title">
            Hand-drawn{' '}
            <span>
              UI
              <Underline />
            </span>
          </h1>
          <p>{catalog.length} interactive components for React.</p>
          <MotionControls />
        </div>
        <Artwork />
      </section>
      <section aria-label="Component library" className="library">
        <div className="toolbar">
          <div className="filters" role="group" aria-label="Component categories">
            {groups.map((g) => (
              <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>
                {g}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="text-button reset"
            aria-label="Reset components"
            onClick={() => {
              clear()
              setVersion((v) => v + 1)
            }}
          >
            <Icon name="reset" size={17} key={version} className={version ? 'rotated' : ''} />
            <span>Reset</span>
          </button>
        </div>
        <div className="grid" key={version}>
          {catalog.map((item, i) => (
            <article
              key={item.id}
              id={'components/' + item.name.toLowerCase().replaceAll(' ', '-')}
              hidden={group !== 'All' && group !== item.group}
              aria-label={item.name}
            >
              <Plate item={item} />
              <button className="caption" onClick={() => setSelected(item)}>
                <span className="number">{String(i + 1).padStart(2, '0')}</span>
                <span>{item.name}</span>
                <span className="sr-only">View code</span>
                <Icon name="code" size={20} />
              </button>
            </article>
          ))}
        </div>
      </section>
      {selected && <Detail entry={selected} close={() => setSelected(undefined)} />}
    </main>
  )
}

export function App() {
  const { page, studio, source, anchor } = useNavigation()
  const [palette, changePalette] = useState(getPalette)
  const [fps, change] = useState(8)
  const systemReduced = useReducedMotion()
  const [motion, setMotion] = useState<boolean>()
  const running = motion ?? !systemReduced
  const [menu, setMenu] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!menu) return
    const outside = (ev: Event) => {
      const target = ev.target as Element
      if (!header.current?.contains(target) || target.closest('.palette-menu,.download'))
        setMenu(false)
    }
    const escape = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setMenu(false)
        menuButton.current?.focus({ preventScroll: true })
      }
    }
    const large = window.matchMedia('(min-width:831px)')
    const close = () => setMenu(false)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    large.addEventListener('change', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
      large.removeEventListener('change', close)
    }
  }, [menu])
  useEffect(() => setMenu(false), [page])
  useEffect(() => {
    const navigate = () => {
      const value = getPalette()
      changePalette(value)
      setPalette(value)
    }
    window.addEventListener('popstate', navigate)
    return () => window.removeEventListener('popstate', navigate)
  }, [])
  return (
    <MotionContext.Provider
      value={{ running, fps, toggle: () => setMotion(!running), change }}
    >
      <LineworkProvider fps={fps} running={running}>
        <PrintGrain />
        <Variations>
          <div className="shell">
            <header ref={header} className="site-header" data-open={menu}>
              <a
                href="#components"
                className="brand"
                onClick={() => {
                  setMenu(false)
                  window.scrollTo(0, 0)
                }}
              >
                <Mark />
                Linework
              </a>
              <div className="nav-shelf" id="navigation">
                <nav onClick={() => setMenu(false)} aria-label="Main navigation">
                  {Object.entries(pages).map(([id, label]) => (
                    <a
                      key={id}
                      href={'#' + id}
                      aria-current={page === id ? 'page' : undefined}
                    >
                      <span>
                        {label}
                        {page === id && <Underline short />}
                      </span>
                    </a>
                  ))}
                </nav>
              </div>
              <div className="head-actions">
                <PaletteMenu value={palette} change={changePalette} />
                <a href={kitUrl()} className="solid download" download="linework.zip">
                  <Icon name="download" size={17} />
                  Download kit
                </a>
                <button
                  ref={menuButton}
                  className="menu"
                  onClick={(ev) => {
                    setMenu(!menu)
                    if (!menu && !ev.detail)
                      requestAnimationFrame(() =>
                        header.current
                          ?.querySelector<HTMLElement>('nav a')
                          ?.focus({ preventScroll: true })
                      )
                  }}
                  aria-expanded={menu}
                  aria-controls="navigation"
                  aria-label="Menu"
                >
                  <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24">
                    <path d="M3 8H21" />
                    <path d="M3 16H21" />
                  </svg>
                </button>
              </div>
            </header>
            <div hidden={page !== 'components'}>
              <Gallery active={page === 'components'} anchor={anchor} />
            </div>
            {studio && (
              <div hidden={page !== 'studio'}>
                <Studio active={page === 'studio'} theme={palette} />
              </div>
            )}
            {source !== undefined && (
              <div hidden={page !== 'source'}>
                <Suspense
                  fallback={
                    <main aria-busy="true" className="loading-kit">
                      Opening source…
                    </main>
                  }
                >
                  <Source path={source} />
                </Suspense>
              </div>
            )}
            {page === 'about' && <About />}
            <footer>
              <a href="#components" className="brand" onClick={() => window.scrollTo(0, 0)}>
                <Mark />
                Linework
              </a>
              <button
                className="text-button"
                onClick={() =>
                  window.scrollTo({ top: 0, behavior: systemReduced ? 'instant' : 'smooth' })
                }
              >
                Back to top <Icon name="arrow" size={15} />
              </button>
            </footer>
          </div>
        </Variations>
      </LineworkProvider>
    </MotionContext.Provider>
  )
}
