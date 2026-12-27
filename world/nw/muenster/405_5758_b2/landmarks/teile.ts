// What the houses around Am Kreuztor carry on their fronts and the survey does not know: shaped gables, corner towers, oriels and
// balconies. Every function takes a spot on a wall in metres from the middle of the block, the compass bearing the wall looks to,
// and heights above the common zero of `fronten.ts`.
import { hole, ironBalcony, mould, stoneWindow, wall, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe } from '../../../../../kit/shapes.ts'

export const paint = (
  mat: 'plaster' | 'stone' | 'roof-tile' | 'roof-slate' | 'metal' | 'paint' | 'brick' | 'brick-fine' | 'concrete',
  tint: string,
): Paint => ({ mat, tint })
const FRAME = '#e4e2da'
export const on = (x: number, y: number, bearing: number) => {
  const a = (bearing * Math.PI) / 180
  return new Face([x, y, 0], [Math.sin(a), Math.cos(a), 0])
}
type Win = { u?: number; v: number; w: number; h: number; arch?: number; sashes?: number }
const glazing = (w: Win, trim: Paint, fine: boolean, o: StoneWindow = {}) =>
  stoneWindow(
    {
      w: w.w,
      h: w.h,
      arch: w.arch ?? 0,
      sashes: w.sashes ?? 2,
      transom: 0.68,
      bars: [1, 1],
      frame: FRAME,
      surround: 0.13,
      proud: 0.04,
      trim,
      deep: 0.16,
      room: 'home',
      ...o,
    },
    fine,
  )

/** Outline of a gable from its foot (height 0, half width 1) to its top (height 1). */
const SHAPES: Record<string, V2[]> = {
  point: [
    [1, 0],
    [0.06, 0.95],
    [0, 1],
  ],
  round: Array.from({ length: 11 }, (_, i): V2 => [Math.cos((i / 10) * (Math.PI / 2)), Math.sin((i / 10) * (Math.PI / 2))]),
  curved: [
    [1, 0],
    [0.88, 0.05],
    [0.76, 0.16],
    [0.7, 0.32],
    [0.68, 0.5],
    [0.62, 0.66],
    [0.5, 0.8],
    [0.34, 0.91],
    [0.17, 0.98],
    [0, 1],
  ],
  // the two at Kleimannstraße 5: concave shoulders below, a slim rounded top
  scallop: [
    [1, 0],
    [0.93, 0.06],
    [0.84, 0.17],
    [0.74, 0.25],
    [0.68, 0.37],
    [0.53, 0.49],
    [0.46, 0.61],
    [0.33, 0.71],
    [0.27, 0.83],
    [0.23, 0.93],
    [0.13, 0.985],
    [0, 1],
  ],
}
/** A shaped gable that stands 7 cm before the wall, with a piece of roof behind it. */
export function gable(
  out: Part,
  f: Face,
  o: {
    w: number
    z0?: number
    z1: number
    top: number
    kind: keyof typeof SHAPES
    depth: number
    wall: Paint
    trim: Paint
    roof: Paint
    win?: Win[]
  },
  fine: boolean,
) {
  const m = out.m,
    d = 0.07,
    z0 = o.z0 ?? o.z1 - 0.1,
    H = o.top - o.z1,
    half = SHAPES[o.kind],
    right = half.map((q): V2 => [(q[0] * o.w) / 2, o.z1 + q[1] * H]),
    line: V2[] = [...right.map((q): V2 => [-q[0], q[1]]), ...right.slice(0, -1).reverse()],
    front = new Face(f.at(0, 0, d), f.n),
    ring: V3[] = [
      front.at(-o.w / 2, z0),
      front.at(o.w / 2, z0),
      ...line
        .slice()
        .reverse()
        .map(q => front.at(q[0], q[1])),
    ],
    wins = o.win ?? []
  m.face(ring, o.wall, fine ? wins.map(w => hole(front, w.u ?? 0, w.v, w.w, w.h, w.arch ?? 0)) : [])
  if (fine) for (const w of wins) out.on(front, glazing(w, o.trim, fine), w.u ?? 0, w.v)
  // thickness of the gable wall, its back, and the roof that runs into the house
  for (const u of [-1, 1]) {
    const q = [f.at((u * o.w) / 2, z0, d), f.at((u * o.w) / 2, z0, -0.35), f.at((u * o.w) / 2, o.z1, -0.35), f.at((u * o.w) / 2, o.z1, d)]
    m.face(u < 0 ? q.reverse() : q, o.wall)
  }
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      k = 0.94,
      s = (q: V2): V2 => [q[0] * k, o.z1 + (q[1] - o.z1) * k]
    m.face([f.at(a[0], a[1], d), f.at(b[0], b[1], d), f.at(b[0], b[1], -0.35), f.at(a[0], a[1], -0.35)], paint('metal', '#8b8f90'))
    const [p, q] = [s(a), s(b)]
    m.face([f.at(p[0], p[1], -0.3), f.at(q[0], q[1], -0.3), f.at(q[0], q[1], -o.depth), f.at(p[0], p[1], -o.depth)], o.roof)
  }
  m.face([...line.map(q => f.at(q[0], q[1], -0.35))], o.wall)
  if (fine)
    mould(
      m,
      front,
      line,
      [
        [0, -0.24],
        [0.07, -0.24],
        [0.1, 0.02],
        [0, 0.05],
      ],
      o.trim,
    )
}

/** Round or many-sided tower on the corner of a house. `z0` above the ground gives it a corbel. */
export function turret(
  out: Part,
  x: number,
  y: number,
  o: {
    r: number
    n: number
    z0: number
    z1: number
    corbel?: boolean
    wall: Paint
    trim: Paint
    rows: Win[]
    from: number
    to: number
    cap?: V2[]
    roof?: Paint
    bands?: number[]
  },
  fine: boolean,
) {
  const m = out.m,
    step = (Math.PI * 2) / o.n,
    half = step / 2,
    R = o.r / Math.cos(half),
    P = (a: number): V2 => [x + Math.sin(a) * R, y + Math.cos(a) * R],
    side = 2 * R * Math.sin(half)
  for (let k = 0; k < o.n; k++) {
    const a = k * step,
      deg = (a * 180) / Math.PI,
      open = (deg - o.from + 720) % 360 <= (o.to - o.from + 720) % 360
    // compass angles run clockwise, a wall wants its outside on the right
    wall(
      out,
      P(a + half),
      P(a - half),
      o.z0,
      o.z1,
      o.wall,
      open
        ? o.rows.map((w): Opening => ({
            u: side / 2,
            v: w.v,
            part: glazing(w, o.trim, fine, { surround: Math.min(0.1, (side - w.w) / 2 - 0.02) }),
            ring: (f, u, v) => hole(f, u, v, w.w, w.h, w.arch ?? 0),
          }))
        : [],
      fine,
    )
  }
  const sides = fine ? Math.max(o.n, 24) : o.n,
    start = Math.PI / 2 - half,
    ringAt = (z: number, profile: V2[], p: Paint) =>
      lathe(m, [x, y, z], profile, o.n < 12 ? o.n : sides, p, o.n < 12 ? start : 0, (o.n < 12 ? start : 0) + Math.PI * 2)
  if (o.corbel)
    ringAt(
      o.z0 - 1.1,
      [
        [0.05, 0],
        [R * 0.45, 0.35],
        [R * 0.8, 0.75],
        [R + 0.12, 0.95],
        [R + 0.12, 1.15],
        [R - 0.05, 1.2],
      ],
      o.trim,
    )
  if (fine)
    for (const z of o.bands ?? [])
      ringAt(
        z,
        [
          [R - 0.05, 0],
          [R + 0.11, 0.08],
          [R + 0.11, 0.24],
          [R - 0.05, 0.32],
        ],
        o.trim,
      )
  if (o.cap) {
    ringAt(
      o.z1 - 0.18,
      [
        [R - 0.1, 0],
        [R + 0.26, 0.04],
        [R + 0.3, 0.2],
      ],
      o.trim,
    )
    ringAt(o.z1, o.cap, o.roof ?? 'roof-slate')
  } else
    ringAt(
      o.z1 - 0.02,
      [
        [R + 0.02, 0],
        [0.01, 0.03],
      ],
      o.trim,
    )
}

/** Balcony with a glazed door behind it. `look`: a closed parapet, boards with gaps, or an iron railing. */
export function balcony(
  out: Part,
  f: Face,
  u: number,
  z: number,
  o: { w: number; d?: number; look?: 'closed' | 'boards' | 'iron' | 'bars'; front: Paint; slab?: Paint; door?: number },
  fine: boolean,
) {
  const m = out.m,
    d = o.d ?? 1.3,
    slab = o.slab ?? paint('concrete', '#8f8b84'),
    [a, b] = [u - o.w / 2, u + o.w / 2]
  f.block(m, a, z - 0.16, b, z, 0, d, slab)
  m.face([f.at(a, z - 0.16, 0), f.at(b, z - 0.16, 0), f.at(b, z - 0.16, d), f.at(a, z - 0.16, d)].reverse(), slab)
  const door = o.door ?? Math.min(2.4, o.w - 0.6)
  if (door > 0 && fine) {
    f.block(m, u - door / 2 - 0.07, z, u + door / 2 + 0.07, z + 2.2, 0, 0.05, paint('paint', FRAME))
    out.panes.add(
      new Face(f.at(0, 0, 0.06), f.n, f.t),
      u - door / 2,
      z + 0.08,
      u + door / 2,
      z + 2.13,
      0,
      {
        w: door,
        h: 2.05,
        sill: 0,
        sashes: door > 1.6 ? 3 : 2,
        transom: 0,
        bars: [1, 1],
        frame: FRAME,
        fw: 0.07,
        deep: 0,
        arch: 0,
        room: 'home',
      },
      0.35,
    )
  }
  if (o.look === 'iron') {
    if (fine) out.on(f, ironBalcony(o.w - 0.1, d - 0.05, 0.95, true, slab), u, z)
    return
  }
  const rail = (z0: number, z1: number, t = 0.05) => {
    f.block(m, a, z0, b, z1, d - t, d, o.front)
    for (const s of [a, b - t]) f.block(m, s, z0, s + t, z1, 0, d - t, o.front)
  }
  if (o.look === 'boards' && fine) for (let i = 0; i < 4; i++) rail(z + 0.02 + i * 0.27, z + 0.22 + i * 0.27)
  else if (o.look === 'bars' && fine) {
    for (let i = 0; i < 4; i++) rail(z + 0.2 + i * 0.25, z + 0.26 + i * 0.25)
  } else rail(z, z + 0.98, 0.07)
  // underside of a rail that is open must not look through: posts at the corners
  if (fine && o.look !== 'closed')
    for (const s of [a, b - 0.06]) f.block(m, s, z, s + 0.06, z + 1.02, d - 0.09, d - 0.03, paint('metal', '#5b5e60'))
}

/** Oriel: a box with windows in front, hanging on the wall. */
export function oriel(
  out: Part,
  f: Face,
  u: number,
  z0: number,
  z1: number,
  o: { w: number; d: number; wall: Paint; trim: Paint; rows: Win[] },
  fine: boolean,
) {
  const g = new Face(f.at(0, 0, o.d), f.n, f.t),
    [a, b] = [u - o.w / 2, u + o.w / 2]
  f.block(out.m, a, z0, b, z1, 0, o.d, o.wall)
  out.m.face([f.at(a, z0, 0), f.at(b, z0, 0), f.at(b, z0, o.d), f.at(a, z0, o.d)].reverse(), o.trim)
  for (const z of [z0, z1 - 0.2]) f.block(out.m, a - 0.08, z, b + 0.08, z + 0.2, 0, o.d + 0.08, o.trim)
  if (!fine) return
  for (const w of o.rows) {
    const x = u + (w.u ?? 0)
    g.block(out.m, x - w.w / 2 - 0.08, w.v - 0.08, x + w.w / 2 + 0.08, w.v + w.h + 0.08, 0, 0.04, paint('paint', FRAME))
    out.panes.add(
      new Face(f.at(0, 0, o.d + 0.045), f.n, f.t),
      x - w.w / 2,
      w.v,
      x + w.w / 2,
      w.v + w.h,
      0,
      {
        w: w.w,
        h: w.h,
        sill: 0,
        sashes: w.sashes ?? 3,
        transom: 0.7,
        bars: [1, 1],
        frame: FRAME,
        fw: 0.06,
        deep: 0,
        arch: 0,
        room: 'home',
      },
      0.6,
    )
  }
}
