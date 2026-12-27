// Landsbergsche Kurie, today the Geomuseum: the main block at the back of the court, its
// pediment and double stair, and the railings on Pferdegasse. The survey keeps the wings; it
// draws the main eaves at the height of theirs, about three metres lower than they are.
import { band, holeOf, IRON, relief, stoneWindow, volute, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick-fine', tint: '#73503f' },
  stone: Paint = { mat: 'stone', tint: '#c3b18b' },
  sand: Paint = { mat: 'ashlar', tint: '#b19c78' },
  tile: Paint = { mat: 'roof-tile', tint: '#843b1a' },
  zinc: Paint = { mat: 'metal', tint: '#6f7475' },
  iron: Paint = { mat: 'metal', tint: '#23262a' }
const EAVE = 10,
  RIDGE = 16.63

export default landmark({
  title: 'Landsbergsche Kurie',
  sources: [
    'Geobasis NRW LoD2 and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Blick_auf_das_Geomuseum_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Jesuitengang-Geologisch-Paläantologisches_Museum_DSC4077.jpg',
  ],
  at: [157.7, 151.9],
  bearing: 94.76,
  z: 59.2,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = (w: number, h: number, bars: [number, number] = [2, 4]) => {
        const part = stoneWindow(
          {
            w,
            h,
            sashes: 2,
            bars: [bars[0] - 1 || 1, bars[1]],
            transom: 0.68,
            frame: '#efede4',
            fw: 0.06,
            deep: 0.13,
            trim: stone,
            surround: 0.17,
            proud: 0.035,
            room: 'hall',
          },
          fine,
        )
        return (u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h) })
      },
      hi = win(1.2, 2.1),
      hiN = win(0.86, 2.1),
      hiW = win(1.35, 2.1),
      lo = win(1.2, 2.34)
    const W0 = -16.4,
      W1 = 16.6,
      Y0 = 0.2,
      Y1 = 12.3
    // Court front: two outer axes on each side and three in the projecting middle.
    const f = wall(
      out,
      [W0, Y0],
      [W1, Y0],
      -0.9,
      EAVE,
      brick,
      [-8.1, -5.2, 4.2, 7.15].flatMap(x => [hi(x - W0, 6.95), lo(x - W0, 2.33)]),
      fine,
    )
    const a = -4.15,
      b = 3.15,
      c = (a + b) / 2
    const mid = wall(
      out,
      [a, 0],
      [b, 0],
      -0.9,
      EAVE,
      brick,
      [hiN(-2.47 - a, 6.95), hiW(-0.5 - a, 6.95), hiN(1.43 - a, 6.95), lo(-2.5 - a, 2.33), lo(1.45 - a, 2.33)],
      fine,
    )
    for (const x of [a, b]) box(m, [x + (x < 0 ? 0.01 : -0.01), 0.1, -0.9], 0.02, 0.2, EAVE + 0.9, 0, brick)
    wall(
      out,
      [W1, Y0],
      [W1, Y1],
      -0.9,
      EAVE,
      brick,
      [3.2, 6.1, 9].flatMap(u => [hi(u, 6.95), lo(u, 2.33)]),
      fine,
    )
    wall(
      out,
      [W1, Y1],
      [W0, Y1],
      -0.9,
      EAVE,
      brick,
      [10.4, 13.6, 16.8, 20, 23.2].flatMap(u => [hi(u, 6.95), lo(u, 2.33)]),
      fine,
    )
    wall(
      out,
      [W0, Y1],
      [W0, Y0],
      -0.9,
      EAVE,
      brick,
      [3.2, 6.1, 9].flatMap(u => [hi(u, 6.95), lo(u, 2.33)]),
      fine,
    )
    // Two shallow bays on the garden side carry small hips of their own.
    const bays: [number, number][] = [
      [W0 - 0.2, -8.2],
      [8.5, W1 + 0.1],
    ]
    for (const [p, q] of bays) {
      const l = q - p
      wall(out, [q, Y1], [q, 14.2], -0.9, EAVE, brick, [], fine)
      wall(
        out,
        [q, 14.2],
        [p, 14.2],
        -0.9,
        EAVE,
        brick,
        [1.8, l / 2, l - 1.8].flatMap(u => [hi(u, 6.95), lo(u, 2.33)]),
        fine,
      )
      wall(out, [p, 14.2], [p, Y1], -0.9, EAVE, brick, [], fine)
      if (fine)
        sweep(
          m,
          [
            [q, Y1],
            [q, 14.2],
            [p, 14.2],
            [p, Y1],
          ],
          [
            [0, -1.95],
            [0.08, -1.95],
            [0.08, 0.05],
            [0.12, 0.15],
            [0, 0.15],
          ],
          1.05,
          sand,
        )
      const x = (p + q) / 2,
        z = 14.35,
        tip: V3 = [x, 10.1, z],
        into: V3 = [x, 6.9, z],
        P: V3 = [p - 0.4, 14.6, EAVE],
        Q: V3 = [q + 0.4, 14.6, EAVE]
      m.face([Q, P, tip], tile)
      m.face([P, [p - 0.4, 11.5, EAVE], into, tip], tile)
      m.face([[q + 0.4, 11.5, EAVE], Q, tip, into], tile)
      box(out.hit, [x, 13.2, -0.9], l, 2, EAVE + 0.9)
    }
    box(out.hit, [0.1, 6.25, -0.9], W1 - W0, Y1 - Y0, EAVE + 0.9)
    const outline: V2[] = [
      [W0, Y0],
      [W1, Y0],
      [W1, Y1],
      [W0, Y1],
    ]
    if (fine) {
      sweep(
        m,
        outline,
        [
          [0, -1.95],
          [0.08, -1.95],
          [0.08, 0.05],
          [0.12, 0.15],
          [0, 0.15],
        ],
        1.05,
        sand,
        true,
      )
      sweep(
        m,
        outline,
        [
          [0, -0.32],
          [0.1, -0.3],
          [0.14, -0.14],
          [0.36, -0.06],
          [0.42, 0.04],
          [0, 0.04],
        ],
        EAVE,
        stone,
        true,
      )
      mid.block(m, 0, -0.9, b - a, 1.12, -0.02, 0.08, sand)
      // Cellar windows in the plinth, in pairs under the axes
      for (const x of [-8.1, -5.2, 4.2, 7.15])
        for (const s of [-0.34, 0.34]) {
          f.panel(m, x - W0 + s - 0.24, 0.3, x - W0 + s + 0.24, 0.74, 0.095, { mat: 'paint', tint: '#23272a' })
          band(m, new Face([x + s, Y0 - 0.08, 0.3], [0, -1, 0]), 0.48, 0.44, 0, 0.05, 0.03, { mat: 'paint', tint: '#d8d6cc' })
        }
      // Corner stones
      for (const [x, s] of [
        [W0, 1],
        [W1, -1],
      ] as const)
        for (let i = 0; i < 20; i++)
          f.block(
            m,
            x - W0 + (s > 0 ? 0 : -(i % 2 ? 0.42 : 0.66)),
            1.2 + i * 0.44,
            x - W0 + (s > 0 ? (i % 2 ? 0.42 : 0.66) : 0),
            1.6 + i * 0.44,
            0,
            0.05,
            stone,
          )
      for (const u of [a - 0.22 - W0, b + 0.22 - W0]) tube(m, [f.at(u, 0, 0.12), f.at(u, EAVE - 0.2, 0.12)], 0.055, 8, zinc)
    }
    // Entablature and pediment
    const g = mid
    g.block(m, -0.3, EAVE - 0.36, b - a + 0.3, EAVE + 0.72, -0.3, 0.3, stone)
    g.block(m, -0.42, EAVE + 0.72, b - a + 0.42, EAVE + 0.88, -0.3, 0.48, stone)
    const ped = (u: number, z: number, d: number) => g.at(u, EAVE + z, d),
      w = b - a
    m.face([ped(-0.3, 0.88, 0.24), ped(w + 0.3, 0.88, 0.24), ped(w / 2, 2.55, 0.24)], stone)
    for (const s of [-1, 1]) {
      const e: V3 = ped(w / 2 + s * (w / 2 + 0.4), 0.94, 0.32),
        t: V3 = ped(w / 2, 2.62, 0.32)
      tube(m, [e, t], 0.12, 6, stone)
      const back: V3 = [c, 4.6, EAVE + 2.66],
        foot: V3 = [c + s * (w / 2 + 0.45), 0.4, EAVE + 0.9],
        ridge: V3 = [c, -0.36, EAVE + 2.72],
        edge: V3 = [c + s * (w / 2 + 0.45), -0.46, EAVE + 0.92]
      m.face(s > 0 ? [edge, foot, back, ridge] : [ridge, back, foot, edge], zinc)
    }
    if (fine) {
      const field = new Face([a, -0.24, 0], [0, -1, 0])
      relief(m, field, w / 2, EAVE + 1.42, 2.5, 0.8, { depth: 0.13, seed: 4, p: stone })
      for (const s of [-1, 1]) relief(m, field, w / 2 + s * 2, EAVE + 1.16, 1.3, 0.42, { depth: 0.1, seed: 6 + s, p: stone })
      g.block(m, 1.5, EAVE + 0.2, w - 1.5, EAVE + 0.5, 0.3, 0.33, sand)
    }
    // Doorway: stone frame, broken crest, and a flight of steps from either side.
    const D = c
    g.panel(m, D - a - 0.6, 1.5, D - a + 0.6, 4, 0.02, { mat: 'wood', tint: '#352a24' })
    if (fine) {
      const u = D - a
      for (const s of [-1, 1]) {
        g.block(m, u + s * 0.86 - 0.24, 1.5, u + s * 0.86 + 0.24, 4.35, 0, 0.13, stone)
        g.block(m, u + s * 0.92 - 0.14, 1.75, u + s * 0.92 + 0.14, 4.1, 0.13, 0.22, stone)
        volute(m, g.at(u + s * 0.62, 5.02, 0.14), [0, -1, 0], 0.26, 0.16)
      }
      g.block(m, u - 1.12, 4.0, u + 1.12, 4.42, 0, 0.18, stone)
      g.block(m, u - 1.22, 4.42, u + 1.22, 4.56, 0, 0.32, stone)
      relief(m, g, u, 5.05, 1.7, 0.95, { depth: 0.16, seed: 9, p: stone })
      for (let i = 0; i < 3; i++) g.block(m, u - 0.6, 1.5 + i * 0.8, u + 0.6, 1.54 + i * 0.8, 0.02, 0.035, IRON)
    }
    const land = 1.5,
      run = 2.2,
      n = 9
    box(m, [D, -0.75, -0.9], 2.4, 1.5, land + 0.9, 0, sand)
    box(out.hit, [D, -0.75, -0.9], 2.4, 1.5, land + 0.9)
    for (const s of [-1, 1]) {
      for (let i = 0; i < n; i++)
        box(m, [D + s * (1.2 + (i + 0.5) * (run / n)), -0.7, -0.9], run / n + 0.005, 1.3, land + 0.9 - ((i + 1) * land) / (n + 1), 0, sand)
      const x0 = D + s * 1.2,
        x1 = D + s * (1.2 + run)
      const ramp: V3[] = [
        [x0, -1.35, land],
        [x1, -1.35, 0.02],
        [x1, -0.02, 0.02],
        [x0, -0.02, land],
      ]
      out.hit.face(s > 0 ? ramp : [...ramp].reverse())
      if (!fine) continue
      tube(
        m,
        [
          [D, -1.42, land + 0.95],
          [x0, -1.42, land + 0.95],
          [x1, -1.42, 0.95],
        ],
        0.028,
        7,
        iron,
      )
      for (let i = 0; i <= 18; i++) {
        const t = i / 18,
          x = D + s * (1.2 + run) * t,
          h = Math.abs(x - D) < 1.2 ? land : land * (1 - (Math.abs(x - D) - 1.2) / run)
        tube(
          m,
          [
            [x, -1.42, h - 0.05],
            [x, -1.42, h + 0.95],
          ],
          0.012,
          5,
          iron,
        )
      }
    }

    // Hipped roof
    const o = 0.45,
      E: V3[] = [
        [W0 - o, Y0 - o, EAVE],
        [W1 + o, Y0 - o, EAVE],
        [W1 + o, Y1 + o, EAVE],
        [W0 - o, Y1 + o, EAVE],
      ],
      r0: V3 = [-11.7, 6.3, RIDGE],
      r1: V3 = [11.9, 6.3, RIDGE]
    m.face([E[0], E[1], r1, r0], tile)
    m.face([E[1], E[2], r1], tile)
    m.face([E[2], E[3], r0, r1], tile)
    m.face([E[3], E[0], r0], tile)
    if (fine)
      for (const [p, q] of [
        [E[0], r0],
        [E[3], r0],
        [E[1], r1],
        [E[2], r1],
        [r0, r1],
      ])
        tube(m, [p, q], 0.1, 7, tile)
    for (const x of [-9.9, 9.1]) {
      box(m, [x, 6.3, RIDGE - 0.6], 0.95, 0.75, 1.7, 0, { mat: 'brick', tint: '#6d4639' })
      box(m, [x, 6.3, RIDGE + 1.1], 1.1, 0.9, 0.1, 0, zinc, true)
      if (fine) box(m, [x, 6.3, RIDGE + 1.32], 1, 0.75, 0.05, 0, zinc, true)
    }
    const slope = (RIDGE - EAVE) / (6.3 - Y0 + o)
    // Six small hatches towards the court, eight shed dormers towards the garden.
    for (const x of [-10.5, -8, -5.3, 4.2, 6.8, 9.4]) {
      const z = EAVE + 1.9,
        y = Y0 - o + 1.9 / slope
      box(m, [x, y + 0.12, z - 0.12], 0.5, 0.5, 0.52, 0, zinc)
      new Face([x, y - 0.14, z], [0, -1, 0]).panel(m, -0.17, 0, 0.17, 0.32, 0.005, { mat: 'paint', tint: '#2b3034' })
    }
    const glaze = stoneWindow(
      {
        w: 0.95,
        h: 1.05,
        sashes: 2,
        bars: [1, 2],
        transom: 0,
        frame: '#efede4',
        surround: 0.12,
        trim: { mat: 'paint', tint: '#dedbd0' },
        deep: 0.08,
        sill: 0,
      },
      fine,
    )
    for (let i = 0; i < 8; i++) {
      const x = -6.8 + i * 2.1,
        z = EAVE + 1.1,
        y = Y1 + o - 1.1 / slope
      box(m, [x, y - 1.3, z - 0.3], 1.3, 2.4, 1.55, 0, zinc)
      out.on(new Face([x, y - 0.1, z], [0, 1, 0]), glaze, 0, 0, 0.01)
      box(m, [x, y - 1.2, z + 1.25], 1.55, 2.75, 0.09, 0, zinc, true)
    }

    // Railings on Pferdegasse, in the same frame: a low sandstone wall, two iron gate posts, open leaves.
    const T = (94.76 * Math.PI) / 180,
      local = (x: number, y: number): V2 => {
        const dx = x - 157.7,
          dy = y - 151.9
        return [-dx * Math.cos(T) + dy * Math.sin(T), -dx * Math.sin(T) - dy * Math.cos(T)]
      }
    // One more dormer on each garden bay, two roof windows in the south hip (aerial picture).
    for (const x of [-12.4, 12.55]) {
      const z = EAVE + 1.3,
        y = 14.6 - 1.3 / 0.967
      box(m, [x, y - 1, z - 0.3], 1.3, 1.9, 1.5, 0, zinc)
      out.on(new Face([x, y - 0.05, z], [0, 1, 0]), glaze, 0, 0, 0.01)
      box(m, [x, y - 0.95, z + 1.2], 1.55, 2.2, 0.09, 0, zinc, true)
    }
    const run2 = -11.7 - (W0 - o),
      hip = (t: number, y: number, up: number): V3 => [W0 - o + run2 * t - up, y, EAVE + (RIDGE - EAVE) * t + up * 0.8]
    for (const y of [4.9, 7.7]) {
      const q: V3[] = [hip(0.32, y + 0.45, 0.05), hip(0.32, y - 0.45, 0.05), hip(0.5, y - 0.45, 0.05), hip(0.5, y + 0.45, 0.05)]
      m.face(q, { mat: 'paint', tint: '#5d6a70' })
      if (fine) for (let i = 0; i < 4; i++) tube(m, [q[i], q[(i + 1) % 4]], 0.045, 5, zinc)
    }
    // The wings' chimneys, on their ridges.
    for (const [x, y] of [
      [171.2, 138.5],
      [173.6, 163.4],
    ]) {
      const c = local(x, y)
      box(m, [c[0], c[1], 9.2], 0.62, 0.95, 2.6, 0, { mat: 'brick', tint: '#5f4035' })
      box(m, [c[0], c[1], 11.8], 0.78, 1.1, 0.12, 0, zinc, true)
    }
    const pieces: [V2, V2, number, number][] = [
      [local(184.1, 142.7), local(184.75, 147.3), 0.45, 2.65],
      [local(185.65, 151), local(186.7, 155.6), 0.55, 2.78],
    ]
    for (const [p, q, h, t] of pieces) {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        A: V2 = p[0] < q[0] ? p : q,
        B: V2 = p[0] < q[0] ? q : p,
        k = new Face([A[0], A[1], 0], [(B[1] - A[1]) / l, (A[0] - B[0]) / l, 0])
      k.block(m, 0, -1.4, l, h, -0.42, 0, sand)
      k.block(m, -0.03, h, l + 0.03, h + 0.12, -0.48, 0.06, stone)
      prism(
        out.hit,
        [
          [k.at(0, 0)[0], k.at(0, 0)[1]],
          [k.at(l, 0)[0], k.at(l, 0)[1]],
          [k.at(l, 0, -0.42)[0], k.at(l, 0, -0.42)[1]],
          [k.at(0, 0, -0.42)[0], k.at(0, 0, -0.42)[1]],
        ],
        -1.4,
        t,
      )
      if (!fine) continue
      for (const z of [h + 0.26, t - 0.42, t - 0.14]) tube(m, [k.at(0, z, -0.2), k.at(l, z, -0.2)], 0.022, 5, iron)
      const bars = Math.round(l / 0.13)
      for (let i = 1; i < bars; i++) tube(m, [k.at((i * l) / bars, h + 0.1, -0.2), k.at((i * l) / bars, t, -0.2)], 0.011, 4, iron)
    }
    const posts: V2[] = [local(184.75, 147.35), local(185.65, 150.95)]
    posts.forEach((p, i) => {
      box(m, [p[0], p[1] + 0.2, -1.2], 0.16, 0.16, 4, 0, iron)
      box(m, [p[0] + (i ? -0.05 : 0.05), p[1] - 0.1, -1.2], 0.3, 0.3, 1, 0, stone)
      box(out.hit, [p[0], p[1] + 0.2, -1.2], 0.2, 0.2, 4)
      if (!fine) return
      // the leaves stand open towards the court
      const s = i ? 1 : -1,
        inner = (d: number, z: number): V3 => [p[0] + (i ? 0.04 : 0.2) * d, p[1] + 0.2 + d, z]
      for (const z of [-0.35, 0.8, 2.35]) tube(m, [inner(0, z), inner(1.75, z)], 0.024, 5, iron)
      for (let j = 0; j <= 12; j++) tube(m, [inner(j * 0.145, -0.4), inner(j * 0.145, 2.62)], 0.012, 4, iron)
    })
    return out
  },
})
