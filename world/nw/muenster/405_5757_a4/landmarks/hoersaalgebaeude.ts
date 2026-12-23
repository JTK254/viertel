import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'

const aggregate: Paint = { mat: 'concrete', tint: '#b5ac9f' },
  white: Paint = { mat: 'concrete', tint: '#e6e5de' },
  edge: Paint = { mat: 'metal', tint: '#e0deda' },
  aluminium: Paint = { mat: 'metal', tint: '#626867' },
  dark: Paint = { mat: 'metal', tint: '#373c3c' },
  felt: Paint = { mat: 'roof-flat', tint: '#464849' }

function extractor() {
  const fan = new Part(),
    m = fan.m
  box(m, [0, 0, -0.05], 1.53, 2.1, 0.38, 0, edge)
  lathe(
    m,
    [0, 0, 0.33],
    [
      [0.67, 0],
      [0.67, 0.24],
      [0.61, 0.24],
      [0.61, 0.13],
      [0, 0.13],
    ],
    24,
    dark,
  )
  lathe(
    m,
    [0, 0, 0.46],
    [
      [0.21, 0],
      [0.18, 0.08],
      [0, 0.08],
    ],
    12,
    aluminium,
  )
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    box(m, [0.394 * Math.cos(a), 0.394 * Math.sin(a), 0.485], 0.427, 0.053, 0.024, a, aluminium)
  }
  return fan
}

export default landmark({
  title: 'Hörsaalgebäude · Schlossplatz 46',
  sources: [
    'Geobasis NRW LoD2, DOP, Schlossplatz 46 (roof, canopies and ventilation plant)',
    'https://kartaview.org/details/4007709/182',
    'https://kartaview.org/details/4007709/184',
    'https://www.uni-muenster.de/Kustodie/kulturatlas/Hoersaalgebaeude.html',
  ],
  at: [43.79, 36.81],
  bearing: 189.68,
  z: 57.1,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    const slab = (x0: number, y0: number, x1: number, y1: number, z: number, h: number, p: Paint) =>
      box(m, [(x0 + x1) / 2, (y0 + y1) / 2, z], x1 - x0, y1 - y0, h, 0, p, true)
    function roof(x: number, y: number, w: number, d: number, z: number) {
      slab(x, y, x + w, y + d, z - 0.18, 0.18, felt)
      for (const i of [0, 1]) {
        const u = x + i * w,
          v = y + i * d
        slab(u - 0.07, y - 0.06, u + 0.07, y + d + 0.06, z - 0.24, 0.41, edge)
        slab(x - 0.055, v - 0.075, x + w + 0.055, v + 0.075, z - 0.23, 0.41, edge)
      }
    }

    // The DTM climbs sharply at each threshold. Give the landings and individual
    // treads a solid top so that a walker follows the steps above the terrain.
    function step(x0: number, y0: number, x1: number, y1: number, z: number, p: Paint = aggregate) {
      slab(x0, y0, x1, y1, -0.8, z + 0.8, p)
      box(out.hit, [(x0 + x1) / 2, (y0 + y1) / 2, -0.8], x1 - x0, y1 - y0, z + 0.8)
    }
    // The white retaining wall follows the raised pavement. The windows are on the courtyard side.
    const W = 27.12,
      D = 27.6,
      E = 44.45,
      S = -20.75
    box(out.hit, [W / 2, D / 2, -1], W, D, 6.09)
    box(out.hit, [(W + E) / 2, (S + D) / 2, -1], E - W, D - S, 10.44)
    const street = wall(out, [0, D], [0, 0], -1, 5.08, aggregate, [], fine)
    street.block(m, 0, -0.9, D, 4.14, -0.02, 0.16, white)
    if (fine) {
      street.block(m, 0, 3.54, D, 3.565, 0.152, 0.168, aluminium)
      for (let i = 1; i < 12; i++) {
        const u = (i * D) / 12
        street.block(m, u - 0.012, 4.14, u + 0.012, 4.99, -0.01, 0.012, aluminium)
        street.block(m, u - 0.009, 0.3, u + 0.009, 4.135, 0.153, 0.17, { mat: 'concrete', tint: '#c5c6c1' })
      }
      out.signs.push({ text: '46', kind: 'letters', at: [-3.34, 4.38, 3.05], bearing: 270, w: 0.51, h: 0.31, fg: '#343739' })
    }

    // A flight from Schlossplatz reaches the high path beside the lower hall.
    for (let i = 0; i < 11; i++) step(-3.13, -5.22 + i * 0.34, -0.03, -4.88 + i * 0.34, 1.15 + i * 0.17)
    step(-3.13, -1.48, -0.035, D, 2.85, white)
    step(-3.31, -1.5, -3.06, D, 3.54, white)
    for (let i = 0; i < 11; i++) step(-3.31, -5.22 + i * 0.34, -3.08, -4.88 + i * 0.34, 1.84 + i * 0.17, white)
    if (fine) {
      slab(-3.34, -1.5, -3.04, D, 3.51, 0.06, edge)
      slab(-3.33, -1.5, -3.3, D, 2.48, 0.027, aluminium)
      for (const i of [0, 5, 10])
        tube(
          m,
          [
            [-0.18, -5.05 + i * 0.34, 1.13 + i * 0.17],
            [-0.18, -5.05 + i * 0.34, 2.1 + i * 0.17],
          ],
          0.034,
          8,
          aluminium,
        )
      tube(
        m,
        [
          [-0.18, -5.34, 2.1],
          [-0.18, -5.05, 2.1],
          [-0.18, -1.65, 3.8],
          [-0.18, -0.12, 3.8],
        ],
        0.046,
        9,
        aluminium,
        true,
      )
    }
    wall(out, [W, D], [0, D], -1, 5.07, aggregate, [], fine)
    roof(0, 0, 20.65, D, 5.09)
    roof(20.78, 0, 6.34, D, 4.74)
    slab(20.63, 0.02, 20.79, D - 0.02, 4.48, 0.57, aggregate)
    if (fine) {
      const fan = extractor()
      for (let i = 0; i < 10; i++) out.put(fan, [22.38, 1.58 + i * 2.27 + (i > 4 ? 2 : 0), 4.74])
      slab(21.54, 11.86, 23.22, 13.63, 4.72, 0.54, aluminium)
      slab(11.62, 13.2, 12.88, 22.29, 5.04, 0.23, aluminium)
      for (let i = 0; i < 8; i++) slab(11.71, 13.31 + i * 1.12, 12.79, 14.36 + i * 1.12, 5.26, 0.11, edge)
    }
    // Dark aluminium frames and paired entrance leaves share the module of the concrete panels.
    const glass = (w: number, h: number, sashes: number, transom: number) =>
      stoneWindow(
        { w, h, sashes, transom, frame: '#414947', fw: 0.081, deep: 0.23, bars: [1, 1], surround: 0, sill: 0, trim: aluminium },
        fine,
      )
    function elevation(a: V2, b: V2, z: number, n: number, sill: number, doors: number[], blank = 0, end = n) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        step = len / n,
        w = step - 0.22,
        h = 3.31 - sill
      const pane = glass(w, h, 2, 0.77),
        high = glass(w, 1.08, 2, 0),
        openings: Opening[] = []
      for (let i = blank; i < n; i++) {
        const u = (i + 0.5) * step
        if (i < end) openings.push({ part: pane, ring: holeOf(w, h), u, v: sill })
        if (z > 6) openings.push({ part: high, ring: holeOf(w, 1.08), u, v: 7.55 })
      }
      const f = wall(out, a, b, -1, z, aggregate, openings, fine)
      f.block(m, 0, 3.34, len, 3.57, -0.03, 0.095, aluminium)
      if (!fine) return
      for (let i = 1; i < n; i++) {
        const u = i * step
        f.block(m, u - 0.014, 3.6, u + 0.014, z - 0.13, -0.02, 0.01, aluminium)
        if (i >= blank && i <= end) f.block(m, u - 0.075, sill, u + 0.075, 3.34, -0.03, 0.09, dark)
      }
      for (const i of doors) {
        const u = (i + 0.5) * step
        f.block(m, u - w / 2, sill - 0.28, u + w / 2, sill, -0.24, 0.15, white)
        f.block(m, u - w / 2, sill, u + w / 2, sill + 0.16, -0.23, -0.145, aluminium)
        for (const x of [u - 0.106, u + 0.106]) f.block(m, x - 0.029, sill + 0.73, x + 0.029, sill + 1.38, -0.24, -0.078, edge)
      }
    }
    elevation([0, 0], [W, 0], 4.74, 11, 0.12, [5, 6, 7], 2, 9)

    step(5, -0.87, 22.3, 0.03, 0.105, white)
    step(5, -1.3, 22.3, -0.87, -0.085)
    step(5, -1.73, 15.2, -1.3, -0.27)
    slab(0, 0, 20.65, 0.21, 4.64, 0.35, aggregate)
    elevation([W, 0], [W, S], 9.44, 9, 2.03, [], 1)
    elevation([W, S], [E, S], 9.44, 7, 1.25, [])
    elevation([E, S], [E, D], 9.44, 20, 0.84, [5, 14], 0, 17)
    elevation([E, D], [W, D], 9.44, 7, 1.87, [])

    for (const i of [5, 14]) {
      const y = S + ((i + 0.5) * (D - S)) / 20
      for (let j = 0; j < 4; j++) step(E + j * 0.4, y - 1.11, E + (j + 1) * 0.4, y + 1.11, 0.84 - j * 0.17, white)
    }
    // Wrap the high north-east corner in a low stepped plinth.
    for (let i = 0; i < 6; i++) step(E, 20.3 + i * 0.55, 46.36, 20.85 + i * 0.55, 1.04 + i * 0.2)
    step(E, 23.6, 46.36, D, 2.04)
    step(W, D, 46.36, 28.28, 1.86)
    for (let i = 0; i < 9; i++) step(W, 28.28 + i * 0.32, 43.65, 28.6 + i * 0.32, 1.67 - i * 0.193)
    step(43.65, 28.28, 46.36, 29.24, 1.84)
    wall(out, [W, D], [W, 0], 4.48, 9.44, aggregate, [], fine)
    roof(W, S, E - W, D - S, 9.44)
    // The high eastern roof edge is a sloping overhang, separate from the lower entrance canopies.
    m.face(
      [
        [E, S - 1.42, 9.53],
        [45.96, S - 1.42, 9.18],
        [45.96, 29.13, 9.18],
        [E, 29.13, 9.53],
      ],
      felt,
    )
    m.face(
      [
        [E, 29.13, 9.42],
        [45.96, 29.13, 9.07],
        [45.96, S - 1.42, 9.07],
        [E, S - 1.42, 9.42],
      ],
      aggregate,
    )
    slab(45.92, S - 1.42, 46, 29.13, 9.03, 0.18, edge)
    for (const y of [S - 1.42, 29.13]) {
      tube(
        m,
        [
          [E, y, 9.48],
          [45.96, y, 9.13],
        ],
        0.088,
        6,
        edge,
        true,
      )
    }
    if (fine) {
      for (let i = 0; i <= 12; i++) {
        const y = S + 0.26 + i * 3.96
        slab(W + 0.11, y, E - 0.11, y + 0.055, 9.43, 0.045, aluminium)
        tube(
          m,
          [
            [E - 0.03, y, 8.94],
            [45.95, y, 9.02],
          ],
          0.075,
          6,
          aluminium,
        )
      }
    }
    slab(25.55, -9.98, W + 0.01, -3.54, -1, 4.46, dark)
    box(out.hit, [26.34, -6.76, -1], 1.58, 6.44, 4.46)

    for (let i = 0; i < 8; i++) step(21.83 + i * 0.33, -10.03, 22.16 + i * 0.33, -3.49, -0.13 + i * 0.17, white)
    step(24.47, -10.03, 25.61, -3.49, 1.06, white)
    if (fine)
      for (const y of [-9.94, -6.76, -3.58]) {
        for (const i of [0, 4, 7])
          tube(
            m,
            [
              [22 + i * 0.33, y, -0.15 + i * 0.17],
              [22 + i * 0.33, y, 0.81 + i * 0.17],
            ],
            0.032,
            8,
            aluminium,
          )
        tube(
          m,
          [
            [21.8, y, 0.81],
            [22, y, 0.81],
            [24.31, y, 2],
            [24.92, y, 2],
          ],
          0.047,
          8,
          aluminium,
          true,
        )
      }
    const lobby = glass(2.94, 2.25, 2, 0.81)
    for (const y of [-8.31, -5.21]) {
      out.put(lobby, [25.27, y, 1.06], -Math.PI / 2)
      if (fine) {
        slab(25.24, y - 1.5, 25.61, y + 1.5, -0.51, 0.8, aluminium)
        for (const p of [y - 1.52, y + 1.52]) slab(25.25, p - 0.05, 25.63, p + 0.05, 0.27, 3.22, dark)
        for (const p of [y - 0.1, y + 0.1]) slab(25.32, p - 0.033, 25.53, p + 0.033, 1.82, 0.72, edge)
      }
    }
    // Set the soffits into the walls and return the fascia at each corner.
    slab(23.94, -22.2, W + 0.03, 0, 3.55, 0.29, white)
    slab(W, -22.19, 45.95, S + 0.02, 3.56, 0.29, white)
    slab(17, D - 0.025, 45.95, 29.14, 3.55, 0.29, white)
    slab(23.9, -22.23, 24.02, 0, 3.54, 0.38, edge)
    slab(23.91, -22.24, 45.98, -22.15, 3.55, 0.37, edge)
    slab(16.97, 29.09, 45.98, 29.18, 3.55, 0.37, edge)
    const pier = new Part()
    box(pier.m, [0, 0, -1], 0.19, 0.19, 4.58, 0, aluminium)
    box(pier.hit, [0, 0, -1], 0.19, 0.19, 4.58)
    if (fine) box(pier.m, [0, 0, 3.38], 0.32, 0.32, 0.18, 0, dark)
    for (const y of [-21.43, -16.57, -11.71, -1.99]) out.put(pier, [24.63, y, 0])
    for (const x of [28.58, 34.03, 39.48, 44.93]) {
      out.put(pier, [x, -21.43, 0])
      out.put(pier, [x, 28.46, 0])
    }
    if (fine) {
      out.signs.push({ text: 'Hörsäle', at: [16, -0.018, 3.99], bearing: 180, kind: 'letters', w: 2.45, h: 0.46, fg: '#313936' })
      for (let i = 0; i < 4; i++) slab(24.61, -18.95 + 5 * i, 26.67, -18.8 + 5 * i, 3.48, 0.08, edge)
    }
    return out
  },
})
