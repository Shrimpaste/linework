import { useLayoutEffect, useState } from 'react'

export const pages = {
  components: 'Components',
  studio: 'Studio',
  source: 'Source',
  about: 'About',
}
type Page = keyof typeof pages

function route() {
  const [name, ...rest] = location.hash.slice(1).split('/')
  const page: Page =
    name === 'playground'
      ? 'studio'
      : Object.hasOwn(pages, name)
        ? (name as Page)
        : 'components'
  return { page, path: rest.join('/') }
}

function initial() {
  const { page, path } = route()
  return {
    page,
    studio: page === 'studio',
    source: page === 'source' ? path : undefined,
    top: undefined as number | undefined,
  }
}

// A single URL may occur several times in the history, at different scroll
// positions. Keep the positions local to this visit, including in file://.
let nextId = Date.now()
function entry() {
  if (history.state?.lineworkEntry != null) return history.state.lineworkEntry as number
  const id = ++nextId
  history.replaceState({ ...history.state, lineworkEntry: id }, '')
  return id
}

export function useNavigation() {
  const [current, setCurrent] = useState(initial)
  useLayoutEffect(() => {
    const positions = new Map<number, number>()
    const restore = history.scrollRestoration
    history.scrollRestoration = 'manual'
    let active = entry()
    const navigate = () => {
      const { page, path } = route()
      positions.set(active, window.scrollY)
      active = entry()
      const saved = positions.get(active)
      setCurrent((prev) => ({
        page,
        studio: prev.studio || page === 'studio',
        source: page === 'source' ? path : prev.source,
        top: saved ?? (prev.page === page ? undefined : 0),
      }))
    }
    window.addEventListener('hashchange', navigate)
    return () => {
      history.scrollRestoration = restore
      window.removeEventListener('hashchange', navigate)
    }
  }, [])
  useLayoutEffect(() => {
    const { page, source, top } = current
    const label = page === 'source' && source ? source.split('/').at(-1) : pages[page]
    document.title =
      page === 'components' ? 'Linework — Hand-drawn UI' : label + ' — Linework'
    if (top !== undefined) window.scrollTo({ top, behavior: 'instant' })
  }, [current])
  return current
}
