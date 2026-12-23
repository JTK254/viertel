// North front, looking from the other pavement. The two survey solids share a single shopfront.
import { dormer, front, holeOf, ironBalcony, lump, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const BLUE: Paint = { mat: 'plaster', tint: '#637f9c' },
  EDGE: Paint = { mat: 'paint', tint: '#3f5269' },
  CERAMIC: Paint = { mat: 'brick-fine', tint: '#fff9ee', uv: 1.65 },
  CREAM: Paint = { mat: 'paint', tint: '#ede3cd' },
  BRICK: Paint = { mat: 'brick', tint: '#8f4635' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#484648' }
const WIDTH = 12.52,
  EAVE = 12.42,
  RIDGE = 17.4

function flowerBox() {
  const part = new Part(),
    m = part.m
  box(m, [0, -0.17, 0], 0.93, 0.26, 0.18, 0, CREAM, true)
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.1
    lump(m, [x, -0.19, 0.2], 0.11, { mat: 'foliage', tint: '#4e6229' }, 0.8, i)
    lump(m, [x, -0.23, 0.29 + 0.04 * Math.sin(i * 2)], 0.055, { mat: 'plain', tint: ['#e4ad43', '#b93942', '#f6efdb'][i % 3] }, 1, i)
  }
  return part
}

// The left double gate, with a fanlight, and the recessed blue bar door.
function timberDoor(w: number, panels: number, fine: boolean) {
  const part = new Part(),
    f = front(),
    m = part.m
  const leaf = w / panels
  f.block(m, -w / 2, -0.12, w / 2, 2.38, 0, 0.03, panels === 1 ? EDGE : BLUE)
  if (fine)
    for (let i = 0; i < panels; i++) {
      const x = leaf * (i - (panels - 1) / 2)
      for (let j = 0; j < 3; j++) {
        f.block(m, x - leaf * 0.39, 0.15 + j * 0.71, x + leaf * 0.39, 0.75 + j * 0.71, 0.03, 0.065, EDGE)
        f.panel(
          m,
          x - leaf * 0.33,
          0.21 + j * 0.71,
          x + leaf * 0.33,
          0.69 + j * 0.71,
          0.066,
          j > 0 ? { mat: 'paint', tint: '#2a3036' } : BLUE,
        )
      }
      f.block(m, x + leaf * 0.27, 0.98, x + leaf * 0.3, 1.22, 0.065, 0.13, 'metal')
    }
  return part
}

export default landmark({
  title: 'Frauenstraße 24',
  sources: [
    'Geobasis NRW LoD2, survey 405_5757_a4',
    'https://commons.wikimedia.org/wiki/File:Frauenstraße_24_Geschäftshaus_A_IMG_0676.jpg',
    'https://commons.wikimedia.org/wiki/File:Frauenstraße_24_Geschäftshaus_B_IMG_0675.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Frauenstraße-WUS05297.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Frauenstraße-WUS05300.jpg',
  ],
  at: [93.19, 119.4],
  bearing: 357.85,
  z: 57.33,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      f = front()
    const windowAt = (w: number, h: number, trim: Paint, arch = 0, room: 'home' | 'shop' = 'home') => {
      const part = stoneWindow(
        { w, h, trim, surround: 0.09, proud: 0.08, deep: 0.16, bars: [1, 1], transom: 0.72, frame: '#eee8d8', arch, room },
        fine,
      )
      // Only the upper lights carry small panes.
      if (fine && !arch) for (const x of [-w * 0.25, w * 0.25]) f.block(part.m, x - 0.015, h * 0.72, x + 0.015, h, -0.16, -0.124, CREAM)
      return (u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h, arch) })
    }
    const flowers = flowerBox(),
      gate = timberDoor(3.35, 3, fine),
      door = timberDoor(1.02, 1, fine)
    wall(
      out,
      [0, 0],
      [WIDTH, 0],
      -0.5,
      4.35,
      BRICK,
      [
        windowAt(3.26, 0.91, BLUE)(2, 2.48),
        windowAt(1.1, 1.94, CREAM, 0, 'shop')(4.96, 1.08),
        windowAt(0.96, 0.88, CREAM)(6.41, 2.48),
        windowAt(1.38, 1.94, CREAM, 0, 'shop')(7.98, 1.08),
        windowAt(2.31, 1.94, CREAM, 0, 'shop')(10.55, 1.08),
      ],
      fine,
    )
    out.put(gate, [2, -0.015, 0.045]).put(door, [6.41, -0.015, 0.05])
    f.block(m, 0, -0.5, WIDTH, 0.25, 0, 0.018, 'concrete')
    for (const [x, w] of [
      [0.18, 0.36],
      [3.91, 0.46],
      [7.07, 0.17],
      [9.1, 0.17],
      [12.25, 0.54],
    ]) {
      f.block(m, x - w / 2, -0.4, x + w / 2, 3.54, 0, 0.13, BLUE)
      if (fine) f.block(m, x - w / 2 - 0.04, 3.29, x + w / 2 + 0.04, 3.52, 0.13, 0.18, CREAM)
    }
    f.block(m, 0, 3.52, WIDTH, 4.32, 0, 0.14, { mat: 'plaster', tint: '#bbb6ab' })
    f.block(m, 0, 3.48, WIDTH, 3.56, 0, 0.21, EDGE)
    f.block(m, 0, 4.28, WIDTH, 4.47, 0, 0.23, BLUE)
    if (fine) {
      for (const x of [4.96, 7.98, 10.06, 11.06]) out.put(flowers, [x, -0.04, 0.92])
      for (const [x, text] of [
        [2.03, 'Blaues Haus'],
        [10.31, 'Frauenstraße 24'],
      ] as const)
        out.signs.push({ text, at: [x, -0.158, 3.91], w: 3.34, h: 0.43, kind: 'letters', bearing: 180, fg: '#233657' })
    }

    // Opposite sides of the oriel have one and two axes respectively.
    const top = windowAt(1.15, 2.39, BLUE),
      lower = windowAt(1.15, 2.31, BLUE)
    const outer = wall(
      out,
      [0, 0],
      [WIDTH, 0],
      4.35,
      EAVE,
      CERAMIC,
      [2, 9.78, 11.11].flatMap(x => [lower(x, 5.28), top(x, 9.16)]),
      fine,
    )
    // The glazed white brickwork ends in narrow horizontal blue bands.
    for (const z of [11.42, 11.55, 11.68, 11.81, 11.94]) {
      for (const [a, b] of [
        [0.42, 1.31],
        [2.69, 3.74],
        [8.73, 9.09],
        [11.8, 12.1],
      ])
        outer.block(m, a, z, b, z + 0.105, 0, 0.026, BLUE)
    }
    const bracket = new Part()
    if (fine) {
      const plane = front()
      for (const [w, z, d] of [
        [0.19, 0.02, 0.1],
        [0.25, 0.1, 0.16],
        [0.27, 0.17, 0.19],
      ])
        plane.block(bracket.m, -w, z, w, z + 0.08, 0, d, CREAM)
      plane.block(bracket.m, -0.115, -0.58, 0.115, 0.02, 0, 0.068, CREAM)
      for (const x of [-0.16, 0, 0.16]) plane.block(bracket.m, x - 0.025, -0.37, x + 0.025, 0.05, 0, 0.095, CREAM)
    }
    for (const x of [0.21, 3.95, 8.52, 12.31]) {
      if (fine) for (const z of [5.52, 11.54]) out.put(bracket, [x, -0.128, z])
      outer.block(m, x - 0.21, 4.43, x + 0.21, EAVE, 0, 0.13, BLUE)
      for (const z of [4.47, 11.86]) outer.block(m, x - 0.26, z, x + 0.26, z + 0.18, 0.13, 0.21, BLUE)
    }
    for (const [x, w] of [
      [2, 1.65],
      [10.45, 2.96],
    ]) {
      for (const z of [7.77, 11.71]) outer.block(m, x - w / 2, z, x + w / 2, z + 0.13, 0, 0.21, EDGE)
    }
    const bay: V2[] = [
      [4.12, 0],
      [5.16, -0.77],
      [7.34, -0.77],
      [8.38, 0],
    ]
    const light = windowAt(0.85, 2.31, BLUE),
      upper = windowAt(0.85, 2.39, BLUE)
    for (let i = 0; i < 3; i++) {
      const axes = i === 1 ? [0.55, 1.63] : [0.65]
      wall(
        out,
        bay[i],
        bay[i + 1],
        4.31,
        12.12,
        BLUE,
        axes.flatMap(x => [light(x, 5.28), upper(x, 9.16)]),
        fine,
      )
    }
    for (const z of [4.31, 8.05, 11.93])
      sweep(
        m,
        bay,
        [
          [0, 0],
          [0.12, 0.06],
          [0.12, 0.15],
          [0, 0.17],
        ],
        z,
        EDGE,
      )
    if (fine) {
      m.face(bay.map(([x, y]): V3 => [x, y, 4.31]).reverse(), EDGE)
      for (const [x, y] of [
        [2, 0],
        [5.71, -0.77],
        [6.79, -0.77],
        [9.78, 0],
        [11.11, 0],
      ]) {
        box(m, [x, y - 0.068, 8.53], 0.6, 0.14, 0.45, 0, CREAM, true)
        box(m, [x, y - 0.082, 8.93], 0.77, 0.17, 0.08, 0, CREAM, true)
      }
      for (const x of [5.71, 6.79]) out.put(flowers, [x, -0.82, 9.07])
      for (const x of [0.13, 12.4])
        tube(
          m,
          [
            [x, -0.21, 0],
            [x, -0.21, 12],
            [x, -0.36, 12.35],
          ],
          0.059,
          8,
          'metal',
        )
    }
    f.block(m, -0.05, 12.03, WIDTH + 0.05, 12.28, 0, 0.26, BLUE)
    f.block(m, -0.08, 12.24, WIDTH + 0.08, EAVE, 0, 0.36, EDGE)
    // The shallow mansard breaks around a broad arched dormer with a wrought iron rail.
    const loft = windowAt(3.73, 2.13, BLUE, 0.65)
    const attic = wall(out, [3.79, -0.07], [8.71, -0.07], 12.09, 15.28, BLUE, [loft(2.46, 12.59)], fine)
    out.put(ironBalcony(4.96, 0.98, 0.89, fine, BLUE), [6.25, -0.07, 12.39])
    box(m, [6.25, 1.8, 15.28], 5.14, 4.02, 0.15, 0, EDGE, true)
    for (const x of [3.79, 8.71]) box(m, [x, 1.97, 12.44], 0.11, 3.94, 2.84, 0, BLUE)
    if (fine) {
      const arch = Array.from({ length: 21 }, (_, i): V2 => [0.5 + i * 0.196, 14.18 + 0.68 * Math.sin((i * Math.PI) / 20)])
      mould(
        m,
        attic,
        arch,
        [
          [0, 0],
          [0.09, 0.02],
          [0.13, 0.09],
          [0, 0.13],
        ],
        CREAM,
      )
      for (const x of [0.23, 4.69]) attic.block(m, x - 0.095, 12.48, x + 0.095, 15.27, 0, 0.19, CREAM)
    }
    const atticWindow = dormer({ w: 1.28, h: 1.49, back: z => 0.32 + z * 1.14, trim: EDGE, slate: ROOF, bars: [1, 2] }, fine)
    for (const x of [1.93, 10.49]) out.put(atticWindow, [x, 0.16, 12.79])
    // Ridge and back corners follow the cadastral footprint, slightly skew to the front.
    const left: V2 = [-0.41, 11.57],
      right: V2 = [12.28, 12.03]
    wall(out, left, [0, 0], -0.5, EAVE, BRICK, [], fine)
    wall(out, [WIDTH, 0], right, -0.5, EAVE, BRICK, [], fine)
    const rear = windowAt(1.19, 1.94, CREAM)
    wall(
      out,
      right,
      left,
      -0.5,
      EAVE,
      BRICK,
      [7, 9.42, 11.65].flatMap(x => [1, 5.17, 9.21].map(z => rear(x, z))),
      fine,
    )
    const apexL: V3 = [-0.2, 5.82, RIDGE],
      apexR: V3 = [12.4, 6.02, RIDGE]
    m.face([[0, 0, EAVE], [WIDTH, 0, EAVE], apexR, apexL], ROOF)
    m.face([apexL, apexR, [...right, EAVE], [...left, EAVE]], ROOF)
    m.face([[WIDTH, 0, EAVE], [...right, EAVE], apexR], BRICK)
    m.face([[...left, EAVE], [0, 0, EAVE], apexL], BRICK)
    box(m, [0.32, 5.47, 16.42], 0.61, 0.71, 1.5, 0, BRICK)
    prism(out.hit, [[0, 0], [WIDTH, 0], right, left], -0.5, EAVE)
    return out
  },
})
