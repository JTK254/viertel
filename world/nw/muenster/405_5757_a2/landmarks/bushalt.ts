// What stands at the crossing with Georgskommende and at the bus stops: two shelters and three signal arms over the road.
//
// Seen in KartaView pictures of January 2022 and 2025. Places: bus stop signs and signals of the survey, shelter roofs in the
// aerial picture. ASSUMED: the size of a shelter, 4.2 × 1.6 m, from the length of its roof in the aerial picture.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'

const OX = 100,
  OY = 170,
  RED: Paint = { mat: 'metal', tint: '#5e2a28' },
  ROOF: Paint = { mat: 'metal', tint: '#4a4644' },
  MAST: Paint = { mat: 'metal', tint: '#8b9092' },
  BLACK: Paint = { mat: 'metal', tint: '#1c1d1d' },
  WOOD: Paint = { mat: 'wood', tint: '#6f4a30' }
/** x, y of the middle of the back wall, ground, compass bearing the open side looks at. */
const SHELTERS = [
    [104.6, 140.9, 56.42, 53],
    [121.6, 163.3, 56.5, 233],
  ],
  /** x, y of the mast, ground, x and y of the lamp at the end of the arm, bearing the lights look at. */
  ARMS = [
    [92.2, 188.9, 55.95, 88.2, 186.2, 143],
    [70, 195.2, 56.1, 73.6, 197.6, 323],
  ]

export default landmark({
  title: 'Bus shelters and signal arms',
  sources: [
    'Geobasis NRW: aerial picture (dl-de/zero-2-0)',
    'KartaView, sequences 4445913 (28 January 2022) and 10428697 (5 January 2025)',
  ],
  at: [OX, OY],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    for (const [x, y, g, bearing] of SHELTERS) {
      const b = (bearing * Math.PI) / 180,
        n: V3 = [Math.sin(b), Math.cos(b), 0],
        f = new Face([x - OX, y - OY, g], n),
        L = 2.1,
        D = 1.55,
        look = {
          w: 1,
          h: 2,
          sill: 0,
          sashes: 1,
          transom: 0,
          bars: [1, 1] as [number, number],
          frame: '#5e2a28',
          fw: 0.05,
          deep: 0,
          arch: 0,
          room: 'hall' as const,
        }
      void look
      f.block(m, -L - 0.15, 2.42, L + 0.15, 2.56, -0.15, D + 0.2, ROOF)
      m.face([f.at(-L, 2.42, -0.15), f.at(L, 2.42, -0.15), f.at(L, 2.42, D + 0.2), f.at(-L, 2.42, D + 0.2)].reverse(), ROOF)
      for (const u of [-L, -0.7, 0.7, L]) f.block(m, u - 0.04, -0.1, u + 0.04, 2.42, -0.04, 0.04, RED)
      for (const u of [-L, L]) f.block(m, u - 0.04, -0.1, u + 0.04, 2.42, D - 0.45, D - 0.37, RED)
      f.panel(out.hit, -L, 0, L, 2.4, 0.03)
      out.hit.face([f.at(L, 0, -0.03), f.at(-L, 0, -0.03), f.at(-L, 2.4, -0.03), f.at(L, 2.4, -0.03)])
      if (!fine) continue
      for (const z of [0.18, 1.1, 2.3]) f.block(m, -L, z, L, z + 0.05, -0.025, 0.025, RED)
      for (const s of [-1, 1]) {
        const e = new Face(f.at(s * L, 0, 0), [f.t[0], f.t[1], 0])
        for (const z of [0.18, 1.1, 2.3]) f.block(m, s * L - 0.025, z, s * L + 0.025, z + 0.05, 0, D - 0.4, RED)
        void e
      }
      f.block(m, -1.5, 0.44, 1.5, 0.5, 0.22, 0.62, WOOD)
      for (const u of [-1.2, 1.2]) f.block(m, u - 0.03, -0.1, u + 0.03, 0.44, 0.3, 0.55, RED)
      // the timetable
      f.block(m, 0.85, 0.95, 1.95, 1.95, 0.03, 0.09, { mat: 'paint', tint: '#e9e7df' })
    }
    for (const [x, y, g, u, v, bearing] of ARMS) {
      const [a, b, c, d] = [x - OX, y - OY, u - OX, v - OY],
        at = (t: number, z: number): V3 => [a + (c - a) * t, b + (d - b) * t, g + z]
      tube(
        m,
        [at(0, -0.1), at(0, 3.6), at(0.03, 4.4), at(0.12, 5), at(0.3, 5.35), at(0.6, 5.5), at(1, 5.55)],
        i => 0.085 - i * 0.007,
        fine ? 8 : 4,
        MAST,
      )
      box(out.hit, [a, b, g], 0.2, 0.2, 3)
      const r = (bearing * Math.PI) / 180,
        f = new Face(at(1, 0), [Math.sin(r), Math.cos(r), 0])
      f.block(m, -0.16, 4.95, 0.16, 5.95, -0.13, 0.13, BLACK)
      m.face([f.at(0.24, 4.85, -0.02), f.at(-0.24, 4.85, -0.02), f.at(-0.24, 6.05, -0.02), f.at(0.24, 6.05, -0.02)], BLACK)
      f.panel(m, -0.24, 4.85, 0.24, 6.05, -0.01, BLACK)
      if (fine)
        [
          [5.72, '#3a1412'],
          [5.45, '#3a2c10'],
          [5.17, '#2fd08a'],
        ].forEach(([z, tint]) => {
          const k = z as number
          m.face(
            Array.from({ length: 10 }, (_, i) => f.at(Math.cos((i / 5) * Math.PI) * 0.1, k + Math.sin((i / 5) * Math.PI) * 0.1, 0.135)),
            { mat: k < 5.3 ? 'glow' : 'plain', tint: tint as string },
          )
        })
    }
    return out
  },
})
