// Parts that every car has and no body shape decides: this is the one place to get them. Wheels, brakes and cabin have files of their own.
// Each small part is built in a little frame of its own, described above it; `place` from loft.ts puts it onto the car.
import { cabin, steeringWheel } from './carcabin.ts'
import { CARS, cockpitOf, ONLY, PANE, type CarKind, type CarModel, type Detail } from './cars.ts'
import { brake, TYRES, wheel } from './carwheels.ts'
import { loft, place, turned } from './loft.ts'
import { rgb } from './materials.ts'
import { add, cross, Mesh, sub, unit, type Paint, type V2, type V3 } from './mesh.ts'
import { Face } from './shapes.ts'

export { cabin, hands, leverOf, steeringWheel } from './carcabin.ts'
export { brake, TYRES, wheel } from './carwheels.ts'
export { loft, place, turned } from './loft.ts'

const BODY: Paint = { mat: 'lacquer', tint: '#ffffff' },
  BLACK: Paint = { mat: 'plain', tint: '#1c1e20' },
  RUBBER: Paint = { mat: 'plain', tint: '#191a1b' },
  DARK: Paint = { mat: 'plain', tint: '#0a0b0b' },
  /** Bare steel that has seen heat and salt. */ STEEL: Paint = { mat: 'metal', tint: '#7d8082' },
  SOOT: Paint = { mat: 'metal', tint: '#4b4d4e' },
  HOLE: Paint = { mat: 'metal', tint: '#060606' },
  GLOSS: Paint = { mat: 'lacquer', tint: '#0d0f10' },
  /** Lens of an indicator that is off, clear or a little smoked. */ LENS: Paint = { mat: 'lacquer', tint: '#7c8487' },
  /** As bright as chrome, because the light it throws back is what makes it a mirror. */ GLASS: Paint = { mat: 'lacquer', tint: '#c4cace' }
const part = () => {
    const m = new Mesh()
    m.solid = false
    return m
  },
  mix = (a: number, b: number, t: number) => a + (b - a) * t,
  spow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e

/** Door mirrors of each kind: how tall, and their housings on the plain and the better cars. The cheapest ones leave the plastic as it is. */
const MIRRORS: Record<CarKind, [tall: number, plain: Paint, better: Paint]> = {
  hatch: [1, BODY, GLOSS],
  small: [1, BLACK, BODY],
  estate: [1, BODY, BODY],
  saloon: [1, BODY, BODY],
  suv: [1.15, BODY, GLOSS],
  van: [1.4, BLACK, BODY],
}
/** The three axes that mirror a part built for the left side of the car to the right side. */
export const RIGHT: [V3, V3, V3] = [
  [-1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
/** Turns a bare body into a car: cabin, mirrors, wipers, aerial, wheels. `turning`: the car somebody drives, which gets its wheels and its
 *  steering wheel later, as parts that move. `door`: where the left mirror meets the door. Returns where the wheels sit. */
export function equip(m: Mesh, glass: Mesh, kind: CarKind, detail: Detail, turning: boolean, door: V3): CarModel['wheels'] {
  const S = CARS[kind],
    C = cockpitOf(kind).wheel,
    // the outer face of the tyres stands a centimetre inside the arches
    x = S.W / 2 - 0.0125 - TYRES[kind].half,
    at = [S.base / 2, -S.base / 2].flatMap(f => [1, -1].map(s => ({ at: [s * x, -f, S.R] as V3, left: s > 0 })))
  if (detail) {
    const [tall, ...caps] = MIRRORS[kind],
      o = mirror(detail, tall, caps)
    place(m, o, door)
    place(m, o, [-door[0], door[1], door[2]], ...RIGHT)
  }
  if (detail >= 2) {
    const top = heights([m, glass], -S.cab[0] - 0.2, 0.2 - S.cab[3])
    fitWipers(m, glass, kind, detail)
    // the plain cars have a short rod at the edge of the roof, the others a fin a little farther in
    ;(['rod', 'fin'] as const).forEach((shape, i) => {
      const y = -mix(S.cab[1], S.cab[2], [0.93, 0.86][i]),
        z = top(0, y)
      m.wear = ONLY.trim[i]
      if (z) place(m, aerial(shape, detail), [0, y, z], ...turned('x', Math.atan2(z - top(0, y - 0.1), 0.1)))
      m.wear = ONLY.all
    })
    cabin(m, kind, detail, turning, (x, f) => top(x, -f) || Infinity)
    if (!turning) place(m, steeringWheel(C.r, detail), C.at, ...turned('x', C.lean))
  }
  if (!turning) fitWheels(m, at, S.R, kind, detail)
  return at
}
/** Looks up the highest surface at a place between `lo` and `hi` (y), 0 where there is none. What looks up is sorted into strips of 10 cm
 *  first, because the cabin asks for many places. */
function heights(meshes: readonly Mesh[], lo: number, hi: number): (x: number, y: number) => number {
  const strips: number[][] = Array.from({ length: Math.ceil((hi - lo) * 10) }, () => [])
  for (const { pos, idx, inds } of meshes)
    for (let i = 0; i < inds; i += 3) {
      const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3],
        [ax, ay, bx, by] = [pos[a] - pos[c], pos[a + 1] - pos[c + 1], pos[b] - pos[c], pos[b + 1] - pos[c + 1]],
        d = ax * by - ay * bx,
        y = pos[c + 1] - lo
      if (d < 1e-9) continue
      const last = Math.min(strips.length - 1, Math.floor((y + Math.max(0, ay, by)) * 10))
      for (let k = Math.max(0, Math.floor((y + Math.min(0, ay, by)) * 10)); k <= last; k++)
        strips[k].push(pos[c], pos[c + 1], pos[c + 2], ax / d, ay / d, pos[a + 2] - pos[c + 2], bx / d, by / d, pos[b + 2] - pos[c + 2])
    }
  return (x, y) => {
    let top = 0
    const l = strips[Math.floor((y - lo) * 10)] ?? []
    for (let i = 0; i < l.length; i += 9) {
      const [px, py] = [x - l[i], y - l[i + 1]],
        u = px * l[i + 7] - py * l[i + 6],
        v = l[i + 3] * py - l[i + 4] * px
      if (u >= 0 && v >= 0 && u + v <= 1) top = Math.max(top, l[i + 2] + u * l[i + 5] + v * l[i + 8])
    }
    return top
  }
}
/** Wheels and brake calipers of a parked car. The ones at y < 0 are the front wheels. */
function fitWheels(m: Mesh, at: readonly { at: V3; left: boolean }[], R: number, kind: CarKind, detail: Detail) {
  // from afar no brakes can be seen, and all four are the same
  const same = detail < 3 ? wheel(R, detail, kind) : null
  for (const front of [true, false]) {
    const w = same ?? wheel(R, detail, kind, front),
      { caliper } = brake(R, detail, front)
    for (const q of at)
      if (q.at[1] < 0 === front) {
        m.append(w, q.at, q.left ? 0 : Math.PI)
        if (caliper.inds) q.left ? place(m, caliper, q.at) : place(m, caliper, q.at, ...RIGHT)
      }
  }
}

/** Door mirror of the left side. Origin where its foot meets the door below the front corner of the window; x points away from the car, y to
 *  the rear, z up. It reaches 0.24 m out and 0.16 m up; `tall` stretches the housing upwards, for a van or an off-roader. `caps`: what the
 *  housing is painted with on the two trims. Only the better one has an indicator in it. */
export function mirror(detail: Detail, tall = 1, caps: [Paint, Paint] = [BODY, BODY]): Mesh {
  const m = part(),
    fine = detail === 3,
    n = fine ? 20 : 8,
    up = (z: number) => 0.024 + (z - 0.024) * tall,
    // Seen from behind: a flat outer end, softer towards the car, a level underside and a top that rises outwards. `k` shrinks it towards
    // the front, whose tip lies low and close to the car, so that the wind is led outwards. The outer end is swept back.
    at = (i: number, y: number, k: number): V3 => {
      const a = ((i + 0.5) / n) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a),
        x = spow(c, c > 0 ? 0.5 : 0.7),
        z = spow(s, 0.64) * (s > 0 ? 0.066 + 0.013 * x : 0.054)
      return [0.146 - 0.03 * (1 - k) + x * 0.092 * k, y + 0.016 * x * k, up(0.078 - 0.016 * (1 - k) + z * k)]
    },
    row = (y: number, k: number) => Array.from({ length: n }, (_, i) => at(i, y, k)),
    // the glass is turned and tilted for the eyes of the driver, who sits high in a van, and shows him the street behind the car
    look: V3 = [-0.37, 0.92, tall > 1.2 ? 0.15 : 0.07],
    /** Lower third of the housing, in black plastic. */ low = (c: number) => Math.sin(((c + 1) / n) * Math.PI * 2) < -0.3,
    /** Once for each paint the housing may have. */
    capped = (add: (p: Paint) => void) =>
      caps.forEach((p, i) => {
        const same = caps[0] === caps[1]
        m.wear = same ? ONLY.all : ONLY.trim[i]
        if (!same || !i) add(p)
        m.wear = ONLY.all
      })
  if (detail < 2) {
    // from afar a wedge whose lower inner corner is the foot
    const ends: V3[][] = [
      [
        [-0.02, 0.02, 0],
        [0.225, 0.055, 0.032],
        [0.235, 0.055, up(0.15)],
        [0.062, 0.03, up(0.14)],
      ],
      [
        [-0.02, -0.02, 0],
        [0.13, -0.05, 0.045],
        [0.14, -0.05, up(0.11)],
        [0.08, -0.055, up(0.11)],
      ],
    ]
    loft(m, ends, (_, c) => (c ? null : BLACK), { ring: true })
    capped(p => {
      loft(m, ends, (_, c) => (c ? p : null), { ring: true })
      m.face(ends[1], p)
    })
    m.face(ends[0].reverse(), GLASS, [], undefined, unit(look))
    return m
  }
  const rows = fine
      ? [
          row(0.044, 0.985),
          row(0.038, 1),
          row(0.006, 1),
          row(-0.026, 0.93),
          row(-0.048, 0.78),
          row(-0.062, 0.52),
          row(-0.067, 0.24),
          row(-0.068, 0),
        ]
      : [row(0.042, 1), row(-0.024, 0.94), row(-0.064, 0.45), row(-0.068, 0)],
    plastic = (r: number, c: number) => low(c) || (fine && !r)
  loft(m, rows, (r, c) => (plastic(r, c) ? BLACK : null), { ring: true, edge: 0.5 })
  capped(p => loft(m, rows, (r, c) => (plastic(r, c) ? null : p), { ring: true, edge: 0.5 }))
  // glass in its frame, set back a little
  if (fine) {
    loft(m, [row(0.044, 0.985), row(0.0445, 0.93), row(0.036, 0.9)], BLACK, { ring: true, out: [0, 1, 0], edge: 0.9 })
    // slightly bulging, as if cut out of a ball of 1.3 m
    const pane = row(0.0365, 0.9),
      c = [0, 1, 2].map(j => pane.reduce((a, p) => a + p[j] / n, 0)) as unknown as V3
    loft(m, [pane, pane.map(() => c)], GLASS, {
      ring: true,
      out: [0, 1, 0],
      normal: (r, i) => (r ? unit(look) : unit([look[0] + (pane[i][0] - c[0]) / 1.3, look[1], look[2] + (pane[i][2] - c[2]) / 1.3])),
    })
  } else m.face(row(0.042, 1).reverse(), GLASS, [], undefined, unit(look))
  if (fine) {
    // indicator: a slim strip from the front around the outer end, just above the black part
    const edge = (lift: number) =>
      [0.3, 0.52, 0.72, 0.88, 0.97, 1].map((k, i): V3 => {
        const y = [-0.0655, -0.0608, -0.0515, -0.033, -0.015, 0.008][i],
          x = 0.146 - 0.03 * (1 - k) + 0.092 * k
        return [x + 0.0012, y + 0.016 * k - 0.0012, up(0.062 - 0.008 * (1 - k)) + lift]
      })
    m.wear = ONLY.trim[1]
    loft(m, [edge(-0.003), edge(0.003)], LENS, { out: [0.7, -1, 0] })
    m.wear = ONLY.all
  }
  // foot: from the door to the underside
  const sec = (x: number, y: number, z: number, w: number, h: number, q = fine ? 8 : 4) =>
    Array.from({ length: q }, (_, i): V3 => {
      const a = ((i + 0.5) / q) * Math.PI * 2
      return [x, y + spow(Math.cos(a), 0.7) * w, z + spow(Math.sin(a), 0.7) * h]
    })
  loft(
    m,
    fine
      ? [
          sec(-0.03, 0, 0.004, 0.058, 0.026),
          sec(0.02, -0.004, 0.007, 0.044, 0.017),
          sec(0.07, -0.008, 0.022, 0.036, 0.015),
          sec(0.12, -0.01, 0.036, 0.03, 0.012),
        ]
      : [sec(-0.03, 0, 0.004, 0.05, 0.02), sec(0.1, -0.008, 0.03, 0.03, 0.014)],
    BLACK,
    { ring: true },
  )
  return m
}

/** Windscreen wiper at rest. It lies on a pane that is the x–y plane here: origin at the pivot, x along the blade, y up the pane, z off the
 *  glass. `arm` is the way from the pivot to the middle of the blade, `blade` its length. */
export function wiper(arm: number, blade: number, detail: Detail): Mesh {
  const m = part(),
    fine = detail === 3,
    rise = 0.045,
    // the blade follows the bow of the pane, so it needs some joints
    ends = fine ? [0, 0.05, 0.35, 0.65, 0.95, 1] : [0, 0.35, 0.65, 1]
  loft(
    m,
    ends.map(t => {
      const k = t === 0 || t === 1 ? 0.55 : 1,
        // a lip of rubber on the glass and a low spoiler above it
        l: V2[] = fine
          ? [
              [0, 0],
              [-0.008 * k, 0.007],
              [0.002, 0.007 + 0.009 * k],
              [0.007 * k, 0.006],
            ]
          : [
              [-0.009, 0.002],
              [0.006, 0.014],
            ]
      return l.map(([y, z]): V3 => [arm + (t - 0.5) * blade, rise + y, z])
    }),
    RUBBER,
    fine ? { ring: true, edge: 0.8 } : { out: [0, -1, 1] },
  )
  // arm: thick at the pivot, thin and flat at the blade
  const l = Math.hypot(arm, rise),
    [ax, ay] = [arm / l, rise / l],
    sec = (t: number, w: number, z0: number, z1: number): V3[] =>
      (fine
        ? [
            [-w, z0],
            [-w * 0.7, z1],
            [w * 0.7, z1],
            [w, z0],
          ]
        : [
            [-w, z1],
            [w, z1],
          ]
      ).map(([s, z]) => [t * arm - ay * s, t * rise + ax * s, z])
  loft(m, [sec(0, 0.011, 0.004, 0.022), sec(1, 0.005, 0.017, 0.023)], BLACK, fine ? { ring: true, edge: 0.8 } : { out: [0, 0, 1] })
  if (!fine) return m
  const F = new Face([0, 0, 0], [0, 0, 1], [1, 0, 0]),
    round = (r: number, z: number) =>
      Array.from({ length: 6 }, (_, i) => F.at(r * Math.cos((i * Math.PI) / 3), r * Math.sin((i * Math.PI) / 3), z))
  loft(m, [round(0.015, 0), round(0.013, 0.023), round(0, 0.028)], BLACK, { ring: true })
  F.block(m, arm - 0.024, rise - 0.008, arm + 0.024, rise + 0.008, 0.01, 0.024, BLACK)
  return m
}
/** Both wipers on the windscreen, bent to its bow. The windscreen is looked up in the mesh of the panes: what has its tint, looks forwards
 *  and upwards and lies above the bonnet. The wipers point to the passenger's side, so that they clear the driver's half. */
export function fitWipers(m: Mesh, glass: Mesh, kind: CarKind, detail: Detail) {
  const p = (i: number): V3 => [glass.pos[i * 3], glass.pos[i * 3 + 1], glass.pos[i * 3 + 2]],
    pane: V3[][] = [],
    tint = rgb(PANE.windscreen)[0]
  for (let i = 0; i < glass.inds; i += 3) {
    if (glass.col[glass.idx[i] * 4] !== tint) continue
    const t = [p(glass.idx[i]), p(glass.idx[i + 1]), p(glass.idx[i + 2])],
      n = unit(cross(sub(t[1], t[0]), sub(t[2], t[0])))
    if (n[1] < -0.2 && n[2] > 0.2 && t.every(q => q[2] > CARS[kind].z[1] - 0.15)) pane.push(t)
  }
  /** The pane cut from bottom to top, `x` to the left of the middle. */
  const cuts = new Map<number, V3[]>(),
    cut = (x: number) => {
      const known = cuts.get(x)
      if (known) return known
      const line: V3[] = []
      for (const t of pane)
        t.forEach((a, i) => {
          const b = t[(i + 1) % 3]
          if (a[0] > x !== b[0] > x) line.push(add(a, sub(b, a), (x - a[0]) / (b[0] - a[0])))
        })
      line.sort((a, b) => a[2] - b[2])
      cuts.set(x, line)
      return line
    },
    /** The place that lies `up` metres above the lower edge there, measured on the glass. */
    at = (x: number, up: number): V3 => {
      const l = cut(x)
      let i = 1,
        way = 0
      for (; i < l.length - 1; i++) {
        const d = Math.hypot(...sub(l[i], l[i - 1]))
        if (way + d > up && d > 1e-6) break
        way += d
      }
      return add(l[i - 1], unit(sub(l[i], l[i - 1])), up - way)
    }
  // as wide as the pane is at its foot
  let half = 0.8
  while (half > 0.4 && cut(half).length < 2) half -= 0.01
  if (cut(half).length < 2) return // no windscreen, no wipers
  for (const x0 of [half - 0.1, half * 0.05 - 0.1]) {
    const w = wiper(half * 0.45, half * 0.77, detail)
    for (let i = 0; i < w.verts; i++) {
      const [x, y, z] = [x0 - w.pos[i * 3], 0.02 + w.pos[i * 3 + 1], w.pos[i * 3 + 2]],
        o = at(x, y),
        X = unit(sub(at(x - 0.01, y), at(x + 0.01, y))),
        Y = unit(sub(at(x, y + 0.02), o)),
        Z = unit(cross(Y, X)),
        n = [0, 1, 2].map(k => X[k] * w.nor[i * 4] + Y[k] * w.nor[i * 4 + 1] + Z[k] * w.nor[i * 4 + 2]) as unknown as V3,
        l = 127 / Math.hypot(...n)
      for (let k = 0; k < 3; k++) {
        w.pos[i * 3 + k] = o[k] + Z[k] * z
        w.nor[i * 4 + k] = Math.round(n[k] * l)
      }
    }
    // seen from outside the blades point to the left, which turns the triangles over
    for (let i = 0; i < w.inds; i += 3) [w.idx[i + 1], w.idx[i + 2]] = [w.idx[i + 2], w.idx[i + 1]]
    place(m, w)
  }
}

/** Aerial on the roof: a short rod that leans back, or a fin. Origin on the roof, y to the rear, z up. */
export function aerial(kind: 'rod' | 'fin', detail: Detail): Mesh {
  const m = part(),
    fine = detail === 3
  if (kind === 'fin') {
    // a foot that hugs the roof, and a blade that rises from it in a hollow curve and is cut off steeply at the rear
    const rows: [y: number, foot: number, blade: number, h: number][] = fine
        ? [
            [-0.092, 0.002, 0.001, 0.002],
            [-0.07, 0.016, 0.0045, 0.008],
            [-0.035, 0.026, 0.008, 0.0165],
            [0.004, 0.03, 0.0095, 0.032],
            [0.036, 0.03, 0.0085, 0.05],
            [0.056, 0.027, 0.0065, 0.0585],
            [0.068, 0.022, 0.003, 0.0595],
            [0.0745, 0.011, 0.001, 0.004],
          ]
        : [
            [-0.09, 0.004, 0.001, 0.002],
            [0.0, 0.03, 0.01, 0.03],
            [0.062, 0.024, 0.005, 0.059],
            [0.074, 0.011, 0.001, 0.004],
          ],
      sec = ([y, w, b, h]: (typeof rows)[number]): V3[] => {
        const half: V2[] = fine
          ? [
              [0, h],
              [b * 0.6, h * 0.965],
              [b, h * 0.7],
              [b * 1.5, h * 0.3 + 0.002],
              [w * 0.75, Math.min(0.0075, h * 0.5)],
              [w, -0.003],
            ]
          : [
              [0, h],
              [b * 1.4, h * 0.3],
              [w, -0.003],
            ]
        return [
          ...half
            .slice(1)
            .reverse()
            .map(([x, z]): V3 => [-x, y, z]),
          ...half.map(([x, z]): V3 => [x, y, z]),
        ]
      }
    loft(m, rows.map(sec), BODY, { out: [0, 0, 1], edge: 0.7 })
    return m
  }
  const n = fine ? 8 : 4,
    dir: V2 = [0.8, 0.6],
    ring = (t: number, r: number): V3[] =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2
        return [r * Math.cos(a), dir[0] * t - r * Math.sin(a) * dir[1], dir[1] * t + r * Math.sin(a) * dir[0]]
      })
  const base = (r: number, z: number, y = 0): V3[] =>
    Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * Math.PI * 2), y + r * 1.5 * Math.sin((i / n) * Math.PI * 2), z])
  if (fine) loft(m, [base(0.022, -0.004), base(0.018, 0.008), base(0.008, 0.016, 0.008)], BLACK, { ring: true })
  loft(
    m,
    fine
      ? [ring(0, 0.0065), ring(0.03, 0.0055), ring(0.19, 0.0032), ring(0.2, 0.0042), ring(0.205, 0)]
      : [ring(0, 0.006), ring(0.2, 0.004)],
    BLACK,
    { ring: true },
  )
  return m
}

/** End of an exhaust pipe, round or oval. Origin in the middle of the opening, y to the rear, x to the left; it reaches 0.09 m forwards. */
export function exhaust(kind: 'round' | 'oval', detail: Detail): Mesh {
  const m = part(),
    ring = (y: number, d = 0) => pipe(kind, d, detail === 3 ? 12 : 6).map(([x, z]): V3 => [x, y, z])
  if (detail < 3) {
    loft(m, [ring(-0.1), ring(0)], STEEL, { ring: true })
    m.face(ring(-0.002).reverse(), HOLE, [], undefined, [0, 0.8, -0.6])
    return m
  }
  loft(m, [ring(-0.09), ring(-0.002), ring(0, 0.001), ring(-0.002, 0.003)], STEEL, { ring: true, edge: 0.5 })
  // the first centimetres of the inside catch some light, further in it is black
  const end = ring(-0.06, 0.005)
  loft(m, [ring(-0.002, 0.003), ring(-0.03, 0.005), end], row => (row ? DARK : SOOT), { ring: true, out: [0, 1, 0] })
  m.face(end.reverse(), HOLE, [], undefined, [0, 0.8, -0.6])
  return m
}
/** Outline of a pipe, x and z, `d` metres inside its outer edge. */
export function pipe(kind: 'round' | 'oval', d = 0, n = 12): V2[] {
  const [w, h] = kind === 'round' ? [0.034, 0.034] : [0.045, 0.028]
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    return [spow(Math.cos(a), kind === 'oval' ? 0.8 : 1) * (w - d), Math.sin(a) * (h - d)]
  })
}

/** Lid over the thread for the tow hook: a plate in the car's colour with a dark joint around it. Origin on the bumper, which looks to +y. */
export function towCover(detail: Detail): Mesh {
  const m = part(),
    F = new Face([0, 0, 0], [0, 1, 0]),
    turns = detail === 3 ? [0, 0.5, 1] : [0.5],
    out = (w: number, h: number, r: number, d: number) =>
      [0, 1, 2, 3].flatMap(q =>
        turns.map(i => {
          const a = ((q + i) * Math.PI) / 2,
            sx = q === 0 || q === 3 ? 1 : -1,
            sz = q < 2 ? 1 : -1
          return F.at(sx * (w - r) + r * Math.cos(a), sz * (h - r) + r * Math.sin(a), d)
        }),
      )
  m.face(out(0.0295, 0.0245, 0.0125, 0.0005), GLOSS)
  m.face(out(0.0265, 0.0215, 0.01, 0.0011), BODY)
  return m
}
