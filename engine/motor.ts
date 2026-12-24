// Engines and gearboxes: what is under which bonnet, and how fast it turns while somebody drives. No browser needed.
import type { CarKind } from '../kit/cars.ts'

/** One stretch of the exhaust: length in metres, cross-section in cm², what is left of a wave after one way, and up to which Hz it passes. */
type Pipe = [length: number, area: number, keep: number, dull: number]
export type Engine = {
  name: string
  /** Every car has its own small faults, and keeps them. */ seed: number
  /** Crank angle at which each cylinder fires; as many entries as cylinders. */ fire: number[]
  litre: number
  /** Compression. */ ratio: number
  /** 0 petrol, otherwise how hard a diesel knocks, up to 1. */ diesel: number
  /** Bar on top of the air outside at full load; 0 without a turbocharger. */ boost: number
  idle: number
  /** Where it changes up flat out, and where the limiter cuts in. */ change: number
  top: number
  /** Turning mass, kg m². */ flywheel: number
  /** Pressure in the intake at idle, bar. */ idleAir: number
  /** Pipe of each cylinder up to where they meet, metres; `twin`: the front and the back half meet apart from each other. */ header: number[]
  twin?: boolean
  pipe: Pipe[]
  /** How much the cylinders differ from each other, and one firing from the next. */ uneven: number
  rough: number
  /** Loudness of valves, injectors, rasp at full load, combustion on the block, burble after lifting off. */
  tick: number
  inject: number
  steep: number
  knock: number
  burble: number
  /** Up to how many turns everything loose on the block rattles after each knock of a diesel. Faster than that one rattle would run into the
   *  next, and the whole into a hiss without a pitch. */ rattle: number
  /** How much noise the gas carries: on its way out of the valves, in the silencers, behind the open end. And by how many seconds the time a
   *  wave takes through the pipes changes from one to the next. */
  hiss: number
  breath: number
  jet: number
  stray: number
  /** How sharp the exhaust gets under full load: what lies above so many Hz comes out so much stronger. */ rasp: [hz: number, more: number]
  /** Unbalanced masses that shake the car: how often per turn, and how much. */ rock: [order: number, amount: number]
  /** What rings on the block: Hz, seconds, loudness. */ modes: [number, number, number][]
  /** How loud it is meant to be behind the car at 800 turns under full load, LUFS, and how loud it would be by itself: rolling out, idling, with
   *  a little gas and under full load, at the speeds in SPEEDS (motorsound.ts). The test in tests/carsound.test.ts says what belongs here. */
  loud: number
  level: number[][]
  /** How loud intake and block come out against the tail pipe at 800 turns, and by which power that falls while the engine turns faster. */
  mouth: Loud
  block: Loud
  /** How much of the block's noise comes through the bulkhead into the cabin: at 800 turns, and how much less at twice as many. */ wall: Loud
}
type Loud = [gain: number, fall: number]
type Mode = [hz: number, seconds: number, loud: number]
/** A block rings at these. Thin and small ones higher, big ones lower. `bright`: by which power it is louder where it is higher, `rings`: for
 *  how long, against a bare block of that size. */
const iron = (size: number, bright = 0, rings = 1): Mode[] =>
  (
    [
      [610, 0.0032, 0.45],
      [830, 0.0026, 0.55],
      [1090, 0.0022, 0.7],
      [1370, 0.0019, 0.9],
      [1720, 0.0015, 0.85],
      [2150, 0.0013, 1],
      [2700, 0.0011, 0.9],
      [3380, 0.0009, 0.9],
      [4350, 0.0007, 0.7],
      [5900, 0.0005, 0.5],
    ] as Mode[]
  ).map(([hz, t, g]) => [hz / size, t * size * rings, g * (hz / 2000) ** bright])
/** Petrol, four cylinders in a row, a turbocharger. */
const FOUR: Engine = {
  name: 'petrol 1.4, four cylinders',
  seed: 1,
  fire: [0, 540, 180, 360],
  litre: 1.4,
  ratio: 10,
  diesel: 0,
  boost: 0.7,
  idle: 800,
  change: 5800,
  top: 6300,
  flywheel: 0.16,
  idleAir: 0.3,
  header: [0.37, 0.25, 0.29, 0.4],
  uneven: 0.2,
  rough: 0.14,
  tick: 0.02,
  inject: 0.022,
  steep: 1,
  knock: 1,
  burble: 0.2,
  rattle: 1e4,
  hiss: 0.06,
  breath: 0.04,
  jet: 0.02,
  stray: 3e-5,
  rasp: [900, 1.2],
  rock: [2, 1],
  modes: iron(1),
  pipe: [
    [0.38, 12, 0.82, 6500],
    [1.4, 9, 0.82, 5100],
    [0.77, 22, 0.82, 2300],
    [0.99, 20, 0.83, 6200],
    [0.24, 70, 0.88, 2300],
    [0.16, 27, 0.86, 6100],
    [0.21, 43, 0.6, 4100],
    [0.37, 7, 0.82, 2200],
  ],
  loud: -17.8,
  level: [
    [-40.8, -36.4, -29.9, -24.3, -20.2, -15],
    [-36.9, -33.8, -30.5, -28.4, -27.1, -23],
    [-35.5, -31.1, -27.9, -25.1, -24.3, -20.8],
    [-30.9, -25.7, -20.2, -16.3, -13.1, -10.1],
  ],
  mouth: [0.531, 0.5],
  block: [5.59, 0.91],
  wall: [0.98, 0],
}
/** Petrol, three cylinders: rocks from end to end, breathes through thin short pipes. */
const THREE: Engine = {
  ...FOUR,
  name: 'petrol 1.0, three cylinders',
  fire: [0, 240, 480],
  litre: 1,
  ratio: 10.8,
  boost: 0,
  idle: 870,
  change: 5900,
  top: 6400,
  flywheel: 0.11,
  idleAir: 0.32,
  header: [0.27, 0.18, 0.23],
  uneven: 0.28,
  rough: 0.16,
  tick: 0.026,
  inject: 0.016,
  burble: 0.12,
  rock: [1, 1.5],
  modes: iron(0.88),
  pipe: [
    [0.17, 14, 0.83, 2200],
    [1.45, 10, 0.82, 3600],
    [0.13, 16, 0.73, 2200],
    [0.88, 20, 0.82, 3500],
    [0.82, 70, 0.68, 700],
    [0.16, 28, 0.88, 2200],
    [0.48, 13, 0.82, 2200],
  ],
  rasp: [350, 1.6],
  loud: -19.2,
  level: [
    [-42.8, -37.4, -32.5, -28.7, -23.6, -17],
    [-37.8, -33.6, -30.5, -27.2, -24.3, -19.5],
    [-35.3, -31.1, -27.9, -24.8, -22, -17.8],
    [-28.6, -23.8, -20.5, -18.7, -14.6, -11.1],
  ],
  mouth: [1.72, 0.5],
  block: [7.44, 0.82],
  wall: [1.1, 0],
}
/** Petrol, six in a row: every shake of one cylinder is answered by another. */
const SIX: Engine = {
  ...FOUR,
  name: 'petrol 3.0, six cylinders',
  fire: [0, 480, 240, 600, 120, 360],
  litre: 3,
  ratio: 10.7,
  boost: 0,
  idle: 780,
  change: 5900,
  top: 6500,
  flywheel: 0.2,
  idleAir: 0.29,
  header: [0.5, 0.42, 0.34, 0.37, 0.45, 0.54],
  twin: true,
  uneven: 0.09,
  rough: 0.08,
  tick: 0.013,
  inject: 0.013,
  burble: 0.16,
  rock: [3, 0.12],
  modes: iron(1.1),
  pipe: [
    [0.42, 25, 0.82, 6200],
    [1.62, 22, 0.6, 3800],
    [0.41, 46, 0.62, 3000],
    [0.85, 31, 0.6, 3800],
    [0.48, 179, 0.64, 1000],
    [0.13, 46, 0.82, 3800],
    [0.18, 41, 0.64, 3300],
    [0.59, 30, 0.83, 2300],
  ],
  rasp: [350, 4.5],
  loud: -18.6,
  level: [
    [-59.1, -53.9, -49.5, -45.2, -42.3, -39.5],
    [-53.8, -51, -48.9, -45, -41.5, -36.7],
    [-50.7, -47, -44.6, -40.9, -37.3, -33.4],
    [-40.5, -36.1, -33.2, -32, -27.4, -22.9],
  ],
  mouth: [0.533, 0.35],
  block: [0.92, 0.76],
}
/** Diesel, four cylinders: hard combustion on a heavy block, and an exhaust stuffed with filters. */
const DIESEL: Engine = {
  ...FOUR,
  name: 'diesel 2.0, four cylinders',
  litre: 2,
  ratio: 16.5,
  diesel: 0.6,
  boost: 1.2,
  idle: 790,
  change: 4700,
  top: 5100,
  flywheel: 0.24,
  idleAir: 1,
  header: [0.33, 0.22, 0.26, 0.36],
  uneven: 0.2,
  rough: 0.12,
  tick: 0.022,
  inject: 0.05,
  burble: 0,
  rock: [2, 1.4],
  modes: iron(1.12),
  pipe: [
    [0.43, 41, 0.83, 500],
    [1.14, 21, 0.82, 2300],
    [0.22, 33, 0.62, 2200],
    [0.65, 26, 0.83, 4100],
    [0.34, 126, 0.73, 1700],
    [0.12, 28, 0.82, 3800],
    [0.25, 4, 0.82, 2200],
  ],
  rasp: [450, 1.6],
  hiss: 0.03,
  breath: 0.05,
  jet: 0.02,
  loud: -18.3,
  level: [
    [-53.9, -44.5, -36.4, -32.2, -28.9, -23.7],
    [-43.8, -39.7, -34.4, -29.9, -31.1, -24.6],
    [-39.2, -35, -30, -25.9, -24.8, -21.6],
    [-30.6, -24.7, -18, -14.7, -11.9, -9.7],
  ],
  mouth: [0.396, 0.5],
  block: [0.323, -0.11],
  wall: [0.83, -0.5],
}
/** What stands under the bonnet of each kind of car; where there are two, the number plate decides. */
const RANGE: Record<CarKind, Engine[]> = {
  small: [THREE],
  hatch: [
    FOUR,
    {
      ...DIESEL,
      name: 'diesel 1.6, four cylinders',
      litre: 1.6,
      diesel: 0.7,
      idle: 830,
      change: 4800,
      top: 5200,
      flywheel: 0.2,
      rattle: 2500,
      modes: iron(0.9, 0.3),
      pipe: [
        [0.51, 35, 0.87, 700],
        [1.27, 17, 0.82, 4800],
        [1.15, 26, 0.6, 700],
        [0.67, 18, 0.83, 5300],
        [0.12, 113, 0.65, 3800],
        [0.14, 39, 0.6, 3800],
        [0.13, 12, 0.82, 2200],
      ],
      rasp: [250, 1.4],
      loud: -17.8,
      level: [
        [-57.8, -49.9, -41.3, -34.2, -31.9, -20.6],
        [-47.7, -42.4, -36.8, -31.4, -28, -21.4],
        [-43.3, -38.4, -32.6, -27.9, -22.8, -20.9],
        [-33.5, -27.6, -20.8, -16.9, -12.7, -9.2],
      ],
      mouth: [0.347, 0.5],
      block: [0.24, -1.8],
      wall: [1, 0.53],
    },
  ],
  estate: [DIESEL],
  saloon: [SIX],
  suv: [
    {
      ...DIESEL,
      name: 'diesel 2.2, four cylinders',
      litre: 2.2,
      diesel: 0.55,
      idle: 785,
      modes: iron(1.45),
      pipe: [
        [1.09, 51, 0.71, 700],
        [0.69, 14, 0.84, 6500],
        [0.13, 21, 0.6, 700],
        [1.17, 31, 0.82, 6500],
        [0.72, 146, 0.84, 700],
        [0.39, 66, 0.85, 3600],
        [0.13, 9, 0.89, 6500],
      ],
      rasp: [400, 2.6],
      loud: -17.8,
      level: [
        [-52.5, -45.4, -37.7, -30.8, -25.3, -18],
        [-42.2, -37.6, -32.6, -27.9, -23, -18.8],
        [-37.8, -33.1, -27.9, -24.2, -19.1, -16.6],
        [-27.9, -21.2, -14.5, -11.9, -8, -4.7],
      ],
      mouth: [0.58, 0.5],
      block: [0.535, -0.87],
      wall: [0.72, 0.17],
    },
    {
      ...FOUR,
      name: 'petrol 2.0, four cylinders',
      litre: 2,
      boost: 0.9,
      idle: 785,
      change: 5600,
      top: 6200,
      flywheel: 0.19,
      burble: 0.26,
      modes: iron(1.06),
      pipe: [
        [0.45, 19, 0.82, 5400],
        [1, 14, 0.82, 6500],
        [0.6, 26, 0.68, 700],
        [0.46, 42, 0.91, 6500],
        [0.55, 109, 0.75, 700],
        [0.13, 29, 0.82, 6400],
        [0.12, 36, 0.8, 3800],
        [0.43, 15, 0.91, 3200],
      ],
      rasp: [250, 1.2],
      header: [0.5, 0.25, 0.29, 0.5],
      loud: -17.4,
      level: [
        [-41.5, -37, -30.6, -26.1, -20.8, -14.8],
        [-37.9, -33.7, -30.6, -28.9, -26.4, -20.8],
        [-35.9, -31.2, -27.1, -25, -22.4, -18.6],
        [-29.5, -24, -17.4, -14.2, -10, -7.7],
      ],
      mouth: [0.635, 0.5],
      block: [6.34, 0.96],
      wall: [1.2, 0],
    },
  ],
  van: [
    {
      ...DIESEL,
      name: 'diesel 2.3, four cylinders',
      litre: 2.3,
      diesel: 1,
      idle: 780,
      change: 4400,
      top: 4800,
      flywheel: 0.32,
      uneven: 0.3,
      rough: 0.19,
      rock: [2, 2.2],
      rattle: 1500,
      modes: iron(1.3, 0.3, 0.7),
      pipe: [
        [0.13, 21, 0.82, 800],
        [1.3, 24, 0.83, 6500],
        [0.32, 38, 0.7, 600],
        [0.72, 26, 0.65, 700],
        [0.13, 194, 0.86, 3800],
        [0.28, 34, 0.62, 3800],
        [0.27, 7, 0.82, 3300],
      ],
      rasp: [250, 1.5],
      loud: -17,
      level: [
        [-54.7, -45.2, -36.5, -31.4, -26.8, -19.1],
        [-43.3, -38.8, -33.7, -29.6, -28.6, -20.4],
        [-38.6, -34, -29.1, -25.2, -23.7, -19.1],
        [-29.2, -23, -16.3, -13.1, -10.2, -10.4],
      ],
      mouth: [0.351, 0.5],
      block: [0.52, -1],
      wall: [0.74, 0.28],
    },
  ],
}
/** The engine of one car. No two are quite alike, and each keeps its voice. */
export function engineOf(kind: CarKind, plate: number): Engine {
  const all = RANGE[kind],
    E = all[(plate >> 1) % all.length]
  let s = (plate + 1) * 7919 + kind.length * 104729
  // −1 … 1, from the plate alone
  const own = () => ((s = (Math.imul(s, 48271) >>> 0) % 2147483647) / 2147483647) * 2 - 1
  own()
  return {
    ...E,
    seed: 1 + (s % 100000),
    idle: Math.round(E.idle + 25 * own()),
    uneven: E.uneven * (1 + 0.25 * own()),
    tick: E.tick * (1 + 0.3 * own()),
    pipe: E.pipe.map(([l, a, k, d]): Pipe => [l * (1 + 0.06 * own()), a, k * (1 + 0.02 * own() - 0.01), d * (1 + 0.1 * own())]),
    modes: E.modes.map(([hz, t, g]) => [hz * (1 + 0.04 * own()), t, g * (1 + 0.2 * own())]),
  }
}

/** Road speed at 1000 turns per minute in each gear, km/h. */
export const GEARS = [8, 14.5, 22, 30, 38, 47]
/** The same in reverse. The car goes backwards at 40 km/h at most, and that has to stay below the limiter of every diesel. */
const REVERSE = 8.6,
  STEP = 1 / 240
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v),
  ease = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
  }
export type Phase = 'off' | 'wait' | 'crank' | 'run' | 'stop'
/** What an engine and an automatic gearbox make of pedal and road speed. Knows nothing about forces: the car drives, this follows. */
export class Motor {
  rpm = 0
  /** 1 to 6, −1 in reverse. */ gear = 1
  /** −1 engine braking … 0 … 1 full load. */ load = 0
  phase: Phase = 'off'
  /** The pedal: a foot takes a moment. */ pedal = 0
  readonly engine: Engine
  /** Seconds left with the clutch open while changing gear. */ private shift = 0
  private clock = 0
  private since = 9
  private floored = 0
  private lifted = 9
  private slope = 0
  private grip = 0
  private cut = 0
  private flare = 0
  private rest = 0
  private blip = 0
  /** Speed of the engine without the swinging of `twist`. */ private even = 0
  /** Shafts and mounts give way under the pull and swing back a few times: how far, and how fast. */
  private twist = 0
  private twists = 0
  /** For how long the driver has wanted to go backwards. */ private backs = 0
  /** For how long the clutch has been slipping. */ private held = 0
  constructor(engine: Engine) {
    this.engine = engine
  }
  /** Turns the key after `delay` seconds. */
  start(delay = 0) {
    this.phase = 'wait'
    this.clock = delay
    this.rpm = this.even = this.load = this.slope = this.twist = this.twists = this.backs = 0
    this.gear = 1
  }
  stop() {
    if (this.phase === 'wait') this.phase = 'off'
    else if (this.phase !== 'off') this.phase = 'stop'
  }
  /** Turns per minute if nothing slipped between wheels and engine. */
  private locked(kmh: number, gear: number) {
    return (kmh / (gear < 0 ? REVERSE : GEARS[gear - 1])) * 1000
  }
  /** `gas` −1 … 1 as the player means it, `speed` in m/s with forwards positive, `free`: the driven wheels hang in the air. */
  update(dt: number, gas: number, speed: number, free = false) {
    this.rest = Math.min(this.rest + dt, 0.1)
    while (this.rest >= STEP) {
      this.rest -= STEP
      this.tick(gas, speed, free)
    }
  }
  private tick(gas: number, speed: number, free: boolean) {
    const E = this.engine,
      kmh = Math.abs(speed) * 3.6,
      wish = gas < 0 && speed < 0.6,
      // whoever brakes to a stop keeps the pedal down a moment longer, and does not mean reverse yet
      back = wish && ((this.backs += STEP) > 0.28 || speed < -0.9 || this.gear < 0),
      drive = (gas > 0 && speed > -0.6) || back ? Math.abs(gas) : 0,
      brake = drive ? 0 : Math.abs(gas)
    if (!wish) this.backs = 0
    this.pedal += (drive - this.pedal) * (1 - Math.exp(-STEP * (drive > this.pedal ? 5 : 11)))
    if (this.phase === 'off') {
      this.rpm = this.even = this.load = 0
      return
    }
    if (this.phase === 'wait') {
      if ((this.clock -= STEP * (drive ? 4 : 1)) > 0) return
      this.phase = 'crank'
      this.clock = 0
    }
    if (this.phase === 'crank') {
      // the starter drags the engine through its first compressions until it catches
      this.clock += STEP
      this.rpm = this.even += (245 - this.even) * (1 - Math.exp(-STEP * 14))
      this.load = 0
      if (this.clock < (drive ? 0.34 : 0.66)) return
      this.phase = 'run'
      this.flare = 1
      this.gear = back || speed < -0.6 ? -1 : 1
      this.shift = this.grip = this.slope = this.twist = this.twists = 0
    }
    if (this.phase === 'stop') {
      this.load = 0
      this.rpm -= STEP * (700 + this.rpm * 1.3)
      if (this.rpm > 25) return
      this.rpm = 0
      this.phase = 'off'
      return
    }
    this.choose(kmh, speed, back, drive, brake, free)
    const p = this.pedal,
      turn = this.locked(kmh, this.gear)
    let want = turn,
      rate = 0,
      load = 0,
      quick = 30
    if (this.flare > 0) {
      // just caught: up to 1400 or so, and down again by itself
      this.flare = p > 0.3 ? 0 : this.flare - STEP / 0.42
      want = Math.max(1420, turn)
      load = 0.32
      rate = 11
    } else if (this.shift > 0) {
      // clutch open: a gear up the engine falls by itself, a gear down it has to be sped up
      this.shift -= STEP
      const up = turn < this.even
      want = Math.max(E.idle, up ? turn : turn * 1.03)
      load = up ? -0.25 : this.blip
      rate = 14
      quick = 45
      this.grip = 0
    } else if (free) {
      // nothing holds the wheels: straight up to the limiter
      want = p > 0.05 ? E.top + 900 : E.idle
      load = p > 0.05 ? p : -0.4
      rate = p > 0.05 ? 3.6 * p : 1.6
      this.grip = 0
    } else {
      // starting off the clutch slips: the engine holds a speed that suits the pedal until the car has caught up
      const bite = E.idle + (p > 0.02 ? (E.diesel ? 950 : 1500) * p ** 0.8 : 0),
        slips = turn < bite * 0.9,
        t = (this.held = slips && p > 0.02 ? this.held + STEP : 0)
      if (slips) want = bite - 0.1 * turn
      // against a wall or on a steep hill, clutch and engine pull to and fro
      if (t > 1) want += 75 * p * ease(1, 2, t) * (Math.sin(5.3 * t) + Math.sin(8.9 * t) + 0.6 * Math.sin(47 * t))
      load = p > 0.02 ? 0.1 + 0.9 * p : turn > E.idle * 1.25 ? -0.12 - 0.8 * ease(E.idle * 1.1, 3200, turn) : 0.06
      this.grip += ((slips ? 0.25 : 1) - this.grip) * (1 - Math.exp(-STEP * 9))
      rate = 6 + 16 * this.grip
      if (load > this.load) quick = 22
    }
    // limiter: no fuel until the engine has dropped a little. Without gas there is none to take away
    if (this.even > E.top && p > 0.02) this.cut = 0.055
    if (this.cut > 0) {
      this.cut -= STEP
      load = -0.35
      want = Math.min(want, E.top - 500)
      rate = Math.max(rate, 5)
      quick = 90
    }
    this.load += (load - this.load) * (1 - Math.exp(-STEP * quick))
    // a turning mass follows like a weight on a spring, and cannot gather or lose speed faster than its torque allows
    this.slope = clamp(this.slope + (rate * rate * (want - this.even) - 1.64 * rate * this.slope) * STEP, -7500, 11000)
    // the idle control catches it before it stalls
    if (this.even < E.idle * 0.82 && this.slope < 0) this.slope *= 0.9
    this.even = clamp(this.even + this.slope * STEP, Math.min(this.even, E.idle * 0.7), E.top + 250)
    // the car rocks on its shafts whenever the pull changes, slowly and wide in a low gear, hardly at all in a high one
    const tall = (this.gear < 0 ? REVERSE : GEARS[this.gear - 1]) / GEARS[0],
      w = 12 + 7 * tall
    this.twists += (w * w * (this.load * this.grip - this.twist) - 0.34 * w * this.twists) * STEP
    this.twist += this.twists * STEP
    this.rpm = clamp(this.even + (3.6 * this.twists * this.grip) / tall ** 1.3, Math.min(this.even, E.idle * 0.7), E.top + 250)
  }
  private change(gear: number, seconds: number, blip = 0) {
    this.gear = gear
    this.shift = seconds
    this.blip = blip
    this.since = 0
  }
  /** Which gear, and whether to change it now. */
  private choose(kmh: number, speed: number, back: boolean, drive: number, brake: number, free: boolean) {
    const E = this.engine,
      p = this.pedal,
      g = this.gear,
      gentle = E.diesel ? 1900 : 2250
    this.since += STEP
    this.floored = p > 0.93 ? this.floored + STEP : 0
    this.lifted = drive > 0.5 ? 0 : this.lifted + STEP
    if (back && g > 0) return this.change(-1, 0.24)
    if (g < 0) {
      // whoever has only braked a moment too long gets no second jolt at once
      if (!back && speed > -0.6 && (drive || (kmh < 2 && this.since > 0.7))) this.change(1, 0.24)
      return
    }
    if (this.shift > 0 || free) return
    if (kmh < 4) {
      this.gear = 1
      return
    }
    const now = this.locked(kmh, g),
      up = gentle + (E.change - gentle) * ease(0.45, 0.97, p)
    // whoever lifts off after a sprint keeps the gear for a moment
    if (g < GEARS.length && now > up && (now > E.change || (this.since > 0.7 && !brake && (this.lifted === 0 || this.lifted > 1.1))))
      return this.change(g + 1, 0.4 - 0.14 * p)
    if (g < 2) return
    const lazy = (E.diesel ? 1150 : 1400) + 350 * brake,
      flat = E.change * 0.72
    let to = g
    // a gear lower only if it does not ask for the higher one again at once
    if (this.since > 0.35)
      while (
        to > 1 &&
        this.locked(kmh, to) < (to === 2 ? 800 : lazy) &&
        this.locked(kmh, to - 1) < Math.max(up, gentle + 700 * brake) * 0.9
      )
        to--
    if (to < g) return this.change(to, 0.3, brake ? 0.55 : 0.3)
    // floored: as far down as it takes
    if (this.floored > 0.3 && this.since > 1) while (to > 1 && this.locked(kmh, to - 1) < flat) to--
    if (to < g) this.change(to, 0.28, 0.9)
  }
}
