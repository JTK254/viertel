// The origin is the centre of the west gable. The nave runs along +x,
// 20.84 degrees south of east. All heights refer to the 55.16 m survey datum.
import { band, front, GOLD, holeOf, IRON, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick', tint: '#85483a' },
  stone: Paint = { mat: 'stone', tint: '#d7c6a7' },
  base: Paint = { mat: 'rustic', tint: '#b3a68e' },
  tile: Paint = { mat: 'roof-tile', tint: '#af5235' },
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

function buttress(fine: boolean, height: number) {
  const p = new Part(),
    m = p.m
  box(m, [0, -0.52, -0.55], 0.91, 1.12, height + 0.53, 0, brick)
  box(p.hit, [0, -0.52, -0.55], 0.91, 1.12, height + 0.53)
  if (!fine) return p
  box(m, [0, -0.55, -0.56], 1.02, 1.23, 1.67, 0, base)
  for (const s of [-1, 1])
    for (let i = 0; i < (height - 1.1) / 0.48 - 1; i++) {
      box(m, [s * 0.345, -0.984, 1.11 + i * 0.48], 0.25, i % 2 === 0 ? 0.285 : 0.24, 0.479, 0, stone)
    }
  for (const z of [1.12, 4.35, height - 1.14]) {
    box(m, [0, -0.54, z], 1.04, 1.24, 0.14, 0, stone, true)
    box(m, [0, -0.54, z + 0.14], 0.99, 1.18, 0.09, 0, base, true)
  }
  box(m, [0, -0.55, height - 0.1], 1.03, 1.25, 0.13, 0, stone, true)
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

// Chevron boards and the stepped architectural surround facing Jesuitengang.
// The figurative sculpture over the lintel is deliberately omitted.
function northPorch(fine: boolean) {
  const porch = new Part(),
    m = porch.m,
    f = front()
  const wood: Paint = { mat: 'wood', tint: '#5b3325' }
  f.block(m, -1.38, -0.55, 1.38, 9.82, -1.68, 0, brick)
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
  for (let i = 0; i < 3; i++) {
    const u = (i - 1) * 0.71
    f.block(m, u - 0.36, 6.14, u + 0.36, 8.28, 0, 0.07, stone)
    f.panel(m, u - 0.31, 6.18, u + 0.31, 8.21, 0.082, dark)
    for (let j = 1; j <= 6; j++) f.panel(m, u - 0.31, 6.17 + j * 0.29, u + 0.31, 6.194 + j * 0.29, 0.09, IRON)
  }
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
      high = windowType(fine, 1.27, 1.36, 2, 0.61),
      choir = windowType(fine, 2.35, 8.95, 3, 1.17),
      pier = buttress(fine, 9.32),
      tall = buttress(fine, 13.32),
      tower = belfry(fine),
      door = portal(fine, 1.65, 2.88)

    function facade(a: V2, b: V2, h: number, windows: Opening[], sill = true) {
      const f = wall(out, a, b, -0.55, h, brick, windows, fine),
        l = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (fine) {
        if (sill) {
          f.block(m, 0, -0.56, l, 1.33, -0.02, 0.079, base)
          f.block(m, 0, 1.33, l, 1.5, -0.05, 0.145, stone)
          f.block(m, 0, 0.34, l, 0.51, 0, 0.143, stone)
        }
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
      return f
    }
    // West front, great six-light window and the small openings over it.
    const west = facade([0, 5.9], [0, -5.9], 13.37, [windowType(fine, 5.36, 7.53, 6, 2.63)(5.9, 4.16)], false)
    const w = (u: number, z: number, d = 0) => west.at(5.9 + u, z, d)
    m.face([w(-5.9, 13.37), w(5.9, 13.37), w(0, 20.08)], brick)
    out.on(west, portal(fine, 2.31, 3.09), 5.9, 0.13)
    out.on(west, tall, 1.92, 0)
    out.on(west, tall, 10.82, 0)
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
        [13.53, 5.72],
        [17.31, 2.4],
      ])
        west.block(m, 5.9 - r, z, 5.9 + r, z + 0.13, 0, 0.09, stone)
      for (const u of [4.57, 7.23, 5.9]) {
        const z = u === 5.9 ? 18.48 : 15.94
        west.block(m, u - 0.439, z - 0.34, u + 0.439, z + 0.34, 0, 0.066, stone)
        m.face(
          Array.from({ length: 16 }, (_, i) => west.at(u + 0.25 * Math.cos((pi * i) / 8), z + 0.25 * Math.sin((pi * i) / 8), 0.079)),
          IRON,
        )
      }
      west.block(m, 5.23, 13.66, 6.57, 14.95, 0, 0.084, stone)
      west.panel(m, 5.57, 13.66, 6.23, 14.7, 0.095, IRON)
      for (const u of [0, 7.49]) west.block(m, u, -0.54, u + 4.31, 1.36, 0, 0.06, base)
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
      const edge = s * 5.9
      for (const x of [0, end]) {
        const ys = south === (x === 0) ? [edge, y] : [y, edge],
          l = Math.abs(y - edge)
        facade([x, ys[0]], [x, ys[1]], 9.37, [lower(l / 2, 1.78), upper(l / 2, 4.97)])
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
      if (south)
        lathe(
          m,
          at,
          [
            [1.44, -0.54],
            [1.44, 9.86],
            [0, 9.86],
          ],
          8,
          brick,
        )
      lathe(
        m,
        at,
        [
          [1.52, 9.86],
          [0, 12.3],
        ],
        8,
        tile,
      )
      lathe(
        m,
        at,
        [
          [1.5, 9.68],
          [1.53, 9.81],
          [1.53, 9.86],
        ],
        8,
        stone,
      )
      if (!south) {
        out.on(aisle, northPorch(fine), X(15.65), 0.15, 1.66)
        box(out.hit, [15.65, y + 0.83, -0.55], 2.76, 1.66, 10.6)
      } else if (fine) {
        for (const z of [4.97, 7.23]) {
          const center = aisle.at(15.65, z, 1.44)
          const f = new Face(center, [0, -1, 0])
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
    // South vestibule and lean-to.
    box(m, [17.7, -11.27, -0.53], 7, 1.89, 4.3, 0, brick)
    box(out.hit, [17.7, -11.27, -0.53], 7, 1.89, 4.3)
    m.face(
      [
        [14.03, -12.44, 3.74],
        [21.37, -12.44, 3.74],
        [21.37, -10.4, 4.37],
        [14.03, -10.4, 4.37],
      ],
      tile,
    )
    for (const x of [14.2, 21.2]) {
      const a: V3[] = [
        [x, -12.215, 3.77],
        [x, -10.4, 3.77],
        [x, -10.4, 4.35],
      ]
      m.face(x === 14.2 ? a.reverse() : a, brick)
      box(m, [x, -12.19, -0.53], 0.29, 0.19, 4.31, 0, stone)
    }
    for (const x of [17.12, 19.99]) out.put(door, [x, -12.23, 0.19])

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
