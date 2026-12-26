// Gesamtschule Münster Mitte, the brick wings of the 1950s round the court on Jüdefelderstraße.
//
// The survey draws one roof over all of it, up to 17.5 m high. In reality these are a long wing of three storeys, a curved link
// of two with the entrance, a short wing whose gable faces the court, flat halls behind them and a gym. Between the short wing and
// Jüdefelderstraße 5 stands no. 7: a plain front of pale stone with four dark windows high up and a deep dark entrance.
// MEASURED: outlines from the survey and the aerial picture, eaves and ridges from the official heights above ground (nDOM, 0.5 m),
//   bays, piers, storeys and sills of the court front from a photo whose camera was solved from seven corners (9 px of 1280);
//   seats, lamps and the young tree on the court from the aerial picture and that photo, about 0.3 m; the front of no. 7 from a street
//   photo of June 2024 (Mapillary) solved from the corners of its neighbours, about 0.2 m.
// ASSUMED: the west front of the long wing, the backs, the gym's windows, the way in behind no. 7's opening: no photo shows them.
import { front, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, mitres, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { bond, bump, clinker, gap, grid, gridAt, line, odd, recess, rect, skin, windows } from './fronts.ts'
import { far, flat, gabled, hung, lerp } from './gabled.ts'
import { lintel } from './gasse.ts'
import { sapling } from './gruen.ts'
import { walk } from './strasse.ts'

const LONG = clinker('#a67251'), // lighter than the short wing in every photo
  SHORT = clinker('#6d4f41'),
  UPRIGHT = clinker('#654738', true),
  /** Single bricks that came darker or paler out of the kiln. */ MIXED = ['#574039', '#604840', '#7c5b4c', '#533f39'],
  CLAY: Paint = { mat: 'plaster', tint: '#bf7f49' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#cdc3ab' },
  WHITE: Paint = { mat: 'plaster', tint: '#d9d8d2' },
  STONE: Paint = { mat: 'dressed', tint: '#b5aa98' },
  TILE: Paint = { mat: 'roof-tile', tint: '#403a30' },
  EDGE: Paint = { mat: 'paint', tint: '#77706a' },
  ZINC: Paint = { mat: 'metal', tint: '#85878a' },
  IRON: Paint = { mat: 'metal', tint: '#3a3c40' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#8b8c7c' },
  SHEET: Paint = { mat: 'roof-flat', tint: '#7d8586' },
  WOOD: Paint = { mat: 'paint', tint: '#5a4436' },
  BLUE: Paint = { mat: 'plain', tint: '#1b3764' },
  /** Bands and posts of the curved link. */
  LINKED: Paint = { mat: 'concrete', tint: '#a8a08c' },
  FRAME = '#e9e8e1'
/** Bands of pale slabs in the paving, as the aerial picture shows them: width in centimetres, then the line. */
const BANDS = `
36 158.6,241.45 170,243.95
36 158.5,239.85 170.2,243 172.6,234.5 160.4,230.35
20 162.65,240.85 163.85,237.35 171,239.7
20 163.9,234.4 164.7,232
36 163.2,217.1 160.45,225.2 174,230.1 176.95,220.6
20 158.9,224.9 160.3,225.4
20 164.3,225.9 166.2,220.4 162.8,219.15
20 165.35,223.25 169,224.6
20 168.9,227.9 169.3,226.7
20 163.3,217.35 166.7,218.35
20 168,218.75 170.2,219.6
20 171.4,220.1 176.3,221.85
20 167.2,220.8 169.75,221.75
20 170.8,222.1 175.7,223.95
36 164.55,217.5 166.1,213.2
42 177.75,217.95 157,208.95
42 176.2,216.1 165,211.55 164.8,211 157,208.05
36 177,214.1 176.2,216.1
36 180.95,210.75 182.55,207.5
30 181.3,209.75 172,206.2 162.4,202.7 160,209.2
20 170.8,213.7 172.1,210.75 177.2,212.55
20 166.9,212.1 167.4,210.7 163.9,209.35
36 180.2,234.6 181.6,229.8 184,224.1 187.2,215.2 189.6,207.8 191,205.4
36 184,224.1 189.8,225.9
36 187.2,215.2 192,216.2`
  .trim()
  .split('\n')
  .map(row => {
    const [w, ...l] = row.split(' ')
    return [Number(w) / 100, l.map((q): V2 => [Number(q.split(',')[0]), Number(q.split(',')[1])])] as const
  })
const Z = 57.6, // metres above sea level: the court in front of the gable
  FOOT = -1.6

export default landmark({
  title: 'Gesamtschule Münster Mitte',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Jüdefelderstraße_10_Schule_A_IMG_1079.jpg',
    'https://commons.wikimedia.org/wiki/File:Jüdefelderstraße_10_Schule_B_IMG_1080.jpg',
    'https://commons.wikimedia.org/wiki/File:Jüdefelderstraße_10_Schule_C_IMG_1082.jpg',
    'https://www.mapillary.com/app/?pKey=1189450005826234', // no. 7, June 2024
    'Geobasis NRW: building models, aerial picture, normalised surface model (dl-de/zero-2-0)',
  ],
  at: [165, 205],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part(),
      body = new Part(),
      m = body.m
    const solid = (ring: V2[], z1: number) => prism(body.hit, ring, FOOT, z1)

    // ---- the long wing: three storeys, bays of 2.37 m in groups of 3, 4, 3, 4, 3 between piers of brick
    const E0: V2 = [158.81, 187.23],
      E1: V2 = [157.82, 195.54],
      E2: V2 = [155.97, 209.97],
      E3: V2 = [155.41, 249.4],
      W0: V2 = [148.53, 185.86],
      W1: V2 = [147.33, 194.43],
      W2: V2 = [145.31, 209.15],
      W3: V2 = [144.83, 249.4]
    const EAVE = 11.15,
      RIDGE = 14.5,
      ROWS = [0.95, 4.65, 8.35]
    const cross = (h: number) => (p: Part) => front().block(p.m, -0.98, h, 0.98, h + 0.06, -0.15, -0.07, { mat: 'paint', tint: FRAME })
    const pane = {
      w: 2.08,
      h: 2.4,
      sashes: 2,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: FRAME,
      fw: 0.07,
      deep: 0.13,
      room: 'office' as const,
      trim: CONCRETE,
    }
    /** Blue curtains, pushed aside by `l` and `r` metres from the two edges. */
    const curtained = (l: number, r: number) =>
      hung(pane, fine, p => {
        cross(0.62)(p)
        if (!fine) return
        const f = front()
        for (const [u0, u1] of [
          [-0.95, -0.95 + l],
          [0.95 - r, 0.95],
        ])
          for (let u = u0; u < u1 - 0.05; u += 0.13)
            f.block(p.m, u, 0.08, u + 0.09, 2.3, -0.13, -0.112 + (Math.round(u * 50) % 3) * 0.004, BLUE)
      })
    const kinds = [
      curtained(0, 0),
      curtained(0.35, 0.3),
      curtained(0.9, 0.35),
      curtained(0.3, 0.9),
      curtained(0.95, 0.9),
      curtained(0, 0.6),
    ]
    let next = 3
    const big = (u: number, v: number) => kinds[(next = (next * 5 + 7) % 64) % 6](u, v)
    const small = hung(
        { w: 1.15, h: 1.15, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.07, deep: 0.13, room: 'office', trim: SHORT },
        fine,
      ),
      // the ribbed clay panel under each window
      ribs = new Part()
    const g = front()
    if (fine) {
      g.panel(ribs.m, -1.08, 0, 1.08, 1.14, 0.03, CLAY)
      for (let i = 0; i < 14; i++) g.block(ribs.m, -1.03 + i * 0.147, 0.02, -0.95 + i * 0.147, 1.12, 0.02, 0.09, CLAY)
    } else g.panel(ribs.m, -1.1, 0, 1.1, 1.14, 0.05, CLAY)
    /** Groups of bays along a wall: start in metres from its left end, number of bays, width of one. */
    const groups = (a: V2, b: V2, list: [number, number, number][], more: Opening[] = []) => {
      const holes = [...more]
      for (const [u0, n, w] of list) for (let i = 0; i < n; i++) for (const v of ROWS) holes.push(big(u0 + w * (i + 0.5), v))
      const f = wall(body, a, b, FOOT, EAVE, LONG, holes, fine)
      for (const [u0, n, w] of list) {
        for (let i = 0; i <= n; i++) f.block(m, u0 + w * i - 0.1, -0.2, u0 + w * i + 0.1, 10.95, -0.02, 0.12, CONCRETE)
        for (const v of [0.05, 0.86, 3.35, 4.56, 7.05, 8.26, 10.75]) f.block(m, u0, v, u0 + n * w, v + 0.09, -0.02, 0.07, CONCRETE)
        for (let i = 0; i < n; i++) for (const v of [-0.27, 3.43, 7.13]) body.on(f, ribs, u0 + w * (i + 0.5), v)
      }
      return f
    }
    const y1 = (y: number) => (y - E1[1]) * (far(E1, E2) / (E2[1] - E1[1])),
      y2 = (y: number) => y - E2[1]
    wall(body, E0, E1, FOOT, EAVE, LONG, [], fine)
    groups(
      E1,
      E2,
      [[y1(201.8), 3, 2.46]],
      ROWS.map(v => small(y1(198.7), v + 0.35)),
    )
    const court = groups(E2, E3, [
      [y2(210.45), 4, 2.37],
      [y2(221.15), 3, 2.4],
      [y2(229.6), 4, 2.37],
      [y2(240.3), 3, 2.4],
    ])
    const west = (a: V2, b: V2) => {
      const L = far(a, b),
        n = Math.floor((L - 1) / 2.6),
        holes: Opening[] = []
      for (let i = 0; i < n; i++) for (const v of ROWS) holes.push(big((L - n * 2.6) / 2 + 2.6 * (i + 0.5), v + 0.25))
      const f = wall(body, a, b, FOOT, EAVE, LONG, holes, fine)
      for (const v of ROWS) f.block(m, 0.4, v + 0.13, L - 0.4, v + 0.25, -0.02, 0.08, CONCRETE)
    }
    west(W3, W2)
    west(W2, W1)
    wall(body, W1, W0, FOOT, EAVE, LONG, [], fine)
    const tip = (a: V2, b: V2, eave: number, ridge: number, p: Paint, list: Opening[] = []) => {
      const f = wall(body, a, b, FOOT, eave, p, list, fine),
        L = far(a, b)
      m.face([f.at(0, eave), f.at(L, eave), f.at(L / 2, ridge)], p)
      return f
    }
    tip(W0, E0, EAVE, RIDGE - 0.1, LONG)
    gabled(body, [W0, W1, W2, W3], [E0, E1, E2, E3], { eave: EAVE, ridge: RIDGE, out: 0.55, tile: TILE, edge: EDGE, gutter: ZINC }, fine)
    solid([W0, E0, E1, E2, E3, W3, W2, W1], EAVE)
    if (fine)
      for (const y of [209.4, 220.5, 229, 239.7]) {
        const [f, u] = y < 209.97 ? [court, y2(y)] : [court, y2(y)]
        tube(m, [f.at(u, 0, 0.12), f.at(u, EAVE - 0.5, 0.12), f.at(u, EAVE - 0.15, 0.5)], 0.05, 8, ZINC)
      }

    // ---- the part to the north: a stair with slits towards the court, then white panels between bands of windows
    const N0 = 249.4,
      A: V2[] = [
        [147.25, N0],
        [159.5, N0],
        [159.24, 256],
        [158.95, 277.9],
        [147.23, 277.9],
      ]
    const slit = hung({ w: 0.42, h: 3.6, sashes: 1, bars: [1, 3], frame: FRAME, fw: 0.05, deep: 0.16, trim: CONCRETE }, fine)
    const south = wall(
      body,
      A[0],
      A[1],
      FOOT,
      11.9,
      LONG,
      [1.2, 6.3].flatMap(v => [9.0, 9.75, 10.5, 11.25].map(u => slit(u, v))),
      fine,
    )
    if (fine) for (const u of [8.62, 9.37, 10.12, 10.87, 11.62]) south.block(m, u - 0.06, 0.9, u + 0.06, 10.4, -0.02, 0.09, CONCRETE)
    m.face([south.at(0, 11.9), south.at(12.25, 11.9), south.at(6.1, 14.9)], LONG)
    wall(body, A[1], A[2], FOOT, 11.9, LONG, fine ? [2.1, 5.8, 9.2].map(v => small(3.2, v)) : [], fine)
    const strip: Opening[] = []
    for (let i = 0; i < 9; i++) for (const v of ROWS) strip.push(big(1.3 + i * 2.37 + 0.9, v + 0.2))
    const ne = wall(body, A[2], A[3], FOOT, 11.9, LONG, strip, fine)
    for (const v of [0, 3.6, 7.3]) ne.block(m, 0.95, v + 0.02, 21.7, v + 1.1, -0.02, 0.07, WHITE)
    tip(A[3], A[4], 11.9, 14.9, LONG)
    const back: Opening[] = []
    for (let i = 0; i < 7; i++) for (const v of ROWS) back.push(big(1.7 + i * 2.6, v + 0.3))
    wall(body, A[4], A[0], FOOT, 11.9, LONG, back, fine)
    gabled(body, [A[0], A[4]], [A[1], A[3]], { eave: 11.9, ridge: 15, out: 0.55, verge: 0.25, tile: TILE, edge: EDGE, gutter: ZINC }, fine)
    solid(A, 11.9)
    const LINK: V2[] = [
      [153.15, 277.9],
      [158.44, 278.22],
      [157.48, 281.37],
      [155.63, 287.45],
      [150.88, 286.03],
    ]
    flat(body, LINK, FOOT, 11.3, LONG, GRAVEL, ZINC, fine)

    // ---- the curved link with the entrance
    const N: V2[] = [
        [157.6, 195.5],
        [161.93, 196.24],
        [165.89, 197.25],
        [169.78, 198.5],
        [173.7, 200.05],
      ],
      S: V2[] = [
        [158.9, 187.3],
        [163.4, 188.3],
        [167.8, 189.5],
        [172.2, 190.9],
        [177.2, 193],
      ]
    const LOW = 6.7
    const upper = hung(
        { w: 1.62, h: 1.7, sashes: 2, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.07, deep: 0.12, room: 'office', trim: CONCRETE },
        fine,
      ),
      glass = hung(
        { w: 1.9, h: 2.32, sashes: 2, transom: 0.8, bars: [1, 1], frame: '#4f3d32', fw: 0.08, deep: 0.35, room: 'dark', trim: WOOD },
        fine,
      )
    // the way in: two leaves with a broad rail and upright handles, in the two middle bays
    const doors = hung(
      { w: 1.9, h: 2.32, sashes: 2, transom: 0.2, bars: [1, 1], frame: '#6a4f3f', fw: 0.12, deep: 0.2, room: 'hall', trim: WOOD },
      fine,
      p => {
        const f = front()
        for (const x of [-0.46, 0.46]) f.block(p.m, x - 0.36, 0.1, x + 0.36, 0.34, -0.2, -0.1, WOOD)
        for (const x of [-0.13, 0.13]) f.block(p.m, x - 0.02, 0.75, x + 0.02, 1.55, -0.12, -0.03, ZINC)
      },
    )
    for (let i = 4; i > 0; i--) {
      const L = far(N[i], N[i - 1]),
        us = [L * 0.26, L * 0.74],
        f = wall(
          body,
          N[i],
          N[i - 1],
          FOOT,
          LOW,
          SHORT,
          [...us.map(u => upper(u, 4.8)), ...us.map(u => (i === 3 ? doors : glass)(u, 1.22))],
          fine,
        )
      for (const v of [3.55, 6.52]) f.block(m, 0, v, L, v + (v < 4 ? 0.5 : 0.16), -0.02, 0.14, LINKED)
      for (const u of [0, L / 2, L]) {
        f.block(m, Math.max(0, u - 0.09), 3.9, Math.min(L, u + 0.09), LOW - 0.1, -0.02, 0.12, LINKED)
        f.block(m, Math.max(0, u - 0.12), 1.15, Math.min(L, u + 0.12), 3.56, -0.02, 0.1, WOOD)
      }
    }
    for (let i = 0; i < 4; i++) wall(body, S[i], S[i + 1], FOOT, LOW, SHORT, [], fine)
    gabled(body, N, S, { eave: LOW, ridge: 9.4, out: 0.5, verge: 0, tile: TILE, edge: EDGE, gutter: ZINC }, fine)
    solid([...S, ...[...N].reverse()], LOW)

    // Two broad steps to sit on along the whole entrance, low ones set in where people walk. Their plan comes from the aerial picture with
    // its shadows lifted. The survey's ground has a hump here, which is these steps smoothed over, so everything lies a little above it.
    const LANDING = 1.28,
      BROAD = 0.98,
      FRONT: V2[] = [
        [159.2, 199.2],
        [160.1, 199.35],
        [163.9, 199.96],
        [168.1, 201.4],
        [172.7, 202.95],
      ],
      EDGE1: V2[] = [
        [159.35, 198.35],
        [160.3, 198.5],
        [163.75, 199.12],
        [167.85, 200.58],
        [172.43, 202.12],
      ],
      BLUISH: Paint = { mat: 'concrete', tint: '#a9a698' },
      NW0: V2 = [173.25, 200.91],
      PIT: V2 = [174.5, 201.54] // where the rail of the landing meets the gable
    const step = (ring: V2[], z: number) => {
      prism(m, ring, FOOT, z, BLUISH)
      prism(body.hit, ring, FOOT, z)
    }
    step([...N, NW0, PIT, FRONT[4], ...[...EDGE1].reverse()], LANDING)
    step([...EDGE1, ...[...FRONT].reverse()], BROAD)
    for (const [l, x0, x1, z] of [
      [EDGE1, 164.7, 168.5, 1.13],
      [FRONT, 164.5, 168.5, 0.86],
    ] as const) {
      const y = (x: number) =>
        x < l[3][0] ? l[2][1] + ((x - l[2][0]) * (l[3][1] - l[2][1])) / (l[3][0] - l[2][0]) : l[3][1] + (x - l[3][0]) * 0.337
      step(
        [
          [x0, y(x0) - 0.05],
          [x1, y(x1) - 0.05],
          [x1 - 0.11, y(x1) + 0.31],
          [x0 - 0.11, y(x0) + 0.31],
        ],
        z,
      )
    }
    // the wall that guards the cellar stairs beside the gable: it climbs with the court, dense dark bars stand on it
    const G1: V2 = [172.75, 203],
      G2: V2 = [179.1, 206.8],
      IN: V2 = [0.513, -0.858], // towards the gable
      along = (k: number, d = 0): V2 => [G2[0] + (G1[0] - G2[0]) * k + IN[0] * d, G2[1] + (G1[1] - G2[1]) * k + IN[1] * d],
      top = (k: number) => (k < 0.24 ? 0.42 : 0.42 + ((k - 0.24) / 0.76) * 0.86)
    for (const [k0, k1] of [
      [0, 0.24],
      [0.24, 1],
    ]) {
      const ring = [along(k0), along(k1), along(k1, 0.24), along(k0, 0.24)],
        lid = [k0, k1, k1, k0].map((k, i): V3 => [...ring[i], top(k)])
      m.face([...lid].reverse(), BLUISH)
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        m.face([[...ring[j], FOOT], [...ring[i], FOOT], lid[i], lid[j]] as V3[], BLUISH)
      }
      prism(body.hit, [...ring].reverse(), FOOT, top(k1) + 0.9)
    }
    if (fine) {
      const rail = (k: number, z: number): V3 => [...along(k, 0.1), z],
        head = (k: number) => (k < 0.16 ? 1.48 : 1.48 + ((k - 0.16) / 0.84) * 0.85)
      tube(m, [rail(0.08, 1.45), rail(0.16, 1.45), rail(1, 2.3)], 0.024, 6, ZINC)
      tube(m, [rail(0.08, 0.5), rail(0.24, 0.52), rail(1, 1.36)], 0.018, 5, IRON)
      for (let k = 0.08; k <= 1.001; k += 0.92 / 62) tube(m, [rail(k, top(k) + 0.06), rail(k, head(k) - 0.03)], 0.012, 4, IRON)
      // the level rail that ends the landing above the stairs
      const cross = (t: number, z: number): V3 => [...lerp(along(1, 0.24), [PIT[0] - 0.02, PIT[1] - 0.02], t), z]
      for (const z of [1.38, 2.3]) tube(m, [cross(0, z), cross(1, z)], 0.02, 5, IRON)
      for (let t = 0; t <= 1.001; t += 1 / 14) tube(m, [cross(t, 1.3), cross(t, 2.3)], 0.01, 4, IRON)
      // the stairs themselves cannot sink into the ground: their treads grow darker, the rest is shade
      for (let i = 0; i < 16; i++) {
        const [s0, s1] = [2 + i * 0.42, 2 + (i + 1) * 0.42],
          g = (s: number, k: number, d: number): V3 => {
            const a: V2 = d ? along(k, 0.24) : [181.73 - 0.8931 * s, 205.18 - 0.4497 * s]
            return [...a, walk(...a) - Z + 0.02]
          }
        m.face([g(s0, 0, 0), g(s0, i / 16, 1), g(s1, (i + 1) / 16, 1), g(s1, 0, 0)], {
          mat: 'concrete',
          tint: '#7d7a70',
          k: Math.max(0.1, 0.8 - i * 0.13),
        })
      }
      // two handrails down the steps
      for (const [x, y] of [
        [169.35, 201.05],
        [165.95, 199.86],
      ]) {
        const q = (d: number, z: number): V3 => [x - 0.32 * d, y + 0.947 * d, z]
        tube(m, [q(-0.35, 2.13), q(0, 2.13), q(1.3, 1.62)], 0.022, 7, ZINC)
        for (const [d, z0, z1] of [
          [-0.1, LANDING, 2.12],
          [1.1, 0.7, 1.69],
        ])
          tube(m, [q(d, z0), q(d, z1)], 0.017, 6, ZINC)
      }
    }
    box(body.hit, [173.55, 202.3, LANDING], 1.6, 0.08, 1, Math.atan2(201.54 - 202.8, 174.5 - 172.87))
    // a grey cabinet at the low end of that wall
    box(m, [179.36, 206.78, -0.1], 0.46, 0.28, 1.05, -0.95, { mat: 'paint', tint: '#a9b3b8' })
    box(body.hit, [179.36, 206.78, -0.1], 0.46, 0.28, 1.05, -0.95)

    // the ramp along the foot of the long wing: a wall two metres out from it with three benches hung on it, and a rail that falls with the ramp
    {
      const p = (y: number, d: number): V2 => [E1[0] - (y - E1[1]) * 0.1282 + d, y + d * 0.128],
        fall = (y: number) => LANDING - Math.max(0, y - 199.6) * 0.074,
        ring: V2[] = [p(199, 1.74), p(199, 1.98), p(208.55, 1.98), p(208.55, 1.74)],
        lid = ring.map(([x, y], i): V3 => [x, y, i === 0 || i === 3 ? (i ? 1.24 : 1.31) : i === 1 ? 1.31 : 1.24])
      m.face(lid, BLUISH)
      ring.forEach((a, i) => {
        const j = (i + 1) % 4
        m.face([[...a, FOOT], [...ring[j], FOOT], lid[j], lid[i]] as V3[], BLUISH)
      })
      prism(body.hit, ring, FOOT, 1.24)
      const floor: V3[] = [
        [...p(198.9, -0.05), LANDING - 0.004],
        [...p(198.9, 1.8), LANDING - 0.004],
        [...p(199.6, 1.8), LANDING - 0.004],
        [...p(209.6, 1.8), fall(209.6)],
        [...p(209.6, -0.05), fall(209.6)],
        [...p(199.6, -0.05), LANDING - 0.004],
      ]
      for (const f of [[floor[0], floor[1], floor[2], floor[5]], floor.slice(2)]) {
        m.face(f, BLUISH)
        body.hit.face(f)
      }
      if (fine) {
        const r = (y: number, z: number): V3 => [...p(y, 1.86), z]
        tube(m, [r(199.1, 2.14), r(199.6, 2.14), r(209.7, fall(209.7) + 0.87)], 0.022, 6, ZINC)
        for (let y = 199.3; y < 209.8; y += 0.94) tube(m, [r(y, y < 208.5 ? 1.23 : 0.4), r(y, fall(y) + 0.86)], 0.013, 5, ZINC)
      }
      const turn = Math.atan2(1, -0.1282)
      for (const y of [200.35, 203.5, 206.4]) {
        box(m, [...p(y, 2.2), 0.95], 1.9, 0.42, 0.06, turn, { mat: 'wood', tint: '#5d5046' }, true)
        box(body.hit, [...p(y, 2.2), 0.95], 1.9, 0.42, 0.06, turn)
        if (fine) for (const d of [-0.6, 0.6]) box(m, [...p(y + d, 2.12), 0.82], 0.05, 0.3, 0.13, turn, ZINC, true)
      }
      // a white cabinet and a bin at its low end
      box(m, [...p(208.95, 1.86), 0.3], 0.6, 0.36, 0.95, turn, { mat: 'paint', tint: '#c9ccc8' })
      box(m, [...p(209.5, 1.9), 0.3], 0.36, 0.36, 0.8, turn, { mat: 'paint', tint: '#4b4d4c' })
      box(body.hit, [...p(209.2, 1.86), 0.3], 1, 0.36, 0.95, turn)
    }

    // ---- the bands: slabs a metre long, along both sides dark stones that reach out by turns
    if (fine)
      for (const [w, l] of BANDS) {
        const q = random(`band ${l[0]}`),
          off = mitres(l, false),
          on = (x: number, y: number, h: number): V3 => [x, y, walk(x, y) - Z + h]
        for (let i = 0; i + 1 < l.length; i++) {
          const n = Math.max(1, Math.round(far(l[i], l[i + 1]))),
            at = (t: number, d: number, h: number) => {
              const c = lerp(l[i], l[i + 1], t),
                o = lerp(off[i], off[i + 1], t)
              return on(c[0] + o[0] * d, c[1] + o[1] * d, h)
            }
          for (let k = 0; k < n; k++) {
            const [a, b] = [(k + 0.006) / n, (k + 0.994) / n]
            m.face([at(a, w / 2, 0.014), at(b, w / 2, 0.014), at(b, -w / 2, 0.014), at(a, -w / 2, 0.014)], {
              mat: 'concrete',
              tint: '#c9c3b4',
              k: q.range(0.92, 1.05),
            })
          }
          for (let k = 0, c = Math.round(far(l[i], l[i + 1]) / 0.11); k < c; k++)
            for (const e of [-1, 1]) {
              const [a, b] = [(k + 0.04) / c, (k + 0.96) / c],
                [d0, d1] = [(w / 2 + 0.008) * e, (w / 2 + (k % 2 ? 0.11 : 0.21)) * e],
                ring = [at(a, d0, 0.012), at(b, d0, 0.012), at(b, d1, 0.012), at(a, d1, 0.012)]
              m.face(e < 0 ? ring : ring.reverse(), { mat: 'paving-small', tint: '#6b605b', k: q.range(0.85, 1.12) })
            }
        }
      }

    // ---- on the court: low walls to sit on round a bed of bark, thin dark lamps, and the stakes of a young plane tree
    const LIGHT: Paint = { mat: 'plaster', tint: '#ddd2b8' },
      STAKE: Paint = { mat: 'wood', tint: '#a9783f' }
    const seat = (line: V2[]) => {
      for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]],
          l = far(a, b),
          n: V2 = [(-(b[1] - a[1]) / l) * 0.22, ((b[0] - a[0]) / l) * 0.22],
          ring: V2[] = [
            [a[0] - n[0], a[1] - n[1]],
            [b[0] - n[0], b[1] - n[1]],
            [b[0] + n[0], b[1] + n[1]],
            [a[0] + n[0], a[1] + n[1]],
          ]
        prism(m, ring, -0.4, 0.66, LIGHT)
        prism(body.hit, ring, -0.4, 0.66)
      }
    }
    seat([
      [180.95, 210.75],
      [180.2, 212.4],
      [177.6, 211.65],
      [176.85, 214.1],
    ])
    seat([
      [177.58, 218.5],
      [177.08, 220.4],
    ])
    for (const [x, y] of [
      [179.15, 218.16],
      [173.05, 203.62],
      [171.45, 242.8],
    ] as V2[]) {
      const post = (z0: number, z1: number, r: number, p: Paint, lid = false) =>
        tube(
          m,
          [
            [x, y, z0],
            [x, y, z1],
          ],
          r,
          fine ? 10 : 5,
          p,
          lid,
        )
      post(-0.3, 3.5, 0.052, IRON)
      post(3.44, 3.84, 0.074, IRON, true)
      post(3.84, 4.4, 0.066, { mat: 'plain', tint: '#b6bfc2' })
      post(4.4, 4.46, 0.078, ZINC, true)
      box(body.hit, [x, y, 0], 0.14, 0.14, 3, 0)
    }
    // a young plane tree between four stakes, a ring of laths round their heads
    {
      const [x, y] = [178.3, 214.35],
        heads: V3[] = [
          [-0.37, -0.37],
          [0.37, -0.37],
          [0.37, 0.37],
          [-0.37, 0.37],
        ].map(([a, b]): V3 => [x + a, y + b, 2.12])
      body.put(sapling(6.9, 2.6, 1.75, 34, ['#7e9a45', '#8aa550', '#6c8a3c', '#99ad58'], fine, 'plane', true), [x, y, 0])
      for (const [a, b] of heads)
        tube(
          m,
          [
            [a, b, -0.1],
            [a, b, 2.2],
          ],
          0.045,
          fine ? 8 : 4,
          STAKE,
          true,
        )
      if (fine)
        heads.forEach((a, i) => {
          const b = heads[(i + 1) % 4]
          for (const z of [0, -0.12])
            tube(m, [[a[0], a[1], a[2] + z] as V3, [b[0], b[1], b[2] + z] as V3], 0.03, 5, { mat: 'wood', tint: '#c3b291' })
        })
      box(body.hit, [x, y, 0], 0.8, 0.8, 2.1, 0)
    }

    // ---- the short wing with its gable to the court
    const NE: V2 = [181.73, 205.18],
      NW: V2 = [173.25, 200.91],
      SE: V2 = [191.2, 186.35],
      SW: V2 = [182.72, 182.08]
    const wide = hung(
        { w: 1.45, h: 1.7, sashes: 2, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.07, deep: 0.12, room: 'office', trim: SHORT },
        fine,
      ),
      narrow = hung(
        { w: 0.72, h: 1.05, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.06, deep: 0.12, room: 'dark', trim: SHORT },
        fine,
      ),
      tall = hung(
        { w: 0.92, h: 1.85, sashes: 1, transom: 0.3, bars: [1, 1], frame: FRAME, fw: 0.07, deep: 0.12, room: 'office', trim: SHORT },
        fine,
      ),
      low = hung(
        { w: 0.92, h: 1.15, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.07, deep: 0.12, room: 'office', trim: SHORT },
        fine,
      )
    const L = far(SE, NE),
      east: Opening[] = []
    for (let i = 0; i < 8; i++) east.push(wide(L - 2.6 - i * 2.35, 4.75)) // 8 and 12 windows, their places fitted to photo C (2 px)
    for (let i = 0; i < 12; i++) east.push(narrow(L - 3.7 - i * 1.39, 2.3))
    const TOP = 7.15
    const fe = wall(body, SE, NE, FOOT, TOP, SHORT, east, fine)
    if (fine) {
      odd(body, fe, [0, 0, L, TOP - 0.4], east, 0.12, MIXED)
      for (let i = 0; i < 8; i++) lintel(m, fe, L - 3.325 - i * 2.35, L - 1.875 - i * 2.35, 6.45, UPRIGHT)
      for (let i = 0; i < 12; i++) lintel(m, fe, L - 4.06 - i * 1.39, L - 3.34 - i * 1.39, 3.35, UPRIGHT)
    }
    // a grey service door at the far end, two cabinets, and hoops that keep cars off the wall
    const GREY: Paint = { mat: 'paint', tint: '#8f9492' }
    fe.block(m, L - 20.1, -0.4, L - 19.1, 1.85, -0.02, 0.03, GREY)
    const by = (u: number, d: number): V3 => fe.at(L - u, -0.4, d)
    for (const u of [7.7, 8.42]) {
      const c = by(u, 1)
      box(m, c, 0.68, 0.36, 1.55, Math.atan2(NE[1] - SE[1], NE[0] - SE[0]), GREY)
      box(body.hit, c, 0.68, 0.36, 1.55, Math.atan2(NE[1] - SE[1], NE[0] - SE[0]))
    }
    if (fine)
      for (const u of [1.5, 2.8, 4.1, 5.4, 9.8]) {
        const [a, b] = [by(u, 0.95), by(u + 0.85, 0.95)]
        tube(m, [a, [a[0], a[1], 0.75], [b[0], b[1], 0.75], b], 0.024, 8, IRON)
      }
    // two cellar windows look out of the ground at its foot; the steps down to them would need a hole in the terrain
    const cellar = hung({ w: 0.7, h: 0.74, sashes: 1, transom: 0, frame: FRAME, fw: 0.06, deep: 0.1, room: 'dark', trim: SHORT }, fine),
      cut = [...[2, 3.24, 4.46].flatMap(u => [tall(u, 4.7), low(u, 2.35)]), cellar(3.4, 0.1), cellar(4.57, 0.1)],
      gable = tip(NE, NW, TOP, 10, SHORT, cut)
    if (fine) {
      odd(body, gable, [0, 0, far(NE, NW), TOP - 0.05], cut, 0.1, MIXED)
      for (const u of [2, 3.24, 4.46]) for (const v of [6.55, 3.5]) lintel(m, gable, u - 0.46, u + 0.46, v, UPRIGHT)
      for (const u of [3.4, 4.57]) lintel(m, gable, u - 0.35, u + 0.35, 0.84, UPRIGHT)
      tube(m, [gable.at(1.3, 1.18, 0.07), gable.at(2.95, 0.66, 0.07), gable.at(5.3, -0.1, 0.07)], 0.02, 6, IRON)
    }
    wall(body, NW, SW, FOOT, TOP, SHORT, [], fine)
    tip(SW, SE, TOP, 10, SHORT)
    gabled(body, [NW, SW], [NE, SE], { eave: TOP, ridge: 10.05, out: 0.5, verge: 0.32, tile: TILE, edge: EDGE, gutter: ZINC }, fine)
    solid([SE, NE, NW, SW], TOP)
    if (fine) {
      // eight round holes that air the loft
      const hole = new Part()
      tube(
        hole.m,
        [
          [0, 0.02, 0],
          [0, -0.015, 0],
        ],
        0.085,
        10,
        { mat: 'plain', tint: '#241c18' },
        true,
      )
      for (const [u, v] of [
        [0, 0.55],
        [0.35, 0.36],
        [0.5, 0],
        [0.35, -0.36],
        [0, -0.55],
        [-0.35, -0.36],
        [-0.5, 0],
        [-0.35, 0.36],
      ])
        body.on(gable, hole, 4.75 + u, 8.35 + v)
      for (const u of [0.35, L - 0.35])
        tube(m, [fe.at(u, -0.4, 0.09), fe.at(u, TOP - 0.45, 0.09), fe.at(u, TOP - 0.2, 0.46)], 0.045, 8, ZINC)
    }

    // ---- no. 7: a front of pale stone, 0.74 m before a narrow piece that joins it to the school; one low roof over both
    const P: V2[] = [
        [191.6, 186.9],
        [182.7, 182.4],
        [189.41, 168.84],
        [198.54, 173.43],
      ],
      F1: V2 = [193.13, 184.16], // the north end of the front
      R0: V2 = [192.47, 183.83],
      R1: V2 = [190.96, 186.79],
      HIGH = 8.15,
      DARK: Paint = { mat: 'paint', tint: '#3a3c3e' },
      { f: pale, L: wide7 } = line(P[3], F1, 0),
      pane7 = windows(
        {
          w: 1.3,
          h: 1.52,
          sashes: [1],
          e: 0.06,
          deep: 0.24,
          side: STONE,
          sill: ZINC,
          ledge: [0.03, 0.03, 0.01],
          frame: '#3f4244',
          room: 'office',
          seed: 71,
        },
        fine,
      )
    skin(
      body,
      pale,
      rect(0, FOOT, wide7, HIGH),
      STONE,
      [...[1.67, 3.82, 5.97, 9.48].map(u => pane7(u, 5.28)), gap(0.35, -0.36, 3.32, 3.82)],
      fine,
      0,
      0.9,
    )
    bump(body, pale, 0, FOOT, wide7, HIGH)
    if (fine) {
      // the way in, almost two metres deep, glass at its end
      const SOOTY: Paint = { mat: 'plaster', tint: '#6b645a' },
        g = recess(body, pale, 0.35, -0.36, 3.32, 3.82, 1.8, SOOTY, { mat: 'paving', tint: '#77746e' }, SOOTY)
      body.on(
        g,
        grid(
          {
            w: 2.97,
            h: 4.18,
            cols: [
              [
                0.75,
                [
                  [2.3, 'glass'],
                  [0, 'glass'],
                ],
              ],
              [
                1,
                [
                  [2.3, 'leaf'],
                  [0, 'glass'],
                ],
              ],
              [
                0,
                [
                  [2.3, 'glass'],
                  [0, 'glass'],
                ],
              ],
            ],
            frame: DARK,
            e: 0.06,
            deep: 0,
            side: DARK,
            room: 'hall',
            seed: 72,
          },
          true,
        ),
        0,
        0,
        0.03,
      )
      g.panel(m, -0.3, -0.3, 3.3, 4.5, -0.3, { mat: 'plain', tint: '#1d1b19' })
    } else pale.panel(m, 0.35, -0.36, 3.32, 3.82, 0.02, { mat: 'plain', tint: '#1d1b19' })
    // its end, then the narrow piece with one window behind louvres
    wall(body, F1, R0, FOOT, HIGH, STONE, [], fine)
    const join = line(R0, R1, 0),
      slats = gridAt(
        {
          w: 1.05,
          h: 1.52,
          cols: [[0, [[0, 'solid']]]],
          frame: DARK,
          fill: { mat: 'paint', tint: '#a8aaa8' },
          e: 0.05,
          deep: 0.12,
          side: STONE,
          sill: ZINC,
          seed: 73,
        },
        fine,
      )
    skin(body, join.f, rect(0, FOOT, join.L, HIGH), STONE, [slats(1.55, 1.75)], fine, 0, 0.7)
    bump(body, join.f, 0, FOOT, join.L, HIGH)
    if (fine) {
      for (let v = 1.84; v < 3.2; v += 0.075) join.f.block(m, 1.61, v, 2.54, v + 0.05, -0.085, -0.06, { mat: 'paint', tint: '#b9bbb8' })
      tube(m, [join.f.at(join.L - 0.12, -0.4, 0.08), join.f.at(join.L - 0.12, HIGH - 0.1, 0.08)], 0.045, 8, ZINC)
    }
    tip(P[0], P[1], HIGH, 11.05, STONE)
    wall(body, P[1], P[2], FOOT, HIGH, STONE, [], fine)
    tip(P[2], P[3], HIGH, 11.05, STONE)
    gabled(
      body,
      [P[1], P[2]],
      [P[0], P[3]],
      { eave: HIGH, ridge: 11.1, out: 0.12, verge: 0.02, tile: SHEET, edge: DARK, gutter: DARK },
      fine,
    )
    solid([P[0], P[1], P[2], P[3]], HIGH)

    // ---- flat halls between the wings
    flat(
      body,
      [
        [167.64, 167.22],
        [180.4, 171],
        [177, 188.4],
        [169, 188.6],
        [164.3, 184],
      ],
      FOOT,
      8.6,
      SHORT,
      GRAVEL,
      ZINC,
      fine,
    )
    flat(
      body,
      [
        [161.45, 166.2],
        [167.6, 167.3],
        [164.3, 184],
        [167.5, 189.3],
        [158.9, 187.2],
      ],
      FOOT,
      4.5,
      SHORT,
      GRAVEL,
      ZINC,
      fine,
    )
    flat(
      body,
      [
        [180.4, 171],
        [187.9, 171.9],
        [182.8, 182.2],
        [177.4, 192.9],
        [169, 189.8],
        [169, 188.6],
        [177, 188.4],
      ],
      FOOT,
      5.6,
      SHORT,
      GRAVEL,
      ZINC,
      fine,
    )
    // long roof lights and air ducts on the hall, as the aerial picture shows them
    for (const [x, y, l] of [
      [167.9, 179.6, 12.5],
      [172.2, 180, 12],
      [175.4, 180.6, 11],
    ])
      box(m, [x, y, 8.6], 1.5, l, 0.75, 0.22, ZINC)

    // ---- gym and the low rooms beside it
    const GYM: V2[] = [
      [121.15, 160.59],
      [136.2, 160.75],
      [135.9, 188.75],
      [120.72, 188.56],
    ]
    flat(
      body,
      [
        [136.2, 160.75],
        [148.42, 161.04],
        [148.05, 185.8],
        [147.33, 194.43],
        [140.28, 194.33],
        [140.6, 188.9],
        [135.9, 188.75],
      ],
      FOOT,
      4,
      SHORT,
      GRAVEL,
      ZINC,
      fine,
    )
    const high = hung({ w: 3.4, h: 1.5, sashes: 3, frame: '#b8b9b4', fw: 0.07, deep: 0.14, room: 'hall', trim: CONCRETE }, fine)
    GYM.forEach((a, i) => {
      const b = GYM[(i + 1) % 4],
        l = far(a, b),
        n = i % 2 ? 6 : 3
      wall(
        body,
        a,
        b,
        FOOT - 1,
        7.2,
        SHORT,
        Array.from({ length: n }, (_, k) => high((l * (k + 0.5)) / n, 4.9)),
        fine,
      )
    })
    m.face(
      GYM.map((p): V3 => [...p, 7.2]),
      SHEET,
    )
    sweep(
      m,
      GYM,
      [
        [0, 0],
        [0.12, 0],
        [0.12, 0.34],
        [-0.2, 0.34],
        [-0.2, 0],
      ],
      7.05,
      ZINC,
      true,
    )
    solid(GYM, 7.2)
    if (fine) for (let i = 0; i < 9; i++) box(m, [128.4, 163.5 + i * 2.75, 7.2], 0.8, 0.8, 0.35, 0, WHITE)
    return bond(out.put(body, [-165, -205, 0]))
  },
})
