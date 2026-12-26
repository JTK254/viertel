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
        [31, 20],
        [40, 26.5],
        [53, 6.8],
        [44, 0.6],
      ],
      COURT2: V2[] = [
        [54, 36.5],
        [62.2, 42.3],
        [75, 24.6],
        [66.6, 18.6],
      ]
    block(
      [
        [20, 50.8],
        [65, 81.5],
        [51.5, 103],
        [43.4, 103],
        [42, 92],
        [4.5, 67],
      ],
      18.4,
      5,
    )
    block(
      [
        [0.5, 72.5],
        [4.5, 67],
        [29, 83.3],
        [24.5, 92.5],
        [18.5, 95.2],
        [0.5, 84],
      ],
      10.8,
      3,
      [],
      [1],
    )
    block(
      [
        [22.8, 93.6],
        [29, 83.3],
        [42, 92],
        [43.2, 99],
        [36.8, 100.4],
      ],
      4.8,
      1,
      [],
      [0, 1, 2],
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
        [9, 21.8],
        [43, -8],
        [97, 26.6],
        [71.5, 63.5],
      ],
      17.4,
      5,
      [COURT1, COURT2],
    )
    // solar panels and technical boxes, as the aerial picture shows them
    const t = 0.6
    if (fine) {
      for (const [x, y, z] of [
        [49.5, 96.5, 18.05],
        [49.5, 93.8, 18.05],
        [45, 84.5, 18.05],
        [56, 85.5, 18.05],
        [31, 74, 18.05],
        [29.5, 71.5, 18.05],
        [39.5, 81.5, 18.05],
        [38, 79, 18.05],
        [45, 74.5, 18.05],
        [20, 67.5, 18.05],
        [22, 63, 18.05],
        [24, 59.5, 18.05],
        [35, 67, 18.05],
      ])
        for (const d of [0, 1.25, 2.5]) box(m, [x + d * 0.56, y - d * 0.83, z], 5.6, 1, 0.3, t, PANEL)
    }
    box(m, [55, 91.5, 18], 2.6, 4.2, 2, 0.1, RIM)
    box(m, [31.8, 10, 17], 5, 14, 2.2, t, RIM)
    box(m, [80, 43, 17], 9, 16, 1.6, t, RIM)
    box(m, [51, 22, 17], 9, 18, 1.4, t, RIM)
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
