// The new Hüffer-Campus behind the old hospital. The survey does not have it yet. Outlines from the official aerial picture,
// roof heights from the official surface model; the fronts are simple because no free photo of them was found.
import { stoneWindow, wall, type Opening, holeOf } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep } from '../../../../../kit/shapes.ts'
import { span } from './dach.ts'

const AT: [number, number] = [52, 40],
  CLINKER: Paint = { mat: 'brick-fine', tint: '#7a5145' },
  RIM: Paint = { mat: 'concrete', tint: '#a19d93' },
  ROOF: Paint = { mat: 'gravel', tint: '#67604f' },
  PANEL: Paint = { mat: 'metal', tint: '#20262f' },
  FOOT = -0.8

export default landmark({
  title: 'Hüffer-Campus',
  sources: [
    'aerial picture and surface model, Geobasis NRW (dl-de/zero-2-0)',
    'https://www.uni-muenster.de/FB2/aktuelles/campus_der_theologien.html (clinker, up to five storeys)',
  ],
  at: AT,
  bearing: 180,
  z: 60.3,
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
      ring = holeOf(W, H)
    /** Walls with an even grid of tall windows, then rim and flat roof. */
    const block = (r: V2[], top: number, floors: number, courts: V2[][] = [], blind: number[] = []) => {
      const side = (a: V2, b: V2, plain: boolean) => {
        const L = span(a, b),
          n = plain ? 0 : Math.max(0, Math.floor((L - 1) / 2.75)),
          h = (top - 0.7) / floors,
          list: Opening[] = []
        for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) list.push({ u: (L * (i + 0.5)) / n, v: f * h + 0.55, part: win, ring })
        wall(P, a, b, FOOT, top, CLINKER, list, fine)
      }
      r.forEach((a, i) => side(a, r[(i + 1) % r.length], blind.includes(i)))
      // courts are listed clockwise, so their walls look inwards
      for (const c of courts) c.forEach((a, i) => side(a, c[(i + 1) % c.length], false))
      m.face(
        r.map((q): V3 => [q[0], q[1], top - 0.35]),
        ROOF,
        courts.map(c => c.map((q): V3 => [q[0], q[1], top - 0.35])),
      )
      const rim: V2[] = [
        [0, -0.35],
        [0.06, -0.35],
        [0.06, 0.05],
        [-0.4, 0.05],
        [-0.4, -0.35],
      ]
      sweep(m, r, rim, top, RIM, true)
      for (const c of courts) sweep(m, c, rim, top, RIM, true)
      prism(P.hit, r, FOOT, top)
    }
    const COURT1: V2[] = [
        [30.3, 19.9],
        [41.4, 26.5],
        [52.4, 11.5],
        [40.5, 4.4],
      ],
      COURT2: V2[] = [
        [52.9, 34.9],
        [64.4, 42],
        [75.5, 26.5],
        [63.1, 18.1],
      ],
      SHAFT: V2[] = [
        [20.1, 67.7],
        [26.3, 71.5],
        [28.5, 68.2],
        [22.1, 63.7],
      ]
    block(
      [
        [19.7, 52],
        [64.4, 81.7],
        [51, 103],
        [44.6, 103],
        [43.6, 92.5],
        [9.5, 68.9],
      ],
      18.4,
      5,
      [SHAFT],
    )
    block(
      [
        [0.2, 81.4],
        [9.5, 68.9],
        [28.2, 81.8],
        [20.1, 94.5],
      ],
      10.8,
      3,
      [],
      [1],
    )
    block(
      [
        [20.1, 94.5],
        [28.2, 81.8],
        [43.6, 92.5],
      ],
      4.8,
      1,
      [],
      [0, 1],
    )
    block(
      [
        [19, 104.4],
        [36.6, 100.6],
        [37.6, 109],
        [27.4, 110.4],
      ],
      7.6,
      2,
      [],
      [1, 2],
    )
    block(
      [
        [8.6, 20.8],
        [33.4, -16.7],
        [96.4, 25],
        [71.5, 62.8],
      ],
      17.4,
      5,
      [COURT1, COURT2],
    )
    // solar panels and technical boxes, as the aerial picture shows them
    const t = 0.579
    if (fine) {
      // [middle x, middle y, length] of the rows of panels
      for (const [x, y, w] of [
        [49.3, 96.8, 5.8],
        [49.3, 93.8, 5.8],
        [43.6, 89, 3.5],
        [42.9, 86, 10.2],
        [39.1, 83.7, 8],
        [37.6, 81, 3.4],
        [30.9, 80.6, 4.4],
        [29, 77.7, 8],
        [27.5, 75.1, 8],
        [55.1, 80.8, 5.8],
        [47.6, 78.5, 6.9],
        [44.9, 75.9, 11.5],
        [42.7, 73.3, 5.5],
        [18.8, 71.3, 6.9],
        [16.6, 66.2, 5.8],
        [34.9, 71.4, 4.4],
        [35.2, 68.8, 8],
        [32.5, 65.9, 5.8],
        [21.4, 59.9, 10.5],
        [26.5, 62.6, 3.5],
        [20.5, 57.5, 3.4],
      ])
        box(m, [x, y, 18.05], w, 1.9, 0.3, 0, PANEL)
    }
    box(m, [55, 91.5, 18], 2.6, 4.2, 2, 0.1, RIM)
    box(m, [28.9, 7.2, 17], 11.7, 30.6, 2.2, t, RIM)
    box(m, [75.8, 39, 17], 12, 30.3, 1.6, t, RIM)
    box(m, [52.4, 23.2, 17], 10, 30.6, 1.4, t, RIM)
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
