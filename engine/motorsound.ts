// What an engine sounds like, worked out from what happens inside it: gas pressure in every cylinder, valves, pipes, silencers, the shaken
// block. Nothing here needs a browser: the audio thread, the tests and Node all run the same code.
import { ease, lowpass, loudOf, wander } from './dsp.ts'
import type { Engine } from './motor.ts'

/** Tables have four entries per degree of crank angle over the four strokes. 0 is the moment the cylinder fires. */
const FINE = 4,
  CELLS = 720 * FINE,
  GAMMA = 1.33,
  /** Exhaust valve opens and shuts, intake valve opens and shuts. */ EVO = 132,
  EVC = 374,
  IVO = 348,
  IVC = 588,
  /** Metres per second that one bar of wave pressure means in hot exhaust gas and in fresh air. */ HOT = 412,
  FRESH = 246,
  /** Cross-sections in m² for a cylinder of a litre: its exhaust and its intake pipe; and of the pipe from the throttle to the filter. */
  OUTLET = 23e-4,
  INLET = 26e-4,
  DUCT = 26e-4,
  /** How far an exhaust valve opens, as a share of its pipe. */ LIFT = 0.66,
  /** What is left of a wave after one way between valve and manifold: hot gas in a hurry. */ HURRY = 0.84,
  /** An engine has nothing to say above twelve kilohertz, so it is worked out at about this rate, and smoothed in between. */ RATE = 24000,
  /** Room for the largest engine: cylinders, stretches of pipe, notes of the block, samples in all its pipes. */ MOST = 6,
  BENDS = 9,
  NOTES = 12,
  AIR = 1 << 13
/** Engine speeds, each half as much again as the last, and loads for which `level` in motor.ts says how loud an engine is by itself. Below
 *  the first of them no fuel burns any more, and it hardly matters how far below. */
export const SPEEDS = [800, 1200, 1800, 2700, 4050, 6075],
  LOADS = [-0.1, 0.06, 0.25, 1]
/** How loud an engine is meant to be against 800 turns under full load, dB. Out on the road it is thirty decibels from idle to the top;
 *  ears and microphones even that out, and a loudspeaker has to. */
export const plan = (rpm: number, load: number) => 2.5 * Math.log2(Math.max(500, rpm) / 800) - 0.5 - 6.3 * (1 - Math.max(0, load)) ** 1.3
const table = (f: (degrees: number) => number) => Float64Array.from({ length: CELLS + 1 }, (_, k) => f((k % CELLS) / FINE)),
  hump = (k: number, a: number, b: number) => (k > a && k < b ? Math.sin((Math.PI * (k - a)) / (b - a)) : 0),
  /** Share of the fuel that burns per degree, from `a` on for `len` degrees. */
  burn = (k: number, a: number, len: number) => {
    const t = ((k - a + 720) % 720) / len
    return t < 1 ? ((15 * t * t) / len) * Math.exp(-5 * t ** 3) : 0
  },
  array = (n: number) => new Float64Array(n),
  clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const EXHAUST = table(k => hump(k, EVO, EVC)),
  INTAKE = table(k => hump(k, IVO, IVC) ** 1.2),
  SPARK = table(k => burn(k, 700, 62)),
  SPRAY = table(k => burn(k, 0, 74)),
  COS = table(k => Math.cos((k * Math.PI) / 180))
/** Moments at which something else happens in a cylinder, see `event`. */
const AT = new Uint8Array(720)
AT[EVO] = 2
AT[EVC] = 3
AT[IVC] = 4
AT[694] = 5
AT[709] = 6

/** Pipes in which a wave runs each way. `f` and `b` are the places of both in one shared piece of memory. */
type Pipes = { f: Int32Array; b: Int32Array; len: Int32Array; at: Int32Array }
const pipes = (n: number): Pipes => ({ f: new Int32Array(n), b: new Int32Array(n), len: new Int32Array(n), at: new Int32Array(n) })

/** Low-passes that stay as they are for as long as the sound card does. */
const slopes = (fs: number) => ({
  kj: lowpass(1500, fs),
  open: lowpass(3600, fs),
  mouthy: lowpass(2600, fs),
  felt: lowpass(1900, fs),
  paper: lowpass(700, fs),
  soft: lowpass(900, fs),
  stiff: lowpass(1100, fs),
  bent: lowpass(3300, fs),
  ke: lowpass(1700, fs),
  kc: lowpass(800, fs),
  kw: lowpass(150, fs),
  kr: lowpass(1300, fs),
  deeper: lowpass(210, fs),
})

export class EngineSound {
  /** Filled by `run`, as loud as seven metres away: open end of the exhaust, intake, block. And the shaking of the engine mounts. */
  readonly tail: Float64Array
  readonly mouth: Float64Array
  readonly block: Float64Array
  readonly shake: Float64Array
  /** Speed of the crank in radians per second, with every firing in it. */ readonly spin: Float64Array
  /** What it should do: turns per minute, −1 (overrun) … 1 (full load), whether there is fuel. */
  rpm = 0
  load = 0
  fuel = false
  /** Turns of the crank so far. */ turns = 0
  spec!: Engine
  /** Steps of the engine per second, samples to one of them, and how a sample in between is mixed from the four steps around it. */
  private fs: number
  private D: number
  private mix: Float64Array
  /** The four signals step by step, each with three steps of the past. */ private raw: Float64Array[]
  private V = array(CELLS + 1)
  private fire = array(MOST)
  private W = new Float32Array(AIR)
  private header = pipes(MOST)
  private runner = pipes(MOST)
  private way = pipes(BENDS)
  private duct = pipes(2)
  private keep = array(BENDS)
  private dull = array(BENDS)
  private refl = array(BENDS)
  /** What the losses of the pipes remember. */ private lf = array(BENDS)
  private lb = array(BENDS)
  private lh = array(MOST)
  private lv = array(MOST)
  /** Per cylinder: pressure in bar, volume, degree it has come to, heat still to come, diesel fuel about to go off, and at which degree. */
  private gas = array(MOST)
  private vol = array(MOST)
  private cell = new Int32Array(MOST)
  private heat = array(MOST)
  private primed = array(MOST)
  private late = new Int32Array(MOST)
  private knock = array(MOST)
  private trapped = array(MOST)
  private luck = array(MOST)
  /** By how many table cells this firing burns early or late. */ private early = new Int32Array(MOST)
  /** What tells the cylinders apart for good: how well each fills, how much of it gets through the manifold, how it shakes either end. */
  private dev = array(MOST)
  private own = array(MOST)
  private va = array(MOST)
  private vb = array(MOST)
  private modes = array(NOTES * 5)
  /** Everything else the loop in `run` remembers from one step to the next. */ private z = array(40)
  /** Speed as the crank has followed it, r.p.m. */ private r1 = 0
  private boost = 0
  /** The load with which each cylinder last fired, and that of the gas which is on its way out now: a stroke or two after the pedal. */
  private lit = array(MOST)
  private gone = 0
  private felt = 0
  private full = 0
  private hot = 0
  private hunt = 0
  private hunt1 = 0
  private sway = 0
  private roam = 0
  /** Valves that have landed, loose things that rattle, fuel that lit in the pipe: since the last step. */ private tap = 0
  private loose = 0
  private pop = 0
  private seed = 1
  private slopes: ReturnType<typeof slopes>
  constructor(spec: Engine, fs: number, size = 128) {
    const D = (this.D = 2 ** Math.max(0, Math.round(Math.log2(fs / RATE))))
    this.fs = fs / D
    this.slopes = slopes(this.fs)
    this.tail = array(size)
    this.mouth = array(size)
    this.block = array(size)
    this.shake = array(size)
    this.spin = array(size)
    this.raw = Array.from({ length: 4 }, () => array(size / D + 3))
    this.mix = Float64Array.from({ length: 4 * D }, (_, i) => {
      const t = (i >> 2) / D
      return [((2 - t) * t - 1) * t, (3 * t - 5) * t * t + 2, ((4 - 3 * t) * t + 1) * t, (t - 1) * t * t][i & 3] / 2
    })
    this.fit(spec)
  }
  /** How far the turbocharger has spun up, 0 … 1. */
  get spool() {
    return this.spec.boost ? this.boost / this.spec.boost : 0
  }
  /** Stands still, with nothing left to hear. */
  get still() {
    return this.rpm < 1 && this.r1 < 4
  }
  /** Becomes another engine that has not been started yet, in the memory of the old one. */
  fit(spec: Engine) {
    const { fs } = this,
      C = spec.fire.length,
      K = spec.pipe.length,
      v0 = 1 / (spec.ratio - 1)
    this.spec = spec
    this.seed = (spec.seed * 7919 + 13) | 1
    // volume over the swept volume of one cylinder; the rod makes the piston hurry through the top
    for (let k = 0; k <= CELLS; k++) this.V[k] = v0 + (1 - COS[k]) / 2 + 0.075 * (1 - COS[k] ** 2)
    let used = 0
    const lay = (p: Pipes, i: number, metres: number, c: number) => {
      const l = Math.max(2, Math.round((metres / c) * fs))
      p.f[i] = used
      p.b[i] = used + l
      p.len[i] = l
      used += 2 * l
    }
    // what one cylinder has more another has less: an engine that is strong or weak all over would only be loud or quiet
    const lots = () => {
        const a = spec.fire.map(() => this.dice()),
          mean = a.reduce((x, y) => x + y) / C
        return a.map(v => v - mean)
      },
      dev = lots(),
      own = lots(),
      late = lots()
    for (let c = 0; c < C; c++) {
      lay(this.header, c, spec.header[c], 610)
      lay(this.runner, c, 0.36 + 0.02 * Math.cos(c * 2.1), 345)
      this.dev[c] = 1 + spec.uneven * dev[c]
      this.own[c] = 1 + spec.uneven * 1.5 * own[c]
      this.fire[c] = ((spec.fire[c] + spec.uneven * 12 * late[c] + 720) % 720) * FINE
      // which end of the block it shakes, and how much
      this.va[c] = 1 + 0.3 * Math.cos((c * Math.PI) / (C - 1)) + 0.25 * this.dice()
      this.vb[c] = 0.75 * Math.cos((c * Math.PI * 1.7) / C + 0.4) + 0.4 * this.dice()
    }
    for (let k = 0; k < K; k++) {
      const [metres, area, keep, dull] = spec.pipe[k],
        next = spec.pipe[k + 1]?.[1]
      lay(this.way, k, metres, 480)
      this.keep[k] = keep
      this.dull[k] = lowpass(dull, fs)
      this.refl[k] = next ? (area - next) / (area + next) : 0
    }
    lay(this.duct, 0, 0.3, 345)
    lay(this.duct, 1, 0.38, 345)
    this.modes.fill(0)
    spec.modes.forEach(([f, t, g], m) => {
      const r = Math.exp(-1 / (t * fs))
      this.modes.set([2 * r * Math.cos((2 * Math.PI * f) / fs), -r * r, ((1 - r * r) / 2) * g], m * 5)
    })
    this.clear()
  }
  /** Nothing to be heard in the next block. */
  hush() {
    this.tail.fill(0)
    this.mouth.fill(0)
    this.block.fill(0)
    this.shake.fill(0)
    this.spin.fill(0)
  }
  /** As if it had stood for hours. */
  clear() {
    const { modes } = this
    for (const a of [
      this.W,
      this.lf,
      this.lb,
      this.lh,
      this.lv,
      this.heat,
      this.primed,
      this.knock,
      this.luck,
      this.lit,
      this.z,
      ...this.raw,
    ])
      a.fill(0)
    for (const p of [this.header, this.runner, this.way, this.duct]) p.at.fill(0)
    for (let m = 0; m < modes.length; m += 5) modes[m + 3] = modes[m + 4] = 0
    this.gas.fill(1)
    this.trapped.fill(0.3)
    this.late.fill(3)
    this.early.fill(0)
    for (let c = 0; c < MOST; c++) {
      const k = Math.floor(CELLS - this.fire[c]) % CELLS
      this.vol[c] = this.V[k]
      this.cell[c] = k >> 2
    }
    this.rpm =
      this.load =
      this.gone =
      this.felt =
      this.full =
      this.r1 =
      this.boost =
      this.hot =
      this.hunt =
      this.hunt1 =
      this.sway =
      this.roam =
        0
    this.tap = this.loose = this.pop = 0
  }
  /** How loud it would be if nobody turned it up or down, dB. */
  private itself(rpm: number, load: number) {
    const { level } = this.spec,
      x = clamp(Math.log(rpm / SPEEDS[0]) / Math.log(1.5), 0, SPEEDS.length - 1.001),
      i = x | 0,
      n = load < LOADS[1] ? 0 : load < LOADS[2] ? 1 : 2,
      t = clamp((load - LOADS[n]) / (LOADS[n + 1] - LOADS[n]), 0, 1),
      a = level[n],
      b = level[n + 1],
      low = a[i] + (a[i + 1] - a[i]) * (x - i)
    return low + (b[i] + (b[i + 1] - b[i]) * (x - i) - low) * t
  }
  /** Even random number, −1 … 1. */
  private dice() {
    let s = this.seed
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    this.seed = s
    return s * 4.656612875e-10
  }
  /** Metal lands on metal: one click, and the rattle of what sits around it. */
  private clack(a: number) {
    this.tap += a * 0.4
    this.loose += a * 0.4
  }
  private event(c: number, what: number) {
    const S = this.spec
    if (what === 1) {
      // the first of the diesel goes off all at once, the piston slaps against its wall and everything loose rattles
      this.knock[c] += this.primed[c]
      this.loose += this.primed[c] * (0.8 + 0.4 * this.dice()) * Math.min(1, (S.rattle / this.r1) ** 2)
      this.primed[c] = 0
    } else if (what === 2) {
      this.gone = this.lit[c]
      // fuel that did not burn lights up in the hot pipe after lifting off
      if (this.load < -0.1 && this.fuel && Math.abs(this.dice()) < this.hot * 0.4)
        this.pop += S.burble * (0.3 + 0.7 * Math.abs(this.dice()))
    } else if (what === 3) this.clack(S.tick * (0.4 + 0.35 * this.dice()) * (0.4 + this.r1 / 2600))
    else if (what === 4) {
      this.trapped[c] = this.gas[c] * this.vol[c]
      this.clack(S.tick * (0.55 + 0.45 * this.dev[c] + 0.35 * this.dice()) * (0.5 + this.r1 / 3000))
    } else if (what === 5) {
      // no two firings are alike, least of all at idle, and a weak one leaves something over for the next
      // a diesel gets its fuel as the pedal asks; into a petrol engine it comes with the air, until it is cut off
      this.lit[c] = S.diesel || this.load < 0 ? this.load : this.full
      const load = Math.max(0, this.load),
        sigma = S.rough * (0.4 + clamp(1.6 - this.r1 / 1500, 0, 1)),
        l = (this.luck[c] = -0.35 * this.luck[c] + sigma * (this.dice() + this.dice())),
        fuel = this.fuel ? (S.diesel ? 0.1 + 0.9 * load : 1) * clamp(1 + this.load * 12, 0, 1) : 0,
        q = fuel * this.trapped[c] * this.dev[c] * Math.max(0, 1 + l)
      if (S.diesel) {
        const first = (0.55 / (1 + 2.2 * load)) * S.diesel
        this.heat[c] = q * 4.1 * (1 - first * 0.6)
        this.primed[c] = q * 4.1 * first
        this.late[c] = 4 + Math.round((3 - load) * this.dice())
      } else {
        this.heat[c] = q * 5.2
        this.early[c] = Math.round(60 * sigma * this.dice()) * FINE
      }
    } else if (this.fuel && this.load > -0.1) this.clack(S.inject * (1 + 0.3 * this.dice()))
  }
  /** Fills the signals with the next `n` samples. */
  run(n: number) {
    const {
        spec: S,
        D,
        fs,
        V,
        W,
        header: ex,
        runner: inl,
        way,
        duct,
        keep,
        dull,
        refl,
        lf,
        lb,
        lh,
        lv,
        gas,
        vol,
        cell,
        heat,
        knock,
        late,
        early,
      } = this,
      { own, va, vb, modes, fire, spin, z } = this,
      { kj, open, mouthy, felt, paper, soft, stiff, bent, ke, kc, kw, kr, deeper } = this.slopes,
      rawT = this.raw[0],
      rawM = this.raw[1],
      rawB = this.raw[2],
      rawS = this.raw[3],
      C = S.fire.length,
      K = S.pipe.length,
      M = Math.ceil(S.modes.length / 2) * 10,
      steps = n / D,
      dt = 1 / fs,
      one = S.litre / C / 1000,
      // exhaust pipe of a cylinder in cm², intake in m²
      port = one * 1e7 * OUTLET,
      inlet = one * 1e3 * INLET,
      half = S.twin ? C / 2 : C,
      pipe = S.pipe[0][1] * (half / C),
      // pressure a wave of one bar takes out of or puts into a cylinder, per step
      FO = (GAMMA * 1.3 * HOT * port * 1e-4 * dt) / one,
      FI = (GAMMA * HOT * port * 1e-4 * dt) / one,
      FA = (1.36 * FRESH * inlet * dt) / one,
      FP = (1.4 * FRESH * inlet * dt) / 1.2e-3,
      FB = (1.4 * FRESH * DUCT * dt) / 3e-3,
      meet = 2 / (half * port + pipe),
      deg = (180 / Math.PI) * dt,
      heavy = (1e5 * one) / S.flywheel,
      ks = 1 - Math.exp(-dt / 0.016),
      kg = 1 - Math.exp(-dt / 0.035),
      leak = 2 * Math.PI * 2.2 * dt,
      slow = 2 * Math.PI * 1.5 * dt,
      BURN = S.diesel ? SPRAY : SPARK,
      kn = dt / 0.00022,
      L1 = way.len[1],
      f1 = way.f[1],
      steep = S.steep * 0.87 * L1,
      room = Math.round(L1 * 0.3),
      // gas that whirls: noise that rides on every pulse, coarser in the silencers, and very slow where it only decides how long a wave takes
      hiss = S.hiss * loudOf(ke),
      breath = S.breath * loudOf(kc),
      stray = S.stray * fs * loudOf(kw),
      jets = S.jet * loudOf(kr),
      throws = lowpass(7600 / Math.sqrt(S.pipe[K - 1][1]), fs),
      round = lowpass(S.rasp[0], fs),
      diesel = S.diesel > 0,
      often = S.rock[0],
      much = S.rock[1],
      die = 1 - dt / 0.0045,
      short = Math.exp(-dt / 0.00006),
      go = 1 - Math.exp(-dt / 0.0006),
      ring1 = fs / RATE,
      T = steps * dt,
      { r1: r0 } = this,
      load = this.load,
      on = load > 0 ? load : 0,
      idle = clamp(1.6 - r0 / 1500, 0, 1),
      runs = this.fuel && r0 > 500
    // the throttle opens just far enough for the pressure this load needs
    const up = 1 + this.boost,
      want = S.diesel
        ? up * 0.98
        : this.fuel
          ? Math.max(0.24, S.idleAir + (0.99 * up - S.idleAir) * on ** 0.75 + 0.1 * Math.min(0, load))
          : 0.85,
      need = (S.litre * 1e-3 * (z[1] / (4 * Math.PI)) * want * 0.92) / (DUCT * FRESH),
      fall = Math.min(0.47 * up, Math.max(1e-3, up - want)),
      gateTo = need < fall * 0.9 ? Math.max(2e-6, Math.min(1.8, (need * need) / (fall - need))) : 1.8
    this.boost += (S.boost * on * Math.min(1, Math.max(0, r0 - 900) / 1300) - this.boost) * ease(T, on > 0.3 ? 0.35 : 0.12)
    this.full += (load - this.full) * ease(T, 0.05)
    this.felt += (this.gone - this.felt) * ease(T, 0.014)
    this.hot += ((load > 0.5 && r0 > 2600 ? 1 : 0) - this.hot) * ease(T, load > 0.5 ? 0.6 : 0.8)
    // idling engines hunt a little, and on the road none keeps its speed to the turn
    this.hunt1 += (this.dice() * 5 * idle - this.hunt1) * ease(T, 0.2)
    this.hunt += (this.hunt1 * 24 - this.hunt) * ease(T, 0.33)
    this.sway = wander(this.sway, T, 0.3, this.dice())
    this.roam = wander(this.roam, T, 2.2, this.dice())
    const target = (this.rpm + (this.fuel ? this.hunt : 0)) * (1 + (this.fuel ? 0.0028 * this.sway + 0.0038 * this.roam : 0)),
      quiet = Math.max(500, r0),
      // the weaker the pulses, the more it shows that no two cylinders are alike
      hard = this.felt > 0 ? this.felt : 0,
      faulty = 2 - hard,
      // an engine that stands still does not breathe
      held = runs
        ? 10 ** ((S.loud + plan(r0, this.felt) - this.itself(r0, this.felt)) / 20)
        : 10 ** ((S.loud - 6 - S.level[2][0]) / 20) * Math.min(1, r0 / 40),
      // what is made up for in a rolling engine is its exhaust: the rest of it gets quieter in earnest
      rest = held * (this.felt < 0 ? 1 + 0.75 * this.felt : 1),
      gm1 = rest * S.mouth[0] * (quiet / 800) ** -S.mouth[1],
      gk1 = rest * S.block[0] * (quiet / 800) ** -S.block[1],
      // the softer a sound, the less bass an ear takes from it, and small loudspeakers have none: then what lies above has to carry it
      // under load the pulses get a hard edge, the more so the slower they follow each other
      edge1 = S.rasp[1] * hard * (1 + clamp((2800 - quiet) / 1600, 0, 1)),
      air1 = 1.9 * Math.max(0, 1 - (quiet - 700) / 2600) * (1 - 0.6 * hard) + 1.3 * (1 - hard) ** 2 * clamp((quiet - 900) / 2000, 0, 1)
    let r1 = r0,
      { turns, seed } = this,
      th = z[0],
      om = z[1],
      swing = z[2],
      push = z[3],
      lead = z[4],
      plenum = z[5] || 1,
      gate = z[6],
      box = z[7],
      lm = z[8],
      ls = z[9],
      la = z[10],
      lc = z[11],
      u0 = z[12],
      i0 = z[13],
      jet = z[14],
      rush = z[15],
      sigh = z[16],
      tick = z[17],
      rattle = z[18],
      ga = z[19],
      gb = z[20],
      // what hit either end of the block one and two steps ago
      ha1 = z[21],
      ha2 = z[22],
      hb1 = z[23],
      hb2 = z[24],
      bang = z[25],
      bang2 = z[26],
      gt = z[27],
      gm = z[28],
      gk = z[29],
      air = z[30],
      deep = z[31],
      eddy = z[32],
      curl = z[33],
      waft = z[34],
      far1 = z[35],
      edge = z[36],
      body = z[37]
    const dgt = (held - gt) / steps,
      dgm = (gm1 - gm) / steps,
      dgk = (gk1 - gk) / steps,
      dair = (air1 - air) / steps,
      dedge = (edge1 - edge) / steps
    for (let j = 0; j < steps; j++) {
      r1 += (target - r1) * ks
      om += (r1 * 0.10471976 - om) * ks
      gate += (gateTo - gate) * kg
      let w = om + swing
      // no faster than the tables below can follow, or the loop over them would never end
      if (!(w > 0)) w = 0
      else if (w > 1000) w = 1000
      const adv = w * deg
      th += adv * FINE
      if (th >= CELLS) th -= CELLS
      turns += adv / 360
      seed ^= seed << 13
      seed ^= seed >>> 17
      seed ^= seed << 5
      const n1 = (seed >> 16) * 3.0517578125e-5,
        n2 = ((seed << 16) >> 16) * 3.0517578125e-5
      eddy += (n1 - eddy) * ke
      curl += (n2 - curl) * kc
      waft += (n1 - waft) * kw
      const whirl = eddy * hiss
      let work = 0,
        draw = 0,
        sum = 0,
        sum2 = 0,
        odd = 0,
        ea = 0,
        eb = 0
      for (let c = 0; c < C; c++) {
        let ph = th - fire[c]
        if (ph < 0) ph += CELLS
        const k = ph | 0,
          f = ph - k,
          degree = k >> 2
        while (cell[c] !== degree) {
          const at = (cell[c] = cell[c] === 719 ? 0 : cell[c] + 1)
          if (AT[at] || (diesel && at === late[c])) this.event(c, AT[at] || 1)
        }
        const v = V[k] + (V[k + 1] - V[k]) * f,
          dv = v - vol[c],
          p0 = gas[c]
        vol[c] = v
        work += (p0 - 1) * dv
        const per = 1 / v
        let p = p0 - (GAMMA * p0 * dv) / (v - 0.5 * dv)
        if (heat[c] > 0) {
          let q = k + early[c]
          if (q >= CELLS) q -= CELLS
          else if (q < 0) q += CELLS
          p += heat[c] * BURN[q] * adv * per
        }
        if (knock[c] > 1e-6) {
          const q = knock[c] * kn
          knock[c] -= q
          p += q * per
        }
        // exhaust: gas shoots out while the pressure inside is higher, and back in when it is lower
        const eq = ex.at[c],
          back = (lv[c] += (W[ex.b[c] + eq] * HURRY - lv[c]) * bent),
          e0 = EXHAUST[k],
          e1 = EXHAUST[k + 1]
        let out = back * 0.97
        if (e0 > 0 || e1 > 0) {
          const ae = (e0 + (e1 - e0) * f) * LIFT + 1e-9
          // the flow settles where the drop across the valve fits both the wave and the pressure that is left
          const d = p - 1 - 2 * back
          if (d > 0) {
            const be = 1.96 * ae * ae * p,
              m = be * (1 + FO * per),
              x = 0.5 * (Math.sqrt(m * m + 4 * be * d) - m)
            p -= FO * per * x
            out = back + x + x * (x + 0.06) * whirl
          } else {
            const be = 2.7 * ae * ae,
              m = be * (1 + FI * per),
              x = 0.5 * (Math.sqrt(m * m - 4 * be * d) - m)
            p += FI * per * x
            out = back - x - x * (x + 0.06) * whirl
          }
        }
        const gone = (lh[c] += (W[ex.f[c] + eq] * HURRY - lh[c]) * bent)
        if (c < half) sum += gone
        else sum2 += gone
        odd += gone * (own[c] - 1) * port * meet * (half / C)
        W[ex.f[c] + eq] = out
        // intake: the same with fresh air, from a pressure that the throttle holds down
        const iq = inl.at[c],
          here = W[inl.b[c] + iq],
          far = W[inl.f[c] + iq],
          i0 = INTAKE[k],
          i1 = INTAKE[k + 1]
        let send = here - (here - plenum * 0.5) * 0.03
        if (i0 > 0 || i1 > 0) {
          const ai = (i0 + (i1 - i0) * f) * 0.62 + 1e-9
          const d = 2 * here - p
          if (d > 0) {
            const be = 5.44 * ai * ai * (here > 0.02 ? here : 0.02),
              m = be * (1 + FA * per),
              x = 0.5 * (Math.sqrt(m * m + 4 * be * d) - m)
            p += FA * per * x
            send = here - x
          } else {
            const be = 2.72 * ai * ai * p,
              m = be * (1 + FA * per),
              x = 0.5 * (Math.sqrt(m * m - 4 * be * d) - m)
            p -= FA * per * x
            send = here + x
          }
        }
        W[inl.f[c] + iq] = send
        W[inl.b[c] + iq] = plenum * 0.97 - far * 0.94
        draw += plenum - 2 * far
        inl.at[c] = iq + 1 === inl.len[c] ? 0 : iq + 1
        if (p < 0.02) p = 0.02
        gas[c] = p
        const jump = p - p0
        ea += jump * va[c]
        eb += jump * vb[c]
      }
      tick += this.tap
      rattle += this.loose
      bang += this.pop
      this.tap = this.loose = this.pop = 0
      // where the pipes of the cylinders meet: all in one place, or half of them in front and half behind, each with a pipe of its own
      const b0 = (lb[0] += (W[way.b[0] + way.at[0]] * keep[0] - lb[0]) * dull[0]),
        pa = meet * (port * sum + pipe * b0),
        pb = meet * (port * sum2 + pipe * b0)
      for (let c = 0; c < C; c++) {
        const eq = ex.at[c]
        W[ex.b[c] + eq] = (c < half ? pa : pb) - lh[c]
        ex.at[c] = eq + 1 === ex.len[c] ? 0 : eq + 1
      }
      bang2 += (bang - bang2) * go
      bang -= bang * go
      let into = (half < C ? (pa + pb) / 2 : pa) - b0 + bang2 + odd * faulty,
        rear = 0
      for (let k = 0; k < K; k++) {
        const q = way.at[k]
        let now = W[way.f[k] + q]
        if (k === 1) {
          // high pressure runs faster than low, so the front of a strong pulse gets steeper along the pipe; and no wave takes as long as the last
          const slew = room + now * steep + waft * stray - lead
          lead += slew > 0.6 ? 0.6 : slew < -0.6 ? -0.6 : slew
          if (lead < 0) lead = 0
          else if (lead > 2 * room) lead = 2 * room
          let r = q + lead
          if (r >= L1) r -= L1
          const i = r | 0,
            a = W[f1 + i]
          now = a + (W[f1 + (i + 1 === L1 ? 0 : i + 1)] - a) * (r - i)
        }
        const f = (lf[k] += (now * keep[k] - lf[k]) * dull[k])
        W[way.f[k] + q] = into
        let ret = 0
        if (k + 1 < K) {
          const b = (lb[k + 1] += (W[way.b[k + 1] + way.at[k + 1]] * keep[k + 1] - lb[k + 1]) * dull[k + 1]),
            d = (f - b) * refl[k]
          ret = b + d
          into = f + d
          // where a pipe opens into a silencer the stream tears
          if (refl[k] < 0) into += into * ((into < 0 ? -into : into) + 0.03) * curl * breath
        } else {
          lm += (f - lm) * mouthy
          // the faster the gas leaves, the less of a wave turns back
          ret = -(0.88 - (jet > 0.2 ? 0.3 : jet * 1.5)) * lm
          const u = f - ret
          // and tears into the still air behind the pipe
          jet += ((u < 0 ? -u : u) - jet) * kj
          rush += (n2 - rush) * kr
          // an opening this small throws only what is longer than itself in all directions
          rear = far1 += ((u - u0) * fs * 3.5e-3 + rush * jet * jet * jets - far1) * throws
          u0 = u
        }
        W[way.b[k] + q] = ret
        way.at[k] = q + 1 === way.len[k] ? 0 : q + 1
      }
      // throttle, plenum, filter box, and the snorkel that breathes behind the grille
      const q0 = duct.at[0],
        q1 = duct.at[1],
        ind = W[duct.b[0] + q0],
        arr = (la += (W[duct.f[0] + q0] * 0.62 - la) * felt)
      let d = up + 2 * ind - plenum + draw * 0.12
      if (d > 0.47 * up) d = 0.47 * up
      const x = d > 0 ? 0.5 * (Math.sqrt(gate * gate + 4 * gate * d) - gate) : -0.5 * (Math.sqrt(gate * gate - 4 * gate * d) - gate)
      plenum += FP * (x * (DUCT / inlet) - draw)
      if (plenum < 0.05) plenum = 0.05
      sigh += (n1 * x - sigh) * soft
      W[duct.f[0] + q0] = ind - x + sigh * 0.22
      W[duct.b[0] + q0] = (box - arr) * 0.8
      const sa = W[duct.b[1] + q1],
        sf = (lc += (W[duct.f[1] + q1] * 0.75 - lc) * paper)
      W[duct.f[1] + q1] = box - sa + arr * 0.35
      box += FB * (2 * arr - box + (2 * sa - box) * 0.9)
      ls += (sf - ls) * open
      W[duct.b[1] + q1] = -0.6 * ls
      const iu = sf + 0.6 * ls
      gm += dgm
      const suck = (iu - i0) * fs * 3.5e-3 * gm
      i0 = iu
      duct.at[0] = q0 + 1 === duct.len[0] ? 0 : q0 + 1
      duct.at[1] = q1 + 1 === duct.len[1] ? 0 : q1 + 1
      // the block rings from every jump in pressure and from every valve that lands on its seat; thick iron lets only quick changes through
      ga += (ea - ga) * stiff
      gb += (eb - gb) * stiff
      const bits = rattle * n1,
        ha = ((ea - ga) * S.knock + tick * (1 + 0.6 * n1) + bits) * ring1,
        hb = ((eb - gb) * S.knock + tick * 0.7 * (0.6 + n1) - bits * 0.8) * ring1
      tick *= short
      rattle *= die
      // every other one listens to the other end of the block
      const da = ha - ha2,
        db = hb - hb2
      ha2 = ha1
      ha1 = ha
      hb2 = hb1
      hb1 = hb
      let ring = 0
      for (let m = 0; m < M; m += 10) {
        const p1 = modes[m + 3],
          q1 = modes[m + 8],
          p = modes[m] * p1 + modes[m + 1] * modes[m + 4] + modes[m + 2] * da,
          q = modes[m + 5] * q1 + modes[m + 6] * modes[m + 9] + modes[m + 7] * db
        modes[m + 4] = p1
        modes[m + 3] = p
        modes[m + 9] = q1
        modes[m + 8] = q
        ring += p + q
      }
      gt += dgt
      gk += dgk
      air += dair
      edge += dedge
      deep += (rear - deep) * deeper
      body += (rear - body) * round
      const knocks = ring * gk,
        // a hard knock flattens at the ear and in every microphone
        y = knocks / (1 + 2.5 * (knocks < 0 ? -knocks : knocks)),
        t = (rear + (rear - deep) * air + (rear - body) * edge) * gt * (1 - 0.12 * air)
      rawT[j + 3] = t
      rawM[j + 3] = suck
      rawB[j + 3] = y
      // every compression brakes the crank and every firing kicks it
      push += (work - push) * slow
      const kick = (work - push) / (w + 6)
      swing += kick * heavy - swing * leak
      if (swing > om * 0.5) swing = om * 0.5
      else if (swing < -om * 0.6) swing = -om * 0.6
      rawS[j + 3] = kick * fs + COS[((th * often) | 0) % CELLS] * much * w * w * 1e-6
      for (let q = j * D; q < (j + 1) * D; q++) spin[q] = w
    }
    this.r1 = r1
    this.seed = seed
    this.turns = turns
    z[0] = th
    z[1] = om
    z[2] = swing
    z[3] = push
    z[4] = lead
    z[5] = plenum
    z[6] = gate
    z[7] = box
    z[8] = lm
    z[9] = ls
    z[10] = la
    z[11] = lc
    z[12] = u0
    z[13] = i0
    z[14] = jet
    z[15] = rush
    z[16] = sigh
    z[17] = tick
    z[18] = rattle
    z[19] = ga
    z[20] = gb
    z[21] = ha1
    z[22] = ha2
    z[23] = hb1
    z[24] = hb2
    z[25] = bang
    z[26] = bang2
    z[27] = gt
    z[28] = gm
    z[29] = gk
    z[30] = air
    z[31] = deep
    z[32] = eddy
    z[33] = curl
    z[34] = waft
    z[35] = far1
    z[36] = edge
    z[37] = body
    this.smooth(rawT, this.tail, steps)
    this.smooth(rawM, this.mouth, steps)
    this.smooth(rawB, this.block, steps)
    this.smooth(rawS, this.shake, steps)
  }
  /** From steps to samples: a smooth curve through four neighbours. */
  private smooth(from: Float64Array, to: Float64Array, steps: number) {
    const { mix, D } = this
    for (let j = 0, o = 0; j < steps; j++) {
      const a = from[j],
        b = from[j + 1],
        c = from[j + 2],
        d = from[j + 3]
      for (let q = 0; q < 4 * D; q += 4) to[o++] = a * mix[q] + b * mix[q + 1] + c * mix[q + 2] + d * mix[q + 3]
    }
    from[0] = from[steps]
    from[1] = from[steps + 1]
    from[2] = from[steps + 2]
  }
}
