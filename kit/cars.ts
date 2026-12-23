// Parametric cars. A body is one skin wrapped around the plan outline, plus bonnet, cabin and wheels.
// Cars are modelled facing south (−y) with the origin on the ground between the axles. `f` below always means "metres forward".
import { cross, Mesh, sub, unit, type Paint, type V3 } from './mesh.ts'
import { box, Face, lathe, random, tube } from './shapes.ts'

export const CAR_KINDS = ['hatch', 'small', 'estate', 'saloon', 'suv', 'van'] as const
export type CarKind = (typeof CAR_KINDS)[number]
export type CarShape = {
  L: number
  W: number
  H: number
  /** Wheelbase, front overhang, tyre radius, ground clearance. */ base: number
  nose: number
  R: number
  clear: number
  /** Heights of the skin's upper edge: at the nose, at the windscreen, at the rear. */ z: [number, number, number]
  /** Cabin: windscreen foot and head, rear window head and foot, measured forward from the middle. */ cab: [number, number, number, number]
  /** Bootlid of a saloon: its length, 0 for everything with a tailgate. */ boot: number
  lean: number
  rails?: boolean
  cladding?: boolean
  /** Door edges, front to back. */ doors: number[]
  seat: number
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
    z: [0.7, 0.95, 0.99],
    cab: [0.94, 0.16, -1.42, -1.86],
    boot: 0,
    lean: 0.2,
    doors: [0.8, -0.3, -1.12],
    seat: 0.08,
  },
  small: {
    L: 3.6,
    W: 1.64,
    H: 1.49,
    base: 2.42,
    nose: 0.66,
    R: 0.29,
    clear: 0.17,
    z: [0.72, 0.98, 1.0],
    cab: [0.86, 0.16, -1.28, -1.56],
    boot: 0,
    lean: 0.16,
    doors: [0.72, -0.44],
    seat: 0.04,
  },
  estate: {
    L: 4.68,
    W: 1.82,
    H: 1.48,
    base: 2.72,
    nose: 0.89,
    R: 0.325,
    clear: 0.16,
    z: [0.7, 0.95, 1.0],
    cab: [0.96, 0.16, -1.86, -2.14],
    boot: 0,
    lean: 0.2,
    rails: true,
    doors: [0.82, -0.3, -1.2],
    seat: 0.08,
  },
  saloon: {
    L: 4.72,
    W: 1.84,
    H: 1.43,
    base: 2.8,
    nose: 0.83,
    R: 0.325,
    clear: 0.15,
    z: [0.68, 0.94, 1.02],
    cab: [0.98, 0.16, -1.1, -1.74],
    boot: 0.5,
    lean: 0.2,
    doors: [0.84, -0.3, -1.2],
    seat: 0.08,
  },
  suv: {
    L: 4.46,
    W: 1.85,
    H: 1.66,
    base: 2.66,
    nose: 0.87,
    R: 0.355,
    clear: 0.22,
    z: [0.86, 1.1, 1.14],
    cab: [0.98, 0.26, -1.44, -1.82],
    boot: 0,
    lean: 0.18,
    rails: true,
    cladding: true,
    doors: [0.82, -0.3, -1.14],
    seat: 0.2,
  },
  van: {
    L: 4.98,
    W: 1.92,
    H: 1.96,
    base: 3.0,
    nose: 0.92,
    R: 0.34,
    clear: 0.2,
    z: [0.86, 1.12, 1.12],
    cab: [1.62, 0.72, -2.24, -2.42],
    boot: 0,
    lean: 0.2,
    doors: [1.5, 0.42, -0.62],
    seat: 0.24,
  },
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
/** Kind, colour and number plate of a parked car, from its seed. */
export function carOf(seed: number) {
  const r = random(`car${seed}`),
    kind = r.weighted<CarKind>([
      ['hatch', 34],
      ['small', 17],
      ['estate', 20],
      ['saloon', 8],
      ['suv', 16],
      ['van', 5],
    ])
  return { kind, paint: r.weighted(CAR_PAINTS), plate: Math.floor(r() * 32) }
}

const RUBBER: Paint = { mat: 'paint', tint: '#1a1b1c' },
  PLASTIC: Paint = { mat: 'paint', tint: '#232527' },
  BODY: Paint = { mat: 'lacquer', tint: '#ffffff' },
  CHROME: Paint = { mat: 'lacquer', tint: '#b9c0c4' },
  TINTED: Paint = { mat: 'lacquer', tint: '#14191c' },
  ALLOY: Paint = { mat: 'lacquer', tint: '#a3a8ab' },
  SEAT: Paint = { mat: 'plain', tint: '#2a2b2d' }
const ss = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  },
  mix = (a: number, b: number, t: number) => a + (b - a) * t
type Cell = Paint | null | 'glass'

/** Curved sheet with a material per cell. `at` must be smooth; normals come from its neighbours. */
function skin(
  m: Mesh,
  glass: Mesh,
  us: number[],
  vs: number[],
  at: (u: number, v: number) => V3,
  paint: (u: number, v: number) => Cell,
  flip: boolean,
  normal?: (u: number, v: number) => V3,
) {
  const E = 1e-3,
    N =
      normal ??
      ((u: number, v: number): V3 => {
        const n = unit(cross(sub(at(u + E, v), at(u - E, v)), sub(at(u, v + E), at(u, v - E))))
        return flip ? [-n[0], -n[1], -n[2]] : n
      })
  const seen = new Map<string, number>()
  for (let j = 0; j + 1 < vs.length; j++)
    for (let i = 0; i + 1 < us.length; i++) {
      const c = paint((us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2)
      if (!c) continue
      const t = c === 'glass' ? glass : m,
        p: Paint = c === 'glass' ? 'plain' : c,
        key = c === 'glass' ? 'g' : JSON.stringify(c)
      const q = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ].map(([a, b]) => {
        const k = `${key}${a},${b}`
        let id = seen.get(k)
        if (id === undefined) {
          t.paint(p)
          const o = at(us[a], vs[b]),
            n = N(us[a], vs[b])
          id = t.vert(o[0], o[1], o[2], n[0], n[1], n[2], o[1], o[2])
          seen.set(k, id)
        }
        return id
      })
      if (flip) {
        t.tri(q[0], q[2], q[1])
        t.tri(q[0], q[3], q[2])
      } else {
        t.tri(q[0], q[1], q[2])
        t.tri(q[0], q[2], q[3])
      }
    }
}
const span = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
const sorted = (l: number[]) => [...l].sort((a, b) => a - b).filter((v, i, o) => !i || v - o[i - 1] > 1e-3)

/** One wheel standing upright, axle along x, outer face towards +x. Origin at the hub. */
export function wheel(R: number, detail: 0 | 1 | 2, seed = 0): Mesh {
  const m = new Mesh(),
    n = detail === 2 ? 22 : detail ? 12 : 8,
    w = 0.105
  m.solid = false
  const q = new Mesh()
  q.solid = false // lathe turns around z: build lying down, then stand it up
  lathe(
    q,
    [0, 0, 0],
    detail === 2
      ? [
          [R * 0.68, -w],
          [R * 0.93, -w],
          [R, -w * 0.72],
          [R, w * 0.72],
          [R * 0.93, w],
          [R * 0.69, w * 1.02],
        ]
      : [
          [R * 0.66, -w],
          [R, -w * 0.7],
          [R, w * 0.7],
          [R * 0.68, w],
        ],
    n,
    RUBBER,
  )
  if (detail === 2) {
    const r = random(seed),
      k = r.pick([5, 5, 7, 10]),
      r0 = R * 0.68
    lathe(
      q,
      [0, 0, 0],
      [
        [r0, w * 1.02],
        [r0 * 0.95, w * 0.9],
        [r0 * 0.93, -w * 0.5],
      ],
      n,
      ALLOY,
    )
    lathe(
      q,
      [0, 0, 0],
      [
        [r0 * 0.93, -w * 0.3],
        [0, -w * 0.3],
      ],
      14,
      { mat: 'paint', tint: '#0e0f10' },
    )
    lathe(
      q,
      [0, 0, 0],
      [
        [r0 * 0.62, -w * 0.1],
        [0, -w * 0.1],
      ],
      14,
      { mat: 'metal', tint: '#5d6163' },
    )
    q.paint(ALLOY)
    for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a),
        h = k > 7 ? 0.017 : 0.034,
        p = (d: number, e: number, z: number): V3 => [c * d - s * e, s * d + c * e, z],
        hub = r0 * 0.16,
        end = r0 * 0.96
      q.face([p(hub, -h * 1.15, w * 0.62), p(end, -h, w * 0.92), p(end, h, w * 0.92), p(hub, h * 1.15, w * 0.62)])
      q.face([p(hub, h * 1.15, w * 0.62), p(end, h, w * 0.92), p(end, h, w * 0.3), p(hub, h * 1.15, 0)])
      q.face([p(end, -h, w * 0.92), p(hub, -h * 1.15, w * 0.62), p(hub, -h * 1.15, 0), p(end, -h, w * 0.3)])
    }
    lathe(
      q,
      [0, 0, 0],
      [
        [r0 * 0.22, w * 0.4],
        [r0 * 0.22, w * 0.66],
        [r0 * 0.16, w * 0.74],
        [0, w * 0.74],
      ],
      10,
      ALLOY,
    )
  } else
    lathe(
      q,
      [0, 0, 0],
      [
        [R * 0.68, w],
        [R * 0.6, w * 0.7],
        [0, w * 0.55],
      ],
      n,
      { mat: 'lacquer', tint: '#6f7476' },
    )
  for (let i = 0; i < q.verts; i++) {
    const [x, y, z] = [q.pos[i * 3], q.pos[i * 3 + 1], q.pos[i * 3 + 2]],
      [a, b, c] = [q.nor[i * 4], q.nor[i * 4 + 1], q.nor[i * 4 + 2]]
    q.pos[i * 3] = z
    q.pos[i * 3 + 1] = x
    q.pos[i * 3 + 2] = y
    q.nor[i * 4] = c
    q.nor[i * 4 + 1] = a
    q.nor[i * 4 + 2] = b
  }
  m.append(q)
  return m
}

export type CarModel = {
  body: Mesh
  glass: Mesh
  wheels: { at: V3; left: boolean }[]
  shape: CarShape
  /** Middle of the number plates, front and rear. */ plates: [V3, V3]
  eye: V3
}
/** `wheels`: attach them to the body (parked cars) or leave them out (the one being driven). */
export function carModel(kind: CarKind, detail: 0 | 1 | 2, wheels = true): CarModel {
  const S = CARS[kind],
    m = new Mesh(),
    glass = new Mesh(),
    w = S.W / 2,
    F = S.base / 2 + S.nose,
    B = F - S.L,
    ax = [S.base / 2, -S.base / 2],
    fine = detail === 2
  m.solid = glass.solid = false
  const bf = kind === 'van' ? 0.42 : 0.56,
    br = 0.36,
    side0 = F - bf,
    side1 = B + br,
    arch = S.R + (fine ? 0.055 : 0.05),
    belt = S.z[1],
    low = S.clear
  // plan outline, u: 0 front middle … 1 front corner … 2 rear corner … 3 rear middle
  const plan = (u: number): [number, number] => {
    if (u <= 1) {
      const a = (Math.max(-1, u) * Math.PI) / 2,
        s = Math.sin(a),
        c = Math.cos(a)
      return [w * Math.sign(s) * Math.abs(s) ** 0.62, side0 + bf * Math.max(0, c) ** 0.6]
    }
    if (u <= 2) {
      const f = mix(side0, side1, u - 1)
      return [w * (1 - 0.01 * (2 * (u - 1) - 1) ** 2 + 0.01), f]
    }
    const a = ((3 - u) * Math.PI) / 2,
      s = Math.sin(a),
      c = Math.cos(a)
    return [w * Math.sign(s) * Math.abs(s) ** 0.5, side1 - br * Math.max(0, c) ** 0.5]
  }
  const uOf = (f: number) => 1 + (side0 - f) / (side0 - side1)
  const topAt = (f: number) =>
    f > S.cab[0] ? mix(S.z[1], S.z[0], ((f - S.cab[0]) / (F - S.cab[0])) ** 1.7) : mix(S.z[1], S.z[2], (S.cab[0] - f) / (S.cab[0] - B))
  const inward = (z: number) =>
    0.06 * ss(low + 0.16, low, z) + 0.05 * Math.max(0, (z - 0.55 * belt) / (0.45 * belt)) ** 2 + 0.008 * ss(belt * 0.74, belt * 0.77, z)
  const P = (u: number, z: number, s = 1): V3 => {
    const [x, f] = plan(u),
      e = 0.01,
      a = plan(u - e),
      b = plan(u + e),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = -(b[1] - a[1]) / l,
      nf = (b[0] - a[0]) / l,
      d = inward(z)
    const nose = u < 1 ? Math.cos((Math.max(0, u) * Math.PI) / 2) : 0,
      tail = u > 2 ? Math.cos(((3 - Math.min(3, u)) * Math.PI) / 2) : 0,
      back =
        nose * (S.lean * ss(belt * 0.5, belt * 0.95, z) ** 1.4 + 0.05 * ss(0.34, 0.2, z)) +
        tail * -(0.07 * ss(belt * 0.62, belt * 1.02, z) + 0.04 * ss(0.36, 0.22, z))
    return [s * (x - nx * d), -(f - nf * d - back), z]
  }
  const lowAt = (u: number) => {
    const f = plan(u)[1]
    if (u <= 0.5 || u >= 2.5) return low + 0.03
    for (const a of ax) {
      const d = Math.abs(f - a)
      if (d < arch) return Math.max(low, S.R + Math.sqrt(arch * arch - d * d))
    }
    return low
  }
  const us = sorted([
    ...(fine ? span(0, 1, 10) : detail ? span(0, 1, 5) : [0, 0.5, 1]),
    0.3,
    0.62,
    ...(fine ? [0.18, 0.9, 2.1, 2.32] : []),
    ...(detail
      ? ax.flatMap(a => span(-1, 1, fine ? 10 : 6).map(k => uOf(a + arch * Math.sin((k * Math.PI) / 2))))
      : ax.flatMap(a => [uOf(a + arch), uOf(a), uOf(a - arch)])),
    1,
    2,
    uOf(0),
    ...(fine ? span(2, 3, 10) : detail ? span(2, 3, 5) : [2, 2.5, 3]),
  ])
  const lampZ: [number, number] = [belt * (kind === 'van' ? 0.66 : 0.64), belt * (kind === 'van' ? 0.82 : 0.75)],
    tailZ: [number, number] =
      kind === 'van' || kind === 'estate' || kind === 'suv' ? [belt * 0.74, belt * 0.985] : [belt * 0.72, belt * 0.9]
  const zs = sorted([
    ...(fine ? [0, 0.1, 0.2, 0.3, 0.42, 0.56] : detail ? [0, 0.2, 0.46] : [0, 0.4]).map(k => mix(low, belt, k)),
    lampZ[0],
    lampZ[1],
    ...(fine ? [mix(lampZ[0], lampZ[1], 0.22), belt * 0.755, tailZ[0], mix(tailZ[0], tailZ[1], 0.45), belt * 0.95] : [tailZ[0]]),
    belt,
  ])
  const vs = zs.map(z => (z - low) / (belt - low)),
    dark = (z: number) => z < low + (S.cladding ? 0.2 : 0.07)
  const paintAt = (u: number, v: number): Cell => {
    const z = mix(low, belt, v),
      [x, f] = plan(u)
    if (u < 1) {
      if (z > lampZ[0] && z < lampZ[1] && x > w * 0.6)
        return z < mix(lampZ[0], lampZ[1], 0.22) ? { mat: 'glow', tint: '#eef2f4', k: 0.8 } : u > 0.55 && u < 0.95 ? CHROME : TINTED
      if (z > belt * 0.5 && z < lampZ[1] - 0.02 && x < w * 0.52) return PLASTIC
      if (z < belt * 0.4 && z > low + 0.06 && x < w * 0.7) return PLASTIC
    }
    if (u > 2 && z > tailZ[0] && z < tailZ[1] && x > w * 0.62)
      return z < mix(tailZ[0], tailZ[1], 0.45) && fine ? { mat: 'lacquer', tint: '#5e0d0c' } : { mat: 'lacquer', tint: '#8c1512' }
    if (dark(z)) return PLASTIC
    if (S.cladding && ax.some(a => Math.hypot(f - a, z - S.R) < arch + 0.055)) return PLASTIC
    return BODY
  }
  const zAt = (u: number, v: number) => {
    const lo = lowAt(u),
      hi = topAt(plan(u)[1]),
      z = mix(low, belt, v)
    return Math.max(lo + (hi - lo) * v * (lo > low + 0.05 ? 1 : 0), Math.min(1, v) >= 1 ? hi : Math.min(z, hi - (1 - v) * 0.02), lo)
  }
  for (const s of [1, -1]) {
    skin(
      m,
      glass,
      us,
      vs,
      (u, v) => P(u, zAt(u, v), s),
      paintAt,
      s < 0,
      (u, v) => {
        const z = zAt(u, v),
          e = 0.012,
          a = sub(P(u + e, z, s), P(u - e, z, s)),
          b = sub(P(u, z + 0.02, s), P(u, z - 0.02, s)),
          n = unit(cross(a, b))
        return s < 0 ? [-n[0], -n[1], -n[2]] : n
      },
    )
    if (detail)
      for (const a of ax) {
        // wheel housings
        const pts = span(-1, 1, fine ? 10 : 6).map(k => {
          const u = uOf(a + arch * Math.sin((k * Math.PI) / 2))
          return P(u, Math.max(lowAt(u), low), s)
        })
        m.paint({ mat: 'paint', tint: '#0c0d0d' })
        for (let i = 0; i + 1 < pts.length; i++) {
          const p = pts[i],
            q = pts[i + 1],
            In = (o: V3): V3 => [o[0] - s * 0.3, o[1], o[2]]
          m.face(s > 0 ? [p, q, In(q), In(p)] : [q, p, In(p), In(q)])
        }
        m.face((s > 0 ? pts : [...pts].reverse()).map(o => [o[0] - s * 0.3, o[1], o[2]] as V3))
      }
  }
  // floor, so nobody looks through the car
  m.face(
    [
      [-w * 0.9, -B - 0.1, low + 0.04],
      [w * 0.9, -B - 0.1, low + 0.04],
      [w * 0.9, -F + 0.3, low + 0.04],
      [-w * 0.9, -F + 0.3, low + 0.04],
    ]
      .map(q => [q[0], q[1], q[2]] as V3)
      .reverse(),
    { mat: 'paint', tint: '#101111' },
  )
  // bonnet, and the bootlid of a saloon
  const lid = (u0: number, u1: number, n: number, crown: number) => {
    const rows = span(u0, u1, n),
      cols = fine ? 8 : detail ? 4 : 2
    skin(
      m,
      glass,
      span(-1, 1, cols),
      rows,
      (k, u) => {
        const q = P(u, topAt(plan(u)[1])),
          z = q[2] + crown * (1 - k * k) * Math.min(1, Math.abs(q[0]) / (w * 0.6)) - (fine ? 0.0 : 0)
        return [q[0] * k, q[1], z]
      },
      () => BODY,
      true,
      (k, u) => {
        const q0 = P(u - 0.03, topAt(plan(u - 0.03)[1])),
          q1 = P(u + 0.03, topAt(plan(u + 0.03)[1])),
          sl = (q1[2] - q0[2]) / Math.max(0.02, Math.abs(q1[1] - q0[1]))
        return unit([((k * crown * 1.6) / w) * 1.2, (u0 < 1 ? -1 : 1) * Math.abs(sl) * 0.8, 1])
      },
    )
  }
  lid(uOf(S.cab[0] - 0.05), 0, fine ? 14 : detail ? 7 : 3, 0.045)
  lid(3, uOf(S.cab[3] + 0.06), fine ? 9 : detail ? 5 : 2, 0.02)
  // cabin
  const hw = w - inward(belt) - 0.03,
    zr = (k: number) => S.H - 0.035 - 0.05 * Math.abs((k - 0.38) / 0.62) ** 2.2,
    rw = w * (kind === 'van' ? 0.84 : 0.735),
    [c0, c1, c2, c3] = S.cab,
    tt = (f: number) => topAt(f) - 0.004
  const G = (u: number, v: number, s = 1): V3 => {
    const f = mix(mix(c0, c3, u), mix(c1, c2, u), v),
      x = mix(hw, rw, v ** 1.15) + 0.025 * Math.sin(Math.PI * v)
    return [s * x, -f, mix(tt(mix(c0, c3, u)), zr(u), v)]
  }
  const split = S.doors.length > 2 ? (S.doors[0] > 1.2 ? [0.3, 0.56] : [0.5]) : [0.56],
    cp = kind === 'estate' || kind === 'van' ? 0.95 : kind === 'suv' ? 0.9 : kind === 'saloon' ? 0.87 : 0.84,
    extra = kind === 'estate' || kind === 'suv' ? [0.74] : []
  const su = sorted([
      0,
      0.045,
      ...split.flatMap(k => [k - 0.016, k + 0.016]),
      ...extra.flatMap(k => [k - 0.012, k + 0.012]),
      cp,
      1,
      ...(fine ? [0.2, 0.35, 0.65] : []),
    ]),
    sv = fine ? [0, 0.055, 0.3, 0.6, 0.9, 0.945, 1] : detail ? [0, 0.06, 0.92, 1] : [0, 1]
  const G2: Cell = fine ? 'glass' : TINTED
  for (const s of [1, -1])
    skin(
      m,
      glass,
      su,
      sv,
      (u, v) => G(u, v, s),
      (u, v) => {
        if (!detail) return TINTED
        if (v > 0.93 || u < 0.045 || u > cp) return BODY
        if (v < 0.055 || v > 0.9 || split.some(k => Math.abs(u - k) < 0.016) || extra.some(k => Math.abs(u - k) < 0.012)) return RUBBER
        if (kind === 'van' && u > 0.56 && fine === false) return TINTED
        return G2
      },
      s < 0,
    )
  const front = (k: number, v: number): V3 => {
    const x = mix(hw, rw, v ** 1.15) + 0.025 * Math.sin(Math.PI * v)
    return [x * k, -(mix(c0, c1, v) + mix(0.16, 0.08, v) * (1 - k * k)), mix(tt(c0) + 0.03 * (1 - k * k), zr(0) + 0.02 * (1 - k * k), v)]
  }
  const rear = (k: number, v: number): V3 => {
    const x = mix(hw, rw, v ** 1.15) + 0.025 * Math.sin(Math.PI * v)
    return [x * k, -(mix(c3, c2, v) - mix(0.08, 0.05, v) * (1 - k * k)), mix(tt(c3) + 0.015 * (1 - k * k), zr(1) + 0.02 * (1 - k * k), v)]
  }
  const ks = fine ? [-1, -0.93, -0.6, -0.3, 0, 0.3, 0.6, 0.93, 1] : detail ? [-1, -0.9, 0, 0.9, 1] : [-1, 1],
    fv = fine ? [0, 0.05, 0.35, 0.65, 0.94, 1] : detail ? [0, 0.06, 0.93, 1] : [0, 1],
    frame = (k: number, v: number): Cell => (!detail ? TINTED : Math.abs(k) > 0.9 || v > 0.93 ? BODY : v < 0.05 ? RUBBER : G2)
  skin(m, glass, ks, fv, front, frame, false)
  skin(m, glass, ks, fv, rear, frame, true)
  // roof
  const rn = fine ? 9 : detail ? 5 : 2
  skin(
    m,
    glass,
    fine ? span(-1, 1, 8) : detail ? span(-1, 1, 4) : [-1, 0, 1],
    span(0, 1, rn),
    (k, u) => {
      const f = mix(c1, c2, u) + (u < 0.5 ? 0.08 * (1 - 2 * u) : -0.05 * (2 * u - 1)) * (1 - k * k)
      return [k * (rw + 0), -f, zr(u) + 0.035 * (1 - k * k) * (1 - 0.4 * Math.abs(2 * u - 1))]
    },
    () => BODY,
    false,
    (k, u) => unit([k * 0.16, (u - 0.38) * 0.22, 1]),
  )
  const plates: [V3, V3] = [
    [0, P(0, belt * 0.47)[1] - 0.012, belt * 0.47],
    [0, P(3, belt * (kind === 'van' || kind === 'suv' ? 0.62 : 0.66))[1] + 0.012, belt * (kind === 'van' || kind === 'suv' ? 0.62 : 0.66)],
  ]
  if (fine) {
    // shut lines, handles, mirrors, lamps, wipers
    const seam = (f0: number, f1: number, z0: number, z1: number, s: number, t = 0.0045) => {
      const n = 5,
        p = (k: number, e: number): V3 => {
          const f = mix(f0, f1, k) + (Math.abs(f1 - f0) < 0.2 ? e : 0),
            z = mix(z0, z1, k) + (Math.abs(f1 - f0) < 0.2 ? 0 : e),
            q = P(uOf(f), z, s)
          return [q[0] + s * 0.0025, q[1], q[2]]
        }
      m.paint({ mat: 'paint', tint: '#08090a' })
      for (let i = 0; i < n; i++) {
        const r = [p(i / n, -t), p((i + 1) / n, -t), p((i + 1) / n, t), p(i / n, t)]
        const nn = cross(sub(r[1], r[0]), sub(r[2], r[1]))
        m.face(nn[0] * s > 0 ? r : r.reverse())
      }
    }
    const zb = low + (S.cladding ? 0.2 : 0.09),
      d = S.doors,
      zt = (f: number) => topAt(f) - 0.012
    for (const s of [1, -1]) {
      d.forEach((f, i) => seam(f, f - (i === d.length - 1 && d.length > 2 ? 0.06 : 0), zb, zt(f), s))
      seam(d[0], d[d.length - 1], zb, zb, s)
      for (let i = 0; i + 1 < d.length; i++) {
        const f = d[i + 1] + 0.16,
          z = belt * 0.83,
          q = P(uOf(f), z, s)
        box(m, [q[0] + s * 0.012, -f, z - 0.012], 0.03, 0.2, 0.026, 0, BODY, true)
      }
      const mf = c0 - 0.16,
        mz = belt + 0.1,
        mx = w - 0.02
      box(m, [s * (mx + 0.02), -mf, mz - 0.05], 0.12, 0.05, 0.03, 0, PLASTIC, true)
      const mm = new Mesh()
      mm.solid = false
      lathe(
        mm,
        [0, 0, 0],
        [
          [0.045, -0.075],
          [0.085, -0.03],
          [0.09, 0.02],
          [0.075, 0.065],
          [0, 0.08],
        ],
        10,
        BODY,
      )
      for (let i = 0; i < mm.verts; i++) {
        mm.pos[i * 3] *= 1.25
        mm.pos[i * 3 + 1] *= 0.72
      }
      m.append(mm, [s * (mx + 0.12), -mf, mz])
      m.face(
        [
          [s * (mx + 0.03), -mf + 0.068, mz - 0.05],
          [s * (mx + 0.21), -mf + 0.068, mz - 0.05],
          [s * (mx + 0.21), -mf + 0.068, mz + 0.055],
          [s * (mx + 0.03), -mf + 0.068, mz + 0.055],
        ]
          .map(q => q as unknown as V3)
          [s > 0 ? 'reverse' : 'slice'](),
        { mat: 'lacquer', tint: '#5d6a70' },
      )
      if (S.rails)
        tube(
          m,
          [0, 0.12, 0.5, 0.88, 1].map(
            (k, i) => [s * (rw - 0.02), -mix(c1 - 0.1, c2 + 0.14, k), zr(mix(0.08, 0.92, k)) + (i === 0 || i === 4 ? 0.01 : 0.055)] as V3,
          ),
          0.012,
          6,
          { mat: 'lacquer', tint: '#8f9598' },
        )
    }
    for (const x of [-0.36, 0.3])
      tube(
        m,
        [
          [x * 1.2, front(x, 0)[1] - 0.02, front(x, 0)[2] + 0.012],
          [x * 1.2 + 0.5, front(x, 0.1)[1] - 0.02, front(x, 0.1)[2] + 0.012],
        ],
        0.007,
        4,
        RUBBER,
      )
    const lamp = P(0.62, (lampZ[0] + lampZ[1]) / 2)
    for (const s of [1, -1]) {
      const lm = new Mesh()
      lm.solid = false
      lathe(
        lm,
        [0, 0, 0],
        [
          [0.045, 0],
          [0.04, 0.012],
          [0, 0.02],
        ],
        10,
        { mat: 'lacquer', tint: '#dfe6ea' },
      )
      for (let i = 0; i < lm.verts; i++) {
        const [x, y, z] = [lm.pos[i * 3], lm.pos[i * 3 + 1], lm.pos[i * 3 + 2]],
          [a, b, c] = [lm.nor[i * 4], lm.nor[i * 4 + 1], lm.nor[i * 4 + 2]]
        lm.pos[i * 3 + 1] = -z
        lm.pos[i * 3 + 2] = y
        lm.pos[i * 3] = x
        lm.nor[i * 4] = a
        lm.nor[i * 4 + 1] = -c
        lm.nor[i * 4 + 2] = b
      }
      m.append(lm, [s * lamp[0] * 0.92, lamp[1] - 0.015, lamp[2]])
    }
    box(m, [-w * 0.55, -B - 0.12, low + 0.035], 0.07, 0.14, 0.045, 0, { mat: 'metal', tint: '#6f7577' }, true)
    tube(
      m,
      [
        [0, -mix(c1, c2, 0.9), zr(0.9) + 0.02],
        [0, -mix(c1, c2, 0.97), zr(0.97) + 0.075],
      ],
      i => (i ? 0.008 : 0.03),
      5,
      BODY,
    )
    // inside: dashboard, wheel, seats
    const sy = S.seat + low + 0.22,
      fs = kind === 'van' ? 0.55 : -0.12
    box(m, [0, -(c0 - 0.28), belt - 0.32], hw * 1.84, 0.42, 0.3, 0, SEAT)
    const st: V3[] = Array.from({ length: 15 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2,
        r = 0.185
      return [0.37 + Math.cos(a) * r, -(fs + 0.44) - Math.sin(a) * r * 0.42, belt - 0.02 + Math.sin(a) * r * 0.9]
    })
    tube(m, st, 0.014, 5, RUBBER)
    tube(
      m,
      [
        [0.37, -(fs + 0.44), belt - 0.02],
        [0.37, -(fs + 0.7), belt - 0.12],
      ],
      0.03,
      5,
      SEAT,
    )
    const seat = (x: number, f: number, wd: number) => {
      box(m, [x, -(f + 0.08), sy - 0.16], wd, 0.5, 0.16, 0, SEAT)
      const b = new Face([x - wd / 2, -(f - 0.16), sy], unit([0, -1, 0.22]))
      b.block(m, 0, 0, wd, 0.56, -0.12, 0, SEAT)
      for (const e of wd > 1 ? [-0.42, 0.42] : [0]) b.block(m, wd / 2 + e - 0.13, 0.6, wd / 2 + e + 0.13, 0.78, -0.1, -0.01, SEAT)
    }
    seat(0.37, fs, 0.5)
    seat(-0.37, fs, 0.5)
    if (kind !== 'van') seat(0, fs - 0.82, 1.24)
  }
  const wh = ax.flatMap(a => [1, -1].map(s => ({ at: [s * (w - 0.115), -a, S.R] as V3, left: s > 0 })))
  if (wheels) {
    const q = wheel(S.R, detail, kind.length)
    for (const o of wh) m.append(q, o.at, o.left ? 0 : Math.PI)
  }
  return { body: m, glass, wheels: wh, shape: S, plates, eye: [0.37, -(kind === 'van' ? 0.5 : -0.17), S.H - 0.28] }
}
