// The western building of the new Hüffer-Campus, which the survey does not have yet, and the roofed bicycle stands beside it.
// Outlines from the official aerial picture of 27 February 2026. It shows two steps: five storeys, and a sixth set back by 3 to 4 m.
// The surface model was flown while the crane still stood: it has the five storeys (18.1 m) with scaffolding round them, but not
// the sixth. Its height comes from the two steps in the building's shadow. No free photo of the fronts was found, so they carry
// the same even grid of tall windows as the sister building in 404_5757_b3.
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
  TERRACE = 18.1,
  TOP = 22.4,
  FOOT = -1

// counter-clockwise, in block metres. The southern half lies in 404_5757_a2.
const RING: V2[] = [
    [237.1, 24.9],
    [196.9, -1.7],
    [222.7, -42.9],
    [263.9, -15.2],
  ],
  /** the storey on top, with a notch for the cooling machines in its south-eastern side */
  UPPER: V2[] = [
    [235.9, 21.9],
    [199, -3],
    [222.8, -37.7],
    [230.9, -31.9],
    [225.4, -23.7],
    [241, -13.6],
    [246.7, -21.6],
    [259.4, -12.8],
  ],
  COURT: V2[] = [
    [233.3, 6.5],
    [243.5, -8.5],
    [224.3, -21.6],
    [214.3, -6.3],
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
      h = (TERRACE - 0.7) / floors,
      /** walls round an outline, with rows of windows from the given heights */
      walls = (outline: V2[], z0: number, z1: number, rows: number[], plain: number[] = []) =>
        outline.forEach((a, i) => {
          const b = outline[(i + 1) % outline.length],
            L = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = Math.floor((L - 1) / 2.75),
            list: Opening[] = []
          if (!plain.includes(i))
            for (const v of rows) for (let k = 0; k < n; k++) list.push({ u: (L * (k + 0.5)) / n, v, part: win, ring })
          wall(P, a, b, z0, z1, CLINKER, list, fine)
        })
    walls(
      RING,
      FOOT,
      TERRACE,
      Array.from({ length: floors }, (_, f) => f * h + 0.55),
    )
    walls(UPPER, TERRACE - 0.4, TOP, [TERRACE + 0.75], [3, 4, 5])
    // nobody can look into the court from the street, so its walls stay plain
    COURT.forEach((a, i) => wall(P, a, COURT[(i + 1) % COURT.length], FOOT, TOP, CLINKER, [], fine))
    const lid = (outline: V2[], z: number) =>
      m.face(
        outline.map((q): V3 => [q[0], q[1], z]),
        ROOF,
        [COURT.map((q): V3 => [q[0], q[1], z])],
      )
    lid(RING, TERRACE - 0.35)
    lid(UPPER, TOP - 0.35)
    const rim: V2[] = [
      [0, -0.35],
      [0.06, -0.35],
      [0.06, 0.05],
      [-0.4, 0.05],
      [-0.4, -0.35],
    ]
    sweep(m, RING, rim, TERRACE, RIM, true)
    sweep(m, UPPER, rim, TOP, RIM, true)
    sweep(m, COURT, rim, TOP, RIM, true)
    prism(P.hit, RING, FOOT, TERRACE)
    prism(P.hit, UPPER, TERRACE, TOP)
    const t = Math.atan2(26.6, 40.2)
    // two rows of cooling machines in the notch
    for (const [x, y] of [
      [238.4, -20.9],
      [240.3, -24.4],
    ])
      box(m, [x, y, TERRACE - 0.35], 10.8, 2.1, 1.9, t, PANEL)
    if (fine)
      for (const [x, y] of [
        [231, 13.5],
        [224.6, 7.5],
        [218, 2.6],
        [211.4, 0.6],
        [240, 11],
        [244.5, 4.4],
        [251, -6.5],
        [207.5, -11],
        [214, -20],
        [219.5, -27.5],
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
