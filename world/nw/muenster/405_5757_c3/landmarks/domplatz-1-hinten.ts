// What rises behind the hall: a cross bar, two side bars and a taller part between them, all of the same stone or of cream
// slabs, then the long brick wing of the 1960s with a glazed top storey, and a pavilion laid out like the wings in front.
// Roofs follow the aerial picture. The sides to the east are measured in a photo from the town house tower; those to the west
// and south are on no free photo and repeat them.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { lathe, tube } from '../../../../../kit/shapes.ts'
import {
  CAP,
  corner,
  CREAM,
  crate,
  DARK,
  deck,
  east,
  GRAVEL,
  GREEN,
  HIGH,
  north,
  PANE,
  ROOF,
  rows,
  south,
  TOP,
  wall,
  west,
  windowPart,
  zOf,
} from './domplatz-1-stein.ts'

const five = [4, 14, 24, 34, 44],
  /** Parapets of the taller part and of the box on it. */ TALL = 21.45,
  BOX = 23.9,
  /** Long wing: parapet, its windows, and the glazed storey. */ LONGTOP = 21.1,
  BRICK: Paint = { mat: 'brick', tint: '#7d5a50' },
  FASCIA: Paint = { mat: 'concrete', tint: '#c9c6bb' },
  UNIT: Paint = { mat: 'metal', tint: '#c6caca' },
  PANEL: Paint = { mat: 'metal', tint: '#3a4046' },
  GLASSROOF: Paint = { mat: 'metal', tint: '#46586a' }

export function rear(out: Part, fine: boolean) {
  const m = out.m,
    win = windowPart(fine, 1.7, 8, 0.2, 0.55),
    high = { top: HIGH, roof: HIGH - 0.55 },
    lid = (x0: number, x1: number, y0: number, y1: number, z: number, p: Paint) =>
      m.face(
        [
          [x0, y0, z],
          [x1, y0, z],
          [x1, y1, z],
          [x0, y1, z],
        ] as V3[],
        p,
      )
  // ---- the cross bar behind the hall, with a sunk terrace
  wall(out, south(17), { u0: 3.2, u1: 26.1, n0: 40, foot: zOf(40), top: HIGH, hit: false }, fine)
  deck(m, { ...high, x: [-26.1, -3.2], y: [10.55, 17], par: [0.6, 0.6, 0.3, 0.6], holes: fine ? [[-24.2, -6.4, 12.4, 14.5]] : [] }, fine)
  lid(-27.4, -1.7, 17, 18.6, 14.0, GLASSROOF)
  if (fine) {
    lid(-24.2, -6.4, 12.4, 14.5, 15.6, GRAVEL)
    south(12.4).panel(m, 6.4, 15.6, 24.2, 17.45, 0, CAP)
    north(14.5).panel(m, -24.2, 15.6, -6.4, 17.45, 0, DARK)
    west(-24.2).panel(m, 12.4, 15.6, 14.5, 17.45, 0, CAP)
    east(-6.4).panel(m, -14.5, 15.6, -12.4, 17.45, 0, CAP)
    crate(m, -25.1, -3.9, 14.75, 15.9, HIGH - 0.6, HIGH - 0.15, UNIT, { mat: 'metal', tint: '#8c9aa6' })
    crate(m, -26, -6.2, 11.9, 12.1, HIGH - 0.6, HIGH - 0.05, CAP)
  }
  // ---- side bars
  const ys = [0, 1, 2, 3, 4].map(i => 38.23 - 1.72 - 3.77 * i)
  for (const s of [1, -1] as const) {
    const [x0, x1] = s > 0 ? [-8.17, -1.84] : [-27.39, -21.06],
      side: Face = s > 0 ? west(x1) : east(x0),
      axes = ys.map(y => s * y),
      foot = -1.7
    wall(
      out,
      side,
      { u0: s > 0 ? 18.1 : -38.23, u1: s > 0 ? 38.23 : -18.1, top: HIGH, foot, holes: rows(out, side, axes, five, win, 1.7) },
      fine,
    )
    wall(
      out,
      south(38.23),
      { u0: -x1, u1: -x0, top: HIGH, foot, holes: rows(out, south(38.23), [-(x0 + x1) / 2], fine ? [14, 24, 34, 44] : [], win, 1.7) },
      fine,
    )
    wall(out, s > 0 ? east(x0) : west(x1), { u0: s > 0 ? -38.23 : 18.1, u1: s > 0 ? -18.1 : 38.23, top: HIGH, foot, hit: false }, fine)
    wall(out, north(18.1), { u0: x0, u1: x1, n0: 40, foot: zOf(40), top: HIGH, hit: false }, fine)
    deck(m, { ...high, x: [x0, x1], y: [18.1, 38.23], par: s > 0 ? [0.4, 0.25, 0.7, 0.75] : [0.4, 0.75, 0.7, 0.25] }, fine)
    if (fine) {
      // the big round duct on trestles, and the flat end of it
      const x = s > 0 ? -4.4 : -25.75
      tube(
        m,
        [
          [x, 26.8, 18.65],
          [x, 21.4, 18.65],
        ],
        0.56,
        12,
        UNIT,
      )
      for (const e of [26.8, 21.4]) lathe(m, [x, e, 18.65], [[0.57, 0]], 3, UNIT)
      crate(m, x - 0.75, x + 0.75, 18.6, 21.5, HIGH - 0.4, 19.2, UNIT)
      for (const y of [22, 23.6, 25.8]) crate(m, x - 0.6, x + 0.6, y - 0.06, y + 0.06, HIGH - 0.55, 18.2, DARK)
      crate(m, x + s * 1.3 - 0.35, x + s * 1.3 + 0.35, 21.4, 23.4, HIGH - 0.55, 18.6, UNIT)
    }
  }
  lid(-9.3, -8.17, 18.1, 38.23, ROOF, GRAVEL)
  lid(-21.06, -19.93, 18.1, 38.23, ROOF, GRAVEL)
  for (const x of [-8.17, -19.93]) south(38.23).panel(m, -x, -1.7, -x + 1.13, ROOF, 0, DARK)
  // ---- the taller part, cream slabs, and the closed box on its roof
  const M: V3 = [-19.93, -9.3, 39.63],
    e = east(M[0]),
    w = west(M[1]),
    foot = -1.8
  wall(
    out,
    north(18.1),
    {
      u0: M[0],
      u1: M[1],
      n0: 44,
      foot: zOf(44),
      top: TALL,
      p: CREAM,
      hit: false,
      holes: rows(out, north(18.1), [-17.6, -14.6, -11.6], [54], win, 1.7),
    },
    fine,
  )
  wall(out, e, { u0: -M[2], u1: -18.1, top: TALL, foot, p: CREAM, holes: rows(out, e, [-27.55, -24.75, -19], [54], win, 1.7) }, fine)
  wall(
    out,
    w,
    { u0: 18.1, u1: M[2], top: TALL, foot, p: CREAM, holes: rows(out, w, [19, 21.9, 24.75, 27.6, 30.5, 33.3, 36.2], [54], win, 1.7) },
    fine,
  )
  wall(
    out,
    south(M[2]),
    { u0: -M[1], u1: -M[0], top: TALL, foot, p: CREAM, holes: rows(out, south(M[2]), [10.9, 17.9], fine ? [...five, 54] : [], win, 1.7) },
    fine,
  )
  deck(m, { x: [M[0], M[1]], y: [18.1, M[2]], top: TALL, roof: TALL - 0.55, par: [0.65, 0.65, 0.65, 0.7] }, fine)
  crate(m, -21.7, -15.5, 29.7, 37.2, ROOF, BOX, CREAM, CAP)
  if (fine) {
    m.face(
      [
        [-21.1, 30.3, BOX + 0.012],
        [-16.1, 30.3, BOX + 0.012],
        [-16.1, 36.6, BOX + 0.012],
        [-21.1, 36.6, BOX + 0.012],
      ] as V3[],
      GREEN,
    )
    const rail: Paint = { mat: 'metal', tint: '#c9cccb' }
    for (const z of [0.55, 1.05]) {
      tube(
        m,
        [
          [-10.6, 38.6, TALL + z - 0.3],
          [-10.6, 19.2, TALL + z - 0.3],
          [-18.9, 19.2, TALL + z - 0.3],
          [-18.9, 29.6, TALL + z - 0.3],
        ],
        0.028,
        4,
        rail,
      )
    }
    for (let i = 0; i < 9; i++) crate(m, -10.63, -10.57, 19.6 + i * 2.3, 19.66 + i * 2.3, TALL - 0.55, TALL + 0.75, rail)
    crate(m, -15.3, -14, 36.5, 45, TALL - 0.5, TALL - 0.2, GLASSROOF)
    crate(m, -13.3, -12.8, 31.4, 32.4, TALL - 0.55, TALL + 0.5, UNIT)
    crate(m, -16, -15.5, 22, 23, TALL - 0.55, TALL + 0.6, UNIT)
  }
  // ---- glazed joint, then the long brick wing
  for (const [f, u0, u1] of [
    [east(-16.15), -42.23, -39.63],
    [west(-13.04), 39.63, 42.23],
  ] as const) {
    f.panel(m, u0, -1.8, u1, 20.4, 0, DARK)
    if (fine) for (const s of five) out.panes.add(f, u0 + 0.1, zOf(s), u1 - 0.1, zOf(s + 8), 0.02, { ...PANE, sashes: 2 }, s / 7)
    out.hit.face([f.at(u0, -1.8), f.at(u1, -1.8), f.at(u1, 20), f.at(u0, 20)])
  }
  lid(-16.15, -13.04, 39.63, 42.23, 20.4, GLASSROOF)
  longWing(out, fine)
  pavilion(out, fine)
}

function longWing(out: Part, fine: boolean) {
  const m = out.m,
    [x0, x1, y0, y1] = [-21.15, -8.2, 42.23, 83.3],
    sides = [east(x0), west(x1)],
    foot = -1.8,
    pane = { ...PANE, frame: '#c9ccca', fw: 0.07 }
  for (const [i, f] of sides.entries()) {
    // t runs from the south end to the north end on both sides
    const u = (t: number) => (i ? y1 - t : t - y1),
      span = (a: number, b: number): [number, number] => (i ? [u(b), u(a)] : [u(a), u(b)]),
      panel = (a: number, b: number, v0: number, v1: number, d: number, p: Paint) => {
        const [c, e] = span(a, b)
        f.panel(m, c, v0, e, v1, d, p)
      }
    panel(0, 41.07, foot, 17.4, 0, BRICK)
    out.hit.face([
      f.at(span(0, 41.07)[0], foot),
      f.at(span(0, 41.07)[1], foot),
      f.at(span(0, 41.07)[1], LONGTOP),
      f.at(span(0, 41.07)[0], LONGTOP),
    ])
    // stair tower at the north end, louvres at the south end, glass between them
    panel(34.1, 41.07, 17.4, LONGTOP, 0, BRICK)
    panel(0, 11.75, 17.4, LONGTOP, -0.05, { mat: 'metal', tint: '#4a4d4e' })
    if (fine)
      for (let k = 0; k < 24; k++) panel(0.1 + k * 0.485, 0.3 + k * 0.485, 17.7, LONGTOP - 0.1, 0.02, { mat: 'metal', tint: '#85888a' })
    panel(11.75, 34.1, 17.4, LONGTOP, -0.02, FASCIA)
    for (const [a, b] of [
      [11.95, 17.5],
      [17.75, 23.25],
      [23.5, 28.9],
      [29.15, 34],
    ]) {
      const [c, e] = span(a, b)
      out.panes.add(f, c, 17.72, e, 20.2, 0.01, { ...pane, frame: '#d3d2ca', fw: 0.13, sashes: 4, transom: 0.36, room: 'office' }, a / 40)
      if (fine) f.block(m, c - 0.18, 17.6, c, LONGTOP + 0.1, 0, 0.16, FASCIA)
    }
    if (fine) {
      const [c, e] = span(11.75, 34.1)
      f.block(m, c, 17.38, e, 17.62, 0, 0.3, FASCIA)
    }
    for (const [k, v] of [14.71, 11.38, 8.05, 4.72, 1.39].entries()) {
      if (!fine) {
        const [c, e] = span(0.6, 38.4)
        out.panes.add(f, c, v, e, v + 1.9, 0.02, { ...pane, frame: '#55595c', sashes: 14, fw: 0.2 }, k / 7)
        continue
      }
      for (const [a, b, n] of [
        [0.6, 5.7, 4],
        [6.25, 11.4, 4],
        [12, 17.1, 4],
        [17.85, 22.9, 4],
        [23.55, 28.6, 4],
        [29.2, 34.05, 4],
        [34.9, 38.4, 3],
      ]) {
        const [c, e] = span(a, b)
        f.panel(m, c, v, e, v + 1.9, 0.012, PANEL)
        const w = 0.86,
          gap = (e - c - 0.16 - n * w) / (n - 1)
        for (let j = 0; j < n; j++)
          out.panes.add(f, c + 0.08 + j * (w + gap), v + 0.08, c + 0.08 + j * (w + gap) + w, v + 1.82, 0.024, pane, a / 40 + k / 7 + j / 11)
      }
    }
  }
  for (const [f, a, b] of [
    [south(y1), -x1, -x0],
    [north(y0), x0, x1],
  ] as const) {
    f.panel(m, a, foot, b, LONGTOP, 0, BRICK)
    out.hit.face([f.at(a, foot), f.at(b, foot), f.at(b, LONGTOP), f.at(a, LONGTOP)])
  }
  deck(m, { x: [x0, x1], y: [y0, y1], top: LONGTOP, roof: LONGTOP - 0.35, par: [0.35, 0.45, 0.3, 0.45] }, fine)
  if (fine) {
    // long air handling units in a sunk strip, and the raised strip of the corridor
    for (const [a, b, c, d, h] of [
      [-14.1, -12.4, 64.5, 78, 2.3],
      [-16, -14.35, 66.5, 78.8, 2.5],
      [-15.6, -12.2, 47, 62.5, 2.4],
      [-18.6, -16.8, 56, 64, 1.5],
    ]) {
      crate(m, a, b, c, d, LONGTOP - 0.4, LONGTOP + h, UNIT)
      for (let y = c + 2.4; y < d - 1; y += 2.4)
        for (const f of [east(a), west(b)])
          f.panel(m, f.t[1] > 0 ? y - 0.03 : -y - 0.03, LONGTOP - 0.3, f.t[1] > 0 ? y + 0.03 : -y + 0.03, LONGTOP + h, 0.012, DARK)
    }
    for (const x of [-11.6, -17.4]) crate(m, x - 0.12, x + 0.12, 45, 80, LONGTOP - 0.35, LONGTOP + 0.25, CAP)
  }
  // the lower end to the south, and the way over to the pavilion
  const [lx0, lx1, ly1, top] = [-13.8, -8.25, 94.3, 14.1]
  for (const [f, a, b] of [
    [west(lx1), y1, ly1],
    [east(lx0), -ly1, -y1],
    [south(ly1), -lx1, -lx0],
  ] as const) {
    f.panel(m, a, foot, b, top, 0, BRICK)
    out.hit.face([f.at(a, foot), f.at(b, foot), f.at(b, top), f.at(a, top)])
    for (const v of [11.38, 8.05, 4.72, 1.39])
      out.panes.add(f, a + 0.7, v, b - 0.7, v + 1.9, 0.02, { ...pane, sashes: b - a > 8 ? 7 : 4, fw: 0.1 }, v / 9)
  }
  deck(m, { x: [lx0, lx1], y: [y1, ly1], top, roof: top - 0.3, par: [0, 0.3, 0.3, 0.3] }, fine)
  const [by0, by1] = [78.61, 81.4]
  for (const [f, a, b] of [
    [north(by0), -8.25, -2],
    [south(by1), 2, 8.25],
  ] as const) {
    f.panel(m, a, foot, b, 12.6, 0, DARK)
    out.hit.face([f.at(a, foot), f.at(b, foot), f.at(b, 12), f.at(a, 12)])
    for (const s of [4, 14, 24]) out.panes.add(f, a + 0.1, zOf(s), b - 0.1, zOf(s + 8), 0.02, { ...PANE, sashes: 3 }, s / 9)
  }
  m.face(
    [
      [-8.25, by0, 12.6],
      [-2, by0, 12.6],
      [-2, by1, 12.6],
      [-8.25, by1, 12.6],
    ] as V3[],
    GRAVEL,
  )
}

/** The pavilion in the south: two bars, two boxes, and a raised box in the middle where the wings have their light well. */
function pavilion(out: Part, fine: boolean) {
  const m = out.m,
    foot = -1.6,
    win = windowPart(fine, 1.66, 8, 0.2, 0.7),
    four = [4, 14, 24, 34],
    axes = [0, 1, 2, 3].map(i => 0.3 + 3.63 * i),
    base = { top: TOP, roof: ROOF }
  const N = north(73.15),
    S = south(95.84)
  wall(out, N, { u0: -2, u1: 13.52, foot, holes: rows(out, N, axes, four, win) }, fine)
  wall(
    out,
    S,
    {
      u0: -13.47,
      u1: 2,
      foot,
      holes: rows(
        out,
        S,
        axes.map(a => -a),
        four,
        win,
      ),
    },
    fine,
  )
  for (const [y0, y1] of [
    [73.15, 79.53],
    [89.52, 95.84],
  ]) {
    wall(out, west(13.5), { u0: y0, u1: y1, foot }, fine)
    wall(out, east(-2), { u0: -y1, u1: -y0, foot }, fine)
    deck(m, { ...base, x: [-2, 13.5], y: [y0, y1], par: y0 < 80 ? [0.7, 0.6, 0.25, 0.6] : [0.25, 0.6, 0.6, 0.6] }, fine)
  }
  wall(out, south(79.53), { u0: -13.5, u1: -12.1, foot, hit: false }, fine)
  wall(out, north(89.52), { u0: 12.1, u1: 13.5, foot, hit: false }, fine)
  wall(out, north(89.52), { u0: -2, u1: -0.66, foot, hit: false }, fine)
  const W = west(14.9),
    turned = fine ? four : [],
    [a, b] = corner(out, north(80.7), 14.9, W, 80.7, turned, fine),
    [c, d] = corner(out, W, 88.3, south(88.3), -14.9, turned, fine)
  wall(out, north(80.7), { u0: 12.1, u1: 14.9, foot, holes: a }, fine)
  wall(out, W, { u0: 80.7, u1: 88.3, foot, holes: [...b, ...c] }, fine)
  wall(out, south(88.3), { u0: -14.9, u1: -12.1, foot, holes: d }, fine)
  wall(out, west(12.15), { u0: 79.53, u1: 80.7, foot, hit: false }, fine)
  wall(out, west(12.15), { u0: 88.3, u1: 89.52, foot, hit: false }, fine)
  const E = east(-3.4),
    [g, h] = corner(out, south(88.3), 3.4, E, -88.3, turned, fine)
  wall(out, south(88.3), { u0: 0.66, u1: 3.4, foot, holes: g }, fine)
  wall(out, E, { u0: -88.3, u1: -80.7, foot, holes: h }, fine)
  wall(out, east(-0.66), { u0: -89.52, u1: -88.3, foot, hit: false }, fine)
  wall(out, north(80.7), { u0: -3.4, u1: -2, foot, hit: false }, fine)
  deck(m, { ...base, x: [-3.4, 14.9], y: [80.7, 88.3], par: [0, 0.6, 0, 0.6] }, fine)
  for (const [y0, y1] of [
    [79.53, 80.7],
    [88.3, 89.52],
  ])
    m.face(
      [
        [-2, y0, 13.9],
        [12.15, y0, 13.9],
        [12.15, y1, 13.9],
        [-2, y1, 13.9],
      ] as V3[],
      GRAVEL,
    )
  if (!fine) return
  for (const [y0, y1] of [
    [79.53, 80.7],
    [88.3, 89.52],
  ]) {
    south(y0).panel(m, -12.15, 13.9, 2, ROOF, 0, CAP)
    north(y1).panel(m, -2, 13.9, 12.15, TOP, 0, CAP)
  }
  for (const [x0, x1, y0, y1] of [
    [12, 14.9, 80.7, 81.3],
    [12, 14.9, 87.75, 88.3],
    [-3.4, 0.4, 87.75, 88.3],
  ])
    crate(m, x0, x1, y0, y1, ROOF, TOP, CAP)
  crate(m, 2.7, 8.8, 80.7, 88.35, ROOF, 17.8, { mat: 'dressed', tint: '#c2bab0' }, CAP)
  m.face(
    [
      [3.2, 81.2, 17.815],
      [8.2, 81.2, 17.815],
      [8.2, 87.7, 17.815],
      [3.2, 87.7, 17.815],
    ] as V3[],
    GREEN,
  )
}
