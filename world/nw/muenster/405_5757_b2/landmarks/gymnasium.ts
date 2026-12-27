// Annette-von-Droste-Hülshoff-Gymnasium on Grüne Gasse, and the walled bicycle court beside it.
//
// Heights and the plain gable: official surface model and aerial picture. The survey has a hipped end there, 2.7 m too narrow.
// Gable: from photo s01, straightened with the ridge (9.3 m) and the far end (20.2 m) as fixed points: blank brick up to 7.7 m,
// then three bays of 3.5 m between concrete fins, floors 3.3 m apart. Good to about 0.2 m.
// Long side: 24 even bays of 2.6 m, counted as far as the photo shows and carried on behind the hall.
// Behind the second wing the main one is only 18.3 m wide (surface model). The two sides towards the yard: photo s04 of 2004, brick
// with white windows in groups, porch of turquoise steel in the inner corner; places estimated from the photo to about 0.5 m.
// ASSUMED: the street side of the second wing and the far ends.
// Court: hedge from the aerial picture, height of the wall from the terrain model (0.8 to 1.7 m), brick and rails from photo s01.
import { wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import { ccw, facing, pane, portal, set, slope } from './teile.ts'

const AT = [179.3, 40] as const,
  Z = 60,
  LOW = -2.4,
  W = 20.2,
  LEN = 62.9,
  TOP = 9.3,
  RIDGE = 15,
  E1 = 11.7,
  E2 = 10.85,
  // the second wing
  D0 = 2.3,
  D1 = 13,
  END = 78.5,
  WE = 11.1,
  /** Width and eaves of the main wing behind the second one. */
  W2 = 18.3,
  E3 = 11.55,
  WR = 13.7
const BRICK: Paint = { mat: 'brick', tint: '#74463c' },
  CONC: Paint = { mat: 'concrete', tint: '#aaa79b' },
  TILE: Paint = { mat: 'roof-tile', tint: '#5d4c44' },
  GLASS: Paint = { mat: 'metal', tint: '#46525a' },
  FRAME: Paint = { mat: 'paint', tint: '#e4e4e0' },
  ZINC: Paint = { mat: 'metal', tint: '#7d8386' },
  STEP: Paint = { mat: 'stone', tint: '#5f5c57' },
  WALLB: Paint = { mat: 'brick', tint: '#7a4a3b' },
  TURQ: Paint = { mat: 'paint', tint: '#2f9296' }
/** u metres along the gable from its western corner, d metres away from the street. */
const P = (u: number, d: number): V2 => [0.8285 * u - 0.56 * d, -0.56 * u - 0.8285 * d]
const at = (u: number, d: number, z: number): V3 => [...P(u, d), z]
const roofAt = (u: number) => (u < TOP ? RIDGE - ((RIDGE - E1) / TOP) * (TOP - u) : RIDGE - ((RIDGE - E2) / (W - TOP)) * (u - TOP))
const block = (u0: number, u1: number, d0: number, d1: number): V2[] => [P(u0, d0), P(u0, d1), P(u1, d1), P(u1, d0)]
/** Ground beside the court's eastern wall every 1.7 m, read from the terrain. */
const RAMP = [59.67, 59.76, 59.84, 60, 59.98, 59.98, 60.08, 60.16, 60.22, 60.3, 60.43, 60.58]
const COURT: V2[] = [
  [165.2, 35.5],
  [170.3, 49.2],
  [154.9, 57.8],
  [147.8, 47.9],
  [142.9, 40.3],
]

export default landmark({
  title: 'Annette-von-Droste-Hülshoff-Gymnasium',
  sources: [
    'Geobasis NRW: DOM, DGM and DOP, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/Category:Annette-von-Droste-Hülshoff-Gymnasium_(Münster), Psittacuso, CC BY-SA 4.0',
    'https://commons.wikimedia.org/wiki/File:Muenster_annettegymnasium_schulhof_01.jpg, Hermans, 2004, CC BY-SA 3.0',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    /** A side with a frame of concrete, three rows of windows and brick below them. */
    function side(a: V2, b: V2, top: number, door?: number): Face {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.round(L / 2.62),
        bay = L / n,
        win = pane(fine, bay - 0.3, 2.05, { frame: '#e6e6e2', sashes: 3, transom: 0, deep: 0.12, room: 'office' }),
        list: Opening[] = []
      for (let i = 0; i < n; i++)
        for (const z of [1.95, 5.25, 8.55])
          if (z + 2.05 < top && !(z < 3 && door !== undefined && Math.abs((i + 0.5) * bay - door) < bay * 1.02))
            list.push(win((i + 0.5) * bay, z))
      if (door !== undefined) list.push(set(portal(3.4, 2.75, 1, CONC, GLASS), 3.4, 2.75, door, 0.87))
      const f = wall(out, a, b, LOW, top, BRICK, list, fine)
      if (fine) {
        for (let i = 0; i <= n; i++)
          f.block(m, Math.max(0, i * bay - 0.13), 0.55, Math.min(L, i * bay + 0.13), Math.min(top, 10.9), 0, 0.06, CONC)
        for (const z of [0.55, 4, 7.3, 10.6]) if (z + 0.3 < top) f.block(m, 0, z, L, z + 0.28, 0, 0.05, CONC)
        if (door !== undefined) {
          for (const u of [-1.7, -0.6, 0.6, 1.62]) f.block(m, door + u, 0.87, door + u + 0.08, 3.6, -1, -0.9, FRAME)
          f.block(m, door - 1.95, 3.62, door + 1.95, 3.86, 0, 0.9, CONC)
        }
        tube(m, [f.at(0, top - 0.02, 0.3), f.at(L, top - 0.02, 0.3)], 0.08, 6, ZINC)
      }
      return f
    }
    side(P(0, 0), P(0, LEN), E1 - 0.02, 15.7)
    /** Yard side: groups of white windows in plain brick, counted from the inner corner; `low` replaces the ground floor. */
    function yard(a: V2, b: V2, top: number, groups: number[], first: number, fromEnd: boolean, low: Opening[] | null): Face {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        win = pane(fine, 1.92, 1.95, { frame: '#e9ebe9', sashes: 2, transom: 0.72, deep: 0.1, room: 'office' }),
        list: Opening[] = low ? [...low] : [],
        heads: V2[] = []
      let s = first
      for (const n of groups) {
        if (s + n * 2.05 > L - 0.3) break
        heads.push([s, s + n * 2.05])
        for (let i = 0; i < n; i++)
          for (const z of low ? [5.25, 8.55] : [1.95, 5.25, 8.55])
            list.push(win(fromEnd ? L - s - (i + 0.5) * 2.05 : s + (i + 0.5) * 2.05, z))
        s += n * 2.05 + 0.75
      }
      const f = wall(out, a, b, LOW, top, BRICK, list, fine)
      if (fine) {
        for (const [p, q] of heads)
          for (const z of low ? [5.25, 8.55] : [1.95, 5.25, 8.55]) {
            const [u0, u1] = fromEnd ? [L - q, L - p] : [p, q]
            f.block(m, u0, z + 1.95, u1, z + 2.09, 0, 0.07, FRAME)
            f.block(m, u0, z - 0.09, u1, z, 0, 0.09, FRAME)
          }
        tube(m, [f.at(0, top - 0.02, 0.3), f.at(L, top - 0.02, 0.3)], 0.08, 6, ZINC)
      }
      return f
    }
    // the main wing ends its side at the inner corner, so its openings are counted from the end
    const len2 = LEN - D1,
      tall = pane(fine, 1.95, 2.95, { frame: '#e9ebe9', sashes: 2, transom: 0.7, bars: [1, 2], deep: 0.1, room: 'hall' }),
      glazed = pane(fine, 3.6, 2.7, { frame: '#e9ebe9', sashes: 4, transom: 0.76, deep: 0.12, room: 'hall' })
    yard(P(W2, LEN), P(W2, D1), E3 - 0.02, [2, 3, 3, 3, 3, 3, 3, 3], 1.5, true, [
      glazed(len2 - 3.4, 0.9),
      ...[7.3, 9.35, 11.4, 13.45, 16.2, 18.25, 20.3, 23.1, 25.15, 27.2, 30, 32.05, 34.1, 37, 39.05, 41.1].map(s => tall(len2 - s, 0.95)),
    ])
    facing(m, [at(W2, D1, LOW), at(W, D1, LOW), at(W, D1, E2), at(W2, D1, E3)], [-0.56, -0.8285, 0], BRICK)
    wall(out, P(W, D0), P(W, 0), LOW, E2, BRICK, [], fine)
    side(P(END, D0), P(W, D0), WE - 0.02)
    yard(P(W2, D1), P(END, D1), WE - 0.02, [2, 3, 3, 3, 3, 3, 3, 3, 3], 0.9, false, null)

    // ---- the gable on Grüne Gasse
    const g = new Face([...P(W, 0), 0], [0.56, 0.8285, 0]),
      G = (u: number, z: number, d = 0) => g.at(W - u, z, d),
      n: V3 = [0.56, 0.8285, 0],
      a = 7.7,
      b = 17.7
    facing(m, [G(0, LOW), G(a, LOW), G(a, roofAt(a)), G(0, E1)], n, BRICK)
    facing(m, [G(b, LOW), G(W, LOW), G(W, E2), G(b, roofAt(b))], n, BRICK)
    facing(m, [G(a, LOW), G(b, LOW), G(b, 0.7), G(a, 0.7)], n, CONC)
    facing(m, [G(a, 0.7, -0.34), G(b, 0.7, -0.34), G(b, roofAt(b), -0.34), G(TOP, RIDGE, -0.34), G(a, roofAt(a), -0.34)], n, CONC)
    const bays: V2[] = [
      [7.85, 10],
      [11.35, 13.45],
      [14.85, 17.05],
    ]
    for (const [u0, u1] of bays) {
      const rows: V2[] = [
        [0.92, 3.85],
        [4.15, 7.15],
        [7.45, 10.45],
        [10.75, roofAt(u1) - 0.55],
      ]
      rows.forEach(([z0, z1], i) => {
        const w = u1 - u0,
          h = z1 - z0
        out.panes.add(
          g,
          W - u1,
          z0,
          W - u0,
          z1,
          fine ? -0.22 : 0.02,
          { w, h, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#e6e6e2', fw: 0.08, deep: 0, arch: 0, room: 'office' },
          (u0 * 0.7 + i * 0.29) % 1,
        )
        if (fine) for (const z of [0.95, 1.2]) if (h > 1.4) g.block(m, W - u1, z0 + z, W - u0, z0 + z + 0.06, -0.22, -0.17, FRAME)
      })
      // slanted glass under the roof
      const z = roofAt(u1) - 0.55
      facing(
        m,
        u0 < TOP
          ? [G(u0, z, -0.2), G(u1, z, -0.2), G(TOP, RIDGE - 0.55, -0.2), G(u0, roofAt(u0) - 0.55, -0.2)]
          : [G(u0, z, -0.2), G(u1, z, -0.2), G(u0, roofAt(u0) - 0.55, -0.2)],
        n,
        GLASS,
      )
    }
    if (fine) {
      for (const [u0, u1] of [
        [a, 7.85],
        [10, 10.5],
        [10.85, 11.35],
        [13.45, 13.98],
        [14.32, 14.85],
        [17.05, b],
      ])
        g.block(m, W - u1, 0.7, W - u0, Math.min(roofAt(u0), roofAt(u1)) - 0.3, -0.34, 0, CONC)
      for (const z of [0.7, 3.85, 7.15, 10.45]) g.block(m, W - b, z, W - a, z + (z === 0.7 ? 0.22 : 0.3), -0.34, -0.04, CONC)
      out.signs.push({
        text: 'ANNETTE-VON-DROSTE-HÜLSHOFF-GYMNASIUM',
        at: G(3.75, 3.2, 0.03),
        bearing: 34,
        w: 5.2,
        h: 0.3,
        kind: 'letters',
        fg: '#d9d8d2',
      })
      tube(m, [G(0.12, E1 - 0.3, 0.1), G(0.12, 0, 0.1)], 0.06, 6, ZINC)
    }
    for (const [u0, u1] of [
      [a, TOP],
      [TOP, b],
    ])
      facing(m, [G(u0, roofAt(u0) - 0.5, 0.01), G(u1, roofAt(u1) - 0.5, 0.01), G(u1, roofAt(u1), 0.01), G(u0, roofAt(u0), 0.01)], n, CONC)
    facing(m, [at(0, LEN, LOW), at(W2, LEN, LOW), at(W2, LEN, E3), at(TOP, LEN, RIDGE), at(0, LEN, E1)], [-0.56, -0.8285, 0], BRICK)
    facing(m, [at(END, D0, LOW), at(END, D1, LOW), at(END, D1, WE), at(END, 7.7, WR), at(END, D0, WE)], [0.8285, -0.56, 0], BRICK)

    // ---- roofs
    const o = 0.35,
      A = -0.28,
      B = LEN + 0.28
    slope(m, [at(-o, A, roofAt(-o)), at(-o, B, roofAt(-o)), at(TOP, B, RIDGE), at(TOP, A, RIDGE)], TILE)
    slope(m, [at(W + o, A, roofAt(W + o)), at(W + o, D1, roofAt(W + o)), at(TOP, D1, RIDGE), at(TOP, A, RIDGE)], TILE)
    slope(m, [at(W2 + o, D1 - 0.05, E3 - 0.2), at(W2 + o, B, E3 - 0.2), at(TOP, B, RIDGE), at(TOP, D1 - 0.05, RIDGE)], TILE)
    const k = (WR - WE) / (7.7 - D0),
      ze = WE - k * o
    slope(m, [at(19.4, D0 - o, ze), at(12.7, 7.7, WR), at(END + 0.28, 7.7, WR), at(END + 0.28, D0 - o, ze)], TILE)
    slope(m, [at(19.4, D1 + o, ze), at(12.7, 7.7, WR), at(END + 0.28, 7.7, WR), at(END + 0.28, D1 + o, ze)], TILE)
    if (fine) {
      // the wide chimney that the aerial picture shows on the western slope
      prism(m, block(3.1, 6.2, 21.3, 22.4), 12.6, 16.3, BRICK)
    }

    // ---- the hall beside it belongs to the kit; its blank brick has a net of lozenges in darker headers (photo s02)
    if (fine)
      for (const [a, b] of [
        [
          [157.8, 31.8],
          [142.5, 39.3],
        ],
        [
          [162.6, 27],
          [158, 31.8],
        ],
      ] as V2[][]) {
        const p: V2 = [a[0] - AT[0], a[1] - AT[1]],
          q: V2 = [b[0] - AT[0], b[1] - AT[1]],
          len = Math.hypot(q[0] - p[0], q[1] - p[1]),
          f = new Face([p[0], p[1], 0], [(q[1] - p[1]) / len, (p[0] - q[0]) / len, 0]),
          n = Math.max(2, Math.round(len / 2.4)),
          w = len / n
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 2; j++)
            for (const s of [-1, 1]) {
              const [u0, u1] = s < 0 ? [i * w, (i + 1) * w] : [(i + 1) * w, i * w],
                z = 1.6 + j * 2.7
              facing(m, [f.at(u0, z, 0.012), f.at(u0, z + 0.14, 0.012), f.at(u1, z + 2.84, 0.012), f.at(u1, z + 2.7, 0.012)], f.n, {
                mat: 'brick',
                tint: '#4a2f29',
              })
            }
      }

    // ---- five steps and the landing before the entrance
    for (let i = 0; i < 5; i++) {
      const z = 0.27 + i * 0.15,
        d = 11.4 + i * 0.35
      prism(m, block(-6.6, -0.07, d, i < 4 ? d + 0.36 : 18.6), -0.5, z, STEP)
      prism(out.hit, block(-6.6, -0.07, d, 18.6), -0.5, z)
    }

    // ---- porch in the inner corner of the yard: landing, five steps, glass on a beam of turquoise steel; beside it a long ramp with white
    // rails. Places from the aerial picture of 2026, the steps from the photo of 2004, which does not show the ramp yet
    const BEAM = W2 + 2.65,
      F0 = D1 + 2.2,
      F1 = D1 + 8.7,
      FLOOR = 0.87
    prism(m, block(W2, BEAM, F0, F1), -0.6, FLOOR, STEP)
    prism(out.hit, block(W2, BEAM, F0, F1), -0.6, FLOOR)
    for (let i = 0; i < 4; i++) {
      const u = BEAM + 1.44 - i * 0.36
      prism(m, block(BEAM, u, F0 + 2, F0 + 5.4), -0.6, 0.27 + i * 0.15, STEP)
      prism(out.hit, block(BEAM, u, F0 + 2, F0 + 5.4), -0.6, 0.27 + i * 0.15)
    }
    for (const d of [F0 + 0.1, F1 - 0.1]) {
      prism(m, block(BEAM - 0.1, BEAM + 0.1, d - 0.1, d + 0.1), -0.6, 4.4, TURQ)
      prism(out.hit, block(BEAM - 0.1, BEAM + 0.1, d - 0.1, d + 0.1), -0.6, 4)
    }
    prism(m, block(BEAM - 0.12, BEAM + 0.12, F0 - 0.2, F1 + 0.2), 4.4, 4.72, TURQ)
    prism(m, block(W2, W2 + 4, F0, F1), 4.74, 4.79, { mat: 'metal', tint: '#7f9ba0' })
    if (fine)
      for (let i = 0; i <= 6; i++)
        prism(m, block(W2, W2 + 4, F0 + 0.04 + (i * (F1 - F0 - 0.14)) / 6, F0 + 0.1 + (i * (F1 - F0 - 0.14)) / 6), 4.62, 4.74, FRAME)
    const RUN = 14.4,
      ramp = (u: number) => FLOOR - ((FLOOR - 0.12) * (u - BEAM)) / RUN
    facing(m, [at(BEAM, F0, FLOOR), at(BEAM + RUN, F0, 0.12), at(BEAM + RUN, F0 + 1.7, 0.12), at(BEAM, F0 + 1.7, FLOOR)], [0, 0, 1], {
      mat: 'concrete',
      tint: '#a5a197',
    })
    for (const [d, s] of [
      [F0, -1],
      [F0 + 1.7, 1],
    ] as const) {
      facing(
        m,
        [at(BEAM, d, -0.6), at(BEAM + RUN, d, -0.6), at(BEAM + RUN, d, 0.12), at(BEAM, d, FLOOR)],
        [-0.56 * s, -0.8285 * s, 0],
        CONC,
      )
      if (fine) {
        for (const h of [0.95, 0.5]) tube(m, [at(BEAM, d, ramp(BEAM) + h), at(BEAM + RUN, d, ramp(BEAM + RUN) + h)], 0.03, 6, FRAME)
        for (let i = 0; i <= 8; i++)
          tube(
            m,
            [
              at(BEAM + (i * RUN) / 8, d, ramp(BEAM + (i * RUN) / 8) - 0.05),
              at(BEAM + (i * RUN) / 8, d, ramp(BEAM + (i * RUN) / 8) + 0.95),
            ],
            0.025,
            6,
            FRAME,
          )
      }
      prism(out.hit, block(BEAM + 0.4, BEAM + RUN, d - 0.04, d + 0.04), -0.6, 1.1)
    }
    if (fine)
      for (const d of [F0 + 1.95, F0 + 5.45])
        for (const h of [0.9, 0.5])
          tube(m, [at(W2 + 1.2, d, FLOOR + h), at(BEAM, d, FLOOR + h), at(BEAM + 1.5, d, 0.2 + h)], 0.025, 6, FRAME)
    // the ramp is walked in steps too small to notice
    for (let i = 0; i < 16; i++)
      prism(out.hit, block(BEAM, BEAM + RUN - (i * RUN) / 16, F0, F0 + 1.7), -0.6, 0.12 + (i * (FLOOR - 0.12)) / 16)

    // ---- bicycle court: retaining wall with a level top, a bed behind it, rails along the ramp
    const c = COURT.map(q => [q[0] - AT[0], q[1] - AT[1]] as V2)
    for (let i = 0; i + 1 < c.length; i++) {
      const [p, q] = [c[i], c[i + 1]],
        len = Math.hypot(q[0] - p[0], q[1] - p[1]),
        f = new Face([p[0], p[1], 0], [(q[1] - p[1]) / len, (p[0] - q[0]) / len, 0])
      f.block(m, -0.02, -1.4, len + 0.02, 0.95, -0.36, 0, WALLB)
      f.block(m, -0.05, 0.95, len + 0.05, 1.03, -0.4, 0.04, { mat: 'brick', tint: '#5d3a31' })
      facing(m, [f.at(0, 0.9, -0.36), f.at(len, 0.9, -0.36), f.at(len, 0.9, -1.7), f.at(0, 0.9, -1.7)], [0, 0, 1], {
        mat: 'soil',
        tint: '#4c3d30',
      })
      prism(out.hit, ccw([f.at(0, 0, -0.36), f.at(0, 0, 0), f.at(len, 0, 0), f.at(len, 0, -0.36)].map(v => [v[0], v[1]] as V2)), -1.4, 1.03)
      if (i === 0 && fine)
        for (const off of [0.3, 1.65]) {
          const line = (h: number): V3[] => RAMP.slice(0, 9).map((z, j) => f.at(len - j * 1.7, z - Z + h, off))
          for (const h of [0.9, 0.55]) tube(m, line(h), 0.024, 6, ZINC)
          line(0).forEach(v => tube(m, [v, [v[0], v[1], v[2] + 0.9]], 0.022, 6, ZINC))
        }
    }

    prism(out.hit, block(0, W, 0, D1), LOW, E2)
    prism(out.hit, block(0, W2, D1, LEN), LOW, E2)
    prism(out.hit, block(W, END, D0, D1), LOW, WE)
    return out
  },
})
