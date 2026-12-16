import { strFromU8, unzipSync } from 'fflate'
import { kitUrl } from '../kitUrl.ts'

export const sizeOf = (bytes: number) =>
  bytes < 1024 ? bytes + ' B' : (bytes / 1024).toFixed(1) + ' KiB'
export const normalize = (word: string) => word.trim().toLowerCase().replace(/\s+/g, '')
export { examplePath } from '../examples.ts'

/** The viewer and the download button use the same archive. Never read a
 * path supplied by the console from the browser, disk or dev server. */
export async function readKit(signal?: AbortSignal) {
  const res = await fetch(kitUrl(), { signal, cache: 'no-store' })
  if (!res.ok) throw Error('Could not open the kit.')
  const data = await res.arrayBuffer()
  const contents = unzipSync(new Uint8Array(data))
  const files = new Map<string, string>()
  let total = 0
  for (const [name, bytes] of Object.entries(contents)) {
    if (!name.startsWith('linework/') || name.endsWith('/')) continue
    files.set(name.slice(9), strFromU8(bytes))
    total += bytes.byteLength
  }
  if (!files.has('src/kit/index.ts')) throw Error('Missing kit entry point.')
  const paths = Array.from(files.keys()).sort()
  const examples = paths.filter(
    (p) => p.startsWith('src/examples/') || p.startsWith('src/variants/')
  )
  const digest = globalThis.crypto?.subtle
    ? await crypto.subtle.digest('SHA-256', data)
    : undefined
  const hash =
    digest &&
    Array.from(new Uint8Array(digest))
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  return { bytes: data.byteLength, files, total, paths, hash, examples }
}
export type Bundle = Awaited<ReturnType<typeof readKit>>

export function matchFile(paths: string[], name: string) {
  const lower = name.trim().replace(/^\.\//, '').toLowerCase()
  return (
    paths.find((p) => p.toLowerCase() === lower) ??
    paths.find((p) => p.split('/').at(-1)?.toLowerCase() === lower) ??
    paths.find(
      (p) =>
        p
          .split('/')
          .at(-1)
          ?.toLowerCase()
          .replace(/\.[^.]+$/, '') === lower
    )
  )
}
