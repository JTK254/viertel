// The new brick building at Am Stadtgraben, south of number 45: a gabled house, a long wing with shed dormers, a flat tower.
//
// The survey does not have it: its surface model was flown while only a first storey stood. Outline: aerial picture. Heights:
// KartaView, 5 January 2025, against the eaves of number 45 next door, known from the survey: eaves 68.9 m, ridge 74.1 m,
// wing 66.7 m, tower 75.6 m. Windows: counted in the same picture. The tower and the last metres of the wing stand in the
// block to the south; it is one building with one front, so it stays in one piece.
// ASSUMED: the back to the yard, of which no photo was found, and the number 47.
import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import { bay } from './muehlenstrasse-gable.ts'

const OX = 180,
  OY = 12,
  V = (x: number, y: number): V2 => [x - OX, y - OY]
const BRICK: Paint = { mat: 'brick-fine', tint: '#7b4338' },
  TILE: Paint = { mat: 'roof-tile', tint: '#b3543a' },
  VERGE: Paint = { mat: 'concrete', tint: '#b9a99f' },
  DARK: Paint = { mat: 'metal', tint: '#3c3a39' },
  FELT: Paint = { mat: 'roof-flat', tint: '#8f9a86' },
  LOW = 56.6
const len = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])

export default landmark({
  title: 'Am Stadtgraben, east side: new building, bay of Mühlenstraße 7',
  sources: ['Geobasis NRW: aerial picture and building models next door (dl-de/zero-2-0)', 'KartaView, sequence 10428697 (5 January 2025)'],
  at: [OX, OY],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    bay(out, [OX, OY], fine)
    const win = (w: number, h: number, sashes = 1) =>
        stoneWindow(
          {
            w,
            h,
            sashes,
            transom: 0,
            bars: [1, 1],
            frame: '#35312f',
            fw: 0.06,
            deep: 0.17,
            arch: 0,
            surround: 0,
            proud: 0,
            trim: BRICK,
            room: 'home',
          },
          fine,
        ),
      slit = win(0.72, 2.15),
      big = win(1.75, 2.15, 2),
      groundSlit = win(0.72, 2.6),
      dorm = win(1.55, 1.5, 2)
    const o = (u: number, v: number, part: Part, w: number, h: number): Opening => ({ u, v, part, ring: holeOf(w, h) })
    const solid = (a: V2, b: V2, z: number) =>
      new Face([a[0], a[1], 0], [(b[1] - a[1]) / len(a, b), -(b[0] - a[0]) / len(a, b), 0]).panel(out.hit, 0, LOW, len(a, b), z, 0)

    // ——— Gabled house
    const NW = V(174.35, 30.75),
      SW = V(174.85, 21),
      SE = V(186.1, 21.6),
      NE = V(186.2, 32.3),
      EAVE = 68.9,
      RIDGE = 74.1
    const gable = (a: V2, b: V2, list: Opening[]) => {
      const l = len(a, b),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]),
        t = l / 2
      const use = fine ? list : []
      m.face(
        [f.at(0, LOW), f.at(l, LOW), f.at(l, EAVE), f.at(t, RIDGE - 0.12), f.at(0, EAVE)],
        BRICK,
        use.map(h => h.ring(f, h.u, h.v)),
      )
      for (const h of use) out.on(f, h.part, h.u, h.v)
      const k = (RIDGE - EAVE) / t
      for (const [u0, z0, u1, z1] of [
        [-0.25, EAVE - 0.25 * k, t, RIDGE],
        [t, RIDGE, l + 0.25, EAVE - 0.25 * k],
      ]) {
        m.face([f.at(u0, z0 - 0.26, 0.05), f.at(u1, z1 - 0.26, 0.05), f.at(u1, z1 + 0.06, 0.05), f.at(u0, z0 + 0.06, 0.05)], VERGE)
        m.face([f.at(u0, z0 + 0.06, 0.05), f.at(u1, z1 + 0.06, 0.05), f.at(u1, z1 + 0.06, -0.3), f.at(u0, z0 + 0.06, -0.3)], VERGE)
        m.face([f.at(u1, z1 - 0.26, 0), f.at(u1, z1 - 0.26, 0.05), f.at(u0, z0 - 0.26, 0.05), f.at(u0, z0 - 0.26, 0)], VERGE)
      }
      return f
    }
    // seen from the street, left to right: slits, the wide windows right of the middle, slits
    const west: Opening[] = []
    for (const u of [2.1, 4.1, 5.1, 7.1, 8.4]) west.push(o(u, 57.85, groundSlit, 0.72, 2.6))
    for (const v of [61.35, 64.5, 67.6]) west.push(o(2.15, v, slit, 0.72, 2.15), o(5.15, v, big, 1.75, 2.15), o(8.05, v, slit, 0.72, 2.15))
    west.push(o(5.15, 70.75, win(1.1, 1.75, 2), 1.1, 1.75))
    gable(NW, SW, west)
    const east: Opening[] = []
    for (const v of [58, 61.35, 64.5, 67.6]) east.push(o(3, v, big, 1.75, 2.15), o(7.6, v, big, 1.75, 2.15))
    gable(SE, NE, east)
    wall(out, SW, SE, LOW, EAVE, BRICK, [], fine)
    wall(out, NE, NW, LOW, EAVE, BRICK, [], fine)
    const mid = (a: V2, b: V2): V2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      [rw, re] = [mid(NW, SW), mid(SE, NE)],
      slope = (a: V2, b: V2, rb: V2, ra: V2, eave: number, ridge: number) => {
        // the eave stands 0.3 m out
        const l = len(a, b),
          n: V2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l],
          d = Math.abs((ra[0] - a[0]) * n[0] + (ra[1] - a[1]) * n[1]),
          k = (ridge - eave) / d,
          e = (q: V2): V3 => [q[0] + n[0] * 0.3, q[1] + n[1] * 0.3, eave - 0.3 * k]
        m.face([e(a), e(b), [rb[0], rb[1], ridge], [ra[0], ra[1], ridge]], TILE)
        if (fine)
          tube(
            m,
            [e(a), e(b)].map(p => [p[0] + n[0] * 0.06, p[1] + n[1] * 0.06, p[2] - 0.04] as V3),
            0.07,
            6,
            DARK,
          )
        const f = new Face([a[0], a[1], 0], [n[0], n[1], 0])
        m.face(
          [
            f.at(0, eave - 0.3 * k - 0.05, 0),
            f.at(0, eave - 0.3 * k - 0.05, 0.3),
            f.at(l, eave - 0.3 * k - 0.05, 0.3),
            f.at(l, eave - 0.3 * k - 0.05, 0),
          ],
          VERGE,
        )
      }
    slope(SW, SE, re, rw, EAVE, RIDGE)
    slope(NE, NW, rw, re, EAVE, RIDGE)
    for (const [a, b] of [
      [NW, SW],
      [SW, SE],
      [SE, NE],
      [NE, NW],
    ])
      solid(a, b, EAVE + 2)

    // ——— Wing: three storeys, steep roof, six shed dormers on either side
    const wa = V(175.25, 21.02),
      wb = V(175.75, 0.4),
      wc = V(183.3, 0.7),
      wd = V(183, 21.48),
      TOP = 66.7,
      CREST = 71.3
    const row: Opening[] = []
    const W = len(wa, wb)
    for (let i = 0; i < 6; i++) {
      const u = 2.3 + i * 3.25
      for (const v of [60.95, 63.9]) row.push(o(u, v, big, 1.75, 2.15))
      if (i !== 1) row.push(o(u - 0.55, 57.75, groundSlit, 0.72, 2.6), o(u + 0.55, 57.75, groundSlit, 0.72, 2.6))
    }
    const f = wall(out, wa, wb, LOW, TOP, BRICK, row, fine)
    // the entrance: a recess in the second axis
    if (fine) {
      f.panel(m, 4.35, 57.4, 6.75, 60.2, 0.01, { mat: 'plain', tint: '#2a2523' })
      const look = {
        w: 2.2,
        h: 2.6,
        sill: 0,
        sashes: 2,
        transom: 0,
        bars: [1, 1] as [number, number],
        frame: '#35312f',
        fw: 0.07,
        deep: 0.1,
        arch: 0,
        room: 'hall' as const,
      }
      out.panes.add(f, 4.45, 57.45, 6.65, 60.1, 0.03, look, 0.4)
    }
    const back: Opening[] = []
    for (let i = 0; i < 6; i++) for (const v of [58, 60.95, 63.9]) back.push(o(2 + i * 3.25, v, big, 1.75, 2.15))
    wall(out, wc, wd, LOW, TOP, BRICK, back, fine)
    const r0 = V(179.15, 21.25),
      r1 = V(179.5, 0.55)
    slope(wa, wb, r1, r0, TOP, CREST)
    slope(wc, wd, r0, r1, TOP, CREST)
    solid(wa, wb, TOP + 1)
    solid(wc, wd, TOP + 1)
    for (const [a, b, half] of [
      [wa, wb, 3.9],
      [wc, wd, 3.85],
    ] as const) {
      const l = len(a, b),
        g = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]),
        k = (CREST - TOP) / half,
        z0 = TOP + 0.45 * k,
        z1 = z0 + 2.05,
        reach = Math.min(half - 0.35, (z1 + 0.25 - TOP) / k)
      for (let i = 0; i < 6; i++) {
        const u = 2.3 + i * 3.25,
          [p, q] = [u - 1, u + 1]
        m.face(
          [g.at(p, z0, -0.45), g.at(q, z0, -0.45), g.at(q, z1, -0.45), g.at(p, z1, -0.45)],
          DARK,
          fine ? [holeOf(1.55, 1.5)(new Face(g.at(0, 0, -0.45), g.n, g.t), u, z0 + 0.3)] : [],
        )
        if (fine) out.on(new Face(g.at(0, 0, -0.45), g.n, g.t), dorm, u, z0 + 0.3)
        m.face([g.at(p, z0, -0.45), g.at(p, z1, -0.45), g.at(p, z1 + 0.2, -reach)], DARK)
        m.face([g.at(q, z0, -0.45), g.at(q, z1 + 0.2, -reach), g.at(q, z1, -0.45)], DARK)
        m.face(
          [g.at(p - 0.1, z1, -0.35), g.at(q + 0.1, z1, -0.35), g.at(q + 0.1, z1 + 0.22, -reach), g.at(p - 0.1, z1 + 0.22, -reach)],
          DARK,
        )
        m.face([g.at(p - 0.1, z1 - 0.12, -0.35), g.at(q + 0.1, z1 - 0.12, -0.35), g.at(q + 0.1, z1, -0.35), g.at(p - 0.1, z1, -0.35)], DARK)
      }
    }

    // ——— Tower with a flat roof
    const ring: V2[] = [V(175.4, 0.4), V(174.3, -11.5), V(184.4, -14.6), V(184.8, -4), V(181.4, -3), V(181.4, 0.65)],
      H = 75.6
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length],
        l = len(a, b),
        list: Opening[] = []
      const axes = i === 0 ? [2.6, 5.9, 9.2] : i === 1 ? [2.4, 5.3, 8.2] : i === 2 ? [3, 7.4] : []
      for (const u of axes) {
        list.push(o(u, 57.75, u === axes[0] ? groundSlit : win(1.75, 2.6, 2), u === axes[0] ? 0.72 : 1.75, 2.6))
        for (let k = 0; k < 5; k++) list.push(o(u, 61 + k * 2.88, u === axes[0] ? slit : big, u === axes[0] ? 0.72 : 1.75, 2.15))
      }
      const g = wall(out, a, b, LOW - 0.6, H, BRICK, list, fine)
      g.panel(m, 0, H - 0.5, l, H, -0.35)
      m.face([g.at(0, H, 0.04), g.at(l, H, 0.04), g.at(l, H, -0.35), g.at(0, H, -0.35)], VERGE)
      m.face([g.at(0, H - 0.1, 0.04), g.at(l, H - 0.1, 0.04), g.at(l, H, 0.04), g.at(0, H, 0.04)], VERGE)
      solid(a, b, H)
    })
    m.face(
      ring.map(q => [q[0], q[1], H - 0.42] as V3),
      FELT,
    )
    return out
  },
})
