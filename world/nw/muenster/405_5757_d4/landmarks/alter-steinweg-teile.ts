// What the kit does not build by itself for alter-steinweg-neubau.ts: the round opening in the court, and stone, copings
// and canopy on the fronts. Block coordinates, heights above sea level.
import { lump, mould, stoneWindow, wall, holeOf } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'

const FRAME: Paint = { mat: 'stone', tint: '#cbbb98' },
  SAND: Paint = { mat: 'dressed', tint: '#c2ab7c' },
  ZINC: Paint = { mat: 'metal', tint: '#83898c' },
  DARK: Paint = { mat: 'metal', tint: '#3d3b39' },
  BRICK: Paint = { mat: 'brick', tint: '#775a4e' },
  PALE: Paint = { mat: 'plaster', tint: '#ddd5c4' },
  GREEN: Paint = { mat: 'foliage', tint: '#4c6233' }

const faceOf = (a: V2, b: V2, z: number) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { f: new Face([a[0], a[1], z], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]), l }
}

/** Roof of the ground floor between the houses, open in the middle down to a small round court. */
export function court(out: Part, P: (w: number, l: number) => V2, fine: boolean) {
  const m = out.m,
    top = 65.5,
    floor = 61,
    c = P(12.3, 8.84),
    R = 2.85,
    N = fine ? 24 : 12,
    ring = (r: number, z: number, n = N) =>
      Array.from({ length: n }, (_, i): V3 => {
        const a = (i / n) * Math.PI * 2
        return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z]
      }),
    yard: V2[] = [[70.84, 79.5], P(9.1, 4.6), P(9.1, 11.7), [79.4, 82.5], [74.46, 87.02], [72.42, 84.82], [74.2, 83.4]],
    deck = yard.map((p): V3 => [p[0], p[1], top])
  m.face(deck, { mat: 'paving', tint: '#b5ad9d' }, [ring(R, top)])
  m.face(ring(R, floor), { mat: 'paving-small', tint: '#a59c8b' })
  out.hit.solid = true
  out.hit.face(deck, 'plain', [ring(R, top, 8)])
  out.hit.face(ring(R + 0.3, floor, 8), 'plain')
  // the two sides towards the narrow yard behind Alter Steinweg 1
  for (const [a, b] of [
    [yard[5], yard[6]],
    [yard[6], yard[0]],
  ]) {
    const { f, l } = faceOf(a, b, 59.4)
    f.block(m, 0, 0, l, top - 59.4 + 0.9, -0.24, 0, BRICK)
    f.block(m, -0.02, top - 59.4 + 0.9, l + 0.02, top - 59.4 + 0.97, -0.28, 0.04, FRAME)
    m.face([f.at(l, top - 59.4, -0.24), f.at(0, top - 59.4, -0.24), f.at(0, top - 58.5, -0.24), f.at(l, top - 58.5, -0.24)], BRICK)
    f.block(out.hit, 0, 0, l, top - 59.4 + 0.9, -0.24, 0)
  }
  // pale stone ring, as bright as in the aerial picture
  lathe(
    m,
    [c[0], c[1], top],
    [
      [R + 0.32, -0.02],
      [R + 0.32, 0.45],
      [R, 0.45],
      [R, fine ? 0 : floor - top],
    ],
    N,
    { mat: 'plaster', tint: '#f1eee6' },
  )
  if (!fine) return
  const sides = 12,
    win = stoneWindow(
      { w: 1.05, h: 2.7, sashes: 1, transom: 0, bars: [1, 1], frame: '#4a4742', deep: 0.14, surround: 0, sill: 0, room: 'office' },
      true,
    ),
    cut = holeOf(1.05, 2.7),
    q = ring(R + 0.03, 0, sides)
  for (let i = 0; i < sides; i++) {
    const a = q[(i + 1) % sides],
      b = q[i],
      l = Math.hypot(a[0] - b[0], a[1] - b[1])
    wall(out, [a[0], a[1]], [b[0], b[1]], floor, top + 0.1, PALE, i % 3 ? [{ u: l / 2, v: floor + 0.25, part: win, ring: cut }] : [], true)
  }
  const rail = ring(R + 0.15, top + 0.95)
  tube(m, [...rail, rail[0]], 0.022, 6, DARK)
  for (let i = 0; i < N; i += 2) tube(m, [[rail[i][0], rail[i][1], top + 0.45], rail[i]], 0.014, 5, DARK)
  // a bed below, two troughs above
  lathe(
    m,
    [c[0], c[1], floor],
    [
      [1.2, 0],
      [1.2, 0.42],
      [1.08, 0.42],
      [1.08, 0.3],
      [0, 0.34],
    ],
    16,
    { mat: 'stone', tint: '#c9c2b2' },
  )
  for (let i = 0; i < 5; i++)
    lump(m, [c[0] + Math.cos(i * 1.26) * 0.55, c[1] + Math.sin(i * 1.26) * 0.55, floor + 0.62], 0.42, GREEN, 0.95, i + 3, 8)
  const turn = Math.atan2(yard[1][1] - yard[0][1], yard[1][0] - yard[0][0])
  for (const w of [15.4, 11.2]) {
    const p = P(w, 5.1)
    box(m, [p[0], p[1], top], 1.9, 0.55, 0.5, turn, { mat: 'metal', tint: '#6b6a66' })
    for (let i = -2; i <= 2; i++)
      lump(m, [p[0] + Math.cos(turn) * i * 0.38, p[1] + Math.sin(turn) * i * 0.38, top + 0.66], 0.3, GREEN, 0.9, i + 9, 7)
  }
}

/** Alter Fischmarkt 27 from the photo: stone mullions, string course, canopy, zinc coping and the pedestal on the gable. */
export function fischmarktFront(out: Part, d: V2, a: V2, z: number) {
  const m = out.m,
    { f, l } = faceOf(d, a, z)
  for (const [u, w, n] of [
    [1.35, 1.5, 2],
    [4.45, 2.95, 4],
    [7.55, 1.5, 2],
  ])
    for (let i = 1; i < n; i++) {
      const x = u - w / 2 + (w * i) / n
      f.block(m, x - 0.08, 4.72, x + 0.08, 7.32, -0.16, 0.035, { mat: 'stone', tint: '#c3ab7a' })
    }
  f.block(m, 3.45, 2.6, 5.45, 4.42, 0, 0.035, SAND)
  f.block(m, 0, 4.5, l, 4.62, 0, 0.13, { mat: 'metal', tint: '#5d5a56' })
  f.block(m, 1.1, 2.98, 7.8, 3.24, 0, 1.25, DARK)
  const ridge: V2 = [(4.9 / 8.8) * l, 77.9 - z],
    north = 77.9 - 4.86 * 1.1 - z,
    south = 77.9 - 3.95 * 1.1 - z
  mould(
    m,
    f,
    [[-0.02, north], ridge, [l + 0.02, south]],
    [
      [0, -0.1],
      [0.07, -0.1],
      [0.07, 0.34],
      [-0.4, 0.34],
      [-0.4, -0.1],
    ],
    ZINC,
  )
  f.block(m, -0.02, north - 0.32, 0.42, north - 0.02, -0.3, 0.1, SAND)
  f.block(m, l - 0.42, south - 0.32, l + 0.02, south - 0.02, -0.3, 0.1, SAND)
  f.block(m, ridge[0] - 0.62, ridge[1] - 0.55, ridge[0] + 0.62, ridge[1] + 0.42, -0.42, 0.08, SAND)
  f.block(m, ridge[0] - 0.42, ridge[1] + 0.42, ridge[0] + 0.42, ridge[1] + 1.55, -0.4, 0.04, SAND)
  f.block(m, ridge[0] - 0.58, ridge[1] + 1.55, ridge[0] + 0.58, ridge[1] + 1.67, -0.52, 0.16, ZINC)
  const p = f.at(ridge[0], ridge[1] + 1.65, -0.18)
  tube(m, [p, [p[0], p[1], p[2] + 1.35]], 0.02, 5, DARK, true)
  f.block(m, ridge[0] - 0.36, ridge[1] + 2.55, ridge[0] + 0.3, ridge[1] + 2.72, -0.19, -0.17, DARK)
}

/** Alter Steinweg 3: a string course over the shops and a narrow stone edge under the tiles of the gables. */
export function steinwegFronts(out: Part, F: (w: number, d?: number) => V2, west: V2, k1: V2, k2: V2) {
  const m = out.m,
    course = (a: V2, b: V2, z: number, v: number, p: Paint) => {
      const { f, l } = faceOf(a, b, z)
      f.block(m, 0, v, l, v + 0.16, 0, 0.09, p)
      return { f, l }
    },
    edge = (f: Face, line: V2[]) =>
      mould(
        m,
        f,
        line,
        [
          [0, -0.24],
          [0.05, -0.24],
          [0.05, -0.02],
          [0, -0.02],
        ],
        FRAME,
      )
  // the kit's stone ground floor leaves out the piece over a door
  const over = (f: Face, u: number, w: number, v0: number, v1: number) =>
    f.block(m, u - w / 2, v0, u + w / 2, v1, 0, 0.035, { mat: 'dressed', tint: '#c9b78f' })
  const a = course(F(11.4), F(2.8), 61.12, 4, FRAME)
  over(a.f, 4.32, 2.2, 3.28, 4)
  edge(a.f, [
    [0, 74 - 61.12],
    [a.l / 2, 78.3 - 61.12],
    [a.l, 74 - 61.12],
  ])
  const c = course(F(2.8), F(0), 61.3, 3.82, FRAME)
  over(c.f, 1.4, 1.5, 2.88, 3.82)
  const b = course(west, F(11.4), 61.12, 4, { mat: 'stone', tint: '#d3c5a4' }),
    half = b.l / 2
  edge(b.f, [
    [0, 73.78 - 61.12],
    [half, 76.5 - 61.12],
    [b.l, 73.76 - 61.12],
  ])
  const k = faceOf(k1, k2, 58.5)
  over(k.f, 1.9, 2.2, 2.48, 3.3)
  edge(k.f, [
    [0, 71.2 - 58.5],
    [k.l * 0.6526, 78.3 - 58.5],
    [k.l, 74.52 - 58.5],
  ])
}
