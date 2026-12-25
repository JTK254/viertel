// Salzstraße 47–50. The survey separates the tall central plate from its lower surrounding ring.
// Keep the original street walls. Replace the plate, including its little exposed return into Loergasse.
// Plan in block metres, all heights in metres above sea level.
import { side, shopfront, pane } from './stadthaus-teile.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const TILE: Paint = { mat: 'roof-tile', tint: '#98553c' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#928d82' },
  BRICK: Paint = { mat: 'brick', tint: '#985a43' },
  WHITE: Paint = { mat: 'paint', tint: '#e5e5e1' },
  ZINC: Paint = { mat: 'metal', tint: '#666267' },
  GUTTER: Paint = { mat: 'metal', tint: '#49413f' },
  GLASS: Paint = { mat: 'lacquer', tint: '#445963' },
  SEAM: Paint = { mat: 'metal', tint: '#959da1' }
const EAVE = 74.42,
  DECK = 78.72
const lift = (p: V2, z: number): V3 => [p[0], p[1], z]

// The inset corners on the north and south-west sides keep the hips over the changes of building line.
// Each pair joins an eaves corner on the surveyed wall to a point on the edge of the gravel roof in the DOP.
const edge: [number, number, number, number][] = [
  [109.73, 108.37, 118.58, 108.36],
  [114.95, 126.55, 123.51, 125.19],
  [117.16, 127.71, 124.4, 126.34],
  [122.73, 146.79, 128.51, 142.54],
  [126.35, 150.67, 133.54, 148.38],
  [132.86, 173.22, 137.74, 159.55],
  [133.45, 175.06, 138.01, 162.26],
  [138.64, 184.21, 144.26, 170.65],
  [145.39, 182.27, 149.02, 171.9],
  [155.28, 178.32, 153.55, 170.51],
  [172.34, 173.19, 172.76, 165.06],
  [175.3, 175.68, 173.87, 166.26],
  [182.64, 169.06, 180.22, 160.4],
  [190.94, 161.49, 186.73, 154.39],
  [200.15, 154.19, 193.13, 148.43],
  [199.4, 151.66, 193.08, 147.98],
  [203.25, 147.94, 193.14, 146.67],
  [195.25, 136.72, 190.2, 143.6],
  [192.21, 139.49, 185.55, 139.51],
  [181.25, 127.66, 174.24, 127.24],
  [179.02, 120.46, 168.25, 122.46],
  [184.26, 119.24, 171.14, 120.66],
  [177.24, 95.26, 164.14, 98.61],
  [181.38, 94.16, 174.15, 90.34],
  [178.98, 86.61, 173.21, 90.18],
  [181.34, 81.29, 172.38, 89.77],
  [164.27, 86.07, 162.59, 93.43],
  [144.32, 62.98, 142.79, 68.94],
  [126.43, 68.02, 125.34, 73.94],
  [125.23, 66.71, 123.44, 71.69],
  [112.93, 70.23, 114.02, 74.55],
  [109.45, 67.1, 110.83, 71.48],
  [100.72, 75.31, 105.13, 76.8],
  [102.44, 80.63, 106.24, 81.36],
  [100.57, 81.1, 105.63, 81.98],
  [104.22, 93.96, 109.49, 94.74],
  [105.01, 94.47, 110.02, 95.3],
  [108.95, 107.82, 113.78, 107.27],
]

// The street survey has a hollow centre. Return its collider to exactly the survey corners along the
// exposed east side, simplifying the joins buried inside the lower wings.
const core: V2[] = [
  [117.27, 122.65],
  [107.89, 94.96],
  [127.72, 83.09],
  [130.59, 86.22],
  [148.15, 81.04],
  [154.51, 81.62],
  [157.94, 85.36],
  [159.41, 90.55],
  [159.5, 90.5],
  [159.75, 91.36],
  [161.88, 90.74],
  [161.63, 89.89],
  [173.33, 86.48],
  [174.58, 87.88],
  [176.43, 94.25],
  [176.79, 94.15],
  [177.11, 95.28],
  [184.05, 119.08],
  [179.15, 120.5],
  [181.24, 127.85],
  [181.38, 128],
  [181.45, 127.93],
  [181.92, 128.43],
  [192.26, 139.65],
  [197.21, 145.91],
  [195.6, 149.9],
  [196.9, 151.61],
  [175.34, 171.54],
  [171.44, 167.25],
  [158.15, 170.98],
  [152.88, 175.91],
  [145.29, 178.09],
  [134.17, 166.07],
  [131.02, 155.08],
  [133.14, 150.6],
  [124.66, 142.91],
  [119.79, 125.39],
]

function roof(p: Part, fine: boolean) {
  const m = p.m
  prism(m, core, 58.7, 74.03, BRICK, false)
  prism(p.hit, core, 58.7, 74.03, undefined, false)
  const rim = edge.map(([x, y]) => [x, y] as V2),
    ridge = edge.map(([, , x, y]) => [x, y] as V2)
  // Two tiered terraces. The lower roof turns the corner over the entrances on Klemensstraße.
  const height = (i: number) => (i >= 27 ? 77.16 : DECK)
  const crest = ridge.map((q, i) => lift(q, height(i)))
  // At the café the small hip of fee70e07 drops 2.5 m below the shop
  // next door. Following the main eave straight across leaves the gutter in the air.
  const eaves: V3[] = rim.map(q => lift(q, EAVE))
  eaves[6] = [130.78, 175.79, 74.4]
  eaves[7] = [138.64, 184.16, 71.96]
  const gutter: V3[] = []
  for (let i = 0; i < edge.length; i++) {
    const j = (i + 1) % edge.length,
      a = eaves[i],
      b = eaves[j]
    const path = i === 6 ? [a, [133.41, 178.54, 71.96] as V3] : i === 7 ? [a, [141.74, 183.22, 73.08] as V3] : [a]
    gutter.push(...path)
    path.push(b)
    for (let k = 1; k < path.length; k++) m.face([path[k], path[k - 1], crest[i]], TILE)
    m.face([b, crest[i], crest[j]], TILE)
    if (fine && Math.hypot(a[0] - b[0], a[1] - b[1]) > 2.5) tube(m, [a, crest[i]], 0.087, 6, TILE)
  }
  sweep(
    m,
    [...gutter].reverse(),
    [
      [-0.28, -0.23],
      [0, -0.23],
      [0, 0],
      [-0.16, 0],
    ],
    0,
    GUTTER,
    true,
  )
  if (fine)
    tube(
      m,
      [...gutter, gutter[0]].map(([x, y, z]) => [x, y, z - 0.042]),
      0.102,
      8,
      GUTTER,
    )
  const step: V2[] = [
    [118.58, 108.36],
    [133.95, 95.81],
    [140.08, 90.17],
    [147.94, 85.38],
    [152.62, 84.15],
    [162.59, 93.43],
  ]
  const low = ridge.slice(27).concat(step),
    high = ridge.slice(0, 27).concat(step.slice(1, -1).reverse())
  m.face(low.map(q => lift(q, 77.16)).reverse(), GRAVEL)
  // Reveal the split at the two ends of the step.
  for (const [a, b] of [
    [37, 0],
    [26, 27],
  ]) {
    const t = a === 37 ? [a, b] : [b, a]
    const lo = lift(ridge[t[1]], 77.16)
    m.face(a === 37 ? [crest[t[0]], lo, crest[t[1]]] : [lo, crest[t[0]], crest[t[1]]], TILE)
  }
  for (let i = 1; i < step.length; i++) {
    const a = step[i - 1],
      b = step[i]
    m.face([lift(a, 77.16), lift(b, 77.16), lift(b, DECK), lift(a, DECK)], BRICK)
  }
  const phi = -0.746,
    co = Math.cos(phi),
    si = Math.sin(phi),
    well: V2[] = [
      [-6.46, -2.61],
      [6.46, -2.61],
      [6.46, 2.61],
      [-6.46, 2.61],
    ].map(([x, y]) => [164.84 + x * co - y * si, 151.83 + x * si + y * co])
  m.face(high.map(q => lift(q, DECK)).reverse(), GRAVEL, [well.map(q => lift(q, DECK))])
  // A real shaft down to the next storey. The white metal coping overhangs its inner lining.
  sweep(
    m,
    well,
    [
      [0, 0],
      [0, 0.32],
      [-0.04, 0.34],
      [-0.04, -3.76],
    ],
    DECK,
    WHITE,
    true,
  )
  sweep(
    m,
    well,
    [
      [0.28, 0],
      [0.28, 0.32],
      [0, 0.32],
    ],
    DECK,
    WHITE,
    true,
  )
  m.face(
    well.map(q => lift(q, DECK - 3.74)),
    { mat: 'roof-flat', tint: '#333b3d' },
  )
  if (fine) {
    for (let i = 0; i < 4; i++) {
      const a = well[i],
        b = well[(i + 1) % 4]
      tube(m, [lift(a, DECK - 1.6), lift(b, DECK - 1.6)], 0.095, 5, ZINC)
    }
  }
}

function pyramid(fine: boolean) {
  const p = new Part(),
    m = p.m,
    r = 6.57,
    h = 7.21,
    apex: V3 = [0, 0, h]
  box(m, [0, 0, -0.55], 2 * r + 0.35, 2 * r + 0.35, 0.54, 0, GUTTER)
  const face = new Part(),
    a: V3 = [-r, -r, 0],
    b: V3 = [r, -r, 0]
  face.m.face([a, b, apex], GLASS)
  if (fine)
    face.clear.face(
      [
        [-r, -r - 0.03, 0],
        [r, -r - 0.03, 0],
        [0, -0.03, h],
      ],
      'plain',
    )
  const rail = (a: V3, b: V3, d: number) => tube(face.m, [a, b], d, fine ? 6 : 4, WHITE)
  rail(a, apex, 0.112)
  rail(a, b, 0.12)
  // The bars run parallel to the two hips, forming diamonds that close on the centre spar.
  const n = fine ? 8 : 4
  for (let i = 1; i < n; i++) {
    const t = i / n
    for (const s of [-1, 1]) rail([s * r * (1 - 2 * t), -r, 0], [-s * r * t, -r * t, h * (1 - t)], i % 2 ? 0.036 : 0.065)
  }
  rail([0, -r, 0], apex, 0.095)
  for (let i = 0; i < 4; i++) p.put(face, [0, 0, 0], (i * Math.PI) / 2)
  return p
}

// The white boxes project from the pitched roof. Glass on the returns is particularly conspicuous
// from below on Salzstraße. The glazing bar positions are also the seams of the framing in relief.
function lantern(w: number, h: number, depth: number, cols: number, rows: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    x = w / 2
  box(m, [0, depth / 2, -0.12], w, depth, h + 0.12, 0, GLASS, true)
  const front = new Face([-x, 0, 0], [0, -1, 0])
  const pane = (f: Face, width: number, height: number, count: number, lines: number) => {
    p.panes.add(
      f,
      0.034,
      0.035,
      width - 0.034,
      height - 0.04,
      0.022,
      {
        w: width,
        h: height,
        sill: 0,
        sashes: count,
        bars: [1, lines],
        arch: 0,
        transom: 0,
        deep: 0,
        room: 'dark',
        fw: 0.05,
        frame: '#eeeee9',
      },
      0.35,
    )
    if (!fine) return
    for (let i = 0; i <= count; i++) {
      const u = 0.044 + (i * (width - 0.088)) / count
      f.block(m, u - 0.045, -0.06, u + 0.045, height, 0.015, 0.082, WHITE)
    }
    for (let i = 0; i <= lines; i++) {
      const v = 0.03 + (i * (height - 0.06)) / lines
      f.block(m, 0, v - 0.037, width, v + 0.037, 0, 0.066, WHITE)
    }
  }
  pane(front, w, h, cols, rows)
  if (fine) {
    const d = Math.min(depth, 2.4)
    for (const f of [new Face([-x, d, 0], [-1, 0, 0]), new Face([x, 0, 0], [1, 0, 0])])
      pane(f, d, h, Math.max(1, Math.round(d / 0.86)), rows)
    box(m, [0, depth / 2 - 0.05, -0.16], w + 0.13, depth + 0.1, 0.135, 0, WHITE, true)
  }
  box(m, [0, depth / 2 - 0.07, h], w + 0.11, depth + 0.14, 0.12, 0, WHITE)
  if (fine) box(m, [0, depth / 2 - 0.04, h + 0.12], w + 0.05, depth + 0.04, 0.035, 0, SEAM)
  return p
}

function foldedLight() {
  const bay = new Part()
  const a: V3 = [-0.61, 0, 0],
    b: V3 = [0, -0.52, 0],
    c: V3 = [0.61, 0, 0]
  const cap = ([x, y]: V3): V3 => [x, y, 2.95]
  for (const [u, v] of [
    [a, b],
    [b, c],
  ]) {
    bay.m.face([u, v, cap(v), cap(u)], GLASS)
    for (let j = 0; j <= 4; j++) {
      const z = (2.95 * j) / 4
      tube(
        bay.m,
        [
          [u[0], u[1], z],
          [v[0], v[1], z],
        ],
        j === 0 || j === 4 ? 0.057 : 0.031,
        6,
        WHITE,
      )
    }
  }
  for (const u of [a, b, c]) tube(bay.m, [u, cap(u)], 0.062, 6, WHITE)
  bay.m.face([a, c, b], WHITE)
  bay.m.face([cap(a), cap(b), cap(c)], WHITE)
  return bay
}

function glazing(p: Part, fine: boolean) {
  const upper = lantern(1.69, 2.04, 3.8, 2, 3, fine),
    lower = lantern(1.5, 1.04, 2.34, 2, 2, fine)
  // Trace the two rows separately: they do not have the same rhythm.
  const row = (x: number, y: number, nx: number, ny: number, z: number, positions: number[], part = upper, d = 0) => {
    const f = new Face([x, y, z], [nx, ny, 0])
    for (const u of positions) p.on(f, part, -u, 0, d)
  }
  row(155.19, 177.98, 0.2786, 0.9604, 76.32, [1.78, 5.15, 6.99, 10.77, 12.61, 14.45, 16.29], upper, -2.62)
  row(175.36, 175.43, 0.6786, 0.7345, 76.27, [7.34, 9.23, 12.35, 15.77, 18.75, 20.72, 22.58, 24.44, 27.56, 30.43], upper, -2.85)
  row(175.36, 175.43, 0.6786, 0.7345, 74.24, [9.05, 12.69, 16.04, 21.42, 24.78, 27.73, 30.57], lower, -0.09)
  row(126.54, 150.55, -0.9604, 0.2786, 74.31, [6.1, 8.05, 13.69, 15.58, 19.09], lower, -0.06)
  row(117.38, 127.62, -0.9604, 0.2786, 75.87, [5.56, 9.03, 13.13], upper, -1.67)
  row(109.97, 108.54, -0.9604, 0.2786, 74.25, [3.06, 6.9, 13.45, 17.05], lower, -0.02)
  row(105.21, 94.3, -0.9604, 0.2786, 74.25, [2.12, 6.12, 12.86], lower, -0.01)
  row(101.29, 82.96, -0.9604, 0.2786, 74.25, [9.01, 10.65], lower, -0.05)
  // Tall multi-light panel above the shop entrance, and the corner lantern on the splayed return.
  const entrance = new Face([172.46, 172.97, 65.41], [0.2786, 0.9604, 0])
  p.on(entrance, lantern(5.56, 9.76, 1.8, 12, 12, fine), 3.36, 0, 0.51)
  entrance.block(p.m, 0.53, -0.82, 6.19, -0.12, -0.06, 0.62, WHITE)
  if (fine) {
    // The three protruding lights fold outward. A horizontal mullion alone loses this silhouette
    // when looking along the street. Leave the old name off the fascia.
    const bay = foldedLight()
    for (const u of [1.52, 3.36, 5.2]) p.on(entrance, bay, u, 1.56, 0.604)
    for (const u of [0.55, 6.17]) entrance.block(p.m, u - 0.065, -0.81, u + 0.065, 9.78, -0.04, 0.61, WHITE)
  }
  row(172.46, 172.97, -0.739, 0.674, 63.08, [2.71], lantern(1.75, 12.3, 1.99, 2, 14, fine), 0.45)
  row(122.91, 146.64, -0.734, 0.679, 65.3, [2.68], lantern(2.07, 10.3, 2.63, 3, 13, fine), 0.19)
  row(101.29, 82.96, -0.9604, 0.2786, 65.38, [3.36], lantern(6.39, 9.87, 1.86, 8, 12, fine), 0.19)
}

function plant(p: Part, fine: boolean) {
  // Raised service roofs break the otherwise continuous field of gravel.
  for (const plan of [
    [
      [127.41, 134.31],
      [130.88, 133.87],
      [137.53, 140.85],
      [133.1, 145.19],
      [130.49, 142.54],
    ],
    [
      [138.4, 94.1],
      [146.15, 87.57],
      [151.64, 93.08],
      [153.22, 100.16],
      [145, 102.31],
    ],
  ] as V2[][]) {
    prism(p.m, plan, DECK - 0.09, 81.79, BRICK, GRAVEL)
    sweep(
      p.m,
      plan,
      [
        [0.13, -0.17],
        [0.13, 0.14],
        [-0.21, 0.14],
        [-0.21, 0],
      ],
      81.79,
      TILE,
      true,
    )
  }
  if (!fine) return
  const vent = new Part()
  tube(
    vent.m,
    [
      [0, 0, 0],
      [0, 0, 1.31],
    ],
    0.46,
    12,
    ZINC,
  )
  tube(
    vent.m,
    [
      [0, 0, 1.24],
      [0, 0, 1.51],
    ],
    0.56,
    12,
    GUTTER,
    true,
  )
  tube(
    vent.m,
    [
      [0, 0, 1.5],
      [0, 0, 1.58],
    ],
    0.6,
    12,
    SEAM,
    true,
  )
  for (const [x, y] of [
    [160, 165],
    [165, 165.4],
    [171.2, 163.6],
    [180.2, 151.8],
    [168.8, 105.6],
    [161.2, 105.5],
    [163.7, 105.35],
    [124.62, 109.16],
    [125.5, 110.8],
  ])
    p.put(vent, [x, y, DECK])
  for (const [x, y] of [
    [111.2, 76.8],
    [112.7, 81.4],
    [119, 87.7],
    [127.9, 82.3],
    [134, 85.43],
    [136.31, 84.43],
    [136.6, 78.46],
  ])
    p.put(vent, [x, y, 77.16])
  for (const [x, y, w, d, h] of [
    [134.07, 105.2, 3.02, 8.18, 1.65],
    [124.52, 114.72, 1.74, 5.16, 1.43],
    [145.06, 96.73, 2.84, 5.94, 1.21],
  ]) {
    box(p.m, [x, y, x === 145.06 ? 81.79 : DECK], w, d, h, -0.746, SEAM)
  }
}

export default landmark({
  title: 'Kaufhaus an der Salzstraße – Glasdach und Gauben',
  sources: [
    'Geobasis NRW: LoD2, DOP, DOM1 405_5757 (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Karstadt_Münster,_Germany_-_panoramio.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Salzstraße,_Karstadt_--_2022_--_4233.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster_(Germany)_2026-4.jpg',
  ],
  at: [147, 124],
  z: 61,
  bearing: 180,
  build({ fine }) {
    const p = new Part()
    roof(p, fine)
    glazing(p, fine)
    klemens(p, fine)
    plant(p, fine)
    p.put(pyramid(fine), [146.96, 123.76, DECK + 0.51], -0.746)
    return new Part().put(p, [-147, -124, -61])
  },
})

// The taxi stand elevation. Above a dark shop door the bay projects twice, once
// for the white lattice and once for the three smaller triangular lights.
// Keep the thresholds on the surveyed wall so the shopfront and collider agree.
function klemens(p: Part, fine: boolean) {
  const { f } = side([100.97, 75.35], [109.36, 67.36])
  const m = p.m,
    bay = foldedLight()
  const plinth: Paint = { mat: 'stone', tint: '#a39986' }
  const name = '#413f41'
  function entrance(face: Face, u: number, w: number, z: number) {
    const l = u - w / 2,
      r = u + w / 2
    p.on(face, lantern(w, 75.06 - z - 4.61, 1.9, 8, 13, fine), u, z + 4.61, 0.38)
    face.block(m, l, z + 3.62, r, z + 4.52, -0.1, 0.48, WHITE)
    p.on(face, shopfront(w - 0.14, 3.69, 6, fine, 0.42, 2, 'dark'), l + 0.07, z - 0.07, 0.095)
    if (!fine) return
    for (let i = 0; i < 3; i++) p.on(face, bay, u + (i - 1) * w * 0.344, z + 6.05, 0.477)
    // Framed double doors, a shallow canopy with a dark soffit and two side
    // display cases, kept out of the clear width between the handles.
    face.block(m, l, z + 3.46, r, z + 3.57, 0.14, 0.83, ZINC)
    face.block(m, l, z + 3.52, r, z + 3.66, 0.47, 0.86, WHITE)
    for (const dir of [-1, 1]) {
      const x = u + dir * 0.14
      tube(
        m,
        [face.at(x, z + 0.83, 0.12), face.at(x, z + 0.83, 0.26), face.at(x, z + 1.52, 0.26), face.at(x, z + 1.52, 0.12)],
        0.026,
        8,
        SEAM,
      )
      const c = u + dir * w * 0.343
      face.block(m, c - 0.49, z + 0.18, c + 0.49, z + 0.75, 0.12, 0.32, { mat: 'metal', tint: '#56443a' })
      for (let j = 0; j < 3; j++) {
        const d = c + (j - 1) * 0.25
        face.block(m, d - 0.112, z + 0.75, d + 0.112, z + 1.09 + 0.18 * j, 0.16, 0.29, {
          mat: 'paint',
          tint: ['#a8926a', '#875240', '#726962'][j],
        })
      }
      face.block(m, c - 0.5, z + 0.75, c + 0.5, z + 0.79, 0.15, 0.35, SEAM)
      p.clear.face(
        [
          face.at(c - 0.51, z + 0.15, 0.37),
          face.at(c + 0.51, z + 0.15, 0.37),
          face.at(c + 0.51, z + 2.42, 0.37),
          face.at(c - 0.51, z + 2.42, 0.37),
        ],
        'plain',
      )
    }
    for (const x of [l, r]) face.block(m, x - 0.074, z, x + 0.074, z + 4.55, -0.12, 0.46, BRICK)
    for (const x of [u - 1, u + 1])
      for (const h of [10.26, 12.41]) {
        tube(m, [face.at(x, z + h, 0.4), face.at(x, z + h + 0.22, 1.22)], 0.038, 6, ZINC)
        tube(m, [face.at(x, z + h + 0.22, 1.22), face.at(x, z + h + 0.31, 1.24)], 0.095, 8, WHITE, true)
      }
    face.block(m, l + 0.13, z + 3.54, r - 0.13, z + 3.63, 0.02, 0.47, ZINC)
    for (let i = 0; i < 5; i++) {
      const x = l + ((i + 0.5) * w) / 5
      face.block(m, x - 0.09, z + 3.45, x + 0.09, z + 3.47, 0.51, 0.68, WHITE)
    }
    p.signs.push({
      kind: 'letters',
      text: 'WESTHOF',
      fg: name,
      at: face.at(u, z + 4.08, 0.51),
      w: Math.min(w - 0.35, 3.64),
      h: 0.48,
      bearing: (Math.atan2(face.n[0], face.n[1]) * 180) / Math.PI,
    })
    p.stain('ledge', face, l, z + 3.2, r, z + 3.62, 0.45, 0.12)
  }
  entrance(f, 3.92, 5.57, 60.44)
  // Narrow stack beside the entrance. Stepped courses cast their own fine shadows.
  function recess(face: Face, u: number, w: number) {
    const left = u - w / 2,
      right = u + w / 2
    p.panes.add(face, left, 64.42, right, 72.04, 0.065, pane('dark', '#e5e3dd', { sashes: 2, bars: [1, 10], fw: 0.064 }), 0.555)
    face.block(m, left, 63.96, right, 64.42, -0.01, 0.22, WHITE)
    p.on(face, shopfront(w, 3.64, 2, fine, 0.74, 0, 'dark'), left, 60.32, 0.08)
    for (let i = 0; i < (fine ? 6 : 1); i++) {
      const d = 0.105 + i * 0.047,
        t = 0.086 * i,
        a = left - t,
        b = right + t
      face.block(m, a - 0.09, 64.21 - t, a, 72.13 + t, -0.04, d, BRICK)
      face.block(m, b, 64.21 - t, b + 0.09, 72.13 + t, -0.04, d, BRICK)
      face.block(m, a, 72.04 + t, b, 72.13 + t, -0.04, d, BRICK)
    }
  }
  recess(f, 8.63, 1.4)
  // The full height return meets the splayed south wall at the roof corner.
  const ret = side([109.36, 67.36], [112.87, 70.47]).f
  p.on(f, lantern(1.84, 14.61, 2.1, 2, 18, fine), 10.99, 60.79, 0.58)
  p.on(ret, lantern(1.47, 14.59, 1.96, 2, 18, fine), 0.65, 60.79, 0.54)
  const south = side([132.72, 66.77], [137.3, 65.44]).f
  entrance(south, 2.38, 4.51, 60.54)
  if (!fine) return
  for (const u of [0.55, 7.36, 9.85]) {
    const a = u - 0.35,
      b = u + 0.35
    f.block(m, a, 60, b, 60.67, -0.11, 0.36, plinth)
    f.block(m, a + 0.04, 60.67, b - 0.04, 74.29, -0.06, 0.29, BRICK)
  }
  for (const u of [0.61, 7.23]) {
    tube(m, [f.at(u, 60.54, 0.5), f.at(u, 61.05, 0.39), f.at(u, 73.94, 0.39), f.at(u, 74.29, 0.17)], 0.061, 8, GUTTER)
    for (const z of [61.06, 63.5, 66.7, 70.1, 73.6]) tube(m, [f.at(u, z, 0.27), f.at(u, z, 0.41)], 0.081, 8, ZINC, true)
  }
  // Standing lights above the ramps, seen end-on in the aerial image.
  const roof = side([112.87, 70.47], [125.14, 66.9]).f
  for (const u of [4.57, 8.74]) p.on(roof, lantern(1.49, 1.25, 2.17, 2, 2, fine), u, 74.14, 0.08)
}
