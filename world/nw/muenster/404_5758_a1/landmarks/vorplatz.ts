// The forecourt of the maths complex and the kerb of Einsteinstraße: concrete walls, planters and blocks from the seventies, benches of wood on dark
// cubes, two table tennis tables, a blackboard under the open sky, three flagpoles, the signs of the university, tall street lamps, thin steel posts.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, facing, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import { far, railing } from './bauteile.ts'
import { groundAt } from './boden.ts'
import { kerbs } from './bordstein.ts'
import { afar } from './ferne.ts'
import { beamBench, bench, board, column, edge, mesh, plate as namePlate, shared, stele, table } from './moebel.ts'
import { yards } from './hof.ts'
import { seams } from './naht.ts'
import { DISK, GRATES, HATCHES, HOLES, NARROW, PALE, PLATES } from './deckel.ts'
import { corner as paved } from './ecke.ts'
import { slabs } from './platten.ts'
import { boxes, directions, hydrant, lantern, names, overBlue, stop as stopSign } from './schilder.ts'
import { bush, chestnut, climber, hay, hedgerow, ivy, meadow, weeds } from './wiese.ts'

const DAMP = '#39362e'
const O: V2 = [50, 150],
  Z = 62,
  /** A point of the block on the ground, or `up` metres above it. */
  on = (x: number, y: number, up = 0): V3 => [x - O[0], y - O[1], groundAt(x, y) - Z + up],
  // fifty years out in the rain: hardly lighter than the street, measured in the pictures of April and February
  RAW: Paint = { mat: 'concrete', tint: '#4c4941' },
  /** What lies open to the sky, tops of walls and treads: nearly twice as light as the sides, paler than the paving (orthophoto). A
   *  fine grain like that of asphalt: the kit's concrete has the holes and lines of a mould, which nothing that lies flat shows. */ DRY: Paint =
    {
      mat: 'asphalt',
      tint: '#5c5b54',
    },
  /** The top of the low walls that stand in the wet. */ MOSS: Paint = { mat: 'asphalt', tint: '#4b493f' },
  /** Low walls that have stood in the wet for fifty years: a tenth as bright as the tower in the photo of April 2025. */ CAST: Paint = {
    mat: 'concrete',
    tint: '#39362e',
  },
  /** The same where water runs down the face: the low walls. */ WET: Paint = { mat: 'concrete', tint: '#2d2b25' },
  WOOD: Paint = { mat: 'wood', tint: '#8d6848' },
  CUBE: Paint = { mat: 'paint', tint: '#2b3135' },
  NIGHT: Paint = { mat: 'paint', tint: '#1f272c' },
  GALV: Paint = { mat: 'metal', tint: '#7e8486' },
  /** Galvanised steel after decades outside: a third as bright as the concrete of the tower, in April as in February. */ ZINC: Paint = {
    mat: 'paint',
    tint: '#505355',
  },
  MAST: Paint = { mat: 'paint', tint: '#55544f' },
  /** Thin posts whose zinc has gone dull and beige: nearly as bright as the paving round them (photo of April 2025). */ POST: Paint = {
    mat: 'paint',
    tint: '#71716b',
  },
  WHITE: Paint = { mat: 'paint', tint: '#dfe1df' },
  RED: Paint = { mat: 'paint', tint: '#5a141a' },
  BLUE: Paint = { mat: 'paint', tint: '#17396e' },
  YELLOW: Paint = { mat: 'paint', tint: '#a87a14' },
  SOIL: Paint = { mat: 'soil', tint: '#454029' },
  LEAF: Paint = { mat: 'foliage', tint: '#3b4b22' }
/** Where ivy covers the ground: between cycle path and footpath, and south of the footpath at the edge of the wood. */
const IVY: V2[][] = [
  [[197.9, 169.3], [201.6, 171.1], [211.5, 176.1], [221.6, 181.6], [231.6, 187.1], [241.7, 192.7], [249.2, 197]],
  [[191.9, 160.9], [201.2, 164.9], [211.1, 169.9], [221.1, 175.4], [231.2, 180.9], [241.2, 186.7], [249.2, 191.1]],
] // prettier-ignore
/** Middle line of the wall that carries the plate of the CIT. */
const WALL: [V2, V2] = [[75.69, 141.97], [78.11, 142.71]] // prettier-ignore
const angle = (a: V2, b: V2) => Math.atan2(b[1] - a[1], b[0] - a[0])

/** A box whose top has a tone of its own. */
function slabbed(m: Mesh, [x, y, z]: V3, w: number, d: number, h: number, turn: number, side: Paint, top: Paint) {
  const [c, s] = [Math.cos(turn) / 2, Math.sin(turn) / 2]
  const ring = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]): V2 => [x + u * c - v * s, y + u * s + v * c]) // prettier-ignore
  prism(m, ring, z, z + h, side, top)
}
/** A wall of shuttered concrete with a level top, cast in pieces of about two and a half metres. Their joints are dark strips a hair before the faces: a real
 *  slit lets the sun through. */
function wall(out: Part, a: V2, b: V2, thick: number, h: number, fine: boolean, p: Paint = RAW) {
  const L = far(a, b),
    n = fine ? Math.max(1, Math.round(L / 2.5)) : 1,
    turn = angle(a, b),
    top = Math.max(groundAt(...a), groundAt(...b)) + h - Z,
    q = (t: number): V2 => [a[0] + (b[0] - a[0]) * t - O[0], a[1] + (b[1] - a[1]) * t - O[1]]
  const [x, y] = q(0.5),
    GAP: Paint = { mat: 'concrete', tint: '#34332f' }
  slabbed(out.m, [x, y, top - h - 0.5], L, thick, h + 0.5, turn, p, p === RAW ? DRY : MOSS)
  for (let i = 1; i < n; i++) box(out.m, [...q(i / n), top - h - 0.5], 0.013, thick + 0.012, h + 0.506, turn, GAP)
  // a core that nobody sees: the shadow of a wall begins a hand behind its far side and would leave a bright line at the foot
  if (fine && thick > 0.28) box(out.m, [x, y, top - h - 0.5], L - 0.26, thick - 0.26, h + 0.4, turn, GAP)
  box(out.hit, [x, y, top - h - 0.5], L, thick, h + 0.5, turn)
  // on a kerb as narrow as a hand no foot comes down between them
  if (h >= 0.25 && h < 0.8 && thick > 0.25) edge(out, x, y, top, L, thick, turn, h)
}
/** Front line of the wall with the old plate and of the row of blocks beside the footpath, read off five street pictures of February 2026. */
const FRONT: V2[] = [[47, 133.98], [49.2, 134.53], [54, 135.65], [58.4, 136.7], [62, 137.65], [64, 138.3]] // prettier-ignore
/** The row itself: long pieces with ribs to the back, and between them narrow blocks set across, a gap full of leaves after each. Metres from the corner of the wall, length along the path, height. */
const ROW: readonly (readonly [s: number, long: number, h: number])[] = [[3.75, 2, 0.33], [6.08, 0.2, 0.36], [6.66, 0.2, 0.38], [7.22, 0.2, 0.36], [7.76, 0.2, 0.38], [8.26, 1.5, 0.39], [10.04, 0.21, 0.41], [10.52, 0.21, 0.42], [11.05, 0.2, 0.4], [11.58, 0.2, 0.41], [12.12, 1.9, 0.4], [14.36, 0.2, 0.4], [14.86, 0.2, 0.38], [15.36, 0.2, 0.4], [15.84, 1.7, 0.4]] // prettier-ignore
/** The place `s` metres along that line and `d` behind it, and which way it runs there. */
function beside(s: number, d = 0): [x: number, y: number, turn: number] {
  let i = 0
  for (; i + 2 < FRONT.length && s > far(FRONT[i], FRONT[i + 1]); i++) s -= far(FRONT[i], FRONT[i + 1])
  const [a, b] = [FRONT[i], FRONT[i + 1]],
    [c, k] = [Math.cos(angle(a, b)), Math.sin(angle(a, b))]
  return [a[0] + c * s - k * d, a[1] + k * s + c * d, angle(a, b)]
}
/** Pavements lie this much over the ground of the survey. */
const UP = 0.06
function row(out: Part, fine: boolean) {
  const r = random('row'),
    piece = (s: number, d: number, long: number, deep: number, h: number, p: Paint) => {
      const [x, y, turn] = beside(s + long / 2, d + deep / 2)
      box(out.m, on(x, y, -0.3), long, deep, h + 0.3 + UP, turn, p)
    },
    // moss on top, thicker where the hedge drips on it
    moss = (s: number, d: number, long: number, deep: number, h: number) => {
      const [x, y, turn] = beside(s + long / 2, d + deep / 2)
      box(out.m, on(x, y, h - 0.02 + UP), long * r.range(0.75, 0.97), deep * r.range(0.65, 0.95), 0.03, turn, { mat: 'soil', tint: '#454a2a', k: r.range(0.8, 1.15) }) // prettier-ignore
    },
    stone = (): Paint => ({ mat: 'concrete', tint: DAMP, k: r.range(0.8, 1.2) }),
    solid = (s: number, d: number, long: number, deep: number, h: number) => {
      const [x, y, turn] = beside(s + long / 2, d + deep / 2)
      box(out.hit, on(x, y, -0.3), long, deep, h + 0.3 + UP, turn)
      if (h < 0.8) edge(out, ...on(x, y, h + UP), long, deep, turn, h)
    }
  // the wall: algae on the lower half, black above it where the rain runs down
  piece(-0.004, -0.004, 2.158, 0.568, 0.47, { mat: 'concrete', tint: '#4b4a2b' })
  piece(0, 0, 2.15, 0.56, 1.03, { mat: 'concrete', tint: '#2f2c25' })
  solid(0, 0, 2.15, 0.56, 1.03)
  piece(2.17, 0.25, 1.46, 0.4, 0.57, stone())
  solid(2.17, 0.25, 1.46, 0.4, 0.57)
  if (fine) moss(2.17, 0.25, 1.46, 0.4, 0.57)
  for (const [s, long, h] of ROW) {
    const p = stone()
    if (long < 0.5) {
      piece(s, r.range(-0.02, 0.03), long, 0.46, h, p)
      if (fine && r.chance(0.8)) moss(s, 0.1, long, 0.34, h)
      continue
    }
    piece(s, 0, long, 0.18, h, p)
    if (fine) {
      for (const k of [0.3, 0.66]) piece(s + long * k, 0.16, 0.2, 0.32, h - 0.03, p)
      piece(s + long - 0.2, 0.16, 0.2, 0.34, h, p)
      moss(s, 0, long, 0.18, h)
      moss(s + long - 0.2, 0.16, 0.2, 0.34, h)
    }
  }
  // for feet and wheels the row is one piece: nobody fits into its gaps
  for (let i = 0; i < 6; i++) solid(3.75 + i * 2.3, 0, 2.3, 0.48, 0.38)
}
/** A box of concrete full of earth, w by d, with something green that has not been cut lately. */
function planter(out: Part, x: number, y: number, w: number, d: number, h: number, green: number, fine: boolean, p: Paint = RAW) {
  const q = on(x, y),
    t = 0.12,
    [X, Y] = [w / 2, d / 2],
    m = out.m
  if (fine) {
    const at = (u: number, v: number, a: number, b: number) => box(m, [q[0] + u, q[1] + v, q[2] - 0.3], a, b, h + 0.3, 0, p)
    at(0, -Y + t / 2, w, t)
    at(0, Y - t / 2, w, t)
    at(-X + t / 2, 0, t, d - 2 * t)
    at(X - t / 2, 0, t, d - 2 * t)
    box(m, [q[0], q[1], q[2]], w - 2 * t, d - 2 * t, h - 0.06, 0, SOIL)
    if (green > 0) {
      const ring = (k: number): V2[] => {
        const [a, b] = [(X - t) * k, (Y - t) * k]
        return [
          [q[0] - a, q[1] - b],
          [q[0] + a, q[1] - b],
          [q[0] + a, q[1] + b],
          [q[0] - a, q[1] + b],
        ]
      }
      prism(m, ring(0.98), q[2] + h - 0.08, q[2] + h + green * 0.6, LEAF)
      prism(m, ring(0.78), q[2] + h + green * 0.6, q[2] + h + green, LEAF)
    }
  } else box(m, [q[0], q[1], q[2] - 0.3], w, d, h + 0.3 + green * 0.7, 0, p)
  box(out.hit, [q[0], q[1], q[2] - 0.3], w, d, h + 0.3)
  if (h > 0.3 && h < 0.8) edge(out, q[0], q[1], q[2] + h, w, d, 0, h)
}

/** Round sign on its own pole or on another's: a disc that faces south, `r` its radius, with a rim. */
function disc(m: Part['m'], z: number, r: number, face: Paint, rim: Paint) {
  const ring = (R: number, y: number) =>
    Array.from({ length: 28 }, (_, i): V3 => [Math.cos((i / 28) * 6.2832) * R, y, z + Math.sin((i / 28) * 6.2832) * R])
  m.face(ring(r, -0.05), rim)
  m.face([...ring(r, -0.044)].reverse(), GALV)
  m.face(ring(r * 0.87, -0.054), face)
}
/** Strokes on such a disc, from u0, v0 to u1, v1 around its middle. */
function stroke(m: Part['m'], z: number, a: V2, b: V2, w: number, p: Paint, d = 0.058) {
  const l = far(a, b),
    n: V2 = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5]
  m.face(
    [
      [a[0] - n[0], -d, z + a[1] - n[1]],
      [b[0] - n[0], -d, z + b[1] - n[1]],
      [b[0] + n[0], -d, z + b[1] + n[1]],
      [a[0] + n[0], -d, z + a[1] + n[1]],
    ],
    p,
  )
}

/** What is pasted on the column: nobody's advertisement, only the colours one sees from across the street. */
const POSTERS: [number, number, number, number, string][][] = [
  [[0, 1, 0, 1, '#b7ac8a'], [0.05, 0.3, 0.08, 0.92, '#7c4a40'], [0.34, 0.86, 0.18, 0.82, '#cdbf98'], [0.42, 0.74, 0.34, 0.7, '#8d5a3f'], [0.9, 0.95, 0.08, 0.6, '#4b3a33']], // prettier-ignore
  [[0, 1, 0, 1, '#8fb0b4'], [0, 0.3, 0, 1, '#5b93b0'], [0.05, 0.22, 0.5, 0.86, '#a9c9cf'], [0.32, 0.72, 0, 0.42, '#6f7fa0'], [0.34, 0.7, 0.24, 0.56, '#c58f80'], [0.33, 0.68, 0.6, 0.94, '#b9776f'], [0.29, 0.33, 0.12, 1, '#c96a8f'], [0.72, 0.95, 0, 1, '#c3c06d'], [0.76, 0.86, 0.1, 0.5, '#dcd9a6']], // prettier-ignore
  [[0, 1, 0, 1, '#c9cabf'], [0.08, 0.5, 0.1, 0.9, '#54705f'], [0.16, 0.4, 0.3, 0.7, '#7f9a72'], [0.58, 0.64, 0.1, 0.9, '#3d4a45'], [0.68, 0.71, 0.1, 0.66, '#3d4a45'], [0.8, 0.93, 0.1, 0.44, '#a5603f']], // prettier-ignore
]

export default landmark({
  title: 'Forecourt of the maths complex, and the kerb of Einsteinstraße',
  at: [O[0], O[1]],
  bearing: 180,
  z: Z,
  sources: [
    'Geobasis NRW, digital orthophoto and height models: where everything stands, heights of walls and hedges',
    'https://commons.wikimedia.org/wiki/File:Hauptgeb%C3%A4ude_des_Fachbereichs_f%C3%BCr_Mathematik_und_Informatik_der_Universit%C3%A4t_M%C3%BCnster.jpg (DerStruffel, CC BY 4.0, 15 April 2025): signs, lamp, posts, benches, tables, blackboard, measured in the solved picture',
    'Mapillary, one drive by "Morina", 10 February 2026, CC BY-SA 4.0 (1211121374460209 and, along the northern footpath from east to west, 1583334042932633, 677624008706472, 2676746556034345, 1769027084054462, 1416334403564803, 872413102284497, 924408003574007, 817910267976886, 2154731748664516, 1603410914136177, 2317463595431843, 678321928637337, 1518945835873172): blocks, hedge, posts, plates, direction boards, signs, lids, paving',
    'OpenStreetMap: benches, table tennis, bicycle stands',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m

    // ---- walls round the sunken terrace, planters, blocks along the lawn and round the bed under the hornbeams
    m.wear = 1.3
    wall(out, [35.85, 148], [35.85, 155.5], 0.36, 1.45, fine)
    wall(out, [38.2, 142], [38.2, 149.3], 0.36, 0.85, fine)
    wall(out, [41.6, 151.6], [41.6, 159.8], 0.36, 1.5, fine)
    wall(out, [43.3, 150.3], [50.1, 144.3], 0.42, 0.05, fine)
    planter(out, 37, 148.75, 1.6, 1.6, 1.5, 0.15, fine)
    planter(out, 39.55, 145.9, 1.65, 1.5, 0.42, 0.12, fine)
    planter(out, 39.65, 143.5, 1.65, 1.35, 0.42, 0.1, fine)
    planter(out, 43.85, 146.4, 1.7, 1.6, 0.78, 0.14, fine)
    planter(out, 44.75, 144, 1.7, 1.6, 0.24, 0, fine, CAST)
    planter(out, 45.6, 139.6, 2.4, 2.2, 0.98, 0.34, fine)
    row(out, fine)
    if (!fine)
      for (const [s, h] of [[1.6, 1.22], [4.8, 1.36], [8, 1.38], [10.1, 1.15]]) {
        const [x, y, turn] = beside(s, 1.55)
        box(out.m, on(x, y, -0.1), s > 10 ? 1.6 : 3.3, s > 10 ? 1.6 : 2.1, h + 0.1, turn, { mat: 'foliage', tint: '#3a4b2c' })
      } // prettier-ignore
    // the concrete edge at the foot of the hedge with the pale leaves
    wall(out, [43.62, 150.4], [43.62, 153.05], 0.18, 0.3, fine)
    // the block for sitting, the wall with the plate, the low wall that runs north from its end: three sight lines meet on each corner
    wall(out, [74.3, 141.55], [75.72, 141.98], 0.42, 0.44, fine, WET)
    wall(out, WALL[0], WALL[1], 0.36, 1, fine, CAST)
    wall(out, [78.14, 142.95], [78.22, 149.55], 0.3, 0.3, fine, WET)
    // black where the rain runs over its edge and down in places, nearly twice as light below, with spots of lichen (April photo)
    if (fine) {
      const top = Math.max(groundAt(78.14, 142.95), groundAt(78.22, 149.55)) + 0.3 - Z,
        s = random('runs'),
        face = (y: number, up: number, d: number): V3 => [78.29 + (y - 142.95) * 0.0121 + d - O[0], y - O[1], top + up],
        COLS = 110,
        /** How far down the black of each upright strip reaches, as a share of the face: hand-wide runs, some of them to the ground. */
        wide = Array.from({ length: 24 }, (_, i): [number, number, number] => [143.05 + i * 0.274 + s.range(-0.1, 0.1), s.chance(0.35) ? s.range(0.75, 1.15) : s.range(0.35, 0.65), s.range(0.05, 0.14)]), // prettier-ignore
        deep = Array.from({ length: COLS + 1 }, (_, i) => Math.max(0.3 + s.range(-0.05, 0.05), ...wide.map(([y, d, w]) => d * Math.exp(-(((142.97 + (i * 6.56) / COLS - y) / w) ** 4))))), // prettier-ignore
        mix = (k: number) => '#' + [0, 1, 2].map(c => Math.round([0x4a, 0x47, 0x3d][c] + ([0x1f, 0x1e, 0x1a][c] - [0x4a, 0x47, 0x3d][c]) * Math.min(1, Math.max(0, k))).toString(16).padStart(2, '0')).join(''), // prettier-ignore
        ROWS = [0, 0.03, 0.09, 0.15, 0.21, 0.27, 0.5]
      const first = m.verts
      for (let i = 0; i <= COLS; i++)
        for (const [j, d] of ROWS.entries()) {
          const p = face(142.97 + (i * 6.56) / COLS, -d, 0.004)
          m.paint({ mat: 'concrete', tint: mix(0.5 + (deep[i] * 0.3 - d) / 0.1 + s.range(-0.12, 0.12)) })
          m.vert(p[0], p[1], p[2], 1, 0, 0, p[1], p[2], j ? 1 : 0.85)
        }
      for (let i = 0; i < COLS; i++)
        for (let j = 0; j + 1 < ROWS.length; j++) {
          const a = first + i * ROWS.length + j,
            b = a + ROWS.length
          m.tri(a, a + 1, b + 1)
          m.tri(a, b + 1, b)
        }
      for (let i = 0; i < 26; i++) {
        const [y, up, w] = [s.range(143, 149.5), -s.range(0.03, 0.27), s.range(0.004, 0.011)]
        m.face(
          [0, 1, 2, 3, 4].map(k => face(y + Math.cos(k * 1.257) * w, up + Math.sin(k * 1.257) * w, 0.009)),
          { mat: 'paint', tint: '#77756b' },
        )
      }
    }
    // this one is built from hollow blocks half a metre long: from above a row of eleven dark squares of earth
    if (fine)
      for (let i = 0; i < 11; i++) box(m, on(78.15 + i * 0.006, 144.33 + i * 0.507, Math.max(groundAt(78.14, 142.95), groundAt(78.22, 149.55)) - groundAt(78.15 + i * 0.006, 144.33 + i * 0.507) + 0.28), 0.2, 0.3, 0.026, 0, { mat: 'soil', tint: '#1f1d15' }) // prettier-ignore
    // a block of concrete by the wall of the lower yard
    box(out.m, on(40.22, 156.05, -0.3), 0.5, 1.36, 0.92, 0, RAW)
    box(out.hit, on(40.22, 156.05, -0.3), 0.5, 1.36, 0.92)
    edge(out, ...on(40.22, 156.05, 0.62), 0.5, 1.36, 0, 0.62)

    // two steps down from the terrace, four at the house of seminar rooms with a rail beside them, and its raised bed
    const flight = (x0: number, x1: number, ys: readonly number[], zs: readonly number[]) => {
      for (let i = 0; i < zs.length; i++) {
        const [at, w, d]: [V3, number, number] = [
          [(x0 + x1) / 2 - O[0], (ys[i] + ys[i + 1]) / 2 - O[1], zs[i] - 0.5 - Z],
          x1 - x0,
          ys[i + 1] - ys[i],
        ]
        slabbed(m, at, w, d, 0.5, 0, RAW, DRY)
        // three blocks to a tread
        if (fine)
          for (const k of [-1, 1])
            box(m, [at[0] + (k * w) / 6, at[1], at[2]], 0.009, d + 0.004, 0.504, 0, { mat: 'concrete', tint: '#2b2a26' })
        box(out.hit, at, w, d, 0.5)
      }
    }
    // the height model knows no steps, only a slope: every tread lies just over the highest ground it covers, or the paving would come through it
    flight(36.05, 39.7, [152.3, 153.1, 153.95], [62.53, 62.425])
    flight(27.05, 30.75, [197.3, 198.2, 199.1, 199.95, 200.75], [62.385, 62.34, 62.28, 62.22])
    for (const [a, b] of [[[21.95, 195.9], [21.95, 200.6]], [[21.95, 200.6], [26.95, 200.6]], [[26.95, 200.6], [26.95, 195.9]]] as [V2, V2][]) wall(out, a, b, 0.2, 0.18, fine) // prettier-ignore
    railing(
      m,
      [
        [30.95 - O[0], 198 - O[1], 62.3 - Z],
        [30.95 - O[0], 201.2 - O[1], 62.02 - Z],
        [30.95 - O[0], 215.4 - O[1], 61.86 - Z],
      ],
      0.95,
      1,
      GALV,
      fine,
      1.6,
    )
    box(out.hit, [30.95 - O[0], 206.7 - O[1], 61.7 - Z], 0.1, 17.4, 1.3)

    // ---- flagpoles and street lamps carry far
    const pole = new Part()
    lathe(
      pole.m,
      [0, 0, -0.2],
      [
        [0.078, 0],
        [0.078, 0.3],
        [0.072, 0.32],
        [0.068, 4.13],
        [0.056, 4.17],
        [0.034, 10.55],
        [0.05, 10.57],
        [0.05, 10.62],
        [0, 10.66],
      ],
      fine ? 10 : 4,
      MAST,
    )
    box(pole.hit, [0, 0, 0], 0.18, 0.18, 2.5)
    for (const [x, y] of [[68.4, 154.93], [68.33, 149.5], [68.34, 144.9]]) out.put(pole, on(x, y)) // prettier-ignore

    const lamp = new Part()
    lathe(
      lamp.m,
      [0, 0, -0.2],
      [
        [0.09, 0],
        [0.09, 1.7],
        [0.075, 1.75],
        [0.045, 10.1],
      ],
      fine ? 10 : 4,
      ZINC,
    )
    // the flat head: a tray that leans over the carriageway, light side down
    box(lamp.m, [0, -0.28, 9.86], 0.2, 0.76, 0.07, 0, CUBE, true)
    if (fine) {
      box(lamp.m, [0, -0.38, 9.93], 0.12, 0.46, 0.035, 0, CUBE)
      box(lamp.m, [0, -0.36, 9.845], 0.14, 0.46, 0.015, 0, { mat: 'paint', tint: '#cfd3d2' }, true)
    }
    box(lamp.hit, [0, 0, 0], 0.4, 0.4, 3)
    for (const [x, y, b] of [
      [5.05, 120.5, 164],
      [36.05, 127.35, 162],
      [79.27, 140.66, 160],
      [132.7, 159.2, 157],
      [186, 182.4, 153],
      [229, 206.6, 153],
    ])
      out.put(lamp, on(x, y), facing(b))

    // the smaller lamps of the footpath in the south
    const small = lantern(fine, true)
    for (const [x, y] of [[114.4, 133.45], [165.1, 151.8], [212.4, 176.4]]) out.put(small, on(x, y)) // prettier-ignore

    // bus stop Försterstraße: a shelter of brown steel and glass under a pale roof
    const stop = new Part(),
      s = stop.m,
      BROWN: Paint = { mat: 'paint', tint: '#40342d' },
      [SW, SD] = [2.1, 0.92]
    for (const x of fine ? [-SW + 0.05, -0.72, 0.72, SW - 0.05] : [-SW + 0.05, SW - 0.05])
      for (const y of [-SD + 0.08, SD - 0.05]) if (y > 0 || Math.abs(x) > 1) box(s, [x, y, -0.2], 0.06, 0.06, 2.5, 0, BROWN)
    box(s, [0, 0, 2.3], 2 * SW + 0.24, 2 * SD + 0.3, 0.17, 0, { mat: 'paint', tint: '#b9b8b0' }, true)
    if (fine) {
      box(s, [0, 0, 2.24], 2 * SW - 0.06, 2 * SD - 0.1, 0.06, 0, BROWN, true)
      for (const z of [0.12, 1.02, 2.1]) {
        box(s, [0, SD - 0.05, z], 2 * SW - 0.1, 0.035, 0.045, 0, BROWN, true)
        for (const x of [-SW + 0.05, SW - 0.05]) box(s, [x, 0.02, z], 0.035, 2 * SD - 0.14, 0.045, 0, BROWN, true)
      }
      const glass = (a: V3, b: V3) => {
        const q: V3[] = [[a[0], a[1], 0.17], [b[0], b[1], 0.17], [b[0], b[1], 2.1], [a[0], a[1], 2.1]] // prettier-ignore
        stop.clear.face(q, 'plain') // seen from both sides anyway; a second one would make the pane milky
      }
      glass([-SW + 0.05, SD - 0.05, 0], [SW - 0.05, SD - 0.05, 0])
      for (const x of [-SW + 0.05, SW - 0.05]) glass([x, -SD + 0.08, 0], [x, SD - 0.05, 0])
      for (const y of [0.42, 0.56, 0.7]) box(s, [-0.35, y, 0.44], 2.4, 0.11, 0.035, 0, WOOD, true)
      for (const x of [-1.35, -0.35, 0.65]) box(s, [x, 0.56, -0.1], 0.05, 0.3, 0.54, 0, BROWN)
      stop.signs.push({
        text: 'Försterstr.',
        at: [-0.9, -SD - 0.16, 2.385],
        bearing: 180,
        w: 0.95,
        h: 0.13,
        kind: 'letters',
        fg: '#33302c',
      })
    }
    box(stop.hit, [0, SD - 0.05, 0], 2 * SW, 0.08, 2.4)
    box(stop.hit, [-0.35, 0.58, 0], 2.4, 0.42, 0.48)
    for (const x of [-SW + 0.05, SW - 0.05]) box(stop.hit, [x, 0, 0], 0.08, 2 * SD, 2.4)
    out.put(stop, on(238, 207.35), Math.atan2(1.9, 3.9))
    if (!fine) {
      // from afar the hut behind the tall block is a plain box// from afar the container and the hut behind the tall block are plain boxes, and the column for posters a grey one
      box(m, on(129.9, 122.7, 0.02), 2.44, 5.95, 2.59, 0.06, { mat: 'metal', tint: '#978d76' })
      box(m, on(149.25, 127.2, -0.02), 2.9, 8.2, 2.4, 0.08, { mat: 'wood', tint: '#584a3c' })
      box(m, on(149.25, 127.2, 2.38), 3.26, 8.5, 0.28, 0.08, { mat: 'metal', tint: '#a59b82' })
      box(m, on(193.35, 167.8), 1.12, 1.12, 3.8, 0.4, { mat: 'paint', tint: '#a8a6a3' })
      return afar(out)
    }

    // its sign: a green H on yellow, the timetable beside it
    const h = new Part()
    tube(h.m, [[0, 0, -0.2], [0, 0, 3.8]], 0.045, 8, CUBE, true) // prettier-ignore
    for (const k of [1, -1]) {
      const y = k * -0.03,
        ring = (R: number, d: number, p: Paint) =>
          h.m.face(
            Array.from({ length: 24 }, (_, i): V3 => [
              0.33 + Math.cos((k * i * 6.2832) / 24) * R,
              y - k * d,
              3.46 + Math.sin((k * i * 6.2832) / 24) * R,
            ]),
            p,
          ),
        bar = (x0: number, z0: number, x1: number, z1: number, d: number, p: Paint) =>
          h.m.face(
            (k > 0 ? [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] : [[x1, z0], [x0, z0], [x0, z1], [x1, z1]]).map(([x, z]): V3 => [x, y - k * d, z]), // prettier-ignore
            p,
          )
      bar(0.06, 3.01, 0.61, 3.77, 0, WHITE)
      bar(-0.61, 3.01, -0.06, 3.77, 0, { mat: 'paint', tint: '#cfd3d4' })
      bar(0.06, 3.09, 0.61, 3.18, 0.006, RED)
      for (let i = 0; i < 6; i++) bar(-0.58, 3.12 + i * 0.1, -0.09, 3.128 + i * 0.1, 0.006, { mat: 'paint', tint: '#5d6468' })
      const GREEN: Paint = { mat: 'paint', tint: '#1f7a43' }
      ring(0.235, 0.006, GREEN)
      ring(0.185, 0.01, YELLOW)
      bar(0.235, 3.35, 0.285, 3.57, 0.014, GREEN)
      bar(0.375, 3.35, 0.425, 3.57, 0.014, GREEN)
      bar(0.285, 3.435, 0.375, 3.485, 0.014, GREEN)
    }
    box(h.hit, [0, 0, 0], 0.12, 0.12, 2.6)
    out.put(h, on(234.8, 204.7), facing(240))

    // ---- signs of the traffic
    const plate = new Part()
    tube(plate.m, [[0, 0, -0.2], [0, 0, 2.8]], 0.03, 8, GALV, true) // prettier-ignore
    shared(plate.m, 2.53, 0.3)
    box(plate.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(plate, on(26.8, 128.8), facing(72))
    const high = new Part()
    shared(high.m, 2.49, 0.3)
    out.put(high, on(79.37, 140.7), facing(76))
    const short = new Part()
    tube(short.m, [[0, 0, -0.2], [0, 0, 2.72]], 0.03, 8, GALV, true) // prettier-ignore
    disc(short.m, 2.48, 0.21, BLUE, RED)
    stroke(short.m, 2.48, [-0.13, -0.13], [0.13, 0.13], 0.045, RED)
    stroke(short.m, 2.48, [-0.13, 0.13], [0.13, -0.13], 0.045, RED, 0.06)
    box(short.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(short, on(171.2, 159.45), facing(246))
    out.put(short, on(235.6, 190.2), facing(242))
    const halt = new Part()
    tube(halt.m, [[0, 0, -0.2], [0, 0, 3.52]], 0.03, 8, GALV, true) // prettier-ignore
    disc(halt.m, 3.28, 0.21, BLUE, RED)
    stroke(halt.m, 3.28, [-0.13, -0.13], [0.13, 0.13], 0.045, RED)
    stroke(halt.m, 3.28, [-0.13, 0.13], [0.13, -0.13], 0.045, RED, 0.06)
    stroke(halt.m, 3.28, [-0.07, -0.115], [0.05, -0.115], 0.022, WHITE, 0.062)
    for (const s of [1, -1]) stroke(halt.m, 3.28, [0.02, -0.115 + s * 0.035], [0.065, -0.115], 0.018, WHITE, 0.062)
    box(halt.m, [0, -0.045, 2.81], 0.42, 0.012, 0.23, 0, WHITE, true)
    for (const [a, b] of [[[-0.18, 0], [0.02, 0]], [[0.02, 0], [0.02, 0.03]], [[0.02, 0.03], [0.18, 0.03]]] as [V2, V2][]) stroke(halt.m, 2.86, a, b, 0.012, NIGHT) // prettier-ignore
    stroke(halt.m, 2.93, [-0.02, 0], [0.13, 0], 0.045, NIGHT)
    stroke(halt.m, 2.965, [0.01, 0], [0.09, 0], 0.03, NIGHT)
    box(halt.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(halt, on(70.44, 138.0), facing(118))
    // in the bed before the lecture halls the plate for a hydrant and a post with two boxes
    out.put(hydrant(), on(23.77, 133.8), facing(112))
    out.put(boxes(), on(20.77, 134.38), facing(188))
    // the mouth of Hittorfstraße: STOP with the names of both streets on top, behind the lime a larger blue disc for those who come from the west
    const plates: V2 = [87.1, 124.2]
    out.put(stopSign(), on(...plates), facing(195))
    out.put(names([['Einsteinstraße', 74, 3.1, 0.035, 0.6], ['Hittorfstraße', 171, 2.87, 0.035, 0.6]]), on(...plates)) // prettier-ignore
    overBlue(out, (x, y) => [x - O[0], y - O[1]], Z, 'north')
    seams(out, O, Z)
    kerbs(out, O, Z)
    paved(m, (x, y, z) => [x - O[0], y - O[1], z - Z])
    slabs(m, out.hit, (x, y, z) => [x - O[0], y - O[1], z - Z])
    const large = new Part()
    tube(large.m, [[0, 0, -0.2], [0, 0, 2.94]], 0.035, 8, GALV, true) // prettier-ignore
    shared(large.m, 2.6, 0.3, { mat: 'paint', tint: '#2a5a9c' })
    box(large.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(large, on(91.05, 127.75), facing(268))

    out.put(directions(), on(37.93, 127.65), facing(74))

    // ---- steel posts between cyclists and people on foot, a few with red and white tape
    const post = new Part(),
      taped = new Part()
    lathe(post.m, [0, 0, -0.2], [[0.0295, 0], [0.0295, 1.065], [0.027, 1.07], [0, 1.072]], 10, POST) // prettier-ignore
    // a car is ten balls 80 cm wide with gaps between them: what is slimmer than 40 cm slips through
    box(post.hit, [0, 0, 0], 0.4, 0.4, 0.95)
    // the bands sit a hand's width below the head; the posts are plain steel
    {
      const STEEL: Paint = { mat: 'paint', tint: '#5f615d' },
        p = taped
      tube(p.m, [[0, 0, -0.2], [0, 0, 0.59]], 0.035, 10, STEEL)
      tube(p.m, [[0, 0, 0.59], [0, 0, 0.69]], 0.0365, 10, { mat: 'paint', tint: '#a7a8a2' })
      tube(p.m, [[0, 0, 0.69], [0, 0, 0.79]], 0.0365, 10, RED)
      lathe(p.m, [0, 0, 0.79], [[0.035, 0], [0.035, 0.085], [0.032, 0.09], [0, 0.092]], 10, STEEL)
      // a scrap of white is left on one side of the head
      box(p.m, [0.034, 0, 0.79], 0.006, 0.026, 0.08, 0, { mat: 'paint', tint: '#a7a8a2' })
      box(p.hit, [0, 0, 0], 0.4, 0.4, 0.95)
    } // prettier-ignore
    const r = random('posts'),
      tufts = ['a', 'b', 'c'].map(k => weeds(`weeds ${k}`))
    for (const [x, y] of [
      [44.48, 131.11], [47.25, 131.95], [50.35, 132.75], [56.05, 134.1], [59, 134.8], [61.7, 135.45], [64.4, 136.22], [67.4, 137.1], [73.28, 138.85], [76.3, 139.75],
      [88.13, 142.72], [91.07, 143.62], [93.82, 144.46], [96.75, 145.45], [99.6, 146.45], [102.45, 147.45], [105.3, 148.5],
    ]) {
      out.put(post, on(x, y), 1.2 + r.range(-0.2, 0.2))
      if (r.chance(0.5)) out.put(r.pick(tufts), on(x, y), r() * 6)
    } // prettier-ignore
    // round the one by the lawn hangs a white sheet that has come loose
    tube(m, [on(91.07, 143.62, 0.53), on(91.07, 143.62, 0.66), on(91.075, 143.62, 0.79)], i => 0.032 + (i === 1 ? 0.003 : 0), 9, {
      mat: 'paint',
      tint: '#b5b2b0',
    })
    box(m, on(91.115, 143.6, 0.62), 0.05, 0.008, 0.13, 0.5, { mat: 'paint', tint: '#b5b2b0' })
    // grass in the joint between the cycle path and the slabs beside the lawn (photo of April 2025)
    {
      const low = ['d', 'e', 'f', 'g'].map(k => weeds('joint ' + k, 0.55)),
        JOIN: V2[] = [[84.9, 141.79], [91.03, 143.76], [96.69, 145.64], [101.5, 147.24]] // prettier-ignore
      for (let s = 0; s < 3;) {
        const [a, b] = [JOIN[Math.floor(s)], JOIN[Math.floor(s) + 1]],
          t = s % 1
        out.put(
          r.pick(low),
          on(a[0] + (b[0] - a[0]) * t + r.range(-0.03, 0.03), a[1] + (b[1] - a[1]) * t + r.range(-0.03, 0.03), UP),
          r() * 6,
        )
        s += r.chance(0.25) ? r.range(0.15, 0.32) : r.range(0.02, 0.07)
      }
    }
    // at some of them, and where one is gone, the grass of last year still lies among old leaves
    const old = ['a', 'b'].map(k => hay(`hay ${k}`))
    for (const [i, [x, y]] of [[44.48, 131.11], [47.25, 131.95], [53.2, 133.35], [56.05, 134.1], [41.35, 130.9], [36.2, 134.55], [64.4, 136.22], [67.4, 137.1]].entries()) out.put(old[i % 2], on(x, y, UP), i * 1.7) // prettier-ignore
    for (const [x, y] of [[41.35, 130.9], [31.1, 217.4], [34.9, 221.4], [34.5, 220]]) out.put(taped, on(x, y)) // prettier-ignore
    // the two at the drive to the IT centre stand where three photos meet. The western one leans a little and is grey at its foot
    const brown = new Part(),
      up = (z: number): V3 => [z * 0.025, z * 0.036, z]
    for (const [z0, z1, R, tint] of [[-0.2, 0.3, 0.062, '#504a42'], [0.3, 0.72, 0.062, '#5f5145'], [0.72, 0.825, 0.064, '#a7a8a2'], [0.825, 0.93, 0.064, ''], [0.93, 1.03, 0.062, '#4e443b']] as const) tube(brown.m, [up(z0), up(z1)], R, 10, tint ? { mat: 'paint', tint } : RED) // prettier-ignore
    lathe(brown.m, up(1.03), [[0.062, 0], [0.056, 0.012], [0, 0.016]], 10, { mat: 'paint', tint: '#8d8c86' }) // prettier-ignore
    box(brown.hit, [0, 0, 0], 0.4, 0.4, 1)
    out.put(brown, on(77.36, 135.81))
    // the eastern one is bare steel: brown stains run down it, of its tape the red and a few scraps of the white are left
    const worn = new Part()
    for (const [z0, z1, ...tones] of [
      [-0.2, 0.05, '#433b32'], [0.05, 0.34, '#6b6d66', '#574d41', '#6f716a'], [0.34, 0.45, '#72746d'], [0.45, 0.56, '#6b6d66', '#6f716a', '#5b5245'], [0.56, 0.68, '#72746d'],
      [0.68, 0.775, '#72746d', '#a7a8a2', '#a7a8a2', '#6b6d66'], [0.775, 0.875, ''], [0.875, 0.98, '#655f56', '#6b675f'],
    ] as [number, number, ...string[]][]) {
      for (let i = 0; i < 10; i++) {
        const [a, b] = [i, i + 1].map(k => [Math.cos(k * 0.6283) * 0.062, Math.sin(k * 0.6283) * 0.062]),
          tint = tones[i % tones.length]
        worn.m.face([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], tint ? { mat: 'paint', tint } : RED)
      }
    } // prettier-ignore
    lathe(worn.m, [0, 0, 0.965], [[0.062, 0], [0.065, 0.004], [0.065, 0.018], [0.05, 0.022], [0, 0.024]], 10, { mat: 'paint', tint: '#533a2c' }) // prettier-ignore
    box(worn.hit, [0, 0, 0], 0.4, 0.4, 1)
    out.put(worn, on(84.12, 137.87))
    // one on the court is white almost to the ground, only its head was red once
    const pale = new Part()
    // tape, torn off in places, so that the steel shows
    for (const [z0, z1, ...tones] of [
      [-0.2, 0.02, '#6f706c'],
      [0.02, 0.2, '#a9a9a4', '#a9a9a4', '#9c9c97'],
      [0.2, 0.27, '#a9a9a4', '#6f706c', '#6a6b69'],
      [0.27, 0.34, '#a9a9a4', '#77787a', '#a9a9a4'],
      [0.34, 0.55, '#77787a', '#77787a', '#828380'],
      [0.55, 0.77, '#b4b4ae'],
      [0.77, 0.84, '#5c5552', '#b4b4ae'],
      [0.84, 0.95, '#a48b88', '#b0a6a2', '#a48b88'],
      [0.95, 0.985, '#6f6966'],
    ] as [number, number, ...string[]][])
      for (let i = 0; i < 9; i++) {
        const [a, b] = [i, i + 1].map(k => [Math.cos(k * 0.69813) * 0.0345, Math.sin(k * 0.69813) * 0.0345])
        pale.m.face(
          [
            [a[0], a[1], z0],
            [b[0], b[1], z0],
            [b[0], b[1], z1],
            [a[0], a[1], z1],
          ],
          { mat: 'paint', tint: tones[i % tones.length] },
        )
      }
    lathe(pale.m, [0, 0, 0.98], [[0.0345, 0], [0.031, 0.012], [0, 0.014]], 9, { mat: 'paint', tint: '#7f7d79' }) // prettier-ignore
    box(pale.hit, [0, 0, 0], 0.4, 0.4, 1)
    out.put(pale, on(36.2, 134.55))
    // a row of narrow stones, a finger higher than the ground, parts the footpath from the court
    for (const [x, y, z, long, turn] of NARROW) box(m, [x - O[0], y - O[1], z - Z - 0.09], long - 0.006, 0.085, 0.115 + r.range(-0.004, 0.004), turn, { mat: 'concrete', tint: '#787a7e', k: r.range(0.88, 1.08) }) // prettier-ignore
    // two at the porch of the IT centre are white with three red rings; the second one stands in a loose foot of concrete (April photo)
    const ringed = new Part(),
      RINGS = [-0.2, 0.267, 0.354, 0.529, 0.616, 0.791, 0.878, 0.94]
    for (let i = 0; i < 7; i++)
      tube(
        ringed.m,
        [
          [0, 0, RINGS[i]],
          [0, 0, RINGS[i + 1]],
        ],
        0.055,
        10,
        i % 2 ? RED : WHITE,
      )
    lathe(ringed.m, [0, 0, 0.94], [[0.055, 0], [0.047, 0.016], [0, 0.022]], 10, WHITE) // prettier-ignore
    box(ringed.hit, [0, 0, 0], 0.4, 0.4, 1)
    out.put(ringed, on(83.56, 166.91))
    out.put(ringed, on(84.44, 167.89, -0.2))
    box(m, on(84.31, 167.84, -0.1), 0.58, 0.25, 0.23, 0.3, { mat: 'concrete', tint: '#5f5c54' })

    // and along the feet of the walls, where nobody sweeps
    for (const [a, b, d] of [[WALL[0], WALL[1], 0.23], [[74.45, 141.6], [75.72, 141.98], 0.26], [[78.14, 142.95], [78.22, 149.55], -0.2], [[41.6, 151.6], [41.6, 159.8], 0.22], [[38.2, 142], [38.2, 149.3], 0.22]] as [V2, V2, number][]) {
      const L = far(a, b)
      for (let s = r.range(0.1, 0.5); s < L; s += r.range(0.16, 0.8)) {
        const [x, y] = [a[0] + ((b[0] - a[0]) * s + (b[1] - a[1]) * d) / L, a[1] + ((b[1] - a[1]) * s - (b[0] - a[0]) * d) / L]
        out.put(r.pick(tufts), on(x, y, 0.02), r() * 6)
      }
    } // prettier-ignore

    // ---- signs of the university: a dark stele at the path to the CIT, a plate on the front of the wall, and the old one of the faculty
    out.put(stele(), on(82.86, 144.83), facing(95))
    {
      const turn = angle(...WALL),
        [c, s] = [Math.cos(turn), Math.sin(turn)],
        [x, y] = [WALL[0][0] + 1.46 * c + 0.198 * s, WALL[0][1] + 1.46 * s - 0.198 * c]
      out.put(namePlate(), [x - O[0], y - O[1], groundAt(x, y) - Z + 0.42], turn)
    }

    const faculty = new Part()
    box(faculty.m, [0, 0, 0], 1.82, 0.03, 0.32, 0, WHITE, true)
    faculty.signs.push({
      text: 'WESTFÄLISCHE WILHELMS-UNIVERSITÄT\nFACHBEREICH MATHEMATIK UND INFORMATIK',
      at: [0, -0.024, 0.16],
      bearing: 180,
      w: 1.6,
      h: 0.21,
      kind: 'letters',
      fg: '#1b1d1e',
    })
    {
      const [x, y, turn] = beside(1.09, -0.012)
      out.put(faculty, on(x, y, 0.49 + UP), turn)
    }
    // two short brown posts at the edge of the court, and the university's own display case: what hangs in it changes, so here it is a sheet with a pattern and nobody's name
    for (const [x, y] of [[39.7, 137.1], [38.75, 136]]) {
      box(m, on(x, y, -0.2), 0.08, 0.08, 1.07, 0.4, { mat: 'paint', tint: '#4c382a' })
      box(out.hit, on(x, y), 0.2, 0.2, 0.87, 0.4)
    } // prettier-ignore
    const show = new Part()
    for (const x of [-0.73, 0.73]) {
      lathe(show.m, [x, 0, -0.2], [[0.03, 0], [0.03, 2.36], [0.022, 2.376], [0, 2.38]], 10, GALV) // prettier-ignore
      box(show.m, [x * 0.945, 0, 0.5], 0.09, 0.03, 0.05, 0, GALV)
      box(show.m, [x * 0.945, 0, 1.95], 0.09, 0.03, 0.05, 0, GALV)
    }
    box(show.m, [0, 0, 0.38], 1.3, 0.09, 1.74, 0, { mat: 'paint', tint: '#8b8f90' }, true)
    for (const k of [1, -1]) {
      const flat = (x0: number, z0: number, x1: number, z1: number, d: number, p: Paint) =>
        show.m.face((k > 0 ? [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] : [[x1, z0], [x0, z0], [x0, z1], [x1, z1]]).map(([x, z]): V3 => [x, -k * d, z]), p) // prettier-ignore
      flat(-0.592, 0.438, 0.592, 2.062, 0.049, NIGHT)
      flat(-0.58, 0.45, 0.58, 2.05, 0.053, { mat: 'paint', tint: '#c9cbc7' })
      const r = random('sheet'),
        dot = Array.from({ length: 6 }, (_, a) => Array.from({ length: 4 }, (_, b): V2 => [-0.58 + a * 0.232 + (a % 5 ? r.range(-0.07, 0.07) : 0), 1.16 + b * 0.24 + (b % 3 ? r.range(-0.07, 0.07) : 0)])) // prettier-ignore
      for (let a = 0; a < 5; a++)
        for (let b = 0; b < 3; b++)
          for (const t of [[dot[a][b], dot[a + 1][b], dot[a + 1][b + 1]], [dot[a][b], dot[a + 1][b + 1], dot[a][b + 1]]]) // prettier-ignore
            show.m.face((k > 0 ? t : [...t].reverse()).map(([x, z]): V3 => [x, -k * 0.057, z]), { mat: 'paint', tint: r.pick(['#27394b', '#2f4a63', '#3d5f7c', '#56799a', '#7d9bb3', '#93a9b8']) }) // prettier-ignore
      const row = (a: number, b: number, z: number, h: number, p: Paint) => flat(k > 0 ? a : -b, z, k > 0 ? b : -a, z + h, 0.057, p)
      row(-0.46, 0.06, 1.03, 0.035, NIGHT)
      for (let i = 0; i < 7; i++) row(-0.46, 0.34 - (i % 3) * 0.09, 0.94 - i * 0.045, 0.012, { mat: 'paint', tint: '#5b6165' }) // prettier-ignore
    }
    box(show.hit, [0, 0, 0], 1.52, 0.12, 2.18)
    out.put(show, on(40.72, 134.23), facing(90))

    const light = column()
    for (const [x, y] of [[61.65, 159.55], [45.2, 160.1], [76.42, 159.3], [92.8, 161.3], [103.2, 159.8], [24.2, 148.6], [31, 197.3]]) out.put(light, on(x, y), facing(143)) // prettier-ignore
    out.put(column(true), on(38.42, 134.49), facing(143))
    out.put(board(), on(58.56, 159.8, 0.09))
    // a small box on a post beside it, dark as well
    const note = new Part()
    box(note.m, [0, 0, -0.2], 0.07, 0.07, 1.62, 0, CUBE)
    box(note.m, [0, -0.045, 1.37], 0.46, 0.05, 0.35, 0, CUBE, true)
    box(note.hit, [0, 0, 0], 0.4, 0.1, 1.72)
    out.put(note, on(56.95, 159.62))
    const slope = new Part()
    box(slope.m, [0, 0, -0.2], 0.05, 0.05, 1.05, 0, CUBE)
    slope.m.face([[-0.3, -0.2, 0.8], [0.3, -0.2, 0.8], [0.3, 0.16, 0.98], [-0.3, 0.16, 0.98]], WHITE) // prettier-ignore
    // a heading and a few lines, too small to read
    for (const [v, w, h, tint] of [
      [0.86, 0.34, 0.022, '#6d7274'],
      [0.74, 0.46, 0.012, '#9ba0a1'],
      [0.66, 0.5, 0.012, '#9ba0a1'],
      [0.58, 0.42, 0.012, '#9ba0a1'],
      [0.45, 0.5, 0.012, '#9ba0a1'],
      [0.37, 0.3, 0.012, '#9ba0a1'],
      [0.14, 0.2, 0.03, '#8b98a3'],
    ] as [number, number, number, string][]) {
      // prettier-ignore
      const p = (x: number, q: number): V3 => [x, -0.2 + 0.36 * q, 0.8015 + 0.18 * q]
      slope.m.face([p(-0.26, v), p(-0.26 + w, v), p(-0.26 + w, v + h / 0.4), p(-0.26, v + h / 0.4)], { mat: 'paint', tint }) // prettier-ignore
    }
    slope.m.face([[-0.3, 0.16, 0.975], [0.3, 0.16, 0.975], [0.3, -0.2, 0.795], [-0.3, -0.2, 0.795]], GALV) // prettier-ignore
    box(slope.hit, [0, 0, 0], 0.5, 0.3, 0.95)
    out.put(slope, on(64.5, 138.6), facing(165))

    // ---- benches and tables. In the yard two pairs with backs face each other, two more stand on either side of a low platform; plain ones lie round the lawn
    const W = 2.06,
      [seat, low, wide, beam, tennis] = [bench(W, true), bench(W, false), bench(W, false, 0.8), beamBench(W), table()]
    for (const [x, y, b] of [[48.97, 155.42, 0], [48.97, 157.27, 180], [53.17, 155.42, 0], [53.17, 157.27, 180], [43.1, 157.6, 90], [44.73, 157.6, 270]]) out.put(seat, on(x, y), facing(b)) // prettier-ignore
    for (const [x, y, b] of [[57.62, 155.26, 0], [59.68, 155.26, 0], [66.04, 155.11, 0], [73.33, 154.95, 0], [56.27, 157.26, 90], [61.05, 157.08, 90]]) out.put(low, on(x, y), facing(b)) // prettier-ignore
    for (const [x, y, b] of [[43.82, 157.93, 90], [34.4, 154.2, 0], [34.35, 149, 0]]) out.put(wide, on(x, y), facing(b)) // prettier-ignore
    for (const [x, y, b] of [[43.91, 149.38, 229], [46.29, 147.2, 229], [48.44, 144.95, 229], [47.8, 142.2, 318], [36.97, 143.5, 270], [36.97, 146.2, 270]]) out.put(beam, on(x, y), facing(b)) // prettier-ignore
    for (const [x, y] of [[66.08, 157.52], [73.5, 157.45]]) out.put(tennis, on(x, y)) // prettier-ignore
    // a fence as high as a tall man closes the gap between the wall and the tower, with a gate in it
    mesh(out, on(41.62, 159.75), on(41.68, 164.4), 2, [0.05, 1.9, 1.99, 3.2, 4.6])

    // ---- grating over the light well at the foot of the tower, lids in the street
    const well = on(50.7, 163.65)
    box(m, [well[0], well[1], well[2] - 0.2], 6.1, 1.35, 0.27, 0, RAW)
    box(out.hit, [well[0], well[1], well[2] - 0.2], 6.1, 1.35, 0.296)
    box(m, [well[0], well[1], well[2] + 0.07], 5.8, 1.05, 0.012, 0, { mat: 'metal', tint: '#2b2e2f' })
    for (let i = 0; i <= 28; i++) box(m, [well[0] - 2.9 + (i * 5.8) / 28, well[1], well[2] + 0.082], 0.02, 1.05, 0.014, 0, GALV)
    // each lid lies in the slope of its street
    const cover = (x: number, y: number, pale = false) => {
      const ring = (R: number, up: number) =>
          Array.from({ length: 24 }, (_, i) => [x + Math.cos((i / 24) * 6.2832) * R, y + Math.sin((i / 24) * 6.2832) * R, up] as V3).map(
            q => on(q[0], q[1], q[2] - 0.06),
          ),
        // the yard of the garages is not as even as the street, so its lids lie a little higher
        up = pale ? 0.02 : 0,
        IRON: Paint = { mat: 'metal', tint: pale ? '#5a5853' : '#463f39' },
        FILL: Paint = { mat: 'concrete', tint: pale ? '#a39c92' : '#6c6963' }
      if (!pale) {
        // in the street, as on the photo of April 2025: patched asphalt round it, an iron ring with notches, a lid filled with concrete
        const [p0, p1, a, b, c, e] = [0.6, 0.42, 0.42, 0.395, 0.385, 0.29].map((R, i) =>
          ring(R, [0.003, 0.009, 0.012, 0.014, 0.012, 0.014][i]),
        )
        for (let i = 0; i < 24; i++) {
          const j = (i + 1) % 24
          m.face([p0[i], p0[j], p1[j], p1[i]], { mat: 'asphalt', tint: '#4a4f58' })
          m.face([a[i], a[j], b[j], b[i]], { mat: 'metal', tint: '#77746e' })
          m.face([c[i], c[j], e[j], e[i]], i % 2 ? IRON : { mat: 'metal', tint: '#26231f' })
          m.face([on(x, y, -0.046), e[i], e[j]], FILL)
        }
        return
      }
      const [a, b, c] = [ring(0.38, -0.03), ring(0.36, 0.016 + up), ring(0.23, 0.018 + up)]
      for (let i = 0; i < 24; i++) {
        const j = (i + 1) % 24
        m.face([a[i], a[j], b[j], b[i]], IRON)
        m.face([b[i], b[j], c[j], c[i]], IRON)
        m.face([on(x, y, -0.042 + up), c[i], c[j]], FILL)
      }
    }
    for (const [x, y] of [[89.3, 132.32], [69, 129.6], [109.6, 139.3], [146.3, 153.5], [186, 171.4], [226.4, 192.2], [48.4, 120.3]]) cover(x, y) // prettier-ignore
    // a gully beside the parking strip, red with rust, two rows of ten slots: seen in the photo of April 2025 and as a brown spot from the air. Three smaller ones in
    // the pale strip before the lecture halls only show from the air: their bars are a guess
    for (const [[a, b, c, d], rusty] of GRATES) {
      const /** From 0 to 1 along and across it. */ q = (u: number, v: number, up: number): V3 => {
          const [X, Y, H] = [0, 1, 2].map(k => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v)
          return [X - O[0], Y - O[1], H - Z + up]
        },
        flat = (u0: number, v0: number, u1: number, v1: number, up: number, p: Paint) => m.face([q(u0, v0, up), q(u1, v0, up), q(u1, v1, up), q(u0, v1, up)], p), // prettier-ignore
        RUST: Paint = { mat: 'metal', tint: rusty ? '#5d4335' : '#51483d' }
      flat(0, 0, 1, 1, 0.003, { mat: 'paint', tint: '#100e0c' })
      for (let i = 0; i <= 10; i++) flat(i * 0.0945, 0, i * 0.0945 + 0.055, 1, 0.007, RUST)
      for (const v of [0, 0.45, 0.9]) flat(0, v, 1, v + 0.1, 0.009, RUST)
    }
    // in the footpath plates of concrete in a frame of steel, the largest one red with rust; and the cap over a valve in the cycle path
    for (const [c, rusty] of PLATES) {
      const mid = [0, 1].map(k => c.reduce((a, q) => a + q[k] / 4, 0)),
        plate = (k: number, up: number, p: Paint) => m.face(c.map(([x, y, z]): V3 => [mid[0] + (x - mid[0]) * k - O[0], mid[1] + (y - mid[1]) * k - O[1], z - Z + up]), p)
      // the slabs round it lie up to 18 mm over the ground its corners were read from
      if (rusty) {
        plate(1, 0.019, { mat: 'metal', tint: '#4a2c22' })
        plate(0.92, 0.022, { mat: 'concrete', tint: '#6c6965' })
        continue
      }
      const spot = (u: number, v: number, up: number): V3 => {
        const [a, b] = [0, 1].map(k => (i: number) => c[i][k] + (c[(i + 1) % 4][k] - c[i][k]) * u), // along the southern edge, and back along the northern
          [p, q] = [[a(0), b(0)], [c[3][0] + (c[2][0] - c[3][0]) * u, c[3][1] + (c[2][1] - c[3][1]) * u]],
          z = (c[0][2] * (1 - u) + c[1][2] * u) * (1 - v) + (c[3][2] * (1 - u) + c[2][2] * u) * v
        return [p[0] + (q[0] - p[0]) * v - O[0], p[1] + (q[1] - p[1]) * v - O[1], z - Z + up]
      }
      const patch = (u0: number, v0: number, u1: number, v1: number, up: number, p: Paint) => m.face([spot(u0, v0, up), spot(u1, v0, up), spot(u1, v1, up), spot(u0, v1, up)], p) // prettier-ignore
      patch(-0.012, -0.035, 1.012, 1.018, 0.0185, { mat: 'soil', tint: '#2a2622' })
      patch(0, 0, 1, 1, 0.022, { mat: 'concrete', tint: '#7a7369' })
      // where it is lifted: a square hole, rusty inside, with a slit on either side
      patch(0.39, 0.36, 0.6, 0.62, 0.0235, { mat: 'metal', tint: '#3d2620' })
      for (const [u, v] of [[0.46, 0.7], [0.55, 0.16]]) patch(u, v, u + 0.025, v + 0.14, 0.0235, { mat: 'metal', tint: '#2f2a26' })
    } // prettier-ignore
    {
      // a hand wide, with raised rings, in a square of small setts (street picture of February 2026)
      const [x, y, z] = DISK,
        [c, s] = [Math.cos(0.297), Math.sin(0.297)],
        square = (u: number, v: number, h: number, up: number, p: Paint) =>
          m.face([[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]): V3 => [x - O[0] + (u + a) * c - (v + b) * s, y - O[1] + (u + a) * s + (v + b) * c, z - Z + up]), p) // prettier-ignore
      square(0, 0, 0.165, 0.014, { mat: 'soil', tint: '#37342f' })
      for (let i = 0; i < 16; i++) {
        const [u, v] = [(i % 4) - 1.5, (i >> 2) - 1.5]
        if (Math.abs(u) > 1 || Math.abs(v) > 1) square(u * 0.083, v * 0.083, 0.037, 0.018, { mat: 'concrete', tint: ['#55534f', '#4a4947', '#5f5b55', '#504e4b'][(i * 7) % 4] }) // prettier-ignore
      }
      const RINGS: V2[] = [[0.086, 0], [0.086, 0.007], [0.072, 0.007], [0.07, 0.003], [0.056, 0.003], [0.054, 0.007], [0.04, 0.007], [0.038, 0.003], [0.024, 0.003], [0.022, 0.007], [0, 0.007]] // prettier-ignore
      lathe(m, [x - O[0], y - O[1], z - Z + 0.014], RINGS, 16, { mat: 'metal', tint: '#3b3d3c' })
    }
    // six round lids in the forecourt, rusty and hardly half as dark as the paving. From the air one sees no more than their colour and size: that they are
    // filled with concrete in a ring of iron fits both
    for (const [x, y, z] of HATCHES) {
      const at: V3 = [x - O[0], y - O[1], z - Z + 0.001],
        ring = (a: number, b: number, up: number, p: Paint) => lathe(m, [at[0], at[1], at[2] + up], [[b, 0], [a, 0]], 24, p) // prettier-ignore
      ring(0, 0.37, 0.002, { mat: 'soil', tint: '#4b4238' })
      ring(0.318, 0.36, 0.009, { mat: 'paint', tint: '#6b523f' })
      ring(0, 0.306, 0.0075, { mat: 'asphalt', tint: '#83745f' })
      for (const s of [-1, 1]) box(m, [at[0] + s * 0.235, at[1], at[2] + 0.006], 0.03, 0.06, 0.004, 0, { mat: 'paint', tint: '#1b1814' })
    }
    // in the court of the halls one with a broad pale ring round a middle hardly darker than the stones (from the air), and three slots in a row, whatever they drain
    {
      const [x, y, z] = PALE,
        ring = (a: number, b: number, up: number, p: Paint) => lathe(m, [x - O[0], y - O[1], z - Z + up], [[b, 0], [a, 0]], 24, p) // prettier-ignore
      ring(0, 0.355, 0.012, SOIL)
      ring(0.215, 0.345, 0.0165, { mat: 'asphalt', tint: '#7e7f7a' })
      ring(0.2, 0.215, 0.0155, { mat: 'paint', tint: '#5b5a54' })
      ring(0, 0.2, 0.0165, { mat: 'asphalt', tint: '#777772' })
      ring(0, 0.055, 0.0175, { mat: 'paint', tint: '#4d4c46' })
      for (const h of HOLES) {
        const at = (k: number, up: number) => h.map(([X, Y, H]): V3 => [h[0][0] + (h[2][0] - h[0][0]) / 2 + (X - (h[0][0] + h[2][0]) / 2) * k - O[0], (h[0][1] + h[2][1]) / 2 + (Y - (h[0][1] + h[2][1]) / 2) * k - O[1], H - Z + up]) // prettier-ignore
        m.face(at(1.12, 0.02), { mat: 'soil', tint: '#4b4843' })
        m.face(at(1, 0.0215), { mat: 'paint', tint: '#15120f' })
      }
    }
    // gutters, gullies and lids in the yards of the north
    if (fine) yards(m, O, Z)
    // two in the yard of the garages have a filling of concrete
    for (const [x, y] of [[49.75, 26.7], [50.6, 25.7]]) cover(x, y, true) // prettier-ignore
    // in the red lane of Hittorfstraße the covers were painted over with it: only the iron rim shows, 0.76 m wide
    for (const [x, y, d] of [[91.05, 18.27, -45], [92.28, 19.04, -66], [94.05, 54.92, -40], [95.08, 55.68, -54], [92.6, 91.05, -43], [93.5, 91.9, -26], [87.95, 109.85, -45]])
      for (let i = 0; i < 24; i++) {
        const q = (k: number, R: number) => on(x + Math.cos((k / 24) * 6.2832) * R, y + Math.sin((k / 24) * 6.2832) * R, d / 1000)
        m.face([q(i, 0.27), q(i, 0.38), q(i + 1, 0.38), q(i + 1, 0.27)], { mat: 'asphalt', tint: '#6e3b3c' })
      } // prettier-ignore

    // ---- two bottle banks on the south side, faceted like boats turned over, and a bank for old clothes with a gable
    /** Rings of eight corners one above the other: half width, half depth, height. */
    const tub = (p: Part, rings: readonly V3[], cut: number, paints: readonly Paint[]) => {
      const ring = ([w, d, z]: V3): V3[] => [[-w + cut, -d, z], [w - cut, -d, z], [w, -d + cut, z], [w, d - cut, z], [w - cut, d, z], [-w + cut, d, z], [-w, d - cut, z], [-w, -d + cut, z]] // prettier-ignore
      for (let i = 0; i + 1 < rings.length; i++) {
        const [a, b] = [ring(rings[i]), ring(rings[i + 1])]
        for (let k = 0; k < 8; k++) p.m.face([a[k], a[(k + 1) % 8], b[(k + 1) % 8], b[k]], paints[i])
      }
      p.m.face(ring(rings[rings.length - 1]), paints[paints.length - 1])
    }
    /** An opening with a rubber lip on the slope of the lid, whose front goes from y0, z0 to y1, z1. */
    const mouth = (p: Part, x: number, [y0, z0]: V2, [y1, z1]: V2) => {
      const at = (R: number, d: number) =>
        Array.from({ length: 12 }, (_, i): V3 => {
          const [u, v] = [Math.cos((i / 12) * 6.2832) * R, 0.5 + (Math.sin((i / 12) * 6.2832) * R) / Math.hypot(y1 - y0, z1 - z0)] // prettier-ignore
          return [x + u, y0 + (y1 - y0) * v - d * 0.7, z0 + (z1 - z0) * v + d * 0.7]
        })
      p.m.face(at(0.135, 0.006), { mat: 'paint', tint: '#54595a' })
      p.m.face(at(0.095, 0.01), { mat: 'paint', tint: '#191b1c' })
    }
    const bank = (body: Paint, lid: Paint) => {
      const p = new Part()
      tub(p, [[0.6, 0.52, 0.16], [0.74, 0.66, 0.42], [0.74, 0.66, 1.1], [0.5, 0.36, 1.52]], 0.16, [body, body, lid, lid]) // prettier-ignore
      for (const [x, y] of [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]]) box(p.m, [x, y, -0.05], 0.14, 0.14, 0.3, 0, CUBE) // prettier-ignore
      for (const x of [-0.34, 0.34]) mouth(p, x, [-0.66, 1.1], [-0.36, 1.52])
      tube(p.m, [[-0.16, 0, 1.5], [-0.16, 0, 1.66], [0.16, 0, 1.66], [0.16, 0, 1.5]], 0.018, 6, GALV) // prettier-ignore
      box(p.hit, [0, 0, 0], 1.48, 1.32, 1.5)
      return p
    }
    const DULL: Paint = { mat: 'paint', tint: '#b4b7b2' }
    out.put(bank(DULL, DULL), on(150.2, 146.95), facing(336))
    out.put(bank(DULL, { mat: 'paint', tint: '#5f8f62' }), on(152.5, 147.9), facing(336))
    const clothes = new Part(),
      SEA: Paint = { mat: 'paint', tint: '#2f5a94' }
    box(clothes.m, [0, 0, 0.1], 1.15, 1.0, 1.7, 0, SEA)
    box(clothes.m, [0, 0, -0.05], 1.0, 0.86, 0.16, 0, CUBE)
    clothes.m.face([[-0.575, -0.5, 1.8], [0.575, -0.5, 1.8], [0, -0.5, 2.06]], SEA) // prettier-ignore
    clothes.m.face([[0.575, 0.5, 1.8], [-0.575, 0.5, 1.8], [0, 0.5, 2.06]], SEA) // prettier-ignore
    clothes.m.face([[0.62, -0.54, 1.78], [0.62, 0.54, 1.78], [0, 0.54, 2.07], [0, -0.54, 2.07]], SEA) // prettier-ignore
    clothes.m.face([[-0.62, 0.54, 1.78], [-0.62, -0.54, 1.78], [0, -0.54, 2.07], [0, 0.54, 2.07]], SEA) // prettier-ignore
    box(clothes.m, [0, -0.52, 1.16], 0.86, 0.05, 0.46, 0, { mat: 'paint', tint: '#1d2f4d' })
    tube(clothes.m, [[-0.3, -0.56, 1.3], [0.3, -0.56, 1.3]], 0.014, 6, GALV, true) // prettier-ignore
    box(clothes.m, [0, -0.505, 0.42], 0.8, 0.012, 0.56, 0, { mat: 'paint', tint: '#c9ccc8' })
    box(clothes.hit, [0, 0, 0], 1.15, 1.0, 2)
    for (const [x, y] of [[153.72, 148.82], [154.92, 149.36]]) out.put(clothes, on(x, y), facing(336)) // prettier-ignore

    // ---- the meadow behind the low blocks, and what grows round the posts
    meadow(out, [[59.6, 139.2], [62.5, 139.7], [66.5, 140.6], [71, 142], [72.6, 143], [73, 144.6], [72.3, 146], [70, 146.7], [66.5, 146.8], [62, 147.3], [57.5, 147.1], [55.4, 146.5], [54.7, 144.8], [55, 142.9], [56.2, 141.3], [57.8, 140]], (x, y) => on(x, y)) // prettier-ignore
    // an evergreen hedge leans over the wall and the row of blocks: chest-high at its western end, higher and round in the east
    const middle = ([[0.75, 1.42], [4, 1.5], [7, 1.55], [9.9, 1.6]] as V2[]).map(([s, d]): V2 => {
        const [x, y] = beside(s, d)
        return [x - 53, y - 137]
      }), // prettier-ignore
      green = hedgerow('green', middle, 1.12, t => 1.24 + 0.2 * Math.min(1, t * 1.5) - 0.3 * Math.max(0, (t - 0.8) / 0.2) ** 2, false, 62)
    // solid up to 1.9 m, or one could jump from the blocks onto the hedge and walk over it
    for (const [s, long, deep] of [[0.08, 0.7, 1.35], ...[0, 1, 2, 3, 4, 5, 6].map(i => [1.1 + i * 1.4, 1.4, 1.75]), [10.5, 0.6, 1.3]]) {
      const [x, y, turn] = beside(s, 1.6)
      box(green.hit, [x - 53, y - 137, 0], long, deep, 1.9, turn)
    }
    out.put(green, on(53, 137))
    // the outer corner of the clipped hedge in the court, which the kit leaves open to feet
    box(out.hit, on(40.24, 150.84), 0.7, 0.7, 1.45)
    const hedge = bush('hedge', 2.93, 1.58, 1.126)
    // longer from south to north than across
    for (let k = 0; k < 6; k++) box(hedge.hit, [0, 0, 0], 1.7 / Math.hypot(Math.cos((k * Math.PI) / 6) / 2.93, Math.sin((k * Math.PI) / 6) / 3.3), 1.45, 1.6, (k * Math.PI) / 6) // prettier-ignore
    out.put(hedge, on(85.35, 149))
    // ivy along the footpath in the south: on both sides of it, and up the trunks of the chestnuts
    // between the two paths it fills all the ground, knee-high at first, hip-high at the eastern end where they come closer to each other
    const beds = ([[2.95, 0.5], [2.6, 0.68], [2.15, 0.82], [2.15, 0.55], [2.2, 0.82]] as [number, number][]).map(([w, h], k) => [0, 1, 2, 3].map(i => ivy(`ivy ${k} ${i}`, w, h))), // prettier-ignore
      strip = (path: readonly V2[], south: number) => {
        for (let i = 0; i + 1 < path.length; i++) {
          const [a, b] = [path[i], path[i + 1]],
            n = Math.max(1, Math.round(far(a, b) / 1.12))
          for (let k = 0; k < n; k++) {
            const t = (k + 0.5) / n
            const x = a[0] + (b[0] - a[0]) * t
            out.put(
              r.pick(beds[south ? (x < 214 ? 3 : 4) : x < 214 ? 0 : x < 230 ? 1 : 2]),
              on(x, a[1] + (b[1] - a[1]) * t),
              angle(a, b) + (r.chance(0.5) ? Math.PI : 0),
            )
          }
        }
      }
    IVY.forEach(strip)
    for (const [i, [x, y, R, fork, up, bare]] of [[208.13, 173.87, 0.36, 4.9, 4.7, 3.4], [216.3, 178.5, 0.4, 5.3, 2.7, 3.2], [227.12, 184.32, 0.42, 4.7, 2.2, 3.6], [237.77, 189.71, 0.46, 6, 6.2, 5.2]].entries()) out.put(chestnut(`chestnut ${i}`, R, fork, up, bare), on(x, y)) // prettier-ignore
    out.put(climber('climber', 0.46, 3.2, 1), on(183.6, 154.01))
    // a post in the ivy
    box(m, on(206.05, 173.45, -0.2), 0.11, 0.11, 1, 0.5, { mat: 'paint', tint: '#b9b8ad' })
    box(out.hit, on(206.05, 173.45, -0.2), 0.16, 0.16, 1.1, 0.5)
    // where a drive leaves the street for the wood: four stumps of pale stone, and a column for posters (street picture of August 2025). The posters are
    // plain fields of colour, so that nobody is advertised
    const stone = new Part(),
      STONE: Paint = { mat: 'stone', tint: '#a29d8b' }
    box(stone.m, [0, 0, -0.2], 0.34, 0.24, 0.78, 0, STONE)
    stone.m.face([[-0.17, -0.12, 0.58], [0.17, -0.12, 0.58], [0.17, 0.12, 0.64], [-0.17, 0.12, 0.64]], STONE) // prettier-ignore
    stone.m.face([[0.17, -0.12, 0.58], [0.17, 0.12, 0.58], [0.17, 0.12, 0.64]], STONE) // prettier-ignore
    stone.m.face([[-0.17, 0.12, 0.58], [-0.17, -0.12, 0.58], [-0.17, 0.12, 0.64]], STONE) // prettier-ignore
    stone.m.face([[0.17, 0.12, 0.58], [-0.17, 0.12, 0.58], [-0.17, 0.12, 0.64], [0.17, 0.12, 0.64]], STONE) // prettier-ignore
    box(stone.hit, [0, 0, 0], 0.36, 0.27, 0.66)
    for (const [x, y, a] of [[181.1, 161.95, 0.5], [189.3, 163.55, 0.2], [190.7, 159.35, 1.1], [184.5, 156.7, 0.8]]) out.put(stone, on(x, y), a) // prettier-ignore
    const poster = new Part(),
      arc = (r: number, z0: number, z1: number, a0: number, a1: number, p: Paint) => {
        for (let i = 0; i < 6; i++) {
          const [a, b] = [a0 + ((a1 - a0) * i) / 6, a0 + ((a1 - a0) * (i + 1)) / 6]
          poster.m.face([[Math.cos(a) * r, Math.sin(a) * r, z0], [Math.cos(b) * r, Math.sin(b) * r, z0], [Math.cos(b) * r, Math.sin(b) * r, z1], [Math.cos(a) * r, Math.sin(a) * r, z1]], p) // prettier-ignore
        }
      }
    lathe(poster.m, [0, 0, -0.2], [[0.58, 0], [0.58, 0.34], [0.55, 0.36]], 24, { mat: 'concrete', tint: '#85837b' }) // prettier-ignore
    lathe(poster.m, [0, 0, 0.15], [[0.56, 0], [0.62, 0.02], [0.62, 3.44], [0.56, 3.46]], 24, { mat: 'paint', tint: '#d5d7d4' }) // prettier-ignore
    lathe(poster.m, [0, 0, 3.61], [[0.6, 0], [0.68, 0.02], [0.68, 0.23], [0.6, 0.27], [0, 0.3]], 24, { mat: 'paint', tint: '#8a5063' }) // prettier-ignore
    // three posters between white frames, each a few fields of colour: height from, to, share of the width from, to
    for (const [k, fields] of POSTERS.entries()) {
      const a0 = 0.147 + (k * 6.2832) / 3
      for (const [i, [z0, z1, u0, u1, tint]] of fields.entries()) arc(0.632 + i * 0.004, 0.35 + z0 * 3.06, 0.35 + z1 * 3.06, a0 + u0 * 1.85, a0 + u1 * 1.85, { mat: 'paint', tint }) // prettier-ignore
    }
    for (const a of [0, 0.7854]) box(poster.hit, [0, 0, 0], 1.16, 1.16, 3.8, a)
    out.put(poster, on(193.35, 167.8))

    // a thicker post at the end of the block for sitting, with a ring to lock it
    const stub = new Part()
    tube(stub.m, [[0, 0, -0.2], [0, 0, 1.13]], 0.062, 10, POST) // prettier-ignore
    lathe(stub.m, [0, 0, 1.12], [[0.066, 0], [0.066, 0.03], [0.04, 0.05], [0, 0.055]], 10, { mat: 'paint', tint: '#7d8284' }) // prettier-ignore
    box(stub.m, [0, -0.06, 0.5], 0.05, 0.04, 0.08, 0, NIGHT, true)
    box(stub.hit, [0, 0, 0], 0.13, 0.13, 1.15)
    out.put(stub, on(74.25, 141.25))

    // ---- a bin for grit at the head of the bed in the yard of the barracks (aerial picture: 1.4 by 0.95 m, its shadow makes it 0.74 m high)
    const grit = new Part()
    {
      const SAND: Paint = { mat: 'paint', tint: '#8a7766' },
        ring = (w: number, d: number, z: number, rise = 0): V3[] => [[-w, -d, z], [w, -d, z], [w, d, z + rise], [-w, d, z + rise]], // prettier-ignore
        band = (a: V3[], b: V3[], p: Paint) => a.forEach((_, i) => grit.m.face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], p))
      band(ring(0.6, 0.38, -0.05), ring(0.65, 0.43, 0.5, 0.08), SAND)
      // the lid hangs over and falls to the front, a dark gap under it
      band(ring(0.64, 0.42, 0.5, 0.08), ring(0.64, 0.42, 0.52, 0.08), { mat: 'paint', tint: '#2b2722' })
      band(ring(0.64, 0.42, 0.52, 0.08), ring(0.7, 0.475, 0.52, 0.08), SAND)
      band(ring(0.7, 0.475, 0.52, 0.08), ring(0.7, 0.475, 0.57, 0.12), SAND)
      band(ring(0.7, 0.475, 0.57, 0.12), ring(0.62, 0.4, 0.61, 0.12), { mat: 'paint', tint: '#988676' })
      grit.m.face(ring(0.62, 0.4, 0.61, 0.12), { mat: 'paint', tint: '#8e7c6b' })
      box(grit.m, [0, -0.485, 0.53], 0.22, 0.03, 0.035, 0, { mat: 'paint', tint: '#4a4238' })
      box(grit.hit, [0, 0, 0], 1.4, 0.95, 0.74)
    }
    out.put(grit, on(192.55, 209.83), -0.04)
    // ---- behind the tall block, among the trees: a hut with a ribbed roof. The aerial picture gives its outline and its shadow, not its walls. A steel
    // container west of it is gone in the street picture of February 2026
    const RIBBED: Paint = { mat: 'metal', tint: '#a59b82' }
    const hut = new Part()
    {
      const [W, L, H, R] = [2.9, 8.2, 2.35, 2.8],
        BOARD: Paint = { mat: 'wood', tint: '#584a3c' },
        q = (x: number, y: number, z: number): V3 => [x, y, z]
      for (const s of [1, -1]) {
        // two long sides, two gables, two roof planes with ribs
        hut.m.face(
          s > 0
            ? [q(W / 2, -L / 2, 0), q(W / 2, L / 2, 0), q(W / 2, L / 2, H), q(W / 2, -L / 2, H)]
            : [q(-W / 2, L / 2, 0), q(-W / 2, -L / 2, 0), q(-W / 2, -L / 2, H), q(-W / 2, L / 2, H)],
          BOARD,
        )
        hut.m.face(
          s > 0
            ? [q(-W / 2, -L / 2, 0), q(W / 2, -L / 2, 0), q(W / 2, -L / 2, H), q(0, -L / 2, R), q(-W / 2, -L / 2, H)]
            : [q(W / 2, L / 2, 0), q(-W / 2, L / 2, 0), q(-W / 2, L / 2, H), q(0, L / 2, R), q(W / 2, L / 2, H)],
          BOARD,
        )
        const [e, y0, y1, fall] = [W / 2 + 0.18, -L / 2 - 0.15, L / 2 + 0.15, (R - H) / (W / 2)],
          roof = (x: number, y: number, up: number) => q(s * x, y, R + 0.05 + up - fall * x),
          both = (r: V3[]) => (hut.m.face(s > 0 ? r : [...r].reverse(), RIBBED), hut.m.face(s > 0 ? [...r].reverse() : r, RIBBED))
        both([roof(0, y0, 0), roof(e, y0, 0), roof(e, y1, 0), roof(0, y1, 0)])
        for (let y = y0 + 0.05; y < y1 - 0.1; y += 0.25)
          hut.m.face(
            (r => (s > 0 ? r : r.reverse()))([roof(0, y, 0.028), roof(e, y, 0.028), roof(e, y + 0.11, 0.028), roof(0, y + 0.11, 0.028)]),
            RIBBED,
          )
      }
      box(hut.m, [0, -L / 2 - 0.02, 0.05], 1.7, 0.05, 2.05, 0, { mat: 'wood', tint: '#4b4035' }, true)
      box(hut.m, [0, -L / 2 - 0.05, 0.05], 0.03, 0.03, 2.05, 0, BOARD)
      box(hut.hit, [0, 0, 0], W, L, R)
    }
    out.put(hut, on(149.25, 127.2, -0.02), 0.08)
    // a lid of concrete beside the path
    box(m, on(121.45, 130.25, -0.1), 0.95, 0.95, 0.15, 0.3, { mat: 'concrete', tint: '#a9a699' })

    // ---- where cars cross the pavement the kerb is laid flat: a wedge of the same grey pavers leads up to it
    const PAVERS: Paint = { mat: 'paving-red', tint: '#938a80' },
      // built along the kerb and then turned, so that its pavers lie like those of the strip
      wedge = (a: V2, b: V2) => {
        const L = far(a, b),
          [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
          foot = groundAt(...a),
          // s metres along the kerb, d metres out into the street
          at = (s: number, d: number, up: number): V3 => [s, -d, groundAt(a[0] + ux * s + uy * d, a[1] + uy * s - ux * d) - foot + up],
          [LOW, TOP] = [-0.052, 0.078],
          part = new Part()
        for (const t of [part.m, part.hit]) {
          t.paint(PAVERS)
          t.face([at(0, 0.85, LOW), at(L, 0.85, LOW), at(L, -0.16, TOP), at(0, -0.16, TOP)])
          t.face([at(-0.9, 0, LOW), at(0, 0.85, LOW), at(0, -0.16, TOP)])
          t.face([at(L, 0.85, LOW), at(L + 0.9, 0, LOW), at(L, -0.16, TOP)])
        }
        out.put(part, on(...a), angle(a, b))
      }
    wedge([77.05, 136.74], [82.9, 138.75])
    wedge([199.9, 186.77], [206.4, 190.09])

    // ---- three mirrors for those who turn out of the yards opposite: one on a lamp, two on wooden poles
    const mirror = new Part()
    box(mirror.m, [0, 0, -0.48], 1.12, 0.05, 0.96, 0, { mat: 'paint', tint: '#a9adab' }, true)
    for (let i = 0; i < 9; i++) for (const z of [-0.44, 0.44]) box(mirror.m, [-0.5 + i * 0.125, -0.028, z - 0.03], 0.062, 0.006, 0.06, 0, i % 2 ? RED : WHITE) // prettier-ignore
    for (let i = 0; i < 7; i++) for (const x of [-0.525, 0.525]) box(mirror.m, [x, -0.028, -0.4 + i * 0.125 - 0.031], 0.06, 0.006, 0.062, 0, i % 2 ? WHITE : RED) // prettier-ignore
    // what a mirror over a yard shows: trees, a strip of sky above them, the street below
    for (const [z0, z1, tint] of [[-0.4, -0.27, '#565a59'], [-0.27, 0.22, '#37413a'], [0.22, 0.4, '#8c9da6']] as const) box(mirror.m, [0, -0.03, z0], 0.98, 0.006, z1 - z0, 0, { mat: 'paint', tint }) // prettier-ignore
    for (const s of [1, -1]) tube(mirror.m, [[-0.5 * s, 0.045, -0.42], [0.5 * s, 0.045, 0.42]], 0.018, 5, CUBE) // prettier-ignore
    const lampAt = on(212.4, 176.4, 2.57)
    out.put(mirror, [lampAt[0] - 0.1, lampAt[1] + 0.04, lampAt[2]], facing(290))
    const pole2 = new Part()
    tube(pole2.m, [[0, 0, -0.3], [0.05, 0, 4.05]], 0.055, 8, { mat: 'plain', tint: '#655a4a' }, true) // prettier-ignore
    box(pole2.hit, [0, 0, 0], 0.14, 0.14, 2.5)
    for (const [x, y, b] of [
      [206.2, 171.8, 28],
      [122.7, 138.9, 24],
    ]) {
      // prettier-ignore
      const at = on(x, y)
      out.put(pole2, at)
      out.put(mirror, [at[0] + Math.sin((b * Math.PI) / 180) * 0.1, at[1] + Math.cos((b * Math.PI) / 180) * 0.1, at[2] + 3.42], facing(b))
    }
    return out
  },
})
