// The audio thread. Turns the dials the game sets into the sound of the car, 128 samples at a time.
import { CarSound } from './carsound.ts'
import { DIAL, DIALS, GROUNDS, type News } from './dials.ts'

declare const sampleRate: number
declare class AudioWorkletProcessor {
  readonly port: MessagePort
}
declare function registerProcessor(name: string, processor: unknown): void

/** For the rehearsal, in the order of DIALS: a car that starts, reverses, slides and scrapes along a wall all at once. */
const SCENE = [1500, 0.5, 1, 1, -1, 9, 0, 0.6, 0.6, 1, 0, 1, 0, 0, 0.5, 0, 9, 0, 6, 0, 1, 2, 9, 12, 0.5]
class CarProcessor extends AudioWorkletProcessor {
  static parameterDescriptors = DIALS.map(name => ({ name, defaultValue: 0, automationRate: 'k-rate' }))
  private car = new CarSound(sampleRate)
  /** Blocks it still plays to itself. A browser makes fast code only of what has run some hundred times, and the first ones may take longer
   *  than they last: better now than when somebody turns the key. */
  private rehearsal = 320
  constructor() {
    super()
    this.port.onmessage = (e: MessageEvent<News>) => {
      if (this.rehearsal) this.enough()
      this.car.tell(e.data)
    }
  }
  private enough() {
    this.rehearsal = 0
    this.car.clear()
  }
  private rehearse(left: Float32Array, right: Float32Array) {
    const { car } = this,
      k = this.rehearsal--
    car.dial.set(SCENE)
    car.dial[DIAL.ground] = (k >> 4) % GROUNDS.length
    car.dial[DIAL.inside] = (k >> 6) & 1
    if (k % 100 === 0) car.tell(['crash', 1, 0, true])
    car.render(left, right)
    left.fill(0)
    right.fill(0)
    if (!this.rehearsal) this.enough()
  }
  /** Whatever goes wrong in here: silence, and from the start again, never noise. */
  process([[also]]: Float32Array[][], [[left, right]]: Float32Array[][], dials: Record<string, Float32Array>) {
    const { car } = this
    try {
      if (this.rehearsal) this.rehearse(left, right)
      else {
        for (let i = 0; i < DIALS.length; i++) car.dial[i] = dials[DIALS[i]][0]
        car.render(left, right, also)
      }
    } catch {
      car.clear()
      left.fill(0)
      right.fill(0)
    }
    return true
  }
}
registerProcessor('car', CarProcessor)
