import { useLayoutEffect, useMemo, useRef } from 'react'
import hljs from 'highlight.js/lib/core'
import typescript from 'highlight.js/lib/languages/typescript'
import css from 'highlight.js/lib/languages/css'
import json from 'highlight.js/lib/languages/json'
import xml from 'highlight.js/lib/languages/xml'
import markdown from 'highlight.js/lib/languages/markdown'
import { sizeOf } from './bundle'

hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('css', css)
hljs.registerLanguage('json', json)
hljs.registerLanguage('markdown', markdown)
const languages: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  css: 'css',
  json: 'json',
  html: 'xml',
  md: 'markdown',
}

export function Syntax({ path, text }: { path: string; text: string }) {
  const language = languages[path.split('.').at(-1)!]
  // Only the bundled, read-only file is highlighted. highlight.js escapes
  // the source text before emitting its syntax spans.
  const syntax = useMemo(
    () => (language ? hljs.highlight(text, { language }).value : undefined),
    [text, language]
  )
  return syntax ? <code dangerouslySetInnerHTML={{ __html: syntax }} /> : <code>{text}</code>
}

type ReaderProps = { path: string; text: string; positions: Map<string, ScrollToOptions> }
export default function Document({ path, text, positions }: ReaderProps) {
  const reader = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const saved = positions.get(path)
    if (saved) reader.current?.scrollTo(saved)
  }, [path, positions])
  const lines = text.trimEnd().split('\n').length
  return (
    <div className="file-reader">
      <div
        className="reader-code"
        tabIndex={0}
        role="region"
        aria-label={'Source of ' + path}
        ref={reader}
        onScroll={({ currentTarget: el }) => {
          if (el.clientWidth) positions.set(path, { top: el.scrollTop, left: el.scrollLeft })
        }}
      >
        <div className="line-numbers" aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => i + 1).join('\n')}
        </div>
        <pre>
          <Syntax path={path} text={text} />
        </pre>
      </div>
      <div className="reader-bottom">
        <span>
          {lines} {lines === 1 ? 'line' : 'lines'} ·{' '}
          {sizeOf(new TextEncoder().encode(text).byteLength)}
        </span>
        <span>{path.split('.').at(-1)?.toUpperCase()}</span>
      </div>
    </div>
  )
}
