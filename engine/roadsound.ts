// What the wheels and the wind add: rolling on asphalt, setts, slabs, gravel, grass, water; sliding tyres, brakes, air. No browser needed.
// Few filters in any one method: a browser builds about seven of them into a loop, and every further one leaves garbage behind with each
// sample.
import { GROUNDS } from './dials.ts'
import { ease, Filter, Noise, wander } from './dsp.ts'
import type { Hits } from './hits.ts'

const [SMOOTH, SETT, SLAB, GRAVEL, SOFT, WATER, PLANK] = [0, 1, 2, 3, 4, 5, 6],
  KINDS = GROUNDS.length
/** Loudness of the plain roar on each, metres from joint to joint, and how hard a joint hits. */
const ROAR = [1, 0.75, 0.9, 0.55, 0.12, 0.1, 0.7],
  PITCH = [0, 0.15, 0.3, 0, 0, 0, 0.145],
  BLOW = [0, 1, 0.42, 0, 0, 0, 0.6],
  /** How well rubber squeals on it. */ HARD = [1, 0.5, 0.9, 0, 0, 0, 0.6]
/** The same number, −1 … 1, for the same stone, so that the rear wheel meets what the front wheel met. */
const stone = (k: number, row: number) => {
  let h = Math.imul(k ^ (row * 7349), 0x9e3779b1)
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  return (h ^ (h >>> 13)) * 4.656612875e-10
}
const filters = (fs: number, ...list: [hz: number, q: number][]) => list.map(([hz, q]) => new Filter().set(hz, q, fs))

export class RoadSound {
  /** What one hears of the wheels on either side of the car, what they send into the body through the springs, and the wind at either
   *  ear. */
  readonly left: Float64Array
  readonly right: Float64Array
  readonly bodyL: Float64Array
  readonly bodyR: Float64Array
  readonly windL: Float64Array
  readonly windR: Float64Array
  /** Metres per second. */ speed = 0
  /** Place in GROUNDS. */ ground = 0
  /** How much the front and the rear tyres slide, 0 … 1. */ front = 0
  rear = 0
  brake = 0
  /** 1 with the wheels on the ground. */ touch = 1
  /** Metres from axle to axle. */ base: number
  private fs: number
  private hits: Hits
  private n1 = new Noise(5)
  private n2 = new Noise(11)
  /** Share of each kind of ground while one turns into another. */ private w = new Float64Array(KINDS)
  private v = 0
  private on = 0
  /** Slow changes nobody can name but everybody misses: the road is never quite the same, the wind never quite even. */
  private stir = 0
  private drift = 0
  private gust = 0
  /** Metres rolled on stones, where each wheel meets the next one, and how many it has met. */
  private dist = 0
  private next = new Float64Array(4)
  private count = new Int32Array(4)
  private laid = -1
  private grit = [0, 0]
  private rustle = 0
  private splash = 0
  private lump = 0
  private rub = 0
  private turn = 0
  private was = 0
  private squeak = 0
  private squeakAt = 0
  private squeakPh = 0
  /** Squeal: how much each axle slides; for each wheel its phase, slow and quick changes of pitch, how loud it is just now. */
  private cry = new Float64Array(2)
  private ph = new Float64Array(4)
  private sway = new Float64Array(4)
  private rough = new Float64Array(4)
  private swell = new Float64Array(4)
  /** One for either side: no two wheels run over the same grains. */
  private S: Record<
    | 'roar'
    | 'deep'
    | 'tread'
    | 'soft'
    | 'fold'
    | 'grass'
    | 'blade'
    | 'pool'
    | 'spray'
    | 'gale'
    | 'whistle'
    | 'air'
    | 'rumble'
    | 'boom'
    | 'thud',
    [Filter, Filter]
  >
  /** What one loop leaves to the next, for either side. */ private rest: [Float64Array, Float64Array]
  private bang: Filter[]
  private chips: Filter[]
  private clod: Filter
  private pad: Filter
  private scrub: Filter[]
  private ring: Filter[]
  private edge: Filter[]
  constructor(fs: number, hits: Hits, base = 2.65, size = 128) {
    this.fs = fs
    this.hits = hits
    this.base = base
    this.left = new Float64Array(size)
    this.right = new Float64Array(size)
    this.bodyL = new Float64Array(size)
    this.bodyR = new Float64Array(size)
    this.windL = new Float64Array(size)
    this.windR = new Float64Array(size)
    this.rest = [new Float64Array(size), new Float64Array(size)]
    this.w[SMOOTH] = 1
    const one = (hz: number, q: number) => new Filter().set(hz, q, fs),
      two = (hz: number, q: number): [Filter, Filter] => [one(hz, q), one(hz, q)]
    this.S = {
      roar: two(800, 0.8),
      deep: two(300, 0.55),
      tread: two(400, 4.5),
      soft: two(1800, 0.6),
      fold: two(620, 0.7),
      grass: two(420, 0.6),
      blade: two(3700, 0.8),
      pool: two(720, 0.6),
      spray: two(2100, 0.7),
      gale: two(300, 0.55),
      whistle: two(1900, 0.6),
      // the air shut up in a tyre rings along, and the whole body on its springs
      air: two(212, 9),
      rumble: two(74, 0.9),
      boom: two(66, 2.6),
      thud: two(112, 2.2),
    }
    const knocks: [number, number][] = [
      [205, 1.8],
      [440, 1.6],
      [1020, 1.2],
    ]
    this.bang = filters(fs, ...knocks, ...knocks)
    const grains: [number, number][] = [
      [1850, 1.5],
      [3300, 1.7],
      [5200, 1.7],
    ]
    this.chips = filters(fs, ...grains, [430, 0.8], [440, 1.6], ...grains, [450, 0.8], [425, 1.6])
    this.clod = one(66, 2.6)
    this.pad = one(560, 0.9)
    this.scrub = filters(fs, [1250, 0.7], [1100, 0.7])
    this.ring = filters(fs, [900, 1.4], [1050, 1.4], [840, 1.4], [980, 1.4])
    this.edge = filters(fs, [2350, 1.6], [2700, 1.6], [2200, 1.6], [2550, 1.6])
  }
  clear() {
    for (const list of [...Object.values(this.S), this.bang, this.chips, this.scrub, this.ring, this.edge, [this.clod, this.pad]])
      for (const f of list) f.clear()
    for (const a of [this.cry, this.ph, this.sway, this.rough, this.swell, this.w]) a.fill(0)
    this.w[this.ground] = 1
    this.grit.fill(0)
    this.stir = this.drift = this.gust = this.rustle = this.splash = this.lump = this.rub = this.squeak = this.squeakAt = 0
    this.v = this.on = this.dist = this.turn = this.was = this.squeakPh = 0
    this.laid = -1
  }
  run(n: number) {
    const { left, right, bodyL, bodyR, windL, windR, fs, w, n1, n2 } = this,
      T = n / fs,
      v0 = this.v,
      v = (this.v += (Math.abs(this.speed) - v0) * ease(T, 0.05))
    this.on += (this.touch - this.on) * ease(T, this.touch > this.on ? 0.02 : 0.04)
    for (let k = 0; k < KINDS; k++) w[k] += ((k === this.ground ? 1 : 0) - w[k]) * ease(T, 0.09)
    this.stir = wander(this.stir, T, 0.25, n1.next())
    this.drift = wander(this.drift, T, 1.3, n1.next())
    this.gust = wander(this.gust, T, 0.7, n1.next())
    left.fill(0, 0, n)
    right.fill(0, 0, n)
    bodyL.fill(0, 0, n)
    bodyR.fill(0, 0, n)
    windL.fill(0, 0, n)
    windR.fill(0, 0, n)
    if (v > 0.05) {
      this.roar(n, v)
      this.stones(n, v0, v)
      if (w[GRAVEL] > 0.004) {
        this.gravel(n, v, 0, left, bodyL, n1)
        this.gravel(n, v, 1, right, bodyR, n2)
      }
      if (w[SOFT] > 0.004) this.grass(n, v)
      if (w[WATER] > 0.004) this.water(n, v)
    } else this.laid = -1
    if (this.front > 0.004 || this.rear > 0.004 || this.cry[0] > 0.002 || this.cry[1] > 0.002) this.slide(n, v)
    if (v > 8) this.wind(n, v)
    // from where one stands the two sides of a car are hardly apart: either ear hears both
    for (let i = 0; i < n; i++) {
      const l = left[i],
        r = right[i]
      left[i] = l + 0.42 * r
      right[i] = r + 0.42 * l
    }
    this.brakes(n, v)
    this.was = v
  }
  private wind(n: number, v: number) {
    const { windL, windR, fs, S, n1, n2 } = this,
      [g0, g1] = S.gale,
      [h0, h1] = S.whistle,
      // it takes over from the tyres somewhere above a hundred
      a = 0.25 * (v / 27.8) ** 1.3 * Math.min(1, (v - 8) / 12) * Math.exp(0.17 * this.gust)
    for (let q = 0; q < 2; q++) {
      S.gale[q].set(150 + v * 9, 0.55, fs)
      S.whistle[q].set(1500 + v * 22, 0.6, fs)
    }
    for (let i = 0; i < n; i++) {
      const x = n1.next(),
        y = n2.next()
      g0.run(x)
      g1.run(y)
      windL[i] = (g0.low * 3 + h0.run(n1.other) * 0.32) * a
      windR[i] = (g1.low * 3 + h1.run(n2.other) * 0.32) * a
    }
  }
  private roar(n: number, v: number) {
    const { fs, S, w } = this
    let ground = 0
    for (let k = 0; k < KINDS; k++) ground += w[k] * ROAR[k]
    // out there twice as fast is nine decibels louder. Here loud and quiet lie closer together, for the engine as for the tyres, and the more
    // so the faster it goes, or nobody would hear the engine on a fast road
    const a =
      ((this.on * ground * (0.324 * (v / 13.9) ** 1.1)) / Math.sqrt(1 + (v / 17) ** 2)) * Math.exp(0.07 * this.stir + 0.09 * this.drift)
    for (let q = 0; q < 2; q++) {
      S.roar[q].set(640 + 17 * v, 0.7, fs)
      S.deep[q].set(250 + 3 * v, 0.6, fs)
      S.tread[q].set((120 + v * 29) * (q ? 1.05 : 0.97), 4, fs)
      // rubber and pores swallow what is above two kilohertz
      S.soft[q].set(1050 + 19 * v, 0.6, fs)
    }
    this.hiss(n, a, 0, this.left, this.n1)
    this.hiss(n, a, 1, this.right, this.n2)
    this.rumble(n, a)
  }
  private hiss(n: number, a: number, q: 0 | 1, out: Float64Array, noise: Noise) {
    const roar = this.S.roar[q],
      tread = this.S.tread[q],
      soft = this.S.soft[q],
      rest = this.rest[q]
    for (let i = 0; i < n; i++) {
      const x = noise.next(),
        y = roar.run(x) * 1.5 + tread.run(x) * 0.5
      soft.run(y)
      out[i] = (soft.low * 1.15 + y * 0.15) * a
      rest[i] = noise.other
    }
  }
  /** What lies below, and what of it goes through the springs. */
  private rumble(n: number, a: number) {
    const { left, right, bodyL, bodyR, S } = this,
      [x0, x1] = this.rest,
      [deep0, deep1] = S.deep,
      [air0, air1] = S.air,
      [rumble0, rumble1] = S.rumble
    for (let i = 0; i < n; i++) {
      deep0.run(x0[i])
      deep1.run(x1[i])
      const low0 = deep0.low * 1.35 + deep1.low * 0.45,
        low1 = deep1.low * 1.35 + deep0.low * 0.45
      rumble0.run(low0)
      rumble1.run(low1)
      left[i] += deep0.low * 1.9 * a
      right[i] += deep1.low * 1.9 * a
      bodyL[i] = (rumble0.low * 1.5 + low0 * 0.7 + air0.run(low0) * 0.35) * a
      bodyR[i] = (rumble1.low * 1.5 + low1 * 0.7 + air1.run(low1) * 0.35) * a
    }
  }
  /** Setts, slabs, planks: every wheel meets every stone, the rear ones a wheelbase later. */
  private stones(n: number, v0: number, v: number) {
    const { left, right, bodyL, bodyR, fs, S, w, next, count } = this,
      [e0, e1] = this.rest,
      [fold0, fold1] = S.fold,
      best = w[SETT] > w[SLAB] ? (w[SETT] > w[PLANK] ? SETT : PLANK) : w[SLAB] > w[PLANK] ? SLAB : PLANK
    if (w[best] < 0.004) {
      this.laid = -1
      this.dist = 0
      return
    }
    if (best !== this.laid) {
      this.laid = best
      for (let q = 0; q < 4; q++) next[q] = this.dist + (q < 2 ? 0 : this.base)
      count.fill(0)
    }
    const pitch = PITCH[best],
      loose = best === SETT ? 0.3 : 0.03,
      a =
        BLOW[best] * w[best] * this.on * (0.25 + 0.75 * Math.min(1, v / 6)) * Math.min(1, v / 1.2) * 0.66 * Math.sqrt(v / (2.5 + 0.55 * v)),
      dt = 1 / fs,
      dv = ((v - v0) * dt) / n
    // the slower, the softer the tyre folds itself around a stone
    for (let q = 0; q < 2; q++) S.fold[q].set(Math.min(2400, 140 + v * (best === SETT ? 62 : 105)), 0.7, fs)
    let d = this.dist
    for (let i = 0; i < n; i++) {
      d += v0 * dt + dv * i
      let hit0 = 0,
        hit1 = 0
      for (let q = 0; q < 4; q++)
        if (d >= next[q]) {
          const c = count[q]++,
            row = q & 1,
            h = stone(c, row),
            k = best === SETT ? 0.35 + 0.65 * h * h + 0.25 * h : 0.75 + 0.3 * h
          next[q] += pitch * (1 + loose * stone(c, row + 5))
          if (row) hit1 += k
          else hit0 += k
        }
      fold0.run(hit0 * 14)
      fold1.run(hit1 * 14)
      e0[i] = fold0.low * a
      e1[i] = fold1.low * a
    }
    this.dist = d
    this.clatter(n, 0, e0, e1, left, bodyL)
    this.clatter(n, 1, e1, e0, right, bodyR)
  }
  /** What the blows of one side make of tyre and body. */
  private clatter(n: number, q: 0 | 1, mine: Float64Array, other: Float64Array, out: Float64Array, body: Float64Array) {
    const boom = this.S.boom[q],
      thud = this.S.thud[q],
      low = this.bang[q * 3],
      mid = this.bang[q * 3 + 1],
      high = this.bang[q * 3 + 2]
    for (let i = 0; i < n; i++) {
      const e = mine[i],
        s = e * 1.35 + other[i] * 0.45,
        y = low.run(e) * 1.5 + mid.run(e) * 1.15 + high.run(e) * 0.8
      // a tyre gives way under the hardest blows
      out[i] += y / Math.sqrt(1 + 5 * y * y)
      body[i] += boom.run(s) * 0.95 + thud.run(s) * 0.85
    }
  }
  /** Single stones under the wheels of one side, most of them small, and a few that spit against the wheel arch. */
  private gravel(n: number, v: number, q: 0 | 1, out: Float64Array, body: Float64Array, noise: Noise) {
    const { fs, w, chips } = this,
      a = w[GRAVEL] * this.on * 0.17 * Math.min(1, v / 1.5) * (v / (5 + v / 2)) ** 0.6,
      rate = Math.min(1300, 25 + 65 * v) / fs,
      spit = (0.35 * v) / fs,
      fade = 1 - 260 / fs,
      sand = chips[q * 5],
      grain = chips[q * 5 + 1],
      pebble = chips[q * 5 + 2],
      under = chips[q * 5 + 3],
      arch = chips[q * 5 + 4]
    let grit = this.grit[q]
    for (let i = 0; i < n; i++) {
      const r = 0.5 + 0.5 * noise.next(),
        o = noise.other
      let g0 = 0,
        g1 = 0,
        g2 = 0
      if (r < rate) {
        const u = Math.abs(o),
          z = Math.min(5, 0.35 / (0.06 + u)) * (o > 0 ? 1 : -1)
        if (u < 0.33) g0 = z * 2
        else if (u < 0.7) g1 = z * 3.8
        else g2 = z * 5.2
        grit += Math.abs(z) * 0.5
      }
      grit *= fade
      const low = under.run(noise.next() * grit),
        knock = arch.run(r > 1 - spit ? 24 * o : 0)
      out[i] += ((sand.run(g0) + grain.run(g1) + pebble.run(g2)) * 1.3 + low + knock * 0.6) * a
      body[i] += (low * 0.8 + knock * 1.9) * a
    }
    this.grit[q] = grit
  }
  /** Grass and soil: a dull swish, blades against the floor, bumps that come through the springs. */
  private grass(n: number, v: number) {
    const { left, right, bodyL, bodyR, fs, S, w, n1, n2 } = this,
      [grass0, grass1] = S.grass,
      [blade0, blade1] = S.blade,
      a = w[SOFT] * this.on * 0.06 * Math.min(1, v / 1.5) * (v / 8) ** 0.9 * Math.exp(0.22 * this.stir),
      rate = (12 + 34 * v) / fs,
      bumps = (0.9 * v) / fs,
      fade = 1 - 60 / fs,
      round = ease(1 / fs, 0.001)
    for (let i = 0; i < n; i++) {
      grass0.run(n1.next())
      grass1.run(n1.other)
      if (0.5 + 0.5 * n2.next() < rate) this.rustle += 0.6 + 0.4 * n2.other
      this.rustle *= fade
      this.lump += ((0.5 + 0.5 * n2.next() < bumps ? 60 * n2.other : 0) - this.lump) * round
      const swish = Math.min(1.1, this.rustle) * 0.42,
        lump = this.clod.run(this.lump) * 9
      left[i] += (grass0.low * 2.4 + blade0.run(n2.next()) * swish) * a
      right[i] += (grass1.low * 2.4 + blade1.run(n2.other) * swish) * a
      bodyL[i] += (grass0.low * 1.5 + lump) * a
      bodyR[i] += (grass1.low * 1.5 + lump) * a
    }
  }
  private water(n: number, v: number) {
    const { left, right, bodyL, bodyR, fs, S, w, n1, n2, hits } = this,
      [pool0, pool1] = S.pool,
      [spray0, spray1] = S.spray,
      a = w[WATER] * this.on * 0.12 * Math.min(1, v / 7) * (1 + 0.035 * v) * Math.exp(0.3 * this.stir),
      rate = 60 / fs,
      fade = 1 - 22 / fs
    // drops falling back in
    if (hits.luck() < ((34 * n) / fs) * w[WATER] * Math.min(1, v / 2))
      hits.tone(
        hits.luck() * 0.003,
        420 + 1300 * hits.luck() ** 2,
        0.012 + 0.035 * hits.luck(),
        0.05 * hits.luck(),
        hits.luck() * 1.4 - 0.7,
        0.35,
        0.003,
      )
    for (let i = 0; i < n; i++) {
      const x = n1.next(),
        y = n1.other
      if (0.5 + 0.5 * n2.next() < rate) this.splash += 0.5 + 0.5 * n2.other
      this.splash *= fade
      const f = (0.35 + 0.5 * this.splash) * a
      left[i] += (pool0.run(x) * 1.3 + spray0.run(x) * 0.9) * f
      right[i] += (pool1.run(y) * 1.3 + spray1.run(y) * 0.9) * f
      bodyL[i] += pool0.low * a * 1.6
      bodyR[i] += pool1.low * a * 1.6
    }
  }
  /** Rubber sticks, gives way and sticks again, some eight hundred times a second and never twice alike. Every wheel has its own note. */
  private slide(n: number, v: number) {
    const { left, right, bodyL, bodyR, fs, w, n1, n2, cry, ph, sway, rough, swell } = this,
      T = n / fs,
      quick = ease(1 / fs, 0.0034)
    let hard = 0
    for (let k = 0; k < KINDS; k++) hard += w[k] * HARD[k]
    for (let a = 0; a < 2; a++) {
      const want = (a ? this.rear : this.front) * Math.min(1, v / 2.5) * this.on,
        from = cry[a],
        to = (cry[a] += (want - from) * ease(T, want > from ? 0.045 : 0.075)),
        dg = (0.4 * (to - from)) / n
      if (from < 0.002 && to < 0.002) continue
      let g = 0.4 * from
      for (let i = 0; i < n; i++) {
        g += dg
        const o = this.scrub[a].run(n1.next()) * (0.7 - 0.45 * hard) * g
        left[i] += o
        right[i] += o * 0.9
        bodyL[i] += o * 0.35
        bodyR[i] += o * 0.35
      }
      // below a quarter it only scrubs. In every bend taken with the keyboard the front wheels push a little: that is a whisper, and only a
      // real slide sings out. When the rear ones give way it always is one
      const cry1 = Math.min(1, Math.max(0, a ? (to - 0.2) / 0.35 : (to - 0.3) / 0.65)),
        voice = (a ? cry1 : cry1 ** 2) * hard,
        note = 620 + 250 * to + 4 * v - (a ? 90 : 0)
      for (let q = a * 2; q < a * 2 + 2; q++) {
        const was = swell[q]
        if (voice < 0.004 && was < 0.004) continue
        const s1 = (sway[q] = wander(sway[q], T, 0.13, n2.next())),
          // a tyre lets go and catches again, so its note comes and goes
          now = (swell[q] += (Math.max(0, 0.8 + 0.4 * s1 + 0.25 * n1.next()) * voice - was) * ease(T, 0.03)),
          hz = note * (q & 1 ? 1.13 : 0.95) * (1 + 0.045 * s1),
          ds = (now - was) / n,
          A = this.ring[q],
          B = this.edge[q],
          near = q & 1 ? 0.6 : 1
        let p = ph[q],
          r = rough[q],
          l = was,
          h = 0.4 * from
        for (let i = 0; i < n; i++) {
          r += (n2.next() * 24 - r) * quick
          p += (hz * (1 + 0.04 * r)) / fs
          if (p >= 1) p -= 1
          l += ds
          h += dg
          const s = p < 0.86 ? p * 1.163 - 0.5 : (1 - p) * 7.14 - 0.5,
            shake = 1 + 0.3 * r,
            o = (s * 0.5 + A.run(s) * 0.5 + B.run(s) * 0.55) * (shake > 0 ? shake : 0) * l * h
          left[i] += o * near
          right[i] += o * (1.6 - near)
          bodyL[i] += o * 0.3
          bodyR[i] += o * 0.3
        }
        ph[q] = p
        rough[q] = r
      }
    }
  }
  /** Pads rub, and now and then one squeaks just before the wheels stand still. */
  private brakes(n: number, v: number) {
    const { left, right, fs, pad, n1, hits, brake } = this,
      T = n / fs
    this.rub += (brake * Math.min(1, v / 3) * this.on - this.rub) * ease(T, 0.06)
    if (this.rub > 0.002) {
      this.turn = (this.turn + (v * T) / 2) % 1
      const a = 0.007 * this.rub * (0.75 + 0.25 * Math.sin(this.turn * 6.283))
      for (let i = 0; i < n; i++) {
        const y = pad.run(n1.next()) * a
        left[i] += y
        right[i] += y
      }
    }
    if (brake > 0.2 && v < 1.9 && this.was >= 1.9 && hits.luck() < 0.35) this.squeakAt = 1550 + 900 * hits.luck()
    if (!this.squeakAt) return
    const go = v < 1.9 && v > 0.25 && brake > 0.1 ? 1 : 0,
      hz = this.squeakAt * (0.93 + 0.05 * v + 0.012 * this.stir)
    this.squeak += (go - this.squeak) * ease(T, go ? 0.05 : 0.02)
    let p = this.squeakPh
    for (let i = 0; i < n; i++) {
      p += (hz * (1 + 0.02 * n1.next())) / fs
      if (p > 1) p -= 1
      const y = Math.sin(p * 6.2832) * (0.6 + 0.5 * n1.other) * 0.012 * this.squeak
      left[i] += y
      right[i] += y * 0.8
    }
    this.squeakPh = p
    if (!go && this.squeak < 1e-3) this.squeakAt = this.squeak = 0
  }
}
