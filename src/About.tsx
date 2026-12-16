import { Sketch, Ink } from './kit'
import { Icon } from './kit/icons'
import { MotionControls } from './motion'
import { studies } from './studies'
import { catalog } from './catalog'
import { Copy } from './Copy'
import { kitUrl } from './kitUrl'
import './about.css'

const references = [
  ['Anthropic Research', 'https://www.anthropic.com/research'],
  ['Claude Cowork', 'https://claude.com/product/cowork'],
  ['The making of Claude Code', 'https://www.anthropic.com/features/making-of-claude-code'],
  ['Introducing Claude Design', 'https://www.youtube.com/watch?v=t_LBECIQQqs'],
]
const commands = 'cd linework\nnpm install\nnpm run dev'

export function About() {
  return (
    <main className="about">
      <section className="about-intro" aria-labelledby="about-title">
        <div>
          <h1 id="about-title">About Linework</h1>
          <p>
            A set of {catalog.length} hand-drawn React components, an SVG editor and a browser
            for the source files.
          </p>
        </div>
        <Sketch viewBox="50 30 620 360" className="orbit">
          {studies[1].layers.map((l) => (
            <g key={l.name}>
              {l.paths.map(({ knockout, ...p }, i) => (
                <Ink
                  key={i}
                  {...p}
                  color={knockout ? 'var(--paper)' : 'var(--' + l.color + ')'}
                />
              ))}
              {l.name === 'Planet' && <path d={l.paths[0].d} fill="url(#print)" />}
            </g>
          ))}
        </Sketch>
      </section>
      <section className="about-row">
        <h2>Line boil</h2>
        <div className="about-text">
          <p>
            Each stroke has five variations. Small changes in pressure and position give the
            line its movement. Text and layout stay still.
          </p>
          <p>
            In <a href="#studio">Studio</a>, you can edit the curves, step through the frames
            and export a still or animated SVG.
          </p>
          <MotionControls />
        </div>
      </section>
      <section className="about-row">
        <h2>Using the kit</h2>
        <div className="about-text">
          <p>
            Unzip{' '}
            <a href={kitUrl()} download="linework.zip">
              linework.zip
            </a>{' '}
            and open a terminal in the parent folder. Use Node.js 22.12 or later.
          </p>
          <div className="about-command">
            <pre>
              <code>{commands}</code>
            </pre>
            <Copy text={commands} />
          </div>
          <p>
            For an existing project, copy{' '}
            <a href="#source/src/kit/index.ts">
              <code>src/kit</code>
            </a>{' '}
            into your React app. Each component has a TypeScript example in{' '}
            <a href="#source">Source</a>.
          </p>
          <p>
            The six loaders are also available as{' '}
            <a href={kitUrl('linework-loaders')} download="linework-loaders.zip">
              animated SVGs
            </a>
            .
          </p>
        </div>
      </section>
      <section className="about-row">
        <h2>References</h2>
        <div className="about-text">
          <p>
            Linework is an independent study of Anthropic’s illustrations, typography and
            interface motion.
          </p>
          <div className="reference-list">
            {references.map(([title, url]) => (
              <a href={url} key={url} target="_blank" rel="noreferrer">
                {title}
                <Icon name="open" size={16} />
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
