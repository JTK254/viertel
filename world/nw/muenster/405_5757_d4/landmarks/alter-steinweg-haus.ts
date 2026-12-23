// Helper for alter-steinweg-neubau.ts, buelt-neubau.ts and lambertikirchplatz-1.ts: lets the kit build an ordinary house
// that the survey does not have. A house is an outline and the planes of its roof; walls, roof polygons and heights follow from that. The kit then
// adds windows, doors, eaves and gutters exactly as it does for the surveyed neighbours.
import { building, type Out } from '../../../../../kit/building.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'

/** Height above sea level as a function of the place: z = a·x + b·y + c. */
export type Slope = readonly [a: number, b: number, c: number]
export const level = (z: number): Slope => [0, 0, z]
/** The two slopes of a gabled roof with its ridge from p to q at height z; `k` is the rise per metre. */
export function gabled(p: V2, q: V2, z: number, k = 1): Slope[] {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    n: V2 = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l],
    d = n[0] * p[0] + n[1] * p[1]
  return [-1, 1].map((s): Slope => [s * k * n[0], s * k * n[1], z - s * k * d])
}
export const heightOf = (s: Slope, [x, y]: V2) => s[0] * x + s[1] * y + s[2]

export type House = {
  id: string
  /** Counter-clockwise, block metres. */ foot: V2[]
  /** The roof is wherever the lowest of these planes is. */ roof: Slope[]
  /** For a roof with a valley, instead of `roof`: every surface with its outline. All corners of `foot` are corners of one. */ faces?: {
    over: V2[]
    on: Slope
  }[]
  /** Shops, as the survey stores them: kind, x and y in centimetres. */ shops?: [string, number, number][]
  /** Underside of the walls and level of the pavement before the door, above sea level. */ z: number
  ground: number
  /** House number at the door. */ nr?: string
  edit: BuildingEdit
}
/** Something that stands next to a house: no window looks into it, no gutter hangs over it. */
export type Mass = { foot: readonly V2[]; top: number }

const inside = (x: number, y: number, r: readonly V2[]) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
  return c
}
/** The part of an outline where plane `a` is not above plane `b`. */
function under(ring: V2[], a: Slope, b: Slope): V2[] {
  const o: V2[] = []
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length],
      dp = heightOf(b, p) - heightOf(a, p),
      dq = heightOf(b, q) - heightOf(a, q)
    if (dp >= 0) o.push(p)
    if ((dp > 1e-9 && dq < -1e-9) || (dp < -1e-9 && dq > 1e-9)) {
      const t = dp / (dp - dq)
      o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
    }
  }
  return o
}
const cm = (v: number) => Math.round(v * 100)
const surfaces = (h: House) =>
  h.faces ?? h.roof.map((on, i) => ({ on, over: h.roof.reduce((r, s, j) => (j === i ? r : under(r, on, s)), h.foot) }))
const peak = (h: House) => Math.max(...surfaces(h).flatMap(q => q.over.map(p => heightOf(q.on, p))))

const away = (x: number, y: number, [a, b]: readonly [V2, V2]) => {
  const d: V2 = [b[0] - a[0], b[1] - a[1]],
    t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1])))
  return Math.hypot(a[0] + d[0] * t - x, a[1] + d[1] * t - y)
}

/** Builds all houses of one landmark into `part`. Block coordinates and heights above sea level. `roads` tell which side is the front. */
export function houses(part: Part, list: House[], around: Mass[], roads: (readonly [V2, V2])[], fine: boolean) {
  const out: Out = { notes: [], fine, m: part.m, panes: part.panes, clear: part.clear, hit: part.hit, signs: part.signs, plants: [] },
    all = [...list.map(h => ({ id: h.id, foot: h.foot as readonly V2[], top: peak(h) })), ...around.map(a => ({ id: '', ...a }))]
  for (const h of list) {
    const faces = surfaces(h),
      low = (p: V2) =>
        h.faces
          ? Math.max(...h.faces.filter(q => q.over.some(e => Math.hypot(e[0] - p[0], e[1] - p[1]) < 0.01)).map(q => heightOf(q.on, p)))
          : Math.min(...h.roof.map(s => heightOf(s, p))),
      walls = h.foot.map((a, i) => {
        const b = h.foot[(i + 1) % h.foot.length],
          at = (t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
          planes = h.faces ? [] : h.roof,
          bends = planes.flatMap((s, j) =>
            planes.slice(j + 1).flatMap(q => {
              const da = heightOf(s, a) - heightOf(q, a),
                db = heightOf(s, b) - heightOf(q, b),
                t = da / (da - db)
              return t > 0.001 && t < 0.999 && Math.abs(low(at(t)) - heightOf(s, at(t))) < 0.001 ? [t] : []
            }),
          ),
          top = [1, ...bends.sort((p, q) => q - p), 0].map(at)
        return [...[a, b].flatMap(p => [cm(p[0]), cm(p[1]), cm(h.z)]), ...top.flatMap(p => [cm(p[0]), cm(p[1]), cm(low(p))])]
      }),
      roofs = faces.flatMap(({ on, over }) => (over.length > 2 ? [[over.flatMap(p => [cm(p[0]), cm(p[1]), cm(heightOf(on, p))])]] : []))
    building(
      {
        id: h.id,
        cls: 31001,
        rt: 1000,
        h: cm(peak(h) - h.z),
        z: cm(h.z),
        t: { building: 'yes', ...(h.nr ? { 'addr:housenumber': h.nr } : {}) },
        foot: [h.foot.flatMap(p => [cm(p[0]), cm(p[1])])],
        walls,
        roofs,
        shops: h.shops,
      },
      h.edit,
      {
        ground: () => h.ground,
        taken: (x, y, z, self) => all.some(o => o.id !== self && z < o.top - 0.25 && inside(x, y, o.foot)),
        street: (x, y) => ({ name: '', d: Math.min(...roads.map(r => away(x, y, r))) }),
        dense: true,
      },
      out,
    )
  }
  return out.notes
}
