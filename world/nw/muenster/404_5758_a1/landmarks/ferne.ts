// The light version of a building is seen from 230 m and more. From there the depth buffer cannot tell apart two surfaces that lie two centimetres before
// one another, as a pane and its wall do: they flicker. So whatever lies close before a wall moves out here, one layer after the other.
import { Part, place } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'

/** Metres between two layers, enough for the first 600 m. Beyond them a pane is a pixel wide. */
const GAP = 0.14
/** One flat piece: a point on it, its normal, its triangles, and what moves it out. */
type Sheet = { p: V3; n: V3; tris: V3[][]; move?: number; shift: (by: number) => void }

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** The flat pieces of a list of triangles. Corners shared by two triangles make them one piece; pieces that are bent are left out. */
function sheets(pos: { [i: number]: number }, idx: ArrayLike<number>, count: number, verts: number): Sheet[] {
  const at = (i: number): V3 => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]],
    root = Int32Array.from({ length: verts }, (_, i) => i),
    find = (i: number): number => {
      while (root[i] !== i) i = root[i] = root[root[i]]
      return i
    },
    groups = new Map<number, number[]>()
  for (let t = 0; t < count; t += 3) for (const k of [1, 2]) root[find(idx[t + k])] = find(idx[t])
  for (let t = 0; t < count; t += 3) groups.set(find(idx[t]), [...(groups.get(find(idx[t])) ?? []), t])
  return [...groups.values()].flatMap(list => {
    let n: V3 = [0, 0, 0]
    const tris = list.map(t => [at(idx[t]), at(idx[t + 1]), at(idx[t + 2])]),
      up = tris.map(([a, b, c]) => cross(sub(b, a), sub(c, a)))
    for (const u of up) n = [n[0] + u[0], n[1] + u[1], n[2] + u[2]]
    const l = Math.hypot(...n)
    if (l < 1e-3 || up.some(u => dot(u, n) < 0.9999 * l * Math.hypot(...u) - 1e-9)) return []
    const own = [...new Set(list.flatMap(t => [idx[t], idx[t + 1], idx[t + 2]]))]
    n = [n[0] / l, n[1] / l, n[2] / l]
    return [{ p: tris[0][0], n, tris, shift: by => own.forEach(i => n.forEach((v, k) => (pos[i * 3 + k] += v * by))) }]
  })
}
/** Does a piece cover some of the other, seen along the normal? */
function covers(a: Sheet, b: Sheet): boolean {
  const flat = Math.abs(a.n[2]) > 0.99,
    l = Math.hypot(a.n[0], a.n[1]),
    t: V3 = flat ? [1, 0, 0] : [-a.n[1] / l, a.n[0] / l, 0],
    s = cross(a.n, t),
    to = (q: V3): V2 => [dot(q, t), dot(q, s)],
    [A, B] = [a.tris.map(q => q.map(to)), b.tris.map(q => q.map(to))],
    turn = (p: V2, q: V2, r: V2) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]),
    inside = (q: V2, [x, y, z]: V2[]) => turn(x, y, q) > 0 && turn(y, z, q) > 0 && turn(z, x, q) > 0,
    mix = ([x, y, z]: V2[], i: number, j: number, k: number): V2 => [
      (x[0] * i + y[0] * j + z[0] * k) / 10,
      (x[1] * i + y[1] * j + z[1] * k) / 10,
    ],
    // the middle of a triangle, and three points on the way to its corners
    points = (p: V2[]) => [mix(p, 3.4, 3.3, 3.3), mix(p, 8, 1, 1), mix(p, 1, 8, 1), mix(p, 1, 1, 8)]
  return A.some(p => B.some(q => points(p).some(v => inside(v, q)) || points(q).some(v => inside(v, p))))
}
/** Writes a building and all that was put into it to one part, with its layers apart. */
export function afar(out: Part): Part {
  const all = new Part(),
    { m, panes } = all
  place(out, { m, hit: all.hit, clear: all.clear, panes, signs: all.signs })
  const list = [...sheets(m.pos, m.idx, m.inds, m.verts), ...sheets(panes.pos, panes.idx, panes.idx.length, panes.pos.length / 3)],
    /** How far a piece moves: as far as the pieces behind it need. */
    move = (a: Sheet): number => {
      if (a.move !== undefined) return a.move
      a.move = 0
      let by = 0
      for (const b of list) {
        const d = dot(sub(a.p, b.p), b.n)
        if (d > 0.002 && d < 0.6 && dot(a.n, b.n) > 0.9998 && covers(a, b)) by = Math.max(by, move(b) + GAP - d)
      }
      return (a.move = by)
    }
  for (const a of list) move(a)
  for (const a of list) if (a.move) a.shift(a.move)
  return all
}
