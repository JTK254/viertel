// The western building of the new Hüffer-Campus, which the survey does not have yet, and the roofed bicycle stands beside it.
// Outline from the official aerial picture, heights from the official surface model. No free photo of its fronts was found, so
// they carry the same even grid of tall windows as the sister building in 404_5757_b3.
import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep } from '../../../../../kit/shapes.ts'

const AT: [number, number] = [225, 26],
  CLINKER: Paint = { mat: 'brick-fine', tint: '#7a5145' },
  RIM: Paint = { mat: 'concrete', tint: '#a19d93' },
  ROOF: Paint = { mat: 'gravel', tint: '#77736a' },
  PANEL: Paint = { mat: 'metal', tint: '#8e9194' },
  STEEL: Paint = { mat: 'metal', tint: '#55595d' },
  TOP = 18.1,
  FOOT = -1

// counter-clockwise, in block metres. The southern half lies in 404_5757_a2.
const RING: V2[] = [
    [236.5, 22],
    [199.5, -3],
    [225, -43],
    [262, -18],
  ],
  COURT: V2[] = [
    [233, 6],
    [243, -7],
    [224, -20],
    [214, -7],
  ]
/** roofs of the bicycle stands: two corners of the north-west end, and how far they run to the south-east */
const STANDS: [V2, V2, number][] = [
  [[178.8, 17.5], [180, 18.3], 14.4],
  [[181.8, 19.2], [185, 21.3], 14.2],
  [[186.8, 22.3], [190.3, 24.6], 14.2],
]

export default landmark({
  title: 'Hüffer-Campus, west',
  sources: ['aerial picture and surface model, Geobasis NRW (dl-de/zero-2-0)'],
  at: AT,
  bearing: 180,
  z: 60.4,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      W = 1.45,
      H = 2.35,
      win = stoneWindow(
        {
          w: W,
          h: H,
          sashes: 1,
          transom: 0,
          bars: [1, 1],
          frame: '#3a3d40',
          fw: 0.06,
          deep: 0.28,
          surround: 0,
          sill: 0,
          trim: CLINKER,
          room: 'office',
        },
        fine,
      ),
      ring = holeOf(W, H),
      floors = 5,
      h = (TOP - 0.7) / floors
    RING.forEach((a, i) => {
      const b = RING[(i + 1) % RING.length],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.floor((L - 1) / 2.75),
        list: Opening[] = []
      for (let f = 0; f < floors; f++) for (let k = 0; k < n; k++) list.push({ u: (L * (k + 0.5)) / n, v: f * h + 0.55, part: win, ring })
      wall(P, a, b, FOOT, TOP, CLINKER, list, fine)
    })
    // nobody can look into the court from the street, so its walls stay plain
    COURT.forEach((a, i) => wall(P, a, COURT[(i + 1) % COURT.length], FOOT, TOP, CLINKER, [], fine))
    m.face(
      RING.map((q): V3 => [q[0], q[1], TOP - 0.35]),
      ROOF,
      [COURT.map((q): V3 => [q[0], q[1], TOP - 0.35])],
    )
    const rim: V2[] = [
      [0, -0.35],
      [0.06, -0.35],
      [0.06, 0.05],
      [-0.4, 0.05],
      [-0.4, -0.35],
    ]
    sweep(m, RING, rim, TOP, RIM, true)
    sweep(m, COURT, rim, TOP, RIM, true)
    prism(P.hit, RING, FOOT, TOP)
    const t = Math.atan2(25, 37)
    box(m, [231, 12, TOP - 0.35], 5, 3.4, 2, t, RIM)
    box(m, [216, 2.5, TOP - 0.35], 6, 3, 2, t, RIM)
    if (fine)
      for (const [x, y] of [
        [224, 6.5],
        [220, 3.6],
        [212, -4.5],
        [242, 4],
        [246, -2.5],
        [250, -9],
      ] as V2[])
        box(m, [x, y, TOP - 0.35], 5.4, 2.6, 0.4, t, PANEL)
    const d: V2 = [0.542, -0.84]
    for (const [a, b, L] of STANDS) {
      const r: V2[] = [b, a, [a[0] + d[0] * L, a[1] + d[1] * L], [b[0] + d[0] * L, b[1] + d[1] * L]]
      prism(m, r, 3.05, 3.3, RIM)
      m.face(
        r.map((q): V3 => [q[0], q[1], 3.31]),
        { mat: 'gravel', tint: '#5d5047' },
      )
      const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      for (let k = 0; k < 4; k++) {
        const s = 0.4 + (k * (L - 0.8)) / 3
        box(m, [mid[0] + d[0] * s, mid[1] + d[1] * s, -0.3], 0.14, 0.14, 3.4, 0, STEEL)
        box(P.hit, [mid[0] + d[0] * s, mid[1] + d[1] * s, -0.3], 0.14, 0.14, 3.4)
      }
    }
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
