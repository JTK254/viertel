// The new wing of Rothenburg 44, left of the old gable and behind its corner: red clinker, bands of windows in dark metal
// that stand out of the wall, a black ground floor, zinc and slate; and the roofs and yard buildings behind both houses.
// The survey draws one saddle roof over all of it. The photos and the aerial picture show two that meet in a valley.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { F } from './markt-parts.ts'
import { field, FRAME, leaves, optician } from './rothenburg-44-laden.ts'
import { BRICK } from './rothenburg-44-teile.ts'
import { sheet } from './rothenburg-plan.ts'

const CLINKER: Paint = { mat: 'brick', tint: '#744940', uv: 1.15 },
  BLACK: Paint = { mat: 'paint', tint: '#121416' },
  BRONZE: Paint = { mat: 'paint', tint: '#2a2b2b' },
  ZINC: Paint = { mat: 'metal', tint: '#7d878a' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#4e555d' },
  YARD: Paint = { mat: 'plaster', tint: '#b9b4a8' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#66676a' },
  LOW = -0.25
/** Corners of the wing: back and front of its west side, and where its front meets the old house. */
const N: V2 = [-6.48, 12.39],
  C: V2 = [-6.2, 3.06],
  E: V2 = [-0.19, 2.95]
/** Ridge of the wing (y, z) and rise of its slopes; ridge of the old house (x, z) and rise of its western slope. */
const RY = 7.85, RZ = 18.1, M = 1.292, OX = 5.15, OZ = 18.5, K = 1.295, KE = 1.27, BACK = 15.7, GABLE = 0.47 // prettier-ignore
const PANE: WindowLook = {
  w: 0.6,
  h: 2,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#242626',
  fw: 0.03,
  deep: 0.03,
  arch: 0,
  room: 'office',
}

/** Window of three lights in a box of dark metal that stands 9 cm out of the wall. Origin: middle of its lower edge. */
function boxWindow(h: number, transom: number, fine: boolean): Part {
  const out = new Part(),
    W = 2.38,
    B = 0.14,
    l = (W - 4 * B) / 3
  if (!fine) {
    out.panes.add(F, -W / 2, 0, W / 2, h, 0.05, { ...PANE, sashes: 3 as 2, fw: 0.12 }, 0.3)
    return out
  }
  const m = out.m
  for (const v of [0, h - B]) F.block(m, -W / 2, v, W / 2, v + B, -0.04, 0.09, BRONZE)
  for (let i = 0; i < 4; i++) {
    const u = -W / 2 + i * (l + B)
    F.block(m, u, B, u + B, h - B, -0.04, i % 3 ? 0.06 : 0.09, BRONZE)
    if (i === 3) break
    const a = u + B
    if (transom) F.block(m, a, transom - 0.06, a + l, transom + 0.06, -0.04, 0.05)
    out.panes.add(F, a, B, a + l, transom ? transom - 0.06 : h - B, -0.03, PANE, 0.2 + i * 0.27)
    if (transom) out.panes.add(F, a, transom + 0.06, a + l, h - B, -0.03, PANE, 0.2 + i * 0.27)
  }
  return out
}
const zS = (y: number) => RZ - M * Math.abs(RY - y),
  zW = (x: number) => OZ - K * (OX - x)

export function wing(out: Part, fine: boolean) {
  const m = out.m,
    { f, L } = sheet(C, E, 0),
    west = sheet(N, C, 0),
    rows = [
      { v: 5.53, h: 2.33, win: boxWindow(2.33, 0.82, fine) },
      { v: 8.98, h: 1.64, win: boxWindow(1.64, 0, fine) },
    ],
    hole = (g: typeof f, u: number, r: (typeof rows)[number]) => [
      g.at(u - 1.15, r.v + 0.03),
      g.at(u + 1.15, r.v + 0.03),
      g.at(u + 1.15, r.v + r.h - 0.03),
      g.at(u - 1.15, r.v + r.h - 0.03),
    ]
  // ---- front
  m.face([f.at(0, 4.22), f.at(L, 4.22), f.at(L, 11.65), f.at(0, 11.65)], CLINKER, fine ? rows.map(r => hole(f, 2.87, r)) : [])
  for (const r of rows) out.on(f, r.win, 2.87, r.v)
  out.hit.face([f.at(0, LOW), f.at(L, LOW), f.at(L, 11.65), f.at(0, 11.65)])
  const D = [0.55, 2.88, -0.05, 3.93],
    S = [3.4, 5.72, 0.42, 3.93],
    cut = (r: number[]) => [f.at(r[0], r[2]), f.at(r[1], r[2]), f.at(r[1], r[3]), f.at(r[0], r[3])]
  m.face([f.at(0, LOW), f.at(L, LOW), f.at(L, 4.22), f.at(0, 4.22)], BLACK, fine ? [cut(D), cut(S)] : [])
  // ---- west side: no photo shows it from near. Its windows are glimpsed from Königsstraße; the rest follows the front.
  const peak = N[1] - RY
  m.face(
    [
      west.f.at(0, LOW),
      west.f.at(west.L, LOW),
      west.f.at(west.L, zS(3.06) - 0.1),
      west.f.at(peak, RZ - 0.1),
      west.f.at(0, zS(12.39) - 0.1),
    ],
    CLINKER,
  )
  out.hit.face([west.f.at(0, LOW), west.f.at(west.L, LOW), west.f.at(west.L, 11.7), west.f.at(0, 11.7)])
  for (const r of rows) for (const u of [2.7, 6.6]) out.on(west.f, r.win, u, r.v, 0.0)
  west.f.panel(m, west.L - 4.1, LOW, west.L, 4.22, 0.02, BLACK)
  out.panes.add(west.f, west.L - 3.6, 0.42, west.L - 0.5, 3.93, 0.035, { ...PANE, sashes: 2, fw: 0.06, room: 'shop' }, 0.6)
  roofs(out, fine)
  if (!fine) {
    out.panes.add(f, D[0], 0, D[1], 3.93, 0.02, { ...PANE, sashes: 2, fw: 0.08, room: 'hall' }, 0.2)
    out.panes.add(f, S[0], S[2], S[1], S[3], 0.02, { ...PANE, sashes: 1, fw: 0.06, room: 'shop' }, 0.7)
    F.panel(m, C[0], 11.61, 0, 11.91, -2.82, ZINC)
    return
  }
  // ---- the black ground floor
  for (const r of [D, S]) {
    const q: V2[] = [[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]] // prettier-ignore
    m.paint(BLACK)
    q.forEach((a, i) => m.face([f.at(...a, 0), f.at(...q[(i + 1) % 4], 0), f.at(...q[(i + 1) % 4], -0.2), f.at(...a, -0.2)]))
  }
  field(out, f, S[0], S[2], S[1], S[3], 0.05, [], -0.12)
  optician(out, sheet([C[0] + 3.3, C[1] - 0.06 + 0.16], [C[0] + 5.8, C[1] - 0.107 + 0.16], 0).f, 0, 2.5, 0.12, 3.98, 2.1, [], 5, 11)
  out.signs.push({ text: 'Augenweide', at: f.at(4.75, 2.02, -0.105), bearing: 180 + 1, w: 0.95, h: 0.17, kind: 'letters', fg: '#d8d8d4' })
  // the way up to the flats: a door between two plain panels, one with letter boxes, glass above
  const [a, b, , t] = D,
    g = sheet([C[0], C[1] + 0.2], [E[0], E[1] + 0.2], 0).f
  const dark: WindowLook = { ...PANE, frame: '#1f2123', fw: 0.045, room: 'hall' }
  out.panes.add(g, a, 2.46, b, t, 0, { ...dark, sashes: 3 as 2, w: 2.3, h: 1.5 }, 0.35)
  out.panes.add(g, 1.18, 0.02, 2.24, 2.4, 0, { ...dark, w: 1.06, h: 2.4 }, 0.15)
  g.block(m, a, 2.38, b, 2.48, 0, 0.05, FRAME)
  for (const [x0, x1] of [[a, 1.18], [2.24, b]]) g.panel(m, x0, LOW, x1, 2.4, 0.01, { mat: 'paint', tint: '#2b2f31' }) // prettier-ignore
  g.panel(m, a, LOW, b, 0.03, 0.02, BLACK)
  // letter boxes under a row of name plates, and a board with the doctors' hours: both without words
  g.block(m, 0.62, 0.47, 1.1, 1.57, 0.01, 0.028, { mat: 'paint', tint: '#cfd0cc' })
  for (let i = 0; i < 6; i++) g.panel(m, 0.65, 0.52 + i * 0.17, 1.07, 0.535 + i * 0.17, 0.034, BLACK)
  for (let i = 0; i < 5; i++) g.panel(m, 0.72, 0.62 + i * 0.17, 0.99, 0.64 + i * 0.17, 0.034, BLACK)
  g.block(m, 2.33, 0.47, 2.8, 1.9, 0.01, 0.025, { mat: 'paint', tint: '#a3bdb2' })
  for (let i = 0; i < 5; i++) g.panel(m, 2.37, 0.56 + i * 0.27, 2.76, 0.74 + i * 0.27, 0.031, { mat: 'paint', tint: '#d3dad4' })
  tube(m, [g.at(1.3, 0.95, 0.02), g.at(1.3, 0.97, 0.07), g.at(1.3, 1.5, 0.07), g.at(1.3, 1.52, 0.02)], 0.013, 5, {
    mat: 'metal',
    tint: '#b9b8b2',
  })
  // ---- gutter of zinc, and the bit of wall that rises beside it at the corner
  f.block(m, 0.42, 11.61, L + 0.06, 11.91, -0.1, 0.12, ZINC)
  f.block(m, 0, 11.6, 0.44, 12.1, -0.3, 0.012, CLINKER)
  out.stain('ledge', f, 0.4, 10.7, L, 11.61, 0.35)
  for (const r of rows) out.stain('sill', f, 1.68, r.v - 0.8, 4.06, r.v, 0.35)
  dormer(out, -2.5, -0.36, 3.32, 11.86, 13.15, [0.42, 1.2])
  dormer(out, 0.45, 2.15, 4.75, 13.9, 15.3, [0.3])
}
/** Dormer of zinc with two small windows, its front at `y`. */
function dormer(out: Part, x0: number, x1: number, y: number, z0: number, z1: number, at: number[]) {
  const m = out.m,
    b = RY - (RZ - z1) / M, // where its flat roof meets the slope
    f = sheet([x0, y], [x1, y], 0).f,
    w = x1 - x0
  f.panel(m, 0, z0, w, z1, 0, ZINC)
  m.face([[x0, b, z1], [x0, y + (z0 - zS(y)) / M, z0], [x0, y, z0], [x0, y, z1]] as V3[], ZINC) // prettier-ignore
  m.face([[x1, y, z0], [x1, b, z1], [x1, y, z1]] as V3[], ZINC) // prettier-ignore
  prism(m, [[x0 - 0.06, y - 0.08], [x1 + 0.06, y - 0.08], [x1 + 0.06, b + 0.05], [x0 - 0.06, b + 0.05]], z1 - 0.02, z1 + 0.08, ZINC) // prettier-ignore
  for (const u of at) {
    f.block(m, u - 0.045, z0 + 0.14, u + 0.575, z1 - 0.32, 0, 0.03, BRONZE)
    out.panes.add(f, u, z0 + 0.19, u + 0.53, z1 - 0.37, 0.042, { ...PANE, fw: 0.035 }, u * 0.4)
  }
}
/** Slate over both houses, and what stands behind them in the yard, as the aerial picture shows it. */
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    W = -0.1,
    top: V3 = [OX - (OZ - RZ) / K, RY, RZ],
    eave = 2.97,
    y0 = RY - (RZ - zW(W)) / M,
    y1 = RY + (RZ - zW(W)) / M,
    low: V3 = [OX - (OZ - zS(eave)) / K, eave, zS(eave)],
    e = [10.6, 10.42],
    wx = (y: number) => C[0] - 0.015 - (y - C[1]) * 0.03, // the roof ends level with the western wall
    slopes: V3[][] = [
      [[wx(eave), eave, zS(eave)], low, top, [wx(RY), RY, RZ]],
      [[W, y1, zW(W)], [wx(y1), y1, zW(W)], [wx(RY), RY, RZ], top],
      [[W, GABLE, zW(W)], [OX, GABLE, OZ], [OX, BACK, OZ], [W, BACK, zW(W)], [W, y1, zW(W)], top, low, [W, y0, zW(W)]],
      [[e[0], GABLE, OZ - KE * (e[0] - OX)], [e[1], BACK, OZ - KE * (e[1] - OX)], [OX, BACK, OZ], [OX, GABLE, OZ]],
    ] // prettier-ignore
  for (const s of slopes) m.face(s, SLATE)
  // north end of the old house, east wall, yard side of the wing
  m.face([[10.34, BACK, LOW], [W, BACK, LOW], [W, BACK, zW(W)], [OX, BACK, OZ], [10.34, BACK, OZ - KE * (10.4 - OX)]], YARD) // prettier-ignore
  m.face(
    [
      [10.4, 3.12, LOW],
      [10.34, BACK, LOW],
      [10.34, BACK, 11.86],
      [10.4, 3.12, 11.76],
    ],
    { ...(BRICK as object), k: 0.8 } as Paint,
  )
  out.hit.face([
    [10.41, 3.33, LOW],
    [10.34, BACK, LOW],
    [10.34, BACK, 11.8],
    [10.41, 3.33, 11.8],
  ])
  const flat: V2[] = [[W, 12.5], [W, BACK], [1.6, BACK], [1.6, 29.27], [-3.69, 29.36], [-3.6, 24.89], [-4.47, 24.24], [-4.44, 18.66], [-5.29, 17.94], [-5.18, 12.61], N], // prettier-ignore
    box: V2[] = [[1.6, BACK], [10.34, BACK], [10.32, 18.74], [10.19, 20.14], [8.98, 20.04], [8.96, 20.6], [1.6, 20.6]], // prettier-ignore
    rear: V2[] = [[1.6, 20.6], [8.96, 20.6], [8.88, 29.18], [1.6, 29.27]] // prettier-ignore
  prism(m, flat, LOW, 11.9, YARD, FLAT)
  prism(m, box, LOW, 14.3, { mat: 'metal', tint: '#a9adab' }, { mat: 'copper', tint: '#b4bfc5' }) // white sheets with ribs
  prism(m, rear, LOW, 8.6, YARD, { mat: 'roof-flat', tint: '#4d4e50' })
  for (const r of [flat, box, rear]) prism(out.hit, r, LOW, 8.6)
  if (!fine) return
  // a white rim round the flat roof, and windows on the yard
  for (const [a, b] of [
    [flat[4], flat[5]],
    [flat[6], flat[7]],
    [flat[8], flat[9]],
  ]) {
    // prettier-ignore
    const { f, L } = sheet(a, b, 0)
    f.block(m, 0, 11.7, L, 12.15, -0.25, 0.04, { mat: 'plaster', tint: '#d8d6cf' })
    for (const v of [2.2, 5.6, 8.9]) for (let u = 0.9; u < L - 1.2; u += 2.3) out.panes.add(f, u, v, u + 1.2, v + 1.5, 0.015, { ...PANE, w: 1.2, h: 1.5, sashes: 2, frame: '#d9d7d0', fw: 0.06, room: 'home' }, u * 0.13 + v * 0.07) // prettier-ignore
  }
  // the walls on the lane behind: a zinc coping, few windows and a rain pipe; no photo shows them
  for (const [a, b, h] of [
    [flat[3], flat[4], 11.9],
    [rear[2], rear[3], 8.6],
  ] as [V2, V2, number][]) {
    const { f, L } = sheet(a, b, 0)
    f.block(m, 0, h - 0.06, L, h + 0.12, -0.25, 0.05, ZINC)
    for (const v of [2.4, 5.7, 9]) if (v + 1.6 < h) for (const u of [L * 0.2, L * 0.56]) out.panes.add(f, u, v, u + 1.1, v + 1.4, 0.015, { ...PANE, w: 1.1, h: 1.4, sashes: 2, frame: '#d9d7d0', fw: 0.06, room: 'home' }, u * 0.17 + v * 0.05) // prettier-ignore
    tube(m, [f.at(L - 0.3, 0, 0.09), f.at(L - 0.3, h - 0.06, 0.09)], 0.05, 6, ZINC)
  }
  for (const [x, y] of [[-3.1, 24.8], [-1.6, 22.2], [0.2, 26]]) prism(m, [[x - 0.6, y - 0.8], [x + 0.6, y - 0.8], [x + 0.6, y + 0.8], [x - 0.6, y + 0.8]], 11.9, 12.2, ZINC, { mat: 'paint', tint: '#9fb0b8' }) // prettier-ignore
  // ridges and valleys, the verge at the west end, windows in the eastern slope
  for (const l of [[[wx(RY), RY, RZ], top], [[OX, GABLE, OZ], [OX, BACK, OZ]]] as V3[][]) tube(m, l.map((q): V3 => [q[0], q[1], q[2] + 0.02]), 0.07, 5, { ...(SLATE as object), k: 0.9 } as Paint) // prettier-ignore
  const verge = (a: V3, b: V3) => {
    const at = (q: V3, x: number, z: number): V3 => [q[0] + x, q[1], q[2] + z]
    m.face([at(a, -0.01, -0.24), at(b, -0.01, -0.24), at(b, -0.01, 0.05), at(a, -0.01, 0.05)], ZINC)
    m.face([at(a, -0.01, 0.05), at(b, -0.01, 0.05), at(b, 0.15, 0.05), at(a, 0.15, 0.05)])
  }
  verge([wx(RY), RY, RZ], [wx(eave), eave, zS(eave)])
  verge([wx(y1), y1, zW(W)], [wx(RY), RY, RZ])
  const n: V3 = [KE / Math.hypot(KE, 1), 0, 1 / Math.hypot(KE, 1)],
    on = (x: number, y: number, d: number): V3 => [x + n[0] * d, y, OZ - KE * (x - OX) + n[2] * d]
  for (const [xa, xb, ya, yb] of [
    [6.5, 7.6, 12.2, 13.3],
    [7.2, 8, 7.8, 9.8],
    [9, 10, 9.4, 10.8],
    [8.6, 9.7, 4, 7.7],
  ]) {
    // prettier-ignore
    m.face([on(xb, ya, 0.09), on(xb, yb, 0.09), on(xa, yb, 0.09), on(xa, ya, 0.09)], { mat: 'paint', tint: '#59666f' })
    m.face([on(xb, ya, 0), on(xb, yb, 0), on(xb, yb, 0.09), on(xb, ya, 0.09)], FRAME)
    m.face([on(xb, ya, 0), on(xb, ya, 0.09), on(xa, ya, 0.09), on(xa, ya, 0)])
  }
  // hidden sheets inside: they look away from the sun, as only such faces throw a shadow
  const S: Paint = { mat: 'plaster', tint: '#8a857b' }
  m.face(
    [
      [W, 3.45, 4.15],
      [-6, 3.45, 4.15],
      [-6, 3.45, 12.1],
      [W, 3.45, 12.1],
    ],
    S,
  )
  m.face(
    (
      [
        [10.2, BACK - 0.2, 0],
        [10.2, 3.8, 0],
        [10.2, 3.8, 11.7],
        [10.2, BACK - 0.2, 11.7],
      ] as V3[]
    ).reverse(),
    S,
  )
  m.face(slopes[0].map((q): V3 => [q[0], q[1], q[2] - 0.25]).reverse(), S)
  m.face(slopes[3].map((q): V3 => [q[0], q[1], q[2] - 0.25]).reverse(), S)
}
