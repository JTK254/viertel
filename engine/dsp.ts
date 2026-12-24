// Small tools for making sound sample by sample, without a browser.

/** Share by which a simple low-pass moves towards its input with every sample. */
export const lowpass = (hz: number, fs: number) => 1 - Math.exp((-2 * Math.PI * hz) / fs)
/** What makes even noise, −1 … 1, as strong again after such a low-pass as noise with a mean square of 1. */
export const loudOf = (k: number) => Math.sqrt((3 * (2 - k)) / k)
/** Share by which something that needs `s` seconds to settle moves within `dt`. */
export const ease = (dt: number, s: number) => 1 - Math.exp(-dt / s)
/** A value that wanders about 0 without ever repeating itself, mostly between −1 and 1, and turns round within some `s` seconds. */
export const wander = (x: number, dt: number, s: number, noise: number) => x - (x * dt) / s + noise * 1.73 * Math.sqrt((2 * dt) / s)
/** Even random numbers, −1 … 1, two independent ones at a time. */
export class Noise {
  /** The second one of the last call. */ other = 0
  private seed: number
  constructor(seed: number) {
    this.seed = (Math.imul(seed, 7919) + 13) | 1
  }
  next() {
    let s = this.seed
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    this.seed = s
    this.other = ((s << 16) >> 16) * 2 ** -15
    return (s >> 16) * 2 ** -15
  }
}
/** A resonance: `run` gives the band around it, `low` what lies below. Stays stable while it is retuned. */
export class Filter {
  low = 0
  private k = 1
  private a1 = 0
  private a2 = 0
  private a3 = 0
  private s1 = 0
  private s2 = 0
  set(hz: number, q: number, fs: number) {
    const g = Math.tan(Math.PI * Math.min(0.45, hz / fs))
    this.k = 1 / q
    this.a1 = 1 / (1 + g * (g + this.k))
    this.a2 = g * this.a1
    this.a3 = g * this.a2
    return this
  }
  clear() {
    this.s1 = this.s2 = this.low = 0
  }
  run(x: number) {
    const d = x - this.s2,
      band = this.a1 * this.s1 + this.a2 * d,
      low = this.s2 + this.a2 * this.s1 + this.a3 * d
    this.s1 = 2 * band - this.s1
    this.s2 = 2 * low - this.s2
    this.low = low
    return band * this.k
  }
}
