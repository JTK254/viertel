// What stands in the streets of this block and is not in the kit: the lamps of the Domplatz and of the Ludgeristraße, ring posts, granite bins,
// signs, the flower stall, awnings and parasols of the cafés, single bicycles, the white pergola behind the government building.
// Places are read from the aerial picture (about 0.2 m), shapes from the photos named below. Every place carries its height above 60 m, taken
// from the ground as the game builds it.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V3 } from '../../../../../kit/mesh.ts'
import { box, facing } from '../../../../../kit/shapes.ts'
import { flowerStall } from './strasse-blumen.ts'
import { FIELDS } from './strasse-pflaster.ts'
import { busShelter, stoneArcs, toiletStair } from './strasse-platz.ts'
import { CLOSED } from './sperren.ts'
import { lampOf } from './markt-parts.ts'
import {
  awning,
  benchSet,
  bicycle,
  foldedTables,
  frameRoof,
  graniteBin,
  guidePost,
  lampOne,
  lampPair,
  lampThree,
  lampTwo,
  litterPress,
  ringPost,
  signPost,
  slimPost,
  squareParasol,
  tableSet,
  trough,
  yewTub,
} from './strasse-moebel.ts'

const X = 125,
  Y = 125,
  Z = 60
type Spot = [number, number, number]
// Domplatz: lamps with two tubes of glass, the crossbar at 129°
const TWO: Spot[] = [
    [150.79, 213.41, 1.274], [132.04, 199.81, 1.173], [157.14, 193.53, 1.031], [167.35, 199.75, 1.13], [167.64, 226.45, 1.109], [139.59, 233.28, 1.401], [130.38, 213.53, 1.28], [109.89, 205.22, 1.006], [103.47, 223.69, 1.39],
    [116.47, 242.5, 1.064], [81.56, 210.44, 0.933], [64.16, 230.16, 1.218], [75.68, 243.07, 0.963], [52.4, 214.16, 0.849], [39.84, 228.75, 0.908], [30.68, 231.58, 0.768], [21.82, 216.88, 0.441], [14.13, 232.23, 0.373],
  ], // prettier-ignore
  // Rothenburg and Königsstraße have the same lamps (photo of 2017), the crossbar along the kerb; second number: the direction of the bar
  STREET: [Spot, number][] = [
    [[26.43, 49.5, -1.374], 88], [[44.05, 50.2, -1.244], 88], [[72.66, 57.3, -1.087], 88], [[98.2, 40.7, -0.844], 345], [[100.7, 12.6, -0.748], 1], [[107.5, 32.6, -0.849], 0], [[126.52, 57.5, -0.808], 64], [[150.41, 79.94, -0.691], 52], [[179.59, 94.63, -0.547], 45],
  ], // prettier-ignore
  // bus stops: the survey knows where, no photo shows a shelter at any of them
  STOPS: [Spot, number][] = [[[111.2, 212.6, 1.216], 100], [[100.4, 25.57, -0.805], 176], [[133.77, 60.4, -0.79], 248], [[5.2, 226.65, 0.131], 92]],
  THREE: Spot[] = [[212.6, 57.2, -0.244], [210.9, 34.6, -0.211], [212.9, 86.4, -0.359]],
  RINGS: Spot[] = [
    [139, 207.3, 1.179], [140.4, 206.9, 1.166], [141.8, 206.5, 1.177], [143.2, 206.2, 1.171], [144.7, 205.8, 1.151], [146.1, 205.5, 1.14], [147.5, 205.1, 1.136], [149.1, 204.8, 1.142], [150.4, 205.6, 1.164], [151.5, 206.5, 1.156], [152.8, 207.2, 1.15],
    [154, 208.1, 1.173], [155.3, 208.9, 1.157], [155.9, 210.3, 1.193], [156.2, 211.7, 1.229],
  ], // prettier-ignore
  SLIM: Spot[] = [
    [135.9, 205.9, 1.1], [166.72, 207.78, 1.248], [166.83, 206.35, 1.248], [167.13, 204.93, 1.246], [167.62, 203.52, 1.236], [168.21, 202.2, 1.217], [168.9, 200.93, 1.193], [169.74, 199.72, 1.156], [170.83, 198.74, 1.135], [172.12, 197.94, 1.108],
  ], // prettier-ignore
  // before both portals of the Borromaeum (photos A, E and F), thicker ones
  STOUT: Spot[] = [[38.85, 130.24, 0.314], [37.27, 130.63, 0.32], [35.7, 131.02, 0.306], [34.1, 131.42, 0.295], [32.45, 131.83, 0.277], [30.8, 132.24, 0.278], [28, 153.6, 0.474], [28.55, 155.1, 0.515], [28.6, 156.6, 0.547], [28.25, 158.05, 0.571]], // prettier-ignore
  BINS: [Spot, number][] = [[[204.4, 92.6, -0.33], 230], [[226.14, 92.53, -0.189], 200], [[217.32, 84.92, -0.344], 270], [[190.65, 101.34, -0.402], 320], [[45.25, 212.66, 0.869], 0]], // prettier-ignore
  // place, direction it points, number that picks shape and colour
  BIKES: [Spot, number, number][] = [
    [[231.15, 206.3, 0.538], 21, 4], [[233.0, 216.75, 0.844], 200, 11], [[233.75, 219.0, 0.891], 18, 23], [[234.2, 214.0, 0.613], 205, 31], [[235.05, 215.1, 0.64], 24, 2], [[240.55, 237.0, 0.977], 22, 17], [[242.5, 236.35, 0.883], 196, 8],
    [[243.75, 238.6, 0.78], 20, 40], [[224.35, 192.2, 0.522], 24, 13], [[209.6, 156.4, 0.141], 199, 29], [[200.9, 134.6, -0.143], 24, 6], [[195.2, 123.6, -0.313], 30, 37], [[212.2, 127.2, -0.192], 200, 19], [[216.4, 137.5, -0.087], 205, 5],
    [[213.2, 116.4, -0.2], 8, 26], [[213.5, 114.9, -0.193], 12, 9], [[213.1, 113.3, -0.212], 190, 15],
    [[220.35, 180.35, 0.335], 215, 10], [[216.75, 181.75, 0.496], 292, 28], [[216.2, 181.95, 0.523], 110, 3],
    [[178.6, 194.75, 1.074], 111, 33], [[176.7, 195.45, 1.13], 292, 12], [[170.4, 185.3, 1.042], 285, 21], [[172.9, 184.6, 1.014], 104, 7], [[168.2, 185.9, 1.107], 286, 35],
    /* before the hall and the west wing of the government building, photo of 2023 */ [[156.72, 193.25, 1.05], 6, 15], [[157.5, 192.1, 1.109], 12, 44], [[152.3, 194.2, 1.153], 13, 51], [[131.35, 199.35, 1.192], 281, 55], [[129.25, 199.75, 1.204], 284, 71],
  ], // prettier-ignore
  // tables and how many chairs stand round them, read from the aerial picture: the beer garden behind Domplatz 6, the terrace beside the Geisbergweg, the lane to the Lütke Gasse
  ROUND: [Spot, number][] = [[[46.6, 190.5, 1.073], 3], [[45.1, 188.8, 0.999], 2], [[52.1, 189.1, 1.079], 3], [[53.4, 189.05, 1.087], 4], [[55.2, 188.8, 1.097], 3], [[52.6, 187.4, 1.028], 3], [[54.5, 186.9, 1.034], 3], [[56.0, 186.65, 1.009], 3], [[57.8, 186.6, 1.011], 2], [[58.6, 189.2, 1.119], 3], [[60.6, 188.9, 1.108], 3], [[59.4, 187.4, 1.033], 3], [[62.2, 189.85, 1.138], 2], [[62.5, 187.7, 1.078], 3], [[65.6, 189.3, 1.134], 3], [[66.9, 189.25, 1.123], 2], [[68.1, 189.0, 1.109], 3], [[65.9, 187.25, 1.089], 4], [[67.6, 186.9, 1.092], 3], [[60.5, 186.05, 0.956], 3], [[62.1, 185.8, 0.985], 3], [[63.5, 185.6, 0.999], 4], [[65.0, 185.4, 1.009], 3], [[66.6, 185.15, 1.041], 3], [[69.7, 185.9, 1.32], 3], [[71.6, 185.5, 1.365], 3], [[70.2, 184.0, 1.298], 2]], // prettier-ignore
  WOOD: [Spot, number][] = [[[29.55, 30.6, -0.97], 3], [[28.35, 29.8, -0.949], 2], [[29.5, 28.6, -0.931], 2], [[29.35, 25.5, -0.863], 3], [[29.25, 23.1, -0.81], 3], [[29.35, 21.6, -0.769], 2], [[29.1, 19.8, -0.72], 3]], // prettier-ignore
  // before the brick house on the Geisbergweg: pale tables with benches across the pavement (photo of 2016), as many as the aerial picture shows
  BENCHES: Spot[] = [[88.2, 123.9, 0.56], [88.75, 126.5, 0.535], [89.6, 131.2, 0.55], [90.2, 134, 0.59], [90.7, 136.4, 0.61], [91.2, 138.8, 0.658], [91.7, 141.2, 0.723], [92.2, 143.6, 0.799]], // prettier-ignore
  // before the arches of the town hall (photo of April 2026)
  DARK: [Spot, number][] = [[[238.3, 185.9, 0.569], 3], [[237.1, 184, 0.529], 3], [[239.2, 184.3, 0.594], 3], [[238, 182.4, 0.554], 2]],
  // Domplatz 6: middle of the back edge on the wall, width, colour
  SHADES: [Spot, number, string][] = [
    [[51, 205.88, 1.138], 5.25, '#d6c4a2'], [[56.8, 205.03, 1.175], 5.3, '#d6c4a2'], [[62.65, 204.18, 1.204], 5.2, '#d6c4a2'], [[68.4, 203.35, 1.23], 5.1, '#d6c4a2'], [[74.2, 202.51, 1.242], 4.9, '#6f3230'], [[79.95, 201.67, 1.263], 4.9, '#6f3230'],
  ], // prettier-ignore
  SQUARE: [Spot, number, number, string][] = [
    [[59.7, 188.3, 1.081], 4, 8, '#d6d2c6'], [[70.7, 185, 1.341], 4, 8, '#d6d2c6'], [[76.2, 184.5, 1.335], 3.6, 8, '#d6d2c6'],
    // the bakery in the lane Michaelisplatz: two dark squares and a paler strip between them in the aerial picture, their height is a guess
    // Geisbergweg: a pale pair in the aerial picture of 2024, dark ones in the photo of 2016
    [[87.75, 123.95, 0.56], 2.9, 12, '#cfcdc4'], [[88.4, 127, 0.535], 2.9, 12, '#cfcdc4'], [[90.1, 134, 0.59], 2.9, 12, '#3a3d40'], [[91.45, 140, 0.69], 2.9, 12, '#3a3d40'],
    [[193.45, 187.85, 0.722], 2.45, 21.4, '#3a4148'], [[196.7, 186.6, 0.667], 2.45, 21.4, '#3a4148'],
  ] // prettier-ignore

export default landmark({
  title: 'Straßenmöbel rund um Domplatz und Prinzipalmarkt',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Domplatz,_WC-Anlage_--_2020_--_9309.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Domplatz_--_2014_--_0328.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2022_--_0248.jpg',
    'https://commons.wikimedia.org/wiki/File:20230520_xl_1910_Bezirksregierung,_Bibliothek_2.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Stadthausturm_--_2014_--_0269.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_LudgeristrMCD_7196.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Rothenburg_--_2017_--_6860.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_1816.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_-_Prinzipalmarkt.jpg',
    'Geobasis NRW: aerial picture 2024 and terrain (dl-de/zero-2-0)',
  ],
  at: [X, Y],
  z: Z,
  bearing: 180,
  build({ fine }) {
    const out = new Part(),
      put = (p: Part, [x, y, z]: Spot, bearing = 180) => out.put(p, [x - X, y - Y, z], facing(bearing)),
      many = (p: Part, l: Spot[], bearing = 180) => l.forEach(s => put(p, s, bearing)),
      at = ([x, y, z]: Spot, up = 0): V3 => [x - X, y - Y, z + up]
    many(lampTwo(fine), TWO, 219)
    for (const [s, b] of STREET) put(lampTwo(fine), s, b + 90)
    for (const [s, b] of STOPS) put(signPost([{ s: 'stop', z: 2.42 }], 2.66, fine), s, b)
    THREE.forEach((s, i) => put(lampThree(fine), s, 95 + i * 40))
    many(ringPost(fine), RINGS)
    many(slimPost(fine), SLIM)
    many(slimPost(fine, 0.066), STOUT)
    for (const [s, b] of BINS) put(graniteBin(fine), s, b)
    put(litterPress(fine), [155.93, 193.32, 1.054], 8)
    put(lampPair(fine), [210.9, 105.7, -0.345], 262)
    put(
      signPost(
        [
          { s: 'no-entry', z: 2.55 },
          { s: 'plate', z: 2.1 },
        ],
        2.9,
        fine,
      ),
      [210.83, 105.62, -0.348],
      262,
    )
    put(
      signPost(
        [
          { s: 'crossing', z: 3.15 },
          { s: 'one-way', z: 2.5 },
          { s: 'plate', z: 2.02 },
        ],
        3.6,
        fine,
      ),
      [203.7, 92, -0.32],
      262,
    )
    put(
      signPost(
        [
          { s: 'give-way', z: 2.75 },
          { s: 'no-stopping', z: 2.12 },
        ],
        3.1,
        fine,
      ),
      [211.1, 118.7, -0.282],
      200,
    )
    put(signPost([{ s: 'no-entry', z: 2.4 }], 2.75, fine), [224.5, 189.8, 0.467], 160)
    // corner of the Michaelisplatz: closed to vehicles, the post with the brown arrows, no stopping (photo of 2011)
    put(
      signPost(
        [
          { s: 'closed', z: 3 },
          { s: 'board', z: 2.47 },
        ],
        3.3,
        fine,
      ),
      [217.14, 181.23, 0.454],
      112,
    )
    put(
      guidePost(
        [
          [290, 3.27, '#d5d5cf'],
          [290, 3.05, '#6b3423'],
          [23, 2.9, '#6b3423'],
          [113, 2.72, '#6b3423'],
          [290, 2.53, '#6b3423'],
        ],
        fine,
      ),
      [219.85, 180.78, 0.361],
    )
    put(signPost([{ s: 'no-stopping', z: 2.45 }], 2.72, fine), [221.21, 181.45, 0.361], 203)
    for (const s of [
      [234.4, 180.6, 0.424],
      [240, 191.7, 0.59],
    ] as Spot[])
      put(lampOne(fine), s, 203)
    ROUND.forEach(([s, n], i) => put(tableSet('round', n, i, fine), s, 188))
    WOOD.forEach(([s, n], i) => put(tableSet('wood', n, i + 40, fine), s, 260))
    many(benchSet(fine), BENCHES, 192)
    // its two wall lanterns
    for (const [x, y] of [
      [86.62, 129.6],
      [89.4, 142.7],
    ])
      put(lampOf(fine), [x, y, 4.05], 102)
    DARK.forEach(([s, n], i) => put(tableSet('dark', n, i + 80, fine), s, 203 + i * 11))
    put(trough(1, fine), [239.3, 187.6, 0.594], 17)
    for (const s of [
      [40.45, 129.84, 0.291],
      [33.27, 131.62, 0.286],
    ] as Spot[])
      put(yewTub(fine), s, 14)
    if (fine) put(foldedTables(3), [236.3, 185.4, 0.487], 14)
    put(flowerStall(fine), [233.16, 218.78, 0.868], 110)
    // the Domplatz: stones in arcs, the toilets under the square, the shelter of the bus stop
    if (fine) for (const f of FIELDS) stoneArcs(out.m, f, (x, y, z) => [x - X, y - Y, z])
    put(toiletStair('FRAUEN', 5.7, fine), [96.35, 228.28, 1.39], 278.3)
    put(toiletStair('MÄNNER', 5.6, fine), [95.5, 221.3, 1.453], 278.3)
    put(busShelter(13.2, fine), [118.6, 213.1, 1.328], 189.6)
    for (const [s, w, c] of SHADES) put(awning(w, 1.75, 3.4, c, fine), s, 8.3)
    for (const [s, size, b, c] of SQUARE) put(squareParasol(size, c, fine), s, b)
    if (fine) for (const [s, b, n] of BIKES) put(bicycle(n), s, b)

    for (const l of CLOSED)
      for (let i = 0; i + 1 < l.length; i++) {
        const [[a, b], [c, d]] = [l[i], l[i + 1]]
        out.hit.face([at([a, b, -2]), at([c, d, -2]), at([c, d, 7]), at([a, b, 7])], 'plain')
      }
    // Ludgeristraße: a step in the wall of 5 cm let a thin line of sun through between two houses; a strip of the same stone covers it
    out.m.face([at([215.944, 23.66, -0.2]), at([215.93, 23.27, -0.2]), at([215.93, 23.27, 16.5]), at([215.944, 23.66, 16.5])], {
      mat: 'dressed',
      tint: '#bab4a8',
    })

    // the back of the government building's front between its wing and the glazed joint, seen from the yard
    out.m.face([at([176.8, 176.95, 0]), at([182.6, 175.35, 0]), at([182.6, 175.35, 14.95]), at([176.8, 176.95, 14.95])], {
      mat: 'dressed',
      tint: '#cac4bd',
    })

    // the pergola over the bed, a small one south of it, and the glass roof with its white bars
    const g = [111, 158, 0.92][2],
      h = [111, 148, 0.175][2]
    frameRoof(
      out.m,
      out.hit,
      [at([103.7, 165.3, 0.92], 2.9), at([121.45, 160.55, 0.92], 2.9), at([119.3, 152.8, 0.92], 2.9), at([101.85, 157.4, 0.92], 2.9)],
      fine ? 6 : 1,
      0.17,
      '#d5d5cf',
      g,
    )
    frameRoof(
      out.m,
      out.hit,
      [at([111.1, 152.3, 0.175], 2.6), at([113.95, 151.4, 0.175], 2.6), at([112.4, 144.9, 0.175], 2.6), at([109.45, 145.7, 0.175], 2.6)],
      1,
      0.15,
      '#d5d5cf',
      h,
    )
    const L: V3[] = [
        at([118.9, 148.55, -0.015], 2.5),
        at([122.55, 147.75, -0.015], 2.6),
        at([119, 132.5, -0.015], 2.6),
        at([116.55, 133.45, -0.015], 2.5),
      ],
      f = [119, 140, -0.015][2],
      lin = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
    out.clear.face([L[0], L[3], L[2], L[1]], 'plain')
    out.clear.face([L[0], L[1], L[2], L[3]], 'plain')
    const N = fine ? 17 : 4
    for (let i = 0; i <= N; i++) {
      const a = lin(L[0], L[3], i / N),
        b = lin(L[1], L[2], i / N),
        w = Math.atan2(b[1] - a[1], b[0] - a[0])
      box(
        out.m,
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] - 0.02],
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        0.06,
        0.1,
        w,
        { mat: 'paint', tint: '#cfd1cd' },
        true,
      )
      if (i % 4 === 0 || i === N)
        for (const p of [a, b]) box(out.m, [p[0], p[1], f], 0.07, 0.07, p[2] - f, w, { mat: 'paint', tint: '#b9bcb8' })
    }

    // glass roof over the bicycles in the Ludgeristraße; its height is a guess, no photo shows it
    const c: V3[] = [
        at([215.6, 79.9, -0.275], 2.62),
        at([219.2, 79.7, -0.275], 2.75),
        at([218.9, 68.3, -0.275], 2.75),
        at([215.4, 68.5, -0.275], 2.62),
      ],
      e = [217, 74, -0.275][2]
    out.clear.face([c[0], c[3], c[2], c[1]], 'plain')
    out.clear.face([c[0], c[1], c[2], c[3]], 'plain')
    const M = fine ? 8 : 2
    for (let i = 0; i <= M; i++) {
      const a = lin(c[0], c[3], i / M),
        b = lin(c[1], c[2], i / M),
        w = Math.atan2(b[1] - a[1], b[0] - a[0])
      box(
        out.m,
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] - 0.03],
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        0.07,
        0.12,
        w,
        { mat: 'metal', tint: '#8f9694' },
        true,
      )
      if (i % 2 === 0)
        for (const p of [a, b]) {
          box(out.m, [p[0], p[1], e], 0.08, 0.08, p[2] - e, w, { mat: 'metal', tint: '#7d8482' })
          box(out.hit, [p[0], p[1], e], 0.1, 0.1, p[2] - e, w, 'plain')
        }
    }
    for (const [a, b] of [
      [c[0], c[3]],
      [c[1], c[2]],
    ])
      box(
        out.m,
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] + 0.02],
        0.09,
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        0.13,
        0.02,
        { mat: 'metal', tint: '#8f9694' },
        true,
      )
    return out
  },
})
