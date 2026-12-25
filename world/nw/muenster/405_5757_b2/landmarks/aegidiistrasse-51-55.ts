// Aegidiistraße 51 to 56, the rebuilt row that closes the view out of Grüne Gasse: two steep gables, three shop houses, one more gable.
//
// Outline, eaves (9.8 m) and ridge (16.7 m): survey. Heights, bands and shops of 53 to 55: the street picture named below. Places
// along the fronts of 54 to 56: the square-on photo of 2019 (Aegidiistraße 54 + 55), 54.1 pixels to the metre at 1500 px
// width; 54 and 55 measure 9.6 and 9.8 m in it against 9.5 and 9.9 m in the survey. The photo cuts 56 after its second axis: the
// peak of its gable (3.7 m along) comes from the aerial picture, the right half is ASSUMED to mirror the left. 51 and 52: proportions from the two photos of 2019, scaled to their
// surveyed widths of 8.1 and 10.4 m, so their heights are good to about 0.4 m. ASSUMED: the backs. The shop names are invented.
import { front, holeOf, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'
import { evenly, pane, portal, set } from './teile.ts'

const AT: V2 = [62, 125.6],
  Z = 57.05,
  LOW = -0.6,
  EAVE = 9.75,
  RIDGE = 16.65
const SLIP: Paint = { mat: 'brick-fine', tint: '#453b38' },
  BRICK: Paint = { mat: 'brick', tint: '#543e3a' },
  LIGHT: Paint = { mat: 'plaster', tint: '#dbd7cd' },
  CREAM: Paint = { mat: 'paint', tint: '#dccf9f' },
  SAND: Paint = { mat: 'stone', tint: '#bfb397' },
  ROSE: Paint = { mat: 'stone', tint: '#cbbcb0' },
  BROWN: Paint = { mat: 'roof-tile', tint: '#594b42' },
  ORANGE: Paint = { mat: 'roof-tile', tint: '#80402b' },
  LEAD: Paint = { mat: 'metal', tint: '#4b4e50' },
  GLASS: Paint = { mat: 'metal', tint: '#262b2e' }
const q = (x: number, y: number): V2 => [x - AT[0], y - AT[1]]
const K = [q(41.72, 101.82), q(46.54, 108.27), q(53.3, 116.1), q(59.3, 122.8), q(66, 129.5), q(73, 136.5), q(78.43, 142.23)],
  BACK = [q(31.66, 108.49), q(36.41, 114.78), q(43, 123.2), q(49.1, 130), q(55.8, 136.6), q(64.2, 145.3), q(69.08, 148.95)]

type House = { a: V2; b: V2; c: V2; d: V2; L: number; f: Face; at: (u: number, k: number, z: number) => V3 }
const house = (i: number): House => {
  const [a, b, c, d] = [K[i], K[i + 1], BACK[i + 1], BACK[i]],
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, (a[0] - b[0]) / L, 0])
  // u along the front, k from the front (0) to the back (1)
  const at = (u: number, k: number, z: number): V3 => {
    const s = u / L,
      p = (j: 0 | 1) => (a[j] + (b[j] - a[j]) * s) * (1 - k) + (d[j] + (c[j] - d[j]) * s) * k
    return [p(0), p(1), z]
  }
  return { a, b, c, d, L, f, at }
}
/** Roof over eaves front and back, with a little overhang; the ridge lies in the middle. */
function roofs(out: Part, h: House, p: Paint, fine: boolean, gabled = false) {
  const o = 0.028,
    e = EAVE - 0.32,
    m = out.m
  // behind a gable the slope starts inside the wall, or its edge shows as an orange strip across the bricks
  const k = gabled ? 0.03 : -o,
    z = e + ((RIDGE - e) * (k + o)) / (0.5 + o)
  m.face([h.at(0, k, z), h.at(h.L, k, z), h.at(h.L, 0.5, RIDGE), h.at(0, 0.5, RIDGE)], p)
  m.face([h.at(h.L, 1 + o, e), h.at(0, 1 + o, e), h.at(0, 0.5, RIDGE), h.at(h.L, 0.5, RIDGE)], p)
  for (const u of [0, h.L]) {
    const side: V3[] = [h.at(u, 0, EAVE), h.at(u, 1, EAVE), h.at(u, 0.5, RIDGE - 0.03)]
    m.face(u ? side : side.reverse(), BRICK)
  }
  if (fine) tube(m, [h.at(0, 0.5, RIDGE + 0.02), h.at(h.L, 0.5, RIDGE + 0.02)], 0.12, 6, p)
}
function body(out: Part, h: House, p: Paint, list: Opening[], fine: boolean) {
  const f = wall(out, h.a, h.b, LOW, EAVE, p, list, fine),
    small = pane(fine, 1.1, 1.4, { frame: '#e9e7e0' })
  wall(
    out,
    h.c,
    h.d,
    LOW,
    EAVE,
    p,
    evenly(h.L, 2.6, 1.5).flatMap(u => [4.5, 7.3].map(v => small(u, v))),
    fine,
  )
  return f
}
/** Shop front: glass between posts behind an opening. */
function shopWindow(w: number, h: number, n: number, frame: string, fine: boolean): Part {
  const p = portal(w, h, 0.35, { mat: 'paint', tint: frame }, GLASS),
    f = front(-w / 2)
  p.panes.add(
    f,
    0,
    0,
    w,
    h,
    fine ? -0.25 : 0.02,
    { w: w / n, h, sill: 0, sashes: n, transom: 0, bars: [1, 1], frame, fw: 0.08, deep: 0, arch: 0, room: 'shop' },
    0.37,
  )
  return p
}
function board(out: Part, f: Face, u: number, v: number, w: number, h: number, text: string, fg: string, bg: string, d = 0.12) {
  const c = f.at(u, v + h / 2, d),
    bearing = (Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI
  out.signs.push({ text, at: [c[0], c[1], c[2]], bearing: (bearing + 360) % 360, w, h, kind: 'board', fg, bg })
}
function awning(m: Part['m'], f: Face, u0: number, u1: number, z: number, out: number, drop: number, a: Paint, b: Paint, n: number) {
  for (let i = 0; i < n; i++) {
    const s = u0 + ((u1 - u0) * i) / n,
      t = u0 + ((u1 - u0) * (i + 1)) / n,
      p = i % 2 ? a : b
    m.face([f.at(s, z - drop, out), f.at(t, z - drop, out), f.at(t, z, 0.05), f.at(s, z, 0.05)], p)
    m.face([f.at(s, z, 0.03), f.at(t, z, 0.03), f.at(t, z - drop - 0.03, out - 0.02), f.at(s, z - drop - 0.03, out - 0.02)], p)
    m.face([f.at(s, z - drop - 0.22, out), f.at(t, z - drop - 0.22, out), f.at(t, z - drop, out), f.at(s, z - drop, out)], p)
  }
}
/** Front with a steep gable: pale verge stones, shoulders, and a narrow neck under a curved cap. */
function steep(out: Part, h: House, neck: number, top: number, list: Opening[], roof: Paint, fine: boolean) {
  const m = out.m,
    f = h.f,
    mid = h.L / 2,
    SH = EAVE + 0.35,
    N = top - 2.1
  const ring = [
    f.at(0, LOW),
    f.at(h.L, LOW),
    f.at(h.L, SH),
    f.at(h.L - 0.35, SH),
    f.at(mid + neck, N),
    f.at(mid + neck, top),
    f.at(mid - neck, top),
    f.at(mid - neck, N),
    f.at(0.35, SH),
    f.at(0, SH),
  ]
  m.face(ring, BRICK, fine ? list.map(o => o.ring(f, o.u, o.v)) : [])
  for (const o of list) out.on(f, o.part, o.u, o.v)
  wall(out, h.c, h.d, LOW, EAVE, BRICK, [], fine)
  roofs(out, h, roof, fine, true)
  // the gable's own roof runs back to the ridge
  const apex = f.at(mid, RIDGE - 0.35, -0.3),
    ridge = h.at(mid, 0.5, RIDGE + 0.04)
  m.face([f.at(0.3, EAVE, -0.3), ridge, apex], roof)
  m.face([f.at(h.L - 0.3, EAVE, -0.3), apex, ridge], roof)
  // the back of what stands above that roof
  m.face([f.at(mid + neck, N, -0.3), f.at(mid - neck, N, -0.3), f.at(mid - neck, top, -0.3), f.at(mid + neck, top, -0.3)], BRICK)
  for (const s of [-1, 1]) {
    const v: V3[] = [
      f.at(mid + s * neck, N, 0),
      f.at(mid + s * neck, N, -0.3),
      f.at(mid + s * neck, top, -0.3),
      f.at(mid + s * neck, top, 0),
    ]
    m.face(s > 0 ? v : v.reverse(), SAND)
    // verge: a flat band of stone on the slope, seen from the front and from above
    const u0 = s < 0 ? 0.35 : h.L - 0.35,
      u1 = mid + s * neck,
      e = [f.at(u0, SH, 0.07), f.at(u1, N, 0.07), f.at(u1, N, -0.3), f.at(u0, SH, -0.3)],
      g = [f.at(u0, SH - 0.32, 0.07), f.at(u1, N - 0.32, 0.07), f.at(u1, N, 0.07), f.at(u0, SH, 0.07)]
    m.face(s < 0 ? e.reverse() : e, SAND)
    m.face(s < 0 ? g : g.reverse(), SAND)
  }
  if (fine) {
    for (const u of [0.24, h.L - 0.24]) f.block(m, u - 0.3, EAVE - 0.25, u + 0.3, SH + 0.05, -0.3, 0.12, SAND)
    f.block(m, mid - neck - 0.03, N - 0.1, mid + neck + 0.03, top - 0.2, 0, 0.05, SAND)
  }
  // curved cap
  const n = fine ? 6 : 2
  for (let i = 0; i < n; i++) {
    const w = neck + 0.22,
      x = (j: number) => mid - w + (2 * w * j) / n,
      z = (j: number) => top + 0.3 * Math.sin((Math.PI * j) / n)
    f.block(m, x(i), top - 0.12, x(i + 1), (z(i) + z(i + 1)) / 2 + 0.08, -0.42, 0.14, SAND)
  }
}
/** Wide dormer with windows side by side: a box on the slope, its front `k0` behind the eaves. */
function wide(
  out: Part,
  h: House,
  u0: number,
  u1: number,
  z0: number,
  z1: number,
  top: number,
  p: Paint,
  roof: Paint,
  windows: [number, number][],
) {
  const m = out.m,
    kOf = (z: number) => ((z - (EAVE - 0.32)) / (RIDGE - EAVE + 0.32)) * 0.528 - 0.028,
    k = kOf(z0),
    F = (u: number, z: number, d = 0): V3 => {
      const v = h.at(u, k, z)
      return [v[0] + h.f.n[0] * d, v[1] + h.f.n[1] * d, z]
    }
  m.face([F(u0, z0 - 0.1), F(u1, z0 - 0.1), F(u1, z1), F(u0, z1)], p)
  for (const u of [u0, u1]) {
    const s: V3[] = [F(u, z0 - 0.1), F(u, z1), h.at(u, kOf(top), top)]
    m.face(u === u0 ? s : s.reverse(), p)
  }
  m.face(
    [
      F(u0 - 0.15, z1 + 0.02, 0.25),
      F(u1 + 0.15, z1 + 0.02, 0.25),
      h.at(u1 + 0.15, kOf(top), top + 0.05),
      h.at(u0 - 0.15, kOf(top), top + 0.05),
    ],
    roof,
  )
  m.face(
    [F(u1 + 0.15, z1 - 0.16, 0.25), F(u1 + 0.15, z1 + 0.02, 0.25), F(u0 - 0.15, z1 + 0.02, 0.25), F(u0 - 0.15, z1 - 0.16, 0.25)].reverse(),
    p,
  )
  const g = new Face(F(0, 0), h.f.n)
  for (const [a, b] of windows)
    out.panes.add(
      g,
      a,
      z0 + 0.1,
      b,
      z1 - 0.2,
      0.03,
      {
        w: b - a,
        h: z1 - z0 - 0.3,
        sill: 0,
        sashes: 1,
        transom: 0,
        bars: [1, 1],
        frame: '#ecebe6',
        fw: 0.07,
        deep: 0,
        arch: 0,
        room: 'home',
      },
      (a * 3.7) % 1,
    )
}
function skylight(m: Part['m'], h: House, u: number, k: number, w = 0.8) {
  const z = (j: number) => EAVE - 0.32 + ((j + 0.028) / 0.528) * (RIDGE - EAVE + 0.32) + 0.07
  const r: V3[] = [h.at(u, k, z(k)), h.at(u + w, k, z(k)), h.at(u + w, k + 0.09, z(k + 0.09)), h.at(u, k + 0.09, z(k + 0.09))]
  m.face(r, { mat: 'metal', tint: '#8f979b' })
}
const chimney = (out: Part, h: House, u: number, k: number, z: number) => {
  const p = h.at(u, k, RIDGE - 1.2)
  box(out.m, p, 0.6, 0.6, z - RIDGE + 1.2, Math.PI / 4, { mat: 'brick', tint: '#84452f' })
  box(out.m, [p[0], p[1], z], 0.74, 0.74, 0.12, Math.PI / 4, LEAD, true)
}

export default landmark({
  title: 'Aegidiistraße 51 to 56',
  sources: [
    'Geobasis NRW: LoD2, DOM and DOP, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße_54_+_55,_1,_Mitte,_Münster.jpg, GeorgDerReisende, 2019, CC BY-SA 4.0',
    'https://www.mapillary.com/app/?pKey=3940701522691354, mpw, 5 August 2016, CC BY-SA 4.0',
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße,_1,_Mitte,_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße_51,_1,_Mitte,_Münster.jpg',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m

    // ---- 51 and 52: dark red brick under steep gables
    const g1 = house(0),
      g2 = house(1),
      DARK: Paint = { mat: 'roof-tile', tint: '#5d4037' },
      plain = pane(fine, 1.12, 1.55, { frame: '#efeee8', deep: 0.13 }),
      small = pane(fine, 0.98, 1.4, { frame: '#efeee8', deep: 0.13 }),
      barred = pane(fine, 1, 1.5, { frame: '#efeee8', bars: [3, 4], deep: 0.13 }),
      pair = pane(fine, 2.9, 1.6, { frame: '#efeee8', bars: [2, 3], sashes: 2, deep: 0.13 }),
      over = pane(fine, 0.95, 0.62, { frame: '#efeee8', bars: [3, 2], deep: 0.13 }),
      leaf = portal(1, 2.15, 0.24, ROSE, { mat: 'wood', tint: '#3b3027' }),
      gate = portal(2.7, 2.9, 0.12, ROSE, { mat: 'wood', tint: '#7a4322' })
    if (fine) {
      front().block(gate.m, -0.02, 0, 0.02, 2.9, -0.12, -0.1, { mat: 'wood', tint: '#4b2814' })
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 5; j++)
          front().block(gate.m, -1.27 + i * 0.43, 0.16 + j * 0.54, -0.94 + i * 0.43, 0.6 + j * 0.54, -0.12, -0.09, {
            mat: 'wood',
            tint: '#8a4f2a',
          })
    }
    const l1 = [
      ...[1.35, 3.25, 5.2].map(u => plain(u, 1.2)),
      ...[1.35, 3.2, 5.05, 6.9].flatMap(u => [plain(u, 4.4), plain(u, 7.2)]),
      ...[2.85, 4.03, 5.2].map(u => small(u, 9.95)),
      set(leaf, 1, 2.15, 7.05, 0.05),
      over(7.05, 2.45),
    ]
    const l2 = [
      ...[3.35, 5.35].flatMap(u => [plain(u, 1.15), plain(u, 4.4), plain(u, 7.2)]),
      ...[4.4, 7.2].flatMap(v => [barred(1.2, v), pair(8.2, v)]),
      ...[3.3, 5.2, 7.1].map(u => small(u, 9.95)),
      set(leaf, 1, 2.15, 1.05, 0.05),
      over(1.05, 2.45),
      set(gate, 2.7, 2.9, 8.35, 0.05),
    ]
    steep(out, g1, 0.55, 17.1, l1, DARK, fine)
    steep(out, g2, 0.7, 17.2, l2, ORANGE, fine)
    if (fine) {
      const E1 = new Face(g1.f.at(g1.L / 2, 13.35, 0), g1.f.n)
      const round = (r: number, d: number, p: Paint) =>
        m.face(
          Array.from({ length: 24 }, (_, i) => E1.at(r * Math.cos((i * Math.PI) / 12), r * Math.sin((i * Math.PI) / 12), d)),
          p,
        )
      round(0.4, 0.03, SAND)
      round(0.26, 0.04, GLASS)
      const E2 = new Face(g2.f.at(g2.L / 2, 13.2, 0), g2.f.n)
      E2.block(m, -0.28, -0.42, 0.28, 0.42, 0, 0.03, SAND)
      E2.block(m, -0.18, -0.32, 0.18, 0.32, 0.03, 0.04, GLASS)
      for (const [h, list] of [
        [g1, l1],
        [g2, l2],
      ] as const)
        for (const o of list)
          if (o.v > 1 && o.v < 9 && o.v !== 2.45)
            h.f.block(m, o.u - 0.62, o.v - 0.07, o.u + 0.62, o.v, 0, 0.06, { mat: 'brick', tint: '#4b3733' })
      for (const u of [3.44, 4.62]) g1.f.block(m, u - 0.1, 9.95, u + 0.1, 11.35, 0, 0.02, SAND)
      for (const [h, u] of [
        [g1, 7.05],
        [g2, 1.05],
      ] as const) {
        for (const s of [-1, 1]) h.f.block(m, u + s * 0.62 - 0.12, LOW, u + s * 0.62 + 0.12, 2.35, 0, 0.05, ROSE)
        h.f.block(m, u - 0.74, 2.2, u + 0.74, 2.42, 0, 0.05, ROSE)
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++)
          g2.f.block(
            m,
            8.35 + s * 1.55 - (i % 2 ? 0.2 : 0.27),
            i ? i * 0.5 : LOW,
            8.35 + s * 1.55 + (i % 2 ? 0.2 : 0.27),
            0.5 + i * 0.5,
            0,
            0.05,
            ROSE,
          )
      g2.f.block(m, 8.1, 2.95, 8.6, 3.5, 0, 0.07, ROSE)
      for (const h of [g1, g2]) tube(m, [h.f.at(h.L - 0.02, EAVE - 0.3, 0.12), h.f.at(h.L - 0.02, 0, 0.12)], 0.05, 6, LEAD)
    }
    // ---- 53: dark brick slips, two light bands that hold the windows, a cream shop front
    const a = house(2),
      w53 = pane(fine, 1.1, 1.4, { frame: '#f0efea', deep: 0.14 }),
      us = [1.5, 3.3, 5.2, 7],
      shop53 = shopWindow(3.5, 2.35, 2, '#dccf9f', fine),
      entry = shopWindow(1.1, 2.45, 1, '#dccf9f', fine),
      blue = portal(1.1, 2.45, 0.14, CREAM, { mat: 'paint', tint: '#27507f' })
    const f53 = body(
      out,
      a,
      SLIP,
      [
        ...us.flatMap(u => [w53(u, 4.75), w53(u, 7.5)]),
        set(shop53, 3.5, 2.35, 4.5, 0.4),
        set(entry, 1.1, 2.45, 1.6, 0.12),
        set(blue, 1.1, 2.45, 7.75, 0.12),
      ],
      fine,
    )
    roofs(out, a, BROWN, fine)
    wide(out, a, 0.9, 8.1, 10.35, 11.85, 13.1, { mat: 'paint', tint: '#35302d' }, BROWN, [
      [1.2, 1.9],
      [2, 3.2],
      [3.3, 4],
      [4.95, 5.65],
      [5.75, 7],
      [7.1, 7.8],
    ])
    if (fine) {
      // light above the windows from corner to corner and between them, dark brick below and at both ends
      for (const [v0, v1, z1] of [
        [4.75, 6.15, 6.42],
        [7.5, 8.9, 9.3],
      ]) {
        f53.block(m, 0.03, v1, a.L - 0.03, z1, 0, 0.035, LIGHT)
        for (let i = 0; i < 3; i++) f53.block(m, us[i] + 0.55, v0 - 0.02, us[i + 1] - 0.55, v1, 0, 0.035, LIGHT)
      }
      for (const [u0, u1] of [
        [0, 0.95],
        [2.25, 2.7],
        [6.3, 7.1],
        [8.4, a.L],
      ])
        f53.block(m, u0, LOW, u1, 3.3, 0, 0.05, CREAM)
      f53.block(m, 0, 2.85, a.L, 3.4, 0, 0.1, CREAM)
      f53.block(m, 2.7, LOW, 6.3, 0.4, 0, 0.05, CREAM)
      awning(m, f53, 1, 6.4, 3.15, 1.35, 0.85, { mat: 'paint', tint: '#e5d9a4' }, { mat: 'paint', tint: '#d6bd66' }, 22)
      skylight(m, a, 2.6, 0.38, 1.1)
      skylight(m, a, 7.6, 0.44)
      board(out, f53, 4.4, 2.72, 2, 0.36, 'Salon Schnittpunkt', '#efe6c8', '#3a2f2a', 0.2)
    }

    // ---- 54: brick gable with small shoulders, barred windows, stone shop floor, passage to the yard on the right
    const b = house(3),
      bars: { frame: string; bars: [number, number] } = { frame: '#f1f0ea', bars: [3, 4] },
      one = pane(fine, 1.12, 1.42, bars),
      two = pane(fine, 2.48, 1.42, { ...bars, sashes: 2 }),
      P0 = 8.45,
      /** The shoulders beside the gable: in the photo 0.7 m above the gutter of 53 and 0.3 m above the sills of the attic windows. */ SB = 10.32,
      P1 = 11,
      PH = 3.05,
      shop54 = shopWindow(4.2, 2.35, 1, '#e9e7e0', fine),
      door54 = shopWindow(1.75, 2.75, 2, '#e9e7e0', fine)
    const list54 = [
      one(1.53, 4.62),
      two(4.95, 4.62),
      one(8.4, 4.62),
      one(1.53, 7.45),
      two(4.95, 7.45),
      one(8.4, 7.45),
      set(shop54, 4.2, 2.35, 5.24, 0.6),
      set(door54, 1.75, 2.75, 2, 0.1),
    ]
    // wall above and beside the passage
    m.face(
      [
        b.f.at(0, LOW),
        b.f.at(P0, LOW),
        b.f.at(P0, PH),
        b.f.at(b.L, PH),
        b.f.at(b.L, SB),
        b.f.at(b.L - 0.6, SB),
        b.f.at(b.L / 2, 16.3),
        b.f.at(0.6, SB),
        b.f.at(0, SB),
      ],
      BRICK,
      fine
        ? [
            ...list54.map(o => o.ring(b.f, o.u, o.v)),
            ...[2.5, 4.8, 7.1].map(u => holeOf(1.12, 1.35)(b.f, u, 10)),
            holeOf(1.05, 1.4)(b.f, 4.8, 13.15),
          ]
        : [],
    )
    for (const o of list54) out.on(b.f, o.part, o.u, o.v)
    const att = pane(fine, 1.12, 1.35, bars),
      topWin = pane(fine, 1.05, 1.4, bars)
    for (const u of [2.5, 4.8, 7.1]) out.on(b.f, att(0, 0).part, u, 10)
    out.on(b.f, topWin(0, 0).part, 4.8, 13.15)
    m.face([b.at(b.L, 1, PH), b.at(0, 1, PH), b.at(0, 1, EAVE), b.at(b.L, 1, EAVE)], BRICK)
    m.face([b.at(P0, 1, LOW), b.at(0, 1, LOW), b.at(0, 1, PH), b.at(P0, 1, PH)], BRICK)
    roofs(out, b, ORANGE, fine, true)
    for (const [u0, u1] of [
      [0, 0.6],
      [b.L - 0.6, b.L],
    ])
      b.f.block(m, u0, EAVE - 0.4, u1, SB, -0.3, -0.001, BRICK)
    // the gable's own roof runs back to the ridge
    const apex = b.f.at(b.L / 2, 16.28, -0.05),
      ridge = b.at(b.L / 2, 0.5, RIDGE + 0.04)
    m.face([b.f.at(0.3, EAVE, -0.05), apex, ridge].reverse(), ORANGE)
    m.face([b.f.at(b.L - 0.3, EAVE, -0.05), apex, ridge], ORANGE)
    if (fine) {
      for (const [u0, z0, u1, z1] of [
        [0.6, SB, b.L / 2, 16.3],
        [b.L - 0.6, SB, b.L / 2, 16.3],
      ])
        tube(m, [b.f.at(u0, z0 + 0.05, -0.1), b.f.at(u1, z1 + 0.05, -0.1)], 0.13, 5, LEAD)
      for (const u of [0.28, b.L - 0.28]) b.f.block(m, u - 0.32, SB - 0.03, u + 0.32, SB + 0.07, -0.32, 0.05, LEAD)
      for (const [u, v, w] of [
        [1.53, 4.62, 1.12],
        [4.95, 4.62, 2.48],
        [8.4, 4.62, 1.12],
        [1.53, 7.45, 1.12],
        [4.95, 7.45, 2.48],
        [8.4, 7.45, 1.12],
        [2.5, 10, 1.12],
        [4.8, 10, 1.12],
        [7.1, 10, 1.12],
        [4.8, 13.15, 1.05],
      ]) {
        b.f.block(m, u - w / 2 - 0.05, v - 0.08, u + w / 2 + 0.05, v, 0, 0.07, SAND)
        b.f.block(m, u - w / 2 - 0.12, v + 1.42, u + w / 2 + 0.12, v + 1.68, 0, 0.012, { mat: 'brick', tint: '#6d453d' })
      }
      for (const [u0, u1, z0, z1] of [
        [0, 1.12, LOW, 3.4],
        [2.88, 3.14, LOW, 3.4],
        [7.34, P0, LOW, 3.4],
        [3.14, 7.34, LOW, 0.6],
        [1.12, 7.34, 2.95, 3.4],
        [P0, b.L, PH, 3.4],
      ])
        b.f.block(m, u0, z0, u1, z1, 0, 0.05, SAND)
      awning(m, b.f, 3.05, 7.4, 3.35, 0.35, 0.12, { mat: 'paint', tint: '#e4e2dc' }, { mat: 'paint', tint: '#cfcdc6' }, 12)
      board(out, b.f, 2, 2.86, 1.6, 0.4, 'Papier & Spiel', '#f3f1e8', '#3f6b45', 0.09)
      skylight(m, b, 1.1, 0.26, 0.6)
      skylight(m, b, 7.8, 0.3, 0.6)
    }

    // ---- 55: smooth brick front, wide shed dormer, two chimneys, rose stone round the shop
    const c = house(4),
      s = pane(fine, 1.12, 1.45, { frame: '#efeee9' }),
      d = pane(fine, 2.48, 1.45, { frame: '#efeee9', sashes: 2 }),
      shop55 = shopWindow(5.1, 1.95, 3, '#d9d5cd', fine),
      door55 = shopWindow(1, 2.5, 1, '#8d8b88', fine),
      list55 = [
        s(1.4, 4.6),
        d(4.72, 4.6),
        s(8.05, 4.6),
        s(1.4, 7.45),
        d(4.72, 7.45),
        s(8.05, 7.45),
        set(shop55, 5.1, 1.95, 5.15, 0.75),
        set(door55, 1, 2.5, 8.35, 0.1),
      ],
      E = P1 - b.L
    m.face(
      [c.f.at(E, LOW), c.f.at(c.L, LOW), c.f.at(c.L, EAVE), c.f.at(0, EAVE), c.f.at(0, PH), c.f.at(E, PH)],
      BRICK,
      fine ? list55.map(o => o.ring(c.f, o.u, o.v)) : [],
    )
    for (const o of list55) out.on(c.f, o.part, o.u, o.v)
    wall(
      out,
      c.c,
      c.d,
      LOW,
      EAVE,
      BRICK,
      evenly(c.L, 2.6, 1.6)
        .flatMap(u => [4.5, 7.3].map(v => s(u, v)))
        .filter(o => o.u < c.L - 1.9),
      fine,
    )
    roofs(out, c, BROWN, fine)
    wide(out, c, 1.1, 8.95, 10.3, 11.5, 13.6, { mat: 'metal', tint: '#6d6f70' }, BROWN, [
      [1.25, 2.15],
      [2.3, 3.3],
      [4, 4.93],
      [5.1, 6],
      [6.75, 7.6],
      [7.8, 8.7],
    ])
    chimney(out, c, 3.6, 0.46, RIDGE + 1.35)
    chimney(out, c, 6.6, 0.46, RIDGE + 1.35)
    if (fine) {
      for (const u of [2.2, 5.2, 7.4]) skylight(m, c, u, 0.4, 0.7)
      for (const [u, v, w] of [
        [1.4, 4.6, 1.12],
        [4.72, 4.6, 2.48],
        [8.05, 4.6, 1.12],
        [1.4, 7.45, 1.12],
        [4.72, 7.45, 2.48],
        [8.05, 7.45, 1.12],
      ])
        c.f.block(m, u - w / 2 - 0.05, v - 0.08, u + w / 2 + 0.05, v, 0, 0.07, SAND)
      for (const [u0, u1, z0, z1] of [
        [E, 2.55, LOW, 3.35],
        [7.75, 7.85, LOW, 3.35],
        [8.85, c.L, LOW, 3.35],
        [2.55, 7.75, LOW, 0.72],
        [2.55, 8.85, 2.75, 3.35],
        [0, E, PH, 3.35],
      ])
        c.f.block(m, u0, z0, u1, z1, 0, 0.05, ROSE)
      c.f.block(m, 2.4, 3.35, c.L, 3.5, 0, 0.35, LEAD)
      awning(m, c.f, 2.45, 9.65, 3.42, 1.5, 0.62, { mat: 'paint', tint: '#d8702c' }, { mat: 'paint', tint: '#d8702c' }, 2)
      board(out, c.f, 5.3, 2.82, 2.7, 0.44, 'Eiscafé Mandorla', '#b3431f', '#f4f2ec', 0.1)
      for (const h of [a, b, c]) {
        const x = h === c ? h.L - 0.12 : 0.1
        tube(m, [h.f.at(x, EAVE - 0.3, 0.12), h.f.at(x, 0, 0.12)], 0.05, 6, LEAD)
        // 54 has none: its bricks run on into the gable
        if (h !== b) tube(m, [h.at(0, -0.035, EAVE - 0.36), h.at(h.L, -0.035, EAVE - 0.36)], 0.075, 6, LEAD)
      }
    }

    // ---- 56: orange tiles, a gable between two shoulders with a pale metal verge, cream stone round the windows of the full storeys
    const g = house(5),
      PEAK = 17.3,
      SH = 10.8,
      TOP = 3.7,
      [G0, G1] = [0.95, 6.95],
      PALE: Paint = { mat: 'stone', tint: '#c9bd9c' },
      ZINC: Paint = { mat: 'metal', tint: '#b9bebe' },
      four = pane(fine, 1.12, 1.33, { frame: '#f1f0ea', bars: [2, 2] }),
      loft = pane(fine, 0.95, 1.3, { frame: '#f1f0ea', bars: [2, 2] }),
      dark = pane(fine, 1.2, 1.85, { frame: '#2c2a28', bars: [3, 3], room: 'dark' }),
      cafe = shopWindow(1.25, 2.9, 2, '#2c2a28', fine),
      axes = [1, 3, 4.95, 6.9],
      full = axes.flatMap(u => [four(u, 4.93), four(u, 7.7)]),
      attic = [loft(2.95, 10.45), loft(4.55, 10.45), loft(3.7, 13)],
      floor = [dark(1.2, 1.37), set(cafe, 1.25, 2.9, 3.2, 0.3), dark(5, 1.37), dark(6.8, 1.37)],
      list56 = [...full, ...attic, ...floor]
    m.face(
      [g.f.at(0, LOW), g.f.at(g.L, LOW), g.f.at(g.L, SH), g.f.at(G1, SH), g.f.at(TOP, PEAK), g.f.at(G0, SH), g.f.at(0, SH)],
      BRICK,
      fine ? list56.map(o => o.ring(g.f, o.u, o.v)) : [],
    )
    for (const o of list56) out.on(g.f, o.part, o.u, o.v)
    wall(
      out,
      g.c,
      g.d,
      LOW,
      EAVE,
      BRICK,
      evenly(g.L, 2.4, 1.5).flatMap(u => [4.5, 7.3].map(v => four(u, v))),
      fine,
    )
    roofs(out, g, ORANGE, fine, true)
    {
      // the gable's roof starts lower than its shoulders, which hide the edge
      const peak = g.f.at(TOP, PEAK - 0.1, -0.05),
        far = g.at(TOP, 0.5, RIDGE + 0.04)
      m.face([g.f.at(0.5, 9.75, -0.05), peak, far].reverse(), ORANGE)
      m.face([g.f.at(7.5, 9.75, -0.05), peak, far], ORANGE)
      for (const [u0, u1] of [
        [0, G0],
        [G1, g.L],
      ])
        g.f.block(m, u0, EAVE - 0.4, u1, SH, -0.3, -0.001, BRICK)
      for (const [u0, s] of [
        [G0, 1],
        [G1, -1],
      ]) {
        const p = (u: number, z: number, d: number) => g.f.at(u, z, d),
          e = [p(u0, SH + 0.12, 0.07), p(TOP, PEAK + 0.18, 0.07), p(TOP, PEAK + 0.18, -0.32), p(u0, SH + 0.12, -0.32)],
          k = [p(u0, SH - 0.2, 0.07), p(TOP, PEAK - 0.16, 0.07), p(TOP, PEAK + 0.18, 0.07), p(u0, SH + 0.12, 0.07)]
        m.face(s > 0 ? e : e.reverse(), ZINC)
        m.face(s > 0 ? k : k.reverse(), ZINC)
      }
    }
    if (fine) {
      m.face([g.f.at(TOP - 0.42, 16.15, 0.03), g.f.at(TOP + 0.55, 16.15, 0.03), g.f.at(TOP, PEAK - 0.02, 0.03)], PALE)
      g.f.block(m, TOP - 0.48, 16.05, TOP + 0.6, 16.17, 0, 0.06, PALE)
      for (const [u0, u1] of [
        [-0.05, G0],
        [G1, g.L + 0.05],
      ])
        g.f.block(m, u0, SH - 0.04, u1, SH + 0.1, -0.34, 0.12, { mat: 'stone', tint: '#5d5650' })
      const ring = (u: number, v: number, w: number, h: number, bottom = true) => {
        for (const s of [-1, 1]) g.f.block(m, u + s * (w / 2 + 0.08) - 0.08, v, u + s * (w / 2 + 0.08) + 0.08, v + h, 0, 0.035, PALE)
        g.f.block(m, u - w / 2 - 0.16, v + h, u + w / 2 + 0.16, v + h + 0.16, 0, 0.035, PALE)
        if (bottom) g.f.block(m, u - w / 2 - 0.16, v - 0.16, u + w / 2 + 0.16, v, 0, 0.05, PALE)
      }
      for (const o of full) {
        ring(o.u, o.v, 1.12, 1.33)
        g.f.block(m, o.u - 0.72, o.v + 1.49, o.u + 0.72, o.v + 1.74, 0, 0.012, { mat: 'brick', tint: '#6d453d' })
      }
      for (const o of attic) {
        g.f.block(m, o.u - 0.55, o.v - 0.07, o.u + 0.55, o.v, 0, 0.06, { mat: 'brick', tint: '#4b3733' })
        g.f.block(m, o.u - 0.6, o.v + 1.3, o.u + 0.6, o.v + 1.55, 0, 0.012, { mat: 'brick', tint: '#6d453d' })
      }
      for (const u of [1.2, 5, 6.8]) ring(u, 1.37, 1.2, 1.85)
      ring(3.2, 0.3, 1.25, 2.9, false)
      const w = g.f.at(3.9, 3.95, 0.1)
      out.signs.push({
        text: 'Café Zaunkönig',
        at: [w[0], w[1], w[2]],
        bearing: ((Math.atan2(g.f.n[0], g.f.n[1]) * 180) / Math.PI + 360) % 360,
        w: 3,
        h: 0.5,
        kind: 'letters',
        fg: '#f1efe8',
      })
      tube(m, [g.f.at(g.L - 0.1, EAVE, 0.12), g.f.at(g.L - 0.1, 0, 0.12)], 0.05, 6, LEAD)
      // 52 and 54: a stone post stands between the two halves of the wide windows; 51: gratings over the basement windows
      for (const v of [4.4, 7.2]) g2.f.block(m, 8.13, v, 8.27, v + 1.6, -0.12, 0.02, SAND)
      for (const v of [4.62, 7.45]) b.f.block(m, 4.88, v, 5.02, v + 1.42, -0.12, 0.02, SAND)
      for (const u of [2.3, 4.2]) g1.f.block(m, u - 0.42, 0.12, u + 0.42, 0.5, 0, 0.02, LEAD)
    }

    // ---- the passage itself, from the street to the yard, between 54 and 55
    const t = (u: number, k: number, z: number) => (u <= b.L ? b.at(u, k, z) : c.at(u - b.L, k, z)),
      PASS: Paint = { mat: 'plaster', tint: '#a9a49a' }
    m.face([t(P0, 0, LOW), t(P0, 1, LOW), t(P0, 1, PH), t(P0, 0, PH)], PASS)
    m.face([t(P1, 1, LOW), t(P1, 0, LOW), t(P1, 0, PH), t(P1, 1, PH)], PASS)
    m.face([t(P0, 0, PH), t(P0, 1, PH), t(b.L, 1, PH), t(P1, 1, PH), t(P1, 0, PH), t(b.L, 0, PH)], PASS)

    // what you bump into: the houses left and right of the passage, and everything above it
    const flat = (r: V3[]): V2[] => r.map(p => [p[0], p[1]])
    for (const h of [g1, g2]) prism(out.hit, flat([h.at(0, 0, 0), h.at(h.L, 0, 0), h.at(h.L, 1, 0), h.at(0, 1, 0)]), LOW, EAVE)
    prism(out.hit, flat([g.at(0, 0, 0), g.at(g.L, 0, 0), g.at(g.L, 1, 0), g.at(0, 1, 0)]), LOW, EAVE)
    prism(out.hit, flat([a.at(0, 0, 0), a.at(a.L, 0, 0), a.at(a.L, 1, 0), a.at(0, 1, 0)]), LOW, EAVE)
    prism(out.hit, flat([b.at(0, 0, 0), b.at(P0, 0, 0), b.at(P0, 1, 0), b.at(0, 1, 0)]), LOW, EAVE)
    prism(out.hit, flat([c.at(E, 0, 0), c.at(c.L, 0, 0), c.at(c.L, 1, 0), c.at(E, 1, 0)]), LOW, EAVE)
    return out
  },
})
