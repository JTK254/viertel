// Prinzipalmarkt 27, the corner house at Michaelisplatz: yellow sandstone whose stones all differ in colour, a net of flat strings
// and strips over both walls, bundles of ribs between the windows, a stepped gable under dark sheet metal, and an arcade on stout
// round columns that goes round the corner. This is the whole house, front and body.
//
// Measured on three photos whose cameras were solved together (1816, 1817, Fitti 5). They agree to about 2 cm on the front and
// 5 cm on the side; 6854 shows the side from close by, 0233 the gable.
import { arc } from '../../../../../kit/arcade.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { back, F, lampOf, PIPE, site } from './markt-parts.ts'
import {
  archLine,
  BAND,
  beside,
  type Bow,
  cartoucheOf,
  clockShop,
  column,
  DEEP,
  flat,
  FOOT,
  glaze,
  HEAD,
  jamb,
  level,
  panels,
  patches,
  PLAIN,
  PROUD,
  rect,
  ring,
  type Row,
  shade,
  shieldsOf,
  SHEET,
  slab,
  spot,
  squareOf,
  type Stone,
  strip,
  t,
  THIN,
  vitrine,
  W,
  WALL,
  windowOf,
  wordOf,
} from './prinzipalmarkt-27-teile.ts'

type Pair = readonly [number, number]
const L = 6.79,
  /** Where the shop begins, behind the passage, and the ceiling of the passage. */ D = 3.35,
  TOP = 4.28,
  /** Thickness of the gable. */ T = 0.38,
  /** The side to Michaelisplatz as a sheet of paper, from the corner on the left to the neighbour on the right. */
  N = new Face([L, 0, 0], [0.9923, -0.1238, 0]),
  NL = 10.984,
  /** The gable wall ends here on that side, and the eaves begin. */ REAR = T / 0.9923,
  /** The corner is not quite square: a string of thickness p has to run on by this much of p to meet its like round the corner. */ MEET =
    0.883 * PROUD,
  BOWS: readonly Bow[] = [
    { c: 1.6, r: 1.265, v: 2.54 },
    { c: 4.83, r: 1.265, v: 2.54 },
  ],
  SIDE: Bow = { c: 1.8, r: 1.1775, v: 2.65 },
  // ---- windows: axes, sills, heights, rows of glass
  AX = [1.794, 3.405, 5.01] as const,
  NX = [1.864, 4.345, 6.8, 9.29] as const,
  TALL: readonly Row[] = [
    [0.12, 1.25, 5],
    [1.435, 2.325, 4],
  ],
  LOW: readonly Row[] = [[0.115, 1.665, 7]],
  FLOORS = [
    [5.735, 2.482, TALL],
    [9.47, 1.83, LOW],
    [12.58, 1.84, LOW],
  ] as const,
  ATTIC = [15.4, 1.81, [[0.115, 1.65, 7]] as readonly Row[]] as const,
  SHOWS = [
    [3.785, 6.57, 0.2],
    [7.22, 10.07, 0.33],
  ] as const,
  HIGH = 3.05,
  // ---- strings [from, to], strips and ribs
  S: readonly Pair[] = [
    [4.998, 5.1],
    [8.72, 8.83],
    [11.82, 11.93],
    [14.93, 15.04],
    [17.46, 17.57],
    [19.98, 20.05],
  ],
  STRIPS: readonly Pair[] = [
    [2.54, 2.65],
    [4.14, 4.265],
  ],
  RIBS: readonly (readonly Pair[])[] = [
    [
      [0.3, 0.44],
      [0.485, 0.625],
      [0.685, 0.825],
      [0.9, 1.035],
    ],
    [
      [5.725, 5.85],
      [5.925, 6.06],
      [6.125, 6.26],
      [6.325, 6.475],
    ],
  ],
  /** Between these heights the ribs of the front are one flat stone with a sunk square in it. */ TABLETS: readonly Pair[] = [
    [8.475, 9.09],
    [11.584, 12.205],
  ],
  SQUARES = [
    [0.675, 8.79],
    [0.675, 11.895],
    [6.108, 8.79],
    [6.108, 11.895],
  ] as const,
  [SQW, SQH] = [0.487, 0.415],
  NRIBS: readonly (readonly Pair[])[] = [
    [
      [0.33, 0.455],
      [0.54, 0.645],
      [0.735, 0.86],
    ],
    [
      [2.81, 2.93],
      [3.02, 3.13],
      [3.22, 3.34],
    ],
    [
      [5.3, 5.42],
      [5.5, 5.61],
      [5.7, 5.82],
    ],
    [
      [7.77, 7.89],
      [7.955, 8.06],
      [8.13, 8.25],
    ],
    [
      [10.25, 10.37],
      [10.45, 10.555],
      [10.64, 10.76],
    ],
  ],
  // ---- steps of the gable: left and right edge, from, to
  STEPS = [
    [1.09, 5.71, 15.05, 17.57],
    [2.08, 4.76, 17.57, 20.05],
  ] as const,
  RIDGE: readonly [V3, V3] = [
    [3.42, T, 19.4],
    [4.16, 11.29, 19.62],
  ],
  // ---- colours
  /** The sides of the steps are stained by soot and rain, with single paler stones between. */ WET: Stone = { ...WALL, tint: '#7f6a55' },
  DRY: readonly string[] = ['#a08a6c', '#9a7f64', '#8f7a62'],
  /** Whitewash that has gone grey; the light in here is yellow from the walls outside. */ PASSAGE: Stone = {
    mat: 'plaster',
    tint: '#c9bdb1',
  },
  /** Darker and browner than the roofs around. */ TILE: Stone = { mat: 'roof-tile', tint: '#6e4134' },
  /** On the side to the square the strings hold the soot, most of all the one under the eaves. */ DULL: Stone = {
    ...BAND,
    tint: '#81765f',
  },
  SOOT: Stone = { ...BAND, tint: '#5f574a' },
  GUTTER: Stone = { mat: 'paint', tint: '#2f3b3c' },
  LEAD: Stone = { mat: 'paint', tint: '#454b52' },
  PATINA: Stone = { mat: 'copper', tint: '#6f9d8c' },
  /** Verdigris on the gutter. */ GREEN: readonly string[] = ['#4d7566', '#3d5c53', '#5c8571'],
  BRASS: Stone = { mat: 'metal', tint: '#a39474' },
  ALU: Stone = { mat: 'paint', tint: '#9f9b91' },
  COPPER: Stone = { mat: 'paint', tint: '#9a6a3f' },
  BRONZE: Stone = { mat: 'paint', tint: '#3c4442' },
  PLATE: Stone = { mat: 'paint', tint: '#454b50' }

const hole = (u: number, v: number, h: number) => rect(u - W / 2, v, u + W / 2, v + h),
  last = <X>(l: readonly X[]): X => l[l.length - 1],
  mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]

// ---- the passage -------------------------------------------------------------------------------------------
function passage(out: Part, bows: V2[][], side: V2[], fine: boolean) {
  const m = out.m,
    end = N.at(D / 0.9923 + 0.02, TOP),
    lid: V3[] = [[0, 0, TOP], [0, D + 0.02, TOP], end, [L, 0, TOP]]
  m.wear = 0.3 // dry, and painted now and then
  m.face(lid, PASSAGE)
  out.hit.face(lid)
  // hidden skins above it: the sun would shine through the edge between ceiling and shop
  if (fine)
    for (const e of [0.12, 0.32])
      m.face(
        [
          [0, 0.05, TOP + e],
          [0, D + 0.4, TOP + e],
          [end[0], D + 0.4, TOP + e],
          [L, 0.05, TOP + e],
        ],
        PASSAGE,
      )
  // the inner sides of both walls; they meet at u 6.172
  const inner: V2[] = [
      [0, HEAD],
      ...bows.flatMap((l): V2[] => [[l[0][0], HEAD], ...l, [last(l)[0], HEAD]]),
      [6.172, HEAD],
      [6.172, TOP],
      [0, TOP],
    ],
    beyond: V2[] = [[0.618, HEAD], [side[0][0], HEAD], ...side, [last(side)[0], -DEEP], [3.31, -DEEP], [3.31, TOP], [0.618, TOP]]
  m.face(flat(inner, F, -t).reverse(), PASSAGE)
  m.face(flat(beyond, N, -t).reverse(), PASSAGE)
  // half of the arch to the neighbour, on the line of its other half
  const k = 0.17,
    f = new Face([k, 0, 0], [1, 0, 0]),
    [a, b, v] = [0.95, 3.12, 2.02],
    l = arc('round', a, b, v, (b - a) / 2, fine ? 14 : 6).reverse()
  m.face(flat([[0, v], ...l, [D, v], [D, TOP], [0, TOP]], f), PASSAGE)
  for (let i = 0; i + 1 < l.length; i++) m.face([f.at(...l[i], 0), f.at(...l[i], -k), f.at(...l[i + 1], -k), f.at(...l[i + 1], 0)])
  box(m, [k / 2, (b + D) / 2, -DEEP], k, D - b, v + DEEP, 0, PASSAGE)
  box(out.hit, [k / 2, (b + D) / 2, -DEEP], k, D - b, v + DEEP, 0, 'plain')

  clockShop(
    out,
    {
      at: D,
      from: 0.36,
      to: 6.33,
      wide: 6.51,
      top: TOP,
      wall: { ...PASSAGE, tint: '#ab9d83' },
      metal: { mat: 'paint', tint: '#35332f' },
      band: ALU,
      door: [3.5, 5],
    },
    fine,
  )
  m.wear = 1
  if (fine) out.signs.push({ text: 'UHRWERK', at: [4.25, D - 0.1, 2.71], bearing: 180, w: 0.95, h: 0.12, kind: 'letters', fg: '#3a3733' })
}

// ---- what the arches stand on --------------------------------------------------------------------------------
function supports(out: Part, fine: boolean) {
  const m = out.m,
    COLUMNS = [
      [3.218, 0.336],
      [6.453, 0.347],
    ] as const,
    // the slab on the corner follows both walls
    corner: V2[] = [
      [6.01, -0.105],
      [L + 0.0876, -0.105],
      [L + 0.199, 0.79],
      [6.01, 0.79],
    ],
    middle: V2[] = [
      [2.784, -0.11],
      [3.654, -0.11],
      [3.654, 0.8],
      [2.784, 0.8],
    ],
    // at the party wall No 26 has built half a pier with eight sides; this is the other half, up to the heights of this house
    half: V2[] = [
      [0, 0],
      [0.1, 0],
      [0.36, 0.29],
      [0.36, 0.59],
      [0.1, 0.88],
      [0, 0.88],
    ],
    prism = (q: readonly V2[], z0: number, z1: number, p: Stone) => {
      m.paint(p)
      for (let i = 0; i + 1 < q.length; i++)
        m.face([
          [...q[i], z0],
          [...q[i + 1], z0],
          [...q[i + 1], z1],
          [...q[i], z1],
        ])
      m.face(q.map(c => [...c, z1] as V3))
    }
  for (const [u, y] of COLUMNS) {
    box(out.hit, [u, y, -DEEP], 0.66, 0.66, HEAD + DEEP, 0, 'plain')
    if (fine) column(m, u, y, [0.99, 1.49])
    else
      lathe(
        m,
        [u, y, 0],
        [
          [0.33, -DEEP],
          [0.33, 1.95],
        ],
        8,
        { ...PLAIN, k: 0.93 },
      )
  }
  box(out.hit, [0.18, 0.44, -DEEP], 0.36, 0.88, HEAD + DEEP, 0, 'plain')
  prism(half, -DEEP, 1.95, { ...PLAIN, k: 0.93 })
  if (fine)
    prism(
      [
        [0, -0.06],
        [0.125, -0.06],
        [0.38, 0.265],
        [0.38, 0.615],
        [0.125, 0.94],
        [0, 0.94],
      ],
      -DEEP,
      0.12,
      { ...PLAIN, k: 0.8 },
    )
  slab(m, middle)
  slab(m, corner)
  slab(
    m,
    [
      [0, -0.08],
      [0.4, -0.08],
      [0.4, 0.96],
      [0, 0.96],
    ],
    [
      [0, -0.025],
      [0.345, -0.025],
      [0.345, 0.905],
      [0, 0.905],
    ],
  )
}

// ---- the two walls --------------------------------------------------------------------------------------------
function walls(out: Part, bows: V2[][], side: V2[], fine: boolean) {
  const m = out.m,
    /** Edge of the wall along an arch: behind its stones, then down its feet to the slab. */
    foot = (l: V2[]): V2[] => [[l[0][0], HEAD], ...(fine ? [l[0], ...beside(l, 0.12), last(l)] : l), [last(l)[0], HEAD]],
    [low, mid] = STEPS,
    front: V2[] = [
      [0, HEAD],
      ...bows.flatMap(foot),
      [L, HEAD],
      [L, low[2]],
      [low[1], low[2]],
      [low[1], low[3]],
      [mid[1], mid[2]],
      [mid[1], mid[3]],
      [mid[0], mid[3]],
      [mid[0], mid[2]],
      [low[0], low[3]],
      [low[0], low[2]],
      [0, low[2]],
    ],
    long: V2[] = [
      [0, HEAD],
      ...foot(side).slice(0, -1),
      [last(side)[0], -DEEP],
      [NL, -DEEP],
      [NL, 12.16],
      [REAR, 12.16],
      [REAR, low[2]],
      [0, low[2]],
    ],
    cut = (l: V2[][], f: Face) => (fine ? l.map(q => flat(q, f)) : [])
  m.face(
    flat(front, F),
    WALL,
    cut(
      [
        ...FLOORS.flatMap(([v, h]) => AX.map(u => hole(u, v, h))),
        hole(AX[1] + 0.01, ATTIC[0], ATTIC[1]),
        ...SQUARES.map(([u, v]) => rect(u - SQW / 2, v - SQH / 2, u + SQW / 2, v + SQH / 2)),
      ],
      F,
    ),
  )
  m.face(
    flat(long, N),
    WALL,
    cut([...FLOORS.slice(0, 2).flatMap(([v, h]) => NX.map(u => hole(u, v, h))), ...SHOWS.map(([a, b, v]) => rect(a, v, b, HIGH))], N),
  )
  out.hit.face(flat(front, F))
  out.hit.face(flat(long, N))
  // windows
  FLOORS.forEach(([v, h, rows], i) => {
    const win = windowOf(h, rows, fine, true, true),
      plain = windowOf(h, rows, fine)
    for (const u of AX) {
      out.on(F, win, u, v)
      if (fine) glaze(out, F, u, v, rows, `f${i}${u}`)
    }
    if (i < 2)
      for (const u of NX) {
        out.on(N, plain, u, v)
        if (fine) glaze(out, N, u, v, rows, `n${i}${u}`)
      }
  })
  out.on(F, windowOf(ATTIC[1], ATTIC[2], fine, true), AX[1] + 0.01, ATTIC[0])
  if (fine) glaze(out, F, AX[1] + 0.01, ATTIC[0], ATTIC[2], 'giebel')
  for (const [i, [a, b, v]] of SHOWS.entries())
    if (fine) out.on(N, vitrine(b - a, v, HIGH, BRASS, i + 1), a, 0)
    else
      out.panes.add(
        N,
        a,
        v,
        b,
        HIGH,
        0.02,
        {
          w: b - a,
          h: HIGH - v,
          sill: 0,
          sashes: 1,
          transom: 0,
          bars: [1, 1],
          frame: '#6d675b',
          fw: 0.06,
          deep: 0.1,
          arch: 0,
          room: 'shop',
        },
        0.4,
      )
  // from afar the arches only need their undersides
  if (!fine) {
    m.paint(PLAIN)
    for (const [f, l, z] of [
      [F, bows[0], HEAD],
      [F, bows[1], HEAD],
      [N, side, -DEEP],
    ] as const) {
      const line: V2[] = [[l[0][0], HEAD], ...l.slice(1, -1), [last(l)[0], z]]
      line.slice(1).forEach((q, i) => m.face([f.at(...line[i], 0), f.at(...line[i], -t), f.at(...q, -t), f.at(...q, 0)]))
    }
    return
  }
  // The house is hollow, and in the game only what looks away from the sun throws a shadow, and only from a hand's breadth on. The sun stands
  // 4 degrees behind the side wall: it would come through the front and the roof and light every edge there. These hidden sheets stop it.
  N.panel(m, 0.05, 3.95, 3.2, 12.1, -0.2, WET)
  N.panel(m, 3.2, 3.5, NL - 0.05, 12.7, -0.2, WET)
  N.panel(m, REAR + 0.05, 11.7, NL - 0.05, 12.48, -0.03, WET)
  new Face([L, 0.012, 0], [0, 1, 0]).panel(m, 0, 3.95, 1, 14.9, 0, WET)
  bows.forEach((l, i) => ring(m, F, l, 0.215, `f${i}`))
  ring(m, N, side, 0.215, 'n')
  // the square stones they stand on, and the pier at the end of the passage
  const [a, b] = BOWS.map(q => [q.c - q.r, q.c + q.r]),
    n = [SIDE.c - SIDE.r, SIDE.c + SIDE.r]
  panels(
    m,
    F,
    [
      [0, HEAD, a[0], FOOT],
      [a[1], HEAD, 3.24, FOOT],
      [3.24, HEAD, b[0], FOOT],
      [b[1], HEAD, L, FOOT],
    ],
    'f',
  )
  panels(m, N, [[0, HEAD, n[0], FOOT]], 'n')
  m.paint({ ...PLAIN, k: 0.95 })
  for (const [u, s] of [
    [a[0], 1],
    [a[1], -1],
    [b[0], 1],
    [b[1], -1],
  ] as const)
    jamb(m, F, u, HEAD, FOOT, s)
  jamb(m, N, n[0], HEAD, FOOT, 1)
  jamb(m, N, n[1], -DEEP, FOOT, -1, 0)
}

// ---- strings, strips and ribs: all in one plane, a finger's length before the wall ---------------------------------
function relief(out: Part, fine: boolean) {
  const m = out.m,
    bar = (f: Face, [u0, u1]: Pair, v0: number, v1: number) =>
      fine ? strip(m, f, u0, u1, v0, v1) : f.panel(m, u0, v0, u1, v1, PROUD, BAND),
    band = (f: Face, u0: number, u1: number, [v0, v1]: Pair, ends: readonly [boolean, boolean] = [false, false], p = BAND) =>
      fine ? level(m, f, u0, u1, v0, v1, PROUD, ends, p) : f.panel(m, u0, v0, u1, v1, PROUD, p),
    [a, b] = STRIPS,
    R = L + MEET
  for (const q of STRIPS) bar(F, q, S[0][1], S[5][0])
  for (const l of RIBS)
    for (const q of l)
      if (fine)
        for (const [v0, v1] of [
          [S[0][1], TABLETS[0][0]],
          [TABLETS[0][1], TABLETS[1][0]],
          [TABLETS[1][1], S[3][0]],
        ])
          bar(F, q, v0, v1)
      else bar(F, q, S[0][1], S[3][0])
  for (const l of NRIBS)
    for (const q of l)
      for (const i of [0, 1])
        if (fine) strip(m, N, q[0], q[1], S[i][1], S[i + 1][0], PROUD, BAND, 0.5)
        else bar(N, q, S[i][1], S[i + 1][0])
  band(F, 0, R, S[0], [true, false])
  for (const s of [S[1], S[2]]) {
    band(F, 0, RIBS[0][0][0], s, [true, false])
    for (const [u0, u1] of [
      [RIBS[0][3][1], a[0]],
      [a[1], b[0]],
      [b[1], RIBS[1][0][0]],
      [RIBS[1][3][1], R],
    ])
      band(F, u0, u1, s)
  }
  for (const [u0, u1] of [
    [-PROUD, a[0]],
    [a[1], b[0]],
    [b[1], R],
  ])
    band(F, u0, u1, S[3])
  for (const [u0, u1] of [
    [STEPS[0][0] - PROUD, a[0]],
    [a[1], b[0]],
    [b[1], STEPS[0][1] + PROUD],
  ])
    band(F, u0, u1, S[4])
  band(F, STEPS[1][0] - PROUD, STEPS[1][1] + PROUD, S[5])
  for (const [i, s] of S.slice(0, 3).entries()) band(N, -MEET, NL, s, [false, true], i < 2 ? DULL : SOOT)
  if (!fine) return
  // Shade: the sun stands to the left of the front, 37° high. The side to the square never sees it and only has dark corners.
  const [down, over, side] = [0.052, 0.038, 0.017]
  for (const [i, s] of S.entries()) {
    const step = i < 4 ? null : STEPS[i - 4]
    shade(m, F, step ? step[0] : 0, s[0] - down, step ? step[1] : L, s[0], 0.52)
    if (i < 3) shade(m, N, 0, s[0] - 0.024, NL, s[0], 0.66)
  }
  for (const q of STRIPS) shade(m, F, q[1], S[0][1], q[1] + over, S[5][0] - down, 0.52)
  for (const l of RIBS)
    l.forEach((q, i) => {
      if (l[i + 1]) shade(m, F, q[1] + over, S[0][1], l[i + 1][0], S[3][0] - down, 0.74)
      shade(m, F, q[1], S[0][1], q[1] + over, S[3][0] - down, 0.48)
    })
  for (const l of NRIBS)
    l.forEach((q, i) => {
      if (l[i + 1]) shade(m, N, q[1] + side, S[0][1], l[i + 1][0] - side, S[2][0] - 0.024, 0.88)
      shade(m, N, q[0] - side, S[0][1], q[0], S[2][0] - 0.024, 0.6)
      shade(m, N, q[1], S[0][1], q[1] + side, S[2][0] - 0.024, 0.6)
    })
  // the flat stones between the ribs, each with a sunk square
  for (const l of RIBS)
    for (const [v0, v1] of TABLETS) {
      const q = rect(l[0][0], v0, l[3][1], v1),
        [u, v] = SQUARES.find(c => Math.abs(c[0] - (l[0][0] + l[3][1]) / 2) < 0.1 && c[1] > v0 && c[1] < v1)!
      m.face(flat(q, F, PROUD), { ...BAND, k: 0.98 }, [flat(rect(u - SQW / 2, v - SQH / 2, u + SQW / 2, v + SQH / 2), F, PROUD)])
      q.forEach((c, i) => m.face([F.at(...c, 0), F.at(...q[(i + 1) % 4], 0), F.at(...q[(i + 1) % 4], PROUD), F.at(...c, PROUD)]))
    }
  const leaf = [squareOf(SQW, SQH, 1), squareOf(SQW, SQH, -1)]
  SQUARES.forEach(([u, v], i) => out.on(F, leaf[(i + (i > 1 ? 1 : 0)) % 2], u, v))
}

/** Free pieces of wall round a window, for the uneven stones. */
const around = (u0: number, u1: number, v0: number, v1: number, u: number, v: number, h: number) =>
  [
    [u0, v0, u - W / 2, v1],
    [u + W / 2, v0, u1, v1],
    [u - W / 2, v0, u + W / 2, v - 0.1],
    [u - W / 2, v + h, u + W / 2, v1],
  ] as const
function stones(m: Mesh) {
  const near =
      (bows: readonly Bow[], over: number) =>
      ([u0, v0, u1, v1]: readonly number[]) =>
        bows.some(b => Math.hypot(Math.max(u0 - b.c, b.c - u1, 0), Math.max(v0 - b.v, 0)) < b.r + over),
    [a, b] = STRIPS,
    fields: Pair[] = [
      [RIBS[0][3][1], a[0]],
      [a[1], b[0]],
      [b[1], RIBS[1][0][0]],
    ],
    gaps = NRIBS.map(l => [l[0][0], l[2][1]] as Pair)
  const e = THIN * 0.883
  patches(m, F, [[0, FOOT, L + e, S[0][0]]], 'f', 0.38, near(BOWS, 0.215))
  FLOORS.forEach(([v, h], i) => {
    const [v0, v1] = [S[i][1], S[i + 1][0]]
    patches(
      m,
      F,
      [[0, v0, RIBS[0][0][0], v1], [RIBS[1][3][1], v0, L + e, v1], ...fields.flatMap(([u0, u1], k) => around(u0, u1, v0, v1, AX[k], v, h))],
      'f',
      0.38,
    )
    if (i < 2)
      patches(
        m,
        N,
        [[-e, v0, gaps[0][0], v1], [gaps[4][1], v0, NL, v1], ...NX.flatMap((u, k) => around(gaps[k][1], gaps[k + 1][0], v0, v1, u, v, h))],
        'n',
        0.38,
      )
  })
  patches(
    m,
    F,
    [
      [STEPS[0][0], S[3][1], a[0], S[4][0]],
      [b[1], S[3][1], STEPS[0][1], S[4][0]],
      ...around(a[1], b[0], S[3][1], S[4][0], AX[1] + 0.01, ATTIC[0], ATTIC[1]),
    ],
    'f',
    0.38,
  )
  patches(
    m,
    F,
    [
      [STEPS[1][0], S[4][1], a[0], S[5][0]],
      [a[1], S[4][1], b[0], S[5][0]],
      [b[1], S[4][1], STEPS[1][1], S[5][0]],
    ],
    'f',
    0.36,
  )
  patches(
    m,
    N,
    [
      [-e, HIGH, NL, S[0][0]],
      [-e, FOOT, 0.4, HIGH],
      [SIDE.c + SIDE.r + 0.215, -DEEP, SHOWS[0][0], HIGH],
      [SHOWS[0][1], -DEEP, SHOWS[1][0], HIGH],
      [SHOWS[1][1], -DEEP, NL, HIGH],
    ],
    'n',
    0.38,
    near([SIDE], 0.215),
  )
}

// ---- the gable --------------------------------------------------------------------------------------------------
/** Dark sheet metal on a step. `q` is its outline from above. */
function cover(m: Mesh, q: readonly V2[], v: number, h = 0.036) {
  m.paint(SHEET)
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length]
    m.face([
      [...a, v],
      [...b, v],
      [...b, v + h],
      [...a, v + h],
    ])
  })
  m.face(q.map(c => [...c, v + h] as V3))
  m.face(q.map(c => [...c, v] as V3).reverse())
}
function gable(out: Part, fine: boolean) {
  const m = out.m,
    [low, mid] = STEPS,
    far = L + 0.1247 * T,
    south = (x: number) => new Face([x, T, 0], [-1, 0, 0]),
    north = (x: number) => new Face([x, 0, 0], [1, 0, 0])
  south(0).panel(m, 0, 8, T, low[2], 0, WET)
  for (const [l, r, v0, v1] of STEPS)
    for (const f of [south(l), north(r)]) {
      f.panel(m, 0, v0, T, v1, 0, WET)
      if (fine) patches(m, f, [[0, v0, T, v1]], `stufe${l}`, 0.45, undefined, DRY)
    }
  if (fine) {
    patches(m, south(0), [[0, 11, T, low[2]]], 'stufe', 0.45, undefined, DRY)
    N.panel(m, 0, 12.32, REAR, S[3][0], THIN, WET)
    patches(m, new Face(N.at(0, 0, THIN), N.n), [[0, 12.32, REAR, S[3][0]]], 'schulter', 0.45, undefined, DRY)
  }
  back(
    m,
    [
      [0, 11.8],
      [far, 11.8],
      [far, low[2]],
      [low[1], low[2]],
      [low[1], low[3]],
      [mid[1], mid[2]],
      [mid[1], mid[3]],
      [mid[0], mid[3]],
      [mid[0], mid[2]],
      [low[0], low[3]],
      [low[0], low[2]],
      [0, low[2]],
    ],
    T,
    WALL,
  )
  // the covers reach over the wall on all free sides
  const e = 0.062,
    plan = (u0: number, u1: number): V2[] => [
      [u0, -e],
      [u1, -e],
      [u1, T + e],
      [u0, T + e],
    ]
  cover(m, plan(0, low[0]), low[2])
  cover(
    m,
    [
      [low[1], -e],
      [L + 0.055, -e],
      [L + 0.118, T + e],
      [low[1], T + e],
    ],
    low[2],
  )
  cover(m, plan(low[0] - e, mid[0]), low[3])
  cover(m, plan(mid[1], low[1] + e), low[3])
  cover(m, plan(mid[0] - e, mid[1] + e), mid[3])
  // hidden tops of the wall: the game looks for them to know that something hangs over the passage (kit/columns.ts)
  for (const [u0, u1, v] of [
    [0, low[0], low[2]],
    [low[0], mid[0], low[3]],
    [mid[0], mid[1], mid[3]],
    [mid[1], low[1], low[3]],
    [low[1], L, low[2]],
  ])
    m.face(
      [
        [u0, 0.01, v - 0.01],
        [u1, 0.01, v - 0.01],
        [u1, T - 0.01, v - 0.01],
        [u0, T - 0.01, v - 0.01],
      ],
      WET,
    )
  if (!fine) return
  // the strings run round the edges
  level(m, south(0), 0, T + PROUD, ...S[3])
  level(m, N, -MEET, REAR, ...S[3], PROUD, [false, true])
  STEPS.forEach(([l, r], i) => {
    level(m, south(l), 0, T + PROUD, ...S[4 + i])
    level(m, north(r), -PROUD, T, ...S[4 + i])
  })
  // blank shields, and scrolls round a blank one, for arms and a carving of unknown makers
  out.on(F, shieldsOf(1), 1.65, 16.35)
  out.on(F, shieldsOf(-1), 5.16, 16.35)
  out.on(F, cartoucheOf(), 3.395, 18.8)
  // copper ball with a spike
  const at: V3 = [3.4, 0.19, 0],
    ball = Array.from({ length: 7 }, (_, i): V2 => [
      Math.max(0.02, 0.125 * Math.sin((i / 6) * Math.PI)),
      20.58 - 0.125 * Math.cos((i / 6) * Math.PI),
    ])
  lathe(
    m,
    at,
    [
      [0.05, 20.1],
      [0.03, 20.2],
      [0.025, 20.46],
    ],
    8,
    SHEET,
  )
  lathe(m, at, ball, 12, PATINA)
  lathe(
    m,
    at,
    [
      [0.028, 20.7],
      [0.02, 21.2],
      [0.003, 21.92],
    ],
    6,
    SHEET,
  )
}

// ---- eaves, roof and the walls behind ------------------------------------------------------------------------------
/** One slope of the roof. Eaves and ridge are not quite parallel, so the tiles lie on a slightly bent sheet. `low` and `high` run from left to right as seen from outside. */
function slope(m: Mesh, low: readonly [V3, V3], high: readonly [V3, V3], fine: boolean) {
  const n = fine ? 6 : 1,
    sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    along = sub(low[1], low[0]),
    len = Math.hypot(...along)
  m.paint(TILE)
  m.sheet(2, n + 1, (r, c) => {
    const [a, b] = [mix(low[0], low[1], c / n), mix(high[0], high[1], c / n)],
      up = sub(b, a),
      q: V3 = [along[1] * up[2] - along[2] * up[1], along[2] * up[0] - along[0] * up[2], along[0] * up[1] - along[1] * up[0]],
      l = Math.hypot(...q)
    return { p: r ? b : a, n: [q[0] / l, q[1] / l, q[2] / l], u: (len * c) / n, v: r ? Math.hypot(...up) : 0 }
  })
}
function roof(out: Part, fine: boolean) {
  const m = out.m,
    e = 12.27,
    [r0, r1] = RIDGE
  slope(m, [N.at(REAR, e, 0.1), N.at(NL, e, 0.1)], [r0, r1], fine)
  slope(
    m,
    [
      [0.16, 11.7, 12.3],
      [0, T, 12.3],
    ],
    [r1, r0],
    fine,
  )
  // the party wall to No 26 and the wall at the back
  m.face(
    [
      [0.16, 11.7, 5],
      [0, T, 5],
      [0, T, 12.3],
      [0.16, 11.7, 12.3],
    ],
    WET,
  )
  m.face([N.at(NL, -DEEP), [0.16, 11.7, -DEEP], [0.16, 11.7, 12.3], r1, N.at(NL, e, 0.1), N.at(NL, 12.16)], {
    mat: 'plaster',
    tint: '#9c9080',
  })
  N.block(m, REAR, S[2][1], NL, 12.13, 0, fine ? 0.045 : 0.07, { ...BAND, tint: fine ? '#6b5d49' : '#94876e' })
  N.block(m, REAR, 12.13, NL, 12.3, 0, 0.18, GUTTER)
  // the end of the roof over the gutter
  m.face([N.at(REAR, e, 0), N.at(REAR, e, 0.1), N.at(REAR, e + 0.21, 0)], LEAD)
  if (!fine) return
  // Hidden under the slope to the square, for the same reason as the sheets in the walls. The second one looks up: without it the game takes the house for empty (kit/columns.ts).
  const under = (d: number) => [N.at(REAR, e, 0.04), N.at(NL - 0.04, e, 0.04), r1, r0].map((q): V3 => [q[0], q[1], q[2] - d])
  m.face(under(0.28).reverse(), WET)
  m.face(under(0.36), WET)
  // small light blocks in the shade below the uppermost stone
  const r = random('traufe')
  N.block(m, REAR, 12.0, NL, 12.13, 0, 0.09, { ...BAND, tint: '#b3a896' })
  for (let s = REAR + 0.1; s < NL - 0.1; s += 0.21)
    N.block(m, s, S[2][1], s + 0.13, 12.0, 0.045, 0.078, { ...PLAIN, tint: r.pick(['#b9ab88', '#b8a37a', '#bbb196', '#b3966a']) })
  // gutter: a bright rim, joints every two metres, green where water stands
  N.block(m, REAR, 12.285, NL, 12.308, 0.165, 0.19, { ...PATINA, tint: '#93987c' })
  for (let s = REAR + 1.1; s < NL; s += 1.95) {
    N.block(m, s, 12.13, s + 0.05, 12.285, 0.17, 0.186, { ...PATINA, k: 0.75 })
    for (const e of [r.range(-0.95, -0.5), r.range(0.1, 0.5)]) {
      const [v0, v1, w] = [r.range(12.14, 12.2), r.range(12.24, 12.28), r.range(0.25, 0.6)]
      m.face(
        [
          N.at(s + e, v0, 0.182),
          N.at(s + e + w * 0.8, v0 + 0.01, 0.182),
          N.at(s + e + w, v1, 0.182),
          N.at(s + e + w * 0.15, v1 - 0.01, 0.182),
        ],
        { ...PATINA, tint: r.pick(GREEN) },
      )
    }
  }
  // snow guard of bare copper before the lowest tiles: two rails, rungs, a stay every metre
  const d = 0.135
  for (const v of [12.35, 12.57]) N.block(m, 0.75, v, NL - 0.05, v + 0.014, d - 0.014, d, COPPER)
  m.paint(COPPER)
  for (let s = 0.75; s < NL - 0.1; s += 0.146) N.panel(m, s, 12.36, s + 0.011, 12.57, d - 0.004)
  for (let s = 0.9; s < NL; s += 1.12) N.block(m, s, 12.3, s + 0.022, 12.62, d - 0.03, d + 0.004)
  tube(
    m,
    [
      [r0[0], r0[1], r0[2] + 0.02],
      [r1[0], r1[1], r1[2] + 0.02],
    ],
    0.1,
    6,
    { ...TILE, k: 0.88 },
    true,
  )
  // lead in the corner between the tiles and the gable
  for (const [low, high] of [
    [
      [N.at(REAR, e, 0.1), N.at(NL, e, 0.1)],
      [r0, r1],
    ],
    [
      [
        [0, T, 12.3],
        [0.16, 11.7, 12.3],
      ],
      [r0, r1],
    ],
  ] as [V3[], V3[]][]) {
    const lift = (q: V3): V3 => [q[0] + (low[0][0] > 1 ? 0.018 : -0.018), q[1], q[2] + 0.009],
      l = [low[0], mix(low[0], low[1], 0.02), mix(high[0], high[1], 0.02), high[0]].map(lift)
    m.face(low[0][0] > 1 ? l : l.reverse(), LEAD)
  }
  // a chimney behind the end of the ridge
  box(m, [3.86, 11.02, 18.5], 0.46, 0.46, 1.6, -0.12, { mat: 'brick', tint: '#6b4338' })
  box(m, [3.86, 11.02, 20.1], 0.53, 0.53, 0.06, -0.12, { mat: 'plaster', tint: '#77706a' }, true)
}

// ---- what hangs on the walls -------------------------------------------------------------------------------------------
function fittings(out: Part, fine: boolean) {
  const m = out.m,
    bearing = ((Math.atan2(N.n[0], N.n[1]) * 180) / Math.PI + 360) % 360
  if (!fine) {
    out.signs.push({ text: 'UHRWERK', at: F.at(3.15, 4.445, 0.06), bearing: 180, w: 2.4, h: 0.35, kind: 'letters', fg: '#4a3526' })
    out.signs.push({ text: 'UHRWERK', at: N.at(6.95, 4.07, 0.06), bearing, w: 2.7, h: 0.4, kind: 'letters', fg: '#4a3526' })
    return
  }
  out.on(F, wordOf('UHRWERK', 0.35, 2.4, [0.066, -0.097]), 3.15, 4.27)
  out.on(N, wordOf('UHRWERK', 0.4, 2.7, [0.01, -0.05]), 6.95, 3.87)
  // lamps and the spotlight between the arches
  const lamp = lampOf(fine)
  out.on(F, lamp, 6.53, 3.55)
  out.on(F, lamp, -0.31, 3.55)
  out.on(F, spot(), 3.22, 2.88)
  // names of the streets, the number, and boards without lettering
  F.block(m, 5.84, 3.48, 6.67, 3.62, 0, 0.02, PLATE)
  out.signs.push({
    text: 'Prinzipalmarkt',
    at: F.at(6.255, 3.55, 0.026),
    bearing: 180,
    w: 0.74,
    h: 0.11,
    kind: 'plate',
    fg: '#d6d6d0',
    bg: '#454b50',
  })
  N.block(m, 2.965, 3.2, 3.82, 3.51, 0, 0.02, PLATE)
  out.signs.push({
    text: 'Michaelisplatz',
    at: N.at(3.392, 3.435, 0.026),
    bearing,
    w: 0.74,
    h: 0.115,
    kind: 'plate',
    fg: '#d6d6d0',
    bg: '#454b50',
  })
  out.signs.push({ text: '27', at: F.at(6.4375, 2.355, 0.022), bearing: 180, w: 0.13, h: 0.15, kind: 'number' })
  // three small bronzes on the pier show buildings; their maker is not known, so these are plain plates
  N.block(m, 3.18, 2.19, 3.465, 2.26, 0, 0.02, BRONZE)
  N.block(m, 3.2, 1.55, 3.445, 2.11, 0, 0.035, BRONZE)
  N.block(m, 3.15, 1.25, 3.5, 1.55, 0, 0.05, BRONZE)
  // iron hook for a flag, box of the power supply
  tube(m, [F.at(6.57, 12.74, 0), F.at(6.57, 12.7, 0.09), F.at(6.57, 12.76, 0.12)], 0.012, 4, SHEET, true)
  N.block(m, 10.38, 1.9, 10.72, 2.2, 0, 0.09, { mat: 'metal', tint: '#55585a' })
  // rain pipe at the far end
  const path = [N.at(NL - 0.06, 12.16, 0.12), N.at(NL - 0.06, 11.7, 0.1), N.at(NL - 0.06, 0, 0.1)]
  tube(m, path, 0.05, 8, PIPE)
  for (const v of [2.1, 4.6, 7.1, 9.6])
    lathe(
      m,
      N.at(NL - 0.06, v, 0.1),
      [
        [0.05, 0],
        [0.064, 0.006],
        [0.064, 0.04],
        [0.05, 0.046],
      ],
      8,
      PIPE,
    )
  // rain and soot
  out.stain('ledge', F, 0, 4.1, L, S[0][0], 0.4)
  out.stain('ledge', N, 0, 3.6, NL, S[0][0], 0.6)
  for (const s of [S[1], S[2]]) {
    out.stain('ledge', F, 0, s[0] - 0.45, L, s[0], 0.25)
    out.stain('ledge', N, 0, s[0] - 0.45, NL, s[0], 0.35)
  }
}

// ---- the house -----------------------------------------------------------------------------------------------------------
export function build(fine: boolean): Part {
  const out = new Part(),
    n = fine ? 18 : 6,
    bows = BOWS.map(b => archLine(b, n)),
    side = archLine(SIDE, n)
  passage(out, bows, side, fine)
  supports(out, fine)
  walls(out, bows, side, fine)
  relief(out, fine)
  if (fine) stones(out.m)
  gable(out, fine)
  roof(out, fine)
  fittings(out, fine)
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 27',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_1816.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_1817.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Germany_-_panoramio_-_Foto_Fitti_(5).jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Historisches_Rathaus_--_2020_--_6854.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_21-27_--_2022_--_0233.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([211.08, 161.24], [213.32, 167.65], 60.23),
  build: ({ fine }) => build(fine),
})
