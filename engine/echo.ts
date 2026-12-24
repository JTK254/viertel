// What a place does to a sound: the houses left and right throw it back once and twice, and what is left runs to and fro until nobody can
// tell one answer from the next. No browser needed.
import { ease, lowpass } from './dsp.ts'

const LONG = 1 << 15,
  HALL = 1 << 12,
  /** Lengths of the four long ways, seconds. None is a multiple of another; shorter ones would ring like a pipe. */
  WAYS = [0.0437, 0.0571, 0.0673, 0.0797],
  /** Short ones that smear an answer, because no wall is a mirror: two for each side. */ SMEAR = [0.0036, 0.0084, 0.0044, 0.0097],
  SOUND = 343
export class Echo {
  /** Metres to the walls on the left and on the right. */ left = 30
  right = 30
  /** How narrow the place is: 0 an open field, 1 a courtyard. */ shut = 0
  private fs: number
  private line = new Float32Array(LONG)
  private at = 0
  /** Four answers: from the left, from the right, and either after both walls. Each has two places in `line`, and one fades into the other
   *  when the walls move: a place that slid along would sing. */
  private tap = new Int32Array(8)
  private amp = new Float64Array(8)
  private aim = new Float64Array(8)
  private near = new Float64Array([30, 30])
  private side = 0
  private fade = 0
  /** Answers from the left and the right as they come in. */
  private el: Float64Array
  private er: Float64Array
  private low = new Float64Array(6)
  private smear: Float32Array[]
  private hall = WAYS.map(() => new Float32Array(HALL))
  private way: number[]
  private loud = 0
  /** What a wall swallows at once, and what the air does every time round. */ private dull: number
  private damp: number
  constructor(fs: number, size = 128) {
    this.fs = fs
    this.dull = lowpass(3000, fs)
    this.damp = lowpass(2300, fs)
    this.el = new Float64Array(size)
    this.er = new Float64Array(size)
    this.smear = SMEAR.map(s => new Float32Array(Math.round(s * fs)))
    this.way = WAYS.map(s => Math.min(HALL - 1, Math.round(s * fs)))
    this.move(1)
    this.amp.set(this.aim)
  }
  clear() {
    this.line.fill(0)
    this.low.fill(0)
    for (const a of this.smear) a.fill(0)
    for (const a of this.hall) a.fill(0)
    this.near.fill(30)
    this.loud = this.fade = 0
    this.move(1)
    this.amp.set(this.aim)
  }
  /** Sends the idle place of every pair to where the walls are now, or `q` of the way there. */
  private move(q: number) {
    const { near, tap, aim, fs } = this
    near[0] += (Math.max(1.5, this.left) - near[0]) * q
    near[1] += (Math.max(1.5, this.right) - near[1]) * q
    this.side ^= 1
    for (let k = 0; k < 4; k++) {
      const on = k * 2 + this.side,
        // there and back; or across to both walls, a little further for one ear
        way = k < 2 ? 2 * near[k] : 2 * (near[0] + near[1]) + (k - 2) * 0.9
      tap[on] = Math.min(LONG - 1, Math.max(1, Math.round((way / SOUND) * fs)))
      // against what comes straight from a car seven metres away. In an alley nature would be louder still
      aim[on] = Math.min(0.5, ((k < 2 ? 1.05 : 0.8) * 7) / Math.hypot(7, way))
      aim[on ^ 1] = 0
    }
  }
  /** Adds the answers to `sent` to both channels, from sample `from` on, while their loudness goes from `k0` to `k1`. */
  run(sent: Float64Array, left: Float32Array, right: Float32Array, from: number, n: number, k0: number, k1: number) {
    const { fs, line, tap, amp, aim, el, er, low, smear, hall, way, dull, damp, shut } = this,
      T = n / fs,
      { at } = this
    // a few times a second: slow enough for a fade, quick enough for a street that opens
    if ((this.fade += T) > 0.2) {
      this.fade = 0
      this.move(0.7)
    }
    for (let i = 0; i < n; i++) line[(at + i) & (LONG - 1)] = sent[i]
    el.fill(0, 0, n)
    er.fill(0, 0, n)
    const q = ease(T, 0.06)
    for (let k = 0; k < 8; k++) {
      const a = amp[k],
        b = (amp[k] += (aim[k] - a) * q),
        step = (b - a) / n,
        to = k & 2 ? er : el,
        p = at - tap[k] + LONG
      if (a < 1e-4 && b < 1e-4) continue
      for (let i = 0; i < n; i++) to[i] += line[(p + i) & (LONG - 1)] * (a + step * i)
    }
    const was = this.loud,
      now = (this.loud += (((0.2 * shut) / (shut + 0.06)) * (1 - 0.8 * shut) - was) * ease(T, 0.3)),
      // a wide street rings longer: the sound meets a wall less often
      last = -3 / ((2 - 1.5 * shut) * fs),
      w0 = way[0],
      w1 = way[1],
      w2 = way[2],
      w3 = way[3],
      g0 = 10 ** (last * w0),
      g1 = 10 ** (last * w1),
      g2 = 10 ** (last * w2),
      g3 = 10 ** (last * w3),
      h0 = hall[0],
      h1 = hall[1],
      h2 = hall[2],
      h3 = hall[3],
      m0 = smear[0],
      m1 = smear[1],
      m2 = smear[2],
      m3 = smear[3]
    let l0 = low[0],
      l1 = low[1],
      s0 = low[2],
      s1 = low[3],
      s2 = low[4],
      s3 = low[5],
      j0 = at % m0.length,
      j1 = at % m1.length,
      j2 = at % m2.length,
      j3 = at % m3.length
    for (let i = 0; i < n; i++) {
      l0 += (el[i] - l0) * dull
      l1 += (er[i] - l1) * dull
      let z = m0[j0]
      const x = z - 0.5 * l0
      m0[j0] = l0 + 0.5 * x
      z = m1[j1]
      const l = z - 0.5 * x
      m1[j1] = x + 0.5 * l
      z = m2[j2]
      const y = z - 0.5 * l1
      m2[j2] = l1 + 0.5 * y
      z = m3[j3]
      const r = z - 0.5 * y
      m3[j3] = y + 0.5 * r
      if (++j0 === m0.length) j0 = 0
      if (++j1 === m1.length) j1 = 0
      if (++j2 === m2.length) j2 = 0
      if (++j3 === m3.length) j3 = 0
      const o = (at + i) & (HALL - 1)
      s0 += (h0[(o - w0) & (HALL - 1)] - s0) * damp
      s1 += (h1[(o - w1) & (HALL - 1)] - s1) * damp
      s2 += (h2[(o - w2) & (HALL - 1)] - s2) * damp
      s3 += (h3[(o - w3) & (HALL - 1)] - s3) * damp
      const all = (s0 + s1 + s2 + s3) * 0.5,
        into = sent[i] * 0.5
      h0[o] = l + into + (s0 - all) * g0
      h1[o] = r + into + (s1 - all) * g1
      h2[o] = r - into + (s2 - all) * g2
      h3[o] = l - into + (s3 - all) * g3
      const t = i / n,
        k = k0 + (k1 - k0) * t,
        loud = was + (now - was) * t
      left[from + i] += (l + (s0 + s2) * loud) * k
      right[from + i] += (r + (s1 - s3) * loud) * k
    }
    this.at = (at + n) & 0x3fffffff
    low[0] = l0
    low[1] = l1
    low[2] = s0
    low[3] = s1
    low[4] = s2
    low[5] = s3
  }
}
