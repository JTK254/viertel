// The old town is higher than the Aa. The gallery on the south looks
// across a courtyard that rises almost two metres from west to east.
import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick-fine', tint: '#8f5c4b' },
  stone: Paint = { mat: 'stone', tint: '#cfba94' },
  tile: Paint = { mat: 'roof-tile', tint: '#863c1b' },
  pale: Paint = { mat: 'concrete', tint: '#cfccc2' },
  metal: Paint = { mat: 'metal', tint: '#595b5e' },
  plaster: Paint = { mat: 'plaster', tint: '#e2d9bf' }

export default landmark({
  title: 'Fürstenberghaus am Domplatz',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OKO, DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Muenster_Fuerstenberghaus_08.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Fuerstenberghaus_06.jpg',
  ],
  at: [188.49, 211.4],
  bearing: 194.01,
  z: 59.3,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      glazing = (w: number, h: number, n: number, rows: number, border: number) => {
        const part = stoneWindow(
          {
            w,
            h,
            sashes: n,
            bars: [1, rows],
            fw: 0.062,
            transom: 0,
            frame: '#a9b0b0',
            room: 'hall',
            deep: 0.23,
            trim: stone,
            surround: border,
            proud: 0.035,
            sill: 0,
          },
          fine,
        )
        return (u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h) })
      },
      window = glazing(1.02, 2.4, 1, 2, 0.078),
      side = glazing(1.45, 3.54, 2, 2, 0.12),
      slit = glazing(0.36, 0.88, 1, 1, 0.085),
      stairs = glazing(3.63, 12.41, 6, 12, 0.17),
      light = glazing(3.89, 3.67, 4, 2, 0.125),
      glass = glazing(3.73, 3.28, 3, 1, 0.078)
    const rows = (n: number, u0: number, pitch: number, heights: number[], pane: typeof window) =>
      Array.from({ length: n }, (_, i) => heights.map(v => pane(u0 + pitch * i, v))).flat()
    // The roof continues over the lower transverse wing. The survey's short
    // triangular south wall is a hip in the aerial and in the view up Pferdegasse.
    const length = 37.42,
      w = 16.42,
      h = 15.23
    const front = wall(
      out,
      [0, 0],
      [w, 0],
      -1.6,
      h,
      brick,
      [stairs(6.11, 1.04), slit(9.37, 5.08), slit(10.08, 5.08), glass(13.71, 0.13)],
      fine,
    )
    const east = wall(out, [w, 0], [w, length], -2, h, brick, rows(10, 2.52, 3.58, [1.34, 6.17, 11], side), fine)
    const end = wall(out, [w, length], [0, length], -3, h, brick, rows(6, 1.8, 2.56, [1.06, 5.94, 10.82], side), fine)
    wall(
      out,
      [0, length],
      [0, 0],
      -3,
      h,
      brick,
      [...rows(4, 1.66, 2.8, [0.83, 5.72, 10.61], side), ...rows(2, length - 4.91, 2.95, [1.12, 6.01, 10.9], side)],
      fine,
    )
    box(out.hit, [w / 2, length / 2, -3], w, length, h + 3)
    const outline: V2[] = [
      [0, 0],
      [w, 0],
      [w, length],
      [0, length],
    ]
    sweep(
      m,
      outline,
      [
        [0, -0.35],
        [0.36, -0.26],
        [1.04, -0.18],
        [1.04, 0.04],
        [0, 0.04],
      ],
      h,
      pale,
      true,
    )
    const a: V3 = [-1, -1, h],
      b: V3 = [w + 1, -1, h],
      c: V3 = [w + 1, length + 1, h],
      d: V3 = [-1, length + 1, h],
      e: V3 = [w / 2, 5.4, 23.73],
      f: V3 = [w / 2, length - 5.4, 23.73]
    for (const p of [
      [a, b, e],
      [b, c, f, e],
      [c, d, f],
      [d, a, e, f],
    ])
      m.face(p, tile)
    if (fine) {
      for (const p of [
        [a, e],
        [b, e],
        [c, f],
        [d, f],
        [e, f],
      ])
        tube(m, p, 0.089, 7, tile)
      for (const [u, v] of [
        [11.36, 11.86],
        [15.56, 16.06],
      ])
        front.block(m, u, -0.58, v, 3.83, -0.1, 0.38, stone)
      front.block(m, 11.36, 3.31, 16.06, 3.87, -0.08, 0.38, stone)
      front.block(m, 0.01, -1.19, 11.36, 0.91, -0.12, 0.044, stone)
      const frame = new Face([w / 2, -0.12, 16.16], [0, -0.8, 0.6])
      frame.block(m, -0.6, 0, 0.6, 1.08, -0.28, 0.13, metal)
      frame.panel(m, -0.53, 0.08, 0.53, 1.01, 0.14, { mat: 'paint', tint: '#343c41' })
      for (const [plane, l] of [
        [east, length],
        [end, w],
      ] as const)
        plane.block(m, 0.02, -1.32, l - 0.02, 0.66, -0.13, 0.061, stone)
    }

    // The open ground floor and square piers leave a continuous sheltered walk
    // below the gallery. The surveyed west corners meet the adjoining range.
    const west = -28.8,
      near = 6.38,
      inner = 9.37
    const facade = wall(out, [west, near], [0, near], 3.64, 12.56, brick, rows(4, 13.43, 4.35, [6.81], light), fine)
    wall(out, [west, inner], [0, inner], -4.5, 3.64, brick, rows(4, 13.43, 4.35, [-0.39], glass), fine)
    wall(out, [0, 25.05], [-28.49, 23.5], -4.55, 12.56, brick, rows(15, 1.68, 1.81, [-1.88, 2.14, 6.14, 9.42], window), fine)
    box(out.hit, [west / 2, 16.55, -4.55], -west, 14.4, 17.1)
    box(m, [west / 2, 7.91, 3.44], -west, 3.1, 0.24, 0, plaster, true)
    const roof: V3[] = [
      [-28.8, 5.84, 12.5],
      [0.11, 5.84, 12.5],
      [0.11, 25.35, 12.5],
      [-28.5, 23.9, 12.5],
    ]
    const back: V3 = [-28.68, 14.9, 16.28],
      joint: V3 = [1.29, 15.71, 16.28]
    m.face([roof[0], roof[1], joint, back], tile)
    m.face([back, joint, roof[2], roof[3]], tile)
    const soffit: V3[] = [[-28.83, 6.38, 12.56], [-28.49, 23.5, 12.56], back]
    m.face(soffit.reverse(), brick)
    const pier = new Part()
    box(pier.m, [0, 0, -3.3], 0.44, 0.58, 6.92, 0, pale)
    box(pier.hit, [0, 0, -3.3], 0.44, 0.58, 6.92)
    for (let i = 0; i < 5; i++) {
      const u = 11.26 + i * 4.35
      out.on(facade, pier, u, 0, -0.15)
      facade.block(m, u - 0.18, 3.61, u + 0.18, 12.44, -0.13, 0.27, pale)
    }
    if (fine) {
      for (const z of [3.48, 5.98, 10.66, 11.41, 12.23]) facade.block(m, 11.08, z, 28.8, z + 0.23, -0.04, 0.21, pale)
      for (let i = 0; i < 4; i++) {
        const u = 13.43 + i * 4.35
        facade.block(m, u - 1.97, 10.95, u + 1.97, 11.33, 0, 0.032, metal)
        facade.block(m, u - 1.97, 4.3, u + 1.97, 5.78, 0, 0.09, brick)
      }
      for (const z of [3.61, 4.68])
        tube(
          m,
          [
            [-17.42, 5.99, z],
            [-0.2, 5.99, z],
          ],
          0.041,
          6,
          metal,
        )
      for (let j = 0; j <= 50; j++)
        tube(
          m,
          [
            [-17.42 + j * 0.344, 5.99, 3.61],
            [-17.42 + j * 0.344, 5.99, 4.68],
          ],
          0.017,
          5,
          metal,
        )
    }
    return out
  },
})
