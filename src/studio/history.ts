import type { Layer, Study } from '../studies.ts'
export type Drawing = { layers: Layer[]; selection: string }
export type History = { snapshots: Drawing[]; at: number }
export const createHistory = (study: Study): History => ({
  snapshots: [{ layers: study.layers, selection: study.select }],
  at: 0,
})
export const selectedDrawing = (h: History) => h.snapshots[h.at]
export function chooseLayer(h: History, name: string) {
  const snapshots = [...h.snapshots]
  snapshots[h.at] = { ...selectedDrawing(h), selection: name }
  return { ...h, snapshots }
}
export function record(h: History, layers: Layer[], selection?: string): History {
  const name = selection ?? selectedDrawing(h).selection
  const next = layers.find((l) => l.name === name) ?? layers.at(-1)
  const snapshots = [
    ...h.snapshots.slice(0, h.at + 1),
    { layers, selection: next?.name ?? '' },
  ].slice(-80)
  return { snapshots, at: snapshots.length - 1 }
}
export function travel(h: History, offset: number): History {
  return { ...h, at: Math.max(0, Math.min(h.snapshots.length - 1, h.at + offset)) }
}
export const replaceLayer = (layers: Layer[], change: Layer) =>
  layers.map((l) => (l.name === change.name ? change : l))
