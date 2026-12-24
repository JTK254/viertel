// Runs next to the game: builds the cars, one kind after the other, and hands them over.
import { buffersOf, packCar } from '../kit/carpack.ts'
import type { CarKind } from '../kit/cars.ts'
import type { Built } from './carbuild.ts'

const send = (o: Built, move: Transferable[] = []) => (self as any).postMessage(o, move)
self.onmessage = (e: MessageEvent<CarKind>) => {
  try {
    const p = packCar(e.data)
    send(p, buffersOf(p))
  } catch {
    send(e.data) // the page tries once more, and there one can read what is wrong
  }
}
