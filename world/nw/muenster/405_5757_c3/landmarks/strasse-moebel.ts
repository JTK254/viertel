// Street furniture of the old town that the kit does not have. Every part stands on its own foot at z = 0 and faces south (−y).
import { Part } from '../../../../../kit/landmark.ts'
import { bikeModel, bikeOf } from '../../../../../kit/bikes.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'

const DARK: Paint = { mat: 'paint', tint: '#34363a' },
  STEEL: Paint = { mat: 'metal', tint: '#a2a6a5' },
  GREY: Paint = { mat: 'metal', tint: '#83888a' }
const pole = (out: Part, r: number, h: number) => box(out.hit, [0, 0, 0], r * 2, r * 2, h, 0, 'plain')
/** Glass tube, seen from both sides. */
function tubeOfGlass(out: Part, x: number, y: number, z: number, r: number, h: number, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28319,
      b = ((i + 1) / n) * 6.28319,
      q: V3[] = [
        [x + Math.cos(a) * r, y + Math.sin(a) * r, z],
        [x + Math.cos(b) * r, y + Math.sin(b) * r, z],
        [x + Math.cos(b) * r, y + Math.sin(b) * r, z + h],
        [x + Math.cos(a) * r, y + Math.sin(a) * r, z + h],
      ]
    out.clear.face(q, 'plain')
    out.clear.face([...q].reverse(), 'plain')
  }
}

/** The lamp of the Domplatz since about 2018: a crossbar on a post, at each end a tube of clear glass, 4.7 m high. The bar runs left and right. */
export function lampTwo(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  pole(out, 0.08, 4.7)
  if (!fine) {
    box(m, [0, 0, 0], 0.1, 0.1, 3.8, 0, DARK)
    box(m, [0, 0, 3.68], 1.12, 0.07, 0.12, 0, DARK)
    for (const s of [-1, 1]) box(m, [s * 0.51, 0, 3.88], 0.18, 0.18, 0.8, 0, { mat: 'metal', tint: '#a9b0ae' })
    return out
  }
  lathe(
    m,
    [0, 0, 0],
    [
      [0.1, 0],
      [0.1, 0.015],
      [0.057, 0.03],
      [0.057, 3.33],
      [0.048, 3.34],
      [0.048, 3.7],
    ],
    10,
    DARK,
  )
  box(m, [0, 0, 3.68], 1.02, 0.062, 0.12, 0, DARK)
  for (const s of [-1, 1]) {
    const x = s * 0.51
    lathe(
      m,
      [x, 0, 3.62],
      [
        [0, 0],
        [0.045, 0],
        [0.045, 0.24],
        [0.11, 0.25],
        [0.113, 0.29],
        [0.09, 0.3],
      ],
      10,
      DARK,
    )
    // louvres above the foot, the reflector under the lid, between them the frosted burner
    lathe(
      m,
      [x, 0, 3.92],
      Array.from({ length: 9 }, (_, i): [number, number] => [i % 2 ? 0.064 : 0.08, i * 0.018]),
      8,
      STEEL,
    )
    lathe(
      m,
      [x, 0, 4.07],
      [
        [0.034, 0],
        [0.034, 0.36],
      ],
      8,
      { mat: 'glow', tint: '#d6d8cf', k: 0.7 },
    )
    lathe(
      m,
      [x, 0, 4.42],
      [
        [0.075, 0],
        [0.09, 0.05],
        [0.098, 0.06],
        [0.098, 0.24],
        [0.116, 0.245],
        [0.116, 0.275],
        [0, 0.29],
      ],
      10,
      STEEL,
    )
    lathe(
      m,
      [x, 0, 4.665],
      [
        [0.118, 0],
        [0.12, 0.02],
        [0.1, 0.04],
        [0, 0.045],
      ],
      10,
      DARK,
    )
    tubeOfGlass(out, x, 0, 3.91, 0.104, 0.76, 8)
  }
  return out
}

/** Three lanterns on a bundle of blue tubes, as in the Ludgeristraße. */
export function lampThree(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    BLUE: Paint = { mat: 'paint', tint: '#2c3c4d' }
  pole(out, 0.11, 4.2)
  if (!fine) {
    box(m, [0, 0, 0], 0.15, 0.15, 3.6, 0, BLUE)
    for (let i = 0; i < 3; i++)
      box(m, [Math.sin(i * 2.0944) * 0.49, -Math.cos(i * 2.0944) * 0.49, 3.65], 0.4, 0.4, 0.5, 0, { mat: 'paint', tint: '#6d7c89' })
    return out
  }
  lathe(
    m,
    [0, 0, 0],
    [
      [0.26, 0],
      [0.26, 0.05],
      [0.2, 0.06],
      [0.2, 0.12],
      [0.16, 0.13],
    ],
    14,
    { mat: 'concrete', tint: '#a19c90' },
  )
  lathe(
    m,
    [0, 0, 0.12],
    [
      [0.15, 0],
      [0.15, 0.03],
      [0.1, 0.05],
    ],
    12,
    BLUE,
  )
  for (let i = 0; i < 3; i++) {
    const a = i * 2.0944,
      s = Math.sin(a),
      c = -Math.cos(a),
      P = (r: number, z: number): V3 => [s * r, c * r, z],
      at = (z: number): V3 => P(0.49, z)
    tube(m, [P(0.052, 0.14), P(0.052, 3.62)], 0.045, 8, BLUE)
    tube(m, [P(0.06, 3.04), P(0.3, 3.04), P(0.42, 3.09), P(0.485, 3.2), P(0.49, 3.34), P(0.49, 3.5)], 0.024, 7, BLUE)
    tube(m, [P(0.05, 3.55), P(0.49, 3.55)], 0.02, 6, BLUE)
    lathe(
      m,
      at(3.46),
      [
        [0, 0],
        [0.05, 0],
        [0.05, 0.12],
        [0.085, 0.13],
        [0.085, 0.17],
        [0.1, 0.18],
        [0.1, 0.21],
        [0.05, 0.215],
      ],
      12,
      BLUE,
    )
    lathe(
      m,
      at(3.67),
      [
        [0.045, 0],
        [0.045, 0.28],
      ],
      8,
      { mat: 'glow', tint: '#d9d6c6', k: 0.7 },
    )
    for (let k = 0; k < 4; k++)
      box(
        m,
        [at(0)[0] + Math.cos(k * 1.5708 + 0.5) * 0.098, at(0)[1] + Math.sin(k * 1.5708 + 0.5) * 0.098, 3.67],
        0.014,
        0.014,
        0.34,
        k * 1.5708 + 0.5,
        BLUE,
      )
    lathe(
      m,
      at(3.95),
      [
        [0.285, 0],
        [0.285, 0.012],
        [0.12, 0.15],
        [0.1, 0.16],
        [0.1, 0.24],
        [0.125, 0.245],
        [0.12, 0.275],
        [0, 0.29],
      ],
      16,
      { mat: 'paint', tint: '#5b6c7c' },
    )
    lathe(
      m,
      at(3.945),
      [
        [0, 0.13],
        [0.11, 0.13],
        [0.28, 0.004],
      ],
      16,
      { mat: 'paint', tint: '#cfd3d2' },
    )
    tubeOfGlass(out, at(0)[0], at(0)[1], 3.67, 0.088, 0.3, 8)
  }
  lathe(
    m,
    [0, 0, 3.6],
    [
      [0.1, 0],
      [0.1, 0.05],
      [0.03, 0.09],
      [0, 0.1],
    ],
    10,
    BLUE,
  )
  return out
}

/** Old lanterns of the Prinzipalmarkt, two on a crossbar: the post before the Stadthausturm. */
export function lampPair(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    IRON: Paint = { mat: 'paint', tint: '#26292b' }
  pole(out, 0.09, 4.4)
  if (!fine) {
    box(m, [0, 0, 0], 0.12, 0.12, 3.7, 0, IRON)
    for (const s of [-1, 1]) box(m, [s * 0.42, 0, 3.7], 0.3, 0.3, 0.6, 0, { mat: 'plain', tint: '#c9c7bb' })
    return out
  }
  lathe(
    m,
    [0, 0, 0],
    [
      [0.11, 0],
      [0.11, 0.7],
      [0.095, 0.72],
      [0.062, 0.76],
      [0.055, 3.62],
      [0.075, 3.64],
      [0.075, 3.7],
      [0, 3.72],
    ],
    12,
    IRON,
  )
  tube(
    m,
    [
      [-0.42, 0, 3.6],
      [-0.3, 0, 3.5],
      [0, 0, 3.46],
      [0.3, 0, 3.5],
      [0.42, 0, 3.6],
    ],
    0.026,
    7,
    IRON,
  )
  for (const s of [-1, 1]) {
    lathe(
      m,
      [s * 0.42, 0, 3.58],
      [
        [0.03, 0],
        [0.05, 0.05],
        [0.1, 0.09],
        [0.105, 0.12],
      ],
      12,
      IRON,
    )
    lathe(
      m,
      [s * 0.42, 0, 3.7],
      [
        [0.1, 0],
        [0.17, 0.5],
      ],
      14,
      { mat: 'glow', tint: '#d9d6c8', k: 0.62 },
    )
    lathe(
      m,
      [s * 0.42, 0, 4.2],
      [
        [0.17, 0],
        [0.19, 0.005],
        [0.19, 0.035],
        [0.09, 0.09],
        [0.03, 0.1],
        [0.02, 0.15],
        [0, 0.16],
      ],
      14,
      IRON,
    )
  }
  return out
}

/** Steel cylinder with a ring of light on top; a row of them closes the Domplatz towards the Michaelisplatz. */
export function ringPost(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    BODY: Paint = { mat: 'paint', tint: '#47474a' }
  box(out.hit, [0, 0, 0], 0.27, 0.27, 0.93, 0, 'plain')
  if (!fine) {
    lathe(
      m,
      [0, 0, 0],
      [
        [0.137, 0],
        [0.137, 0.92],
        [0, 0.921],
      ],
      5,
      BODY,
    )
    return out
  }
  lathe(
    m,
    [0, 0, 0],
    [
      [0.137, 0],
      [0.137, 0.875],
    ],
    18,
    BODY,
  )
  lathe(
    m,
    [0, 0, 0.875],
    [
      [0.132, 0],
      [0.132, 0.016],
    ],
    18,
    { mat: 'glow', tint: '#c8502c', k: 0.75 },
  )
  lathe(
    m,
    [0, 0, 0.891],
    [
      [0.137, 0],
      [0.137, 0.025],
      [0.13, 0.032],
      [0, 0.033],
    ],
    18,
    { mat: 'metal', tint: '#77787a' },
  )
  return out
}

/** Thin iron post along a kerb. */
export function slimPost(fine: boolean, r = 0.038): Part {
  const out = new Part()
  box(out.hit, [0, 0, 0], r * 2.4, r * 2.4, 0.95, 0, 'plain')
  if (fine)
    lathe(
      out.m,
      [0, 0, 0],
      [
        [r * 1.3, 0],
        [r * 1.3, 0.012],
        [r, 0.02],
        [r, 0.84],
        [r * 1.15, 0.845],
        [r * 1.15, 0.885],
        [r * 0.85, 0.94],
        [0, 0.96],
      ],
      10,
      DARK,
    )
  return out
}

/** Litter bin of dark polished granite under a bent steel frame. */
export function graniteBin(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  box(out.hit, [0, 0, 0], 0.62, 0.46, 1, 0, 'plain')
  if (!fine) return out
  box(m, [0, 0, 0.02], 0.6, 0.44, 0.76, 0, { mat: 'concrete', tint: '#3f4242' })
  box(m, [0, 0, 0.78], 0.64, 0.48, 0.05, 0, STEEL)
  for (const x of [-0.31, 0.31]) box(m, [x, 0, 0.8], 0.025, 0.46, 0.17, 0, STEEL)
  for (const e of [-1, 1]) {
    const q: V3[] = [
        [0, -0.25, 1.17],
        [0, 0.25, 1.17],
        [-0.34 * e, 0.25, 0.97],
        [-0.34 * e, -0.25, 0.97],
      ],
      s = e > 0 ? q : [...q].reverse()
    m.face(s, STEEL)
    m.face(
      [...s].reverse().map((p): V3 => [p[0], p[1], p[2] - 0.02]),
      STEEL,
    )
  }
  return out
}

/** Bin that presses its litter, before the hall of the government building: 0.91 m wide, 1.24 m high in front and 1.39 m behind (photo of 2023), two solar panels on its slanting lid. */
export function litterPress(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [x, y, lo, front, back] = [0.455, 0.36, 0.21, 1.24, 1.39],
    BODY: Paint = { mat: 'lacquer', tint: '#474a53' },
    lid = (u: number, v: number, lift = 0): V3 => [u, v, front + ((back - front) * (v + y)) / (2 * y) + lift]
  box(out.hit, [0, 0, 0], 0.95, 0.76, 1.3, 0, 'plain')
  if (!fine) return out
  box(m, [0, 0, -0.1], 0.98, 0.79, lo + 0.1, 0, { mat: 'concrete', tint: '#92959a' })
  m.face([[-x, -y, lo], [x, -y, lo], lid(x, -y), lid(-x, -y)], BODY)
  m.face([[x, -y, lo], [x, y, lo], lid(x, y), lid(x, -y)], BODY)
  m.face([[-x, y, lo], [-x, -y, lo], lid(-x, -y), lid(-x, y)], BODY)
  m.face([[x, y, lo], [-x, y, lo], lid(-x, y), lid(x, y)], BODY)
  m.face([lid(-x, -y), lid(x, -y), lid(x, y), lid(-x, y)], BODY)
  for (const u of [-0.21, 0.21])
    m.face([lid(u - 0.19, -0.27, 0.006), lid(u + 0.19, -0.27, 0.006), lid(u + 0.19, 0.27, 0.006), lid(u - 0.19, 0.27, 0.006)], {
      mat: 'lacquer',
      tint: '#7d868d',
    })
  m.face(
    [
      [0.27, -y - 0.004, 0.92],
      [0.36, -y - 0.004, 0.92],
      [0.36, -y - 0.004, 1.1],
      [0.27, -y - 0.004, 1.1],
    ],
    { mat: 'paint', tint: '#cfd0ce' },
  )
  for (const z of [0.215, 0.66])
    m.face(
      [
        [-x, -y - 0.003, z],
        [x, -y - 0.003, z],
        [x, -y - 0.003, z + 0.012],
        [-x, -y - 0.003, z + 0.012],
      ],
      { mat: 'paint', tint: '#2b2c31' },
    )
  return out
}

/** Signs on a galvanised post. `s`: what it shows, `z`: its middle, all facing −y. */
export type Sign = {
  s: 'no-entry' | 'no-stopping' | 'give-way' | 'crossing' | 'one-way' | 'plate' | 'walk' | 'stop' | 'closed' | 'board'
  z: number
}
export function signPost(list: Sign[], h: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m
  pole(out, 0.05, h)
  if (!fine) return out
  lathe(
    m,
    [0, 0, 0],
    [
      [0.032, 0],
      [0.032, h],
      [0, h + 0.015],
    ],
    9,
    GREY,
  )
  const Y = -0.05,
    flat = (ring: [number, number][], z: number, tint: string, y = Y) =>
      m.face(
        ring.map(([x, v]): V3 => [x, y, z + v]),
        { mat: 'paint', tint },
      ),
    disc = (r: number, n = 22): [number, number][] =>
      Array.from({ length: n }, (_, i): [number, number] => [Math.cos((i / n) * 6.28319) * r, Math.sin((i / n) * 6.28319) * r]),
    back = (ring: [number, number][], z: number) =>
      m.face(
        [...ring].reverse().map(([x, v]): V3 => [x, Y + 0.004, z + v]),
        GREY,
      ),
    bar = (w: number, t: number, z: number, tint: string, dx = 0, y = Y - 0.004) =>
      flat(
        [
          [dx - w / 2, -t / 2],
          [dx + w / 2, -t / 2],
          [dx + w / 2, t / 2],
          [dx - w / 2, t / 2],
        ],
        z,
        tint,
        y,
      ),
    tri = (r: number, up: boolean): [number, number][] =>
      [0, 1, 2].map((i): [number, number] => [
        Math.cos((up ? 1.5708 : -1.5708) + i * 2.0944) * r,
        Math.sin((up ? 1.5708 : -1.5708) + i * 2.0944) * r,
      ])
  for (const { s, z } of list) {
    if (s === 'plate') {
      const p: [number, number][] = [
        [-0.21, -0.12],
        [0.21, -0.12],
        [0.21, 0.12],
        [-0.21, 0.12],
      ]
      flat(p, z, '#d5d5cf')
      back(p, z)
      bar(0.24, 0.02, z + 0.03, '#2b2b2b')
      bar(0.16, 0.02, z - 0.03, '#2b2b2b')
    } else if (s === 'board') {
      // larger plate with three lines
      const p: [number, number][] = [
        [-0.3, -0.225],
        [0.3, -0.225],
        [0.3, 0.225],
        [-0.3, 0.225],
      ]
      flat(p, z, '#2b2b2b', Y + 0.001)
      back(p, z)
      flat(
        p.map(([x, v]): [number, number] => [x * 0.955, v * 0.94]),
        z,
        '#d5d5cf',
        Y - 0.002,
      )
      for (const [w, dx, v] of [
        [0.24, -0.08, 0.11],
        [0.18, -0.06, 0],
        [0.2, 0, -0.12],
      ])
        bar(w, 0.035, z + v, '#2b2b2b', dx, Y - 0.005)
      bar(0.13, 0.05, z + 0.115, '#2b2b2b', 0.17, Y - 0.005)
    } else if (s === 'closed') {
      // white disc in a red ring: no vehicles
      flat(disc(0.3), z, '#a8242a')
      back(disc(0.3), z)
      flat(disc(0.235), z, '#d8d7d0', Y - 0.003)
    } else if (s === 'stop') {
      // bus stop: the round sign with an H, seen from both sides along the street, a board with the times below it
      const both = (ring: [number, number][], tint: string, lift: number) => {
        m.face(
          ring.map(([x, v]): V3 => [x, -0.038 - lift, z + v]),
          { mat: 'paint', tint },
        )
        m.face(
          [...ring].reverse().map(([x, v]): V3 => [x, 0.038 + lift, z + v]),
          { mat: 'paint', tint },
        )
      }
      both(disc(0.225), '#2c7048', 0)
      both(disc(0.182), '#cfa92e', 0.003)
      for (const x of [-0.066, 0.066])
        both(
          [
            [x - 0.02, -0.105],
            [x + 0.02, -0.105],
            [x + 0.02, 0.105],
            [x - 0.02, 0.105],
          ],
          '#2c7048',
          0.006,
        )
      both(
        [
          [-0.047, -0.018],
          [0.047, -0.018],
          [0.047, 0.018],
          [-0.047, 0.018],
        ],
        '#2c7048',
        0.006,
      )
      box(m, [0, -0.06, 1.12], 0.34, 0.05, 0.62, 0, GREY)
      flat(
        [
          [-0.145, -0.28],
          [0.145, -0.28],
          [0.145, 0.28],
          [-0.145, 0.28],
        ],
        1.43,
        '#d5d5cf',
        -0.087,
      )
      for (let i = 0; i < 6; i++)
        flat(
          [
            [-0.12, -0.008],
            [0.12 - (i % 3) * 0.04, -0.008],
            [0.12 - (i % 3) * 0.04, 0.008],
            [-0.12, 0.008],
          ],
          1.62 - i * 0.075,
          '#55595b',
          -0.09,
        )
    } else if (s === 'walk') {
      const p: [number, number][] = [
        [-0.3, -0.3],
        [0.3, -0.3],
        [0.3, 0.3],
        [-0.3, 0.3],
      ]
      flat(p, z, '#d5d5cf')
      flat(disc(0.25), z, '#1f4f8c', Y - 0.003)
      back(p, z)
    } else if (s === 'give-way' || s === 'crossing') {
      const up = s === 'crossing'
      flat(tri(0.4, up), z, '#a8242a')
      flat(tri(0.27, up), z, '#d8d7d0', Y - 0.003)
      back(tri(0.4, up), z)
      if (up) {
        bar(0.045, 0.2, z + 0.01, '#222222', 0, Y - 0.006)
        bar(0.16, 0.04, z - 0.01, '#222222', 0, Y - 0.006)
      }
    } else {
      flat(disc(0.3), z, '#d5d5cf')
      back(disc(0.3), z)
      flat(disc(0.29), z, s === 'one-way' ? '#1f4f8c' : '#a8242a', Y - 0.003)
      if (s === 'no-entry') bar(0.44, 0.095, z, '#dcdbd5', 0, Y - 0.006)
      if (s === 'no-stopping') {
        flat(disc(0.235), z, '#1f4f8c', Y - 0.005)
        for (const e of [-1, 1])
          m.face(
            [
              [-0.2, -0.17 * e - 0.03],
              [0.2, 0.17 * e - 0.03],
              [0.2, 0.17 * e + 0.03],
              [-0.2, -0.17 * e + 0.03],
            ].map(([x, v]): V3 => [x, Y - 0.008 - (e > 0 ? 0.001 : 0), z + v]),
            { mat: 'paint', tint: '#a8242a' },
          )
      }
      if (s === 'one-way') {
        bar(0.055, 0.3, z - 0.03, '#dcdbd5', 0, Y - 0.006)
        flat(
          [
            [-0.11, 0.07],
            [0, -0.02],
            [0.11, 0.07],
            [0, 0.19],
          ].map(([x, v]): [number, number] => [x, v]),
          z,
          '#dcdbd5',
          Y - 0.007,
        )
      }
    }
    for (const e of [-0.1, 0.1]) box(m, [0, -0.02, z + e - 0.01], 0.09, 0.075, 0.02, 0, GREY)
  }
  return out
}

/** A bicycle on its stand, in the colour its number gives it. */
export function bicycle(seed: number, lean = 0.09): Part {
  const out = new Part(),
    { kind, paint, basket } = bikeOf(seed),
    src = bikeModel(kind, 2, basket),
    m = out.m,
    c = [1, 3, 5].map(i => parseInt(paint.slice(i, i + 2), 16)),
    s = Math.sin(lean),
    k = Math.cos(lean)
  box(out.hit, [0, 0, 0], 0.3, 1.7, 1, 0, 'plain')
  const solid = m.solid
  m.solid = false
  const f = m.verts
  for (let i = 0; i < src.verts; i++) {
    const [x, y, z] = [src.pos[i * 3], src.pos[i * 3 + 1], src.pos[i * 3 + 2]],
      j = m.vert(x * k + z * s, y, z * k - x * s, 0, 0, 1, src.uv[i * 2], src.uv[i * 2 + 1]),
      nx = src.nor[i * 4],
      nz = src.nor[i * 4 + 2]
    m.nor[j * 4] = Math.round(nx * k + nz * s)
    m.nor[j * 4 + 1] = src.nor[i * 4 + 1]
    m.nor[j * 4 + 2] = Math.round(nz * k - nx * s)
    m.nor[j * 4 + 3] = src.nor[i * 4 + 3]
    m.uv[j * 2] = src.uv[i * 2]
    m.uv[j * 2 + 1] = src.uv[i * 2 + 1]
    const white = src.col[i * 4] > 200 && src.col[i * 4 + 1] > 200 && src.col[i * 4 + 2] > 200
    for (let e = 0; e < 3; e++) m.col[j * 4 + e] = white ? Math.round((src.col[i * 4 + e] * c[e]) / 255) : src.col[i * 4 + e]
    m.col[j * 4 + 3] = src.col[i * 4 + 3]
  }
  for (let i = 0; i < src.inds; i += 3) m.tri(f + src.idx[i], f + src.idx[i + 1], f + src.idx[i + 2])
  m.solid = solid
  return out
}

/** Awning on two folding arms. Its back edge lies on the wall (y = 0) at height `top`, it reaches `d` metres out towards −y. */
export function awning(w: number, d: number, top: number, tint: string, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    low = top - d * 0.32,
    q = (x: number, y: number, z: number): V3 => [x, y, z],
    both = (r: V3[], k = 1) => {
      m.face(r, { mat: 'plain', tint })
      m.face([...r].reverse(), { mat: 'plain', tint, k: 0.88 * k })
    }
  both([q(-w / 2, -d, low), q(w / 2, -d, low), q(w / 2, -0.08, top), q(-w / 2, -0.08, top)])
  if (!fine) return out
  // a plain strip of cloth hangs from the front bar (photo of 2022)
  both([q(-w / 2, -d, low - 0.2), q(w / 2, -d, low - 0.2), q(w / 2, -d, low), q(-w / 2, -d, low)], 0.94)
  box(m, [0, -d, low - 0.02], w, 0.05, 0.05, 0, GREY)
  box(m, [0, -0.09, top - 0.02], w + 0.06, 0.14, 0.13, 0, { mat: 'metal', tint: '#b2b3ae' })
  for (const s of [-1, 1])
    tube(
      m,
      [
        [s * (w / 2 - 0.3), -0.08, top - 0.12],
        [s * (w / 2 - 0.75), -d * 0.5, (top + low) / 2 - 0.12],
        [s * (w / 2 - 0.35), -d + 0.05, low],
      ],
      0.02,
      5,
      GREY,
    )
  return out
}

/** Large square parasol of a beer garden, 4 m wide. */
export function squareParasol(size: number, tint: string, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    s = size / 2,
    eave = 2.35,
    top = eave + size * 0.17,
    c: V3[] = [
      [-s, -s, eave],
      [s, -s, eave],
      [s, s, eave],
      [-s, s, eave],
    ]
  for (let i = 0; i < 4; i++) {
    const a = c[i],
      b = c[(i + 1) % 4],
      low = (p: V3): V3 => [p[0], p[1], p[2] - 0.2]
    m.face([a, b, [0, 0, top]], { mat: 'plain', tint })
    m.face([b, a, [0, 0, top - 0.02]], { mat: 'plain', tint, k: 0.86 })
    if (!fine) continue
    m.face([low(a), low(b), b, a], { mat: 'plain', tint })
    m.face([low(b), low(a), a, b], { mat: 'plain', tint, k: 0.86 })
    tube(
      m,
      [
        [0, 0, top - 0.06],
        [a[0], a[1], eave - 0.03],
      ],
      0.014,
      5,
      GREY,
    )
    tube(
      m,
      [
        [0, 0, 1.75],
        [a[0] * 0.55, a[1] * 0.55, eave + (top - eave) * 0.45 - 0.05],
      ],
      0.011,
      5,
      GREY,
    )
  }
  if (fine) {
    lathe(
      m,
      [0, 0, 0],
      [
        [0.035, 0],
        [0.035, top + 0.06],
        [0, top + 0.09],
      ],
      9,
      GREY,
    )
    box(m, [0, 0, 0], 0.9, 0.9, 0.08, 0, { mat: 'concrete', tint: '#8f8d86' })
  }
  pole(out, 0.05, 2.2)
  return out
}

/** Beams of white steel laid over the corners given in world order, on posts along both long sides. */
export function frameRoof(m: Mesh, hit: Mesh, corners: [V3, V3, V3, V3], n: number, size: number, tint: string, ground: number) {
  const [a, b, c, d] = corners, // a → b one long side, d → c the other
    lin = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t],
    paint: Paint = { mat: 'paint', tint },
    beam = (p: V3, q: V3) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1])
      box(m, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2]], L + size, size, size * 1.35, Math.atan2(q[1] - p[1], q[0] - p[0]), paint, true)
    }
  beam(a, b)
  beam(d, c)
  for (let i = 0; i <= n; i++) {
    const p = lin(a, b, i / n),
      q = lin(d, c, i / n)
    beam(p, q)
    for (const e of [p, q]) {
      box(m, [e[0], e[1], ground], size * 0.8, size * 0.8, e[2] - ground, Math.atan2(b[1] - a[1], b[0] - a[0]), paint)
      box(hit, [e[0], e[1], ground], size, size, e[2] - ground, 0, 'plain')
    }
  }
}
/** Old lantern of the Prinzipalmarkt on its own post, as before the arches of the town hall (photo of April 2026: 4.7 m high). */
export function lampOne(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    IRON: Paint = { mat: 'paint', tint: '#26292b' }
  pole(out, 0.08, 4.6)
  if (!fine) {
    box(m, [0, 0, 0], 0.1, 0.1, 3.95, 0, IRON)
    box(m, [0, 0, 3.95], 0.32, 0.32, 0.66, 0, { mat: 'plain', tint: '#c9c7bb' })
    return out
  }
  lathe(
    m,
    [0, 0, 0],
    [
      [0.1, 0],
      [0.1, 0.72],
      [0.085, 0.74],
      [0.055, 0.8],
      [0.048, 3.66],
      [0.075, 3.68],
      [0.075, 3.74],
      [0.05, 3.78],
      [0.105, 3.94],
      [0.115, 3.97],
    ],
    12,
    IRON,
  )
  for (const s of [-1, 1]) box(m, [s * 0.13, 0, 3.12], 0.2, 0.03, 0.03, 0, IRON, true)
  lathe(
    m,
    [0, 0, 3.96],
    [
      [0.115, 0],
      [0.19, 0.56],
    ],
    14,
    { mat: 'glow', tint: '#d9d6c8', k: 0.62 },
  )
  lathe(
    m,
    [0, 0, 4.52],
    [
      [0.19, 0],
      [0.222, 0.006],
      [0.222, 0.05],
      [0.12, 0.12],
      [0.04, 0.135],
      [0.025, 0.2],
      [0, 0.21],
    ],
    14,
    IRON,
  )
  return out
}

/** Post with brown arrows to the sights at the corner of the Michaelisplatz. `arms`: compass direction, height, colour of the plate; the post itself stands for bearing 180. */
export function guidePost(arms: [number, number, string][], fine: boolean): Part {
  const out = new Part(),
    m = out.m
  pole(out, 0.05, 3.5)
  if (!fine) return out
  lathe(
    m,
    [0, 0, 0],
    [
      [0.036, 0],
      [0.036, 3.5],
      [0, 3.515],
    ],
    9,
    GREY,
  )
  for (const [b, z, tint] of arms) {
    const a = ((90 - b) * Math.PI) / 180,
      [c, s] = [Math.cos(a), Math.sin(a)],
      P = (u: number, v: number, d: number): V3 => [c * u - s * d, s * u + c * d, z + v],
      two = (ring: [number, number][], t: string, d: number) => {
        m.face(
          ring.map(([u, v]) => P(u, v, -d)),
          { mat: 'paint', tint: t },
        )
        m.face(
          [...ring].reverse().map(([u, v]) => P(u, v, d)),
          { mat: 'paint', tint: t },
        )
      },
      white = tint === '#d5d5cf'
    two(
      [
        [0.03, -0.075],
        [0.72, -0.075],
        [0.72, 0.075],
        [0.03, 0.075],
      ],
      white ? '#4a4e50' : '#d5d5cf',
      0.012,
    )
    two(
      [
        [0.042, -0.063],
        [0.708, -0.063],
        [0.708, 0.063],
        [0.042, 0.063],
      ],
      tint,
      0.015,
    )
    // a line for the name and the arrow at its end
    const ink = white ? '#2b2e30' : '#d5d5cf'
    two(
      [
        [0.1, -0.018],
        [0.5, -0.018],
        [0.5, 0.018],
        [0.1, 0.018],
      ],
      ink,
      0.018,
    )
    if (!white) {
      two(
        [
          [0.56, -0.009],
          [0.64, -0.009],
          [0.64, 0.009],
          [0.56, 0.009],
        ],
        ink,
        0.018,
      )
      two(
        [
          [0.63, -0.04],
          [0.68, 0],
          [0.63, 0.04],
        ],
        ink,
        0.018,
      )
    }
  }
  return out
}

/** A table with chairs around it. `round`: white top, brown weave (beer garden of Domplatz 6); `wood`: slats of brown wood; `dark`: black tops, chairs on bent steel (town hall). */
export type Seats = 'round' | 'wood' | 'dark'
const SEATS: Record<Seats, { top: Paint; foot: Paint; seat: Paint; leg: Paint; back: number }> = {
  round: {
    top: { mat: 'paint', tint: '#c9c6be' },
    foot: { mat: 'metal', tint: '#6b6d6c' },
    seat: { mat: 'plain', tint: '#7d6a5a' },
    leg: { mat: 'metal', tint: '#8d8f8d' },
    back: 0.4,
  },
  wood: {
    top: { mat: 'wood', tint: '#8a6547' },
    foot: { mat: 'metal', tint: '#3f4141' },
    seat: { mat: 'wood', tint: '#93704f' },
    leg: { mat: 'metal', tint: '#3f4141' },
    back: 0.4,
  },
  dark: {
    top: { mat: 'paint', tint: '#2d2e30' },
    foot: { mat: 'metal', tint: '#46484a' },
    seat: { mat: 'plain', tint: '#2f3032' },
    leg: { mat: 'metal', tint: '#9b9d9c' },
    back: 0.36,
  },
}
export function tableSet(kind: Seats, seats: number, seed: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    K = SEATS[kind],
    r = random(seed * 77 + 5)
  box(out.hit, [0, 0, 0], 0.7, 0.7, 0.75, 0, 'plain')
  if (!fine) return out
  if (kind === 'round')
    lathe(
      m,
      [0, 0, 0.71],
      [
        [0.02, 0],
        [0.4, 0.005],
        [0.4, 0.03],
        [0, 0.031],
      ],
      14,
      K.top,
    )
  else if (kind === 'wood')
    for (let i = 0; i < 5; i++)
      box(m, [-0.32 + i * 0.16, 0, 0.71], 0.148, 0.8, 0.028, 0, { mat: 'wood', tint: '#8a6547', k: 0.94 + r() * 0.12 }, true)
  else box(m, [0, 0, 0.71], 0.7, 0.7, 0.025, 0, K.top, true)
  box(m, [0, 0, 0.02], 0.05, 0.05, 0.69, 0, K.foot)
  for (const a of [0.785, -0.785]) box(m, [0, 0, 0], 0.56, 0.05, 0.03, a, K.foot)
  const first = r() * 6.28
  for (let i = 0; i < seats; i++) {
    const a = (kind === 'round' ? first : 0) + (i * 6.28319) / Math.max(seats, 2) + (r() - 0.5) * 0.3,
      d = 0.62 + r() * 0.12,
      turn = a - Math.PI / 2 + (r() - 0.5) * 0.25,
      cx = Math.cos(a) * d,
      cy = Math.sin(a) * d,
      [c, s] = [Math.cos(turn), Math.sin(turn)],
      P = (x: number, y: number, z: number): V3 => [cx + x * c - y * s, cy + x * s + y * c, z]
    // the chair looks at the table: its back stands on the far side (+y of its own axes)
    box(m, P(0, 0, 0.43), 0.44, 0.42, 0.035, turn, K.seat, true)
    box(m, P(0, 0.2, 0.52), 0.42, 0.03, K.back, turn, K.seat, true)
    for (const x of [-0.21, 0.21]) {
      box(m, P(x, -0.19, 0), 0.026, 0.026, 0.62, turn, K.leg)
      box(m, P(x, 0.2, 0), 0.026, 0.026, 0.88, turn, K.leg)
      box(m, P(x, 0, 0.62), 0.03, 0.42, 0.022, turn, K.leg, true)
    }
  }
  return out
}

/** A low table of pale boards with a bench along both sides, all on box legs. The long side runs along x. */
export function benchSet(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    top = (k: number): Paint => ({ mat: 'wood', tint: '#b3aea2', k }),
    LEG: Paint = { mat: 'wood', tint: '#9c978b' }
  box(out.hit, [0, 0, 0], 1.6, 1.5, 0.72, 0, 'plain')
  if (!fine) return out
  for (const [y, w, z] of [
    [0, 0.62, 0.7],
    [-0.62, 0.28, 0.42],
    [0.62, 0.28, 0.42],
  ]) {
    const n = w > 0.5 ? 3 : 1
    for (let i = 0; i < n; i++)
      box(m, [0, y + (i - (n - 1) / 2) * (w / n), z - 0.05], 1.6, w / n - 0.012, 0.05, 0, top(0.95 + i * 0.04), true)
    for (const x of [-0.66, 0.66]) box(m, [x, y, 0], 0.09, w * 0.86, z - 0.05, 0, LEG)
  }
  return out
}

/** Black table tops tipped up and stood together, their crossed feet showing (April 2026). */
export function foldedTables(n: number): Part {
  const out = new Part(),
    m = out.m
  box(out.hit, [0, 0, 0], 0.75, 0.2 + n * 0.16, 1, 0, 'plain')
  for (let i = 0; i < n; i++) {
    const y = i * 0.17
    box(m, [0.03 * (i % 2), y, 0.32], 0.7, 0.025, 0.7, 0, { mat: 'paint', tint: '#2d2e30' }, true)
    box(m, [0.03 * (i % 2), y - 0.03, 0.02], 0.045, 0.045, 0.66, 0, { mat: 'metal', tint: '#7d7f7f' })
    for (const a of [0.785, -0.785]) box(m, [0.03 * (i % 2), y - 0.05, 0], 0.5, 0.04, 0.03, a, { mat: 'metal', tint: '#46484a' })
    if (!i)
      for (const e of [-1, 1]) {
        const q: V3[] = [
          [-0.17, y - 0.05, 0.67 - e * 0.17 - 0.02],
          [0.17, y - 0.05, 0.67 + e * 0.17 - 0.02],
          [0.17, y - 0.05, 0.67 + e * 0.17 + 0.02],
          [-0.17, y - 0.05, 0.67 - e * 0.17 + 0.02],
        ]
        m.face(q, { mat: 'metal', tint: '#8f9190' })
      }
  }
  return out
}

/** Flower trough on a frame of white tubes that closes the terrace of the town hall. */
export function trough(seed: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    r = random(seed * 31 + 3),
    WHITE: Paint = { mat: 'paint', tint: '#d8d7d1' }
  box(out.hit, [0, 0, 0], 1.2, 0.42, 0.9, 0, 'plain')
  if (!fine) {
    box(m, [0, 0, 0.62], 1.16, 0.38, 0.2, 0, { mat: 'paint', tint: '#b5aa9d' })
    return out
  }
  box(m, [0, 0, 0.64], 1.12, 0.36, 0.16, 0, { mat: 'paint', tint: '#b5aa9d' }, true)
  box(m, [0, 0, 0.8], 1.08, 0.32, 0.012, 0, 'soil')
  for (const x of [-0.58, 0.58]) for (const y of [-0.19, 0.19]) box(m, [x, y, 0], 0.03, 0.03, 0.83, 0, WHITE)
  for (const y of [-0.19, 0.19]) for (const z of [0.36, 0.81]) box(m, [0, y, z], 1.19, 0.028, 0.028, 0, WHITE, true)
  for (const x of [-0.58, 0.58]) for (const z of [0.36, 0.81]) box(m, [x, 0, z], 0.028, 0.38, 0.028, 0, WHITE, true)
  // blades and leaves standing out of the soil, yellow blossoms between them
  for (let i = 0; i < 44; i++) {
    const x = -0.5 + (i / 43) * 1 + (r() - 0.5) * 0.05,
      y = (r() - 0.5) * 0.24,
      a = r() * 6.28,
      [c, q] = [Math.cos(a), Math.sin(a)],
      w = 0.022 + r() * 0.02,
      h = 0.07 + r() * 0.1,
      l = 0.03 + r() * 0.07,
      ring: V3[] = [
        [x - q * w, y + c * w, 0.8],
        [x + q * w, y - c * w, 0.8],
        [x + c * l + q * w * 0.8, y + q * l - c * w * 0.8, 0.8 + h * 0.75],
        [x + c * l * 1.5, y + q * l * 1.5, 0.8 + h],
        [x + c * l - q * w * 0.8, y + q * l + c * w * 0.8, 0.8 + h * 0.75],
      ],
      leaf: Paint = { mat: 'plain', tint: ['#4c6a35', '#5b7a3c', '#40602f'][i % 3] }
    m.face(ring, leaf)
    m.face([...ring].reverse(), { ...leaf, k: 0.85 })
    if (i % 4 === 1)
      lathe(
        m,
        [x + c * l, y + q * l, 0.79 + h],
        [
          [0.012, 0],
          [0.034, 0.02],
          [0.03, 0.034],
          [0, 0.028],
        ],
        6,
        { mat: 'plain', tint: i % 8 === 1 ? '#d3b02e' : '#c98f24' },
      )
  }
  return out
}

/** Tub of pale concrete with a clipped yew, beside the main portal of the Borromaeum. */
export function yewTub(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    TUB: Paint = { mat: 'concrete', tint: '#b59f7a' }
  box(out.hit, [0, 0, 0], 1.2, 0.6, 1.4, 0, 'plain')
  const ring = (w: number, d: number, z: number): V3[] => [[-w, -d, z], [w, -d, z], [w, d, z], [-w, d, z]] // prettier-ignore
  const [low, top] = [ring(0.52, 0.24, 0), ring(0.6, 0.3, 0.46)]
  for (let i = 0; i < 4; i++) m.face([low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i]], TUB)
  if (fine) {
    const [rim, inner] = [ring(0.6, 0.3, 0.52), ring(0.52, 0.22, 0.52)]
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4
      m.face([top[i], top[k], rim[k], rim[i]], TUB)
      m.face([rim[i], rim[k], inner[k], inner[i]], TUB)
    }
    m.face(ring(0.52, 0.22, 0.49), 'soil')
  }
  lathe(m, [0, 0, 0.47], [[0.12, 0], [0.27, 0.1], [0.3, 0.26], [0.25, 0.5], [0.17, 0.78], [0.08, 0.98], [0, 1.03]], fine ? 11 : 5, { mat: 'foliage', tint: '#2f4226', uv: 1.5 }) // prettier-ignore
  return out
}
export { random }
