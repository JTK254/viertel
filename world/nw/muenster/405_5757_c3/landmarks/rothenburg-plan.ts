// Houses that the survey has not got, or has got wrong, built by the kit itself: a made-up survey entry goes through the
// same building() as all the neighbours, so walls, windows, eaves and roof come out in the same manner.
// Everything here is written in block metres and metres above sea level; the landmark moves it to its own origin.
import { building, type Out, type Site } from '../../../../../kit/building.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'

/** What stands beside the house: outline and height of its top. No windows look into it and no eaves reach over it. */
export type Neighbour = { ring: V2[]; top: number }
/** Streets nearby, for the kit to know which wall is the front. */
export type Street = { name: string; line: V2[] }
export type Place = { ground: (x: number, y: number) => number; near: Neighbour[]; streets: Street[] }

const within = (x: number, y: number, r: V2[]) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
  return c
}
export const siteAt = (p: Place): Site => ({
  ground: p.ground,
  dense: true,
  taken: (x, y, z) => p.near.some(n => z < n.top - 0.25 && within(x, y, n.ring)),
  street: (x, y) => {
    let best: { d: number; name: string } | null = null
    for (const s of p.streets)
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

/** Wall over the edge a → b of a counter-clockwise outline, from `z0` up to the points of `top`, which run from b back to a. */
export const wallOver = (a: V2, b: V2, z0: number, top: V3[]): V3[] => [[a[0], a[1], z0], [b[0], b[1], z0], ...top]
/** The same with a level top. */
export const level = (a: V2, b: V2, z0: number, z1: number): V3[] => wallOver(a, b, z0, [up(b, z1), up(a, z1)])
export const up = (p: V2, z: number): V3 => [p[0], p[1], z]

export type House = {
  id: string
  /** Below the lowest ground. */ z: number
  foot: V2[]
  walls: V3[][]
  roofs: V3[][]
  t?: Record<string, string>
  shops?: [string, number, number][]
  edit: BuildingEdit
}
const cm = (r: V3[]) => r.flatMap(q => q.map(v => v * 100))
/** Builds the house into a part, still in block metres. */
export function raise(h: House, place: Place, part: Part, fine: boolean) {
  const b: SurveyBuilding = {
      id: h.id,
      cls: 31001,
      use: 1100,
      rt: 5000,
      z: h.z * 100,
      h: (Math.max(...h.roofs.flat().map(q => q[2])) - h.z) * 100,
      t: h.t,
      shops: h.shops?.map(([k, x, y]) => [k, x * 100, y * 100]),
      foot: [h.foot.flatMap(q => [q[0] * 100, q[1] * 100])],
      walls: h.walls.map(cm),
      roofs: h.roofs.map(r => [cm(r)]),
    },
    out: Out = { notes: [], fine, m: part.m, panes: part.panes, clear: part.clear, hit: part.hit, signs: part.signs, plants: [] }
  building(b, h.edit, siteAt(place), out)
  part.m.solid = false
  part.hit.solid = true
}
/** Moves a part from block metres to the origin of its landmark, which has to look south (bearing 180) for this. */
export const settle = (part: Part, at: readonly [number, number], z: number): Part => new Part().put(part, [-at[0], -at[1], -z])

/** Sheet over the edge a → b of a counter-clockwise outline, seen from outside: u runs from a to b, v up from `z`. */
export function sheet(a: V2, b: V2, z: number): { f: Face; L: number } {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t: V3 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, 0]
  return { f: new Face([a[0], a[1], z], [t[1], -t[0], 0], t), L }
}
/** Where the line through p along d meets the line through q along e. */
export function meet(p: V2, d: V2, q: V2, e: V2): V2 {
  const k = d[0] * e[1] - d[1] * e[0],
    s = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / k
  return [p[0] + d[0] * s, p[1] + d[1] * s]
}
/** An open run of walls (counter-clockwise outline) moved `d` metres into the house, corners mitred. */
export function inset(run: V2[], d: number | number[]): V2[] {
  const off = (i: number): [V2, V2] => {
    const [a, b] = [run[i], run[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      k = typeof d === 'number' ? d : d[i]
    return [[a[0] - t[1] * k, a[1] + t[0] * k], t]
  }
  return run.map((_, i) => {
    if (i === 0) return off(0)[0]
    if (i === run.length - 1) {
      const [p, t] = off(i - 1),
        L = Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1])
      return [p[0] + t[0] * L, p[1] + t[1] * L]
    }
    const [p, t] = off(i - 1),
      [q, e] = off(i)
    return meet(p, t, q, e)
  })
}
