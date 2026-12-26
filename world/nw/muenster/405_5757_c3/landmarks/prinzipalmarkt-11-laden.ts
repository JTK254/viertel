// The shop behind the arcade of Prinzipalmarkt 11, built like all shops of the street (markt-laden.ts). Nobody can go inside,
// and the gable of this house needs the triangles. So the show windows are closed at the back by a wooden wall, as in many
// old shops, and of all the rest only what one can see from the passage through glass and door is kept.
import { Part, place } from '../../../../../kit/landmark.ts'
import { cross, dot, type Mesh, type Paint, sub, type V3 } from '../../../../../kit/mesh.ts'
import { type Bay, shine, shop, type Shop } from './markt-laden.ts'

const DEEP = 1.04, // from the front of the shop to the back of a show window
  LIFT = 0.1, // height of the shop floor
  WOOD: Paint = { mat: 'paint', tint: '#5c4634' }
type Hole = Bay & { v0: number; v1: number }

/** Could anybody in the passage see the front of this triangle through one of the openings? Eyes are between 0.9 and 2.5 m high, and nobody looks along the glass. */
function seen(q: V3[], holes: Hole[], D: number): boolean {
  const n = cross(sub(q[1], q[0]), sub(q[2], q[0])),
    mid = (i: 0 | 1 | 2) => (q[0][i] + q[1][i] + q[2][i]) / 3,
    c: V3 = [mid(0), mid(1), mid(2)]
  for (const h of holes) {
    const wide = (c[1] - D) * 2.4,
      [x0, x1] = [Math.max(h.u0, c[0] - wide), Math.min(h.u1, c[0] + wide)],
      [z0, z1] = [Math.max(h.v0, Math.min(c[2], 0.9)), Math.min(h.v1, Math.max(c[2], 2.5))]
    if (x0 >= x1 || z0 >= z1) continue
    for (const x of [x0, x1]) for (const z of [z0, z1]) if (dot(n, sub([x, D, z], c)) > 1e-7) return true
  }
  return false
}
/** Copies the triangles of `from` that `keep` wants, and only the corners they need. */
function sieve(from: Mesh, to: Mesh, keep: (q: V3[]) => boolean) {
  const known = new Map<number, number>(),
    at = (i: number): V3 => [from.pos[i * 3], from.pos[i * 3 + 1], from.pos[i * 3 + 2]],
    copy = (i: number) => {
      let k = known.get(i)
      if (k === undefined) {
        k = to.vert(...at(i), 0, 0, 1, 0, 0)
        to.nor.set(from.nor.subarray(i * 4, i * 4 + 4), k * 4)
        to.uv.set(from.uv.subarray(i * 2, i * 2 + 2), k * 2)
        to.col.set(from.col.subarray(i * 4, i * 4 + 4), k * 4)
        known.set(i, k)
      }
      return k
    }
  for (let i = 0; i < from.inds; i += 3) {
    const t = [from.idx[i], from.idx[i + 1], from.idx[i + 2]]
    if (keep(t.map(at))) to.tri(copy(t[0]), copy(t[1]), copy(t[2]))
  }
}
/** The shop. `closed` are the numbers of the show windows with a back wall. */
export function showroom(out: Part, o: Shop & { bays: Hole[] }, closed: number[], fine: boolean) {
  if (!fine) return shop(out, o, false)
  const raw = new Part(),
    flat = new Part(),
    { D, bays } = o,
    edge = (i: number) =>
      i < 0 ? bays[0].u0 - 0.12 : i >= bays.length - 1 ? bays[bays.length - 1].u1 + 0.12 : (bays[i].u1 + bays[i + 1].u0) / 2,
    shut = closed.map((i): [number, number, boolean, boolean] => [
      edge(i - 1),
      edge(i),
      i > 0 && !closed.includes(i - 1),
      i + 1 < bays.length && !closed.includes(i + 1),
    ]),
    top = Math.min(o.top - 0.1, 3.1),
    y = D + DEEP
  shop(raw, o, true)
  place(raw, { m: flat.m, hit: flat.hit, clear: flat.clear, panes: flat.panes, signs: flat.signs })
  // everything behind a back wall can go, but not the skins over the ceiling that keep the sun out
  sieve(flat.m, out.m, q => {
    const x = (q[0][0] + q[1][0] + q[2][0]) / 3,
      z = Math.max(q[0][2], q[1][2], q[2][2])
    if (Math.max(q[0][1], q[1][1], q[2][1]) < D + 0.17 || z > top + 0.05) return true
    if (q[0][1] + q[1][1] + q[2][1] > 3 * y && shut.some(([a, b]) => x > a && x < b)) return false
    return seen(q, bays, D)
  })
  out.hit.append(flat.hit, [0, 0, 0], 0)
  out.clear.append(flat.clear, [0, 0, 0], 0)
  out.signs.push(...flat.signs)
  const back = new Part(),
    m = back.m,
    deep = D + (o.depth ?? 3.6),
    dark = (q: V3) => 1 - 0.22 * Math.min(1, Math.max(0, (q[1] - D) / 3))
  for (const [a, b, left, right] of shut) {
    const n = Math.max(2, Math.round((b - a) / 0.62))
    for (let i = 0; i < n; i++) {
      // boards with a dark joint between them
      const [l, r] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n]
      m.face(
        [
          [l + 0.006, y, LIFT],
          [r - 0.006, y, LIFT],
          [r - 0.006, y, top],
          [l + 0.006, y, top],
        ],
        { ...(WOOD as object), k: [1, 0.94, 1.05, 0.98][i % 4] } as Paint,
      )
    }
    m.face(
      [
        [a, y + 0.01, LIFT],
        [b, y + 0.01, LIFT],
        [b, y + 0.01, top],
        [a, y + 0.01, top],
      ],
      { mat: 'paint', tint: '#2c2119' },
    )
    m.face(
      [
        [a, D + 0.16, LIFT],
        [a, y, LIFT],
        [a, y, top],
        [a, D + 0.16, top],
      ],
      WOOD,
    )
    m.face([
      [b, y, LIFT],
      [b, D + 0.16, LIFT],
      [b, D + 0.16, top],
      [b, y, top],
    ])
    // the same walls seen from the room behind the door, if that is the neighbour
    if (left)
      m.face(
        [
          [a, deep, LIFT],
          [a, D + 0.16, LIFT],
          [a, D + 0.16, top],
          [a, deep, top],
        ],
        { mat: 'plaster', tint: '#b3a48f' },
        [],
        dark,
      )
    if (right)
      m.face(
        [
          [b, D + 0.16, LIFT],
          [b, deep, LIFT],
          [b, deep, top],
          [b, D + 0.16, top],
        ],
        { mat: 'plaster', tint: '#b3a48f' },
        [],
        dark,
      )
  }
  out.put(shine(back), [0, 0, 0])
}
