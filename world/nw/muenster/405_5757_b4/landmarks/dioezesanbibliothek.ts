import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, Face } from '../../../../../kit/shapes.ts'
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
  for (let i = 0; i < 4; i++) {
    const sill = 2.52 + i * 3.03
    f.block(m, -w, sill + 2.38, w, i === 3 ? height : sill + 3.03, -0.49, 0, cladding)
    p.panes.add(f, -w, sill, w, sill + 2.38, -0.418, pane, i * 0.215)
    f.block(m, -w, sill, w, sill + 0.04, -0.43, -0.028, edge)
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
  box(p.m, [0, 0, 3.4], 0.13, 0.205, 0.048, 0, 'glow', true)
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
      const light = pathLight()
      for (const [x, y, z] of [
        [15.94, 3.4, 0.78],
        [15.94, 11.38, 1.26],
        [15.94, 20.36, 1.58],
        [15.94, 29.52, 1.92],
        [15.94, 37.66, 2.23],
      ])
        out.put(light, [x, y, z])
    }
    return out
  },
})
