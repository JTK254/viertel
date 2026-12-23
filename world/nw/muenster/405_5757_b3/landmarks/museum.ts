// The new wing is absent from the block's LoD2 data. Its footprint follows
// the DOP roof outline up Pferdegasse to the older building in the next block.
// Coordinates below use the block grid so the two public passages can be aligned.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep } from '../../../../../kit/shapes.ts'

const cladding: Paint = { mat: 'ashlar', tint: '#d7c6a9' },
  limestone: Paint = { mat: 'stone', tint: '#e5dbc9' },
  metal: Paint = { mat: 'metal', tint: '#43494a' },
  glass: Paint = { mat: 'metal', tint: '#31515f' },
  slab: Paint = { mat: 'concrete', tint: '#c0bdb4' },
  roof: Paint = { mat: 'roof-flat', tint: '#978f81' }

export default landmark({
  title: 'LWL-Museum für Kunst und Kultur, Neubau',
  at: [0, 0],
  bearing: 180,
  z: 58,
  sources: [
    'DOP NRW, E 405435–405500, N 5757560–5757715',
    'https://commons.wikimedia.org/wiki/File:LWL-Museum_für_Kunst_und_Kultur_Münster,_Neubau-1040.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur_--_2016_--_2391.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur_--_2018_--_3409.jpg',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      // The greater depth of the southern return is visible from Rothenburg.
      west: V2 = [188.9, 102.2],
      corner: V2 = [211.1, 97.62],
      projection: V2 = [217.4, 68.1],
      crest: V2 = [226.9, 214.65],
      toe: V2 = [210.02, 186.63],
      footprint: V2[] = [
        west,
        corner,
        projection,
        [242.22, 62.76],
        [248.08, 79.18],
        [225.83, 84.9],
        [236.81, 133.02],
        [242.37, 153.39],
        [248.1, 171.74],
        [235.45, 175.07],
        [227.98, 195.55],
        crest,
        toe,
      ]
    const upper = 17.12
    prism(m, footprint, 5.92, upper, cladding, roof)
    m.face(footprint.map(([x, y]) => [x, y, 5.92] as V3).reverse(), limestone)
    sweep(
      m,
      footprint,
      [
        [0, -0.17],
        [0.055, -0.17],
        [0.055, 0.03],
        [0, 0.03],
      ],
      upper,
      metal,
      true,
    )
    const ground: V2[][] = [
      [
        [189.27, 103.68],
        [204.6, 100.51],
        [207.21, 112.6],
        [218.45, 110.3],
        [211.9, 97.7],
        [218.12, 68.67],
        [241.88, 63.41],
        [247.62, 79.4],
        [225.28, 84.68],
        [236.31, 132.54],
        [242.05, 153.36],
        [212.6, 159.71],
        [203.48, 160.51],
      ],
      [
        [205.64, 168.94],
        [244.96, 160.5],
        [247.54, 171.08],
        [235.1, 174.78],
        [227.4, 195.48],
        [226.55, 213.26],
        [210.29, 186.27],
      ],
    ]
    for (const p of ground) {
      prism(m, p, -2.36, 5.92, limestone, false)
      prism(out.hit, p, -2.36, 5.92)
    }
    const face = (a: V2, b: V2) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return new Face([...a, 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0])
    }
    function lights(f: Face, u: number, z: number, w: number, h: number, bays: number) {
      f.block(m, u, z, u + w, z + h, 0, 0.044, metal)
      for (let j = 0; j < bays; j++) {
        const a = u + (j * w) / bays + 0.058,
          b = a + w / bays - 0.116
        if (!fine) {
          f.panel(m, a, z + 0.05, b, z + h - 0.05, 0.055, glass)
          continue
        }
        out.panes.add(
          f,
          a,
          z + 0.07,
          b,
          z + h - 0.07,
          0.059,
          {
            w: b - a,
            h: h - 0.14,
            sill: 0,
            sashes: 1,
            transom: 0,
            bars: [1, 1],
            frame: '#33444a',
            fw: 0.05,
            deep: 0.1,
            arch: 0,
            room: 'hall',
          },
          0.34,
        )
        f.block(m, b, z, b + 0.067, z + h, 0, 0.122, metal)
      }
    }
    const south = face(west, corner)
    south.block(m, 12.41, 7.77, 21.18, 15.78, 0, 0.039, limestone)
    lights(south, 14.61, 7.8, 6.53, 7.94, 2)
    lights(face(ground[0][0], ground[0][1]), 0.12, 0.01, 15.2, 5.79, 7)
    lights(face(ground[0][1], ground[0][2]), 0.18, 0.13, 11.86, 5.62, 6)
    lights(face(ground[0][2], ground[0][3]), 0.18, 0.17, 10.94, 5.59, 5)
    lights(face(ground[0][3], ground[0][4]), 0.18, 0.01, 13.43, 5.78, 6)
    lights(face(ground[0][4], ground[0][5]), 1.51, 0.39, 10.94, 5.38, 4)
    lights(face(ground[0][5], ground[0][6]), 1.11, 0.34, 18.3, 5.43, 8)
    const street = face(ground[0][12], ground[0][0])
    for (const u of [2.28, 24.49, 47.16]) lights(street, u, 1.66, 9.43, 4.14, 3)
    lights(face(ground[1][6], ground[1][0]), 0.41, 2.24, 15.6, 3.54, 6)
    lights(face(ground[1][0], ground[1][1]), 0.39, 2.27, 11.41, 3.48, 4)
    const height = face(toe, west)
    for (const u of [13, 48, 74]) lights(height, u, 8.52, 6.06, 5.82, 2)
    if (fine) {
      // Joints between the large buff facing panels, and the recessed white soffit.
      for (const [a, b] of [
        [toe, west],
        [west, corner],
        [corner, projection],
        [projection, footprint[3]],
        [crest, toe],
      ]) {
        const f = face(a, b),
          l = Math.hypot(a[0] - b[0], a[1] - b[1])
        for (let i = 1; i < l / 4; i++) f.panel(m, i * 4 - 0.008, 6, i * 4 + 0.008, upper - 0.18, 0.009, slab)
        f.block(m, 0, 5.86, l, 6.15, 0, 0.049, limestone)
      }
      for (const [x, y, turn] of [
        [190.25, 102.92, -0.21],
        [204.23, 100.08, -0.21],
        [211.61, 98.74, -0.21],
        [213.42, 161.28, -0.21],
        [239.17, 156.71, -0.21],
      ]) {
        box(m, [x, y, -2.25], 0.55, 0.76, 8.21, turn, limestone)
        box(out.hit, [x, y, -2.25], 0.55, 0.76, 8.21, turn)
      }
    }
    // The linear rooflights frame the long glazed central hall.
    const atrium = new Part()
    box(atrium.m, [0, 0, 0], 12.42, 29.3, 0.57, 0, glass)
    for (let i = -6; i <= 6; i++) box(atrium.m, [i, 0, 0.56], 0.061, 29.36, 0.063, 0, slab)
    for (let j = -7; j <= 7; j++) box(atrium.m, [0, j * 2, 0.55], 12.51, 0.085, 0.12, 0, slab)
    out.put(atrium, [224.76, 156.77, upper], -0.215)
    const strip = new Part()
    box(strip.m, [0, 0, 0], 3.64, 10.7, 0.32, 0, limestone)
    box(strip.m, [0, 0, 0.315], 3.38, 10.42, 0.11, 0, metal)
    if (fine) for (let j = -4; j <= 4; j++) box(strip.m, [0, j, 0.425], 3.42, 0.072, 0.036, 0, slab)
    for (let i = 0; i < 7; i++) out.put(strip, [193.13 + i * 2.88, 109.25 + i * 11.54, upper], -0.245)
    for (let i = 0; i < 4; i++) out.put(strip, [224.16 + i * 4.74, 74.55, upper], -0.198)
    for (let i = 0; i < 3; i++) out.put(strip, [235.53 + 3.15 * i, 142 + 11 * i, upper], -0.22)
    return out
  },
})
