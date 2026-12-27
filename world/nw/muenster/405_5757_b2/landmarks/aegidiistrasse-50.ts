// Aegidiistraße 49 and 50: long brick front of the fifties with the open passage to the yard houses 50 a to d.
//
// Outline, eaves (9.5 m) and ridge (16.2 m): survey and surface model. Openings: photo a04, its camera solved from the corners of 48 to
// 51, good to about 0.3 m; heights also from a08. Dormers: aerial picture and a04. The survey bends the front at the party wall in
// u 11.2, right through a window; here the bend lies between two axes. ASSUMED: the leaf of the door, the yard side.
import { type Opening, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import { gaube } from './haus.ts'
import { ccw, evenly, facing, local, pane, portal, rail, set, slope } from './teile.ts'

const AT = [35, 94] as const,
  Z = 57,
  LOW = -0.9,
  EAVE = 9.5,
  RIDGE = 16.2,
  PH = 2.8
const BRICK: Paint = { mat: 'brick', tint: '#583e39' },
  SOLDIER: Paint = { mat: 'brick', tint: '#4a322d' },
  SAND: Paint = { mat: 'stone', tint: '#b7aa8a' },
  TILE: Paint = { mat: 'roof-tile', tint: '#664035' },
  RED: Paint = { mat: 'roof-tile', tint: '#8c4633' },
  PASS: Paint = { mat: 'plaster', tint: '#d3cba4' },
  IRON: Paint = { mat: 'metal', tint: '#5f6365' },
  LEAD: Paint = { mat: 'metal', tint: '#4b4e50' }
// front from left to right as seen from the street, and the yard side behind it; the last corners are those of no. 51
const K = local(
    [
      [29.7, 83.7],
      [34.79, 92.13],
      [41.72, 101.82],
    ],
    AT,
  ),
  BACK = local(
    [
      [18.9, 89.1],
      [25.2, 98.7],
      [31.66, 108.49],
    ],
    AT,
  )
const mid = (x: V2, y: V2, k: number): V2 => [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k],
  z = (v: V2, h: number): V3 => [v[0], v[1], h]

export default landmark({
  title: 'Aegidiistraße 49 and 50',
  sources: [
    'Geobasis NRW: LoD2 and DOM, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0',
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße_51,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      look = { frame: '#eeeee9', deep: 0.13 },
      one = pane(fine, 1.02, 1.5, look),
      french = pane(fine, 2.45, 2.2, { ...look, sashes: 3, room: 'home' }),
      wide = pane(fine, 2.4, 1.6, { ...look, sashes: 2 }),
      ground = pane(fine, 1.02, 1.5, { ...look, surround: 0.15, proud: 0.03, trim: SAND }),
      arch = pane(fine, 1.02, 0.75, { ...look, arch: 0.3, bars: [2, 1], surround: 0.15, proud: 0.03, trim: SAND })
    const [p, q] = [0, 1].map(i => {
        const [a, b, c, d] = [K[i], K[i + 1], BACK[i + 1], BACK[i]],
          L = Math.hypot(b[0] - a[0], b[1] - a[1])
        return { a, b, c, d, L, f: new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, (a[0] - b[0]) / L, 0]) }
      }),
      // u counts from the left end of the whole front
      R = p.L,
      U0 = 18.4 - R,
      U1 = 21.1 - R
    const axis = (u: number) => [one(u, 4.4), one(u, 7.2)],
      stack = (u: number) => [french(u, 4), french(u, 6.95)],
      left: Opening[] = [...stack(1.85), wide(1.85, 1.1), ...[5.3, 7.1, 8.85].flatMap(u => [...axis(u), ground(u, 1.15)])],
      right: Opening[] = [
        ...axis(10.8 - R),
        set(portal(1.05, 2.15, 0.3, SAND, { mat: 'wood', tint: '#4a3a2c' }), 1.05, 2.15, 10.8 - R, 0.05),
        arch(10.8 - R, 2.5),
        ...[13, 15.05, 16.9].flatMap(u => [...axis(u - R), ground(u - R, 1.15)]),
        ...stack(19.6 - R),
      ]
    wall(out, p.a, p.b, LOW, EAVE, BRICK, left, fine)
    // the passage is cut out of the lower right corner
    const F = q.f
    m.face(
      [F.at(0, LOW), F.at(U0, LOW), F.at(U0, PH), F.at(U1, PH), F.at(U1, LOW), F.at(q.L, LOW), F.at(q.L, EAVE), F.at(0, EAVE)],
      BRICK,
      fine ? right.map(o => o.ring(F, o.u, o.v)) : [],
    )
    for (const o of right) out.on(F, o.part, o.u, o.v)
    if (fine) {
      for (const [f, us] of [
        [p.f, [5.3, 7.1, 8.85]],
        [F, [10.8, 13, 15.05, 16.9].map(u => u - R)],
      ] as const)
        for (const u of us)
          for (const v of [4.4, 7.2]) {
            f.block(m, u - 0.6, v + 1.5, u + 0.6, v + 1.76, 0, 0.012, SOLDIER)
            f.block(m, u - 0.57, v - 0.07, u + 0.57, v, 0, 0.06, SOLDIER)
          }
      for (const [f, u] of [
        [p.f, 1.85],
        [F, 19.6 - R],
      ] as const)
        for (const v of [4, 6.95]) {
          f.block(m, u - 1.32, v + 2.2, u + 1.32, v + 2.46, 0, 0.012, SOLDIER)
          f.block(m, u - 1.28, v - 0.08, u + 1.28, v, 0, 0.07, SAND)
          rail(out, f, u - 1.26, u + 1.26, v + 0.08, v + 0.88, 0.14, IRON)
        }
      p.f.block(m, 0.6, 2.7, 3.1, 2.96, 0, 0.012, SOLDIER)
      p.f.block(m, 0.6, 1.03, 3.1, 1.1, 0, 0.06, SOLDIER)
      F.block(m, 10.8 - R - 0.7, -0.2, 10.8 - R - 0.53, 2.35, 0, 0.03, SAND)
      F.block(m, 10.8 - R + 0.53, -0.2, 10.8 - R + 0.7, 2.35, 0, 0.03, SAND)
      F.block(m, U0 - 0.05, PH, U1 + 0.05, PH + 0.26, 0, 0.012, SOLDIER)
      const c = F.at((U0 + U1) / 2, PH + 0.13, 0.05)
      out.signs.push({
        text: '50 a–d',
        at: [c[0], c[1], c[2]],
        bearing: (Math.atan2(F.n[0], F.n[1]) * 180) / Math.PI,
        w: 1.1,
        h: 0.24,
        kind: 'letters',
        fg: '#e8e6df',
      })
      for (const [f, u] of [
        [F, q.L - 0.1],
        [p.f, 4.2],
        [p.f, 0.1],
      ] as const)
        tube(m, [f.at(u, EAVE - 0.4, 0.3), f.at(u, EAVE - 0.8, 0.1), f.at(u, 0, 0.1)], 0.05, 6, LEAD)
    }
    // the passage runs straight through to the yard
    const line = (u: number, k: number): V2 => mid(mid(q.a, q.b, u / q.L), mid(q.d, q.c, u / q.L), k),
      t: V3 = [F.t[0], F.t[1], 0]
    facing(m, [z(line(U0, 0), LOW), z(line(U0, 1), LOW), z(line(U0, 1), PH), z(line(U0, 0), PH)], t, PASS)
    facing(m, [z(line(U1, 0), LOW), z(line(U1, 1), LOW), z(line(U1, 1), PH), z(line(U1, 0), PH)], [-t[0], -t[1], 0], PASS)
    facing(m, [z(line(U0, 0), PH), z(line(U0, 1), PH), z(line(U1, 1), PH), z(line(U1, 0), PH)], [0, 0, -1], PASS)
    // yard side
    const n: V3 = [-F.n[0], -F.n[1], 0],
      yard = evenly(R, 2.6, 1.5).flatMap(u => [1.4, 4.4, 7.2].map(v => one(u, v)))
    facing(m, [z(line(U1, 1), LOW), z(q.c, LOW), z(q.c, PH), z(line(U1, 1), PH)], n, BRICK)
    wall(
      out,
      line(U0, 1),
      q.d,
      LOW,
      PH,
      BRICK,
      evenly(U0 - 0.6, 2.7, 1.2).map(u => one(u, 1.2)),
      fine,
    )
    wall(
      out,
      q.c,
      q.d,
      PH,
      EAVE,
      BRICK,
      evenly(Math.hypot(q.c[0] - q.d[0], q.c[1] - q.d[1]), 2.6, 1.5).flatMap(u => [4.4, 7.2].map(v => one(u, v))),
      fine,
    )
    wall(out, p.c, p.d, LOW, EAVE, BRICK, yard, fine)
    facing(m, [z(p.a, LOW), z(p.d, LOW), z(p.d, EAVE), z(mid(p.a, p.d, 0.5), RIDGE), z(p.a, EAVE)], [-p.f.t[0], -p.f.t[1], 0], BRICK)
    facing(m, [z(q.b, LOW), z(q.c, LOW), z(q.c, EAVE), z(mid(q.b, q.c, 0.5), RIDGE), z(q.b, EAVE)], t, BRICK)
    // roof: seven small hipped dormers to the street, four sheds to the yard
    const over = (v: V2, h: Face, d: number): V2 => [v[0] + h.n[0] * d, v[1] + h.n[1] * d]
    for (const h of [p, q]) {
      const [r0, r1] = [mid(h.a, h.d, 0.5), mid(h.b, h.c, 0.5)]
      slope(m, [z(over(h.a, h.f, 0.35), EAVE - 0.38), z(over(h.b, h.f, 0.35), EAVE - 0.38), z(r1, RIDGE), z(r0, RIDGE)], TILE)
      slope(m, [z(over(h.d, h.f, -0.35), EAVE - 0.38), z(over(h.c, h.f, -0.35), EAVE - 0.38), z(r1, RIDGE), z(r0, RIDGE)], TILE)
      if (fine) {
        tube(m, [h.f.at(0, EAVE - 0.4, 0.42), h.f.at(h.L, EAVE - 0.4, 0.42)], 0.075, 6, LEAD)
        tube(m, [z(r0, RIDGE + 0.02), z(r1, RIDGE + 0.02)], 0.1, 6, TILE)
      }
    }
    const rise = (h: typeof p) => (RIDGE - EAVE) / (Math.abs((h.d[0] - h.a[0]) * h.f.n[0] + (h.d[1] - h.a[1]) * h.f.n[1]) / 2)
    for (const u of [2.7, 5.67, 8.64, 11.6, 14.6, 17.55, 20.5]) {
      const h = u < R ? p : q
      gaube(
        out,
        h.f,
        { u: u < R ? u : u - R, w: 1.3, d: 0.7, z0: 9.9, z1: 11.25, hip: true, cheek: RED, lid: TILE, win: [[0, 0.95]] },
        EAVE,
        rise(h),
        fine,
      )
    }
    for (const h of [p, q]) {
      const l = Math.hypot(h.c[0] - h.d[0], h.c[1] - h.d[1]),
        g = new Face([h.c[0], h.c[1], 0], [(h.d[1] - h.c[1]) / l, (h.c[0] - h.d[0]) / l, 0])
      for (const k of [0.27, 0.72])
        gaube(
          out,
          g,
          { u: l * k, w: 1.8, d: 0.8, z0: 9.9, z1: 11.6, rise: 0.25, cheek: RED, lid: TILE, win: [[0, 1.2]] },
          EAVE,
          rise(h),
          fine,
        )
    }
    for (const [h, k] of [
      [p, 0.12],
      [p, 0.8],
      [q, 0.35],
      [q, 0.9],
    ] as const) {
      const c = mid(mid(h.a, h.d, 0.5), mid(h.b, h.c, 0.5), k)
      prism(
        m,
        ccw(
          [
            [-0.45, -0.3],
            [0.45, -0.3],
            [0.45, 0.3],
            [-0.45, 0.3],
          ].map(([x, y]) => [c[0] + x * t[0] - y * t[1], c[1] + x * t[1] + y * t[0]] as V2),
        ),
        RIDGE - 1,
        RIDGE + 1,
        { mat: 'brick', tint: '#74402f' },
      )
    }
    prism(out.hit, ccw([p.a, p.b, p.c, p.d]), LOW, EAVE)
    prism(out.hit, ccw([q.a, line(U0, 0), line(U0, 1), q.d]), LOW, EAVE)
    prism(out.hit, ccw([line(U1, 0), q.b, q.c, line(U1, 1)]), LOW, EAVE)
    return out
  },
})
