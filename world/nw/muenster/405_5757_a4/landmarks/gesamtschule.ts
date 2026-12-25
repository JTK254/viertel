// Gesamtschule Münster Mitte, the brick wings of the 1950s round the court on Jüdefelderstraße.
//
// The survey draws one roof over all of it, up to 17.5 m high. In reality these are a long wing of three storeys, a curved link
// of two with the entrance, a short wing whose gable faces the court, flat halls behind them and a gym.
// MEASURED: outlines from the survey and the aerial picture, eaves and ridges from the official heights above ground (nDOM, 0.5 m),
//   bays, piers, storeys and sills of the court front from a photo whose camera was solved from seven corners (9 px of 1280).
// ASSUMED: the west front of the long wing, the backs, the gym's windows and the inside of the flat roofs' edges: no photo shows them.
import { front, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { far, flat, gabled, hung, lerp, sheet } from './gabled.ts'

const LONG: Paint = { mat: 'brick-fine', tint: '#ae7453' }, // lighter than the short wing in every photo
  SHORT: Paint = { mat: 'brick-fine', tint: '#7d5140' },
  CLAY: Paint = { mat: 'plaster', tint: '#bd7845' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#cdc3ab' },
  WHITE: Paint = { mat: 'plaster', tint: '#d9d8d2' },
  TILE: Paint = { mat: 'roof-tile', tint: '#4b423a' },
  EDGE: Paint = { mat: 'paint', tint: '#77706a' },
  ZINC: Paint = { mat: 'metal', tint: '#85878a' },
  IRON: Paint = { mat: 'metal', tint: '#3a3c40' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#8b8c7c' },
  SHEET: Paint = { mat: 'roof-flat', tint: '#7d8586' },
  WOOD: Paint = { mat: 'paint', tint: '#5a4436' },
  BLUE: Paint = { mat: 'plain', tint: '#17254a' },
  FRAME = '#e9e8e1'
const Z = 57.6, // metres above sea level: the court in front of the gable
  FOOT = -1.6

export default landmark({
  title: 'Gesamtschule Münster Mitte',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Jüdefelderstraße_10_Schule_A_IMG_1079.jpg',
    'https://commons.wikimedia.org/wiki/File:Jüdefelderstraße_10_Schule_B_IMG_1080.jpg',
    'https://commons.wikimedia.org/wiki/File:Jüdefelderstraße_10_Schule_C_IMG_1082.jpg',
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
      for (const v of [3.55, 6.52]) f.block(m, 0, v, L, v + (v < 4 ? 0.5 : 0.16), -0.02, 0.14, CONCRETE)
      for (const u of [0, L / 2, L]) {
        f.block(m, Math.max(0, u - 0.09), 3.9, Math.min(L, u + 0.09), LOW - 0.1, -0.02, 0.12, CONCRETE)
        f.block(m, Math.max(0, u - 0.12), 1.15, Math.min(L, u + 0.12), 3.56, -0.02, 0.1, WOOD)
      }
    }
    for (let i = 0; i < 4; i++) wall(body, S[i], S[i + 1], FOOT, LOW, SHORT, [], fine)
    gabled(body, N, S, { eave: LOW, ridge: 9.4, out: 0.5, verge: 0, tile: TILE, edge: EDGE, gutter: ZINC }, fine)
    solid([...S, ...[...N].reverse()], LOW)

    // Steps along the entrance, the landing in front of all bays, and the ramp beside the gable. The survey's ground has a hump of
    // 1.2 m here, which is these steps smoothed over; everything lies a little above it, or the paving would come through.
    const LANDING = 1.28
    const outward = (d: number, from = 0, to = 4) =>
      N.slice(from, to).map((p, i): V2 => {
        const a = N[Math.max(0, i + from - 1)],
          b = N[Math.min(4, i + from + 1)],
          l = far(a, b)
        return [p[0] - ((b[1] - a[1]) / l) * d, p[1] + ((b[0] - a[0]) / l) * d]
      })
    /** Where the steps end against the side of the ramp, `d` metres in front of the wall. */
    const beside = (d: number): V2 => [N[3][0] + 1.15 * 0.944 - 0.33 * d, N[3][1] + 1.15 * 0.33 + 0.944 * d]
    for (let i = 0; i < 5; i++) {
      const d = 2.5 + (4 - i) * 0.34,
        ring = [...outward(-0.05), beside(-0.05), beside(d), ...outward(d).reverse()],
        z = LANDING - (4 - i) * 0.155
      prism(m, ring, FOOT, z, CONCRETE)
      prism(body.hit, ring, FOOT, z)
    }
    const foot: V2 = [178.6, 204.1],
      end: V2 = [170.2, 200.9],
      head = lerp(foot, end, 0.9),
      side: V2 = [-0.36, 0.93] // away from the gable
    const at = (p: V2, d: number): V2 => [p[0] + side[0] * d, p[1] + side[1] * d]
    const landing: V2[] = [beside(-0.05), N[4], [173.25, 200.95], at(head, 0.15), at(head, 1.65), at(end, 1.65), beside(3.7)]
    prism(m, landing, FOOT, LANDING - 0.004, CONCRETE)
    prism(body.hit, landing, FOOT, LANDING - 0.004)
    const ramp: V3[] = [
      [...at(foot, 0.15), -0.05],
      [...at(foot, 1.65), -0.05],
      [...at(head, 1.65), LANDING],
      [...at(head, 0.15), LANDING],
    ]
    sheet(body, ramp, 0.9, CONCRETE)
    body.hit.face([...ramp].reverse())
    if (fine) {
      const p = (t: number, z: number): V3 => [...at(lerp(foot, head, t), 1.6), -0.05 + (LANDING + 0.05) * t + z]
      for (const z of [0.12, 1]) tube(m, [p(0, z), p(1, z)], 0.025, 6, IRON)
      for (let t = 0; t <= 1.0001; t += 1 / 90) tube(m, [p(t, 0.1), p(t, 1)], 0.014, 4, IRON)
      // two handrails down the steps
      for (const [i, t] of [
        [1, 0.35],
        [2, 0.7],
      ]) {
        const q = (d: number, z: number): V3 => [...lerp(outward(d)[i], i === 2 ? outward(d)[3] : outward(d)[2], t), z]
        tube(m, [q(2.3, LANDING), q(2.3, LANDING + 0.9), q(3.95, LANDING + 0.2), q(3.95, 0.4)], 0.022, 8, ZINC)
      }
    }
    {
      const a = at(foot, 1.6),
        b = at(head, 1.6),
        c = lerp(a, b, 0.5)
      box(body.hit, [c[0], c[1], 0], far(a, b), 0.08, 1.8, Math.atan2(b[1] - a[1], b[0] - a[0]))
    }
    // the low wall along the foot of the long wing, with a rail and two benches
    {
      const p = (y: number, d: number): V2 => [E1[0] - (y - E1[1]) * 0.1282 + d, y + d * 0.128],
        ring: V2[] = [p(199.7, -0.05), p(199.7, 1.25), p(208.9, 1.25), p(208.9, -0.05)]
      prism(m, ring, FOOT, 0.78, CONCRETE)
      prism(body.hit, ring, FOOT, 0.78)
      if (fine) {
        const r = (y: number, z: number): V3 => [...p(y, 1.12), z]
        for (const z of [1.2, 1.62]) tube(m, [r(199.9, z), r(208.8, z)], 0.02, 6, ZINC)
        for (let y = 199.9; y < 209; y += 1.78) tube(m, [r(y, 0.78), r(y, 1.62)], 0.02, 6, ZINC)
      }
      const turn = Math.atan2(1, -0.1282)
      for (const y of [202.2, 206.4]) box(m, [...p(y, 1.5), 0.6], 1.9, 0.5, 0.07, turn, { mat: 'wood', tint: '#5d5046' }, true)
    }

    // ---- on the court: low walls to sit on round a bed of bark, thin dark lamps, and the stakes of a young plane tree
    const LIGHT: Paint = { mat: 'concrete', tint: '#cfc5ab' },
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
      [182, 211.3],
      [181.5, 213.5],
      [180, 213.45],
      [179.4, 215.9],
    ])
    seat([
      [180.1, 219.2],
      [179.6, 220.9],
    ])
    for (const [x, y] of [
      [181, 218.9],
      [175.4, 205.9],
      [169.2, 214.2],
      [171, 236],
    ] as V2[]) {
      tube(
        m,
        [
          [x, y, -0.3],
          [x, y, 3.6],
        ],
        0.055,
        fine ? 10 : 5,
        IRON,
      )
      tube(
        m,
        [
          [x, y, 3.6],
          [x, y, 4.25],
        ],
        0.075,
        fine ? 10 : 5,
        { mat: 'paint', tint: '#c9c8bd' },
      )
      tube(
        m,
        [
          [x, y, 4.25],
          [x, y, 4.75],
        ],
        0.085,
        fine ? 10 : 5,
        IRON,
        true,
      )
      body.hit && box(body.hit, [x, y, 0], 0.14, 0.14, 3, 0)
    }
    if (fine) {
      const [x, y] = [180, 215.2]
      for (const [a, b] of [
        [-0.35, -0.3],
        [0.35, -0.3],
        [0, 0.4],
      ]) {
        tube(
          m,
          [
            [x + a, y + b, 0],
            [x + a, y + b, 2.15],
          ],
          0.045,
          8,
          STAKE,
          true,
        )
        tube(
          m,
          [
            [x + a, y + b, 2],
            [x + (a === 0 ? -0.35 : a > 0 ? 0 : 0.35), y + (a === 0 ? -0.3 : a > 0 ? 0.4 : -0.3), 2],
          ],
          0.03,
          6,
          STAKE,
        )
      }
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
    const gable = tip(NE, NW, TOP, 10, SHORT, [...[2, 3.24, 4.46].flatMap(u => [tall(u, 4.7), low(u, 2.35)])])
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

    // ---- the plastered wing down Jüdefelderstraße
    const P: V2[] = [
      [191.6, 186.9],
      [182.7, 182.4],
      [189.41, 168.84],
      [198.54, 173.43],
    ]
    const street: Opening[] = [],
      len = far(P[3], P[0]),
      plain = hung(
        { w: 1.5, h: 1.5, sashes: 2, transom: 0, bars: [1, 1], frame: '#55595c', fw: 0.07, deep: 0.14, room: 'office', trim: ZINC },
        fine,
      )
    for (let i = 0; i < 5; i++) for (const v of [0.6, 3.5, 6.3]) street.push(plain(1.7 + i * 2.75, v))
    wall(body, P[3], P[0], FOOT, 8.7, WHITE, street, fine)
    tip(P[0], P[1], 8.7, 11.1, WHITE)
    wall(body, P[1], P[2], FOOT, 8.7, WHITE, street.map(o => ({ ...o })).slice(0, 12), fine)
    tip(P[2], P[3], 8.7, 11.1, WHITE)
    gabled(
      body,
      [P[1], P[2]],
      [P[0], P[3]],
      { eave: 8.7, ridge: 11.15, out: 0.3, verge: 0.02, tile: SHEET, edge: EDGE, gutter: ZINC },
      fine,
    )
    solid([P[0], P[1], P[2], P[3]], 8.7)
    if (len < 10) throw new Error('the plastered wing has lost its length')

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
    return out.put(body, [-165, -205, 0])
  },
})
