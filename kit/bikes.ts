// Bicycles, the way Münster moves. Facing south (−y), origin on the ground below the middle of the frame.
import { add, Mesh, type Paint, type V3 } from './mesh.ts'
import { box, lathe, random, tube } from './shapes.ts'

export const BIKE_KINDS = ['holland', 'trekking', 'diamond'] as const
export type BikeKind = (typeof BIKE_KINDS)[number]
const FRAME: Paint = { mat: 'lacquer', tint: '#ffffff' },
  RUBBER: Paint = { mat: 'paint', tint: '#191a1a' },
  STEEL: Paint = { mat: 'metal', tint: '#9ca2a4' },
  SADDLE: Paint = { mat: 'plain', tint: '#33261d' }
export function bikeOf(seed: number) {
  const r = random(`bike${seed}`)
  return {
    kind: r.weighted<BikeKind>([
      ['holland', 5],
      ['trekking', 4],
      ['diamond', 2],
    ]),
    paint: r.weighted([
      ['#17191a', 8],
      ['#23324a', 3],
      ['#5c6163', 3],
      ['#7d1f1d', 2],
      ['#2d4a38', 2],
      ['#c9ccc9', 2],
      ['#33718a', 1],
      ['#d8c9a0', 1],
    ] as [string, number][]),
    basket: r.chance(0.28),
  }
}

/** What moves by itself on a bicycle somebody rides. `steer` is all that turns with the handlebar, left and right are the rider's. */
export const BIKE_PARTS = ['frame', 'saddle', 'steer', 'front', 'rear', 'spokesF', 'spokesR', 'crank', 'pedalL', 'pedalR', 'stand'] as const
export type BikePart = (typeof BIKE_PARTS)[number]
/** Wheels: radius, and how far ahead of the middle of the frame their hubs are. */
export const WHEEL = { R: 0.345, F: 0.56, B: -0.5 }
/** Bottom bracket, both ends of the head tube, and the arm of the left crank as it is modelled: ahead of the bracket and below it. */
const BB = [-0.05, 0.29] as const,
  HEAD = [
    [0.36, 0.66],
    [0.31, 0.86],
  ] as const,
  ARM = [0.15, 0.07] as const,
  at = (f: number, z: number, x = 0): V3 => [x, -f, z],
  /** The handlebar from the right hand to the left. */
  barOf = (kind: BikeKind) =>
    kind === 'diamond'
      ? [at(0.3, 1.0, -0.29), at(0.33, 1.02, 0), at(0.3, 1.0, 0.29)]
      : [at(0.02, 1.04, -0.28), at(0.18, 1.06, -0.24), at(0.3, 1.04, 0), at(0.18, 1.06, 0.24), at(0.02, 1.04, 0.28)],
  part = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** Where somebody touches a bicycle and what turns about what, in the axes of the model. */
export type BikeFit = {
  /** Top of the saddle, below the sit bones. */ saddle: V3
  /** Middle of the left and of the right grip, and a point further along the bar, where the thumb points. */ grips: [V3, V3][]
  /** The axis the handlebar turns about, from its lower end up. */ head: [V3, V3]
  /** Bottom bracket, length of a crank, and how far the middle of a pedal is from the frame. */ crank: V3
  arm: number
  tread: number
  /** How far the left crank has turned from pointing straight up, as modelled. */ rest: number
}
export function bikeFit(kind: BikeKind): BikeFit {
  const bar = barOf(kind)
  return {
    saddle: at(-0.3, 0.975),
    grips: [
      [bar.at(-1)!, bar.at(-2)!],
      [bar[0], bar[1]],
    ].map(([a, b]) => [part(a, b, 0.27), b]),
    head: [at(...HEAD[0]), at(...HEAD[1])],
    crank: at(...BB),
    arm: Math.hypot(...ARM),
    tread: 0.12,
    rest: Math.atan2(ARM[0], -ARM[1]),
  }
}

/** One that stands somewhere, in a single piece. */
export function bikeModel(kind: BikeKind, detail: 0 | 1 | 2, basket = false): Mesh {
  const m = new Mesh()
  build(kind, detail, basket, () => m)
  return m
}
/** One that somebody rides: finer than any parked one, because it stays right in front of the eye, and every moving part by itself. All of them
 *  are where they belong on the whole bicycle. */
export function bikeParts(kind: BikeKind, basket = false): Record<BikePart, Mesh> {
  const parts = Object.fromEntries(BIKE_PARTS.map(p => [p, new Mesh()])) as Record<BikePart, Mesh>
  build(kind, 3, basket, p => parts[p])
  return parts
}

function build(kind: BikeKind, detail: 0 | 1 | 2 | 3, basket: boolean, on: (part: BikePart) => Mesh) {
  let m!: Mesh
  const to = (part: BikePart) => {
      m = on(part)
      m.solid = false
    },
    { R, F, B } = WHEEL,
    fine = detail >= 2,
    near = detail === 3,
    sides = near ? 10 : fine ? 6 : 3,
    p = at,
    rod = (l: V3[], r: number, c: Paint, s = sides) => tube(m, l, r, s, c)
  for (const f of [F, B]) {
    const n = near ? 48 : fine ? 26 : detail ? 12 : 8,
      ring = (r: number, t: number, c: Paint, s: number) =>
        rod(
          Array.from({ length: n + 1 }, (_, i) => p(f + Math.cos((i / n) * 6.2832) * r, R + Math.sin((i / n) * 6.2832) * r)),
          t,
          c,
          s,
        )
    to(f > 0 ? 'front' : 'rear')
    ring(R - 0.018, 0.018, RUBBER, near ? 8 : fine ? 6 : 3)
    if (fine) {
      ring(R - 0.04, 0.01, STEEL, near ? 6 : 4)
      to(f > 0 ? 'spokesF' : 'spokesR')
      const spokes = near ? 28 : 14
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * 6.2832,
          // every other one leans the other way, so that they cross
          lean = near && i % 4 > 1 ? -0.5 : 0.5
        rod(
          [
            p(f + Math.cos(a) * 0.02, R + Math.sin(a) * 0.02, i % 2 ? 0.025 : -0.025),
            p(f + Math.cos(a + lean) * (R - 0.045), R + Math.sin(a + lean) * (R - 0.045)),
          ],
          0.0014,
          STEEL,
          3,
        )
      }
      to(f > 0 ? 'front' : 'rear')
      rod([p(f, R, -0.05), p(f, R, 0.05)], 0.02, STEEL)
    }
    if (detail && kind !== 'diamond') {
      to(f > 0 ? 'steer' : 'frame')
      const a0 = f > 0 ? 0.35 : 0.1,
        a1 = f > 0 ? 2.5 : 3.1
      m.paint(kind === 'holland' ? { mat: 'lacquer', tint: '#17191a' } : { mat: 'lacquer', tint: '#767c7e' })
      const k = near ? 21 : fine ? 9 : 4
      m.sheet(k, 2, (i, c) => {
        const a = a0 + ((a1 - a0) * i) / (k - 1),
          r = R + 0.022
        return {
          p: p(f + Math.cos(a) * r, R + Math.sin(a) * r, c ? 0.027 : -0.027),
          n: [0, -Math.cos(a), Math.sin(a)],
          u: i * 0.1,
          v: c * 0.05,
        }
      })
      m.sheet(
        k,
        2,
        (i, c) => {
          const a = a0 + ((a1 - a0) * i) / (k - 1),
            r = R + 0.02
          return {
            p: p(f + Math.cos(a) * r, R + Math.sin(a) * r, c ? 0.027 : -0.027),
            n: [0, Math.cos(a), -Math.sin(a)],
            u: i * 0.1,
            v: c * 0.05,
          }
        },
        true,
      )
    }
  }
  const bb = p(...BB),
    head0 = p(...HEAD[0]),
    head1 = p(...HEAD[1]),
    seat = p(-0.27, 0.82),
    r = fine ? 0.017 : 0.02
  to('frame')
  if (kind === 'holland') rod([head0, p(0.2, 0.5), p(0.06, 0.38), bb], r * 1.15, FRAME)
  else rod([p(0.37, 0.64), bb], r * 1.1, FRAME)
  if (kind === 'trekking') rod([p(0.34, 0.78), p(-0.17, 0.55)], r, FRAME)
  if (kind === 'diamond') rod([p(0.325, 0.83), p(-0.245, 0.79)], r, FRAME)
  rod([bb, seat], r, FRAME)
  rod([head0, head1], r * 1.2, FRAME)
  for (const x of fine ? [-0.05, 0.05] : [0]) {
    to('frame')
    rod([bb, p(B, R, x)], 0.009, FRAME)
    rod([p(-0.22, 0.72), p(B, R, x)], 0.008, FRAME)
    to('steer')
    rod([p(0.375, 0.64, x * 0.7), p(F, R, x)], 0.012, FRAME)
  }
  to('saddle')
  rod([seat, p(-0.3, 0.93)], 0.012, STEEL)
  if (detail) {
    box(m, [0, 0.3, 0.93], 0.15, 0.25, 0.045, 0, SADDLE, true)
    box(m, [0, 0.16, 0.94], 0.05, 0.12, 0.035, 0, SADDLE, true)
  }
  to('steer')
  rod([head1, p(0.28, 1.02)], 0.012, STEEL)
  const hb = barOf(kind)
  rod(hb, 0.011, STEEL)
  if (fine) {
    for (const s of [-1, 1]) {
      const a = hb[s < 0 ? 0 : hb.length - 1],
        b = hb[s < 0 ? 1 : hb.length - 2]
      to('steer')
      rod([a, [a[0] + (b[0] - a[0]) * 0.5, a[1] + (b[1] - a[1]) * 0.5, a[2] + (b[2] - a[2]) * 0.5]], 0.016, SADDLE)
      to('crank')
      rod([bb, p(BB[0], BB[1], s * 0.05), p(BB[0] + s * ARM[0], BB[1] - s * ARM[1], s * 0.08)].slice(near ? 0 : 1), 0.009, STEEL)
      if (near)
        rod([p(BB[0] + s * ARM[0], BB[1] - s * ARM[1], s * 0.08), p(BB[0] + s * ARM[0], BB[1] - s * ARM[1], s * 0.16)], 0.006, STEEL)
      to(s > 0 ? 'pedalL' : 'pedalR')
      box(m, p(BB[0] + s * (ARM[0] + 0.01), BB[1] - 0.02 - s * ARM[1], s * 0.12), 0.09, 0.06, 0.02, 0, RUBBER, true)
    }
    to('frame')
    // the chain is on the right, inside its case unless somebody cares for every gram
    if (kind !== 'diamond') box(m, p(-0.24, 0.23, -0.055), 0.012, 0.46, 0.09, 0, kind === 'holland' ? RUBBER : STEEL, true)
    else for (const s of [-1, 1]) rod([p(BB[0], BB[1] + s * 0.085, -0.05), p(B, R + s * 0.035, -0.05)], 0.004, RUBBER, 4)
    if (kind === 'diamond' && near) {
      to('crank')
      const teeth = Array.from({ length: 33 }, (_, i) => p(BB[0] + Math.cos(i / 5.093) * 0.085, BB[1] + Math.sin(i / 5.093) * 0.085, -0.05))
      rod(teeth, 0.005, STEEL, 5)
      for (let i = 0; i < 32; i += 6.4) rod([bb, teeth[Math.round(i)]], 0.006, STEEL, 5)
      to('frame')
    }
    // both lamps need something that holds them
    to('steer')
    rod([p(0.335, 0.765), p(0.45, 0.765)], 0.007, STEEL, 4)
    lathe(
      m,
      p(0.47, 0.78),
      [
        [0.01, -0.03],
        [0.04, 0],
        [0.035, 0.04],
        [0, 0.05],
      ],
      near ? 16 : 8,
      { mat: 'lacquer', tint: '#c9ced0' },
    )
    to('frame')
    const lamp = kind === 'diamond' ? p(-0.325, 0.85) : p(B - 0.33, 0.62)
    box(m, lamp, 0.05, 0.02, 0.04, 0, { mat: 'lacquer', tint: '#8c1512' }, true)
    if (kind !== 'diamond') rod([p(-0.735, 0.74), p(-0.82, 0.65)], 0.006, STEEL, 4)
    if (kind !== 'diamond') {
      for (const x of [-0.05, 0.05]) rod([p(-0.3, 0.74, x), p(-0.74, 0.74, x)], 0.006, STEEL)
      for (const f of [-0.36, -0.5, -0.64, -0.74]) rod([p(f, 0.74, -0.05), p(f, 0.74, 0.05)], 0.005, STEEL)
      for (const x of [-0.055, 0.055]) rod([p(B, R, x), p(-0.6, 0.74, x)], 0.005, STEEL)
    }
    to('stand')
    rod([p(-0.14, 0.29, 0.06), p(-0.2, 0.01, 0.17)], 0.008, STEEL)
  } else if (detail && kind !== 'diamond') {
    to('frame')
    box(m, p(-0.52, 0.73), 0.11, 0.44, 0.02, 0, STEEL, true)
  }
  if (near) {
    // brake levers ahead of the fingers, and a bell beside the left grip
    to('steer')
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [hb[0], hb[1]] : [hb.at(-1)!, hb.at(-2)!],
        q = (t: number, f: number, z: number): V3 => add(part(a, b, t), p(f, z))
      rod([q(0.72, 0, 0), q(0.66, 0.035, -0.012), q(0.2, 0.05, -0.03)], 0.005, STEEL, 6)
    }
    const bell = part(hb.at(-1)!, hb.at(-2)!, 0.86)
    lathe(
      m,
      add(bell, p(0, 0.012)),
      [
        [0.026, 0],
        [0.024, 0.012],
        [0.014, 0.021],
        [0, 0.024],
      ],
      16,
      STEEL,
    )
  }
  if (basket && detail) {
    to('steer')
    const w: Paint = { mat: 'wood', tint: '#7a5a38' },
      z = 0.8,
      f = 0.52
    for (const [x, y, a, b] of [
      [0, -0.13, 0.36, 0.012],
      [0, 0.13, 0.36, 0.012],
      [-0.18, 0, 0.012, 0.27],
      [0.18, 0, 0.012, 0.27],
    ])
      box(m, [x, -f + y, z], a, b, 0.22, 0, w, true)
    box(m, [0, -f, z], 0.36, 0.27, 0.012, 0, w, true)
  }
}
