// Parametric cars: their measures and looks, and how body (kit/carbody.ts), wheels and fittings come together.
// Cars are modelled facing south (−y) with the origin on the ground between the axles. `f` below always means "metres forward".
import { carBody, mirrorAt } from './carbody.ts'
import { equip } from './carparts.ts'
import type { Mesh, V3 } from './mesh.ts'
import { random } from './shapes.ts'

export const CAR_KINDS = ['hatch', 'small', 'estate', 'saloon', 'suv', 'van'] as const
export type CarKind = (typeof CAR_KINDS)[number]
/** 3: the one you drive and those right beside you, 2: across the street, 1: down the street, 0: far away. */
export type Detail = 0 | 1 | 2 | 3
export type CarShape = {
  L: number
  W: number
  H: number
  /** Wheelbase, front overhang, tyre radius, ground clearance. */ base: number
  nose: number
  R: number
  clear: number
  /** Heights of the skin's upper edge: at the nose, at the windscreen, at the rear. */ z: [number, number, number]
  /** Cabin in the car's middle, as f: windscreen foot and head, rear window head and foot. */ cab: [number, number, number, number]
  /** Edges of the front door and rear edge of the back door, front to back. A car with two doors has no third one. */ doors: number[]
  /** Built like a van: people sit upright above the front wheels, on a flat floor, with room for a second row behind them. */ high: boolean
}
export const CARS: Record<CarKind, CarShape> = {
  hatch: {
    L: 4.26,
    W: 1.79,
    H: 1.46,
    base: 2.63,
    nose: 0.86,
    R: 0.318,
    clear: 0.17,
    z: [0.76, 0.95, 0.96],
    cab: [0.97, 0.12, -1.66, -1.96],
    doors: [0.72, -0.32, -1.08],
    high: false,
  },
  small: {
    L: 3.6,
    W: 1.64,
    H: 1.49,
    base: 2.42,
    nose: 0.66,
    R: 0.29,
    clear: 0.17,
    z: [0.79, 0.99, 0.99],
    cab: [1.01, 0.19, -1.38, -1.63],
    doors: [0.7, -0.31, -1.0],
    high: false,
  },
  estate: {
    L: 4.68,
    W: 1.82,
    H: 1.48,
    base: 2.72,
    nose: 0.89,
    R: 0.325,
    clear: 0.16,
    z: [0.75, 0.95, 0.98],
    cab: [1.05, 0.18, -2.03, -2.31],
    doors: [0.78, -0.27, -1.1],
    high: false,
  },
  saloon: {
    L: 4.72,
    W: 1.84,
    H: 1.43,
    base: 2.8,
    nose: 0.83,
    R: 0.325,
    clear: 0.15,
    z: [0.74, 0.94, 1.05],
    cab: [1.04, 0.17, -1.06, -1.77],
    doors: [0.79, -0.23, -1.15],
    high: false,
  },
  suv: {
    L: 4.46,
    W: 1.85,
    H: 1.66,
    base: 2.66,
    nose: 0.87,
    R: 0.355,
    clear: 0.22,
    z: [0.95, 1.1, 1.1],
    cab: [1.0, 0.24, -1.75, -2.1],
    doors: [0.75, -0.27, -1.04],
    high: false,
  },
  van: {
    L: 4.98,
    W: 1.92,
    H: 1.96,
    base: 3.0,
    nose: 0.92,
    R: 0.34,
    clear: 0.2,
    z: [1.03, 1.17, 1.18],
    cab: [1.75, 0.96, -2.31, -2.48],
    doors: [1.16, 0.06, -1.09],
    high: true,
  },
}
/** Where the driver sits. Seats, steering wheel, pedals, the person behind the wheel and the camera in their eyes all read this, so they
 *  always agree. Left-hand drive. In car axes: x to the car's left, y backwards, z up from the road. */
export type Cockpit = {
  /** Middle between the hip joints. */ hip: V3
  /** Steering wheel: its middle, the radius of the rim, and how far the rim leans forward from upright (radians). */
  wheel: { at: V3; r: number; lean: number }
  /** Where the balls of the feet rest: right on the accelerator, left beside the pedals. */ feet: [V3, V3]
  /** Carpet under the heels. */ floor: number
  /** Between the eyes. */ eye: V3
  /** Lowest place of the headlining above the driver's head. */ roof: number
}
/** Side, how far forward of the car's middle and how high the hips are, floor, how far ahead of the hips the feet are; steering wheel ahead
 *  of and above the hips, its lean and its radius. */
type Seat = [x: number, f: number, z: number, floor: number, reach: number, wf: number, wz: number, lean: number, r: number]
const SEATS: Record<CarKind, Seat> = {
  hatch: [0.36, -0.11, 0.522, 0.242, 0.93, 0.4, 0.37, 0.44, 0.185],
  small: [0.34, -0.1, 0.55, 0.265, 0.927, 0.38, 0.365, 0.47, 0.185],
  estate: [0.37, -0.11, 0.53, 0.25, 0.93, 0.41, 0.375, 0.44, 0.185],
  saloon: [0.37, -0.12, 0.49, 0.216, 0.9336, 0.405, 0.375, 0.42, 0.185],
  suv: [0.37, -0.1, 0.69, 0.39, 0.918, 0.38, 0.355, 0.47, 0.185],
  van: [0.43, 0.5, 0.93, 0.56, 0.8, 0.36, 0.305, 0.62, 0.2],
}
export function cockpitOf(kind: CarKind): Cockpit {
  const [x, f, z, floor, reach, wf, wz, lean, r] = SEATS[kind]
  return {
    hip: [x, -f, z],
    wheel: { at: [x, -(f + wf), z + wz], r, lean },
    feet: [
      [x - 0.12, -(f + reach), floor + 0.11],
      [x + 0.11, -(f + reach - 0.03), floor + 0.1],
    ],
    floor,
    eye: [x, -(f - 0.03), z + 0.635],
    roof: CARS[kind].H - 0.081,
  }
}
/** Body colours as they are really spread over German streets. */
export const CAR_PAINTS: [string, number][] = [
  ['#c9ccce', 16],
  ['#8f9598', 15],
  ['#55595c', 12],
  ['#141516', 22],
  ['#eceded', 22],
  ['#22375c', 7],
  ['#3c648c', 4],
  ['#8e1b1b', 6],
  ['#6d6a5e', 2],
  ['#2c4a3a', 2],
  ['#b9853a', 1],
  ['#c8b99a', 1],
]
/** Share of the cars in a colour that have fine metal flakes in the paint; the rest, and every colour not named here, is solid. */
const FLAKES: Record<string, number> = {
  '#c9ccce': 1,
  '#8f9598': 1,
  '#55595c': 1,
  '#141516': 0.55,
  '#22375c': 1,
  '#3c648c': 1,
  '#6d6a5e': 1,
  '#2c4a3a': 1,
  '#b9853a': 1,
  '#c8b99a': 1,
}
/** Cars of one kind differ in trim (0 plain, 1 dressed up) and in wheels (two designs each). All of it is in the one shared mesh, and the
 *  graphics card leaves out what a car does not have: set `m.wear` to one of these before adding such parts, and back to `all` after. */
export const ONLY = { all: 1, trim: [1 + 1 / 127, 1 + 2 / 127], rim: [1 + 3 / 127, 1 + 4 / 127] } as const
/** Panes of a car: the tint is the share of light that comes through. Paint the glass mesh with `{ mat: 'plain', tint: PANE.side }`. */
export const PANE = { windscreen: '#c3cdc8', side: '#98a5a0', rear: '#3f4745', lamp: '#f4f6f6' } as const
/** Trim, wheels, whether the paint is metallic and how dusty the car is (0 just washed, 1 not for months), as the one number that travels with
 *  a car. The dust is what comes after the point. */
export const lookOf = (trim: 0 | 1, rim: 0 | 1, metallic: 0 | 1 = 0, dust = 0) => trim + 2 * rim + 4 * metallic + Math.min(0.99, dust)
/** How many of a hundred parked cars are of a kind. A change of these, or of their order, puts other cars on every street. */
const PARKED: Record<CarKind, number> = { hatch: 34, small: 17, estate: 20, saloon: 8, suv: 16, van: 5 },
  SHARES = Object.entries(PARKED) as [CarKind, number][]
/** Kind, colour, number plate and look of a parked car, from its seed. */
export function carOf(seed: number) {
  const r = random(`car${seed}`),
    kind = r.weighted(SHARES),
    paint = r.weighted(CAR_PAINTS)
  return {
    kind,
    paint,
    plate: Math.floor(r() * 32),
    look: lookOf(r() < 0.45 ? 1 : 0, r() < 0.5 ? 1 : 0, r() < (FLAKES[paint] ?? 0) ? 1 : 0, r() ** 1.6),
  }
}

export type CarModel = {
  body: Mesh
  glass: Mesh
  wheels: { at: V3; left: boolean }[]
  shape: CarShape
  /** Middle of the number plates, front and rear. */ plates: [V3, V3]
  eye: V3
  /** Only of the car being driven: lamps as they look when lit, a hair in front of the unlit ones. */
  lamps?: { brake: Mesh; reverse: Mesh; head: Mesh }
}
/** `wheels`: attach wheels and steering wheel to the body (parked cars) or leave them out (the one being driven, where they turn). */
export function carModel(kind: CarKind, detail: Detail, wheels = true): CarModel {
  const { body, glass, plates, lamps } = carBody(kind, detail, !wheels)
  return {
    body,
    glass,
    wheels: equip(body, glass, kind, detail, !wheels, mirrorAt(kind)),
    shape: CARS[kind],
    plates,
    eye: cockpitOf(kind).eye,
    lamps,
  }
}
