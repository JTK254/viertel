// The indoor pool between Promenade and Aa: a brick hall with a low gable, three tall strips of glass in the gable towards the Promenade
// and a glass front towards the meadow. A second hall leans against it. A footbridge leads to the entrance over the lower way.
// Axes: x runs from the glazed gable into the hall, y from the meadow to the second hall. z = 0 is the ground at the gable, 56.8 m.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick', tint: '#a8775c' },
  WHITE: Paint = { mat: 'paint', tint: '#efefea' },
  PLASTER: Paint = { mat: 'plaster', tint: '#dcdcd6' },
  BASE: Paint = { mat: 'concrete', tint: '#a9a79f' },
  ROOF: Paint = { mat: 'roof-flat', tint: '#5b6063' },
  SEAM: Paint = { mat: 'metal', tint: '#6b7073' },
  EDGE: Paint = { mat: 'paint', tint: '#b9bbb8' },
  STEEL: Paint = { mat: 'paint', tint: '#2f3437' },
  DECK: Paint = { mat: 'wood', tint: '#3f3832' },
  GLASS: Paint = { mat: 'lacquer', tint: '#232b2f' }

// Roof heights from the survey, checked on the surface model: ridge 73.1 m, eaves 69.95 m to the meadow and 68.6 m to the second hall.
const RIDGE = 16.25,
  RIDGE_Y = 12.3,
  SOUTH = 13.15,
  NORTH = 11.85,
  DEEP = 28.7,
  LONG = 41.6
const roofAt = (y: number) =>
  y < RIDGE_Y ? SOUTH + ((RIDGE - SOUTH) * y) / RIDGE_Y : RIDGE - ((RIDGE - NORTH) * (y - RIDGE_Y)) / (DEEP - RIDGE_Y)

/** A roof slab: four corners counter-clockwise from above, with a light edge. */
function slab(m: Part['m'], q: [V3, V3, V3, V3], t: number, seams: number, fine: boolean) {
  m.face(q, ROOF)
  const low = q.map((p): V3 => [p[0], p[1], p[2] - t])
  m.face([...low].reverse(), EDGE)
  for (let i = 0; i < 4; i++) m.face([low[i], low[(i + 1) % 4], q[(i + 1) % 4], q[i]], EDGE)
  if (!fine) return
  for (let i = 1; i < seams; i++) {
    const k = i / seams,
      at = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k + 0.02]
    tube(m, [at(q[0], q[1]), at(q[3], q[2])], 0.03, 4, SEAM)
  }
}

export default landmark({
  title: 'Stadtbad Mitte',
  sources: [
    'Geobasis NRW: LoD2 DENW49AL00009OOt, DOM1, DGM1, DOP',
    'https://commons.wikimedia.org/wiki/File:Hallenbad_-_panoramio.jpg',
    'Mapillary, miguel_andrade, 25 November 2022 (meadow front, footbridge from below)',
  ],
  at: [166.2, 179.5],
  bearing: 150,
  z: 56.8,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // ---- the hall
    const gable = new Face([0, DEEP, 0], [-1, 0, 0]),
      g = (u: number, v: number, d = 0) => gable.at(u, v, d),
      mid = DEEP - RIDGE_Y,
      top = (u: number) => roofAt(DEEP - u) - 0.36,
      half = 6.5
    m.face([g(0, -3.6), g(mid - half, -3.6), g(mid - half, top(mid - half)), g(0, top(0))], BRICK)
    m.face([g(mid + half, -3.6), g(DEEP, -3.6), g(DEEP, top(DEEP)), g(mid + half, top(mid + half))], BRICK)
    m.face([g(mid - half, -3.6), g(mid + half, -3.6), g(mid + half, 0.95), g(mid - half, 0.95)], BRICK)
    gable.block(m, 0, -3.6, DEEP, 0.9, 0, 0.05, BASE)
    // three strips of glass between four white posts
    const post = 0.62,
      strip = (2 * half - 4 * post) / 3
    for (let i = 0; i < 4; i++) {
      const u = mid - half + i * (strip + post)
      m.paint(WHITE)
      for (const [a, b, c, d] of [
        [u, u + post, 0.14, 0.14],
        [u, u, -0.32, 0.14],
        [u + post, u + post, 0.14, -0.32],
      ])
        m.face([g(a, 0.9, c), g(b, 0.9, d), g(b, top(b), d), g(a, top(a), c)])
    }
    for (let i = 0; i < 3; i++) {
      const u0 = mid - half + post + i * (strip + post),
        u1 = u0 + strip,
        low = Math.min(top(u0), top(u1)) - 0.1,
        peak = u0 < mid && u1 > mid
      if (fine)
        out.panes.add(
          gable,
          u0,
          0.95,
          u1,
          low,
          -0.3,
          {
            w: strip,
            h: low - 0.95,
            sill: 0,
            sashes: 1,
            transom: 0,
            bars: [3, 10],
            frame: '#737a78',
            fw: 0.05,
            deep: 0.3,
            arch: 0,
            room: 'dark',
          },
          0.2 + i * 0.3,
        )
      else m.face([g(u0, 0.95, -0.05), g(u1, 0.95, -0.05), g(u1, low, -0.05), g(u0, low, -0.05)], GLASS)
      m.face(
        [g(u0, low, -0.28), g(u1, low, -0.28), g(u1, top(u1), -0.28), ...(peak ? [g(mid, top(mid), -0.28)] : []), g(u0, top(u0), -0.28)],
        GLASS,
      )
      m.face([g(u0, 0.95, 0), g(u1, 0.95, 0), g(u1, 0.95, -0.3), g(u0, 0.95, -0.3)], WHITE)
    }
    // meadow front: eleven bays, tall panes below a white beam, a clerestory above
    const south = new Face([0, 0, 0], [0, -1, 0]),
      bays = 11,
      bay = LONG / bays,
      roofLine = SOUTH - 0.34
    south.block(m, -0.06, -3.6, LONG + 0.06, 1.15, -0.4, 0.06, BASE)
    south.block(m, -0.06, 8.75, LONG + 0.06, 9.25, -0.4, 0.04, WHITE)
    south.block(m, -0.06, roofLine - 0.35, LONG + 0.06, roofLine, -0.4, 0.04, WHITE)
    for (let i = 0; i <= bays; i++) {
      const u = Math.min(LONG - 0.12, Math.max(0.12, i * bay))
      south.block(m, u - 0.18, 1.15, u + 0.18, roofLine - 0.35, -0.4, 0.16, WHITE)
      if (i === bays) break
      const a = i * bay + 0.18,
        b = (i + 1) * bay - 0.18
      for (const [v0, v1, rows] of [
        [1.15, 8.75, 4],
        [9.25, roofLine - 0.35, 1],
      ])
        if (fine)
          out.panes.add(
            south,
            a,
            v0,
            b,
            v1,
            -0.22,
            {
              w: b - a,
              h: v1 - v0,
              sill: 0,
              sashes: 2,
              transom: 0,
              bars: [1, rows],
              frame: '#c9ccc8',
              fw: 0.06,
              deep: 0.2,
              arch: 0,
              room: 'hall',
            },
            (i * 0.37) % 1,
          )
        else south.panel(m, a, v0, b, v1, -0.05, GLASS)
    }
    // back to the brook, and the part of the north wall that shows over the terrace
    const east = new Face([LONG, 0, 0], [1, 0, 0])
    m.face(
      [east.at(0, -3.6), east.at(DEEP, -3.6), east.at(DEEP, roofAt(DEEP) - 0.36), east.at(RIDGE_Y, RIDGE - 0.36), east.at(0, SOUTH - 0.36)],
      BRICK,
    )
    const back = new Face([LONG, DEEP, 0], [0, 1, 0])
    m.face([back.at(0, -3.6), back.at(LONG, -3.6), back.at(LONG, NORTH - 0.36), back.at(0, NORTH - 0.36)], BRICK)
    slab(
      m,
      [
        [-0.35, -0.75, SOUTH - 0.19],
        [LONG + 0.45, -0.75, SOUTH - 0.19],
        [LONG + 0.45, RIDGE_Y, RIDGE],
        [-0.35, RIDGE_Y, RIDGE],
      ],
      0.34,
      44,
      fine,
    )
    slab(
      m,
      [
        [-0.35, RIDGE_Y, RIDGE],
        [LONG + 0.45, RIDGE_Y, RIDGE],
        [LONG + 0.45, DEEP + 0.55, NORTH - 0.15],
        [-0.35, DEEP + 0.55, NORTH - 0.15],
      ],
      0.34,
      44,
      fine,
    )
    if (fine) {
      box(m, [38.5, 24.4, 12.4], 1.9, 1.6, 1.5, 0, WHITE)
      box(m, [33.6, 10.2, 15.4], 4.2, 1.3, 1.1, 0, STEEL)
    }
    // ---- the second hall, falling away to the north, with a low wing that rises again
    const x0 = 7.55,
      x1 = 44.8,
      profile: V2[] = [
        [DEEP + 0.9, 12.55],
        [47.6, 6],
        [54.1, 6.95],
      ]
    for (const [x, n] of [
      [x0, -1],
      [x1, 1],
    ]) {
      const f = new Face([x, n < 0 ? 54 : DEEP, 0], [n, 0, 0]),
        w = 54 - DEEP,
        at = (y: number, z: number) => f.at(n < 0 ? 54 - y : y - DEEP, z),
        ring = [at(DEEP, -3.6), at(54, -3.6), at(54, 6.6), at(47.6, 5.65), at(DEEP, 12.4)]
      m.face(n < 0 ? ring.reverse() : ring, BRICK)
      f.block(m, 0, -3.6, w, 0.5, 0, 0.05, BASE)
    }
    const north = new Face([x1, 54, 0], [0, 1, 0])
    m.face([north.at(0, -3.6), north.at(x1 - x0, -3.6), north.at(x1 - x0, 6.6), north.at(0, 6.6)], BRICK)
    for (let i = 0; i < 12; i++)
      for (const v of [1.1, 4.3])
        if (fine)
          out.panes.add(
            north,
            0.7 + i * 3.05,
            v,
            3 + i * 3.05,
            v + 1.35,
            0.01,
            { w: 2.3, h: 1.35, sill: 0, sashes: 3, transom: 0, bars: [1, 1], frame: '#d5d7d2', fw: 0.06, deep: 0, arch: 0, room: 'hall' },
            (i * 0.29 + v) % 1,
          )
        else north.panel(m, 0.7 + i * 3.05, v, 3 + i * 3.05, v + 1.35, 0.03, GLASS)
    for (let i = 0; i < 2; i++) {
      const [a, b] = [profile[i], profile[i + 1]]
      slab(
        m,
        [
          [x0 - 0.3, a[0], a[1]],
          [x1 + 0.3, a[0], a[1]],
          [x1 + 0.3, b[0], b[1]],
          [x0 - 0.3, b[0], b[1]],
        ],
        0.32,
        40,
        fine,
      )
    }
    m.face(
      [
        [x0, DEEP + 0.9, 11.5],
        [x1, DEEP + 0.9, 11.5],
        [x1, DEEP + 0.9, 12.4],
        [x0, DEEP + 0.9, 12.4],
      ],
      WHITE,
    )

    // ---- terrace in front of the entrance, 4.5 m over the lower way
    const T = 4.52,
      terrace: V2[] = [
        [-1.7, 28.5],
        [0, DEEP],
        [x0, DEEP],
        [x0, 40.4],
        [2.8, 40.9],
        [0.3, 39.3],
        [-2.95, 38],
        [-2, 30.9],
      ]
    prism(m, terrace, T - 0.45, T, WHITE, { mat: 'paving', tint: '#97897a' })
    m.face(terrace.map((q): V3 => [q[0], q[1], T - 0.45]).reverse(), BASE)
    prism(out.hit, terrace, T - 0.45, T)
    // the rooms below it stand back from the edge
    prism(
      m,
      [
        [1, DEEP],
        [x0, DEEP],
        [x0, 40.4],
        [3, 40.4],
        [1, 39],
      ],
      -2,
      T - 0.45,
      BRICK,
    )
    // entrance: glass doors under a white canopy
    const door = new Face([x0, 40.4, T], [-1, 0, 0])
    door.block(m, 0, 0, 11.7, 4.6, 0, 0.12, PLASTER)
    door.panel(m, 9.35, 1.1, 11.3, 1.75, 0.14, GLASS)
    for (let i = 0; i < 4; i++) {
      const u = 0.7 + i * 2.1
      if (fine)
        out.panes.add(
          door,
          u,
          0.05,
          u + 1.9,
          2.55,
          0.13,
          { w: 1.9, h: 2.5, sill: 0, sashes: 2, transom: 0.84, bars: [1, 1], frame: '#3a3f41', fw: 0.07, deep: 0, arch: 0, room: 'hall' },
          i * 0.19,
        )
      else door.panel(m, u, 0.05, u + 1.9, 2.55, 0.14, GLASS)
    }
    box(m, [x0 - 1.3, 35.9, T + 2.95], 2.8, 9, 0.28, 0, EDGE, true)
    box(out.hit, [x0 - 0.05, 34.6, T], 0.3, 11.6, 3)

    // ---- the footbridge: dark girders, planks, and railings with seven thin bars that lean outward
    const xa = -23.4,
      xb = -1.7,
      y0 = 28.75,
      y1 = 31.05
    box(m, [(xa + xb) / 2, (y0 + y1) / 2, T - 0.06], xb - xa, y1 - y0, 0.06, 0, DECK, true)
    for (const y of [y0, y1]) box(m, [(xa + xb) / 2, y, T - 0.5], xb - xa, 0.14, 0.5, 0, STEEL, true)
    box(out.hit, [(xa + xb) / 2, (y0 + y1) / 2, T - 0.4], xb - xa, y1 - y0, 0.4, 0, undefined, true)
    for (const x of [-5.4, -16.6]) {
      for (const y of [y0 + 0.35, y1 - 0.35]) box(m, [x, y, -1.5], 0.2, 0.32, T + 1, 0, STEEL)
      box(m, [x, (y0 + y1) / 2, T - 0.72], 0.2, y1 - y0, 0.24, 0, STEEL, true)
    }
    const rail = (path: V2[], lean: (i: number) => V2) => {
      const line = (h: number, k: number): V3[] => path.map((q, i): V3 => [q[0] + lean(i)[0] * k, q[1] + lean(i)[1] * k, T + h])
      tube(m, line(1.12, 1), 0.032, fine ? 6 : 3, STEEL)
      if (fine) {
        for (let j = 0; j < 6; j++) tube(m, line(0.12 + j * 0.155, 0.2 + j * 0.13), 0.016, 4, STEEL)
        for (let i = 0; i + 1 < path.length; i++) {
          const [a, b] = [path[i], path[i + 1]],
            n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.7))
          for (let j = 0; j <= n; j++) {
            const t = j / n,
              x = a[0] + (b[0] - a[0]) * t,
              y = a[1] + (b[1] - a[1]) * t,
              l = lean(i)
            tube(
              m,
              [
                [x, y, T - 0.2],
                [x + l[0], y + l[1], T + 1.12],
              ],
              0.028,
              5,
              STEEL,
            )
          }
        }
      }
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b] = [path[i], path[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1])
        box(out.hit, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, T], l, 0.08, 1.1, Math.atan2(b[1] - a[1], b[0] - a[0]))
      }
    }
    rail(
      [
        [xa, y0],
        [-0.1, y0],
      ],
      () => [0, -0.16],
    )
    rail(
      [
        [xa, y1],
        [xb - 0.35, y1],
      ],
      () => [0, 0.16],
    )
    rail(
      [
        [-2, 31.1],
        [-2.95, 38],
        [0.3, 39.3],
        [2.8, 40.9],
      ],
      i => (i === 0 ? [-0.14, 0] : [-0.05, 0.14]),
    )

    // ---- what one bumps into
    prism(
      out.hit,
      [
        [0, 0],
        [LONG, 0],
        [LONG, DEEP],
        [0, DEEP],
      ],
      -2,
      11.5,
    )
    prism(
      out.hit,
      [
        [x0, DEEP],
        [x1, DEEP],
        [x1, 54],
        [x0, 54],
      ],
      -2,
      6,
    )
    prism(
      out.hit,
      [
        [1, DEEP],
        [x0, DEEP],
        [x0, 40.4],
        [3, 40.4],
        [1, 39],
      ],
      -2,
      T - 0.45,
    )
    return out
  },
})
