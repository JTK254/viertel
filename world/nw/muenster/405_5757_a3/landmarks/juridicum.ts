import { hole, stoneWindow } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#7a594b' },
  STONE: Paint = { mat: 'ashlar', tint: '#baa489' },
  TILE: Paint = { mat: 'roof-tile', tint: '#62463d' },
  ZINC: Paint = { mat: 'metal', tint: '#c4c6c1' },
  FASCIA: Paint = { mat: 'paint', tint: '#d5d0c3' },
  WHITE: Paint = { mat: 'paint', tint: '#e9e8e2' },
  FRAME: Paint = { mat: 'stone', tint: '#b09c7e' },
  STEEL: Paint = { mat: 'metal', tint: '#546066' }

// Local origin at the arch. The west end projects beyond the return wing on Krummer Timpen.
const west = -44.53,
  east = 37.84,
  depth = 15.9,
  spring = 6.72,
  radius = 1.95

function vault(r: number, n: number): V2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n
    return [-r * Math.cos(a), spring + r * Math.sin(a)]
  })
}

// The reading rooms have an exterior steel stair on either side of the courtyard arch.
const LAND = 3.42
function stair(sign: number) {
  const part = new Part(),
    m = part.m
  const x = (t: number) => sign * (7.3 + t * 4.5),
    z = (t: number) => LAND - (LAND + 0.05) * t
  box(m, [sign * 6.17, 1, LAND - 0.18], 2.26, 2, 0.18, 0, STEEL, true)
  box(part.hit, [sign * 6.17, 1, LAND - 0.18], 2.26, 2, 0.18)
  for (const y of [0.27, 1.92]) {
    const low: V3 = [x(1), y, z(1)],
      high: V3 = [x(0), y, z(0)]
    tube(m, [low, high], 0.095, 6, STEEL)
    tube(
      m,
      [
        [x(1), y, z(1) + 1],
        [x(0), y, z(0) + 1],
        [sign * 5.08, y, LAND + 1],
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
    for (let i = 0; i < 12; i++) box(m, [sign * (5.08 + i * 0.2), y, LAND], 0.033, 0.033, 1, 0, STEEL)
    for (const k of [5.2, 7.2]) box(m, [sign * k, y, -0.5], 0.11, 0.11, LAND + 0.35, 0, STEEL)
  }
  tube(
    m,
    [
      [sign * 5.08, 0.27, LAND + 1],
      [sign * 5.08, 1.92, LAND + 1],
    ],
    0.04,
    8,
    STEEL,
  )
  for (let i = 1; i < 8; i++) box(m, [sign * 5.08, 0.27 + i * 0.21, LAND], 0.033, 0.033, 1, 0, STEEL)
  for (let i = 0; i < 19; i++) {
    const t = i / 19
    box(m, [x(t + 1 / 38), 1.1, z(t) - 0.07], 0.27, 1.65, 0.07, 0, ZINC, true)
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
      ring = vault(radius + 0.5, n)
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
    // Towards the court the panes stand in deep stone frames, closer together than on the street.
    const reading = stoneWindow(
      {
        w: 1.5,
        h: 5.15,
        transom: 0.757,
        sashes: 2,
        bars: [1, 2],
        frame: '#eceae3',
        fw: 0.09,
        deep: 0.34,
        surround: 0.3,
        proud: 0.03,
        sill: 0.16,
        trim: FRAME,
        room: 'hall',
      },
      fine,
    )
    const exit = new Part()
    exit.put(reading, [0, 0, 0])
    const wide = stoneWindow(
      {
        w: 1.5,
        h: 0.84,
        sashes: 2,
        bars: [1, 1],
        transom: 0,
        surround: 0,
        sill: 0,
        fw: 0.05,
        deep: 0.12,
        frame: '#e6e5de',
        room: 'office',
        trim: BRICK,
      },
      fine,
    )
    if (fine) for (const h of [2.4, 4.6]) box(hall.m, [0, 0.12, h], 1.86, 0.17, 0.1, 0, ZINC)
    if (fine) {
      // Railings stand before the full-height panes; the pane next to the arch opens onto the stair instead.
      const rail = new Part()
      for (const z of [0.12, 0.84]) box(rail.m, [0, -0.02, z], 1.5, 0.035, 0.035, 0, STEEL)
      for (let i = 0; i < 9; i++)
        tube(
          rail.m,
          [
            [-0.7 + i * 0.155, -0.02, 0.14],
            [-0.62 + i * 0.155, -0.02, 0.84],
          ],
          0.011,
          5,
          STEEL,
        )
      reading.put(rail, [0, 0, 0])
      for (const x of [-0.7, 0, 0.7]) box(exit.m, [x, 0.27, 0], 0.09, 0.1, 1.9, 0, WHITE)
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
      if (street) for (let i = -26; i <= 14; i++) pane(i * 1.63, 10.87, 1.28, 2.08, high)
      else for (let i = -13; i <= 13; i++) pane(i * 1.6, 10.44, 1.28, 2.08, high)
      for (const sign of [-1, 1]) {
        const count = street && sign < 0 ? 14 : 7,
          axis = (i: number) => sign * (street ? 5.34 + i * 2.65 : 6.15 + i * 2.42)
        for (let i = 0; i < count; i++)
          if (street) pane(axis(i), 2.64, 1.86, 6.14, hall)
          else pane(axis(i), 3.55, 1.5, 5.15, i ? reading : exit)
        const left = sign < 0 ? a : radius,
          right = sign < 0 ? -radius : b,
          windows: V3[][] = []
        for (let i = 0; i < count; i++) {
          const u = axis(i)
          if (street) {
            if (fine) windows.push(hole(f, u, 0.52, 1.24, 0.87))
            out.on(f, low, u, 0.52)
          } else if (i < 5) pane(u, 1.92, 1.5, 0.84, wide)
        }
        m.face([f.at(left, -1), f.at(right, -1), f.at(right, 1.73), f.at(left, 1.73)], STONE, windows)
        if (fine) {
          f.block(m, left, 1.7, right, 1.78, 0, 0.065, STONE)
          if (street || sign > 0) tube(m, [f.at(sign * 4.1, 0, 0.075), f.at(sign * 4.1, 13.7, 0.075)], 0.07, 8, ZINC)
        }
        if (!street) {
          // Both corners of the court have a glass door in a stone wall, under a thin canopy.
          const c = sign * 19.6
          f.block(m, c - 2.5, 1.7, c + 2.5, 3.18, 0, 0.07, STONE)
          f.block(m, c - 2.1, 2.98, c + 2.1, 3.16, 0, 1.55, ZINC)
          f.block(m, c - 0.85, 0.05, c + 0.85, 2.62, 0, 0.1, { mat: 'metal', tint: '#2f3538' })
          if (fine) {
            for (const x of [-0.85, 0, 0.85]) f.block(m, c + x - 0.045, 0.05, c + x + 0.045, 2.66, 0.1, 0.15, WHITE)
            for (const z of [0.05, 1.02, 2.58]) f.block(m, c - 0.85, z, c + 0.85, z + 0.08, 0.1, 0.14, WHITE)
          }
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
          m.face([p(arch[i]), p(arch[i + 1]), p(ring[i + 1]), p(ring[i])], { mat: 'brick-fine', tint: i % 2 ? '#6d4c40' : '#775447' })
        }
        for (const s of [-1, 1]) f.block(m, s * radius + (s < 0 ? -0.5 : 0), 1.73, s * radius + (s < 0 ? 0 : 0.5), spring, 0, 0.018, BRICK)
      }
    }

    // Leave the entire barrel vault open, including the collision mesh.
    const lining: V2[] = [[-radius, -1], ...arch, [radius, -1]]
    for (let i = 1; i < lining.length; i++) {
      const a = lining[i - 1],
        b = lining[i]
      m.face([front.at(...a), front.at(...a, -depth), front.at(...b, -depth), front.at(...b)], { mat: 'brick-fine', tint: '#6a4b3f' })
    }
    if (fine) {
      // Brick ribs break up the long tunnel and carry the arch profile into the shadow.
      const rib = new Part()
      tube(
        rib.m,
        lining.map(([x, z]) => [x, 0, z]),
        0.075,
        8,
        { mat: 'brick-fine', tint: '#604439' },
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

    // Slim lamp columns in the court, where the aerial picture shows their feet.
    const lamp = new Part()
    lathe(
      lamp.m,
      [0, 0, 0],
      [
        [0.1, -0.3],
        [0.1, 3.3],
        [0, 3.3],
      ],
      fine ? 14 : 5,
      { mat: 'metal', tint: '#aab0b3' },
    )
    lathe(
      lamp.m,
      [0, 0, 3.3],
      [
        [0.085, 0],
        [0.085, 1.22],
        [0, 1.24],
      ],
      fine ? 14 : 5,
      { mat: 'paint', tint: '#cdd3d4' },
    )
    if (fine)
      for (const z of [3.3, 3.9, 4.5])
        lathe(
          lamp.m,
          [0, 0, z],
          [
            [0.1, 0],
            [0.1, 0.05],
            [0, 0.05],
          ],
          14,
          { mat: 'metal', tint: '#8d9396' },
        )
    box(lamp.hit, [0, 0, 0], 0.2, 0.2, 4.5)
    const c = Math.cos((200 * Math.PI) / 180),
      q = Math.sin((200 * Math.PI) / 180)
    /** From block metres to the axes of this house. */
    const local = (x: number, y: number, z: number): V3 => {
      const dx = x - 191.85,
        dy = y - 174.85
      return [-(dx * c - dy * q), -(dx * q + dy * c), z]
    }
    for (const [x, y] of [
      [193.2, 221],
      [202.6, 231.1],
      [202.5, 215],
      [215.4, 212.3],
      [205.4, 209.2],
      [223.2, 203.2],
      [192.2, 200.3],
    ])
      out.put(lamp, local(x, y, -0.12))
    // Clipped yews on the lawn: a file of four tall cones and a block of twelve low balls.
    const YEW: Paint = { mat: 'foliage', tint: '#2b3a22' },
      cone = new Part(),
      ball = new Part()
    lathe(
      cone.m,
      [0, 0, -0.2],
      [
        [0.6, 0],
        [0.7, 0.5],
        [0.66, 1.3],
        [0.52, 2.3],
        [0.32, 2.95],
        [0.12, 3.22],
        [0, 3.26],
      ],
      fine ? 18 : 6,
      YEW,
    )
    box(cone.hit, [0, 0, 0], 1.1, 1.1, 2.6)
    lathe(
      ball.m,
      [0, 0, -0.1],
      [
        [0.36, 0],
        [0.52, 0.3],
        [0.5, 0.62],
        [0.32, 0.88],
        [0, 0.96],
      ],
      fine ? 14 : 5,
      YEW,
    )
    for (let i = 0; i < 4; i++) out.put(cone, local(209.95 - i * 0.37, 229.3 - i * 1.18, -0.1), i)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) out.put(ball, local(207.7 + j * 1.25 + i * 0.3, 221.6 - j * 0.42 + i * 1.02, -0.1), i + j)

    // Shallow hipped tile roof, metal fascia and two rows of roof lights.
    box(m, [(west + east) / 2, depth / 2, 13.6], east - west + 1.7, depth + 1.7, 0.44, 0, FASCIA, true)
    const corners: V3[] = [
        [west - 0.85, -0.85, 14.04],
        [east + 0.85, -0.85, 14.04],
        [east + 0.85, depth + 0.85, 14.04],
        [west - 0.85, depth + 0.85, 14.04],
      ],
      l: V3 = [west + 7.95, depth / 2, 18.3],
      r: V3 = [east - 7.95, depth / 2, 18.3]
    m.face([corners[0], corners[1], r, l], TILE)
    m.face([corners[1], corners[2], r], TILE)
    m.face([corners[2], corners[3], l, r], TILE)
    m.face([corners[3], corners[0], l], TILE)
    // The light of a block looks for the sky in 64 directions, and none of them hits the ends of a passage 16 m long: it came out black. Sheets
    // close under the roof make the house above it too thin to count (kit/columns.ts), which gives about the light the open ends would.
    const sheet = (y0: number, y1: number, z0: number, z1: number) =>
      m.face(
        [
          [-2.7, y0, z0],
          [-2.7, y1, z1],
          [2.7, y1, z1],
          [2.7, y0, z0],
        ],
        TILE,
      )
    sheet(-0.8, depth / 2, 13.96, 18.2)
    sheet(depth / 2, depth + 0.8, 18.2, 13.96)
    sheet(-0.8, depth + 0.8, 13.94, 13.94)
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
