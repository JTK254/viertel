// Hotel at the corner of Aegidiistraße and Grüne Gasse. The survey knows only a slab of 4 m on its footprint.
//
// Footprint: survey. Heights: official surface model, read every metre (main wing 15.3 m with a tiled roof up to 20.4 m on
// it, wing at the back 6.9 m, vaulted hall 8.8 m, dark house in the east 9.6 rising to 13.9 m). Roofs: aerial picture 2026.
// Fronts: street pictures of 5 August 2016 (Mapillary, mpw) from Grüne Gasse. ASSUMED: everything in the courtyard.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism } from '../../../../../kit/shapes.ts'
import { ccw, evenly, local, pane, rim, saddle, volume } from './teile.ts'

const WHITE: Paint = { mat: 'plaster', tint: '#dcdbd6' },
  CLAD: Paint = { mat: 'brick-fine', tint: '#a89f92' },
  GREY: Paint = { mat: 'metal', tint: '#7b8186' },
  RED: Paint = { mat: 'paint', tint: '#8e2a22' },
  DARK: Paint = { mat: 'concrete', tint: '#4a4b50' },
  GLASS: Paint = { mat: 'metal', tint: '#2b3034' },
  GRAVEL: Paint = { mat: 'gravel', tint: '#938c80' },
  TILE: Paint = { mat: 'roof-tile', tint: '#94492d' },
  SILVER: Paint = { mat: 'metal', tint: '#aeb4b6' },
  PALE: Paint = { mat: 'metal', tint: '#d3d6d6' }

const AT = [120, 100] as const,
  A: V2 = [82.7 - AT[0], 123.1 - AT[1]],
  T: V2 = [0.815, -0.579],
  N: V2 = [0.579, 0.815],
  LOW = -0.8
/** s metres along Grüne Gasse from the corner, o metres into the plot. */
const P = (s: number, o: number): V2 => [A[0] + T[0] * s + N[0] * o, A[1] + T[1] * s + N[1] * o]
const quad = (s0: number, s1: number, o0: number, o1: number): V2[] => [P(s0, o0), P(s1, o0), P(s1, o1), P(s0, o1)]

/** Ground floor behind round columns: dark glass between posts, set back under the floor above. */
function open(out: Part, s0: number, s1: number, back: number, h: number, step: number, fine: boolean, post: Paint) {
  const m = out.m,
    L = s1 - s0,
    a = P(s0, back),
    f = new Face([a[0], a[1], 0], [-N[0], -N[1], 0])
  m.face([f.at(0, LOW), f.at(L, LOW), f.at(L, h), f.at(0, h)], GLASS)
  m.face(
    [P(s0, back), P(s1, back), P(s1, 0), P(s0, 0)].map(q => [q[0], q[1], h] as V3),
    WHITE,
  )
  if (!fine) return
  out.panes.add(
    f,
    0.05,
    0.75,
    L - 0.05,
    h - 0.1,
    0.02,
    {
      w: 3,
      h: 2.6,
      sill: 0,
      sashes: Math.max(1, Math.round(L / 2.2)),
      transom: 0.78,
      bars: [1, 1],
      frame: '#3c4145',
      fw: 0.07,
      deep: 0,
      arch: 0,
      room: 'shop',
    },
    0.3,
  )
  const n = Math.max(1, Math.round(L / step))
  for (let i = 0; i <= n; i++) {
    const q = P(s0 + 0.35 + ((L - 0.7) * i) / n, 0.42)
    lathe(
      m,
      [q[0], q[1], LOW],
      [
        [0.24, 0],
        [0.24, h - LOW],
      ],
      12,
      post,
    )
    box(out.hit, [q[0], q[1], LOW], 0.45, 0.45, h - LOW)
  }
}

export default landmark({
  title: 'Corner hotel, Aegidiistraße 21',
  sources: [
    'Geobasis NRW: LoD2 (footprint), DOM/DGM (heights), DOP of 27 February 2026 (roofs), dl-de/zero-2-0',
    'https://www.mapillary.com/app/?pKey=3940701522691354 and the pictures after it, mpw, 5 August 2016, CC BY-SA 4.0',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: 57.8,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    const TOP = 15.3,
      DEEP = 14.2,
      END = 65,
      tallWin = pane(fine, 1.05, 1.85, { sashes: 1, frame: '#8a8d8f' }),
      pair = pane(fine, 1.9, 1.65, { sashes: 2, frame: '#6f7375' })

    // ---- corner, clad in pale brick, with two white storeys let into it
    const corner = (L: number, inner = 0) =>
      evenly(L - inner, 3.1, 1.75).flatMap(u => [4.75, 7.65, 10.4, 13.05].map(v => (v > 7 && v < 11 ? pair(u, v) : tallWin(u, v - 0.1))))
    const c = volume(
      out,
      quad(0, 16.7, 0, DEEP),
      3.7,
      TOP,
      CLAD,
      null,
      fine,
      (i, L) =>
        i === 0
          ? corner(L)
          : i === 3
            ? [tallWin(1.8, 4.65), tallWin(1.8, 7.5), tallWin(1.8, 10.3), tallWin(1.8, 12.95)].map(o => ({ ...o, u: L - 1.9 }))
            : [],
      [1, 2],
    )
    if (fine) {
      // white field: a thin sheet round the openings of the two storeys
      for (const [z0, z1] of [
        [7.05, 7.62],
        [9.33, 10.37],
        [12.08, 12.5],
      ])
        c[0].block(m, 0.5, z0, 16.4, z1, 0, 0.05, WHITE)
      const us = evenly(16.7, 3.1, 1.75)
      ;[0.5, ...us.map(u => u + 0.97)].forEach((u, i) => {
        const e = i < us.length ? us[i] - 0.97 : 16.4
        for (const [z0, z1] of [
          [7.62, 9.33],
          [10.37, 12.08],
        ])
          c[0].block(m, u, z0, e, z1, 0, 0.05, WHITE)
      })
    }
    open(out, 0, 16.7, 1.5, 3.7, 4, fine, { mat: 'concrete', tint: '#c9c8c3' })
    box(out.hit, mid(quad(0, 16.7, 1.5, DEEP), LOW), 16.7, DEEP - 1.5, 16, turn)

    // front to Aegidiistraße: the end of the corner and the wing behind it
    const wing = ccw(
        local(
          [
            [82.72, 123.12],
            [84.3, 126.4],
            [95.5, 139.9],
            [101.16, 135.29],
            [97.52, 130.9],
            [101.5, 127.3],
            [93, 121],
          ],
          AT,
        ),
      ),
      yard = ccw(
        local(
          [
            [101.16, 135.29],
            [97.52, 130.9],
            [101.5, 127.3],
            [104.2, 131.2],
          ],
          AT,
        ),
      ),
      street = (i: number, L: number) => {
        const a = wing[i],
          b = wing[(i + 1) % wing.length]
        return b[0] - a[0] < -3 && b[1] - a[1] < -3
          ? evenly(L, 3, 1.7).flatMap(u => [4.65, 7.5, 10.3, 12.95].map(v => tallWin(u, v)))
          : L > 5
            ? evenly(L, 3, 1.7).flatMap(u => [7.5, 10.3, 12.95].map(v => tallWin(u, v)))
            : []
      }
    volume(out, wing, LOW, TOP, CLAD, GRAVEL, fine, street)
    if (fine) {
      const g0: V2 = [95.5 - AT[0], 139.9 - AT[1]],
        g1: V2 = [84.3 - AT[0], 126.4 - AT[1]],
        L = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]),
        n: V3 = [(g1[1] - g0[1]) / L, (g0[0] - g1[0]) / L, 0],
        f = new Face([g0[0], g0[1], 0], n)
      f.block(m, 0.4, LOW, L, 3.55, 0, 0.06, GLASS)
      out.panes.add(
        f,
        0.5,
        0.2,
        L - 0.1,
        3.3,
        0.075,
        { w: 3, h: 2.6, sill: 0, sashes: 7, transom: 0.8, bars: [1, 1], frame: '#3c4145', fw: 0.08, deep: 0, arch: 0, room: 'shop' },
        0.4,
      )
      for (let i = 0; i <= 4; i++) f.block(m, 0.1 + (i * (L - 0.5)) / 4, LOW, 0.5 + (i * (L - 0.5)) / 4, 3.7, 0, 0.12, CLAD)
    }
    prism(out.hit, wing, LOW, TOP)
    // low roof in the corner of the yard, 4 m above the street
    volume(out, yard, LOW, 4, WHITE, GRAVEL, fine)
    prism(out.hit, yard, LOW, 4)
    const w = (x: number, y: number): V2 => [x - AT[0], y - AT[1]]
    saddle(out, w(90.4, 129.8), w(97.3, 138.1), w(100, 135.9), w(93.1, 127.6), w(91.8, 128.7), w(98.7, 137), TOP, 16.8, TILE, WHITE)
    // the open ground floor of the corner ends at a wall towards the yard, and a solid part joins the two wings
    const yardWall = new Face([...P(16.7, DEEP), 0], [N[0], N[1], 0])
    yardWall.panel(m, 0, LOW, 16.7, 3.72, 0, WHITE)
    volume(out, quad(16.6, 20.1, 4, DEEP), LOW, TOP, WHITE, GRAVEL, fine, (i, L) =>
      i === 2 ? [4.6, 7.5, 10.25].map(v => tallWin(L / 2, v)) : [],
    )

    // ---- lift and stairs between corner and main wing
    volume(out, quad(16.7, 20, -0.12, 4), LOW, 17.3, GREY, GREY, fine)
    prism(m, quad(16.2, 20.5, -0.7, 4.4), 17.3, 17.6, GREY)
    if (fine) {
      const f = new Face([...P(16.7, -0.12), 0], [-N[0], -N[1], 0])
      for (let z = 4; z < 17; z += 0.42) f.block(m, 0.3, z, 3, z + 0.1, 0, 0.07, PALE)
      f.block(m, 0.9, 0, 2.4, 2.6, 0, 0.05, GLASS)
    }

    // ---- main wing: columns, a red storey with a ribbon of windows, two white storeys, a metal attic
    const S0 = 20,
      len = END - S0,
      RIB0 = 9.5,
      RIB1 = 33.5,
      us = evenly(len, 2.95, 1.5)
    volume(
      out,
      quad(S0, END, 0, DEEP),
      3.6,
      12.5,
      WHITE,
      null,
      fine,
      (i, L) =>
        i === 0
          ? us.flatMap(u => [...(u > RIB0 - 0.8 && u < RIB1 + 0.8 ? [] : [tallWin(u, 4.6)]), tallWin(u, 7.5), tallWin(u, 10.25)])
          : i === 2
            ? evenly(L, 3, 1.6).flatMap(u => [7.5, 10.25].map(v => tallWin(u, v)))
            : evenly(L, 3.2, 2.4).flatMap(u => [7.5, 10.25].map(v => tallWin(u, v))),
      [3],
    )
    open(out, S0, END - 13.2, 1.9, 3.6, 4.2, fine, { mat: 'metal', tint: '#6b6f73' })
    volume(out, quad(END - 13.2, END, 0, DEEP), LOW, 3.6, WHITE, null, fine)
    box(out.hit, mid(quad(S0, END, 1.9, DEEP), LOW), len, DEEP - 1.9, 16, turn)
    const f0 = new Face([...P(S0, 0), 0], [-N[0], -N[1], 0])
    f0.block(m, RIB0, 3.55, RIB1, 7, 0, 0.3, RED)
    f0.block(m, RIB0 + 0.2, 4.75, RIB1 - 0.2, 6.05, 0.3, 0.33, GLASS)
    if (fine) {
      const g = new Face(f0.at(0, 0, 0.35), f0.n)
      out.panes.add(
        g,
        RIB0 + 0.2,
        4.75,
        RIB1 - 0.2,
        6.05,
        0.01,
        { w: 1.7, h: 1.3, sill: 0, sashes: 14, transom: 0, bars: [1, 1], frame: '#c9cacb', fw: 0.06, deep: 0, arch: 0, room: 'office' },
        0.6,
      )
      f0.block(m, RIB0 - 0.05, 6.98, RIB1 + 0.05, 7.08, 0, 0.36, GREY)
    }
    // attic leaning back a little, then the flat strip and the tiled roof standing on it
    const att = (s: number, o: number, z: number): V3 => [...P(s, o), z]
    m.face([att(S0, 0.1, 12.5), att(END, 0.1, 12.5), att(END, 0.75, TOP), att(S0, 0.75, TOP)], GREY)
    m.face([att(END, 0.1, 12.5), att(END, DEEP, 12.5), att(END, DEEP, TOP), att(END, 0.75, TOP)], GREY)
    m.face([att(END, DEEP, 12.5), att(S0 - 3.3, DEEP, 12.5), att(S0 - 3.3, DEEP, TOP), att(END, DEEP, TOP)], WHITE)
    m.face([att(0, 0, TOP), att(16.7, 0, TOP), att(16.7, DEEP, TOP), att(0, DEEP, TOP)], GRAVEL)
    m.face([att(16.7, 0.75, TOP), att(END, 0.75, TOP), att(END, DEEP, TOP), att(16.7, DEEP, TOP)], GRAVEL)
    if (fine) {
      const slope = Math.hypot(0.65, TOP - 12.5),
        k = 0.65 / slope,
        o0 = att(S0, 0.1, 12.5),
        nz = k,
        nh = (TOP - 12.5) / slope,
        g = new Face(o0, [-N[0] * nh, -N[1] * nh, nz], [T[0], T[1], 0])
      for (const u of us)
        out.panes.add(
          new Face(g.at(u - 0.5, 0.75, 0.05), g.n, g.t),
          0,
          0,
          1,
          1.6,
          0,
          { w: 1, h: 1.6, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#54585b', fw: 0.07, deep: 0, arch: 0, room: 'home' },
          (u * 7) % 1,
        )
      for (let u = 0.4; u < len; u += 0.6) if (!us.some(v => Math.abs(v - u) < 0.6)) g.block(m, u, 0, u + 0.04, slope - 0.05, 0, 0.05, GREY)
      f0.block(m, 0, 12.4, len, 12.58, 0, 0.12, GREY)
      rim(out, quad(0, 16.7, 0, DEEP), TOP, 0.35, PALE)
    }
    saddle(out, P(2.6, 3), P(END, 3), P(END, 12.3), P(2.6, 12.3), P(2.6, 7.7), P(END, 7.7), TOP + 0.05, 20.4, TILE, WHITE)
    if (fine) {
      for (const [s, o, a, b, z] of [
        [21.2, 10.2, 2.8, 2.8, 18.6],
        [27, 5.2, 0.8, 0.5, 18.6],
        [34, 5, 0.6, 0.5, 18.4],
        [42, 5.1, 0.6, 0.5, 18.4],
        [52, 5, 1.6, 1.2, 18.2],
      ])
        box(m, [...P(s, o), 15], a, b, z - 15, turn, o > 8 ? WHITE : GREY)
      prism(m, quad(4, 11, 4.4, 5.6), 16.6, 17.6, PALE)
    }

    // ---- canopy over the entrance
    const roofRing = ccw(
      local(
        [
          [107.2, 103.8],
          [110, 101.8],
          [113.3, 99.6],
          [116.8, 97.8],
          [119.2, 96.6],
          [121.9, 95.3],
          [125, 93],
          [108.3, 105],
        ],
        AT,
      ),
    )
    prism(m, roofRing, 2.95, 3.3, PALE, { mat: 'gravel', tint: '#a9a294' })
    m.face(
      [...roofRing].reverse().map(q => [q[0], q[1], 2.95] as V3),
      WHITE,
    )

    // ---- back: two storeys, then the vaulted hall
    volume(
      out,
      quad(20.6, 48.5, DEEP, 19.65),
      LOW,
      6.9,
      WHITE,
      GRAVEL,
      fine,
      (i, L) => (i === 2 ? evenly(L, 3.2, 2).flatMap(u => [1.2, 4.2].map(v => tallWin(u, v))) : []),
      [0],
    )
    prism(out.hit, quad(20.6, 48.5, DEEP, 19.65), LOW, 6.9)
    // behind the end of the main wing the ground floor is closed as well
    new Face([...P(END - 13, DEEP), 0], [N[0], N[1], 0]).panel(m, 0, LOW, END - 13 - 48.4, 3.65, 0.01, WHITE)
    const h0 = 25.8,
      h1 = 48.8,
      o0 = 19.65,
      o1 = 29.2,
      n = fine ? 12 : 5
    volume(out, quad(h0, h1, o0, o1), LOW, 6.4, WHITE, null, fine, (i, L) => (i === 2 ? evenly(L, 3.6, 2).map(u => pair(u, 3)) : []), [0])
    const arch = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n
      return [o0 - 0.2 + (o1 - o0 + 0.4) * k, 6.4 + 2.4 * Math.sin(Math.PI * k) ** 0.8] as V2
    })
    for (let i = 0; i < n; i++) {
      const [a, b] = [arch[i], arch[i + 1]]
      m.face([att(h0, a[0], a[1]), att(h1, a[0], a[1]), att(h1, b[0], b[1]), att(h0, b[0], b[1])], SILVER)
    }
    m.face(
      [...arch].reverse().map(([o, z]) => att(h0, o, z)),
      WHITE,
    )
    m.face(
      arch.map(([o, z]) => att(h1, o, z)),
      WHITE,
    )
    prism(out.hit, quad(h0, h1, o0, o1), LOW, 8.4)

    // ---- east: low part with a planted roof, a flat house behind, the dark house with its white pitched roof on the lane
    const east = ccw(
      local(
        [
          [145.6, 95.8],
          [147.9, 99],
          [141.8, 103.3],
          [148.9, 113.4],
          [159.6, 105.8],
          [155.9, 100.7],
          [160.1, 97.7],
          [154.4, 89.8],
          [150.6, 84.5],
          [147, 90],
        ],
        AT,
      ),
    )
    volume(out, east, LOW, 7.6, WHITE, { mat: 'grass', tint: '#6d6a48' }, fine, (_, L) =>
      L > 5 ? evenly(L, 3, 1.8).flatMap(u => [2, 5].map(v => tallWin(u, v))) : [],
    )
    if (fine) rim(out, east, 7.6, 0.35, PALE)
    prism(out.hit, east, LOW, 7.6)
    const flat = ccw([
      P(END, 3),
      ...local(
        [
          [146.8, 78.9],
          [150.6, 84.5],
          [147.6, 90],
          [146.6, 96],
          [143.9, 97],
        ],
        AT,
      ),
    ])
    volume(out, flat, LOW, 14.2, WHITE, GRAVEL, fine, (_, L) =>
      L > 5 ? evenly(L, 2.9, 1.6).flatMap(u => [8.6, 11.4].map(v => tallWin(u, v))) : [],
    )
    prism(out.hit, flat, LOW, 14.2)

    const terrace = ccw(
      local(
        [
          [122.6, 89.3],
          [132.6, 82.1],
          [135.6, 86.2],
          [125.2, 92.9],
        ],
        AT,
      ),
    )
    volume(out, terrace, LOW, 4, DARK, { mat: 'paving', tint: '#b9b2a6' }, fine)
    if (fine) rim(out, terrace, 4, 0.9, DARK, 0.2)
    prism(out.hit, terrace, LOW, 4)

    const d: V2[] = local(
        [
          [132.6, 82.1],
          [143.4, 74.5],
          [146.8, 78.9],
          [135.6, 86.2],
        ],
        AT,
      ),
      french = pane(fine, 1.15, 2.35, { frame: '#5a5d61', deep: 0.3, sashes: 1 }),
      wide = pane(fine, 2.1, 2.35, { frame: '#5a5d61', deep: 0.3, sashes: 2 }),
      EAVE = 10.3,
      BACK = 14.1
    const faces = volume(out, d, LOW, EAVE, DARK, null, fine, (i, L) =>
      i === 0
        ? [1.6, 4.4, 8, 11.5].flatMap((u, k) => [5.1, 7.8].map(v => (k === 1 || k === 2 ? wide : french)(u, v)))
        : i === 3
          ? [french(L - 2.6, 5.1), french(L - 2.6, 7.8)]
          : [],
    )
    const [p0, p1, p2, p3] = d
    const up = (q: V2, z: number): V3 => [q[0], q[1], z]
    m.face([up(p0, EAVE), up(p1, EAVE), up(p2, BACK), up(p3, BACK)], PALE)
    m.face([up(p1, EAVE), up(p2, EAVE), up(p2, BACK)], DARK)
    m.face([up(p2, EAVE), up(p3, EAVE), up(p3, BACK), up(p2, BACK)], DARK)
    m.face([up(p3, EAVE), up(p0, EAVE), up(p3, BACK)], DARK)
    prism(out.hit, d, LOW, 12)
    if (fine) {
      const f = faces[0]
      // joints of the slabs, slotted vents on the ground floor, glass rails in front of the French windows
      for (const v of [4.6, 7.4]) f.block(m, 0, v, 13.2, v + 0.03, 0, 0.012, GLASS)
      for (let u = 1; u < 13; u += 1.6) f.block(m, u, LOW, u + 0.025, 4.6, 0, 0.012, GLASS)
      for (const u of [1.25, 2.1, 4.1, 5, 9.6, 10.5])
        for (let k = 0; k < 10; k++) f.block(m, u, 1.7 + k * 0.24, u + 0.62, 1.79 + k * 0.24, 0, 0.012, { mat: 'metal', tint: '#17181a' })
      f.block(m, 6.7, 0.75, 8.1, 3.3, 0, 0.02, GLASS)
      for (const [u, w2] of [
        [1.6, 1.15],
        [4.4, 2.1],
        [8, 2.1],
        [11.5, 1.15],
      ])
        for (const v of [5.1, 7.8]) f.block(m, u - w2 / 2, v + 0.05, u + w2 / 2, v + 0.98, 0.02, 0.05, { mat: 'metal', tint: '#6f7a7d' })
      const g = (s: number, t: number): V3 => {
        const x = p0[0] + (p1[0] - p0[0]) * s + (p3[0] - p0[0]) * t,
          y = p0[1] + (p1[1] - p0[1]) * s + (p3[1] - p0[1]) * t
        return [x, y, EAVE + (BACK - EAVE) * t + 0.05]
      }
      for (const s of [0.24, 0.5, 0.76])
        lathe(
          m,
          g(s, 0.45),
          [
            [0.62, -0.2],
            [0.62, 0.16],
            [0.5, 0.3],
            [0, 0.34],
          ],
          14,
          GLASS,
        )
    }
    return out
  },
})
const turn = Math.atan2(T[1], T[0])
const mid = (r: V2[], z: number): V3 => [r.reduce((s, q) => s + q[0], 0) / r.length, r.reduce((s, q) => s + q[1], 0) / r.length, z]
