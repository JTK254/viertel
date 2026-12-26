// Rothenburg 2, Prinzipalmarkt 19 and Ludgeristraße 116: one house of the 1950s that closes the south end of the Prinzipalmarkt and
// goes round it in five fronts, with an arcade all the way. The survey has only the front on Rothenburg, cut off at a slant.
// Outline and depth of the arcade come from the official cadastre, moved by up to 25 cm to where the photo of 2019 has the corners;
// eaves, storeys, piers, windows, dormers and hips are measured in that photo, ridge and yard side in the aerial picture and the
// surface model. The front on Ludgeristraße is in no free photo: it is built like the one on Prinzipalmarkt, whose bays fit it.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { PALE } from './markt-parts.ts'
import { BEAM, frontOf, GILT, lampOf, midsOf, piersOf, SOFFIT, WHITE, type Front } from './rothenburg-2-front.ts'
import { basketOf, shopOf, type Kind } from './rothenburg-2-laden.ts'
import { inset, level, meet, settle, sheet, up, wallOver } from './rothenburg-plan.ts'

// corners of the street fronts, clockwise as one walks: Rothenburg, its slight bend, the crossing, Prinzipalmarkt, Ludgeristraße
const C0: V2 = [174.15, 88.1],
  K: V2 = [187.27, 99.41],
  C1: V2 = [189.88, 101.31],
  C2: V2 = [198.54, 97.74],
  C3: V2 = [206.23, 88.13],
  C4: V2 = [207.84, 76.29],
  RUN = [C4, C3, C2, C1, K, C0], // counter-clockwise, as the walls are drawn
  PARTY: V2 = [193.98, 73.97], // the wall towards Ludgeristraße 115 runs from here to C4
  YARD: V2 = [179.51, 73.61], // back corner beside Rothenburg 3
  YARD2: V2 = [190.84, 82.51],
  AT: [number, number] = [194, 88],
  BASE = 59,
  STREET = 59.56,
  ZERO = 59.63, // where the heights of the fronts begin
  TILE = 74.53, // the tiles where they pass over the wall
  RIDGE = 81.5, // the photo says 81.4, the surface model 81.8
  DEEP = 5.85, // from the front to the ridge
  PITCH = (RIDGE - TILE) / DEEP,
  BACK = 75.81, // eaves on the yard side
  INNER = 77, // and those over the terrace
  PASSAGE = 3.06,
  THICK = 0.495, // back of the piers
  SET = 0.025, // piers stand a little behind the beam
  CEILING = 3.42 // above ZERO

const SHAFT: Paint = { mat: 'plaster', tint: '#b3a490' },
  CREAM: Paint = { mat: 'plaster', tint: '#d8ccb1' },
  ZINC: Paint = { mat: 'metal', tint: '#6c7a86' },
  CROWN: Paint = { mat: 'metal', tint: '#66757e' },
  LEAD: Paint = { mat: 'metal', tint: '#87909a' },
  GUTTER: Paint = { mat: 'metal', tint: '#33383a' },
  /** Dark towards the streets, as in the photo. The yard side lies in the sun and is much redder in the aerial picture. */ TILES: Paint = {
    mat: 'roof-tile',
    tint: '#371d16',
  },
  WARM: Paint = { mat: 'roof-tile', tint: '#7a4c3b' },
  HIPS: Paint = { mat: 'plaster', tint: '#7f4534' },
  RENDER: Paint = { mat: 'plaster', tint: '#6b625b' }

const lengths = RUN.slice(1).map((b, i) => Math.hypot(b[0] - RUN[i][0], b[1] - RUN[i][1]))
/** Ludgeristraße, Prinzipalmarkt, the crossing, and the two parts on Rothenburg. */
const FRONTS: Front[] = [
  { L: lengths[0], bays: [0.56, 2.4, 2.81, 4], strip: 0.28, seed: 1, tone: 0.95 },
  { L: lengths[1], bays: [0.62, 2.44, 2.86, 4], strip: 0.285, seed: 2, graze: 0.065, tone: 0.95 },
  {
    L: lengths[2],
    bays: [0.6, 2.43, 2.84, 3],
    strip: 0.285,
    seed: 3,
    tone: 1.05,
    corner: 0.84,
    beam: 0.84,
    warm: [
      [3.85, 3, 6.1, 4],
      [5.4, 13.7, 6.1, 15],
      [6, 8.3, 6.4, 9.5],
      [8.7, 9, 9.4, 10.5],
      [3, 12.6, 3.4, 13.8],
    ],
  },
  {
    L: lengths[3],
    bays: [0.6, 2.43, 0, 1],
    strip: 0.285,
    seed: 4,
    tone: 1.04,
    corner: 0.92,
    warm: [
      [0, 4, 0.6, 5.2],
      [0, 7.2, 0.6, 9.4],
    ],
  },
  {
    L: lengths[4],
    bays: [0.24, 2.35, 2.8, 6],
    strip: 0.265,
    seed: 5,
    tone: 1.08,
    warm: [
      [10.9, 8.3, 11.5, 11.6],
      [2.4, 7.2, 3.1, 8.4],
      [16.5, 7.2, 17.4, 8.4],
      [16.5, 11.5, 17.4, 12.7],
    ],
  },
]
/** What stands behind the arcade. */
const SHOPS: { kinds: Kind[]; doors: number[]; floor: number }[] = [
  { kinds: ['papier', 'papier', 'papier', 'papier'], doors: [1], floor: 0.12 },
  { kinds: ['herren', 'herren', 'herren', 'herren'], doors: [], floor: 0.1 },
  { kinds: ['herren', 'herren', 'herren'], doors: [0], floor: 0.06 },
  { kinds: ['herren'], doors: [], floor: 0.02 },
  { kinds: ['herren', 'herren', 'buero', 'buero', 'haus', 'haus'], doors: [4], floor: 0 },
]
const turnOf = (t: V3) => Math.atan2(t[1], t[0])

/** Dormer of grey sheet metal under a flat, flaring crown. Its origin lies on the wall line where the tiles pass over it; x along the front, y into the house. */
function dormerOf(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    [x, y, lo, hi, top, o] = [0.795, 0.28, -0.1, 1.69, 2, 0.13],
    [end, back] = [hi / PITCH, top / PITCH],
    look: WindowLook = {
      w: 1.13,
      h: 1.5,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [2, 3],
      frame: WHITE,
      fw: 0.05,
      deep: 0.05,
      arch: 0,
      room: 'home',
    }
  m.face(
    [
      [-x, y, lo],
      [x, y, lo],
      [x, y, hi],
      [-x, y, hi],
    ],
    ZINC,
  )
  m.face(
    [
      [x, y, lo],
      [x, end, hi],
      [x, y, hi],
    ],
    ZINC,
  )
  m.face(
    [
      [-x, y, lo],
      [-x, y, hi],
      [-x, end, hi],
    ],
    ZINC,
  )
  m.face(
    [
      [-x, y, hi],
      [x, y, hi],
      [x + o, y - o, top],
      [-x - o, y - o, top],
    ],
    CROWN,
  )
  m.face(
    [
      [x, y, hi],
      [x, end, hi],
      [x + o, back, top],
      [x + o, y - o, top],
    ],
    CROWN,
  )
  m.face(
    [
      [-x, end, hi],
      [-x, y, hi],
      [-x - o, y - o, top],
      [-x - o, back, top],
    ],
    CROWN,
  )
  m.face(
    [
      [-x - o, y - o, top],
      [x + o, y - o, top],
      [x + o, back, top],
      [-x - o, back, top],
    ],
    { ...(CROWN as object), k: 0.86 } as Paint,
  )
  const f = sheet([-x, y], [x, y], 0).f,
    [a, b, v0, v1] = [x - 0.565, x + 0.565, 0.1, 1.6]
  if (!fine) {
    p.panes.add(f, a, v0, b, v1, 0.04, { ...look, fw: 0.09 }, 0.4)
    return p
  }
  // window: a frame of white wood standing 2 cm before the metal
  const t = 0.055,
    d = 0.02,
    out: V2[] = [
      [a, v0],
      [b, v0],
      [b, v1],
      [a, v1],
    ],
    inn: V2[] = [
      [a + t, v0 + t],
      [b - t, v0 + t],
      [b - t, v1 - t],
      [a + t, v1 - t],
    ]
  m.paint({ mat: 'paint', tint: WHITE })
  out.forEach((q, i) => {
    const j = (i + 1) % 4
    m.face([f.at(...q, d), f.at(...out[j], d), f.at(...inn[j], d), f.at(...inn[i], d)])
    m.face([f.at(...q, 0), f.at(...out[j], 0), f.at(...out[j], d), f.at(...q, d)])
  })
  p.panes.add(f, a + t, v0 + t, b - t, v1 - t, d, look, 0.37, 3)
  // seams of the cheeks, lead where they meet the tiles, and the sheet before the front, where the tiles are left out
  for (const s of [-1, 1]) {
    for (const e of [0.42, 0.8]) {
      const l: V3[] = [
        [s * (x + 0.012), y + e - 0.012, (y + e) * PITCH],
        [s * (x + 0.012), y + e + 0.012, (y + e) * PITCH],
        [s * (x + 0.012), y + e + 0.012, hi],
        [s * (x + 0.012), y + e - 0.012, hi],
      ]
      m.face(s > 0 ? l : l.reverse(), { mat: 'metal', tint: '#46525b' })
    }
    const l: V3[] = [
      [s * x, 0, 0.02],
      [s * (x + 0.11), 0, 0.02],
      [s * (x + 0.11), end + 0.05, hi + 0.08],
      [s * x, end + 0.05, hi + 0.08],
    ]
    m.face(s > 0 ? l : l.reverse(), LEAD)
    const k: V3[] = [
      [s * x, y, lo],
      [s * x, -0.06, lo],
      [s * x, -0.06, -0.06 * PITCH],
      [s * x, y, y * PITCH],
    ]
    m.face(s > 0 ? k : k.reverse(), LEAD)
  }
  m.face(
    [
      [-x, -0.05, lo],
      [x, -0.05, lo],
      [x, y, lo],
      [-x, y, lo],
    ],
    LEAD,
  )
  return p
}

/** Half-round tiles over a hip, each lapping over the next one below. */
function hipTiles(m: Mesh, a: V3, b: V3, side: V2) {
  const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.6),
    at = (t: number, r: number, i: number): V3 => {
      const [s, h] = [[-1, -0.55, 0.55, 1][i] * r, [-0.35, 0.72, 0.72, -0.35][i] * r]
      return [a[0] + (b[0] - a[0]) * t + side[0] * s, a[1] + (b[1] - a[1]) * t + side[1] * s, a[2] + (b[2] - a[2]) * t + h + 0.03]
    }
  for (let k = 0; k < n; k++) {
    const [t0, t1] = [(k - 0.08) / n, (k + 1) / n],
      [p, q] = [[0, 1, 2, 3].map(i => at(t0, 0.135, i)), [0, 1, 2, 3].map(i => at(t1, 0.108, i))]
    m.paint({ ...(HIPS as object), k: 0.9 + 0.2 * ((k * 0.618) % 1) } as Paint)
    for (let i = 0; i < 3; i++) m.face([p[i], p[i + 1], q[i + 1], q[i]])
    m.face([p[0], p[3], p[2], p[1]], { mat: 'plaster', tint: '#33211b' })
  }
}

export default landmark({
  title: 'Rothenburg 2 and Prinzipalmarkt 19',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt_19_Gesch%C3%A4ftshaus_A_IMG_1260.jpg (RoxFuchs, CC BY-SA 4.0): all fronts but the one on Ludgeristraße, eaves, dormers, hips; camera solved with the corners of the cadastre',
    'https://commons.wikimedia.org/wiki/File:Rothenburg03_ScotchSoda_B_IMG_0474a.jpg (the west gable, the end of the eaves, the rain pipe)',
    'Geobasis NRW: cadastre, aerial picture and surface model 2024 (dl-de/zero-2-0): outline, arcade, ridge, yard',
  ],
  at: AT,
  bearing: 180,
  z: STREET,
  build({ fine }) {
    const p = new Part(),
      m = p.m,
      fronts = RUN.slice(1).map((b, i) => sheet(RUN[i], b, ZERO)),
      side = (part: Part, a: V2, i: number, z = ZERO) => p.put(part, [a[0], a[1], z], turnOf(fronts[i].f.t))

    // ---- fronts, with the lamps on the corners
    FRONTS.forEach((s, i) => side(frontOf(s, fine), RUN[i], i))
    if (fine) {
      const lamp = lampOf()
      for (const [i, u] of [
        [1, 0.3],
        [2, 0.3],
        [2, lengths[2] - 0.31],
        [4, lengths[4] - 0.42],
      ] as const)
        p.on(fronts[i].f, lamp, u, 3.2)
    }

    // ---- eaves: a cove on the wall, a pale board, a white edge, and the gutter that lies on it
    const paint = (q: Paint, k: number): Paint => ({ ...(typeof q === 'object' ? q : { mat: q }), k }),
      E = ZERO + SOFFIT
    m.wear = 0.2 // a soffit would turn black from the dirt that the game lays on all that faces down
    sweep(
      m,
      RUN,
      fine
        ? [
            [0, -0.09],
            [0.035, -0.07],
            [0.07, -0.02],
            [0.085, 0.005],
          ]
        : [
            [0, -0.09],
            [0.085, 0.005],
          ],
      E,
      paint(CREAM, 0.93),
      false,
      false,
    )
    const from = m.verts
    sweep(
      m,
      RUN,
      [
        [0.085, 0.005],
        [0.52, 0.045],
      ],
      E,
      { mat: 'plaster', tint: '#ded4bf' },
      false,
      false,
    )
    // the real one is lit from the pavement and the houses opposite; the game does not carry light up here, so it looks out to the street a little
    for (let i = from; i < m.verts; i++) {
      const [x, y] = [m.nor[i * 4], m.nor[i * 4 + 1]],
        l = Math.hypot(x, y) || 1
      m.nor[i * 4] = (x / l) * 104
      m.nor[i * 4 + 1] = (y / l) * 104
      m.nor[i * 4 + 2] = -54
    }
    sweep(
      m,
      RUN,
      [
        [0.52, 0.045],
        [0.52, 0.185],
      ],
      E,
      { mat: 'plaster', tint: '#dedbd1' },
      false,
      false,
    )
    m.wear = 1
    sweep(
      m,
      RUN,
      [
        [0.52, 0.18],
        [0.555, 0.19],
        [0.555, 0.3],
        [0.52, 0.3],
        [0.52, 0.22],
        [0.06, 0.24],
        [0.06, 0.46],
      ],
      E,
      GUTTER,
      false,
      false,
    )
    // its cut end over the lower house next door
    {
      const f = fronts[4].f,
        L = lengths[4]
      m.face(
        [
          [-0.12, 0],
          [0, 0.52],
          [0.045, 0.52],
          [0.3, 0.555],
          [0.3, 0.06],
          [0.46, 0.06],
          [0.46, -0.12],
        ]
          .map(([h, d], k) => (k ? f.at(L, SOFFIT + h, d) : f.at(L, SOFFIT - 0.12, 0)))
          .filter((_, k) => k !== 0),
        { mat: 'plaster', tint: '#d5d0c4' },
      )
    }

    // ---- roof
    const low = inset(RUN, -0.06).map(q => up(q, TILE - 0.06 * PITCH)),
      line = inset(RUN, DEEP),
      R3 = up(line[1], RIDGE),
      R2 = up(line[2], RIDGE),
      R1 = up(line[3], RIDGE),
      RK = up(line[4], RIDGE),
      dir = (a: V2, b: V2): V2 => [b[0] - a[0], b[1] - a[1]],
      // the ridge ends in a hip towards No 115, at y 79.5, and in the gable over Rothenburg 3
      R4: V3 = [line[0][0] + ((line[1][0] - line[0][0]) * (79.5 - line[0][1])) / (line[1][1] - line[0][1]), 79.5, RIDGE],
      R0 = up(meet(line[4], dir(K, C0), C0, dir(C0, YARD)), RIDGE),
      ridge = [R4, R3, R2, R1, RK, R0],
      dormer = dormerOf(fine)
    m.wear = 0.15 // hard burnt, dark tiles without moss
    FRONTS.forEach((s, i) => {
      const f = fronts[i].f,
        at = (u: number, y: number): V3 => {
          const q = f.at(u, 0, -y)
          return [q[0], q[1], TILE + y * PITCH]
        },
        // the tiles stop beside every dormer
        gaps = piersOf(s).flatMap(u => [at(u - 0.795, -0.06), at(u - 0.795, 0.28), at(u + 0.795, 0.28), at(u + 0.795, -0.06)])
      const v = m.verts
      m.face([low[i], ...(fine ? gaps : []), low[i + 1], ridge[i + 1], ridge[i]], TILES)
      // From the street one looks at the lips of the tiles and the shadows under them, not along a smooth slope that mirrors the sky.
      // So the light meets this slope as if it stood steeper.
      for (let k = v; k < m.verts; k++) {
        const [x, y, z] = [m.nor[k * 4] * 1.35, m.nor[k * 4 + 1] * 1.35, m.nor[k * 4 + 2] * 0.45],
          l = Math.hypot(x, y, z) / 126
        m.nor[k * 4] = x / l
        m.nor[k * 4 + 1] = y / l
        m.nor[k * 4 + 2] = z / l
      }
      for (const u of piersOf(s)) p.on(f, dormer, u, TILE - ZERO)
    })
    const e = (q: V2) => up(q, BACK),
      c = (q: V2) => up(q, INNER),
      // yard side of the part on Prinzipalmarkt and Ludgeristraße, 10 m behind the fronts
      yard = inset([C4, C3, C2], 10.01),
      along = dir(C4, C3),
      south = dir(C4, PARTY),
      far = Math.hypot(...south),
      K2 = yard[1],
      K1 = meet(K2, dir(C3, C2), YARD2, dir(C0, C1)),
      S1 = meet(K2, along, C4, south),
      // where the slope over the wall of No 115 is as high as the yard's eaves
      k = (INNER - TILE) / (RIDGE - TILE),
      rise = Math.abs((R4[0] - C4[0]) * south[1] - (R4[1] - C4[1]) * south[0]) / far,
      K3 = meet(K2, along, [C4[0] + (south[1] / far) * rise * k, C4[1] - (south[0] / far) * rise * k], south)
    for (const l of [
      [e(YARD), RK, R0], [e(YARD), R1, RK], [e(YARD), e(YARD2), R1], [e(YARD2), c(K1), R1], [c(K1), R2, R1], [c(K1), c(K2), R3, R2], [c(K2), c(K3), R4, R3],
      [up(S1, TILE), up(C4, TILE), R4], [up(S1, TILE), R4, c(K3)],
    ]) m.face(l, WARM) // prettier-ignore
    m.wear = 1
    if (fine) {
      const over = (a: V3, b: V3) =>
        tube(
          m,
          [
            [a[0], a[1], a[2] + 0.01],
            [b[0], b[1], b[2] + 0.01],
          ],
          0.1,
          6,
          { mat: 'plaster', tint: '#47322b' },
        )
      ridge.slice(1).forEach((q, i) => over(ridge[i], q))
      over(up(C4, TILE), R4)
      over(e(YARD), R1)
      ;[1, 2, 3].forEach(i => {
        const [a, b] = [low[i], ridge[i]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1])
        hipTiles(m, a, b, [(b[1] - a[1]) / l, -(b[0] - a[0]) / l])
      })
      // two pairs of vent pipes of fired clay, and a hatch
      for (const [i, u, y] of [
        [1, 5.59, 4.69],
        [1, 5.83, 4.86],
        [3, 1.23, 2.44],
        [3, 1.47, 2.46],
      ] as const) {
        const q = fronts[i].f.at(u, 0, -y),
          z = TILE + y * PITCH
        tube(
          m,
          [
            [q[0], q[1], z - 0.05],
            [q[0], q[1], z + 0.42],
          ],
          0.055,
          5,
          { mat: 'plaster', tint: '#9b6146' },
        )
        box(m, [q[0], q[1], z + 0.42], 0.17, 0.17, 0.06, 0, { mat: 'plaster', tint: '#4a2f26' })
      }
    }

    // ---- walls to the neighbours and to the yard
    p.hit.solid = true
    const wall = (l: V3[], q: Paint) => {
      m.face(l, q)
      p.hit.face(l)
    }
    wall(wallOver(C0, YARD, BASE, [e(YARD), R0, up(C0, TILE)]), RENDER)
    const plain: Paint = { mat: 'plaster', tint: '#c6bfb1' }
    wall(level(YARD, YARD2, BASE, BACK), plain)
    wall(wallOver(YARD2, K1, BASE, [c(K1), e(YARD2)]), plain)
    wall(level(K1, K2, BASE, INNER), plain)
    wall(wallOver(K2, S1, BASE, [up(S1, TILE), c(K3), c(K2)]), plain)
    wall(level(S1, C4, BASE, TILE), plain)
    m.solid = true
    // the terrace in the yard, a full storey under the ridge
    prism(m, [YARD2, [191.17, 78.25], [190.98, 78.24], [191.38, 73.54], PARTY, S1, K2, K1], BASE, INNER - 0.02, plain, { mat: 'roof-flat', tint: '#8a867e' }) // prettier-ignore
    m.solid = false
    if (fine) {
      // sheet metal on the gable over Rothenburg 3, and the rain pipe at the corner below it
      const n: V2 = [(YARD[1] - C0[1]) / Math.hypot(...dir(C0, YARD)), -(YARD[0] - C0[0]) / Math.hypot(...dir(C0, YARD))]
      for (const [a, b] of [
        [up(C0, TILE), R0],
        [R0, e(YARD)],
      ]) {
        const o = (q: V3, d: number, z: number): V3 => [q[0] + n[0] * d, q[1] + n[1] * d, q[2] + z]
        m.paint({ mat: 'metal', tint: '#a9b0b3' })
        m.face([o(b, 0.05, -0.1), o(a, 0.05, -0.1), o(a, 0.05, 0.09), o(b, 0.05, 0.09)].reverse())
        m.face([o(a, 0.05, 0.09), o(b, 0.05, 0.09), o(b, -0.14, 0.09), o(a, -0.14, 0.09)].reverse())
      }
      const f = fronts[4].f
      tube(
        m,
        [f.at(lengths[4] - 0.06, 14.3, 0.3), f.at(lengths[4] - 0.05, 13.9, 0.08), f.at(lengths[4] - 0.05, -0.4, 0.08)],
        0.05,
        6,
        GUTTER,
      )
      const yd = sheet(YARD, YARD2, ZERO),
        look: WindowLook = {
          w: 1.2,
          h: 1.7,
          sill: 0.9,
          sashes: 2,
          transom: 0,
          bars: [1, 2],
          frame: WHITE,
          fw: 0.06,
          deep: 0.1,
          arch: 0,
          room: 'office',
        }
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 4; j++)
          p.panes.add(yd.f, 1.2 + i * 2.65, 1 + j * 3.6, 2.5 + i * 2.65, 2.8 + j * 3.6, 0.03, look, (i * 0.37 + j * 0.61) % 1)
    }

    // ---- arcade
    arcade(p, fine)
    if (fine) hidden(p)
    return settle(p, AT, STREET)
  },
})

/** Piers, beam, ceiling and the shops behind. */
function arcade(p: Part, fine: boolean) {
  const m = p.m,
    ends = RUN.slice(1).map((b, i) => sheet(RUN[i], b, ZERO)),
    outer = inset(RUN, SET),
    inner = inset(RUN, THICK),
    back = inset(RUN, PASSAGE),
    at = (i: number, u: number, d: number): V2 => {
      const q = ends[i].f.at(u, 0, d)
      return [q[0], q[1]]
    },
    post = (ring: V2[], seed: number) => {
      prism(p.hit, ring, BASE, ZERO + BEAM)
      if (!fine) return prism(m, ring, BASE, ZERO + BEAM, SHAFT, false)
      // three stones on each other over a dark core that shows in the joints
      const c: V2 = [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length],
        core = ring.map((q): V2 => [q[0] + (c[0] - q[0]) * 0.06, q[1] + (c[1] - q[1]) * 0.06])
      ;[
        [BASE - ZERO, 0.965],
        [0.973, 2.066],
        [2.074, BEAM],
      ].forEach(([a, b], k) =>
        prism(m, ring, ZERO + a, ZERO + b, { ...(SHAFT as object), k: [0.93, 1.02, 0.98][(k + seed) % 3] } as Paint, false),
      )
      prism(m, core, ZERO + 0.9, ZERO + 2.1, { mat: 'plaster', tint: '#5a4f42' }, false)
    }
  FRONTS.forEach((s, i) =>
    piersOf(s).forEach((u, k) =>
      post([at(i, u - 0.18, -SET), at(i, u + 0.18, -SET), at(i, u + 0.18, -THICK), at(i, u - 0.18, -THICK)], i + k),
    ),
  )
  // corners: as wide as the piers above them
  for (let i = 1; i < 5; i++) {
    const s = FRONTS[i - 1],
      last = s.bays[0] + s.bays[2] * (s.bays[3] - 1) + s.bays[1] + 0.02,
      first = FRONTS[i].bays[0] - 0.02
    post([at(i - 1, last, -SET), outer[i], at(i, first, -SET), at(i, first, -THICK), inner[i], at(i - 1, last, -THICK)], i)
  }
  post([at(0, 0.02, -SET), at(0, 0.54, -SET), at(0, 0.54, -THICK), at(0, 0.02, -THICK)], 1)
  const E = lengths[4]
  post([at(4, E - 0.71, -SET), at(4, E - 0.02, -SET), at(4, E - 0.02, -THICK), at(4, E - 0.71, -THICK)], 2)
  // underside and back of the beam, ceiling
  const lie = (l: V2[], z: number, q: Paint, k?: (v: V3) => number) => m.face(l.map(v => up(v, ZERO + z)).reverse(), q, [], k)
  m.wear = 0.2
  RUN.slice(1).forEach((_, i) => {
    lie([RUN[i], RUN[i + 1], inner[i + 1], inner[i]], BEAM, { mat: 'plaster', tint: '#a39380' })
    m.face([up(inner[i + 1], ZERO + BEAM), up(inner[i], ZERO + BEAM), up(inner[i], ZERO + CEILING), up(inner[i + 1], ZERO + CEILING)], PALE)
    lie([inner[i], inner[i + 1], back[i + 1], back[i]], CEILING, PALE)
  })
  m.wear = 1
  // shops
  RUN.slice(1).forEach((_, i) => {
    const q = back[i],
      L = Math.hypot(back[i + 1][0] - q[0], back[i + 1][1] - q[1])
    p.put(shopOf({ L, ...SHOPS[i], top: CEILING, seed: i + 1 }, fine), [q[0], q[1], ZERO], turnOf(ends[i].f.t))
  })
  // blind ends of the passage
  for (const [a, b] of [
    [back[0], RUN[0]],
    [RUN[5], back[5]],
  ]) {
    const { f, L } = sheet(b, a, ZERO)
    f.panel(m, 0, BASE - ZERO, L, CEILING, 0.04, PALE)
    f.panel(p.hit, 0, BASE - ZERO, L, CEILING, 0.04)
  }
  // ---- names, all of them made up; a dark copy just behind each gives the letters their thickness
  const write = (i: number, text: string, u: number, v: number, w: number, h: number, fg: string, edge: string, d = 0.045) => {
    const f = ends[i].f,
      bearing = ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360
    if (fine) p.signs.push({ text, at: f.at(u + 0.01, v - 0.015, d - 0.02), bearing, w, h, kind: 'letters', fg: edge })
    p.signs.push({ text, at: f.at(u, v, d), bearing, w, h, kind: 'letters', fg })
  }
  write(1, 'Herrenmoden Eckhoff', 5.8, 3.6, 3.7, 0.4, GILT, '#5a4624')
  write(2, 'Herrenmoden Eckhoff', 2.95, 3.6, 3.7, 0.4, '#d9ab50', '#4a3a20')
  write(4, 'Herrenmoden Eckhoff', 2.5, 3.6, 3.7, 0.4, '#dcae52', '#4a3a20')
  write(0, 'Papeterie Tintenfass', 6, 3.6, 3.7, 0.4, '#34464f', '#161d21')
  write(4, 'H A U S   M O R G E N S O N N E', 8.2, 7.86, 10.6, 0.72, '#ffdc90', '#a07f42', 0.06)
  if (!fine) return
  // a small board hangs in the first opening at the crossing
  {
    const f = ends[2].f,
      [u, v, w, h, d] = [0.98, 2.52, 0.56, 0.36, -0.8],
      n = f.n
    box(m, f.at(u + w / 2, v, d - 0.025), w, 0.05, h, turnOf(f.t), { mat: 'lacquer', tint: '#232323' }, true)
    for (const x of [u + 0.08, u + w - 0.08])
      tube(m, [f.at(x, v + h, d - 0.025), f.at(x, CEILING, d - 0.025)], 0.008, 3, { mat: 'metal', tint: '#3a3a3a' })
    for (const [k, e] of [
      [1, 0.012],
      [-1, -0.062],
    ] as const)
      p.signs.push({
        text: 'Eckhoff',
        at: f.at(u + w / 2, v + h / 2, d + e),
        bearing: ((Math.atan2(n[0] * k, n[1] * k) * 180) / Math.PI + 360) % 360,
        w: 0.48,
        h: 0.17,
        kind: 'letters',
        fg: '#e9e6dc',
      })
  }
  // flower baskets under the beam, one in every opening
  const baskets = [1, 2, 3].map(basketOf)
  FRONTS.forEach((s, i) => midsOf(s).forEach((u, k) => p.put(baskets[(i + k) % 3], ends[i].f.at(u, BEAM, -0.24), i * 1.3 + k * 2.1)))
}

/** Sheets nobody sees. Only faces that look away from the sun throw a shadow in the game, so an empty house would let it through.
 *  Those that look down get a twin that looks up: the light of the sky counts the two like floor and ceiling and takes the house for solid. */
function hidden(p: Part) {
  const m = p.m,
    near = inset(RUN, 0.6),
    back = inset(RUN, PASSAGE),
    sun: V2 = [0.848, -0.53],
    q: Paint = { mat: 'plaster', tint: '#8f8778' },
    flat = [...inset(RUN, 0.3), YARD, YARD2, [192, 84] as V2, [198, 78] as V2]
  for (let i = 0; i < 5; i++) {
    const [a, b] = [near[i], near[i + 1]],
      lit = (b[1] - a[1]) * sun[0] - (b[0] - a[0]) * sun[1] > 0,
      l = level(a, b, ZERO + CEILING + 0.05, ZERO + 14)
    m.face(lit ? l.reverse() : l, q)
  }
  for (const z of [CEILING + 0.3, 13.9]) {
    m.face(flat.map(v => up(v, ZERO + z)).reverse(), q)
    m.face(
      flat.map(v => up(v, ZERO + z + 0.04)),
      q,
    )
  }
  // That light is worked out in cells of 2.5 m. A cell that lies under the arcade in part but not with its middle would be taken for the
  // crown of a tree and throw green light on the front. Little plates over the ceiling make the columns of such a cell solid.
  const ring = [...RUN, ...[...back].reverse()],
    under = (x: number, y: number) => {
      let c = false
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length]
        if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c
      })
      return c
    }
  for (let j = 30; j < 42; j++)
    for (let i = 69; i < 84; i++) {
      if (under(Math.floor(i * 2.5 + 1.25) + 0.5, Math.floor(j * 2.5 + 1.25) + 0.5)) continue
      for (let y = Math.ceil(j * 2.5 - 0.5); y + 0.5 < (j + 1) * 2.5; y++) {
        const cols: number[] = []
        for (let x = Math.ceil(i * 2.5 - 0.5); x + 0.5 < (i + 1) * 2.5; x++) if (under(x + 0.5, y + 0.5)) cols.push(x)
        if (!cols.length) continue
        const [a, c, b, z] = [cols[0] + 0.44, cols[cols.length - 1] + 0.56, y + 0.5, ZERO + CEILING + 0.06]
        m.face(
          [
            [a, b - 0.06, z],
            [c, b - 0.06, z],
            [c, b + 0.06, z],
            [a, b + 0.06, z],
          ],
          q,
        )
      }
    }
}
