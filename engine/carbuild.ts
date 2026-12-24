// Has the cars built: in a worker, so that the city goes on loading meanwhile, or on the page where there is none. Whatever goes wrong with one
// kind of car is reported and must not hold up the others.
import { packCar, type CarPack } from '../kit/carpack.ts'
import { CAR_KINDS, type CarKind } from '../kit/cars.ts'

/** What the worker sends: a finished car, or only the name of a kind that it could not build. */
export type Built = CarPack | CarKind

/** `take` gets every kind once, and without a pack if there will never be one. */
export function buildCars(
  take: (k: CarKind, p?: CarPack) => void,
  hire = () => new Worker(new URL('./carworker.ts', import.meta.url), { type: 'module' }),
  build = packCar,
) {
  const open = new Set<CarKind>(CAR_KINDS)
  let late: CarKind[] = [],
    helper: Worker | undefined
  const bring = (k: CarKind, get: () => CarPack) => {
      if (!open.delete(k)) return
      try {
        take(k, get())
      } catch (e) {
        console.error(`no car of the kind "${k}":`, e)
        take(k)
      }
      if (!open.size) helper?.terminate()
    },
    alone = (why: unknown) => {
      console.warn('cars are built on the page:', why)
      helper?.terminate()
      late = [...open]
    }
  try {
    helper = hire()
    helper.onmessage = ({ data }: MessageEvent<Built>) => {
      if (typeof data === 'string') late.push(data)
      else bring(data.kind, () => data)
    }
    helper.onerror = e => alone(e.message || 'the worker does not start')
    for (const k of CAR_KINDS) helper.postMessage(k)
  } catch (e) {
    alone(e)
  }
  return {
    /** Every frame: builds one of those the worker could not. */
    step() {
      const k = late.shift()
      if (k) bring(k, () => build(k))
    },
    /** Builds this kind at once, if it is not there yet. */
    now: (k: CarKind) => bring(k, () => build(k)),
  }
}
