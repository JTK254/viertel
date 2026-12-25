// The surveyed hips meet a curved eave on Am Stadtgraben. The valley over the
// entrance leads to a second, lower ridge. Heights here are above the porch datum.
import { front, hole, stoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { add, dot, normalOf, sub, unit, type Paint, type V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'

const TILE: Paint = { mat: 'roof-tile', tint: '#bd5026' },
  CAP: Paint = { mat: 'stone', tint: '#ad4725' },
  SLATE: Paint = { mat: 'roof-shingle', tint: '#a39d8d', uv: 1.55 },
  WHITE: Paint = { mat: 'paint', tint: '#e7e5df' },
  METAL: Paint = { mat: 'metal', tint: '#544e48' },
  LEAD: Paint = { mat: 'metal', tint: '#888680' }

/** Same little hip four times. The cheeks return far enough to bed into the roof. */
function dormer(fine: boolean) {
  const d = new Part(),
    m = d.m,
    f = front(),
    w = 0.715,
    h = 1.58
  const p = (u: number, z: number, y = 0) => f.at(u, z, -y)
  m.face([p(-w, -0.15), p(w, -0.15), p(w, h), p(-w, h)], WHITE, fine ? [hole(f, 0, 0.1, 1.14, 1.37)] : [])
  d.on(
    f,
    stoneWindow(
      {
        w: 1.14,
        h: 1.37,
        deep: 0.073,
        sashes: 2,
        bars: [2, 4],
        transom: 0,
        fw: 0.053,
        sill: 0,
        surround: 0,
        trim: WHITE,
        frame: '#efeee8',
      },
      fine,
    ),
    0,
    0.1,
    fine ? 0 : 0.026,
  )
  for (const s of [-1, 1]) {
    const side = [p(w * s, -0.15), p(w * s, -0.15, 2), p(w * s, h, 2), p(w * s, h)]
    m.face(s > 0 ? side : side.reverse(), SLATE)
    if (fine) {
      f.block(m, s * w - 0.036, -0.02, s * w + 0.036, h, -0.06, 0.023, WHITE)
      tube(m, [p(w * s, h, -0.19), p(w * s, h, 1.9)], 0.041, 6, METAL)
    }
  }
  const a = p(-0.89, h, -0.19),
    b = p(0.89, h, -0.19),
    c = p(0.89, h, 2),
    e = p(-0.89, h, 2),
    k = p(0, h + 0.76, 0.67),
    tip = p(0, h + 0.76, 2.7)
  for (const r of [
    [a, b, k],
    [b, c, tip, k],
    [e, a, k, tip],
  ])
    m.face(r, TILE)
  m.face([a, e, c, b], WHITE)
  if (fine) {
    f.block(m, -0.89, h - 0.087, 0.89, h, -0.1, 0.19, METAL)
    f.block(m, -w - 0.04, 0.008, w + 0.04, 0.057, -0.04, 0.115, LEAD)
    for (const q of [a, b, tip]) tube(m, [q, k], 0.05, 8, CAP, true)
  }
  return d
}

/** A skylight lies parallel to the tiles. The panes keep the reflection of the sky. */
function light(out: Part, f: Face, u: number, run: number, pitch: number) {
  const roof = new Face(f.at(u, pitch * run, -run), unit([f.n[0] * pitch, f.n[1] * pitch, 1]), f.t)
  const w = 0.535,
    h = 0.68
  roof.block(out.m, -w, -h, w, h, -0.09, 0.046, METAL)
  for (const s of [-1, 1]) {
    roof.block(out.m, s * w - 0.023, -h, s * w + 0.023, h, 0.04, 0.098, LEAD)
    roof.block(out.m, -w, s * h - 0.024, w, s * h + 0.024, 0.04, 0.098, LEAD)
  }
  out.panes.add(
    roof,
    -w,
    -h,
    w,
    h,
    0.064,
    { w: 2 * w, h: 2 * h, sill: 0, arch: 0, sashes: 1, transom: 0, bars: [1, 1], deep: 0, frame: '#383b3c', fw: 0.043, room: 'dark' },
    0.48,
  )
}

export function roof(out: Part, path: V3[], end: V3, rear: V3, corner: V3, back: V3, eave: number, fine: boolean, at: (u: number) => V3) {
  const m = out.m,
    lift = (a: V3): V3 => [a[0], a[1], eave],
    N = lift(path[0]),
    S = lift(path[path.length - 1]),
    r: V3 = [78.11, 229.15, 17.85],
    s: V3 = [84.09, 219.87, 17.91],
    p: V3 = [91.99, 216.77, eave],
    v: V3 = [90.67, 219.93, 14.96],
    t: V3 = [94.51, 221.66, 14.96]
  // The two valleys return to v. Keep their edges common to both roof planes.
  for (const ring of [
    [lift(back), N, r],
    [lift(corner), lift(back), r, s],
    [S, p, s],
    [p, lift(end), t, v],
    [lift(end), lift(rear), t],
    [lift(rear), lift(corner), v, t],
    [lift(corner), s, p, v],
  ])
    m.face(ring, TILE)
  // Distance along the chord is the same texture coordinate across each strip.
  // Using the normal of each strip to map the tiles would restart the rows at each joint.
  const along = unit(sub(S, N)),
    ridge = sub(s, r),
    start = dot(sub(r, N), along),
    span = dot(ridge, along)
  const high = (q: V3) => add(r, ridge, Math.min(1, Math.max(0, (dot(sub(q, N), along) - start) / span)))
  for (let i = 1; i < path.length; i++) {
    const a = lift(path[i - 1]),
      b = lift(path[i]),
      c = high(b),
      d = high(a)
    const ring = dot(sub(c, d), along) < 0.001 ? [a, b, c] : [a, b, c, d]
    const normal = normalOf(ring),
      first = m.verts
    m.paint(TILE)
    for (const q of ring) m.vert(...q, ...normal, dot(sub(q, N), along), (q[2] - eave) * 1.32)
    m.tri(first, first + 1, first + 2)
    if (ring.length === 4) m.tri(first, first + 2, first + 3)
  }
  const hips = [
    [N, r],
    [lift(back), r],
    [r, s],
    [S, s],
    [v, t],
    [lift(end), t],
    [lift(rear), t],
  ]
  for (const [a, b] of hips) tube(m, [a, b], 0.087, fine ? 10 : 4, CAP, true)
  const F = (a: V3, b: V3) => new Face(lift(a), unit([b[1] - a[1], a[0] - b[0], 0]))
  const wall = (u: number) => new Face(lift(at(u)), F(at(u - 0.2), at(u + 0.2)).n)
  const d = dormer(fine)
  for (const u of [4.38, 7.15, 10.05, 13.04]) out.on(wall(u), d, 0, 0.55, -0.42)
  // Four more dormer shadows in the NRW orthophoto on the courtyard side.
  const yard = F(corner, back)
  for (const u of [2.4, 5.25, 8.1, 10.95]) out.on(yard, d, u, 0.55, -0.42)
  if (!fine) return
  for (const a of [p, lift(corner)]) tube(m, [a, v], 0.064, 8, LEAD)
  light(out, wall(17.65), 0, 1.25, 1.15)
  const side = F(S, p)
  for (const u of [5.03, 8.54]) light(out, side, u, 1.28, 1.165)
  light(out, F(p, end), 2, 1.18, 1.13)
}
