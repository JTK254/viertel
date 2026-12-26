// Prinzipalmarkt 13: the corner house at Klemensstraße, built in 1898 and rebuilt after the war. Two fronts count the same:
// to the market three pointed arches, a floor of ashlar with half columns, white plaster and a gable of scrolls in three
// storeys; to Klemensstraße one more arch, a sandstone oriel, a slated turret with a spire and behind it a plain wing.
//
// Measured in five photos with solved cameras (Commons, see `sources`): 3201 and 2226 for the front, 0229 and 2226 for the
// side. Both agree within about 3 to 5 cm. This file holds the lower part of the front; the gable, the side and the roofs have
// files of their own, the shared tools and colours are in prinzipalmarkt-13-zier.ts.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { type Arch, F, frontRing, hangBoard, houseNo, lampOf, name, PALE, passage, reveal, site, spotOf } from './markt-parts.ts'
import { roofs } from './prinzipalmarkt-13-dach.ts'
import { gable } from './prinzipalmarkt-13-giebel.ts'
import { bakery } from './prinzipalmarkt-13-laden.ts'
import { cornerSign } from './prinzipalmarkt-13-schild.ts'
import { side } from './prinzipalmarkt-13-seite.ts'
import {
  ASHLAR,
  BAND,
  bar,
  bowStones,
  type Bow,
  FIRST,
  flat,
  FOOT,
  frameOf,
  fresh,
  gaps,
  knob,
  L,
  LEAD,
  LINTEL,
  LOW,
  onBow,
  ORIEL_AT,
  plan,
  RING,
  run,
  SASH,
  SECOND,
  SHADE,
  SHAFT,
  STONE,
  teeth,
  THIRD,
  tone,
  toward,
  WHITE,
} from './prinzipalmarkt-13-zier.ts'

const T = 0.62, // wall over the arcade: the columns stand under its middle
  D = 3.46, // from the front to the shop
  CEIL = 4.5,
  SPRING = 2.42,
  WIDE = 10.7, // right edge of the gable
  DEEP = 0.3, // how far things reach below the pavement, which falls 12 cm from No 12 to the corner
  EDGE = L + 0.012 // the corner stones of both fronts stand 12 mm out and meet here
/** Three pointed arches, the left one a little wider. */
export const ARCHES: Arch[] = [
  [0.48, 3.45],
  [4.03, 6.71],
  [7.2, 9.93],
].map(([u0, u1]) => ({ u0, u1, spring: SPRING, rise: 1.94, kind: 'pointed' }))
const bowOf = (a: Arch): Bow => ({ u0: a.u0, u1: a.u1, spring: a.spring, apex: a.spring + (a.rise ?? 0) }),
  /** Width of the arch rings, which lie flush in the plaster. */ RINGS = 0.29,
  COLUMNS = [0.19, 3.74, 6.955],
  /** Recesses of the first floor, and the windows of the second: outer edges of their frames. */
  BAYS: V2[] = [
    [0.95, 3.4],
    [4.17, 6.6],
    [7.37, 9.75],
  ],
  PAIRS: V2[] = [
    [1.22, 3.15],
    [4.42, 6.34],
    [7.63, 9.56],
  ],
  LOOK: WindowLook = { w: 1, h: 2, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: SASH, fw: 0.09, deep: 0.3, arch: 0, room: 'office' }

// ---- the arcade ------------------------------------------------------------------------------------------------
/** Column of the arcade: a cube with round-headed faces turned upside down as its foot, two drums, a neck that goes from round
 *  to square, and a slab of two layers. Origin in its axis at the height 0. */
export function columnOf(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    b = 0.33, // half the width of the foot
    [r0, r1] = [0.305, 0.285]
  box(out.hit, [0, 0, -DEEP], 0.6, 0.6, SPRING + DEEP, 0, 'plain')
  if (!fine) {
    lathe(
      m,
      [0, 0, 0],
      [
        [r0, -DEEP],
        [r1 * 1.08, SPRING],
      ],
      5,
      SHAFT,
    )
    return out
  }
  const n = 6,
    /** Upper edge of a face of the foot, x from −1 to 1. */ top = (x: number) => 0.17 + 0.175 * Math.sqrt(Math.max(0, 1 - x * x)),
    turnBy = (k: number, x: number, y: number, z: number): V3 => {
      const [c, s] = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ][k]
      return [x * c - y * s, x * s + y * c, z]
    }
  m.wear = 1.3
  for (let k = 0; k < 4; k++) {
    const l = Array.from({ length: n + 1 }, (_, i) => -1 + (2 * i) / n)
    m.face([turnBy(k, -b, -b, -DEEP), turnBy(k, b, -b, -DEEP), ...[...l].reverse().map(x => turnBy(k, x * b, -b, top(x)))], FOOT)
    for (let i = 0; i < n; i++) {
      const at = (x: number): V3 => {
        const a = -Math.PI / 2 + (x * Math.PI) / 4
        return turnBy(k, Math.cos(a) * r0, Math.sin(a) * r0, 0.36)
      }
      m.face([turnBy(k, l[i] * b, -b, top(l[i])), turnBy(k, l[i + 1] * b, -b, top(l[i + 1])), at(l[i + 1]), at(l[i])], tone(FOOT, 1.12))
    }
  }
  m.wear = 1
  // the lower drum is a finger thicker than the shaft and ends in a small slope
  lathe(
    m,
    [0, 0, 0],
    [
      [r0, 0.33],
      [r0, 1.075],
      [r1 + 0.006, 1.1],
    ],
    18,
    tone(SHAFT, 0.97),
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [r1 + 0.004, 1.1],
      [r1, 1.6],
      [r1 - 0.006, 2.075],
      [r1 - 0.02, 2.085],
    ],
    18,
    SHAFT,
  )
  // the neck: an octagon below, a square above
  const h = 0.308,
    c = 0.128
  m.paint(tone(SHAFT, 1.02))
  for (let k = 0; k < 4; k++) {
    m.face([turnBy(k, -c, -h, 2.08), turnBy(k, c, -h, 2.08), turnBy(k, h + 0.01, -h - 0.01, 2.235), turnBy(k, -h - 0.01, -h - 0.01, 2.235)])
    m.face([turnBy(k, c, -h, 2.08), turnBy(k, h, -c, 2.08), turnBy(k, h + 0.01, -h - 0.01, 2.235)])
  }
  m.face(
    [0, 1, 2, 3].flatMap(k => [turnBy(3 - k, c, -h, 2.08), turnBy(3 - k, -c, -h, 2.08)]),
    tone(SHAFT, 0.7),
  )
  // the slab: two layers, both slanted below
  const layer = (z0: number, z1: number, z2: number, a: number, e: number, p: Paint) => {
    const q = (r: number, z: number) =>
        [
          [-r, -r],
          [r, -r],
          [r, r],
          [-r, r],
        ].map(([x, y]): V3 => [x, y, z]),
      l = [q(a, z0), q(e, z1), q(e, z2)]
    m.paint(p)
    m.face([...l[0]].reverse())
    for (const [i, j] of [
      [0, 1],
      [1, 2],
    ])
      for (let s = 0; s < 4; s++) m.face([l[i][s], l[i][(s + 1) % 4], l[j][(s + 1) % 4], l[j][s]])
    m.face(l[2])
  }
  layer(2.235, 2.275, 2.325, 0.27, 0.335, SHAFT)
  layer(2.33, 2.34, SPRING, 0.335, 0.348, tone(SHAFT, 1.03))
  return out
}
function arcade(out: Part, fine: boolean) {
  const m = out.m,
    r = random('stones13')
  fresh(m, () =>
    m.face(
      frontRing(
        L,
        ARCHES,
        [
          [L, LOW],
          [0, LOW],
        ],
        fine,
      ).map(q => F.at(q[0], q[1])),
      WHITE,
    ),
  )
  out.hit.face(
    frontRing(
      L,
      ARCHES,
      [
        [L, THIRD],
        [0, THIRD],
      ],
      false,
    ).map(q => F.at(q[0], q[1])),
  )
  const col = columnOf(fine)
  for (const u of COLUMNS) out.put(col, F.at(u, 0, -0.31))
  out.put(col, F.at(L - 0.3, 0, -0.3))
  ARCHES.forEach((a, i) =>
    bowStones(m, bowOf(a), {
      w: RINGS,
      t: T,
      lip: fine ? 0.012 : 0.01,
      n: fine ? 16 : 4,
      steps: 1,
      p: RING,
      under: tone(RING, 0.93),
      tones: () => (fine ? r.range(0.96, 1.03) : 1),
      lo: i ? (ARCHES[i - 1].u1 + a.u0) / 2 : 0.19,
      hi: i < 2 ? (a.u1 + ARCHES[i + 1].u0) / 2 : a.u1 + RINGS,
    }),
  )
  const outer = (a: Arch, k0: number, k1: number, n: number) =>
      Array.from({ length: n + 1 }, (_, i) => onBow(bowOf(a), k0 + ((k1 - k0) * i) / n, RINGS)),
    d = 0.012
  // at the left a strip of stones, long and short ones, between a white edge and the first arch
  flat(
    m,
    [
      [0, SPRING],
      ...outer(ARCHES[0], 0, 0.3, fine ? 5 : 2).filter(q => q[0] < 0.68),
      [0.68, 3.84],
      [0.68, 4.35],
      [0.5, 4.35],
      [0.5, LOW],
      [0.2, LOW],
      [0.2, 2.75],
      [0, 2.75],
    ],
    d,
    STONE,
  )
  // at the right the stones of the corner
  flat(
    m,
    [[EDGE, SPRING], [EDGE, 3.41], [10.0, 3.41], ...outer(ARCHES[2], 0.79, 1, fine ? 4 : 1).slice(fine ? 1 : 1)],
    d,
    tone(STONE, 0.86),
  )
  if (!fine) return void F.panel(m, 10.13, 3.41, EDGE, LOW, d, STONE)
  corner(
    m,
    [
      [3.41, 3.715, 1],
      [3.715, 4.02, 0],
      [4.02, 4.35, 1],
      [4.35, LOW, 0],
    ],
    r,
  )
  // one block carries both rings between the arches
  for (const i of [0, 1]) {
    const [l, q] = [outer(ARCHES[i], 1, 0.87, 2), outer(ARCHES[i + 1], 0.13, 0, 2)],
      top = 3.03,
      cut = (a: V2[]) => a.map((e): V2 => [e[0], Math.min(e[1], top)])
    flat(m, [...cut(l), ...cut(q)], d, tone(RING, 1.02))
    out.on(F, spotOf(fine), (ARCHES[i].u1 + ARCHES[i + 1].u0) / 2, 3.26)
  }
}
/** Corner stones of the front: long ones (1) reach 47 cm from the corner, short ones 32. Heights are read off the photo. */
function corner(m: Mesh, rows: [v0: number, v1: number, long: number][], r: ReturnType<typeof random>) {
  for (const [v0, v1, long] of rows) F.panel(m, L - (long ? 0.47 : 0.32), v0, EDGE, v1, 0.012, tone(STONE, r.range(0.94, 1.05)))
}

// ---- strings that run round the corner ----------------------------------------------------------------------------
/** The way of a string in plan: from the left party wall round the corner into the flank of the oriel, which has strings of its own. */
const way = (u0: number): V2[] => [[u0, 0], [L, 0], plan(ORIEL_AT.s0 + 0.03)],
  // [out of the wall, height above 59.84]
  STRING1: V2[] = [
    [0, 4.65],
    [0.03, 4.652],
    [0.03, 4.79],
    [0.048, 4.8],
    [0.048, 4.885],
    [0.085, 4.905],
    [0.085, 4.945],
    [0, 4.975],
  ],
  STRING2: V2[] = [
    [0, 5.62],
    [0.03, 5.635],
    [0.03, 5.67],
    [0.055, 5.675],
    [0.055, 5.725],
    [0.105, 5.745],
    [0.13, 5.77],
    [0.13, 5.795],
    [0, 5.815],
  ],
  ARCHITRAVE: V2[] = [
    [0, 8.555],
    [0.02, 8.56],
    [0.02, 8.612],
    [0.036, 8.616],
    [0.036, 8.664],
    [0.052, 8.668],
    [0.052, 8.7],
    [0.085, 8.725],
    [0.085, 8.745],
    [0.02, 8.758],
    [0.02, 8.97],
  ],
  CORNICE: V2[] = [
    [0.02, 8.97],
    [0.05, 8.985],
    [0.07, 9.03],
    [0.07, 9.17],
    [0.15, 9.178],
    [0.19, 9.195],
    [0.21, 9.215],
    [0.27, 9.225],
    [0.27, 9.265],
    [0.295, 9.285],
  ],
  COVER: V2[] = [
    [0.295, 9.285],
    [0.298, 9.305],
    [0, 9.335],
  ],
  STRING3: V2[] = [
    [0, 12.565],
    [0.03, 12.575],
    [0.03, 12.63],
    [0.06, 12.645],
    [0.065, 12.685],
    [0.12, 12.7],
    [0.15, 12.735],
    [0.17, 12.755],
    [0.17, 12.79],
    [0, 12.82],
  ]
function strings(out: Part, fine: boolean) {
  const m = out.m,
    low = (p: V2[]): V2[] =>
      fine ? p : [p[0], [Math.max(...p.map(q => q[0])), (p[0][1] + p[p.length - 1][1]) / 2 + 0.05], p[p.length - 1]]
  run(m, way(0), low(STRING1), 0, STONE, [fine, false])
  run(m, way(0), low(STRING2), 0, STONE, [fine, false])
  if (fine) run(m, way(0.17), ARCHITRAVE, 0, STONE, [true, false])
  run(
    m,
    way(0),
    fine
      ? CORNICE
      : [
          [0.02, 8.97],
          [0.29, 9.27],
        ],
    0,
    STONE,
    [false, false],
  )
  run(m, way(0), COVER, 0, LEAD, [false, false])
  // the third string runs round the foot of the gable, which is 18 cm wider than the house; on the side wall it goes on a hand lower
  run(
    m,
    [
      [0, 0],
      [WIDE, 0],
      [WIDE, 0.36],
      [L - 0.02, 0.36],
    ],
    low(STRING3),
    0,
    STONE,
    [fine, false],
  )
  run(m, [plan(0.3), plan(3.72)], low(STRING3), -0.09, STONE, [false, fine])
  if (!fine) return
  // end of the main cornice over No 12, as one shape with its lead
  toward(
    m,
    [...CORNICE, ...COVER.slice(1)].map((q): V3 => [0, -q[0], q[1]]),
    [-1, 0, 0],
    STONE,
  )
  gaps(m, way(0), { step: 0.088, w: 0.03, d: 0.051, v0: 4.818, v1: 4.872 }, SHADE)
  gaps(m, way(0), { step: 0.076, w: 0.028, d: 0.058, v0: 5.682, v1: 5.718 }, SHADE)
  teeth(m, way(0), { step: 0.104, w: 0.06, d0: 0.07, d1: 0.125, v0: 9.075, v1: 9.172 }, STONE)
  // the plaster was painted not long before every photo: only a little streaking under the strings
  for (const [v, k] of [
    [4.65, 0.22],
    [5.62, 0.12],
    [12.565, 0.22],
  ])
    out.stain('ledge', F, 0.1, v - (v > 5 ? 0.35 : 0.5), L - 0.1, v, k)
  out.stain('ledge', F, 0.2, 8.57 - 0.6, L - 0.1, 8.56, 0.25)
}

// ---- the two floors ---------------------------------------------------------------------------------------------------
/** Half column before the post of a double window: a pedestal with a sunk panel, a fluted shaft, a head with two scrolls.
 *  Origin in its axis at the sill. */
function halfColumn(): Part {
  const out = new Part(),
    m = out.m,
    foot = 0.23 // from the axis to the face of the pedestal
  bar(m, F, -0.175, 0, 0.175, 0.6, -0.1, foot - 0.09, STONE)
  frameOf(m, -0.175, 0.05, 0.175, 0.56, 0.05, foot - 0.09, foot - 0.075, STONE)
  F.block(m, -0.195, 0, 0.195, 0.05, -0.1, foot - 0.06, STONE)
  F.block(m, -0.2, 0.6, 0.2, 0.645, -0.1, foot - 0.045, tone(STONE, 1.04))
  F.block(m, -0.17, 0.645, 0.17, 0.685, -0.1, foot - 0.08, STONE)
  lathe(
    m,
    [0, 0, 0],
    [
      [0.15, 0.68],
      [0.155, 0.71],
      [0.128, 0.735],
      [0.128, 0.755],
    ],
    10,
    STONE,
    Math.PI,
    Math.PI * 2,
  )
  // flutes: narrow edges, broad hollows
  const n = 9,
    q = (i: number, z: number): V3 => {
      const a = Math.PI + (Math.PI * i) / (2 * n),
        r = (i % 2 ? 0.104 : 0.128) * (1 - 0.06 * ((z - 0.7) / 1.8))
      return [Math.cos(a) * r, Math.sin(a) * r, z]
    }
  for (let i = 0; i < 2 * n; i++) m.face([q(i, 0.75), q(i + 1, 0.75), q(i + 1, 2.5), q(i, 2.5)], tone(STONE, i % 2 ? 0.92 : 1.03))
  // head
  lathe(
    m,
    [0, 0, 0],
    [
      [0.122, 2.5],
      [0.135, 2.52],
      [0.15, 2.57],
    ],
    10,
    STONE,
    Math.PI,
    Math.PI * 2,
  )
  F.block(m, -0.15, 2.585, 0.15, 2.68, -0.05, 0.115, STONE)
  for (const s of [-1, 1]) {
    const u = s * 0.142
    lathe2(m, u, 2.62, 0.062, -0.05, 0.128, STONE)
    knob(m, u, 2.62, 0.024, 0.128, 0.016, tone(STONE, 0.95), 6)
  }
  F.block(m, -0.19, 2.69, 0.19, 2.74, -0.1, 0.15, tone(STONE, 1.03))
  return out
}
/** Short round bar that points to the street: the rolls of a head, seen from the front as circles. */
export function lathe2(m: Mesh, u: number, v: number, r: number, d0: number, d1: number, p: Paint, n = 10) {
  m.paint(p)
  const at = (i: number, d: number) => F.at(u + Math.cos((i / n) * Math.PI * 2) * r, v + Math.sin((i / n) * Math.PI * 2) * r, d)
  for (let i = 0; i < n; i++) m.face([at(i, d1), at(i, d0), at(i + 1, d0), at(i + 1, d1)])
  m.face(Array.from({ length: n }, (_, i) => at(i, d1)))
}
/** Moves the courses of a stone texture up or down on the faces drawn since `from`, so that its joints meet those of the photo. */
function shift(m: Mesh, from: number, dv: number) {
  for (let i = from; i < m.verts; i++) if (Math.abs(m.pos[i * 3 + 2]) > 0.01) m.uv[i * 2 + 1] *= (m.pos[i * 3 + 2] + dv) / m.pos[i * 3 + 2]
}
function firstFloor(out: Part, fine: boolean) {
  const m = out.m,
    back = -0.37,
    piers: V2[] = [
      [0.2, BAYS[0][0]],
      [BAYS[0][1], BAYS[1][0]],
      [BAYS[1][1], BAYS[2][0]],
      [BAYS[2][1], L],
    ],
    look = { ...LOOK, w: 1.1, h: LINTEL - 5.82, sashes: 2, transom: 0.494, fw: 0.085 }
  fresh(m, () => F.panel(m, 0, BAND - 0.02, L, 5.65, 0, WHITE))
  if (!fine) {
    F.panel(m, 0.2, FIRST, L, 8.97, 0, ASHLAR) // up to the main cornice: the architrave is left out from afar
    F.panel(m, 0, FIRST, 0.2, SECOND, 0, WHITE)
    for (const [a, b] of BAYS) for (const u of [a, b - 1.1]) out.panes.add(F, u, 5.82, u + 1.1, LINTEL, 0.02, look, 0.4)
    return
  }
  // the white edge at the left lies a little behind the ashlar
  fresh(m, () => F.panel(m, 0, FIRST, 0.2, SECOND, -0.03, WHITE))
  m.face([F.at(0.2, FIRST, -0.03), F.at(0.2, FIRST, 0), F.at(0.2, 8.97, 0), F.at(0.2, 8.97, -0.03)], STONE)
  const from = m.verts
  for (const [a, b] of piers) F.panel(m, a, FIRST, b, LINTEL + 0.02, 0, ASHLAR)
  for (const [a, b] of BAYS) {
    m.face([F.at(a, FIRST, 0), F.at(a, FIRST, back - 0.02), F.at(a, LINTEL, back - 0.02), F.at(a, LINTEL, 0)], ASHLAR)
    m.face([F.at(b, FIRST, back - 0.02), F.at(b, FIRST, 0), F.at(b, LINTEL, 0), F.at(b, LINTEL, back - 0.02)], ASHLAR)
  }
  shift(m, from, 0.11)
  const column = halfColumn()
  BAYS.forEach(([a, b], i) => {
    const c = (a + b) / 2
    // sill and lintel of the recess
    m.face([F.at(a, FIRST + 0.005, 0.02), F.at(b, FIRST + 0.005, 0.02), F.at(b, FIRST + 0.005, back), F.at(a, FIRST + 0.005, back)], LEAD)
    m.face([F.at(a, LINTEL, back - 0.02), F.at(b, LINTEL, back - 0.02), F.at(b, LINTEL, 0.02), F.at(a, LINTEL, 0.02)], tone(STONE, 0.95))
    bar(m, F, c - 0.125, FIRST, c + 0.125, LINTEL, back - 0.01, back + 0.09, STONE)
    out.on(F, column, c, FIRST, -0.21)
    for (const [u, s] of [
      [a, 0.31],
      [b - 1.1, 0.73],
    ])
      out.panes.add(F, u, 5.82, u + 1.1, LINTEL, back, look, (s + i * 0.29) % 1)
  })
  // corner stones of the white band: at the left behind a white edge, at the right round the corner
  const r = random('band13')
  for (const [w, v0, v1] of [
    [0.5, BAND, 5.32],
    [0.7, 5.32, 5.65],
  ])
    F.panel(m, 0.2, v0, w, v1, 0.012, tone(STONE, r.range(0.95, 1.04)))
  corner(
    m,
    [
      [BAND, 5.28, 0],
      [5.28, 5.65, 1],
    ],
    r,
  )
}
function secondFloor(out: Part, fine: boolean) {
  const m = out.m,
    [v0, v1] = [10.0, 12.0],
    holes = PAIRS.flatMap(([a, b]): V2[] => [
      [a + 0.17, (a + b) / 2 - 0.085],
      [(a + b) / 2 + 0.085, b - 0.17],
    ]),
    ring = (a: number, b: number): V2[] => [
      [a, v0],
      [b, v0],
      [b, v1],
      [a, v1],
    ],
    look = { ...LOOK, w: 0.71, h: 2, fw: 0.1 }
  if (!fine) {
    F.panel(m, 0, SECOND, L, THIRD - 0.2, 0, WHITE)
    F.panel(m, L - 0.4, SECOND, L, THIRD - 0.2, 0.012, STONE)
    F.panel(m, 0.2, SECOND, 0.6, THIRD - 0.2, 0.012, STONE)
    for (const [a, b] of PAIRS) F.panel(m, a, 9.82, b, 12.17, 0.012, STONE)
    for (const [a, b] of holes) out.panes.add(F, a, v0, b, v1, 0.03, look, 0.6)
    return
  }
  fresh(m, () =>
    m.face(
      [
        [0, SECOND],
        [L, SECOND],
        [L, THIRD - 0.22],
        [0, THIRD - 0.22],
      ].map(q => F.at(q[0], q[1])),
      WHITE,
      holes.map(h => ring(...h).map(q => F.at(...q))),
    ),
  )
  PAIRS.forEach(([a, b], i) => {
    // frame of stone with "ears" where its long blocks reach into the plaster
    const half = (e: number, s: 1 | -1): V2[] => [
      [e, 9.82],
      [e, 10.0],
      [e + s * 0.11, 10.0],
      [e + s * 0.11, 10.21],
      [e, 10.21],
      [e, 11.8],
      [e + s * 0.11, 11.8],
      [e + s * 0.11, 12.0],
      [e, 12.0],
      [e, 12.17],
    ]
    flat(
      m,
      [...half(b, 1), ...half(a, -1).reverse()],
      0.014,
      STONE,
      [holes[2 * i], holes[2 * i + 1]].map(h => ring(...h)),
    )
    for (const h of [holes[2 * i], holes[2 * i + 1]]) {
      reveal(m, ring(...h), 0.25, tone(STONE, 0.97), 0.014)
      out.panes.add(F, h[0], v0, h[1], v1, -0.24, look, (h[0] * 0.37) % 1)
    }
    out.stain('sill', F, a, 9.45, b, 9.82, 0.25)
  })
  const r = random('second13')
  corner(
    m,
    [
      [SECOND, 9.56, 0],
      [9.56, 9.9, 1],
      [9.9, 10.37, 0],
      [10.37, 10.85, 1],
      [10.85, 11.32, 0],
      [11.32, 11.66, 1],
      [11.66, 12.05, 0],
      [12.05, 12.57, 1],
    ],
    r,
  )
  for (const [w0, w1, e] of [
    [SECOND, 9.56, 0],
    [9.56, 9.9, 1],
    [9.9, 10.37, 0],
    [10.37, 10.85, 1],
    [10.85, 11.32, 0],
    [11.32, 11.66, 1],
    [11.66, 12.05, 0],
    [12.05, 12.57, 0],
  ])
    F.panel(m, 0.2, w0, e ? 0.7 : 0.5, w1, 0.012, tone(STONE, r.range(0.94, 1.05)))
}

// ---- what hangs on the front ---------------------------------------------------------------------------------------------
function build(fine: boolean): Part {
  const out = new Part()
  passage(out, { L: 10.4, arches: ARCHES, t: T, D, top: CEIL, inner: PALE, ends: ['arch', 'open'] }, fine)
  arcade(out, fine)
  bakery(out, { L: 10.2, D, top: CEIL, wall: PALE }, fine)
  strings(out, fine)
  firstFloor(out, fine)
  secondFloor(out, fine)
  gable(out, fine)
  side(out, fine)
  roofs(out, fine)
  out.on(F, lampOf(fine), 10.16, 3.42)
  houseNo(out, '13', 0.34, 2.96, 0.016, 0.16)
  cornerSign(out, fine)
  // big dark letters on the white band; all photos from 2006 to 2019 show some there, the words are made up
  name(out, 'Backhaus am Turm', 5.3, 5.29, 5.6, 0.53, '#1e1c1b', 0.035)
  // a board across the south end of the arcade, seen through the side arch
  hangBoard(out, 'Backhaus am Turm', 9.62, 2.05, CEIL, { w: 2.3, h: 0.44 }, fine)
  if (fine) {
    // hidden sheet behind the front, up to the crown of the gable: the hollow house would let the sun shine on the insides of the
    // window openings. Only faces turned away from the sun throw a shadow, and those that look to the street are.
    out.m.face(
      [
        [0.1, 0.75, 4.6],
        [L - 0.12, 0.75, 4.6],
        [L - 0.12, 0.75, 13.4],
        [5.36, 0.75, 21.4],
        [0.1, 0.75, 13.4],
      ],
      PALE,
    )
  }
  return out
}
/** For counting triangles while modelling. */
export const pieces = {
  arcade,
  bakery: (out: Part, fine: boolean) => bakery(out, { L: 10.2, D, top: CEIL, wall: PALE }, fine),
  strings,
  firstFloor,
  secondFloor,
}
export { build, CEIL, D, SPRING, T }

export default landmark({
  title: 'Prinzipalmarkt 13',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_3201.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt13_2226.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_13_--_2022_--_0229.jpg',
    'https://commons.wikimedia.org/wiki/File:20190531_Giebelh%C3%A4user_Prinzipalmarkt_11-13,_M%C3%BCnster_(03539).jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Stadthausturm_--_2014_--_0269.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([214.65, 131.37], [211.35, 121.38], 59.84),
  build: ({ fine }) => build(fine),
})
