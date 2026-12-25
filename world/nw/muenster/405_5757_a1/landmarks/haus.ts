// Houses whose survey roof is wrong, raised by the kit itself: a made-up survey entry goes through the same building() as all
// the neighbours, so walls, windows, eaves and roof come out in the same manner. Block metres, heights above sea level.
import { building, outOf, type Site } from '../../../../../kit/building.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'

export type Haus = {
  id: string
  /** Below the lowest ground. */ z: number
  /** Outline, counter-clockwise, with the height of the eaves at every corner. */ ring: V3[]
  roofs: V3[][]
  /** Walls that are not simply level with the eaves, by the number of their first corner. */ tops?: Record<number, V3[]>
  t?: Record<string, string>
  /** Kind and place, in metres. */ shops?: [string, number, number][]
  edit: BuildingEdit
}
/** What stands beside it: outline and height of its top. No windows look into it. */
export type Nachbar = { ring: V2[]; top: number }
export type Strasse = { name: string; line: V2[] }

const within = (x: number, y: number, r: V2[]) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
  return c
}
const site = (ground: number, near: Nachbar[], streets: Strasse[]): Site => ({
  ground: () => ground,
  dense: true,
  taken: (x, y, z) => near.some(n => z < n.top - 0.25 && within(x, y, n.ring)),
  street: (x, y) => {
    let best: { d: number; name: string } | null = null
    for (const s of streets)
      for (let i = 0; i + 1 < s.line.length; i++) {
        const [a, b] = [s.line[i], s.line[i + 1]],
          [dx, dy] = [b[0] - a[0], b[1] - a[1]],
          t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))),
          d = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y)
        if (!best || d < best.d) best = { d, name: s.name }
      }
    return best
  },
})
const cm = (r: V3[]) => r.flatMap(q => q.map(v => v * 100))

/** Builds the house into a part, still in block metres. */
export function raise(h: Haus, ground: number, near: Nachbar[], streets: Strasse[], part: Part, fine: boolean) {
  const n = h.ring.length,
    b: SurveyBuilding = {
      id: h.id,
      cls: 31001,
      use: 1100,
      rt: 3200,
      z: h.z * 100,
      h: (Math.max(...h.roofs.flat().map(q => q[2])) - h.z) * 100,
      t: h.t,
      shops: h.shops?.map(([k, x, y]) => [k, x * 100, y * 100]),
      foot: [h.ring.flatMap(q => [q[0] * 100, q[1] * 100])],
      walls: h.ring.map((a, i) => {
        const c = h.ring[(i + 1) % n]
        return cm([[a[0], a[1], h.z], [c[0], c[1], h.z], c, ...(h.tops?.[i] ?? []), a])
      }),
      roofs: h.roofs.map(r => [cm(r)]),
    }
  building(b, h.edit, site(ground, near, streets), outOf(part, fine))
  part.m.solid = false
  part.hit.solid = true
}
/** Moves a part from block metres to the origin of its landmark, which has to look south (bearing 180) for this. */
export const settle = (part: Part, at: readonly [number, number], z: number): Part => new Part().put(part, [-at[0], -at[1], -z])

/** One slope of a roof: the eave runs from a to b with the outside on its right, and rises inwards by `tan`. */
export type Dach = { a: V2; b: V2; z: number; tan: number }
const spot = (d: Dach, u: number, s: number, up = 0): V3 => {
  const l = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]),
    [x, y] = [(d.b[0] - d.a[0]) / l, (d.b[1] - d.a[1]) / l]
  return [d.a[0] + x * u - y * s, d.a[1] + y * u + x * s, d.z + s * d.tan + up]
}
/** Low dormers with flat roofs, each `w` wide, their fronts `s` metres in from the eave. `us` lists their middles along the eave. */
export function gauben(
  p: Part,
  d: Dach,
  us: number[],
  o: {
    w: number
    h: number
    s: number
    front: Paint
    side: Paint
    sashes?: number
    /** Height of a hipped cap with a finial. */ hip?: number
  },
  fine: boolean,
) {
  const l = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]),
    n: V3 = [(d.b[1] - d.a[1]) / l, -(d.b[0] - d.a[0]) / l, 0],
    { w, h, s } = o,
    back = h / d.tan,
    m = p.m
  for (const u of us) {
    const f = new Face(spot(d, u, s, -0.05), n),
      k = w / 2
    m.face([f.at(-k, 0), f.at(k, 0), f.at(k, h), f.at(-k, h)], o.front)
    for (const q of [-1, 1]) {
      const t = [f.at(q * k, 0), f.at(q * k, h, -back), f.at(q * k, h)]
      m.face(q > 0 ? t : t.reverse(), o.side)
    }
    f.block(m, -k - 0.12, h, k + 0.12, h + 0.12, -back - 0.1, 0.18, o.side)
    if (o.hip) {
      const H = h + 0.12,
        e = k + 0.12,
        T = H + o.hip,
        [A, B] = [f.at(0, T, -0.35), f.at(0, T, -T / d.tan)],
        [l0, r0, l1, r1] = [f.at(-e, H, 0.18), f.at(e, H, 0.18), f.at(-e, H, -H / d.tan), f.at(e, H, -H / d.tan)]
      m.face([l0, r0, A], o.side)
      m.face([r0, r1, B, A], o.side)
      m.face([l1, l0, A, B], o.side)
      if (fine) f.block(m, -0.03, T - 0.05, 0.03, T + 0.3, -0.38, -0.32, o.side)
    }
    if (!fine) {
      f.panel(m, -k + 0.12, 0.15, k - 0.12, h - 0.1, 0.01, { mat: 'metal', tint: '#3d444a' })
      continue
    }
    p.panes.add(
      f,
      -k + 0.1,
      0.16,
      k - 0.1,
      h - 0.08,
      0.03,
      {
        w: w - 0.2,
        h: h - 0.24,
        sashes: o.sashes ?? 2,
        transom: 0,
        bars: [1, 1],
        frame: '#efede6',
        fw: 0.07,
        deep: 0.02,
        arch: 0,
        room: 'home',
        sill: 0,
      },
      (((u * 7.3) % 1) + 1) % 1,
    )
    f.block(m, -k + 0.05, 0.08, k - 0.05, 0.16, 0, 0.07, o.side)
  }
}
/** Solar panels lying on the slope between u0, s0 and u1, s1, in rows and columns with thin gaps. */
export function solar(p: Part, d: Dach, u0: number, s0: number, u1: number, s1: number, cols: number, rows: number, fine: boolean) {
  const [c, r, g] = fine ? [cols, rows, 0.02] : [1, 1, 0]
  for (let i = 0; i < c; i++)
    for (let j = 0; j < r; j++) {
      const a = u0 + ((u1 - u0) * i) / c + g,
        b = u0 + ((u1 - u0) * (i + 1)) / c - g,
        e = s0 + ((s1 - s0) * j) / r + g,
        f = s0 + ((s1 - s0) * (j + 1)) / r - g
      p.m.face([spot(d, a, e, 0.14), spot(d, b, e, 0.14), spot(d, b, f, 0.14), spot(d, a, f, 0.14)], { mat: 'metal', tint: '#20242e' })
    }
}
