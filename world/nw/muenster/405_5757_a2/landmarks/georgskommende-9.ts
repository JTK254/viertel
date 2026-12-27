// Georgskommende 9: the street front with its curved brick gable, oriel and hoisting hatch, set 0.34 m before the surveyed house.
//
// Every opening and the outline of the gable were read off one frontal photo at 70 pixels a metre, with the width of the front
// (6.95 m) from the survey as scale. The house behind it is the surveyed one.
//
// Beside it numbers 10 and 11, the corner house: the survey turns their roof into a gable to the street. The surface model and the
// aerial picture show eaves at 66.9 m along the street, a ridge at 71.7 m behind them and a hip at the corner, with shed dormers.
// ASSUMED: their window axes, counted only roughly in the oblique light of the aerial picture.
import { building, outOf } from '../../../../../kit/building.ts'
import { holeOf, stoneWindow, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { adelshof } from './adelshof.ts'

const A: V2 = [106.1, 222.41],
  B: V2 = [112.67, 224.68],
  GROUND = 55.65
const BRICK: Paint = { mat: 'brick', tint: '#6f4337' },
  STONE: Paint = { mat: 'stone', tint: '#b9ab8d' },
  COPPER: Paint = { mat: 'copper', tint: '#7f9a85' },
  WHITE = '#f0eee8',
  OAK: Paint = { mat: 'wood', tint: '#4d3122' },
  IRON: Paint = { mat: 'metal', tint: '#2b2b2b' }
/** Outline of the gable in the photo's pixels, left to right. */
const PX: V2[] = [
    [135, 505],
    [140, 455],
    [160, 420],
    [200, 385],
    [235, 345],
    [262, 300],
    [266, 240],
    [285, 200],
    [315, 175],
    [335, 140],
    [332, 80],
    [424, 80],
    [424, 125],
    [455, 180],
    [485, 215],
    [490, 240],
    [505, 320],
    [545, 370],
    [590, 410],
    [615, 450],
    [622, 500],
  ],
  EDGE: V2[] = PX.map(([x, y]) => [Math.min(6.95, Math.max(0, (x - 135) / 70)), (1275 - y) / 70])

/** The corner house. Counter-clockwise from the wall it shares with number 9. */
const FOOT: V2[] = [B, [129.11, 230.38], [133.55, 238.74], [124.5, 240.8], [109, 235.4]],
  EAVE = 66.9,
  FLOOR = 55.55,
  cm = (v: number) => Math.round(v * 100)
/** z = a·x + b·y + c: roof slope that rises from the eave between a and b, `k` metres a metre. */
type Slope = readonly [number, number, number]
const rise = (a: V2, b: V2, k: number): Slope => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
  return [n[0] * k, n[1] * k, EAVE - k * (n[0] * a[0] + n[1] * a[1])]
}
const PLANES: Slope[] = [
    rise(FOOT[0], FOOT[1], 0.85),
    rise(FOOT[1], FOOT[2], 1.05),
    rise(FOOT[2], FOOT[3], 0.85),
    rise(FOOT[3], FOOT[4], 0.85),
  ],
  zOf = (s: Slope, [x, y]: V2) => s[0] * x + s[1] * y + s[2],
  low = (p: V2) => Math.min(...PLANES.map(s => zOf(s, p)))
/** The part of `ring` where plane a is not above plane b. */
const under = (ring: V2[], a: Slope, b: Slope): V2[] =>
  ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length],
      d = zOf(b, p) - zOf(a, p),
      e = zOf(b, q) - zOf(a, q),
      cut: V2[] =
        (d > 1e-9 && e < -1e-9) || (d < -1e-9 && e > 1e-9)
          ? [[p[0] + ((q[0] - p[0]) * d) / (d - e), p[1] + ((q[1] - p[1]) * d) / (d - e)]]
          : []
    return d > -1e-6 ? [p, ...cut] : cut
  })
const CORNER: BuildingEdit = {
  style: 'block-60s',
  wall: { mat: 'brick-fine', tint: '#74463c' },
  roof: { mat: 'roof-tile', tint: '#71645a' },
  trim: { mat: 'stone', tint: '#c9c2b0' },
  floors: 4,
  bay: 2.85,
  win: { w: 1.6, h: 1.45, sashes: 2, transom: 0, bars: [1, 1], frame: '#eceae4' },
  surround: 'sill',
  dormers: 'shed',
  chimneys: 1,
  balconies: 0,
}
const corner = (out: Part, fine: boolean) => {
  const p3 = (p: V2, z: number) => [cm(p[0]), cm(p[1]), cm(z)],
    [e, a] = [FOOT[4], FOOT[0]],
    // the wall to number 9 goes up to the ridge
    t = (zOf(PLANES[0], e) - zOf(PLANES[3], e)) / (zOf(PLANES[0], e) - zOf(PLANES[3], e) - zOf(PLANES[0], a) + zOf(PLANES[3], a)),
    top: V2 = [e[0] + (a[0] - e[0]) * t, e[1] + (a[1] - e[1]) * t],
    body = new Part()
  building(
    {
      id: 'georgskommende-10',
      cls: 31001,
      rt: 3200,
      h: cm(low(top) - FLOOR),
      z: cm(FLOOR),
      t: { building: 'apartments', 'addr:housenumber': '10' },
      foot: [FOOT.flatMap(p => p.map(cm))],
      walls: FOOT.map((p, i) => {
        const q = FOOT[(i + 1) % FOOT.length]
        return [...p3(p, FLOOR), ...p3(q, FLOOR), ...p3(q, EAVE), ...(i === 4 ? p3(top, low(top)) : []), ...p3(p, EAVE)]
      }),
      roofs: PLANES.map((s, i) => PLANES.reduce((r, o, j) => (i === j ? r : under(r, s, o)), FOOT))
        .map((r, i) => r.flatMap(p => p3(p, zOf(PLANES[i], p))))
        .filter(r => r.length > 6)
        .map(r => [r]),
    },
    CORNER,
    {
      ground: () => FLOOR,
      // number 9 on the left, the wing of number 11 behind
      taken: (x, y, z, self) =>
        self !== 'next' && z < 66 && ((x < 112.6 && y > 224 && y < 236) || (y > 238.7 + (133.55 - x) * 0.226 && x > 121)),
      street: (x, y) => ({ name: 'Georgskommende', d: Math.abs((y - 219.8) * 0.945 - (x - 112) * 0.328) }),
      dense: true,
    },
    outOf(body, fine),
  )
  out.put(body, [-A[0], -A[1], -GROUND])
}

export default landmark({
  title: 'Georgskommende 7 to 11',
  sources: [
    'Geobasis NRW: building outlines, surface model and aerial picture (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Münster,_Georgskommende_9_--_2020_--_7931.jpg',
    'https://commons.wikimedia.org/wiki/File:Georgskommende_7_Adelshof_A_IMG_0775.jpg',
    'https://commons.wikimedia.org/wiki/File:Georgskommende_7_Adelshof_B_IMG_0767.jpg',
    'https://commons.wikimedia.org/wiki/File:Georgskommende_7_Adelshof_C_IMG_0773.jpg',
  ],
  at: [A[0], A[1]],
  bearing: 180,
  z: GROUND,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      l = Math.hypot(B[0] - A[0], B[1] - A[1]),
      n: V3 = [(B[1] - A[1]) / l, -(B[0] - A[0]) / l, 0],
      f = new Face([n[0] * 0.34, n[1] * 0.34, 0], n)
    corner(out, fine)
    adelshof(out, [A[0], A[1], GROUND], fine)
    const win = (w: number, h: number, o: { t?: number; s?: number; bars?: [number, number]; room?: 'home' | 'shop' } = {}) =>
      stoneWindow(
        {
          w,
          h,
          sashes: o.s ?? 2,
          transom: o.t ?? 0,
          bars: o.bars ?? [1, 2],
          frame: WHITE,
          fw: 0.07,
          deep: 0.1,
          arch: 0,
          surround: 0,
          proud: 0,
          trim: BRICK,
          sill: 0.08,
          room: o.room ?? 'home',
        },
        fine,
      )
    const list: Opening[] = [],
      add = (u0: number, u1: number, v0: number, v1: number, part: Part) =>
        list.push({ u: (u0 + u1) / 2, v: v0, part, ring: holeOf(u1 - u0, v1 - v0) })
    if (fine) {
      const top = win(1.07, 1.6),
        tall = win(1.07, 2.9, { t: 0.72, bars: [1, 2] }),
        attic = win(1.05, 1.3)
      for (const u of [0.5, 1.81, 3.11]) (add(u, u + 1.07, 8.3, 9.9, top), add(u, u + 1.07, 4.1, 7, tall))
      add(2.33, 3.38, 11.1, 12.4, attic)
      add(3.6, 4.65, 11.1, 12.4, attic)
      add(2.93, 4.01, 12.9, 14.6, win(1.08, 1.7))
      add(0.46, 4.2, 0.36, 2.64, win(3.74, 2.28, { s: 2, t: 0, bars: [1, 1], room: 'shop' }))
    }
    const outline = [f.at(0, -0.6), f.at(l, -0.6), ...[...EDGE].reverse().map(([u, v]) => f.at(u, v))],
      door = fine ? [[f.at(4.93, -0.05), f.at(6.42, -0.05), f.at(6.42, 2.85), f.at(4.93, 2.85)]] : []
    m.face(outline, BRICK, [...list.map(h => h.ring(f, h.u, h.v)), ...door])
    for (const h of list) out.on(f, h.part, h.u, h.v)
    // the gable is a wall 0.3 m thick that stands free above the roof: its edge, then its back
    const pts: V2[] = [[0, -0.6], ...EDGE, [l, -0.6]]
    for (let i = 0; i + 1 < pts.length; i++) {
      const [p, q] = [pts[i], pts[i + 1]],
        copes = i > 0 && i + 2 < pts.length
      m.face([f.at(p[0], p[1], 0), f.at(q[0], q[1], 0), f.at(q[0], q[1], -0.32), f.at(p[0], p[1], -0.32)], BRICK)
      if (copes && fine)
        m.face(
          [f.at(p[0], p[1] + 0.02, 0.05), f.at(q[0], q[1] + 0.02, 0.05), f.at(q[0], q[1] + 0.02, -0.34), f.at(p[0], p[1] + 0.02, -0.34)],
          { mat: 'brick', tint: '#6a3a2d' },
        )
    }
    m.face(
      [...outline].reverse().map(p => [p[0] - n[0] * 0.32, p[1] - n[1] * 0.32, p[2]] as V3),
      BRICK,
    )
    f.panel(out.hit, 0, -0.6, l, 11, 0)

    // ——— Oriel over two floors
    const D = 0.62,
      [u0, u1, v0, v1] = [4.68, 6.93, 3.2, 10.7],
      front = new Face(f.at(0, 0, D), n),
      rows = [
        [4.36, 7.6],
        [8.7, 10.6],
      ]
    m.face(
      [front.at(u0, v0), front.at(u1, v0), front.at(u1, v1), front.at(u0, v1)],
      BRICK,
      fine ? rows.map(([a, b]) => [front.at(u0 + 0.13, a), front.at(u1 - 0.13, a), front.at(u1 - 0.13, b), front.at(u0 + 0.13, b)]) : [],
    )
    m.face([f.at(u0, v0, 0), f.at(u0, v0, D), f.at(u0, v1, D), f.at(u0, v1, 0)], BRICK)
    m.face([f.at(u1, v0, D), f.at(u1, v0, 0), f.at(u1, v1, 0), f.at(u1, v1, D)], BRICK)
    m.face([f.at(u0, v0, 0), f.at(u1, v0, 0), f.at(u1, v0, D), f.at(u0, v0, D)], BRICK)
    m.face([f.at(u0 - 0.06, v1, D + 0.06), f.at(u1, v1, D + 0.06), f.at(u1, v1 + 0.14, 0), f.at(u0 - 0.06, v1 + 0.14, 0)], COPPER)
    if (!fine) return out
    f.block(m, u0 - 0.05, v0 - 0.12, u1 + 0.01, v0 + 0.06, 0, D + 0.05, BRICK)
    for (const [a, b] of rows) {
      const w = u1 - u0 - 0.26
      out.on(front, win(w, b - a, { s: 4, t: b - a > 3 ? 0.7 : 0, bars: [1, 1] }), (u0 + u1) / 2, a)
      // its narrow side panes
      for (const [u, s] of [
        [u0, -1],
        [u1, 1],
      ]) {
        const side = new Face(f.at(u, 0, s < 0 ? 0 : D), [f.t[0] * s, f.t[1] * s, 0]),
          look = {
            w: 0.4,
            h: b - a,
            sill: 0,
            sashes: 1,
            transom: 0,
            bars: [1, 2] as [number, number],
            frame: WHITE,
            fw: 0.06,
            deep: 0,
            arch: 0,
            room: 'home' as const,
          }
        if (s < 0) out.panes.add(side, 0.1, a, D - 0.08, b, 0.015, look, 0.3)
      }
    }
    front.block(m, 5.62, 7.95, 5.98, 8.35, 0, 0.03, STONE)

    // ——— Ground floor: canopy over the shop window, the oak door, two steps
    m.face([f.at(0.25, 2.72, 0.55), f.at(4.4, 2.72, 0.55), f.at(4.4, 3.02, 0), f.at(0.25, 3.02, 0)], COPPER)
    f.block(m, 0.25, 2.62, 4.4, 2.72, 0, 0.55, { mat: 'paint', tint: WHITE })
    for (const [a, b, c, d] of [
      [4.93, -0.05, 4.93, 2.85],
      [4.93, 2.85, 6.42, 2.85],
      [6.42, 2.85, 6.42, -0.05],
    ])
      m.face([f.at(a, b, 0), f.at(c, d, 0), f.at(c, d, -0.27), f.at(a, b, -0.27)].reverse(), BRICK)
    f.panel(m, 4.93, -0.05, 6.42, 2.85, -0.26, OAK)
    for (const u of [5.02, 5.72])
      for (const [a, b] of [
        [0.15, 1.05],
        [1.2, 2.7],
      ])
        f.block(m, u, a, u + 0.6, b, -0.26, -0.22, { mat: 'wood', tint: '#5c3b29' })
    f.block(m, 4.75, -0.4, 6.6, 0.0, 0, 0.35, STONE)
    // balcony rails, shutters of the hatch
    for (const u of [0.42, 1.73, 3.03]) {
      for (const z of [4.12, 4.55])
        tube(m, [f.at(u, z, 0.02), f.at(u, z, 0.2), f.at(u + 1.23, z, 0.2), f.at(u + 1.23, z, 0.02)], 0.014, 4, IRON)
      for (let i = 0; i <= 8; i++) tube(m, [f.at(u + 0.03 + i * 0.146, 4.12, 0.2), f.at(u + 0.03 + i * 0.146, 4.55, 0.2)], 0.008, 3, IRON)
    }
    for (const u of [2.36, 4.03]) {
      f.block(m, u, 12.9, u + 0.53, 14.6, 0, 0.05, { mat: 'paint', tint: '#5b8fc0' })
      m.face([f.at(u, 12.9, 0.055), f.at(u + 0.53, 13.75, 0.055), f.at(u, 14.6, 0.055)], { mat: 'paint', tint: WHITE })
    }
    f.block(m, 3.3, 15.2, 3.62, 15.5, 0, 0.75, OAK)
    return out
  },
})
