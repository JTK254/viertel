// Small things the kit has no part for: the two bus shelters, the red ring-shaped seats in the clinic's garden, the
// concrete lattice in the gable of the flower shop, the shop's glass roof, and the ring of stones in the cemetery.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep } from '../../../../../kit/shapes.ts'

const RED: Paint = { mat: 'paint', tint: '#692322' },
  WINE: Paint = { mat: 'paint', tint: '#3d1a1f' },
  DARK: Paint = { mat: 'paint', tint: '#2b2d2f' },
  PANE: Paint = { mat: 'lacquer', tint: '#5f6a6b' },
  GREY: Paint = { mat: 'plaster', tint: '#6d6b66' },
  WHITE: Paint = { mat: 'concrete', tint: '#b4b2aa' }

/** Open towards −y. */
function shelter(p: Paint, w: number): Part {
  const out = new Part(),
    m = out.m,
    d = 1.5,
    h = 2.45
  for (const x of [-w / 2, 0, w / 2]) box(m, [x, d / 2, -0.2], 0.08, 0.08, h + 0.2, 0, p)
  for (const x of [-w / 2, w / 2]) box(m, [x, -d / 2, -0.2], 0.08, 0.08, h + 0.2, 0, p)
  box(m, [0, 0, h], w + 0.3, d + 0.35, 0.16, 0, p, true)
  box(m, [0, d / 2, 0.12], w, 0.05, 0.06, 0, p, true)
  box(m, [0, d / 2, 1.05], w, 0.05, 0.05, 0, p, true)
  // seat, and the lit case at one end, left blank
  box(m, [-0.5, d / 2 - 0.3, 0.45], w * 0.55, 0.32, 0.05, 0, { mat: 'metal', tint: '#6d7278' }, true)
  for (const x of [-1.2, 0.2]) box(m, [x, d / 2 - 0.3, -0.1], 0.06, 0.06, 0.55, 0, p)
  box(m, [w / 2, 0, 0.35], 0.16, 1.2, 1.8, 0, p, true)
  new Face([w / 2 - 0.085, 0, 0.5], [-1, 0, 0]).panel(m, -0.5, 0, 0.5, 1.5, 0, PANE)
  new Face([w / 2 + 0.085, 0, 0.5], [1, 0, 0]).panel(m, -0.5, 0, 0.5, 1.5, 0, PANE)
  const glass = (a: V3, b: V3) => {
    const q: V3[] = [a, b, [b[0], b[1], b[2] + 2.1], [a[0], a[1], a[2] + 2.1]]
    out.clear.face(q, { mat: 'lacquer', tint: '#cfd8d6' })
    out.clear.face([...q].reverse(), { mat: 'lacquer', tint: '#cfd8d6' })
  }
  glass([-w / 2, d / 2, 0.2], [w / 2, d / 2, 0.2])
  glass([-w / 2, -d / 2, 0.2], [-w / 2, d / 2, 0.2])
  box(out.hit, [0, d / 2, 0], w, 0.1, 2.4)
  for (const s of [-1, 1]) box(out.hit, [(s * w) / 2, 0, 0], 0.14, d, 2.4)
  return out
}
/** Low seat along a line, 0.5 m high and 0.5 m deep. */
function seat(out: Part, path: V2[], z: number, closed = false) {
  const t = 0.25
  sweep(
    out.m,
    path,
    [
      [t - 0.04, -0.3],
      [t, 0.42],
      [t - 0.05, 0.5],
      [-t + 0.05, 0.5],
      [-t, 0.42],
      [-t + 0.04, -0.3],
    ],
    z,
    RED,
    closed,
  )
  for (let i = 0; i + 1 < path.length + (closed ? 1 : 0); i++) {
    const a = path[i],
      b = path[(i + 1) % path.length]
    box(
      out.hit,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z - 0.3],
      Math.hypot(b[0] - a[0], b[1] - a[1]),
      0.5,
      0.8,
      Math.atan2(b[1] - a[1], b[0] - a[0]),
    )
  }
}
/** Rounds a coarse line off (Catmull-Rom), so that arcs do not look like polygons. */
const round = (p: V2[], n: number): V2[] => {
  const o: V2[] = []
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[Math.max(0, i - 1)],
      b = p[i],
      c = p[i + 1],
      d = p[Math.min(p.length - 1, i + 2)]
    for (let k = 0; k < n; k++) {
      const t = k / n,
        f = (j: 0 | 1) =>
          0.5 *
          (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
      o.push([f(0), f(1)])
    }
  }
  o.push(p[p.length - 1])
  return o
}
/** Gable of the flower shop: a grey plastered strip with four fields of upright concrete slats. */
function lattice(m: Mesh, f: Face, fine: boolean) {
  const w = 2.7
  m.face([f.at(-w / 2, 0, 0.05), f.at(w / 2, 0, 0.05), f.at(w / 2, 10.9, 0.05), f.at(0, 12.55, 0.05), f.at(-w / 2, 10.9, 0.05)], GREY)
  if (!fine) return
  for (const z of [3.35, 5.75, 8.15, 10.2]) {
    f.panel(m, -1.2, z, 1.2, z + 1.05, 0.07, DARK)
    f.block(m, -1.25, z - 0.06, 1.25, z, 0.05, 0.16, WHITE)
    f.block(m, -1.25, z + 1.05, 1.25, z + 1.11, 0.05, 0.16, WHITE)
    for (let i = 0; i < 10; i++) f.block(m, -1.18 + i * 0.253, z, -1.18 + i * 0.253 + 0.12, z + 1.05, 0.05, 0.15, WHITE)
  }
  // glazed door of the stair with the same upright bars
  f.panel(m, -1.15, 0.05, 1.15, 2.7, 0.07, PANE)
  for (let i = 0; i <= 8; i++) f.block(m, -1.18 + i * 0.285, 0.05, -1.1 + i * 0.285, 2.7, 0.05, 0.13, WHITE)
}

export default landmark({
  title: 'Shelters, red seats and small parts at Himmelreichallee',
  sources: [
    'Mapillary, sequence by "ramap", 11 April 2020 (pictures 312705337085945, 828283227773381, 740249213311940) and by "Morina", 10 February 2026 (1573131603914392)',
    'Geobasis NRW: lines of the seats, the ring of stones and the glass roof (aerial picture)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part()
    lattice(out.m, new Face([133.4, 202.7, 59], [-0.541, 0.841, 0]), fine)
    // the shop's glass roof between annex and back house
    const G: V2[] = [
      [113.3, 187.3],
      [118.4, 190.6],
      [119, 189.7],
      [123.7, 191.5],
      [120.7, 196.2],
      [111.4, 190.3],
    ]
    out.m.face(
      G.map(q => [q[0], q[1], 62.3 + (q[1] - 190) * 0.03] as V3),
      { mat: 'lacquer', tint: '#59676c' },
    )
    out.m.face(
      [...G].reverse().map(q => [q[0], q[1], 62.25 + (q[1] - 190) * 0.03] as V3),
      { mat: 'lacquer', tint: '#59676c' },
    )
    if (!fine) return out
    for (let i = 0; i <= 9; i++) {
      const t = i / 9,
        x = 111.4 + 9.3 * t,
        y = 190.3 + 5.9 * t
      box(out.m, [x, y, 58.9], 0.07, 0.07, 3.45, 0.565, { mat: 'metal', tint: '#59605f' })
    }
    box(out.m, [116.05, 193.25, 58.8], 11, 0.08, 0.95, 0.565, { mat: 'plaster', tint: '#6d6b66' })
    box(out.hit, [116.05, 193.25, 58.8], 11, 0.2, 3.4, 0.565)
    const st = (s: number, n: number): V2 => [155.2 + s * 0.5176 + n * 0.8556, 211 - s * 0.8556 + n * 0.5176]
    const [ax, ay] = st(-10.4, -12.4),
      [bx, by] = st(12.8, 6.3)
    // both look towards the carriageway
    out.put(shelter(WINE, 4.2), [ax, ay, 58.85], Math.atan2(-0.8556, 0.5176) + Math.PI)
    out.put(shelter(DARK, 4), [bx, by, 58.6], Math.atan2(-0.8556, 0.5176))
    const seats: [V2[], number][] = [
      [
        [
          [208.5, 46],
          [211, 43],
          [212.7, 40],
          [213.2, 38.2],
        ],
        58.45,
      ],
      [
        [
          [212.9, 32.9],
          [211.5, 29.5],
          [209.5, 27],
          [206, 25.3],
          [202, 24.7],
          [198.5, 25],
          [195.9, 26],
        ],
        58.65,
      ],
      [
        [
          [200.5, 28.4],
          [201.3, 25.4],
        ],
        58.65,
      ],
      [
        [
          [201.2, 24],
          [200.9, 21.5],
          [199.7, 18.6],
        ],
        58.55,
      ],
      [
        [
          [220.6, 38.4],
          [221, 40],
          [223, 42.5],
          [226, 43.7],
          [229.5, 43.8],
          [233, 42.3],
          [235.5, 39.5],
          [236.6, 36],
          [236.4, 34.4],
        ],
        58.33,
      ],
      [
        [
          [221.2, 38],
          [226, 37.3],
          [230.4, 36.8],
          [235.4, 34.9],
        ],
        58.3,
      ],
      [
        [
          [220.8, 32.9],
          [225, 31.9],
          [231.4, 30.1],
        ],
        58.24,
      ],
      [
        [
          [231.2, 29.6],
          [225, 26.9],
          [221.8, 28.5],
          [220.6, 31.4],
        ],
        58.23,
      ],
      [
        [
          [181, 24.6],
          [181.3, 21.5],
          [183, 18],
          [187, 15],
          [191.5, 14],
        ],
        58.72,
      ],
    ]
    for (const [p, z] of seats) seat(out, round(p, 5), z)
    seat(
      out,
      Array.from({ length: 20 }, (_, i): V2 => [196.6 + 1.8 * Math.cos((i * Math.PI) / 10), 41.4 + 1.8 * Math.sin((i * Math.PI) / 10)]),
      58.79,
      true,
    )
    // ring of low stones in the red court of the cemetery
    const cx = 135.6 * 0.8308 - 90.5 * 0.5565,
      cy = 135.6 * 0.5565 + 90.5 * 0.8308
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + 0.6
      if (i > 22) continue // the way in
      box(out.m, [cx + 2.35 * Math.cos(a), cy + 2.35 * Math.sin(a), 59.6], 0.34, 0.4, 0.62 + 0.08 * (i % 3), a, {
        mat: 'stone',
        tint: i % 2 ? '#8b867a' : '#7a7468',
      })
    }
    return out
  },
})
