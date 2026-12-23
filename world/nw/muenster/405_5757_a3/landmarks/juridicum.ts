import { hole, stoneWindow } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#84453c' },
  STONE: Paint = { mat: 'ashlar', tint: '#baa489' },
  TILE: Paint = { mat: 'roof-tile', tint: '#62463d' },
  ZINC: Paint = { mat: 'metal', tint: '#c4c6c1' },
  STEEL: Paint = { mat: 'metal', tint: '#546066' }

// Local origin at the arch. The west end projects beyond the return wing on Krummer Timpen.
const west = -44.53,
  east = 37.84,
  depth = 15.9,
  spring = 6.6,
  radius = 2.17

function vault(r: number, n: number): V2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n
    return [-r * Math.cos(a), spring + r * Math.sin(a)]
  })
}

// The reading rooms have an exterior steel stair on either side of the courtyard arch.
function stair(sign: number) {
  const part = new Part(),
    m = part.m
  const x = (t: number) => sign * (9.5 + t * 5),
    z = (t: number) => 2.64 - 2.8 * t
  box(m, [sign * 8, 1, 2.46], 3, 2, 0.18, 0, STEEL, true)
  box(part.hit, [sign * 8, 1, 2.46], 3, 2, 0.18)
  for (const y of [0.27, 1.92]) {
    const low: V3 = [x(1), y, z(1)],
      high: V3 = [x(0), y, z(0)]
    tube(m, [low, high], 0.095, 6, STEEL)
    tube(
      m,
      [
        [x(1), y, z(1) + 1],
        [x(0), y, z(0) + 1],
        [sign * 6.53, y, 3.64],
      ],
      0.04,
      8,
      STEEL,
      true,
    )
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      box(m, [x(t), y, z(t)], 0.033, 0.033, 1, 0, STEEL)
    }
    for (let i = 0; i < 15; i++) box(m, [sign * (6.53 + i * 0.2), y, 2.64], 0.033, 0.033, 1, 0, STEEL)
    for (const k of [6.65, 9.3]) box(m, [sign * k, y, -0.5], 0.11, 0.11, 3, 0, STEEL)
  }
  tube(
    m,
    [
      [sign * 6.53, 0.27, 3.64],
      [sign * 6.53, 1.92, 3.64],
    ],
    0.04,
    8,
    STEEL,
  )
  for (let i = 1; i < 8; i++) box(m, [sign * 6.53, 0.27 + i * 0.21, 2.64], 0.033, 0.033, 1, 0, STEEL)
  for (let i = 0; i < 16; i++) {
    const t = i / 16
    box(m, [x(t + 1 / 32), 1.1, z(t) - 0.07], 0.32, 1.65, 0.07, 0, ZINC, true)
  }
  const ramp: V3[] = [
    [x(0), 0.27, z(0)],
    [x(1), 0.27, z(1)],
    [x(1), 1.92, z(1)],
    [x(0), 1.92, z(0)],
  ]
  part.hit.face(sign > 0 ? ramp : ramp.reverse())
  return part
}

export default landmark({
  title: 'Juridicum, Universitätsstraße',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OK3',
    'https://commons.wikimedia.org/wiki/File:Universitaetstr14-16_Juridicum_A_IMG_9752a.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Juridicum_05.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Juridicum_08.jpg',
  ],
  at: [191.85, 174.85],
  bearing: 200,
  z: 56.19,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      n = fine ? 32 : 10,
      arch = vault(radius, n),
      ring = vault(radius + 0.29, n)
    const high = stoneWindow(
      { w: 1.28, h: 2.08, transom: 0.76, frame: '#f2f1e9', bars: [1, 1], sashes: 1, surround: 0, sill: 0, trim: BRICK },
      fine,
    )
    const low = stoneWindow(
      { w: 1.24, h: 0.87, sashes: 2, bars: [1, 1], transom: 0, surround: 0, sill: 0, room: 'dark', trim: STONE },
      fine,
    )
    const hall = stoneWindow(
      { w: 1.86, h: 6.14, transom: 0.78, sashes: 2, bars: [1, 3], frame: '#e2e1d8', fw: 0.088, surround: 0.17, trim: STONE, room: 'hall' },
      fine,
    )
    if (fine) for (const h of [2.4, 4.6]) box(hall.m, [0, 0.12, h], 1.86, 0.17, 0.1, 0, ZINC)
    // A metal door frame interrupts the lower mullions at each stair landing.
    const door = new Part()
    door.put(hall, [0, 0, 0])
    if (fine) {
      for (const x of [-0.86, 0, 0.86]) box(door.m, [x, -0.01, 0], 0.07, 0.1, 2.4, 0, STEEL)
      for (const z of [0, 2.33]) box(door.m, [0, -0.01, z], 1.79, 0.1, 0.07, 0, STEEL)
      for (const x of [-0.12, 0.12]) box(door.m, [x, -0.09, 0.8], 0.032, 0.11, 0.45, 0, ZINC)
    }
    const front = new Face([0, 0, 0], [0, -1, 0]),
      back = new Face([0, depth, 0], [0, 1, 0])
    for (const f of [front, back]) {
      const street = f === front,
        a = street ? west : -east,
        b = street ? east : -west
      const holes: V3[][] = []
      const pane = (u: number, v: number, w: number, h: number, part: Part) => {
        if (fine) holes.push(hole(f, u, v, w, h))
        out.on(f, part, u, v)
      }
      for (let i = street ? -26 : -13; i <= (street ? 14 : 13); i++) pane(i * 1.63, 10.87, 1.28, 2.08, high)
      for (const sign of [-1, 1]) {
        const count = street && sign < 0 ? 14 : 7
        for (let i = 0; i < count; i++) pane(sign * (5.34 + i * 2.65), 2.64, 1.86, 6.14, !street && i === 1 ? door : hall)
        const left = sign < 0 ? a : radius,
          right = sign < 0 ? -radius : b,
          windows: V3[][] = []
        for (let i = 0; i < count; i++) {
          const u = sign * (5.34 + i * 2.65)
          if (fine) windows.push(hole(f, u, 0.52, 1.24, 0.87))
          out.on(f, low, u, 0.52)
        }
        m.face([f.at(left, -1), f.at(right, -1), f.at(right, 1.73), f.at(left, 1.73)], STONE, windows)
        if (fine) {
          f.block(m, left, 1.7, right, 1.78, 0, 0.065, STONE)
          tube(m, [f.at(sign * 3.47, 0, 0.075), f.at(sign * 3.47, 13.7, 0.075)], 0.07, 8, ZINC)
        }
      }
      m.face(
        [
          f.at(a, 1.73),
          f.at(-radius, 1.73),
          ...arch.map(([u, v]) => f.at(u, v)),
          f.at(radius, 1.73),
          f.at(b, 1.73),
          f.at(b, 13.76),
          f.at(a, 13.76),
        ],
        BRICK,
        holes,
      )
      if (fine) {
        for (let i = 0; i < n; i++) {
          const p = (v: V2) => f.at(v[0], v[1], 0.018)
          m.face([p(arch[i]), p(arch[i + 1]), p(ring[i + 1]), p(ring[i])], { mat: 'brick-fine', tint: i % 2 ? '#743e35' : '#7a433c' })
        }
        for (const s of [-1, 1])
          f.block(m, s * radius + (s < 0 ? -0.29 : 0), 1.73, s * radius + (s < 0 ? 0 : 0.29), spring, 0, 0.018, BRICK)
      }
    }

    // Leave the entire barrel vault open, including the collision mesh.
    const lining: V2[] = [[-radius, -1], ...arch, [radius, -1]]
    for (let i = 1; i < lining.length; i++) {
      const a = lining[i - 1],
        b = lining[i]
      m.face([front.at(...a), front.at(...a, -depth), front.at(...b, -depth), front.at(...b)], { mat: 'brick-fine', tint: '#66382f' })
    }
    if (fine) {
      // Brick ribs break up the long tunnel and carry the arch profile into the shadow.
      const rib = new Part()
      tube(
        rib.m,
        lining.map(([x, z]) => [x, 0, z]),
        0.075,
        8,
        { mat: 'brick-fine', tint: '#5f302b' },
      )
      for (let i = 0; i < 6; i++) out.put(rib, [0, 0.24 + (i * (depth - 0.48)) / 5, 0])
    }
    for (const [a, b] of [
      [west, -radius],
      [radius, east],
    ])
      box(out.hit, [(a + b) / 2, depth / 2, -1], b - a, depth, 15)
    for (const s of [-1, 1]) {
      if (fine) out.put(stair(s), [0, depth, 0])
      const end = new Face([s < 0 ? west : east, depth / 2, 0], [s, 0, 0]),
        holes: V3[][] = []
      for (let i = -2; i <= 2; i++) {
        const u = i * 2.65
        if (fine) holes.push(hole(end, u, 0.52, 1.24, 0.87))
        out.on(end, low, u, 0.52)
      }
      m.face([end.at(-depth / 2, -1), end.at(depth / 2, -1), end.at(depth / 2, 1.73), end.at(-depth / 2, 1.73)], STONE, holes)
      end.panel(m, -depth / 2, 1.73, depth / 2, 13.76, 0, BRICK)
    }

    // Shallow hipped tile roof, metal fascia and two rows of roof lights.
    box(m, [(west + east) / 2, depth / 2, 13.64], east - west + 1.6, depth + 1.6, 0.28, 0, ZINC, true)
    const corners: V3[] = [
        [west - 0.8, -0.8, 13.92],
        [east + 0.8, -0.8, 13.92],
        [east + 0.8, depth + 0.8, 13.92],
        [west - 0.8, depth + 0.8, 13.92],
      ],
      l: V3 = [west + 7.95, depth / 2, 18.3],
      r: V3 = [east - 7.95, depth / 2, 18.3]
    m.face([corners[0], corners[1], r, l], TILE)
    m.face([corners[1], corners[2], r], TILE)
    m.face([corners[2], corners[3], l, r], TILE)
    m.face([corners[3], corners[0], l], TILE)
    if (fine) {
      tube(m, [l, r], 0.095, 8, TILE)
      for (const [i, p] of corners.entries()) tube(m, [p, i === 0 || i === 3 ? l : r], 0.085, 8, TILE)
      const light = new Part()
      const slope = new Face([0, 0, 0], [0, -0.4476, 0.8942])
      slope.block(light.m, -0.68, 0, 0.68, 1.29, -0.04, 0.11, ZINC)
      slope.panel(light.m, -0.58, 0.1, 0.58, 1.19, 0.12, { mat: 'metal', tint: '#49555e' })
      for (let i = -9; i < 6; i++) {
        out.put(light, [i * 4.4, 0.52, 14.58])
        if (Math.abs(i) < 5) out.put(light, [i * 4.4, depth - 0.52, 14.58], Math.PI)
      }
    }
    return out
  },
})
