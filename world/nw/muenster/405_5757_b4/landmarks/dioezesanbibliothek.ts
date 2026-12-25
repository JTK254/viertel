import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const cladding: Paint = { mat: 'stone', tint: '#cabea9' }
const edge: Paint = { mat: 'metal', tint: '#37312b' }
const pane: WindowLook = {
  w: 0.86,
  h: 2.4,
  sill: 0,
  fw: 0.058,
  frame: '#302e2a',
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  deep: 0.41,
  arch: 0,
  room: 'office',
}
const width = 9.86,
  length = 71.34,
  height = 14.82

// Same section on the six-bay end and on the long sides. The deep
// limestone returns are continuous, with the bronze frame set in shadow.
function strip(pitch: number, fine: boolean) {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    m = p.m
  const w = pitch * 0.254
  if (!fine) {
    f.panel(m, -pitch / 2, -1, pitch / 2, height, 0, cladding)
    for (let i = 0; i < 4; i++) {
      const sill = 2.52 + i * 3.03
      f.panel(m, -w, sill, w, sill + 2.38, 0.026, edge)
    }
    return p
  }
  f.block(m, -pitch / 2, -1, -w, height, -0.49, 0, cladding)
  f.block(m, w, -1, pitch / 2, height, -0.49, 0, cladding)
  f.block(m, -w, -1, w, 2.52, -0.49, 0, cladding)
  const joint: Paint = { mat: 'paint', tint: '#928677' }
  for (const z of [1.01, 2.025, 2.294]) f.panel(m, -pitch / 2, z, pitch / 2, z + 0.009, 0.003, joint)
  for (const x of [-w, w]) f.panel(m, x - 0.005, 2.03, x + 0.005, 2.52, 0.004, joint)
  for (let i = 0; i < 4; i++) {
    const sill = 2.52 + i * 3.03
    f.block(m, -w, sill + 2.38, w, i === 3 ? height : sill + 3.03, -0.49, 0, cladding)
    p.panes.add(f, -w, sill, w, sill + 2.38, -0.418, pane, i * 0.215)
    f.block(m, -w, sill, w, sill + 0.04, -0.43, -0.028, { mat: 'metal', tint: '#968c7e' })
    // Fine seams turn the corner into the recessed window reveals.
    for (const j of [1, 2]) {
      const z = sill + j * 1.01
      for (const side of [-1, 1]) {
        const reveal = new Face([w * side, 0, z], [-side, 0, 0])
        reveal.panel(m, side === 1 ? -0.41 : 0, 0, side === 1 ? 0 : 0.41, 0.009, 0.003, joint)
      }
    }
    f.panel(m, -0.005, sill + 2.38, 0.005, sill + 3.03, 0.003, joint)
    p.stain('sill', f, -w, sill - 0.33, w, sill, 0.2)
    f.block(m, -w, sill + 2.3, w, sill + 2.38, -0.42, -0.33, edge)
    for (const j of [0, 1, 2]) {
      const z = sill + j * 1.01
      for (const s of [-1, 1]) {
        const x = s > 0 ? w : -pitch / 2
        f.panel(m, x, z, x + pitch / 2 - w, z + 0.012, 0.004, { mat: 'paint', tint: '#908472' })
      }
    }
  }
  return p
}

function pathLight() {
  const p = new Part()
  const steel: Paint = { mat: 'metal', tint: '#393c42' }
  box(p.m, [0, 0, -0.55], 0.22, 0.25, 1.23, 0, steel)
  for (const x of [-0.091, 0.091]) box(p.m, [x, 0, 0.68], 0.038, 0.25, 2.76, 0, steel)
  box(p.m, [0, 0, 3.44], 0.22, 0.25, 0.3, 0, steel, true)
  // Recessed circular lens beneath the dark cap. No luminous side strips.
  lathe(
    p.m,
    [0, 0, 3.393],
    [
      [0, 0],
      [0.064, 0],
      [0.078, 0.018],
      [0.078, 0.05],
    ],
    12,
    steel,
  )
  lathe(
    p.m,
    [0, 0, 3.387],
    [
      [0, 0],
      [0.051, 0],
      [0.055, 0.01],
    ],
    12,
    'glow',
  )
  box(p.m, [0, 0, -0.09], 0.234, 0.26, 0.112, 0, steel)
  box(p.hit, [0, 0, -0.55], 0.22, 0.25, 4.29)
  return p
}

export default landmark({
  title: 'Diözesanbibliothek am Überwasserkirchplatz',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009N1l',
    'https://commons.wikimedia.org/wiki/File:Dioezesanbibliothek.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Diözesanbibliothek_--_2026_--_0580.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Weg_zwischen_Liudgerhaus_und_Diözesanbibliothek_--_2016_--_3896.jpg',
  ],
  at: [86.38, 209.28],
  bearing: 176.18,
  z: 54.99,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    box(out.hit, [width / 2, length / 2, -1], width, length, height + 1)
    box(m, [width / 2, length / 2, -1], width - 0.91, length - 0.93, height + 0.94, 0, edge)
    box(m, [width / 2, length / 2, height - 0.04], width, length, 0.055, 0, { mat: 'roof-flat', tint: '#67705b' })
    // The church end is blind. The lane rises two metres over the first bays.
    box(m, [width / 2, 0.25, -1], width, 0.5, height + 1, 0, cladding)
    const sides = strip((length - 1) / 42, fine),
      end = strip((width - 1) / 6, fine)
    for (const s of [-1, 1]) {
      const f = new Face([s === 1 ? width : 0, length / 2, 0], [s, 0, 0])
      for (let i = 0; i < 42; i++) out.on(f, sides, ((i - 20.5) * (length - 1)) / 42, 0)
      box(m, [s === 1 ? width - 0.25 : 0.25, length - 0.25, -1], 0.5, 0.5, height + 1, 0, cladding)
    }
    const f = new Face([width / 2, length, 0], [0, 1, 0])
    for (let i = 0; i < 6; i++) out.on(f, end, ((i - 2.5) * (width - 1)) / 6, 0)
    if (fine) {
      // Joints of the large unbroken slabs facing the tower.
      const front = new Face([0, 0, 0], [0, -1, 0])
      for (let k = 1; k < 15; k++) front.panel(m, 0, k * 1.01, width, k * 1.01 + 0.013, 0.006, { mat: 'paint', tint: '#a2927a' })
      for (let k = 1; k < 6; k++)
        front.panel(m, (k * width) / 6, 0, (k * width) / 6 + 0.012, height, 0.005, { mat: 'paint', tint: '#a2927a' })
      out.signs.push({
        text: 'Diözesanbibliothek',
        at: [width / 2, -0.032, 3.59],
        bearing: 180,
        w: 4.7,
        h: 0.47,
        kind: 'letters',
        fg: '#3c3734',
      })
      // Handrail at the drop to the square, parallel to the façade.
      const rail: Paint = { mat: 'metal', tint: '#39383a' }
      tube(
        m,
        [
          [10.14, 0.42, 0.47],
          [10.14, 0.42, 1.49],
          [10.14, 7.16, 2.16],
          [10.14, 7.16, 1.02],
        ],
        0.031,
        8,
        rail,
      )
      box(out.hit, [10.14, 3.79, 0.48], 0.07, 6.78, 1.36)
      // Plinth below the surveyed fence. Break the coping at each post so
      // the exposed lip stays within a handspan of the sloping setts.
      const heights = [0.8, 1.05, 1.25, 1.36, 1.58, 1.71, 1.9, 2.1, 2.23]
      for (let i = 0; i < 8; i++) {
        const a = 4.25 + i * 3.985,
          b = a + 3.985
        const base = (j: number) => heights[j] + 0.12
        const p = (u: number, y: number, z: number): [number, number, number] => [16.99 - y * 0.0027 + u, y, z]
        const A = p(-0.15, a, base(i)),
          B = p(0.13, a, base(i)),
          C = p(0.13, b, base(i + 1)),
          D = p(-0.15, b, base(i + 1))
        m.face([A, B, C, D], rail)
        m.face([p(-0.15, b, 0.45), p(-0.15, a, 0.45), A, D], rail)
        m.face([p(0.13, a, 0.45), p(0.13, b, 0.45), C, B], rail)
        if (i === 0) m.face([p(-0.15, a, 0.45), p(0.13, a, 0.45), B, A], rail)
        if (i === 7) m.face([p(0.13, b, 0.45), p(-0.15, b, 0.45), D, C], rail)
      }
      const light = pathLight()
      for (const [x, y, z] of [
        [15.94, 3.4, 0.79],
        [15.94, 11.38, 1.37],
        [15.94, 20.36, 1.71],
        [15.94, 29.52, 2.02],
        [15.94, 37.66, 2.23],
      ])
        out.put(light, [x, y, z])
    }
    return out
  },
})
