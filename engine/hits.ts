// Things that are struck: doors, latches, bumps, bent metal, glass. Each is a handful of short voices, a ringing tone or a puff of noise.
import { Filter, Noise } from './dsp.ts'

const VOICES = 160
export class Hits {
  readonly left: Float64Array
  readonly right: Float64Array
  /** Voices sounding or waiting. */ busy = 0
  private fs: number
  private noise = new Noise(77)
  /** Samples until it starts, samples of its rise, age. */
  private wait = new Int32Array(VOICES)
  private rise = new Int32Array(VOICES)
  private age = new Int32Array(VOICES)
  /** Tone: a pointer that turns and shrinks. Noise: `x` is what is left of it. */
  private x = new Float64Array(VOICES)
  private y = new Float64Array(VOICES)
  private c = new Float64Array(VOICES)
  private s = new Float64Array(VOICES)
  private gl = new Float64Array(VOICES)
  private gr = new Float64Array(VOICES)
  /** 0 free, 1 tone, 2 band of noise, 3 noise from below. */ private kind = new Uint8Array(VOICES)
  /** Angle per sample, how far it still has to go, and what is left of a voice after each sample. */
  private w = new Float64Array(VOICES)
  private bend = new Float64Array(VOICES)
  private keep = new Float64Array(VOICES)
  private filters = Array.from({ length: VOICES }, () => new Filter())
  constructor(fs: number, size = 128) {
    this.fs = fs
    this.left = new Float64Array(size)
    this.right = new Float64Array(size)
  }
  private slot(at: number, amp: number, pan: number, rise: number) {
    let v = this.kind.indexOf(0)
    if (v < 0) {
      // all taken: the faintest one gives way
      v = 0
      for (let i = 1; i < VOICES; i++)
        if (Math.hypot(this.x[i], this.y[i]) * this.gl[i] < Math.hypot(this.x[v], this.y[v]) * this.gl[v]) v = i
      this.busy--
    }
    this.busy++
    this.wait[v] = Math.max(0, Math.round(at * this.fs))
    this.rise[v] = Math.max(1, Math.round(rise * this.fs))
    this.age[v] = 0
    // splinters fly further than the ear can place them
    const p = Math.max(-1, Math.min(1, pan))
    this.gl[v] = amp * Math.sqrt(1 - p)
    this.gr[v] = amp * Math.sqrt(1 + p)
    return v
  }
  clear() {
    this.kind.fill(0)
    this.busy = 0
  }
  /** Chance, 0 … 1. */
  luck() {
    return 0.5 + 0.5 * this.noise.next()
  }
  /** Rings at `hz` and fades to a third within `len` seconds. `bend`: how much higher or lower it ends. */
  tone(at: number, hz: number, len: number, amp: number, pan = 0, bend = 0, rise = 0.0006) {
    const v = this.slot(at, amp, pan, rise),
      r = Math.exp(-1 / (len * this.fs)),
      w = (2 * Math.PI * hz) / this.fs
    this.kind[v] = 1
    this.x[v] = 1
    this.y[v] = 0
    this.c[v] = r * Math.cos(w)
    this.s[v] = r * Math.sin(w)
    this.w[v] = w
    this.bend[v] = bend * w
    this.keep[v] = r
  }
  /** Noise around `hz`; with `q` 0 everything below it. */
  puff(at: number, hz: number, q: number, len: number, amp: number, pan = 0, rise = 0.0005) {
    const v = this.slot(at, amp, pan, rise)
    this.kind[v] = q ? 2 : 3
    this.x[v] = 1
    this.y[v] = 0
    this.c[v] = Math.exp(-1 / (len * this.fs))
    this.filters[v].set(hz, q || 0.7, this.fs)
  }
  /** Writes the next `n` samples of everything that sounds. */
  run(n: number) {
    const { left, right, wait, rise, age, x, y, c, s, gl, gr, kind, bend, noise, keep } = this
    left.fill(0, 0, n)
    right.fill(0, 0, n)
    if (!this.busy) return
    for (let v = 0; v < VOICES; v++) {
      if (!kind[v]) continue
      if (wait[v] >= n) {
        wait[v] -= n
        continue
      }
      let i = wait[v],
        px = x[v],
        py = y[v],
        a = age[v]
      wait[v] = 0
      const up = rise[v],
        l = gl[v],
        r = gr[v]
      if (kind[v] === 1) {
        if (bend[v]) {
          // the pitch slides as fast as the tone fades
          const go = bend[v] * (1 - keep[v] ** n)
          bend[v] -= go
          const w = (this.w[v] += go)
          c[v] = keep[v] * Math.cos(w)
          s[v] = keep[v] * Math.sin(w)
        }
        const co = c[v],
          si = s[v]
        for (; i < n; i++) {
          const q = px * co - py * si
          py = px * si + py * co
          px = q
          const o = a < up ? (py * a) / up : py
          a++
          left[i] += o * l
          right[i] += o * r
        }
      } else {
        const f = this.filters[v],
          fade = c[v],
          band = kind[v] === 2
        for (; i < n; i++) {
          const q = f.run(noise.next()),
            o = (band ? q : f.low) * px * (a < up ? a / up : 1)
          px *= fade
          a++
          left[i] += o * l
          right[i] += o * r
        }
      }
      x[v] = px
      y[v] = py
      age[v] = a
      if (px * px + py * py < 1e-7) {
        kind[v] = 0
        this.busy--
      }
    }
    // the hardest blows flatten at the ear: a crash is dense, not only a peak
    for (let i = 0; i < n; i++) {
      const l = left[i],
        r = right[i]
      left[i] = l / Math.sqrt(1 + 1.2 * l * l)
      right[i] = r / Math.sqrt(1 + 1.2 * r * r)
    }
  }
}

/** Handle, latch, and the door comes free. `size`: 1 for a family car, less for a small one. */
export function doorOpens(h: Hits, at: number, size: number, pan = 0) {
  h.puff(at, 2700, 2, 0.004, 0.208, pan)
  h.tone(at + 0.004, 1350 / size, 0.006, 0.0384, pan)
  h.puff(at + 0.05, 2100, 1.4, 0.006, 0.32, pan)
  h.tone(at + 0.051, 1820 / size, 0.009, 0.0576, pan)
  h.tone(at + 0.052, 2960 / size, 0.005, 0.0352, pan)
  h.puff(at + 0.055, 330 / size, 0, 0.016, 0.384, pan, 0.002)
  h.tone(at + 0.056, 148 / size, 0.022, 0.096, pan, -0.1, 0.003)
  h.puff(at + 0.1, 620, 0.7, 0.07, 0.032, pan, 0.03)
}
/** A full, dull thud with the latch snapping in twice, and whatever is loose rattles after it. */
export function doorShuts(h: Hits, at: number, size: number, pan = 0) {
  const f = 1 / size
  // air pushed out of the cabin just before
  h.puff(at - 0.03, 150, 0, 0.03, 0.228, pan, 0.03)
  h.tone(at, 84 * f, 0.036, 0.275, pan, -0.1, 0.003)
  h.tone(at + 0.002, 127 * f, 0.029, 0.232, pan, -0.08, 0.002)
  h.tone(at + 0.001, 196 * f, 0.02, 0.163, pan, -0.05)
  h.tone(at + 0.001, 322 * f, 0.015, 0.103, pan)
  h.tone(at + 0.002, 547 * f, 0.01, 0.057, pan)
  h.tone(at + 0.002, 905 * f, 0.007, 0.0361, pan)
  h.puff(at, 420 * f, 0, 0.018, 0.551, pan, 0.001)
  h.puff(at, 2300, 1.3, 0.004, 0.275, pan)
  h.puff(at + 0.017, 3300, 1.6, 0.003, 0.19, pan)
  h.tone(at + 0.017, 1480 * f, 0.008, 0.0494, pan)
  for (let i = 0; i < 4; i++) h.puff(at + 0.035 + i * 0.019 + h.luck() * 0.012, 1500 + 1400 * h.luck(), 2.2, 0.005, 0.0494 * 0.7 ** i, pan)
  h.tone(at + 0.03, 640, 0.03, 0.0133, pan)
}
/** A wheel hits a kerb or drops into a hole, or the car lands: `k` 0 … 1. */
export function thump(h: Hits, k: number, rear: boolean, pan = 0) {
  const f = (rear ? 0.88 : 1) * (0.96 + 0.08 * h.luck()),
    a = (1.5 * k ** 0.7) / (1 + 0.5 * k)
  // the wheel, the tyre that slaps down, and the axle that swings on its springs a moment longer
  h.tone(0, 74 * f, 0.042, 0.42 * a, pan, -0.18, 0.003)
  h.tone(0.001, 118 * f, 0.03, 0.27 * a, pan, -0.1, 0.002)
  h.puff(0, 260 * f, 0, 0.026, 0.72 * a, pan, 0.0015)
  h.puff(0.001, 610, 0.7, 0.011, 0.4 * a, pan)
  h.tone(0.002, 214 * f, 0.026, 0.09 * a, pan)
  h.puff(0.12 + 0.03 * h.luck(), 130 * f, 0, 0.045, 0.3 * a, pan, 0.02)
  if (k > 0.35) {
    // bump stops, and what lies loose in the car
    h.tone(0.004, 231 * f, 0.02, 0.2 * (k - 0.2), pan)
    h.tone(0.004, 347 * f, 0.014, 0.13 * (k - 0.2), pan)
    for (let i = 0; i < 7; i++) h.puff(0.02 + 0.14 * h.luck() ** 1.5, 1300 + 2300 * h.luck(), 2.5, 0.004, 0.13 * k * h.luck(), pan)
  }
}
/** The next gear goes in: play is taken up somewhere below, harder the more the engine pulls. More to be felt than heard, and in the car the
 *  lever clicks as well. */
export function clunk(h: Hits, load: number, inside: number) {
  const a = 0.6 + 0.4 * Math.abs(load)
  h.tone(0.05, 96 + 10 * h.luck(), 0.02, 0.055 * a, 0, -0.1, 0.004)
  h.puff(0.05, 240, 0, 0.014, 0.1 * a, 0, 0.003)
  h.puff(0.055, 780, 0.9, 0.007, 0.028 * a)
  if (inside > 0.5) {
    h.puff(0, 1500, 1.4, 0.005, 0.03)
    h.puff(0.09, 1900, 1.6, 0.004, 0.022)
  }
}
/** The handbrake lever: a pawl over its teeth, or let go again. */
export function lever(h: Hits, pull: boolean, pan = 0) {
  if (!pull) {
    h.puff(0, 1900, 1.8, 0.004, 0.12, pan)
    h.tone(0.05, 187, 0.014, 0.05, pan)
    h.puff(0.05, 900, 0.9, 0.008, 0.12, pan)
    return
  }
  let t = 0
  for (let i = 0; i < 6; i++) {
    h.puff(t, 2300 + 130 * i, 2.4, 0.0028, 0.18 + 0.015 * i, pan)
    h.tone(t, 1180 + 55 * i, 0.005, 0.04, pan)
    h.puff(t, 420, 0, 0.006, 0.12, pan)
    t += 0.05 - 0.004 * i + 0.008 * h.luck()
  }
}
/** Modes of a bent panel; nothing harmonic about them. */
const SHEET = [187, 262, 341, 455, 592, 771, 1004, 1268, 1663, 2141, 2790, 3560]
/** Bodywork meets something: `k` 0 … 1. `other`: it was a car too, whose panels answer a little lower and later. */
export function crash(h: Hits, k: number, pan = 0, other = false) {
  const a = 0.24 + 1.1 * k
  for (let body = 0; body < (other ? 2 : 1); body++) {
    const at = body * (0.006 + 0.01 * h.luck()),
      side = body ? -pan * 0.6 : pan,
      f = body ? 0.86 : 1,
      g = body ? 0.62 : 1
    h.tone(at, 57 * f, 0.05, 0.34 * a * k ** 0.5 * g, side, -0.2, 0.002)
    h.tone(at, 91 * f, 0.042, 0.32 * a * g, side, -0.15, 0.0015)
    h.tone(at, 139 * f, 0.036, 0.27 * a * g, side, -0.1, 0.001)
    h.puff(at, 420 * f, 0, 0.03 + 0.04 * k, 0.9 * a * g, side, 0.001)
    // sheet metal does not give way at once but in jerks, and every jerk makes it ring again
    const jerks = 1 + Math.round(3.4 * k)
    for (let j = 0; j < jerks; j++) {
      const t = at + (j ? 0.012 + 0.055 * j * h.luck() : 0),
        fade = 0.8 ** j
      for (let m = j; m < SHEET.length; m += jerks > 1 && j ? 2 : 1)
        h.tone(
          t + 0.002 * h.luck(),
          SHEET[m] * f * (0.95 + 0.1 * h.luck()),
          (0.024 + 0.06 / (1 + m * 0.35)) * (0.55 + 0.6 * k),
          (0.17 * a * g * fade * (0.35 + 0.9 * h.luck())) / (1 + m * 0.18),
          side + 0.3 * (h.luck() - 0.5),
          -0.03,
        )
    }
  }
  // crumbling: hardly a tone in it
  const bits = Math.round(5 + 30 * k)
  for (let i = 0; i < bits; i++) {
    const t = 0.02 * h.luck() + 0.26 * k * h.luck() ** 1.4
    h.puff(
      t,
      400 + 2400 * h.luck() ** 1.5,
      0.7 + 1.2 * h.luck(),
      0.008 + 0.022 * h.luck(),
      0.72 * a * (1 - t * 2.6) * (0.3 + 0.7 * h.luck()),
      pan + 0.4 * (h.luck() - 0.5),
    )
  }
  // what has come off drops on the road and skips
  if (k > 0.3)
    for (let i = 0; i < 9 * k; i++) {
      const t = 0.3 + 0.9 * h.luck()
      h.puff(t, 700 + 1500 * h.luck(), 2, 0.007, 0.13 * k * h.luck() * (1.25 - t), pan + 0.9 * (h.luck() - 0.5))
    }
  if (k > 0.15)
    for (let i = 0; i < 3; i++) h.puff(0.006 + 0.03 * h.luck() * (i + 1), 1300 + 1500 * h.luck(), 1.4, 0.0035, 0.6 * k * (1 - 0.2 * i), pan)
  if (k > 0.55) {
    // glass bursts, and its crumbs fall on the road
    h.puff(0.012, 5200, 0.8, 0.03, 0.24 * k, pan)
    for (let i = 0; i < 26 * k; i++) {
      const t = 0.02 + 0.75 * h.luck() ** 1.8
      h.tone(t, 3100 + 5400 * h.luck(), 0.008 + 0.03 * h.luck(), 0.045 * k * h.luck() * (1 - t), pan + 0.7 * (h.luck() - 0.5))
    }
  }
}

/** A pair of disc horns: magnets slam steel membranes against their cores some four hundred times a second, and a disc in front of each
 *  rings along between two and four kilohertz. */
export class Horn {
  on = false
  /** Still to be heard. */ busy = false
  private fs: number
  private notes = [0, 1].map(() => ({ hz: 0, p: 0, rung: 0, discs: [new Filter(), new Filter(), new Filter()] }))
  /** One horn or two. */ private many = 0
  private noise = new Noise(23)
  private level = 0
  constructor(fs: number, notes: number[]) {
    this.fs = fs
    this.fit(notes)
  }
  /** The horn of another car. */
  fit(notes: number[]) {
    this.many = notes.length
    notes.forEach((hz, i) => {
      const { discs } = this.notes[i]
      this.notes[i].hz = hz
      // between two overtones each, so that several of them ring along
      discs[0].set(hz * 5.4, 9, this.fs)
      discs[1].set(hz * 7.5 + 90 * i, 11, this.fs)
      discs[2].set(hz * 10.4, 8, this.fs)
    })
  }
  clear() {
    for (const q of this.notes) {
      q.rung = q.p = 0
      for (const d of q.discs) d.clear()
    }
    this.level = 0
    this.busy = false
  }
  /** Adds `n` samples to `out`. */
  run(out: Float64Array, n: number) {
    if (!this.on && !this.busy) return
    const { fs, notes, noise, many } = this,
      up = 1 - Math.exp(-1 / (0.011 * fs)),
      down = 1 - Math.exp(-1 / (0.012 * fs)),
      loud = many < 2 ? 0.76 : 0.58
    this.busy = true
    let l = this.level
    for (let i = 0; i < n; i++) {
      l += this.on ? (1 - l) * up : -l * down
      let y = 0
      for (let k = 0; k < many; k++) {
        const q = notes[k]
        // the membrane has to get going before it reaches its note
        q.p += (q.hz * (0.93 + 0.07 * l)) / fs
        let hit = 0
        if (q.p >= 1) {
          q.p -= 1
          // the contact burns a little differently every time
          hit = l * (1 + 0.12 * noise.next())
          q.p += 0.007 * noise.other
        }
        q.rung += (hit * 9 - q.rung) * 0.42
        const e = q.rung,
          w = q.p * 6.2832
        // phases chosen so that not everything peaks at once
        y +=
          (Math.sin(w) * 0.32 + Math.sin(2 * w + 1.27) * 0.36 + Math.sin(3 * w + 1) * 0.3 + Math.sin(4 * w + 5.77) * 0.22) * l +
          q.discs[0].run(e) * 3.2 -
          q.discs[1].run(e) * 3 +
          q.discs[2].run(e) * 1.1
      }
      out[i] += y * loud
    }
    this.level = l
    if (!this.on && l < 1e-5) {
      this.busy = false
      this.level = 0
    }
  }
}
