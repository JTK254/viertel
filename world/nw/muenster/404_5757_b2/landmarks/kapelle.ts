// The memorial pavilion for Sister Maria Euthymia: a wide flat roof on six steel columns over two walls of glass and a
// stone wall at the back. The front is open. Outline and roof height from the survey, everything else from photos.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, lathe } from '../../../../../kit/shapes.ts'

const STEEL: Paint = { mat: 'metal', tint: '#3b3e42' },
  RIM: Paint = { mat: 'metal', tint: '#6e7276' },
  UNDER: Paint = { mat: 'plain', tint: '#292421' },
  ROOF: Paint = { mat: 'gravel', tint: '#5b5a50' },
  SLAB: Paint = { mat: 'concrete', tint: '#9c9486' },
  STONE: Paint = { mat: 'stone', tint: '#8f8370' },
  WOOD: Paint = { mat: 'wood', tint: '#7d4a28' },
  GLASS: Paint = { mat: 'plain', tint: '#d9e6e6' },
  X = 5.42, // half width and half length of the roof
  Y = 7.05,
  TOP = 4.4,
  GX = 4.4, // the glass walls stand under the roof
  G0 = -5.1,
  G1 = 5.9,
  GH = 3.42,
  BAYS = 10

export default landmark({
  title: 'Memorial pavilion of Sister Euthymia',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Zentralfriedhof,_Gedenkst%C3%A4tte_Schwester_Euthymia_--_2021_--_7263.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Zentralfriedhof_7383.jpg',
    'Mapillary, miguel_andrade, 25 November 2022',
    'Geobasis NRW: outline and height',
  ],
  at: [188.67, 115.58],
  bearing: 146.2,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // floor: level with the lawn, a step wider than the glass
    box(m, [0, -0.35, -0.4], 9.4, 13.2, 0.48, 0, SLAB)
    box(out.hit, [0, -0.35, -0.4], 9.4, 13.2, 0.48)
    // roof: thin edge in two steps, dark underside
    box(m, [0, 0, TOP - 0.3], 2 * X - 0.24, 2 * Y - 0.24, 0.14, 0, UNDER, true)
    box(m, [0, 0, TOP - 0.17], 2 * X, 2 * Y, 0.17, 0, RIM, true)
    box(m, [0, 0, TOP - 0.02], 2 * X - 0.5, 2 * Y - 0.5, 0.04, 0, ROOF, true)
    // back wall in two halves with a slit of light between them
    for (const s of [-1, 1]) {
      box(m, [s * 2.02, G1 - 0.55, 0.05], 3.7, 0.4, 3.15, 0, STONE)
      box(out.hit, [s * 2.02, G1 - 0.55, 0], 3.7, 0.4, 3.2)
    }
    const step = (G1 - G0) / BAYS
    if (!fine) {
      for (const s of [-1, 1]) box(m, [s * GX, (G0 + G1) / 2, 0.08], 0.08, G1 - G0, GH, 0, { mat: 'metal', tint: '#59626a' })
      return out
    }
    // the wall is laid in long flat courses with thin joints
    for (const s of [-1, 1])
      for (let i = 1; i < 11; i++)
        box(m, [s * 2.02, G1 - 0.752, 0.05 + i * 0.29], 3.7, 0.008, 0.012, 0, { mat: 'plain', tint: i % 3 ? '#6d6454' : '#5a5245' }, true)
    // seams in the ceiling panels
    for (let i = 1; i < 6; i++)
      box(m, [0, -Y + (i * 2 * Y) / 6, TOP - 0.306], 2 * X - 0.4, 0.02, 0.01, 0, { mat: 'plain', tint: '#1d1c1b' }, true)
    for (let i = 1; i < 4; i++)
      box(m, [-X + (i * 2 * X) / 4, 0, TOP - 0.306], 0.02, 2 * Y - 0.4, 0.01, 0, { mat: 'plain', tint: '#1d1c1b' }, true)
    // columns made of four angles, so a cross-shaped gap shows
    for (const x of [-2.95, 2.95])
      for (const y of [-4.6, 0, 4.2]) {
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ])
          box(m, [x + a * 0.075, y + b * 0.075, 0.08], 0.11, 0.11, TOP - 0.38, 0, STEEL)
        box(out.hit, [x, y, 0], 0.3, 0.3, 4)
      }
    for (const s of [-1, 1]) {
      // deep fins, glass between them, a broad pale post at the open end
      for (let i = 0; i <= BAYS; i++) {
        const y = G0 + i * step
        box(m, [s * GX, y, 0.05], i ? 0.26 : 0.34, i ? 0.07 : 0.16, GH + 0.03, 0, i || s > 0 ? STEEL : { mat: 'metal', tint: '#7d8285' })
        if (i === BAYS) continue
        const a = y + 0.05,
          b = y + step - 0.05
        out.clear.face(
          [
            [s * GX, a, 0.14],
            [s * GX, b, 0.14],
            [s * GX, b, GH],
            [s * GX, a, GH],
          ],
          GLASS,
        )
      }
      box(m, [s * GX, (G0 + G1) / 2, 0.06], 0.1, G1 - G0, 0.08, 0, STEEL)
      box(m, [s * GX, (G0 + G1) / 2, GH - 0.02], 0.08, G1 - G0, 0.05, 0, STEEL, true)
      box(out.hit, [s * GX, (G0 + G1) / 2, 0], 0.26, G1 - G0, GH)
      // benches along both sides
      for (const y of [-2.9, 0.2, 2.6]) {
        box(m, [s * 3.95, y, 0.43], 0.36, 2.1, 0.06, 0, WOOD, true)
        for (const e of [-0.85, 0.85]) box(m, [s * 3.95, y + e, 0.08], 0.34, 0.08, 0.35, 0, WOOD)
        box(out.hit, [s * 3.95, y, 0], 0.36, 2.1, 0.49)
      }
    }
    // thin plain cross before the wall, the grave slab, flowers and rows of grave lights
    box(m, [-0.95, G1 - 0.8, 0.08], 0.05, 0.05, 2.35, 0, STEEL)
    box(m, [-0.95, G1 - 0.8, 1.85], 1, 0.05, 0.05, 0, STEEL, true)
    box(m, [0.2, G1 - 2, 0.08], 2.1, 1.1, 0.14, 0, { mat: 'stone', tint: '#a19a8a' })
    for (let i = 0; i < 34; i++) {
      const k = i % 17,
        x = -2.5 + k * 0.31 + (i > 16 ? 0.12 : 0),
        y = G1 - (i > 16 ? 3.05 : 1.15) - 0.09 * (k % 3)
      box(m, [x, y, 0.08], 0.08, 0.08, 0.13 + 0.04 * (k % 2), 0, { mat: 'paint', tint: k % 4 === 1 ? '#b9b6ac' : '#84201c' })
    }
    for (const [x, y, r, t] of [
      [-2, 3.9, 0.34, '#3c4a26'],
      [1.75, 4.1, 0.36, '#38452a'],
      [2.35, 3.5, 0.26, '#8a5a68'],
      [-0.4, 4.15, 0.24, '#a07b35'],
    ] as const) {
      box(m, [x, y, 0.08], r * 1.1, r * 1.1, 0.16, 0.6, { mat: 'stone', tint: '#6f6759' })
      lathe(
        m,
        [x, y, 0.24],
        [
          [r * 0.5, 0],
          [r, r * 0.6],
          [r * 0.8, r * 1.3],
          [0, r * 1.7],
        ],
        8,
        { mat: 'foliage', tint: t },
      )
    }
    return out
  },
})
