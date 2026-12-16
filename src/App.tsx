import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Artwork, Mark, PrintGrain, Underline } from './Artwork'
import { Icon } from './kit/icons'
import { LineworkProvider, useReducedMotion } from './kit'
import { MotionContext, MotionControls } from './motion'
import { catalog, groups, Plate } from './catalog'
import { example } from './examples'
import type { Group } from './catalog'
import { getPalette, setPalette } from './palettes'
import { PaletteMenu } from './PaletteMenu'
import { Playground } from './Playground'

function Dialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={close}
    onClick={e => { if (e.target === ref.current) close() }}>
    <div className="dialog-inner">
      <div className="dialog-heading"><h2>{title}</h2><button aria-label="Close" className="quiet-icon" onClick={close}><Icon name="close" size={22}/></button></div>
      {children}
    </div>
  </dialog>
}

function Detail({ entry, close }: { entry: typeof catalog[number]; close:()=>void }) {
  const source = example(entry.id)
  const [copied,setCopied] = useState(false)
  const code = useRef<HTMLElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setCopied(true)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code.current!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setCopied(document.execCommand('copy'))
    }
  }
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(()=>setCopied(false),2000)
    return () => clearTimeout(id)
  }, [copied])
  return <Dialog title={entry.name} close={close}>
    <Plate item={entry} />
    <div className="snippet-tools">
      <span>React</span>
      <button className="text-button" onClick={copy}><Icon name={copied?'check':'copy'} size={16}/>{copied?'Copied':'Copy code'}</button>
    </div>
    <pre><code ref={code}>{source}</code></pre>
  </Dialog>
}

function Gallery() {
  const [group, setGroup] = useState<Group>('All')
  const [version, setVersion] = useState(0)
  const [selected, setSelected] = useState<typeof catalog[number]>()
  return <main>
    <section className="hero" aria-labelledby="title">
      <div className="headline">
        <h1 id="title">Hand-drawn <span>UI<Underline /></span></h1>
        <p>{catalog.length} interactive components for React.</p>
        <MotionControls />
      </div>
      <Artwork />
    </section>
    <section aria-label="Component library" className="library">
      <div className="toolbar">
        <div className="filters" role="group" aria-label="Component categories">
          {groups.map(g=><button key={g} aria-pressed={group===g} onClick={()=>setGroup(g)}>{g}</button>)}
        </div>
        <button type="button" className="text-button reset" aria-label="Reset components" onClick={()=>setVersion(v=>v+1)}>
          <Icon name="reset" size={17} key={version} className={version?'rotated':''}/><span>Reset</span>
        </button>
      </div>
      <div className="grid" key={version}>
        {catalog.map((item,i) => <article key={item.id} hidden={group !== 'All' && group !== item.group} aria-label={item.name}>
          <Plate item={item} />
          <button className="caption" onClick={()=>setSelected(item)}>
            <span className="number">{String(i+1).padStart(2,'0')}</span>
            <span>{item.name}</span>
            <span className="sr-only">View code</span>
            <Icon name="code" size={20}/>
          </button>
        </article>)}
      </div>
    </section>
    {selected && <Detail entry={selected} close={()=>setSelected(undefined)}/>}
  </main>
}

export function App() {
  const [playground,setPlayground] = useState(location.hash === '#playground')
  const [palette,changePalette] = useState(getPalette)
  const [about,setAbout] = useState(false)
  const [fps,change] = useState(8)
  const systemReduced = useReducedMotion()
  const [motion,setMotion] = useState<boolean>()
  const running = motion ?? !systemReduced
  const [menu,setMenu] = useState(false)
  useEffect(() => {
    const hash = () => {
      setPlayground(location.hash === '#playground')
      setMenu(false)
      setAbout(false)
      window.scrollTo(0,0)
    }
    const navigate = () => {
      const value = getPalette()
      changePalette(value)
      setPalette(value)
    }
    window.addEventListener('hashchange',hash)
    window.addEventListener('popstate',navigate)
    return () => {
      window.removeEventListener('hashchange',hash)
      window.removeEventListener('popstate',navigate)
    }
  },[])
  return <MotionContext.Provider value={{running,fps,toggle:()=>setMotion(!running),change}}>
    <LineworkProvider fps={fps} running={running}>
      <PrintGrain />
      <div className="shell">
        <header className="site-header">
          <a href="#components" className="brand" onClick={()=>{setMenu(false);window.scrollTo(0,0)}}><Mark/>Linework</a>
          <nav className={menu?'open':''} onClick={()=>setMenu(false)} aria-label="Main navigation">
            <a href="#components" aria-current={!playground?'page':undefined}>Components{!playground&&<Underline short />}</a>
            <a href="#playground" aria-current={playground?'page':undefined}>Playground{playground&&<Underline short />}</a>
            <button onClick={()=>setAbout(true)}>About</button>
          </nav>
          <div className="head-actions">
          <PaletteMenu value={palette} change={changePalette}/>
          <a href="./linework.zip" className="solid download" download="linework.zip"><Icon name="download" size={17}/>Download kit</a>
          <button className="quiet-icon menu" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label="Menu"><Icon name={menu?'close':'menu'} size={22}/></button>
          </div>
        </header>
        <div hidden={playground}><Gallery /></div>
        <div hidden={!playground}><Playground /></div>
        <footer><a href="#components" className="brand" onClick={()=>window.scrollTo(0,0)}><Mark/>Linework</a>
          <button className="text-button" onClick={()=>window.scrollTo({top:0,behavior:systemReduced?'instant':'smooth'})}>
            Back to top <Icon name="arrow" size={15}/></button>
        </footer>
      </div>
      {about && <Dialog title="About Linework" close={()=>setAbout(false)}>
        <div className="about">
          <p>Linework is a set of {catalog.length} React components for drawing and working with code.</p>
          <p>Line boil comes from redrawing a stroke with small changes in pressure and position. Switch it off to hold the lines still.</p>
          <p>Try any control, then select its name to copy the example. In the <a href="#playground">playground</a>, you can draw and export your own SVG.</p>
          <hr />
          <p>Independent work inspired by the illustrations in <a href="https://assets.claude.com/ea738626e8e62361b11c53310fcbe4067e34f314.pdf#page=7" target="_blank" rel="noreferrer">Claude Cowork</a> and <a href="https://www.anthropic.com/research" target="_blank" rel="noreferrer">Anthropic Research</a>.</p>
        </div>
      </Dialog>}
    </LineworkProvider>
  </MotionContext.Provider>
}
