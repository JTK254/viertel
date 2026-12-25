// The two court fronts of the Geomuseum wings: blind round arches in the brick with a stone-framed window in
// each, a door with steps, the ramp along the southern wing. The recipe cuts the holes (same places and sizes),
// this fills them. Axes and heights were read from the solved photo from the museum window opposite.
import { band, IRON, stoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick-fine', tint: '#76503f' },
  stone: Paint = { mat: 'stone', tint: '#ceb993' },
  sand: Paint = { mat: 'ashlar', tint: '#b19c78' },
  leaf: Paint = { mat: 'paint', tint: '#d9d3c2' }
const SILL = 60.4,
  SPRING = 61.4,
  FOOT = 59.35,
  DOOR = 59.65,
  R = 0.95

type Front = { a: V2; b: V2; arches: number[]; door: number; windows: number[]; upper: number[] }
export const FRONTS: Front[] = [
  // the walls run from left to right, seen from the court
  {
    a: [177.04, 140.73],
    b: [156.87, 142.53],
    arches: [4.7, 7.87, 11.02, 13.94],
    door: 16.45,
    windows: [18.97],
    upper: [1.7, 4.7, 7.87, 11.02, 13.94, 16.5, 18.97],
  },
  {
    a: [158.21, 159.94],
    b: [178.56, 158.39],
    arches: [7.65, 10.55, 13.6, 16.7],
    door: 4.92,
    windows: [2.4],
    upper: [2.4, 4.9, 7.6, 10.5, 13.6, 16.7],
  },
]

/** Everything in block coordinates, `Z` is the height above sea level of its zero. */
const red: Paint = { mat: 'paint', tint: '#9c4a30' },
  zinc: Paint = { mat: 'metal', tint: '#6d6f6e' }
/** Up from the slope, the corners of the hatch from the upper left on, both ends of the snow guard. */
const ROOFS: [V3, [V3, V3, V3, V3], [V3, V3]][] = [
  [
    [0.05, 0.71, 0.7],
    [
      [180.4, 140.26, 69.4],
      [179.7, 140.31, 69.4],
      [179.76, 141.1, 68.5],
      [180.46, 141.05, 68.5],
    ],
    [
      [184.2, 142.13, 66.68],
      [177.9, 142.58, 66.68],
    ],
  ],
  [
    [-0.05, -0.71, 0.7],
    [
      [181.7, 159.05, 69.4],
      [182.4, 159.0, 69.4],
      [182.33, 158.17, 68.5],
      [181.63, 158.22, 68.5],
    ],
    [
      [179.3, 156.84, 66.72],
      [186.9, 156.26, 66.72],
    ],
  ],
]
export function wingFronts(fine: boolean, Z: number): Part {
  const out = new Part(),
    m = out.m,
    pane = (h: number) =>
      stoneWindow(
        {
          w: 0.95,
          h,
          sashes: 2,
          bars: [1, 4],
          transom: 0.68,
          frame: '#f1ede2',
          fw: 0.05,
          deep: 0.12,
          trim: stone,
          surround: 0.17,
          proud: 0.03,
          room: 'hall',
        },
        fine,
      ),
    low = pane(1.65),
    high = pane(1.78)
  for (const { a, b, arches, door, windows, upper } of FRONTS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0])
    for (const u of upper) out.on(f, high, u, 63.87 - Z)
    for (const u of windows) out.on(f, low, u, SILL - Z)
    for (const u of arches) {
      // the back of the arch, with the window set into it
      const n = fine ? 14 : 5,
        curve = Array.from({ length: n + 1 }, (_, i): V3 =>
          f.at(u + (R + 0.03) * Math.cos((i / n) * Math.PI), SPRING - Z + (R + 0.03) * Math.sin((i / n) * Math.PI), -0.2),
        )
      m.face([f.at(u - R - 0.03, FOOT - 0.03 - Z, -0.2), f.at(u + R + 0.03, FOOT - 0.03 - Z, -0.2), ...curve], brick, [
        [
          f.at(u - 0.475, SILL - Z, -0.2),
          f.at(u + 0.475, SILL - Z, -0.2),
          f.at(u + 0.475, SILL + 1.65 - Z, -0.2),
          f.at(u - 0.475, SILL + 1.65 - Z, -0.2),
        ],
      ])
      out.on(f, low, u, SILL - Z, -0.2)
      if (!fine) continue
      f.block(m, u - 0.12, SPRING + R - 0.06 - Z, u + 0.12, SPRING + R + 0.25 - Z, -0.18, 0.07, stone)
    }
    if (fine) {
      // a stone band at the height of the springing, between the arches
      const s = [...arches].sort((p, q) => p - q)
      for (const [p, q] of [
        [s[0] - R - 0.4, s[0] - R],
        ...s.slice(1).map((v, i) => [s[i] + R, v - R]),
        [s[s.length - 1] + R, s[s.length - 1] + R + 0.4],
      ])
        f.block(m, p, SPRING - 0.04 - Z, q, SPRING + 0.2 - Z, 0, 0.045, stone)
    }
    // the door
    const sillZ = DOOR - Z,
      top = 2.4
    f.block(m, door - 0.56, sillZ - 0.05, door + 0.56, sillZ + top, -0.26, -0.2, leaf)
    if (fine) {
      band(m, new Face(f.at(door, sillZ), f.n), 1.1, top, 0, 0.2, 0.06, stone)
      for (const x of [-0.28, 0.28])
        for (const [z, h] of [
          [0.18, 0.75],
          [1.05, 0.7],
        ])
          f.block(m, door + x - 0.2, sillZ + z, door + x + 0.2, sillZ + z + h, -0.2, -0.18, { mat: 'paint', tint: '#cdc6b3' })
      f.block(m, door - 0.52, sillZ + 1.86, door + 0.52, sillZ + top - 0.06, -0.2, -0.19, { mat: 'paint', tint: '#23282c' })
      // lantern
      lathe(
        m,
        f.at(door + 0.95, sillZ + 1.95, 0.2),
        [
          [0.05, 0],
          [0.09, 0.25],
          [0.1, 0.27],
          [0, 0.36],
        ],
        6,
        IRON,
      )
      tube(m, [f.at(door + 0.95, sillZ + 2.3, 0), f.at(door + 0.95, sillZ + 2.34, 0.2)], 0.012, 4, IRON)
    }
    // Three rounded steps, running down towards the main house; the other end stands upright beside the ramp or the first arch.
    const south = arches[0] < door,
      s = south ? 1 : -1,
      deep = south ? 1.55 : 1.35
    for (let i = 0; i < 3; i++) {
      const z = DOOR - 0.02 - Z - i * 0.2,
        r = 0.45 + i * 0.42,
        k = fine ? 10 : 4,
        flat = [
          f.at(door - s * 0.95, 0, 0),
          f.at(door - s * 0.95, 0, deep - 0.4 + i * 0.2),
          ...Array.from({ length: k + 1 }, (_, j) => {
            const w = (j / k) * Math.PI * 0.5
            return f.at(door + s * (0.5 + r * Math.sin(w)), 0, deep - 0.4 + i * 0.2 - (1 - Math.cos(w)) * r * 0.75)
          }),
          f.at(door + s * (0.5 + r), 0, 0),
        ].map(q => [q[0], q[1]] as V2),
        area = flat.reduce((sum, q, j) => sum + q[0] * flat[(j + 1) % flat.length][1] - q[1] * flat[(j + 1) % flat.length][0], 0)
      if (area < 0) flat.reverse()
      prism(m, flat, 58.4 - Z, z, sand)
      if (i === 0) prism(out.hit, flat, 58.4 - Z, z)
    }
    // a slope to walk on, over the steps on the side of the main house
    const e = [f.at(door + s * 0.9, DOOR - 0.02 - Z, 0), f.at(door + s * 0.9, DOOR - 0.02 - Z, 1.1)],
      g = [f.at(door + s * 2.3, 58.97 - Z, 1.1), f.at(door + s * 2.3, 58.97 - Z, 0)]
    out.hit.face(south ? [e[1], e[0], g[1], g[0]] : [e[0], e[1], g[0], g[1]])
    // and one over the full width of the steps in front
    const lip = deep - 0.4,
      wide = [f.at(door - 0.95, DOOR - 0.02 - Z, lip), f.at(door + 0.95, DOOR - 0.02 - Z, lip)],
      toe = [f.at(door + 0.95, 58.9 - Z, lip + 1.3), f.at(door - 0.95, 58.9 - Z, lip + 1.3)]
    out.hit.face([toe[1], toe[0], wide[1], wide[0]])
    if (south) ramp(f, door)
  }
  /** From the gate side up to the door, between the wall and a sandstone parapet with a rail. */
  function ramp(f: Face, door: number) {
    const u0 = 5.3,
      u1 = door - 0.9,
      z0 = 58.84 - Z,
      z1 = DOOR - 0.02 - Z,
      d = 1.55,
      deck: V3[] = [f.at(u0, z0, d), f.at(u1, z1, d), f.at(u1, z1, 0), f.at(u0, z0, 0)]
    for (const mesh of [m, out.hit]) mesh.face(deck, { mat: 'sett', tint: '#8f887c' })
    m.face([f.at(u0, 58.3 - Z, d), f.at(u1, 58.3 - Z, d), f.at(u1, z1 + 0.12, d), f.at(u0, z0 + 0.12, d)], sand)
    m.face([f.at(u0, z0 + 0.12, d), f.at(u1, z1 + 0.12, d), f.at(u1, z1 + 0.12, d - 0.22), f.at(u0, z0 + 0.12, d - 0.22)], sand)
    m.face([f.at(u0, 58.3 - Z, d - 0.22), f.at(u0, 58.3 - Z, d), f.at(u0, z0 + 0.12, d), f.at(u0, z0 + 0.12, d - 0.22)], sand)
    out.hit.face([f.at(u0, 58.3 - Z, d), f.at(u1, 58.3 - Z, d), f.at(u1, z1 + 1, d), f.at(u0, z0 + 1, d)])
    out.hit.face([f.at(u1, 58.3 - Z, d - 0.1), f.at(u0, 58.3 - Z, d - 0.1), f.at(u0, z0 + 1, d - 0.1), f.at(u1, z1 + 1, d - 0.1)])
    const n = fine ? 9 : 2,
      at = (s: number, up: number) => f.at(u0 + (u1 - u0) * s, z0 + (z1 - z0) * s + up, d - 0.11)
    for (const h of [0.55, 0.98]) tube(m, [at(0, h), at(1, h)], 0.022, fine ? 6 : 3, IRON)
    for (let i = 0; i <= n; i++) tube(m, [at(i / n, 0.1), at(i / n, 0.98)], 0.018, fine ? 5 : 3, IRON)
    const q = f.at(u0 - 0.25, 58.4 - Z, d - 0.1)
    box(m, q, 0.24, 0.24, 1.55, 0, { mat: 'metal', tint: '#4b4d4c' })
  }
  // Louvred hatch and snow guard on the court slope of each pavilion, placed with the solved camera of the photo.
  if (fine)
    for (const [slope, hatch, guard] of ROOFS) {
      const at = ([x, y, z]: V3, up = 0): V3 => [x + slope[0] * up, y + slope[1] * up, z - Z + 0.16 + slope[2] * up],
        mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
        [lt, rt, rb, lb] = hatch
      m.face([at(lb, 0.03), at(rb, 0.03), at(rt, 0.03), at(lt, 0.03)], { mat: 'paint', tint: '#1d1b1a' })
      for (const [a, b] of [
        [lt, rt],
        [rt, rb],
        [rb, lb],
        [lb, lt],
      ])
        tube(m, [at(a, 0.08), at(b, 0.08)], 0.06, 4, red, true)
      for (let k = 1; k < 5; k++) tube(m, [at(mix(lt, lb, k / 5), 0.07), at(mix(rt, rb, k / 5), 0.07)], 0.03, 4, red)
      const [a, b] = guard,
        n = 36
      for (const h of [0.05, 0.22]) tube(m, [at([a[0], a[1], a[2] + h]), at([b[0], b[1], b[2] + h])], 0.012, 4, zinc)
      for (let k = 0; k <= n; k++) {
        const q = mix(a, b, k / n)
        tube(m, [at([q[0], q[1], q[2] + 0.05]), at([q[0], q[1], q[2] + 0.22])], 0.007, 3, zinc)
      }
    }
  return out
}
