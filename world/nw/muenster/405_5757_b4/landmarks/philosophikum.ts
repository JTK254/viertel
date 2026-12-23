import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const brick: Paint = { mat: 'brick-fine', tint: '#c4ae88' }
const slab: Paint = { mat: 'concrete', tint: '#b7aa93' }
const bronze: Paint = { mat: 'metal', tint: '#544834' }
const oak: Paint = { mat: 'wood', tint: '#a46c33' }
const glass: WindowLook = {
  w: 1.16,
  h: 2.67,
  sill: 0,
  fw: 0.064,
  frame: '#665945',
  transom: 0,
  bars: [1, 1],
  sashes: 1,
  deep: 0.87,
  arch: 0,
  room: 'office',
}
const pitch = 63.98 / 30
const floor = 2.99

// The piers project almost a metre beyond the glass. The thin concrete
// edges run into their sides, leaving the brickwork continuous vertically.
function bay(fine: boolean, open: boolean) {
  const part = new Part(),
    m = part.m
  const w = pitch - 0.77
  const face = new Face([0, 0, 0], [0, -1, 0])
  for (let i = 0; i < 4; i++) {
    const sill = 3.73 + i * floor
    if (fine) {
      face.block(m, -w / 2, sill, w / 2, sill + 0.16, -0.98, 0.015, slab)
      face.block(m, -w / 2, sill + 0.16, w / 2, sill + 0.29, -0.98, -0.54, bronze)
      face.block(m, -w / 2, sill + 2.86, w / 2, sill + floor, -0.98, -0.71, bronze)
      part.panes.add(face, -w / 2, sill + 0.29, w / 2, sill + 2.86, -0.84, glass, 0.23 * i)
      for (const side of [-1, 1]) {
        const x = side * (w / 2 - 0.036)
        face.block(m, x - 0.035, sill + 0.16, x + 0.035, sill + floor, -0.96, -0.61, bronze)
      }
    } else face.panel(m, -w / 2, sill + 0.18, w / 2, sill + 2.88, -0.12, { mat: 'paint', tint: '#535550' })
  }
  if (!open) {
    face.block(m, -w / 2, -0.3, w / 2, 3.73, -1.03, -0.83, bronze)
    if (fine) part.panes.add(face, -w / 2, 0.3, w / 2, 3.73, -0.8, glass, 0.2)
  }
  return part
}
function entranceDoors(fine: boolean) {
  const part = new Part(),
    m = part.m,
    face = new Face([0, 0, 0], [0, -1, 0])
  face.block(m, -pitch * 0.79, 0.1, pitch * 0.79, 3.62, -3.3, -3.14, bronze)
  for (const s of [-1, 1]) {
    const u = s * 0.77
    face.block(m, u - 0.751, 0.2, u + 0.751, 3.51, -3.14, -3.05, oak)
    if (fine) face.block(m, s * 0.18 - 0.024, 1.22, s * 0.18 + 0.024, 2.01, -3.06, -2.95, bronze)
  }
  return part
}

export default landmark({
  title: 'Philosophikum am Domplatz, Lesesaalflügel',
  sources: [
    'Geobasis NRW LoD2, western addition to DENW49AL00009OKQ',
    'https://commons.wikimedia.org/wiki/File:Muenster_Philosophikum_Domplatz_23_04.jpg',
  ],
  at: [131.18, 16.71],
  z: 55.4,
  bearing: 193.275,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // The old brick building closes the irregular north edge. Its surveyed
    // walls are left in place along the full length of this joint.
    const back: V2[] = [
      [64.57, 3.07],
      [65, 3.06],
      [64.91, 6.18],
      [23.92, 11.05],
      [23.63, 8.58],
      [16, 9.45],
      [15.99, 5.29],
      [9.67, 5.35],
      [8.39, 3.5],
      [8.18, 3.5],
      [6.91, 5.38],
      [0.58, 5.42],
      [0.59, 6.34],
      [0, 6.34],
    ]
    const footprint: V2[] = [[0, 0], [64.57, 0], ...back]
    // Deep, shaded porch, open between the three square western pillars.
    const ground: V2[] = [[0, 0], [0.66, 0], [0.66, 3.32], [15.49, 3.32], [15.49, 0.91], [64.57, 0.91], ...back]
    for (const mesh of [out.hit, m]) {
      prism(mesh, ground, -0.45, 3.73, brick, false)
      prism(mesh, footprint, 15.69, 15.84, slab, 'roof-flat')
    }
    prism(m, [[0, 0.97], [64.57, 0.97], ...back], 3.73, 15.69, brick, false)
    m.face(footprint.map(([x, y]): V3 => [x, y, 3.73]).reverse(), slab)
    box(m, [0.315, 3.16, 3.73], 0.63, 6.32, 12.41, 0, brick)
    const regular = bay(fine, false),
      entry = entranceDoors(fine),
      high = bay(fine, true)
    for (let i = 0; i <= 30; i++) {
      const x = 0.295 + i * pitch
      const through = i >= 7 || i % 2 === 0
      const low = through ? -0.35 : 3.73
      const w = i === 0 || i === 30 ? 0.59 : 0.77
      if (i > 0) box(m, [x, 0.506, 15.69], w, 1.02, 0.16, 0, brick)
      if (i > 0) box(m, [x, 0.506, low], w, 1.02, 15.7 - low, 0, brick, !through)
      if (through) box(out.hit, [x, 0.506, low], w, 1.02, 15.7 - low)
      if (i === 1 || i === 5) out.put(entry, [x, 0, 0])
      if (i < 30) out.put(i >= 7 ? regular : high, [x + pitch / 2, 0, 0])
    }
    if (fine) {
      // Fine horizontal joints on the otherwise blind end facing the Aa.
      for (let i = 0; i < 5; i++) box(m, [-0.014, 3.17, 3.73 + i * floor], 0.04, 6.34, 0.095, 0, slab)
      out.signs.push({ text: 'Philosophikum', at: [-0.045, 3.3, 2.85], bearing: 270, w: 2.73, h: 0.25, kind: 'letters', fg: '#403e37' })
    }
    return out
  },
})
