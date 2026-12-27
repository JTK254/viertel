// The lecture halls of the university: a low block without windows on the square and behind it a tall one, glazed above a gallery that
// runs round it. Its parapet of exposed aggregate has one slit for every window. The low block, its stairs and the south side come from the
// aerial picture and from Schlossplatz; the north and east side from thirteen photos taken in the Bäckergasse, their heights from the laser
// model of the surface: yard 56.7, floor of the gallery 60.6, its parapet 61.6, roof 66.6 m above the sea. The west and south side of the
// tall hall cannot be seen in any free photo.
import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { line, rect } from './fronts.ts'
import { flip } from './gasse.ts'

const aggregate: Paint = { mat: 'roof-flat', tint: '#a29b8f', uv: 1.6 },
  /** The parapet has gone darker than the band under the roof. */
  parapet: Paint = { mat: 'roof-flat', tint: '#7f7b73', uv: 1.6 },
  render: Paint = { mat: 'plaster', tint: '#d4d7da' },
  casing: Paint = { mat: 'paint', tint: '#d3d6d6' },
  fin: Paint = { mat: 'paint', tint: '#b9bdbd' },
  brown: Paint = { mat: 'paint', tint: '#58514a' },
  pale: Paint = { mat: 'concrete', tint: '#b9b8b3' },
  night: Paint = { mat: 'plain', tint: '#17181a' },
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
    'https://kartaview.org/details/4007709/188',
    'https://www.mapillary.com/app/?pKey=2080668482804796&focus=photo',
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
      // from the air a white frame a foot wide, from the street a thin line
      for (const i of [0, 1]) {
        const u = x + i * (w - 0.3),
          v = y + i * (d - 0.3)
        slab(u - 0.03, y - 0.03, u + 0.33, y + d + 0.03, z - 0.02, 0.12, edge)
        slab(x - 0.03, v - 0.03, x + w + 0.03, v + 0.33, z - 0.015, 0.12, edge)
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
      S = -20.75,
      /** Where the white wall ends, at the corner of the Bäckergasse. */ N = 46.24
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
      for (const [y, z] of [
        [4.38, 3.05],
        [40.1, 3.12],
      ])
        out.signs.push({ text: '46', kind: 'letters', at: [-3.34, y, z], bearing: 270, w: 0.51, h: 0.31, fg: '#343739' })
    }

    // A flight from Schlossplatz reaches the high path beside the lower hall.
    for (let i = 0; i < 11; i++) step(-3.13, -5.22 + i * 0.34, -0.03, -4.88 + i * 0.34, 1.15 + i * 0.17)
    step(-3.13, -1.48, -0.035, D, 2.85, white)
    step(-3.31, -1.5, -3.06, N, 3.54, render)
    // behind it the old garden, a storey above the pavement; the survey lets it slope down to the wall
    step(-3.13, D, -1.5, N - 1.6, 2.2, { mat: 'soil', tint: '#6d6152' })
    for (let i = 0; i < 11; i++) step(-3.31, -5.22 + i * 0.34, -3.08, -4.88 + i * 0.34, 1.84 + i * 0.17, white)
    if (fine) {
      slab(-3.34, -1.5, -3.04, N, 3.51, 0.06, edge)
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
    roof(W, S, E - W, D - S, 9.47)

    // ---- the tall hall towards the Bäckergasse and its own yard
    const [LOW, FLOOR, RAIL, HEAD, CASE, TOP] = [2.6, 3.5, 4.5, 7.98, 8.42, 9.47], // edges from below: gallery, its floor, its parapet, glass, blinds, roof
      [GX, GY] = [E + 1.6, D + 1.62], // outside of the gallery
      look = (w: number, h: number, room: WindowLook['room']): WindowLook => ({
        w,
        h,
        sill: 0,
        sashes: 1,
        transom: 0,
        bars: [1, 1],
        frame: '#34393b',
        fw: 0.03,
        deep: 0.06,
        arch: 0,
        room,
      })
    /** Panes from floor to ceiling between thin fins, above them the case of the blinds. Some columns stand close behind the glass. */
    function glazing(f: Face, u0: number, u1: number, n: number, v0: number, ladder = -1) {
      const w = (u1 - u0) / n
      for (let i = 0; i < n; i++) out.panes.add(f, u0 + i * w, v0, u0 + (i + 1) * w, HEAD, 0, look(w, HEAD - v0, 'hall'), 0.31 + i * 0.17)
      f.block(m, u0 - 0.02, HEAD, u1 + 0.02, CASE, 0, 0.27, casing)
      if (!fine) return
      m.face([f.at(u0 - 0.02, HEAD, 0), f.at(u1 + 0.02, HEAD, 0), f.at(u1 + 0.02, HEAD, 0.27), f.at(u0 - 0.02, HEAD, 0.27)], night)
      f.block(m, u0, v0, u1, v0 + 0.07, 0, 0.035, { mat: 'paint', tint: '#4b5052' })
      for (let i = 0; i <= n; i++) f.block(m, u0 + i * w - 0.026, v0, u0 + i * w + 0.026, HEAD, 0, 0.075, fin)
      for (let i = 1; i < n; i += 3)
        f.panel(m, u0 + i * w + 0.12, v0 + 0.07, u0 + i * w + 0.42, HEAD, 0.004, { mat: 'plain', tint: '#24282a' })
      if (ladder >= 0)
        for (let v = v0 + 0.5; v < HEAD; v += 0.62) f.block(m, u0 + ladder * w, v, u0 + (ladder + 1) * w, v + 0.03, 0, 0.05, fin)
      // rain has run down the case of the blinds
      for (let u = u0 + 0.3; u < u1 - 1; u += 2.9) out.stain('ledge', new Face(f.at(0, 0, 0.27), f.n, f.t), u, HEAD, u + 2.2, CASE, 0.7)
    }
    /** The band under the roof with its joints. */
    function band(f: Face, L: number, n: number) {
      f.panel(m, 0, CASE - 0.02, L, TOP, 0, aggregate)
      if (fine) for (let i = 1; i < n; i++) f.panel(m, (i * L) / n - 0.009, CASE - 0.02, (i * L) / n + 0.009, TOP, 0.007, brown)
    }
    /** The parapet from a to b, seen from outside: `n` panels, each with a slit one can look through. */
    function rail(a: V2, b: V2, n: number) {
      const T = 0.2,
        { f, L } = line(a, b, 0),
        g = new Face(f.at(L, 0, -T), flip(f.n), flip(f.t)),
        s = L / n,
        slits = Array.from({ length: fine ? n : 0 }, (_, i) => [s * (i + 0.5) - 0.7, s * (i + 0.5) + 0.7]),
        [v0, v1] = [3.78, 3.98]
      m.face(
        rect(0, LOW, L, RAIL).map(q => f.at(q[0], q[1])),
        parapet,
        slits.map(([p, q]) => rect(p, v0, q, v1).map(c => f.at(c[0], c[1]))),
      )
      m.face(
        rect(0, FLOOR, L, RAIL).map(q => g.at(q[0], q[1])),
        parapet,
        slits.map(([p, q]) => rect(L - q, v0, L - p, v1).map(c => g.at(c[0], c[1]))),
      )
      m.face([f.at(0, RAIL), f.at(L, RAIL), f.at(L, RAIL, -T), f.at(0, RAIL, -T)], parapet)
      for (const [p, q] of slits) {
        m.face([f.at(p, v0), f.at(q, v0), f.at(q, v0, -T), f.at(p, v0, -T)], parapet)
        m.face([f.at(p, v1, -T), f.at(q, v1, -T), f.at(q, v1), f.at(p, v1)])
        m.face([f.at(p, v0), f.at(p, v0, -T), f.at(p, v1, -T), f.at(p, v1)])
        m.face([f.at(q, v0, -T), f.at(q, v0), f.at(q, v1), f.at(q, v1, -T)])
      }
      if (!fine) return
      for (let i = 1; i < n; i++) f.panel(m, i * s - 0.008, LOW, i * s + 0.008, RAIL, 0.006, { mat: 'plain', tint: '#57534c' })
      for (let i = 0; i < n; i += 2) out.stain('ledge', f, i * s + 0.2, RAIL - 1.1, i * s + s, RAIL, 0.45)
    }
    // nothing shines through from the other side
    prism(
      m,
      [
        [W + 0.5, S + 0.5],
        [E - 0.5, S + 0.5],
        [E - 0.5, D - 0.5],
        [W + 0.5, D - 0.5],
      ],
      -1,
      9.2,
      night,
      night,
    )
    const east = line([E, S], [E, D], 0),
      north = line([E, D], [W, D], 0),
      west = line([W, D], [W, 0], 0)
    glazing(east.f, 0, east.L, 22, FLOOR)
    band(east.f, east.L, 11)
    // to the lane only the corner is glass, then comes a white wall
    glazing(north.f, 0, 2.3, 2, FLOOR, 1)
    band(north.f, north.L, 4)
    north.f.panel(m, 2.3, FLOOR, north.L, CASE, 0, render)
    glazing(west.f, 0, west.L, 12, 5)
    band(west.f, west.L, 6)
    if (fine) {
      for (let u = 3.38; u < north.L - 0.5; u += 1.08)
        north.f.panel(m, u - 0.006, FLOOR, u + 0.006, CASE, 0.006, { mat: 'plain', tint: '#a9adb0' })
      box(m, [E - 0.14, D - 0.14, FLOOR], 0.4, 0.4, CASE - FLOOR, 0, brown)
    }

    // the gallery
    slab(11, D, GX - 0.1, GY - 0.1, LOW, FLOOR - LOW, pale)
    slab(E, S, GX - 0.1, D, LOW, FLOOR - LOW, pale)
    rail([GX, S], [GX, GY], 23)
    rail([GX, GY], [11, GY], 16)
    rail([11, GY], [11, D], 1)
    rail([E, S], [GX, S], 1)
    // below it rooms behind glass, a step further out than in truth: the survey has a bank of earth here, higher than the yard
    const [BX, BY] = [E + 1.15, D + 1.15],
      foot = 0.62
    box(out.hit, [(17 + BX) / 2, (S + BY) / 2, -1], BX - 17, BY - S, 4.4)
    for (const [a, b, n] of [
      [[BX, S], [BX, BY], 22],
      [[BX, BY], [17, BY], 13],
    ] as [V2, V2, number][]) {
      const { f, L } = line(a, b, 0),
        w = L / n
      f.panel(m, 0, -1, L, foot, 0.02, pale)
      if (fine) m.face([f.at(0, foot, 0.02), f.at(L, foot, 0.02), f.at(L, foot, -0.02), f.at(0, foot, -0.02)], pale)
      for (let i = 0; i < n; i++) {
        f.panel(m, i * w, foot, (i + 1) * w, LOW, 0, { mat: 'lacquer', tint: i % 5 === 3 ? '#23292b' : '#14181a' })
        if (!fine) continue
        f.block(m, i * w - 0.04, foot, i * w + 0.04, LOW, 0, 0.05, dark)
      }
      if (fine) f.block(m, 0, LOW - 0.16, L, LOW, 0, 0.04, dark)
    }
    for (const x of [GX - 0.36, 34.6, 23.8]) box(m, [x, GY - 0.36, -1], 0.44, 0.44, LOW + 1, 0, pale)
    for (const y of [17.8, 6.9, -4, -14.9]) box(m, [GX - 0.36, y, -1], 0.44, 0.44, LOW + 1, 0, pale)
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
    slab(23.9, -22.23, 24.02, 0, 3.54, 0.38, edge)
    slab(23.91, -22.24, 45.98, -22.15, 3.55, 0.37, edge)
    const pier = new Part()
    box(pier.m, [0, 0, -1], 0.19, 0.19, 4.58, 0, aluminium)
    box(pier.hit, [0, 0, -1], 0.19, 0.19, 4.58)
    if (fine) box(pier.m, [0, 0, 3.38], 0.32, 0.32, 0.18, 0, dark)
    for (const y of [-21.43, -16.57, -11.71, -1.99]) out.put(pier, [24.63, y, 0])
    for (const x of [28.58, 34.03, 39.48, 44.93]) out.put(pier, [x, -21.43, 0])
    if (fine) {
      out.signs.push({ text: 'Hörsäle', at: [16, -0.018, 3.99], bearing: 180, kind: 'letters', w: 2.45, h: 0.46, fg: '#313936' })
      for (let i = 0; i < 4; i++) slab(24.61, -18.95 + 5 * i, 26.67, -18.8 + 5 * i, 3.48, 0.08, edge)
    }
    return out
  },
})
