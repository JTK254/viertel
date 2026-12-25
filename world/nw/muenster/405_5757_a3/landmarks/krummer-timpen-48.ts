import { band, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'
import { grid, hips, pipe, ridge, shed, windows, type Span } from './fassade.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#785540' },
  DARK: Paint = { mat: 'brick-fine', tint: '#684634' },
  STONE: Paint = { mat: 'stone', tint: '#a89e8b' },
  TILE: Paint = { mat: 'roof-tile', tint: '#9c4e37' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#474c52' },
  WHITE: Paint = { mat: 'paint', tint: '#e8e8e3' },
  ZINC: Paint = { mat: 'metal', tint: '#6d6a66' }

const NE: V2 = [126.46, 168.96],
  NW: V2 = [107.45, 175.22],
  W: V2 = [103.63, 163.81],
  IN: V2 = [111.25, 161.2],
  SW: V2 = [107.27, 149.57],
  SE: V2 = [118.85, 146.18],
  outline: V2[] = [NE, NW, W, IN, SW, SE],
  TOP = 9.6,
  P: V3 = [118.78, 165, 16.65],
  RW: V3 = [105.54, 169.52, 16.6],
  RS: V3 = [113.06, 147.88, 16.6]
/** Height of the roof, metres behind the front wall. */
const roof = (d: number) => 9.86 + 1.125 * d
const FLOORS: V2[] = [
  [1.42, 2.84],
  [4.34, 5.72],
  [7.2, 8.56],
]

export default landmark({
  title: 'Corner of Universitätsstraße and Krummer Timpen',
  sources: ['Geobasis NRW LoD2, DENW49AL00009OPU', 'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_(16132366637).jpg'],
  at: [0, 0],
  bearing: 180,
  z: 55.65,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = windows(fine, {
        sashes: 1,
        bars: [1, 1],
        transom: 0,
        surround: 0,
        sill: 0,
        fw: 0.085,
        deep: 0.09,
        frame: '#eeeee9',
        trim: BRICK,
        room: 'home',
      }),
      two = { sashes: 2 },
      framed = { sashes: 2, trim: STONE, deep: 0.05 }
    prism(out.hit, outline, -1, TOP)

    // Universitätsstraße, u from the corner.
    const north: Opening[] = []
    for (const [u0, u1, k] of [
      [2.24, 3.41, 2],
      [5.13, 6.3, 2],
      [8.02, 9.05, 2],
      [10.55, 11.5, 2],
      [10.55, 11.55, 1],
    ] as const)
      north.push(win([u0, u1, ...FLOORS[k]]))
    for (const [u0, u1] of [
      [2.13, 3.79],
      [5.15, 6.5],
      [7.92, 9.4],
    ])
      north.push(win([u0, u1, ...FLOORS[0]], two))
    for (const f of FLOORS)
      for (const [u0, u1] of [
        [13.66, 15.62],
        [16.86, 18.78],
      ])
        north.push(win([u0, u1, ...f], two))
    // One wide opening holds the three tall panes of the first floor.
    for (const [u0, u1] of [
      [2.46, 4.58],
      [4.84, 6.94],
      [7.2, 9.14],
    ])
      north.push(win([u0, u1, 4.28, 5.86], framed))
    const door: Opening = {
      u: 11.16,
      v: 0.1,
      part: new Part(),
      ring: (f, u, v) => [f.at(u - 0.82, v), f.at(u + 0.82, v), f.at(u + 0.82, v + 2.75), f.at(u - 0.82, v + 2.75)],
    }
    if (fine) north.push(door)
    const n = wall(out, NE, NW, -1, TOP, BRICK, north, fine)
    for (const [u0, u1] of [
      [2.46, 4.58],
      [4.84, 6.94],
      [7.2, 9.14],
    ])
      n.block(m, u0, 3.62, u1, 4.26, 0, 0.03, WHITE)
    for (const u of [2.33, 4.71, 7.07, 9.27]) n.block(m, u - 0.13, 3.5, u + 0.13, 6.02, 0, 0.15, STONE)
    n.block(m, 2.2, 5.86, 9.4, 6.06, 0, 0.17, STONE)
    n.block(m, 2.2, 3.46, 9.4, 3.62, 0, 0.19, STONE)
    if (fine) {
      // Doorway: a stone frame, and a niche lined with pale slabs in front of the door.
      const [a, b, c, d] = [
        [10.34, 0.1],
        [11.98, 0.1],
        [11.98, 2.85],
        [10.34, 2.85],
      ]
      const q = (p: number[], k: number) => n.at(p[0], p[1], k)
      m.paint({ mat: 'stone', tint: '#b3a78e' })
      for (const [s, t] of [
        [a, b],
        [b, c],
        [c, d],
        [d, a],
      ])
        m.face([q(s, 0), q(t, 0), q(t, -0.75), q(s, -0.75)])
      m.face([q(a, -0.75), q(b, -0.75), q(c, -0.75), q(d, -0.75)], { mat: 'wood', tint: '#5b4532' })
      n.block(m, 10.52, 0.35, 11.8, 2.6, -0.75, -0.7, { mat: 'metal', tint: '#77808a' })
      const face = new Face(n.at(11.16, 0.1), n.n)
      band(m, face, 1.64, 2.75, 0, 0.2, 0.12, STONE)
      n.block(m, 12.3, 1.55, 12.62, 2.7, 0, 0.03, WHITE)
      n.block(m, 10.2, -0.3, 12.12, 0.1, 0, 0.35, STONE)
    }

    // Krummer Timpen, u from the southern end.
    const cols: V2[] = [
        [1.35, 2.62],
        [3.78, 5.1],
        [6.4, 7.7],
        [9.05, 10.4],
        [11.8, 13.15],
        [14.5, 15.92],
      ],
      east = grid(cols, FLOORS).map(s => win(s))
    for (const [v0, v1] of [
      [1.36, 2.96],
      [4.26, 5.84],
      [7.14, 8.74],
    ])
      east.push(win([19.46, 21.9, v0, v1], framed))
    const e = wall(out, SE, NE, -1, TOP, BRICK, east, fine)
    if (fine) {
      for (const [v0, v1] of [
        [1.36, 2.96],
        [4.26, 5.84],
        [7.14, 8.74],
      ]) {
        band(m, new Face(e.at(20.68, v0), e.n), 2.44, v1 - v0, 0, 0.24, 0.12, STONE)
        e.block(m, 19.22, v0 - 0.2, 22.14, v0, 0, 0.17, STONE)
      }
      // Bricks on edge above and below each row of windows.
      for (const [v0, v1] of FLOORS) {
        for (const [u0, u1] of cols) e.block(m, u0 - 0.06, v0 - 0.09, u1 + 0.06, v0, 0, 0.05, DARK)
        e.block(m, 0.4, v1 + 0.02, 17, v1 + 0.1, 0, 0.035, DARK)
      }
      e.block(m, 17, -1, 17.09, TOP, 0, 0.05, DARK)
      for (const h of north) if (h !== door && h.v !== 4.28) n.block(m, h.u - 0.75, h.v - 0.09, h.u + 0.75, h.v, 0, 0.045, DARK)
      pipe(m, n, 0.95, -0.4, 9.3, ZINC)
      pipe(m, n, 19.85, -0.4, 9.3, ZINC)
      pipe(m, e, 0.12, -0.4, 9.3, ZINC)
    }
    // Garden side: three rows, simply spaced.
    for (const [a, b, k] of [
      [W, IN, 3],
      [IN, SW, 4],
    ] as const) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1])
      wall(
        out,
        a,
        b,
        -1,
        TOP,
        BRICK,
        grid(
          Array.from({ length: k }, (_, i): V2 => [((i + 0.5) * L) / k - 0.65, ((i + 0.5) * L) / k + 0.65]),
          FLOORS,
        ).map(s => win(s, two)),
        fine,
      )
    }
    for (const [a, b] of [
      [NW, W],
      [SW, SE],
    ] as const)
      wall(out, a, b, -1, TOP, BRICK, [], fine)
    m.face([[...NW, TOP], [...W, TOP], RW], BRICK)
    m.face([[...SW, TOP], [...SE, TOP], RS], BRICK)

    // Roof: two slopes meet in the hip above the corner. The ends lean on the neighbours, so the eave does not run round them.
    const out2 = (p: V2, a: V2, d: number): V2 => [p[0] + a[0] * d, p[1] + a[1] * d],
      nn: V2 = [n.n[0], n.n[1]],
      en: V2 = [e.n[0], e.n[1]],
      O = 0.45,
      E = roof(-O),
      corner: V3 = [NE[0] + (nn[0] + en[0]) * O, NE[1] + (nn[1] + en[1]) * O, E],
      eave: V3[] = [
        corner,
        [...out2(NW, nn, O), E],
        [...out2(W, nn, -O), E],
        [...IN, roof(0)],
        [...out2(SW, en, -O), E],
        [...out2(SE, en, O), E],
      ]
    hips(m, eave, [P, RW, RW, P, RS, RS], TILE, [1, 4])
    for (const [a, b] of [
      [eave[5], corner],
      [corner, eave[1]],
    ] as const) {
      const f = a === corner ? n : e,
        lift = (p: V3, z: number): V3 => [p[0], p[1], p[2] + z],
        back = (p: V3): V3 => [p[0] - f.n[0] * O, p[1] - f.n[1] * O, TOP - 0.02]
      m.face([back(a), back(b), b, a].reverse(), { mat: 'wood', tint: '#5a4a3e' })
      if (fine) tube(m, [lift(a, -0.02), lift(b, -0.02)], 0.08, 8, ZINC, true)
    }
    ridge(m, [RW, P, RS], TILE)
    ridge(m, [corner, P], TILE, 0.11)

    // Slate-hung dormers in two rows, with white boards over the panes.
    const dormer = (f: Face, u0: number, u1: number, back: number, v0: number, lights: V2[], h: number, head: number) => {
      const v1 = v0 + h,
        list = lights.map(([a, b]) => win([u0 + a, u0 + b, v0 + 0.1, v1], { deep: 0.06 }))
      shed(
        out,
        f,
        {
          span: [u0, u1, v0, v1 + head],
          back,
          roof,
          rise: 0.33,
          openings: list,
          front: SLATE,
          cheek: SLATE,
          top: TILE,
          edge: ZINC,
          over: 0.32,
        },
        fine,
      )
      if (head > 0.3) for (const [a, b] of lights) f.block(m, u0 + a, v1 + 0.06, u0 + b, v1 + head - 0.08, -back, 0.03 - back, WHITE)
    }
    const lights = (w: number, l: readonly number[], g = 0.13): V2[] => {
      // l groups panes: [2, 2] are two pairs with a broader post between them
      const count = l.reduce((a, b) => a + b, 0),
        post = 0.34,
        pane = (w - 2 * g - (l.length - 1) * post - (count - l.length) * 0.1) / count,
        r: V2[] = []
      let u = g
      for (const k of l) {
        for (let i = 0; i < k; i++) {
          r.push([u, u + pane])
          u += pane + 0.1
        }
        u += post - 0.1
      }
      return r
    }
    dormer(n, 4.25, 6.9, 0.2, 10.1, lights(2.65, [2]), 1.24, 0.72)
    dormer(n, 8.95, 12.6, 0.2, 10.1, lights(3.65, [2, 2]), 1.24, 0.72)
    dormer(n, 14.3, 17.9, 0.2, 10.1, lights(3.6, [2, 2]), 1.24, 0.72)
    dormer(n, 8.8, 11.7, 2.45, 12.45, lights(2.9, [3]), 1.5, 0.3)
    dormer(n, 14.5, 17.4, 2.45, 12.45, lights(2.9, [2, 2]), 1.5, 0.3)
    dormer(e, 0.9, 6, 0.2, 10.1, lights(5.1, [3, 2]), 1.24, 0.72)
    dormer(e, 9.4, 14.8, 0.2, 10.1, lights(5.4, [3, 2]), 1.24, 0.72)
    dormer(e, 16.8, 20.1, 0.2, 10.1, lights(3.3, [3]), 1.24, 0.72)
    dormer(e, 0.8, 5.5, 2.45, 12.45, lights(4.7, [2, 2]), 1.5, 0.3)
    dormer(e, 9.7, 14.4, 2.45, 12.45, lights(4.7, [2, 2]), 1.5, 0.3)
    for (const [f, u, d, w] of [
      [n, 7.5, 5.4, 0.85],
      [n, 15.4, 5.6, 0.9],
      [e, 17.6, 4.7, 1],
      [e, 6.6, 5.8, 0.9],
    ] as const) {
      const [x, y] = f.at(u, 0, -d)
      box(m, [x, y, 14], w, 0.55, 3, Math.atan2(f.t[1], f.t[0]), { mat: 'brick-fine', tint: '#7c5643' })
      if (fine) box(m, [x, y, 17], w + 0.1, 0.65, 0.12, Math.atan2(f.t[1], f.t[0]), { mat: 'concrete', tint: '#8c8379' })
    }
    return out
  },
})
