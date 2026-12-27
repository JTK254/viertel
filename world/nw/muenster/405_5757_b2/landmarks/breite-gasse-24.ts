// Breite Gasse 24 to 27: the brick row beside the New Apostolic church, with its two white stair bays, the roof terrace between
// them, and the narrow cream house with the garage door that closes the gap to the church.
//
// Everything along the front is s metres from the church, read from photo b02: its perspective was solved with the church's own
// end and windows, whose places are known. It then puts the downpipe between 26 and 27 at 17.2 m; the survey has the boundary at
// 17.4 m. Places good to about 0.3 m, heights to about 0.3 m. Eaves 7.6 m and ridge 12.3 m: survey and surface model.
// ASSUMED: the backs.
import { wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import { ccw, dormer, evenly, facing, pane, portal, rail, set, slope } from './teile.ts'

const AT = [214.64, 107.01] as const,
  Z = 60.05,
  LOW = -0.9,
  END = 30.87,
  DEEP = 12,
  EAVE = 7.6,
  RIDGE = 12.3,
  K = (RIDGE - EAVE) / (DEEP / 2),
  FLOOR = 6.7,
  T0 = 13.3,
  T1 = 24.4
const BRICK: Paint = { mat: 'brick', tint: '#6b4038' },
  SOLDIER: Paint = { mat: 'brick', tint: '#5a352e' },
  CREAM: Paint = { mat: 'plaster', tint: '#ddd8ca' },
  WHITE: Paint = { mat: 'plaster', tint: '#dedcd6' },
  PAINT: Paint = { mat: 'paint', tint: '#e2e1dc' },
  SAND: Paint = { mat: 'stone', tint: '#b59d78' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#494d53' },
  RED: Paint = { mat: 'roof-tile', tint: '#8f4a35' },
  LEAD: Paint = { mat: 'metal', tint: '#4b4e50' }
const P = (s: number, d: number): V2 => [0.8449 * s - 0.5348 * d, -0.5348 * s - 0.8449 * d]
const at = (s: number, d: number, z: number): V3 => [...P(s, d), z]
const OUT: V3 = [0.5348, 0.8449, 0]
const box = (s0: number, s1: number, d0: number, d1: number): V2[] => ccw([P(s0, d0), P(s0, d1), P(s1, d1), P(s1, d0)])

export default landmark({
  title: 'Breite Gasse 24 to 27',
  sources: [
    'Geobasis NRW: LoD2 and DOM, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Münster_(15770479173).jpg, photobeppus, CC BY-SA 2.0',
    'https://commons.wikimedia.org/wiki/File:Neuapo2.jpg',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      f = new Face([...P(END, 0), 0], OUT),
      U = (s: number) => END - s,
      white = { frame: '#eeeeea', deep: 0.14 }
    /** Front from s0 to s1; the openings are given in s. */
    const strip = (s0: number, s1: number, top: number, p: Paint, list: Opening[]) =>
      wall(
        out,
        P(s1, 0),
        P(s0, 0),
        LOW,
        top,
        p,
        list.map(o => ({ ...o, u: s1 - o.u })),
        fine,
      )
    const up = (s: number, w: number) => pane(fine, w, 1.55, { ...white, sashes: 2 })(s, 4.45),
      low = (s: number, w: number) => pane(fine, w, 1.7, white)(s, 1.1)

    // ---- cream house: garage door under a band of three windows in sandstone
    const band = pane(fine, 2.75, 1.55, { ...white, sashes: 3, deep: 0.1 }),
      gate = portal(2.7, 3, 0.3, SAND, { mat: 'paint', tint: '#d8d5cb' })
    strip(0, 4, EAVE, CREAM, [set(gate, 2.7, 3, 2, 0.02), band(2, 4.35)])
    const y27 = [up(5.7, 1.5), up(8.9, 1.6), up(15.3, 1.65), low(5.7, 1.05), low(8.7, 1.1), low(15.3, 1.1)],
      y24 = [up(19.5, 1.75), up(22.4, 1.75), up(28.7, 1.8), low(19.4, 1.1), low(22.4, 1.2), low(28.7, 1.25)]
    strip(4, 17.43, FLOOR, BRICK, y27)
    strip(17.43, END, FLOOR, BRICK, y24)
    for (const [s0, s1] of [
      [4, T0],
      [T1, END],
    ])
      facing(m, [at(s0, 0, FLOOR), at(s1, 0, FLOOR), at(s1, 0, EAVE), at(s0, 0, EAVE)], OUT, BRICK)
    if (fine) {
      for (const o of [...y27, ...y24]) {
        const w = Math.max(...o.ring(f, U(o.u), o.v).map(q => f.uv(q)[0])) - U(o.u),
          h = o.v > 3 ? 1.55 : 1.7
        f.block(m, U(o.u) - w - 0.04, o.v - 0.07, U(o.u) + w + 0.04, o.v, 0, 0.06, LEAD)
        f.block(m, U(o.u) - w - 0.1, o.v + h, U(o.u) + w + 0.1, o.v + h + 0.25, 0, 0.012, SOLDIER)
      }
      for (const [s0, s1, z0, z1] of [
        [0.45, 3.55, 4.2, 4.35],
        [0.45, 3.55, 5.9, 6.05],
        [0.45, 0.62, 4.35, 5.9],
        [3.38, 3.55, 4.35, 5.9],
        [1.48, 1.6, 4.35, 5.9],
        [2.4, 2.52, 4.35, 5.9],
        [0.5, 0.65, LOW, 3.17],
        [3.35, 3.5, LOW, 3.17],
        [0.65, 3.35, 3.02, 3.17],
      ])
        f.block(m, U(s1), z0, U(s0), z1, 0, 0.04, SAND)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++)
          f.block(m, U(3.2) + i * 0.63, 0.2 + j * 0.68, U(3.2) + 0.5 + i * 0.63, 0.75 + j * 0.68, -0.3, -0.27, PAINT)
    }

    // ---- stair bays with a door under each
    for (const [s0, s1] of [
      [10.9, 13.4],
      [24.3, 26.8],
    ]) {
      const a = U(s1),
        b = U(s0),
        c = (a + b) / 2
      f.block(m, a, 2.3, b, 9.5, -3.6, 0.3, WHITE)
      f.block(m, a - 0.12, 9.5, b + 0.12, 9.66, -3.7, 0.46, SLATE)
      out.panes.add(
        f,
        c - 0.8,
        6.9,
        c + 0.8,
        9.1,
        0.32,
        { w: 1.6, h: 2.2, sill: 0, sashes: 2, transom: 0.5, bars: [1, 1], frame: '#eeeeea', fw: 0.08, deep: 0, arch: 0, room: 'dark' },
        0.2,
      )
      out.panes.add(
        f,
        c - 0.8,
        2.65,
        c + 0.8,
        4.95,
        0.32,
        { w: 1.6, h: 2.3, sill: 0, sashes: 2, transom: 0.36, bars: [1, 1], frame: '#eeeeea', fw: 0.08, deep: 0, arch: 0, room: 'dark' },
        0.6,
      )
      if (!fine) continue
      for (const u of [a, b - 0.24]) f.block(m, u, 2.3, u + 0.24, 9.5, 0.3, 0.42, WHITE)
      f.block(m, a, 9.24, b, 9.5, 0.3, 0.42, WHITE)
      f.block(m, a, 2.3, b, 2.55, 0.3, 0.42, WHITE)
      rail(out, f, c - 0.95, c + 0.95, 2.72, 3.6, 0.46, PAINT)
      f.block(m, a + 0.15, LOW, b - 0.15, 2.28, 0, 0.05, { mat: 'stone', tint: '#a5a29a' })
      f.block(m, a + 0.32, 0.05, a + 1.28, 2.12, 0.05, 0.09, PAINT)
      out.panes.add(
        f,
        a + 1.34,
        0.35,
        b - 0.32,
        2.12,
        0.07,
        { w: 0.84, h: 1.77, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#e2e1dc', fw: 0.09, deep: 0, arch: 0, room: 'dark' },
        0.5,
      )
      f.block(m, a + 0.1, -0.4, b - 0.1, 0.05, 0, 0.35, { mat: 'stone', tint: '#8d8a83' })
    }

    // ---- roofs, and the terrace cut into the slope between the bays
    const main = (s0: number, s1: number, d: number, p: Paint) =>
      slope(m, [at(s0, d, EAVE + K * d), at(s1, d, EAVE + K * d), at(s1, DEEP / 2, RIDGE), at(s0, DEEP / 2, RIDGE)], p)
    main(-0.02, 4, -0.35, SLATE)
    main(4, T0, -0.35, RED)
    main(T0, T1, 2.1, RED)
    main(T1, END, -0.35, RED)
    for (const [s0, s1, p] of [
      [-0.02, 4, SLATE],
      [4, END, RED],
    ] as const)
      slope(
        m,
        [at(s0, DEEP + 0.35, EAVE - K * 0.35), at(s1, DEEP + 0.35, EAVE - K * 0.35), at(s1, DEEP / 2, RIDGE), at(s0, DEEP / 2, RIDGE)],
        p,
      )
    facing(m, [at(T0, 0, FLOOR), at(T1, 0, FLOOR), at(T1, 2.7, FLOOR), at(T0, 2.7, FLOOR)], [0, 0, 1], { mat: 'paving', tint: '#8c8780' })
    facing(m, [at(T0, 2.7, FLOOR), at(T1, 2.7, FLOOR), at(T1, 2.7, EAVE + K * 2.7), at(T0, 2.7, EAVE + K * 2.7)], OUT, WHITE)
    for (const [s, x] of [
      [T0, 1],
      [T1, -1],
    ])
      facing(m, [at(s, 0, FLOOR), at(s, 2.7, FLOOR), at(s, 2.7, EAVE + K * 2.7), at(s, 0, EAVE)], [0.8449 * x, -0.5348 * x, 0], BRICK)
    f.block(m, U(T1), FLOOR - 0.24, U(T0), FLOOR + 0.02, 0, 0.2, SLATE)
    if (fine) {
      for (const s of [15.2, 22.6])
        out.panes.add(
          f,
          U(s) - 0.8,
          FLOOR + 0.08,
          U(s) + 0.8,
          FLOOR + 2.2,
          -2.67,
          { w: 1.6, h: 2.12, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#33507a', fw: 0.09, deep: 0, arch: 0, room: 'home' },
          s % 1,
        )
      f.block(m, U(18.3), FLOOR, U(18), 9.2, -2.7, 0, BRICK)
      rail(out, f, U(T1), U(17.5), FLOOR + 0.12, FLOOR + 1, 0.12, PAINT, 0.14)
      for (const s of [18.7, 20.6, 22.5]) f.block(m, U(s) - 0.7, FLOOR + 0.3, U(s) + 0.7, FLOOR + 0.88, 0.1, 0.13, PAINT)
      for (let i = 0; i < 4; i++) f.block(m, U(17.4), FLOOR + 0.12 + i * 0.24, U(T0), FLOOR + 0.31 + i * 0.24, 0.08, 0.12, PAINT)
      for (const [s, r] of [
        [END - 0.12, EAVE],
        [17.43, FLOOR],
        [4, EAVE],
        [0.1, EAVE],
      ])
        tube(m, [f.at(U(s), r - 0.25, 0.1), f.at(U(s), 0, 0.1)], 0.05, 6, LEAD)
      // the stair bays interrupt the gutter
      for (const [s0, s1] of [
        [-0.02, 10.86],
        [26.84, END],
      ])
        tube(m, [f.at(U(s1), EAVE - 0.3, 0.38), f.at(U(s0), EAVE - 0.3, 0.38)], 0.07, 6, LEAD)
    }
    dormer(out, f, U(3.1), U(1.1), 8.1, 9.75, 0.75, 3, SLATE, SLATE, [[U(2.8), U(1.4)]])
    dormer(out, f, U(8.1), U(5.9), 8.1, 9.75, 0.75, 3, SLATE, SLATE, [[U(7.8), U(6.2)]])
    dormer(out, f, U(30.5), U(27.3), 8.1, 9.9, 0.6, 3.1, SLATE, SLATE, [
      [U(30.2), U(29)],
      [U(28.8), U(27.6)],
    ])
    for (const s of [14, 17.4, 21]) prism(m, box(s - 0.5, s + 0.5, 5.3, 6.1), RIDGE - 1, RIDGE + 1.1, BRICK)

    // ---- ends and back
    for (const [s, x, p] of [
      [-0.01, -1, CREAM],
      [END, 1, BRICK],
    ] as const)
      facing(
        m,
        [at(s, 0, LOW), at(s, DEEP, LOW), at(s, DEEP, EAVE), at(s, DEEP / 2, RIDGE), at(s, 0, EAVE)],
        [0.8449 * x, -0.5348 * x, 0],
        p,
      )
    const back = pane(fine, 1.4, 1.45, white)
    wall(out, P(0, DEEP), P(4, DEEP), LOW, EAVE, CREAM, [back(2, 4.45)], fine)
    wall(
      out,
      P(4, DEEP),
      P(END, DEEP),
      LOW,
      EAVE,
      BRICK,
      evenly(END - 4, 2.9, 1.7).flatMap(u => [back(u, 1.3), back(u, 4.45)]),
      fine,
    )
    prism(out.hit, box(0, END, 0, DEEP), LOW, EAVE)
    return out
  },
})
