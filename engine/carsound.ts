// Everything one hears of a car, from outside or from the driver's seat, mixed into two channels. Runs on the audio thread; needs no browser.
import { DIAL, DIALS, type News } from './dials.ts'
import { ease, Filter, lowpass, Noise } from './dsp.ts'
import { Echo } from './echo.ts'
import { clunk, crash, doorOpens, doorShuts, Hits, Horn, lever, thump } from './hits.ts'
import { engineOf } from './motor.ts'
import { EngineSound } from './motorsound.ts'
import { RoadSound } from './roadsound.ts'
import type { CarKind } from '../kit/cars.ts'

/** How big it sounds from inside and when a door falls shut, and the notes of its horn. */
const BODY: Record<CarKind, { room: number; door: number; horn: number[]; base: number }> = {
  small: { room: 1.12, door: 0.84, horn: [437], base: 2.42 },
  hatch: { room: 1, door: 1, horn: [410, 506], base: 2.63 },
  estate: { room: 0.92, door: 1.04, horn: [402, 498], base: 2.72 },
  saloon: { room: 0.95, door: 1.1, horn: [396, 495], base: 2.8 },
  suv: { room: 0.9, door: 1.08, horn: [398, 502], base: 2.66 },
  van: { room: 0.74, door: 1.2, horn: [331, 415], base: 3 },
}
/** Air in a closed cabin swings at these frequencies: five for the left ear and five for the right one, with the share it hears. Neighbours
 *  swing against each other, or nothing would be left between them. The shares were searched for by a program, so that no speed of the
 *  engine falls into a hole: the way in stays within two decibels up to 200 Hz, then falls. What is low has to reach both ears alike, a
 *  head is too small for anything else, and on a single loudspeaker it would vanish. */
const ROOM: [hz: number, q: number, share: number][] = [
    [62, 1.8, 1.34],
    [100, 2.4, -1.69],
    [148, 2.6, 1.5],
    [218, 2.6, -0.7],
    [322, 2, -0.22],
    [64, 1.8, 1.35],
    [98, 2.4, -1.81],
    [152, 2.6, 1.36],
    [203, 2.6, -0.5],
    [292, 2, -0.57],
  ],
  /** Share of what lies below the first and above the last of them. */ UNDER = [0.55, 0.61],
  OVER = 0.27
/** Panes and pillars throw everything back so many seconds later, and what this adds at one ear it takes at the other. Without it the engine
 *  would sit in the middle of the head. Searched for as well: neither ear is louder in any octave. */
const PANES = [0.00203, 0.00454, 0.00753],
  PAST = 2048
/** How far everything is turned up at the end. */
export const MASTER = 1.23
const NEAR = 1 << 11,
  SOUND = 343,
  /** As loud as it may get: a little less than one decibel is left to the browser. */
  LOUDEST = 0.88
const array = (n: number) => new Float64Array(n),
  /** Rounds off the tips that stand out, as a tape would, so that the limiter has little left to do. Most sounds never get that far. */
  round = (x: number) => {
    const a = x < 0 ? -x : x
    if (!(a > 0.55)) return x
    const y = 0.55 + 0.5 * Math.tanh((a - 0.55) * 2)
    return x < 0 ? -y : y
  },
  /** Loudness over distance, 1 at seven metres. Close by it grows more slowly than in nature, or a camera squeezed against the car would
   *  shout. */
  reach = (at: number) => (at < 7 ? Math.sqrt(7 / Math.max(2, at)) : (7 / at) ** 0.85)

/** One end of the car in the open air: a little later if it is the far one, and once more off the road, not quite at the same time for
 *  both ears. */
class End {
  private fs: number
  /** Metres above the road. */ private high: number
  private line = new Float32Array(NEAR)
  private at = 0
  /** Samples on the way, and how many more by way of the road. */ private way = 0
  private hop = 20
  private gl = 0
  private gr = 0
  private low = 0
  private bl = 0
  private br = 0
  private rough: number
  constructor(fs: number, high: number) {
    this.fs = fs
    this.high = high
    this.rough = lowpass(2800, fs)
  }
  clear() {
    this.line.fill(0)
    this.low = this.bl = this.br = this.gl = this.gr = this.way = 0
    this.hop = 20
  }
  /** Adds `x` to both ears. `away`: metres, `later`: how many of them the other end does not need, `ear`: height of the listener, `cut`: up
   *  to how many Hz the car in between lets it pass. */
  run(
    x: Float64Array,
    l: Float64Array,
    r: Float64Array,
    n: number,
    away: number,
    later: number,
    pan: number,
    ear: number,
    gain: number,
    cut: number,
  ) {
    const { fs, line, at, way: w, hop: h, gl, gr, rough } = this,
      T = n / fs,
      slow = ease(T, 0.09),
      quick = ease(T, 0.05),
      M = NEAR - 1
    this.way += (Math.min(NEAR / 3, (later / SOUND) * fs) - w) * slow
    this.hop += (Math.min(NEAR / 3, ((2 * this.high * ear) / Math.max(2, away) / SOUND) * fs) - h) * slow
    this.gl += (gain * Math.sqrt(1 - pan) - gl) * quick
    this.gr += (gain * Math.sqrt(1 + pan) - gr) * quick
    const dw = (this.way - w) / n,
      dh = (this.hop - h) / n,
      dl = (this.gl - gl) / n,
      dr = (this.gr - gr) / n,
      c = lowpass(cut, fs)
    let { low, bl, br } = this
    for (let i = 0; i < n; i++) {
      low += (x[i] - low) * c
      const p = at + i
      line[p & M] = low
      const a = p - w - dw * i + NEAR,
        j = h + dh * i,
        b = a - 0.7 * j,
        e = a - 1.35 * j,
        ai = a | 0,
        bi = b | 0,
        ei = e | 0,
        a0 = line[ai & M],
        b0 = line[bi & M],
        e0 = line[ei & M],
        o = a0 + (line[(ai + 1) & M] - a0) * (a - ai)
      bl += (b0 + (line[(bi + 1) & M] - b0) * (b - bi) - bl) * rough
      br += (e0 + (line[(ei + 1) & M] - e0) * (e - ei) - br) * rough
      l[i] += (o + bl * 0.42) * (gl + dl * i)
      r[i] += (o + br * 0.42) * (gr + dr * i)
    }
    this.at = (at + n) & M
    this.low = low
    this.bl = bl
    this.br = br
  }
}

export class CarSound {
  /** Set these before `render`, by the numbers in DIAL. */ readonly dial = new Float64Array(DIALS.length)
  private fs: number
  private size: number
  private engine: EngineSound
  private road: RoadSound
  private hits: Hits
  private horn: Horn
  private echo: Echo
  private tail: End
  private nose: End
  private kind: CarKind = 'hatch'
  /** A car that waits until the engine of the last one has faded. */ private next: { kind: CarKind; plate: number } | null = null
  private noise = new Noise(31)
  private f = Array.from({ length: 16 }, () => new Filter())
  private room = ROOM.map(() => new Filter())
  /** Under the bonnet: starter, belts, gears, and the horn. All of the front together. What is in the air at either ear, and what of it
   *  reaches the houses. */
  private bay: Float64Array
  private toot: Float64Array
  private front: Float64Array
  private airL: Float64Array
  private airR: Float64Array
  private sent: Float64Array
  private jolt = [0, 0]
  private dull = [0, 0]
  private base = [0, 0]
  /** How much of the block gets through to the cabin. */ private wall = 0
  /** What was in the cabin just now, and how many samples ago the panes got it. */ private past = new Float32Array(PAST)
  private now = 0
  private ago: number[]
  /** What a window lets through, what lies below all hearing, and what goes round a head. */ private pane: number
  private deep: number
  private head: number
  private hand = 0
  private gear = 0
  private start = 0
  private pinion = 0
  private mesh = 0
  private teeth = 0
  private grit = 0
  private dump = 0
  private reverse = 0
  private scrape = 0
  private rasp = 0
  /** These glide from block to block: whether one sits in the car, how loud the road is, whether there is an engine. */
  private inside = 0
  private far = 0
  private alive = 0
  /** Everything waits here for one block, so that the limiter sees what is coming; what it leaves, and what the last block could take. */
  private held: Float32Array
  private at = 0
  private turned = 1
  private room4 = 1
  /** Seconds without a sound. */ private idle = 0
  constructor(fs: number, size = 128) {
    this.fs = fs
    this.size = size
    this.pane = lowpass(700, fs)
    this.deep = lowpass(16, fs)
    this.head = lowpass(300, fs)
    this.ago = PANES.map(s => Math.min(PAST - 1, Math.round(s * fs)))
    this.hits = new Hits(fs, size)
    this.engine = new EngineSound(engineOf('hatch', 0), fs, size)
    this.road = new RoadSound(fs, this.hits, BODY.hatch.base, size)
    this.horn = new Horn(fs, BODY.hatch.horn)
    this.echo = new Echo(fs, size)
    this.tail = new End(fs, 0.32)
    this.nose = new End(fs, 0.55)
    this.bay = array(size)
    this.toot = array(size)
    this.front = array(size)
    this.airL = array(size)
    this.airR = array(size)
    this.sent = array(size)
    this.held = new Float32Array(size * 2)
    this.dial.set([7, 0, 7, 0, 1, 2, 20, 20, 0], DIAL.noseAt)
    this.dial[DIAL.touch] = 1
    this.tune()
  }
  private tune() {
    const { fs, f, room } = this,
      r = BODY[this.kind].room
    ROOM.forEach(([hz, q], i) => room[i].set(hz * r, q, fs))
    f[0].set(230, 0.6, fs) // exhaust, intake, block and doors on their way into the cabin
    f[1].set(430, 0.6, fs)
    f[2].set(1050, 0.6, fs)
    f[3].set(380, 0.6, fs) // tyres and wind at either ear
    f[4].set(410, 0.6, fs)
    f[5].set(520, 0.6, fs)
    f[15].set(540, 0.6, fs)
    f[6].set(960, 1.1, fs) // starter
    f[7].set(2050, 1.3, fs)
    f[10].set(2700, 0.8, fs) // belts
    f[13].set(28, 0.6, fs)
    f[14].set(1400, 0.6, fs)
  }
  tell(e: News) {
    const { hits, dial } = this,
      B = BODY[this.next?.kind ?? this.kind],
      pan = this.inside > 0.5 ? -0.5 : 0.5 * (dial[DIAL.nosePan] + dial[DIAL.tailPan])
    if (e[0] === 'car') this.next = { kind: e[1], plate: e[2] }
    else if (e[0] === 'door') {
      if (e[1]) doorShuts(hits, e[2], B.door, pan)
      else doorOpens(hits, e[2], B.door, pan)
    } else if (e[0] === 'crash') crash(hits, e[1], e[2], e[3])
    else this.horn.on = e[1]
  }
  /** Silence, and everything as if nothing had sounded yet. */
  clear() {
    for (const a of [this.engine, this.road, this.hits, this.horn, this.echo, this.tail, this.nose, ...this.f, ...this.room]) a.clear()
    this.held.fill(0)
    this.scrape = this.rasp = this.start = this.dump = this.reverse = this.grit = this.alive = this.pinion = this.mesh = this.teeth = 0
    this.turned = this.room4 = this.far = 1
    this.inside = this.dial[DIAL.inside] > 0.5 ? 1 : 0
    this.dull.fill(0)
    this.base.fill(0)
    this.past.fill(0)
  }
  /** Fills both channels. `also`: other things that sound here, for the houses to throw back. */
  render(left: Float32Array, right: Float32Array, also?: Float32Array) {
    for (let i = 0; i < left.length; i += this.size) this.part(left, right, i, Math.min(this.size, left.length - i), also)
  }
  private part(left: Float32Array, right: Float32Array, from: number, n: number, also?: Float32Array) {
    const { dial, fs, engine: E, road, hits, horn, toot } = this,
      T = n / fs
    // whatever the game says, only numbers get in
    for (let i = 0; i < DIALS.length; i++) if (!Number.isFinite(dial[i])) dial[i] = 0
    this.once()
    const runs = dial[DIAL.rpm] > 0 || dial[DIAL.starter] > 0 || !E.still
    let steps = false
    if (also) for (let i = from; !steps && i < from + n; i += 8) steps = also[i] !== 0
    // with nothing around there is nothing to work out, once the last echo has gone
    this.idle = runs || steps || hits.busy || horn.busy || dial[DIAL.speed] > 0.01 ? 0 : this.idle + T
    for (let i = from; i < from + n; i++) left[i] = right[i] = 0
    if (this.idle > 4) return
    if (this.next && this.alive === 0) {
      // another car, in the memory of the last one
      const B = BODY[(this.kind = this.next.kind)]
      E.fit(engineOf(this.kind, this.next.plate))
      road.base = B.base
      horn.fit(B.horn)
      this.tune()
      this.next = null
    }
    const was = this.alive || 0,
      now = (this.alive = this.next || !runs ? Math.max(0, was - T / 0.03) : Math.min(1, was + T / 0.01))
    E.rpm = Math.max(0, Math.min(9000, dial[DIAL.rpm]))
    E.load = Math.max(-1, Math.min(1, dial[DIAL.load]))
    E.fuel = dial[DIAL.fuel] > 0.5
    if (was || now) {
      E.run(n)
      if (was < 1 || now < 1)
        for (let i = 0; i < n; i++) {
          const g = was + ((now - was) * i) / n
          E.tail[i] *= g
          E.mouth[i] *= g
          E.block[i] *= g
          E.shake[i] *= g
        }
    } else E.hush()
    road.speed = dial[DIAL.speed]
    road.ground = dial[DIAL.ground]
    road.front = dial[DIAL.front]
    road.rear = dial[DIAL.rear]
    road.brake = dial[DIAL.brake]
    road.touch = dial[DIAL.touch]
    road.run(n)
    this.whirr(n)
    toot.fill(0, 0, n)
    horn.run(toot, n)
    this.drag(n)
    hits.run(n)

    const inTo = dial[DIAL.inside],
      in0 = this.inside || 0
    this.inside = in0 + (inTo - in0) * ease(T, 0.07)
    if (Math.abs(inTo - this.inside) < 0.002) this.inside = inTo
    const in1 = this.inside
    if (in0 < 1 || in1 < 1) this.outdoors(left, right, from, n, Math.sqrt(1 - in0), Math.sqrt(1 - in1), steps ? also : undefined)
    if (in0 > 0 || in1 > 0) this.indoors(left, right, from, n, Math.sqrt(in0), Math.sqrt(in1))
    this.limit(left, right, from, n)
  }
  /** Turns down in time what would be too loud, and lets it come back slowly. Whatever is not a number, or far too large, never gets out. */
  private limit(left: Float32Array, right: Float32Array, from: number, n: number) {
    const { held, size, deep, head } = this
    let top = 0,
      wild = 0,
      base = this.base[0],
      low = this.base[1]
    for (let i = from; i < from + n; i++) {
      const mid = (left[i] + right[i]) * 0.5,
        side = (left[i] - right[i]) * 0.5
      // nobody hears what lies below 16 Hz, it only takes room. And round a head a low note is as loud at one ear as at the other, it only
      // comes earlier: just what is left when the difference between the ears loses its lows
      base += (mid - base) * deep
      low += (side - low) * head
      const x = (mid - base + side - low) * MASTER,
        y = (mid - base - side + low) * MASTER,
        l = (left[i] = round(x)),
        r = (right[i] = round(y))
      top = Math.max(top, l, -l, r, -r)
      // once this is not a number, it stays so
      wild = Math.max(wild, x, -x, y, -y)
    }
    this.base[0] = base
    this.base[1] = low
    if (!(wild < 50)) {
      this.clear()
      left.fill(0, from, from + n)
      right.fill(0, from, from + n)
      return
    }
    const take = top > LOUDEST ? LOUDEST / top : 1,
      g0 = this.turned || 1,
      g1 = Math.min(take, this.room4, g0 + (1 - g0) * ease(n / this.fs, 0.2)),
      dg = (g1 - g0) / n
    this.room4 = take
    this.turned = g1 > 0.9999 ? 1 : g1
    let { at } = this
    for (let i = 0; i < n; i++) {
      const l = held[at],
        r = held[at + size],
        g = g0 + dg * i
      held[at] = left[from + i]
      held[at + size] = right[from + i]
      left[from + i] = l * g
      right[from + i] = r * g
      if (++at === size) at = 0
    }
    this.at = at
  }
  /** Dials that start something when they change. */
  private once() {
    const { dial, jolt, hits } = this
    for (let a = 0; a < 2; a++) {
      const v = dial[DIAL.joltF + a]
      if (v !== jolt[a] && v) thump(hits, Math.min(1, Math.abs(v)), a === 1)
      jolt[a] = v
    }
    const h = dial[DIAL.hand]
    if (h !== this.hand) lever(hits, h > this.hand)
    this.hand = h
    const g = dial[DIAL.gear]
    if (g !== this.gear && this.gear && dial[DIAL.fuel]) clunk(hits, dial[DIAL.load], this.inside)
    this.gear = g
    const s = dial[DIAL.starter]
    if (s && !this.start) {
      hits.puff(0, 1300, 1, 0.006, 0.14)
      hits.tone(0, 392, 0.014, 0.06)
    }
  }
  /** Everything that whines: starter, belts, turbocharger, the straight teeth of the reverse gear. */
  private whirr(n: number) {
    const { dial, fs, engine: E, bay, f: F, noise } = this,
      T = n / fs,
      dt = 1 / fs,
      spin = E.spin,
      r = Math.min(7000, dial[DIAL.rpm])
    bay.fill(0, 0, n)
    const pull = dial[DIAL.starter]
    this.start += (pull - this.start) * ease(T, pull ? 0.02 : 0.05)
    if (this.start > 1e-3) {
      // the car itself hides most of it from whoever stands outside, and yet it is the first thing to be heard of a car
      const a = 0.13 * this.start * (1 + 1.8 * (1 - this.inside))
      let p = this.pinion
      for (let i = 0; i < n; i++) {
        const w = spin[i]
        p += (w / 6.2832) * 128 * dt
        if (p > 1) p -= 1
        const s = 2 * p - 1 + noise.next() * 0.35,
          // it labours whenever a cylinder is squeezed
          strain = 0.5 + 2.4 * Math.max(0, 1 - w / 27)
        bay[i] += (s * 0.1 + F[6].run(s) * 0.55 + F[7].run(s) * 0.3) * a * strain
      }
      this.pinion = p
    } else if (this.start) this.start = 0
    if (r > 200) {
      const a = 0.0042 * (r / 800) ** 0.75
      let m = this.mesh
      for (let i = 0; i < n; i++) {
        m += (spin[i] / 6.2832) * 17 * dt
        if (m > 1) m -= 1
        bay[i] += F[10].run(noise.next()) * a * (0.65 + 0.7 * Math.abs(m - 0.5))
      }
      this.mesh = m
    }
    const s = E.spool
    if (s > 0.02) {
      if (dial[DIAL.load] < 0.1 && s > 0.3 && this.dump < 0.05) this.dump = s
      const W = F[8].set(1500 + 2300 * s, 11, fs),
        a = 0.02 * s ** 1.6
      for (let i = 0; i < n; i++) bay[i] += W.run(noise.next()) * a
    }
    if (this.dump > 0.002) {
      const S = F[9].set(700 + 1900 * this.dump, 1.1, fs),
        a = 0.05 * this.dump
      for (let i = 0; i < n; i++) bay[i] += S.run(noise.next()) * a
      this.dump *= Math.exp(-T / 0.13)
      if (s < 0.05 && this.dump < 0.01) this.dump = 0
    }
    const back = dial[DIAL.gear] < 0 ? Math.min(1, dial[DIAL.speed] ** 2 / 2) * (0.45 + 0.55 * Math.max(0, dial[DIAL.load])) : 0
    this.reverse += (back - this.reverse) * ease(T, 0.08)
    if (this.reverse > 1e-3) {
      let p = this.teeth
      const a = 0.03 * this.reverse
      let grit = this.grit
      for (let i = 0; i < n; i++) {
        p += (spin[i] / 6.2832) * dt
        if (p > 1) p -= 1
        // no tooth is quite like the next
        grit += (noise.next() - grit) * 0.02
        const q = p * 6.2832 * 13
        bay[i] +=
          (Math.sin(q + 4 * grit) + 0.55 * Math.sin(2 * q + 1 + 7 * grit) + 0.3 * Math.sin(3 * q + 9 * grit)) *
          a *
          (1 + 0.35 * Math.sin(p * 6.2832) + 4 * grit)
      }
      this.grit = grit
      this.teeth = p
    }
  }
  /** Bodywork scraping along a wall: sticks and slips, and the panel rings with it, the faster the higher and the finer. */
  private drag(n: number) {
    const { dial, fs, f: F, noise, bay, scrape: a0 } = this,
      // even a light touch is heard: the whole panel is a sounding board. Inside, where the engine is quieter, less of it is enough
      want = (3.8 - 2.5 * this.inside) * Math.max(0, Math.min(1, dial[DIAL.scrape])) ** 0.5,
      a1 = (this.scrape += (want - a0) * ease(n / fs, want > a0 ? 0.03 : 0.07))
    if (a1 < 1e-3) {
      this.scrape = 0
      if (!a0) return
    }
    const pace = Math.sqrt(Math.max(2.5, Math.min(25, dial[DIAL.speed])) / 10),
      grain = 0.012 * pace * pace,
      da = (this.scrape - a0) / n
    F[11].set(1300 * pace, 2.2, fs)
    F[12].set(2900 * pace, 2.6, fs)
    for (let i = 0; i < n; i++) {
      const x = noise.next()
      this.rasp += ((noise.other * 9) / pace - this.rasp) * grain
      const y = x * (0.2 + 1.2 * Math.abs(this.rasp))
      bay[i] += (F[11].run(y) * 0.8 + F[11].low * 0.35 + F[12].run(y) * 0.5 + y * 0.08) * (a0 + da * i)
    }
  }
  private outdoors(left: Float32Array, right: Float32Array, from: number, n: number, k0: number, k1: number, also?: Float32Array) {
    const { dial, fs, engine: E, road, hits, toot, bay, front, airL, airR, sent, echo } = this,
      b = dial[DIAL.behind],
      h = dial[DIAL.height],
      ta = dial[DIAL.tailAt],
      na = dial[DIAL.noseAt],
      first = Math.min(ta, na),
      // the horn sits behind the grille, but whoever sounds it wants to hear it
      beep = 0.9 + 0.35 * b,
      f0 = this.far,
      df = ((this.far += (reach((na + ta) / 2) - f0) * ease(n / fs, 0.05)) - f0) / n
    for (let i = 0; i < n; i++) front[i] = E.block[i] + E.mouth[i] + bay[i] + toot[i] * beep
    airL.fill(0, 0, n)
    airR.fill(0, 0, n)
    // the car itself stands between the listener and what is at its other end
    this.tail.run(
      E.tail,
      airL,
      airR,
      n,
      ta,
      ta - first,
      dial[DIAL.tailPan] * 0.8,
      h,
      reach(ta) * (0.78 + 0.22 * b),
      1500 * 6 ** ((1 + b) / 2),
    )
    this.nose.run(front, airL, airR, n, na, na - first, dial[DIAL.nosePan] * 0.8, h, reach(na) * (0.8 - 0.2 * b), 2100 * 4 ** ((1 - b) / 2))
    for (let i = 0; i < n; i++) {
      const k = k0 + ((k1 - k0) * i) / n,
        a = f0 + df * i,
        l = airL[i] + (road.left[i] + hits.left[i]) * a,
        r = airR[i] + (road.right[i] + hits.right[i]) * a
      sent[i] = (l + r) * 0.5
      left[from + i] += (l + road.windL[i] * a) * k
      right[from + i] += (r + road.windR[i] * a) * k
    }
    if (also) for (let i = 0; i < n; i++) sent[i] += also[from + i]
    echo.left = dial[DIAL.wallL]
    echo.right = dial[DIAL.wallR]
    echo.shut = dial[DIAL.shut]
    echo.run(sent, left, right, from, n, k0, k1)
  }
  private indoors(left: Float32Array, right: Float32Array, from: number, n: number, k0: number, k1: number) {
    const { engine: E, road, hits, toot, bay, f: F, room, airL, airR, sent } = this,
      { wall } = E.spec,
      through = 1.3 * wall[0] * (Math.max(500, E.rpm) / 800) ** -wall[1],
      w0 = this.wall || through,
      dw = ((this.wall = through) - w0) / n
    for (let i = 0; i < n; i++) {
      F[13].run(E.shake[i])
      F[0].run(E.tail[i])
      F[1].run(E.mouth[i])
      F[2].run(E.block[i] * (w0 + dw * i) + bay[i] * 1.1 + toot[i] * 0.36)
      const hs = (hits.left[i] + hits.right[i]) * 0.5,
        // through the bulkhead, and through mounts and floor, one side a little more than the other
        x = F[0].low * 1.9 + F[1].low * 0.9 + F[2].low + hs * 1.1,
        shake = (E.shake[i] - F[13].low) * 0.0056,
        x0 = x + shake + road.bodyL[i] * 3.1,
        x1 = x + shake * 0.6 + road.bodyR[i] * 3.1
      let l = 0,
        r = 0,
        y0 = 0,
        y1 = 0
      for (let m = 0; m < 5; m++) {
        y0 = room[m].run(x0)
        y1 = room[m + 5].run(x1)
        l += y0 * ROOM[m][2]
        r += y1 * ROOM[m + 5][2]
      }
      airL[i] = (l + (x0 - y0 - room[4].low) * OVER - room[0].low * UNDER[0]) * 0.62
      airR[i] = (r + (x1 - y1 - room[9].low) * OVER - room[5].low * UNDER[1]) * 0.62
      sent[i] = F[2].low * 1.2 + F[1].low * 0.5
    }
    this.glass(left, right, from, n, k0, k1)
  }
  /** What comes straight through windows and doors, on top of what the cabin makes of the rest. */
  private glass(left: Float32Array, right: Float32Array, from: number, n: number, k0: number, k1: number) {
    const { road, hits, f: F, airL, airR, sent, pane, past, now, ago } = this,
      t0 = now + PAST - ago[0],
      t1 = now + PAST - ago[1],
      t2 = now + PAST - ago[2]
    let dull0 = this.dull[0],
      dull1 = this.dull[1]
    for (let i = 0; i < n; i++) {
      const k = 1.53 * (k0 + ((k1 - k0) * i) / n)
      dull0 += (F[3].run(road.left[i]) - dull0) * pane
      dull1 += (F[4].run(road.right[i]) - dull1) * pane
      F[5].run(road.windL[i])
      F[15].run(road.windR[i])
      F[14].run((hits.left[i] + hits.right[i]) * 0.5)
      const air = sent[i] + F[14].low * 0.5
      past[(now + i) & (PAST - 1)] = (airL[i] + airR[i]) * 0.5 + air
      const back = past[(t0 + i) & (PAST - 1)] * 0.22 + past[(t1 + i) & (PAST - 1)] * 0.37 + past[(t2 + i) & (PAST - 1)] * 0.2
      left[from + i] += (airL[i] + air + back + dull0 * 0.5 + road.left[i] * 0.012 + F[5].low * 1.1 + road.windL[i] * 0.1) * k
      right[from + i] += (airR[i] + air - back + dull1 * 0.5 + road.right[i] * 0.012 + F[15].low * 1.1 + road.windR[i] * 0.1) * k
    }
    this.now = (now + n) & (PAST - 1)
    this.dull[0] = dull0
    this.dull[1] = dull1
  }
}
