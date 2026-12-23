// Houses the survey knows only as a low stump. The kit's own building() raises them, so that windows, gutters, shops and
// roofs are made exactly like those of the surveyed neighbours; this file writes the survey entry that is missing.
import { building, type Out, type Site } from '../../../../../kit/building.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'

/** Heights are metres above sea level, places are metres of the block, as in the survey. */
export type Body = {
  id: string
  /** Lowest corner. */ z: number
  foot: V2[]
  /** Flat pieces of roof. Together they cover the foot, and have a corner wherever a wall changes its slope. */ roofs: V3[][]
  edit: BuildingEdit
  tags?: Record<string, string>
  shops?: [string, number, number][]
}
const area = (p: readonly (V2 | V3)[]) =>
  p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length]
    return s + (a[0] * b[1] - b[0] * a[1]) / 2
  }, 0)
/** Counter-clockwise seen from above. */
export const ccw = <T extends V2 | V3>(p: T[]): T[] => (area(p) < 0 ? [...p].reverse() : p)

/** The upper edge of the wall from a to b: every corner of the roof that lies on this line. */
export function topOf(a: V2, b: V2, roofs: V3[][]): V3[] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    on = new Map<number, V3>()
  for (const q of roofs.flat()) {
    const x = q[0] - a[0],
      y = q[1] - a[1],
      s = Math.round((x * t[0] + y * t[1]) * 20) / 20
    if (Math.abs(x * t[1] - y * t[0]) > 0.05 || s < -0.05 || s > l + 0.05) continue
    if (!on.has(s) || on.get(s)![2] < q[2]) on.set(s, q)
  }
  return [...on].sort((p, q) => p[0] - q[0]).map(p => p[1])
}
const cm = (v: number) => Math.round(v * 100)
export function raise(out: Part, b: Body, site: Site, fine: boolean) {
  const foot = ccw(b.foot),
    roofs = b.roofs.map(ccw),
    top = Math.max(...roofs.flat().map(q => q[2])),
    walls = foot.map((a, i) => {
      const c = foot[(i + 1) % foot.length],
        ring: V3[] = [[a[0], a[1], b.z], [c[0], c[1], b.z], ...topOf(a, c, roofs).reverse()]
      return ring.flatMap(q => q.map(cm))
    })
  const s: SurveyBuilding = {
    id: b.id,
    cls: 31001,
    rt: 3100,
    h: cm(top - b.z),
    z: cm(b.z),
    t: b.tags,
    shops: b.shops?.map(([k, x, y]) => [k, cm(x), cm(y)]),
    foot: [foot.flatMap(q => q.map(cm))],
    walls,
    roofs: roofs.map(r => [r.flatMap(q => q.map(cm))]),
  }
  const o: Out = { notes: [], fine, m: out.m, panes: out.panes, clear: out.clear, hit: out.hit, signs: out.signs, plants: [] }
  building(s, b.edit, site, o)
  if (o.notes.length) throw new Error(o.notes.join('; '))
}

const inside = (x: number, y: number, p: readonly V2[]) => {
  let c = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c
  return c
}
/** What building() asks about its surroundings: ground, neighbours (outline and top), and where the street runs. */
export function siteFrom(ground: V3[], near: { id?: string; foot: V2[]; top: number }[], road: V2[], name: string): Site {
  return {
    dense: true,
    ground: (x, y) => {
      let s = 0,
        w = 0
      for (const [a, b, z] of ground) {
        const k = 1 / (0.01 + (x - a) ** 2 + (y - b) ** 2) ** 2
        s += z * k
        w += k
      }
      return s / w + 0.06
    },
    taken: (x, y, z, self) => near.some(n => n.id !== self && z < n.top - 0.25 && inside(x, y, n.foot)),
    street: (x, y) => {
      let d = 1e9
      for (let i = 0; i + 1 < road.length; i++) {
        const [a, b] = [road[i], road[i + 1]],
          ux = b[0] - a[0],
          uy = b[1] - a[1],
          t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy)))
        d = Math.min(d, Math.hypot(a[0] + ux * t - x, a[1] + uy * t - y))
      }
      return { d, name }
    },
  }
}
/** A house drawn along its front: `u` metres along the front from `o`, `d` metres into the house. */
export const plan =
  (o: V2, t: V2, n: V2) =>
  (u: number, d: number): V2 => [o[0] + t[0] * u - n[0] * d, o[1] + t[1] * u - n[1] * d]
/** Height of the plane through three points. */
export function plane(a: V3, b: V3, c: V3) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  return (x: number, y: number) => a[2] - (n[0] * (x - a[0]) + n[1] * (y - a[1])) / n[2]
}
