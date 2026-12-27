// The origin is the centre of the west gable. The nave runs along +x,
// 20.84 degrees south of east. All heights refer to the 55.16 m survey datum.
import { band, front, GOLD, holeOf, IRON, mould, relief, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick', tint: '#7d5644' },
  stone: Paint = { mat: 'stone', tint: '#c0ad8b' },
  ashlar: Paint = { mat: 'dressed', tint: '#b8a685' },
  // thin, uneven courses of field stone below the brick of the west front
  rubble: Paint = { mat: 'brick', tint: '#8f7d60', uv: 0.55 },
  base: Paint = { mat: 'rustic', tint: '#9c8c70' },
  tile: Paint = { mat: 'roof-tile', tint: '#9a4a30' },
  copper: Paint = { mat: 'copper', tint: '#588d87' },
  dark: Paint = { mat: 'metal', tint: '#30383b' }
const pi = Math.PI

// Recessed leaded glass, with slender stone mullions and cusped lights.
// A little depth between glass, tracery and hood keeps the fine lines legible in shade.
function windowType(fine: boolean, w: number, h: number, n: number, rise: number) {
  const part = stoneWindow(
    {
      w,
      h,
      arch: rise,
      room: 'dark',
      sashes: n,
      bars: [3, Math.max(3, Math.round(h * 2.35))],
      frame: '#4d5150',
      transom: 0,
      fw: 0.035,
      deep: 0.31,
      surround: 0.19,
      trim: stone,
      proud: 0.055,
    },
    fine,
  )
  const m = part.m,
    f = front(),
    pitch = w / n,
    spring = h - rise
  if (fine) {
    for (let i = 1; i < n; i++) {
      const u = i * pitch - w / 2
      f.block(m, u - 0.058, 0, u + 0.058, spring - 0.03, -0.31, -0.098, stone)
      f.block(m, u - 0.027, 0, u + 0.027, spring - 0.05, -0.1, -0.068, stone)
    }
    const rib = (path: V2[], r = 0.043) =>
      tube(
        m,
        path.map(([u, z]) => f.at(u, z, -0.112)),
        r,
        6,
        stone,
      )
    const ring = (x: number, y: number, r: number) => {
      rib(Array.from({ length: 25 }, (_, k) => [x + r * Math.cos((pi * k) / 12), y + r * Math.sin((pi * k) / 12)] as V2))
    }
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * pitch - w / 2,
        z = spring - pitch * 0.54
      for (const s of [-1, 1]) {
        rib(
          [
            [c + s * pitch * 0.49, z],
            [c + s * pitch * 0.43, z + 0.29 * pitch],
            [c + s * pitch * 0.26, z + 0.5 * pitch],
            [c, z + 0.64 * pitch],
          ],
          0.055,
        )
        rib(
          [
            [c + s * pitch * 0.44, z + 0.03 * pitch],
            [c + s * pitch * 0.22, z + 0.13 * pitch],
            [c + s * pitch * 0.21, z + 0.3 * pitch],
            [c, z + 0.47 * pitch],
          ],
          0.034,
        )
      }
    }
    if (!rise) f.block(m, -w / 2, spring - 0.12, w / 2, spring, -0.27, -0.06, stone)
    if (rise > 0.9) {
      // A pair of lobed wheels over the broad west window and a single wheel elsewhere.
      const wheels = n === 6 ? 2 : 1,
        r = Math.min((w / (wheels * 2)) * 0.74, rise * 0.39)
      for (let j = 0; j < wheels; j++) {
        const c = (j - (wheels - 1) / 2) * r * 2.1,
          z = spring + r + 0.13
        ring(c, z, r)
        for (let i = 0; i < 4; i++) ring(c + Math.sin((pi * i) / 2) * r * 0.53, z + Math.cos((pi * i) / 2) * r * 0.53, r * 0.39)
      }
      if (wheels === 2) ring(0, h - 0.51, 0.4)
      for (const s of [-1, 1])
        rib([
          [s * w * 0.49, spring - 0.18],
          [s * w * 0.39, spring + 0.06],
          [s * w * 0.29, spring + rise * 0.68],
        ])
    }
  }
  return (u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h, rise) })
}

/** A stepped pier: ashlar below, slimmer above a sloped offset, brick between the stones of its flanks, a steep cap that ends under the eaves. */
function buttress(fine: boolean, height: number, offsets: number[] = [4.3], width = 0.88) {
  const p = new Part(),
    m = p.m,
    slope = (w: number, z: number, h: number, d: number, e: number, over: number) => {
      // from depth d at height z back to depth e at z + h, with a drip edge
      const a: V3[] = [
          [-w, -d - over, z],
          [w, -d - over, z],
          [w, -e, z + h],
          [-w, -e, z + h],
        ],
        under: V3[] = [
          [-w, 0.02, z],
          [w, 0.02, z],
        ]
      m.face(a, stone)
      m.face([a[1], under[1], [w, 0.02, z + h], a[2]], stone)
      m.face([under[0], a[0], a[3], [-w, 0.02, z + h]], stone)
      box(m, [0, -(d + over) / 2, z - 0.1], w * 2, d + over, 0.1, 0, stone, true)
    }
  const stages = [-0.55, ...offsets, height]
  let d = 1.08,
    w = width / 2
  for (let i = 0; i + 1 < stages.length; i++) {
    const z = stages[i],
      top = stages[i + 1],
      last = i + 2 === stages.length,
      next = last ? 0.02 : d - 0.3
    box(m, [0, (0.04 - d) / 2, z], w * 2, d + 0.04, top - z, 0, i && fine ? brick : ashlar)
    box(p.hit, [0, (0.04 - d) / 2, z], w * 2, d + 0.04, top - z)
    if (fine && i) {
      // the front is stone all the way up, its blocks reach round the edges by turns
      box(m, [0, -d + 0.05, z], w * 2 + 0.02, 0.12, top - z, 0, ashlar)
      for (let k = 0; k < Math.floor((top - z) / 0.42); k++)
        for (const s of [-1, 1]) {
          const reach = k % 2 ? 0.2 : 0.42
          box(m, [s * (w - 0.04), -d + reach / 2, z + k * 0.42 + 0.01], 0.1, reach, 0.4, 0, ashlar)
        }
    }
    slope(w + 0.05, top, last ? 0.85 : 0.42, d, next, 0.07)
    d = next
    w -= 0.05
  }
  if (!fine) return p
  box(m, [0, -0.55, -0.56], width + 0.12, 1.23, 1.89, 0, base)
  box(m, [0, -0.56, 1.33], width + 0.2, 1.28, 0.14, 0, stone, true)
  return p
}

/** Eight-sided stair turret on the aisle: stones at every edge, small windows, a steep tiled cone with a finial. */
function turret(fine: boolean, windows: [number, number, number, number][]) {
  const p = new Part(),
    m = p.m,
    r = 1.5,
    top = 9.55,
    loop: V2[] = Array.from({ length: 8 }, (_, i) => [r * Math.cos(((i + 0.5) * pi) / 4), r * Math.sin(((i + 0.5) * pi) / 4)])
  prism(m, loop, -0.55, top, brick)
  prism(p.hit, loop, -0.55, top)
  const eave = loop.map(([x, y]): V3 => [x * 1.16, y * 1.16, top - 0.06]),
    collar = loop.map(([x, y]): V3 => [x * 0.06, y * 0.06, top + 2.95])
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8,
      [x, y] = loop[i],
      a = Math.atan2(y, x)
    m.face([eave[i], eave[j], collar[j], collar[i]], tile)
    m.face([eave[j], eave[i], [loop[i][0], loop[i][1], top - 0.12], [loop[j][0], loop[j][1], top - 0.12]], dark)
    if (!fine) continue
    tube(m, [eave[i], collar[i]], 0.05, 6, tile)
    tube(m, [eave[i], eave[j]], 0.05, 6, dark)
    for (let k = 0; k < 25; k++) box(m, [x * 0.985, y * 0.985, -0.5 + k * 0.4], k % 2 ? 0.2 : 0.24, k % 2 ? 0.34 : 0.62, 0.38, a, stone)
  }
  lathe(
    m,
    [0, 0, top + 2.8],
    [
      [0.13, 0],
      [0.05, 0.42],
      [0.05, 0.5],
      [0.12, 0.56],
      [0.14, 0.66],
      [0.1, 0.76],
      [0.02, 0.8],
      [0.012, 1.35],
      [0, 1.35],
    ],
    fine ? 10 : 5,
    dark,
  )
  for (const [side, z, w, h] of windows) {
    const a = (side * pi) / 4,
      f = new Face([1.386 * Math.cos(a), 1.386 * Math.sin(a), 0], [Math.cos(a), Math.sin(a), 0])
    f.block(m, -w / 2 - 0.13, z - 0.13, w / 2 + 0.13, z + h + 0.13, -0.02, 0.05, stone)
    f.panel(m, -w / 2, z, w / 2, z + h, 0.06, IRON)
    if (fine) for (let k = 1; k < 4; k++) f.block(m, -w / 2, z + (h * k) / 4 - 0.01, w / 2, z + (h * k) / 4 + 0.01, 0.06, 0.07, dark)
  }
  return p
}

// Both towers rise through the shoulders of the nave. A narrow, open lantern
// separates each brick shaft from the flared foot of its verdigris spire.
function belfry(fine: boolean) {
  const p = new Part(),
    m = p.m,
    sides = 8
  const loop: V2[] = Array.from({ length: sides }, (_, i) => [1.38 * Math.cos((i * pi) / 4), 1.38 * Math.sin((i * pi) / 4)])
  prism(m, loop, -0.54, 18.96, brick)
  prism(p.hit, loop, -0.54, 18.96)
  for (const [x, y] of loop) {
    box(m, [x, y, 1.31], 0.21, 0.21, 17.64, Math.atan2(y, x), stone)
    box(m, [x * 0.88, y * 0.88, 19.03], 0.15, 0.15, 2.52, Math.atan2(y, x), dark)
    if (!fine) continue
    for (let i = 0; i < 17; i++) box(m, [x, y, 1.34 + i], 0.29, 0.29, 0.49, Math.atan2(y, x), stone)
    const a = Math.atan2(y, x) + pi / 8
    const f = new Face([1.278 * Math.cos(a), 1.278 * Math.sin(a), 0], [Math.cos(a), Math.sin(a), 0])
    for (const z of [3.7, 8.7, 13.7, 16.9]) {
      f.block(m, -0.18, z, 0.18, z + 0.82, -0.012, 0.025, stone)
      f.panel(m, -0.102, z + 0.08, 0.102, z + 0.74, 0.034, IRON)
    }
    tube(
      m,
      [
        [x * 0.9, y * 0.9, 19.47],
        [y * 0.9 * Math.SQRT1_2 + x * 0.9 * Math.SQRT1_2, (y - x) * 0.9 * Math.SQRT1_2, 19.47],
      ],
      0.032,
      5,
      dark,
    )
    tube(
      m,
      [
        [x, y, 21.62],
        [x * 0.65, y * 0.65, 22.69],
        [x * 0.05, y * 0.05, 30.77],
      ],
      0.028,
      5,
      copper,
    )
  }
  for (const z of [1.16, 9.25, 15.46, 18.88])
    lathe(
      m,
      [0, 0, z],
      [
        [1.36, 0],
        [1.48, 0.08],
        [1.48, 0.17],
        [1.33, 0.24],
      ],
      8,
      stone,
    )
  lathe(
    m,
    [0, 0, 19.95],
    [
      [0, 0],
      [0.57, 0],
      [0.57, 0.04],
      [0.38, 0.29],
      [0.3, 0.75],
      [0.19, 0.82],
      [0.1, 0.84],
      [0.1, 1.58],
    ],
    fine ? 16 : 8,
    dark,
  )
  lathe(
    m,
    [0, 0, 21.44],
    [
      [0, 0],
      [1.49, 0],
      [1.49, 0.14],
      [0.92, 1.26],
      [0.065, 9.46],
      [0, 9.46],
    ],
    8,
    copper,
  )
  lathe(
    m,
    [0, 0, 30.7],
    [
      [0.04, 0],
      [0.19, 0.08],
      [0.23, 0.22],
      [0.18, 0.37],
      [0.038, 0.43],
      [0.038, 0.8],
      [0, 0.8],
    ],
    fine ? 16 : 8,
    copper,
  )
  box(m, [0, 0, 31.29], 0.41, 0.054, 0.054, 0, GOLD, true)
  return p
}

function portal(fine: boolean, w: number, h: number) {
  const p = new Part(),
    m = p.m,
    f = front()
  f.block(m, -w / 2, 0, w / 2, h, -0.16, 0.045, dark)
  if (!fine) return p
  for (let i = 0; i < 4; i++) band(m, f, w, h, 0, 0.082, 0.08 + i * 0.055, stone, 0, i * 0.085)
  for (const u of [-0.42, 0, 0.42]) f.block(m, u * w - 0.018, 0, u * w + 0.018, h, 0.045, 0.073, IRON)
  for (const z of [0.2, 0.45, h - 0.45, h - 0.2]) f.block(m, -w / 2, z, w / 2, z + 0.03, 0.045, 0.074, IRON)
  return p
}

// The Renaissance doorway of the west front: a round-arched door between pilasters,
// an entablature with an empty tablet and a lunette window over it.
function westPortal(fine: boolean) {
  const p = new Part(),
    m = p.m,
    f = front(),
    arc = (r: number, z: number, d: number, n = 18): V3[] =>
      Array.from({ length: n + 1 }, (_, i) => f.at(r * Math.cos((pi * i) / n), z + r * Math.sin((pi * i) / n), d))
  f.block(m, -1.32, -0.3, 1.32, 3.72, -0.1, 0.14, stone)
  m.face([f.at(-0.74, 0, 0.15), f.at(0.74, 0, 0.15), ...arc(0.74, 1.72, 0.15)], dark)
  m.face(arc(0.92, 3.8, 0.1), stone)
  if (!fine) return p
  band(m, f, 1.48, 2.46, 0.74, 0.2, 0.22, stone, 0.1)
  band(m, f, 1.48, 2.46, 0.74, 0.05, 0.26, base, 0.1, 0.2)
  for (const u of [-0.37, 0, 0.37]) f.block(m, u - 0.012, 0, u + 0.012, 2.3, 0.15, 0.17, IRON)
  for (const s of [-1, 1]) {
    f.block(m, s * 1.16 - 0.17, -0.3, s * 1.16 + 0.17, 0.62, 0.1, 0.36, stone)
    f.block(m, s * 1.16 - 0.13, 0.62, s * 1.16 + 0.13, 2.52, 0.1, 0.28, stone)
    f.block(m, s * 1.16 - 0.18, 2.52, s * 1.16 + 0.18, 2.72, 0.1, 0.35, stone)
    f.block(m, s * 1.16 - 0.14, 2.86, s * 1.16 + 0.14, 3.52, 0.1, 0.3, stone)
  }
  for (const [z, h, d] of [
    [2.72, 0.14, 0.4],
    [3.52, 0.1, 0.36],
    [3.62, 0.12, 0.46],
  ])
    f.block(m, -1.42, z, 1.42, z + h, 0, d, stone)
  f.block(m, -0.9, 2.96, 0.9, 3.42, 0.1, 0.17, base)
  // lunette with leaded glass, and the brick arch that carries the wall over it
  m.face(arc(0.72, 3.8, 0.12), dark)
  tube(m, arc(0.82, 3.78, 0.14), 0.12, 7, stone)
  tube(m, arc(0.36, 3.8, 0.13, 12), 0.03, 5, stone)
  for (const a of [0.5, 0.25, 0.75])
    tube(
      m,
      [
        f.at(0.36 * Math.cos(pi * a), 3.8 + 0.36 * Math.sin(pi * a), 0.13),
        f.at(0.72 * Math.cos(pi * a), 3.8 + 0.72 * Math.sin(pi * a), 0.13),
      ],
      0.025,
      5,
      stone,
    )
  tube(m, arc(1.04, 3.78, 0.03), 0.09, 6, { mat: 'brick', tint: '#6b4032' })
  f.block(m, -1.5, -0.55, 1.5, -0.02, 0, 0.62, base)
  return p
}

// Chevron boards and the stepped architectural surround facing Jesuitengang.
// The figures over the lintel are left out, the cartouche between them is only suggested.
function northPorch(fine: boolean) {
  const porch = new Part(),
    m = porch.m,
    f = front()
  const wood: Paint = { mat: 'wood', tint: '#5b3325' }
  f.block(m, -1.08, -0.28, 1.08, 3.54, 0, 0.12, stone)
  m.face(
    [
      f.at(-0.84, 0, 0.14),
      f.at(0.84, 0, 0.14),
      ...Array.from({ length: 19 }, (_, i) => f.at(0.84 * Math.cos((pi * i) / 18), 2.29 + 0.84 * Math.sin((pi * i) / 18), 0.14)),
    ],
    wood,
  )
  if (!fine) return porch
  band(m, f, 1.68, 3.13, 0.84, 0.231, 0.22, stone, 0.12)
  band(m, f, 1.68, 3.13, 0.84, 0.048, 0.253, base, 0.12)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const z = 0.06 + i * 0.196
      tube(m, [f.at(0, z, 0.158), f.at(s * 0.41, z + 0.31, 0.158), f.at(s * 0.82, z, 0.158)], 0.021, 5, IRON)
    }
    lathe(
      m,
      [1.22 * s, -0.133, 0],
      [
        [0.155, 0],
        [0.155, 0.73],
        [0.17, 0.82],
        [0.127, 0.93],
        [0.112, 1.52],
        [0.134, 1.61],
        [0.12, 3.31],
        [0.19, 3.4],
        [0.19, 3.46],
      ],
      12,
      stone,
    )
    lathe(
      m,
      [1.08 * s, -0.17, 4.14],
      [
        [0.12, 0],
        [0.12, 0.19],
        [0.03, 0.82],
        [0, 0.91],
      ],
      10,
      stone,
    )
  }
  f.block(m, -0.019, 0, 0.019, 3.14, 0.137, 0.183, IRON)
  f.block(m, -1.38, 3.45, 1.38, 4.06, 0, 0.22, stone)
  for (const h of [3.51, 3.63, 4.03, 4.1]) f.block(m, -1.48, h, 1.48, h + 0.066, 0.018, 0.32, stone)
  relief(m, f, 0, 4.62, 1.35, 0.85, { depth: 0.14, seed: 11, p: stone })
  return porch
}

export default landmark({
  title: 'St. Petri',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OKp, and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Muenster_Petrikirche_7142.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_St.-Petri-Kirche,_Portal_--_2022_--_0405.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster._Petrikirche_(16203329240).jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_St.-Petri-Kirche,_Türme_--_2025_--_9942.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_St.-Petri-Kirche,_Portal_--_2022_--_0400.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Jesuitengang-Petrikirche_DSC4071.jpg',
  ],
  at: [62.65, 186.41],
  bearing: 200.84,
  z: 55.16,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      lower = windowType(fine, 2.33, 2.27, 3, 0),
      upper = windowType(fine, 2.48, 3.54, 3, 1.18),
      low = windowType(fine, 1.95, 2.02, 3, 0),
      high2 = windowType(fine, 1.95, 2.5, 3, 0.95),
      high = windowType(fine, 1.27, 1.36, 2, 0.61),
      choir = windowType(fine, 2.35, 8.95, 3, 1.17),
      pier = buttress(fine, 8.15),
      corner = buttress(fine, 8.3, [4.3], 0.72),
      tall = buttress(fine, 12.1, [4.3, 8.9]),
      tower = belfry(fine),
      door = portal(fine, 1.65, 2.88)

    function facade(a: V2, b: V2, h: number, windows: Opening[], sill = true, eaves = true) {
      const f = wall(out, a, b, -0.55, h, brick, windows, fine),
        l = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (fine) {
        if (sill) {
          f.block(m, 0, -0.56, l, 1.33, -0.02, 0.079, base)
          f.block(m, 0, 1.33, l, 1.5, -0.05, 0.145, stone)
          f.block(m, 0, 0.34, l, 0.51, 0, 0.143, stone)
        }
        if (eaves) {
          mould(
            m,
            f,
            [
              [0, h],
              [l, h],
            ],
            [
              [0, -0.26],
              [0.09, -0.24],
              [0.14, -0.12],
              [0.2, -0.08],
              [0.2, 0],
              [0, 0],
            ],
            stone,
          )
          tube(m, [f.at(0, h, 0.18), f.at(l, h, 0.18)], 0.081, 6, dark)
        }
      }
      return f
    }
    // West front, great six-light window and the small openings over it.
    const west = facade([0, 5.9], [0, -5.9], 13.37, [windowType(fine, 4.3, 6.15, 6, 2.15)(5.9, 5.9)], false, false)
    const w = (u: number, z: number, d = 0) => west.at(5.9 + u, z, d)
    m.face([w(-5.9, 13.37), w(5.9, 13.37), w(0, 20.08)], brick)
    out.on(west, westPortal(fine), 6.12, 0.13)
    for (const [a, b] of [
      [0, 4.82],
      [7.42, 11.8],
    ])
      west.block(m, a, -0.56, b, 4.06, -0.02, 0.05, rubble)
    const flank = buttress(fine, 11.9, [4.3, 9.1])
    out.on(west, flank, 1.92, 0)
    out.on(west, flank, 10.82, 0)
    if (fine) {
      mould(
        m,
        west,
        [
          [0, 13.37],
          [5.9, 20.08],
          [11.8, 13.37],
        ],
        [
          [0, -0.08],
          [0.15, -0.08],
          [0.15, 0.09],
          [-0.2, 0.09],
        ],
        stone,
      )
      for (const [z, r] of [
        [14.05, 4.95],
        [17.42, 2.15],
      ])
        west.block(m, 5.9 - r, z, 5.9 + r, z + 0.13, 0, 0.09, stone)
      for (const u of [4.78, 7.02, 5.9]) {
        const z = u === 5.9 ? 18.86 : 16.35
        west.block(m, u - 0.4, z - 0.4, u + 0.4, z + 0.4, 0, 0.066, stone)
        m.face(
          Array.from({ length: 16 }, (_, i) => west.at(u + 0.25 * Math.cos((pi * i) / 8), z + 0.25 * Math.sin((pi * i) / 8), 0.079)),
          IRON,
        )
      }
      west.block(m, 5.42, 14.2, 6.38, 15.72, 0, 0.084, stone)
      west.panel(m, 5.64, 14.24, 6.16, 15.4, 0.095, IRON)
      for (const u of [0, 7.42]) west.block(m, u, 1.72, u + (u ? 4.38 : 4.82), 1.92, 0, 0.13, stone)
    }
    box(out.hit, [15.7, -0.63, -0.55], 31.4, 19.66, 10.1)
    box(out.hit, [17.6, 0, 9.55], 35.2, 11.8, 4)
    // Six unequal bays on each flank, interrupted halfway by the stair turrets.
    for (const s of [-1, 1]) {
      const south = s < 0,
        end = south ? 31.4 : 26.9,
        y = south ? -10.46 : 9.19,
        X = (x: number) => (south ? x : end - x)
      const bays = south ? [3.16, 8.3, 12.71, 18.46, 23.24, 28.18] : [3.1, 8.2, 12.67, 18.39, 22.96]
      const aisle = facade(
        [X(0), y],
        [X(end), y],
        9.37,
        bays.flatMap((x, i) => [...((i === 3 && south) || i === 2 ? [] : [lower(X(x), 1.78)]), upper(X(x), 4.97)]),
      )
      const offsets = south ? [0.5, 5.76, 10.8, 20.89, 25.55, 30.88] : [0.5, 5.76, 10.6, 20.41, 25.16]
      for (const x of offsets) out.on(aisle, pier, X(x), 0)
      if (!south && fine) {
        // field stone below the brick, as on the west front, but not behind the turret
        let from = 0
        for (const x of [...bays.filter((_, i) => i !== 2), 26.9 + 1.36]) {
          const to = Math.min(x - 1.36, 26.9)
          aisle.block(m, X(to), 1.5, X(from), 4.06, -0.02, 0.05, rubble)
          from = x + 1.36
        }
      }
      const edge = s * 5.9
      for (const x of [0, end]) {
        const ys = south === (x === 0) ? [edge, y] : [y, edge],
          l = Math.abs(y - edge)
        const ends = x === 0
        // On the west the windows stand close to the nave, under a small round opening.
        const c = ends ? (south ? 1.2 : l - 1.2) : l / 2
        const f = facade(
          [x, ys[0]],
          [x, ys[1]],
          9.37,
          ends ? [low(c, 2.24), high2(c, 5.42)] : [lower(c, 1.78), upper(c, 4.97)],
          !ends,
          !ends,
        )
        if (ends) {
          out.on(f, corner, south ? l - 0.4 : 0.4, 0)
          for (const [p, q, r, t] of [
            [0, -0.56, c - 1.13, 4.06],
            [c + 1.13, -0.56, l, 4.06],
            [c - 1.13, -0.56, c + 1.13, 2.05],
          ])
            if (r - p > 0.1) f.block(m, p, q, r, t, -0.02, 0.05, rubble)
          if (fine) {
            f.block(m, 0, 1.72, l, 1.92, 0, 0.13, stone)
            f.block(m, c - 0.42, 8.66, c + 0.42, 9.32, 0, 0.06, stone)
            m.face(
              Array.from({ length: 16 }, (_, i) => f.at(c + 0.24 * Math.cos((pi * i) / 8), 9 + 0.24 * Math.sin((pi * i) / 8), 0.07)),
              IRON,
            )
            tube(
              m,
              [
                [-0.06, y + s * 0.15, 9.36],
                [-0.06, edge, 11.44],
              ],
              0.15,
              6,
              stone,
            )
          }
        }
        m.face(
          [
            [x, ys[0], 9.37],
            [x, ys[1], 9.37],
            [x, edge, 11.4],
          ],
          brick,
        )
      }
      const roof: V3[] = [
        [0, y + s * 0.2, 9.28],
        [end, y + s * 0.2, 9.28],
        [end, edge, 11.4],
        [0, edge, 11.4],
      ]
      m.face(south ? roof : roof.reverse(), tile)
      const highWindows = bays.map(x => high(south ? x : 35.2 - x, 11.62))
      if (south) highWindows.push(high(34.15, 11.62))
      facade([south ? 0 : 35.2, edge], [south ? 35.2 : 0, edge], 13.37, highWindows, false)
      const top: V3[] = [
        [0, edge + s * 0.22, 13.12],
        [35.2, edge + s * 0.22, 13.12],
        [35.2, 0, 20.08],
        [0, 0, 20.08],
      ]
      m.face(south ? top : top.reverse(), tile)
      if (fine) {
        for (const x of [1.16, 24.76]) {
          tube(
            m,
            [
              [x, y + s * 0.13, 0.26],
              [x, y + s * 0.13, 9.29],
            ],
            0.066,
            7,
            dark,
          )
        }
        tube(
          m,
          [
            [0, y + s * 0.19, 9.28],
            [end, y + s * 0.19, 9.28],
          ],
          0.082,
          7,
          dark,
        )
      }
      const at: V3 = [15.65, y, 0]
      // windows by the side of the octagon: 2 looks north, 6 south
      out.put(
        turret(
          fine,
          south
            ? []
            : [
                [3, 6.3, 0.52, 1.15],
                [3, 2.3, 0.5, 1],
                [1, 6.3, 0.52, 1.15],
                [1, 4.1, 0.4, 0.7],
              ],
        ),
        at,
      )
      if (!south) {
        // the Renaissance portal in the bay beside the turret
        out.on(aisle, northPorch(fine), X(12.55), 0.1, 0.03)
      } else if (fine) {
        for (const z of [5.35, 7.4]) {
          const f = new Face(aisle.at(15.65, z, 1.386), [0, -1, 0])
          f.block(m, -0.396, -0.38, 0.396, 0.38, -0.24, 0.023, stone)
          for (let i = 0; i < 4; i++) {
            const angle = (pi * i) / 2
            m.face(
              Array.from({ length: 12 }, (_, k) =>
                f.at(
                  0.148 * Math.sin(angle) + 0.144 * Math.cos((pi * k) / 6),
                  0.148 * Math.cos(angle) + 0.144 * Math.sin((pi * k) / 6),
                  0.03,
                ),
              ),
              IRON,
            )
          }
        }
      }
      out.put(tower, [south ? 31.94 : 31.39, south ? -6.34 : 5.48, 0])
    }
    // South porch: one door in a splayed stone frame under a steep lean-to roof that ends below the window behind it.
    const P0 = 15.25,
      P1 = 20.3,
      yf = -12.3,
      yb = -10.4
    box(m, [(P0 + P1) / 2, (yf + yb) / 2, -0.53], P1 - P0, yb - yf, 3.95, 0, brick)
    box(out.hit, [(P0 + P1) / 2, (yf + yb) / 2, -0.53], P1 - P0, yb - yf, 4.6)
    m.face(
      [
        [P0 - 0.14, yf - 0.24, 3.36],
        [P1 + 0.14, yf - 0.24, 3.36],
        [P1 + 0.14, yb, 4.82],
        [P0 - 0.14, yb, 4.82],
      ],
      tile,
    )
    m.face(
      [
        [P1 + 0.14, yf - 0.24, 3.27],
        [P0 - 0.14, yf - 0.24, 3.27],
        [P0 - 0.14, yb, 4.73],
        [P1 + 0.14, yb, 4.73],
      ],
      stone,
    )
    for (const x of [P0, P1]) {
      const a: V3[] = [
        [x, yf, 3.42],
        [x, yb, 3.42],
        [x, yb, 4.74],
      ]
      m.face(x === P0 ? a.reverse() : a, brick)
      if (fine)
        for (let k = 0; k < 10; k++) {
          const s = x === P0 ? 1 : -1,
            [u, v] = k % 2 ? [0.44, 0.22] : [0.22, 0.44]
          box(m, [x + s * (u / 2 - 0.03), yf + v / 2 - 0.03, -0.5 + k * 0.39], u, v, 0.37, 0, stone)
        }
    }
    if (fine) {
      box(m, [(P0 + P1) / 2, yf - 0.02, 3.2], P1 - P0 + 0.1, 0.2, 0.2, 0, stone)
      box(m, [(P0 + P1) / 2, yf - 0.03, -0.55], P1 - P0 + 0.06, 0.14, 0.95, 0, base)
      tube(
        m,
        [
          [P0 - 0.14, yf - 0.28, 3.32],
          [P1 + 0.14, yf - 0.28, 3.32],
        ],
        0.06,
        6,
        dark,
      )
    }
    out.put(portal(fine, 1.05, 2.62), [17.9, yf, 0.19])

    // Polygonal choir. The roof hips into a single point on the ridge.
    const head: V2[] = [
      [35.2, -5.9],
      [37.56, -2.36],
      [37.56, 2.36],
      [35.2, 5.9],
    ]
    for (let i = 0; i < 3; i++) {
      const [a, b] = head.slice(i, i + 2),
        l = Math.hypot(a[0] - b[0], a[1] - b[1])
      const face = facade(a, b, 13.37, i === 2 ? [] : [choir(l / 2, 2.82)])
      out.on(face, tall, 0.18, 0)
      m.face(
        [
          [...a, 13.37],
          [...b, 13.37],
          [35.2, 0, 20.08],
        ],
        tile,
      )
      if (fine)
        tube(
          m,
          [
            [...a, 13.37],
            [35.2, 0, 20.08],
          ],
          0.091,
          7,
          tile,
        )
    }
    prism(out.hit, [[31.4, -5.9], ...head, [31.4, 5.9]], -0.55, 13.37)
    if (fine)
      tube(
        m,
        [
          [0, 0, 20.08],
          [35.2, 0, 20.08],
        ],
        0.116,
        8,
        tile,
      )

    // Hipped sacristy adjoining the north aisle.
    const sash = windowType(fine, 1.32, 2.12, 2, 0)
    facade(
      [38.32, 12.78],
      [26.9, 12.78],
      9.37,
      [2.3, 5.71, 9.12].flatMap(x => [sash(x, 1.87), sash(x, 5.68)]),
    )
    const east = facade([38.32, 5.9], [38.32, 12.78], 9.37, [sash(3.44, 5.68)], false)
    out.on(east, door, 3.44, 0.36)
    facade([26.9, 12.78], [26.9, 9.19], 9.37, [sash(1.79, 1.87), sash(1.79, 5.68)])
    facade([26.9, 5.9], [38.32, 5.9], 9.37, [], false)
    box(out.hit, [32.61, 9.34, -0.53], 11.42, 6.88, 9.9)
    const a: V3 = [26.72, 5.78, 9.32],
      b: V3 = [38.5, 5.78, 9.32],
      c: V3 = [38.5, 12.96, 9.32],
      d: V3 = [26.72, 12.96, 9.32],
      e: V3 = [29.62, 9.38, 13.31],
      f: V3 = [35.8, 9.38, 13.31]
    for (const ring of [
      [a, b, f, e],
      [b, c, f],
      [c, d, e, f],
      [d, a, e],
    ])
      m.face(ring, tile)
    return out
  },
})
