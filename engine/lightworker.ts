// Runs next to the game: works out the light in one block at a time (kit/light.ts) and hands it over as bytes.
import { airOf, FAR, NEAR, type Around, type Sky, type Sun } from '../kit/light.ts'

export type Start = { sky: Sky; /** Fewer directions, for the first round. */ first: Sky; sun: Sun }
export type Job = { id: string; grid: 'near' | 'far'; /** Which neighbours were known. */ key: string; around: Around }
export type Answer = { id: string; grid: 'near' | 'far'; key: string; bytes: Uint8Array; base: Float32Array; ms: number }
let start: Start
self.onmessage = (e: MessageEvent<Start | Job>) => {
  if ('sky' in e.data) {
    start = e.data
    return
  }
  const { id, grid, key, around } = e.data,
    t = performance.now(),
    air = airOf(around, start.first, start.sun, grid === 'near' ? NEAR : FAR),
    bytes = air.grid(start.sky),
    base = air.base()
  ;(self as any).postMessage({ id, grid, key, bytes, base, ms: performance.now() - t } satisfies Answer, [bytes.buffer, base.buffer])
}
