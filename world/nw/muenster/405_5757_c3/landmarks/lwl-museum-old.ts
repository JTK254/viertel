// The old house of 1908 at Domplatz, a stone front between Gothic and Renaissance, with the glass storey and the wide
// flat canopy that were set on top of it later. Outline from the survey; the heights of the flat roofs come from the
// official surface model, because the survey draws them one to three metres too low.
import { lump } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { bracket, cartouche, crossWindow, drop, greatWindow, portal, saintGeorge, tracery, TRIM, turret } from './lwl-museum-carving.ts'
import {
  along,
  ASHLAR,
  BLACK,
  deck,
  glaze,
  GRAVEL,
  grow,
  lay,
  raise,
  ROCK,
  span,
  type Bond,
  type Rect,
  type Wall,
} from './lwl-museum-wall.ts'

/** Top of the rough base, the string course, the main cornice, the glass storey and the edge of the canopy; then the same for the bay. */
const BASE = 4.3,
  STRING = 10.1,
  CORNICE = 15,
  ATTIC = 15.95,
  EDGE = 18.05,
  BAY = 17,
  BAYTOP = 18.6,
  BAYEDGE = 20.9
const A0: V2 = [20.8, 211.1],
  A1: V2 = [0.4, 213],
  A2: V2 = [0.5, 213.6],
  A3: V2 = [-11, 214.7],
  A4: V2 = [-11.6, 208.9],
  A5: V2 = [-12.1, 209],
  A6: V2 = [-13.3, 197.3],
  A7: V2 = [-11.1, 197.1],
  A8: V2 = [-12.6, 181.8],
  A9: V2 = [-2.6, 181],
  AA: V2 = [-3.3, 174.6],
  AB: V2 = [3.9, 173.9],
  AC: V2 = [17.3, 172.5],
  AD: V2 = [25.4, 173.8],
  AE: V2 = [26.1, 182],
  AF: V2 = [27, 193.3],
  B0: V2 = [34.2, 210.3],
  B1: V2 = [20.9, 211.6],
  B2: V2 = [19.2, 193.8],
  B3: V2 = [33.3, 192.7],
  B4: V2 = [34.2, 202],
  B5: V2 = [33.1, 202.2]
/** Middle of the portal on the north wall and the height of its threshold. */
const DOOR = 10.2,
  SILL = 0.42

/** An opening: left edge, foot, right edge, head, lights side by side, heights of its transoms over the foot. */
type Hole = readonly [u0: number, v0: number, u1: number, v1: number, cols: number, trans?: readonly number[], hood?: boolean]
/** A tracery panel: left edge, foot, right edge, head, fields. */
type Field = readonly [u0: number, v0: number, u1: number, v1: number, n: number, kind: 'lily' | 'arches']

export function oldHouse(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    kept = new Map<string, Part>(),
    once = (key: string, make: () => Part) => {
      if (!kept.has(key)) kept.set(key, make())
      return kept.get(key)!
    }
  /** A wall of the old house: rough base, smooth stone above, windows and panels cut out. */
  const wall = (
    a: V2,
    b: V2,
    name: string,
    o: { top?: number; low?: number; holes?: readonly Hole[]; fields?: readonly Field[]; cuts?: readonly Rect[]; rock?: boolean },
    more?: (w: Wall, L: number) => void,
  ) =>
    raise(out, a, b, `lwl-old-${name}`, (w, L) => {
      const top = o.top ?? CORNICE + 0.1,
        holes = o.holes ?? [],
        fields = o.fields ?? [],
        cuts: Rect[] = fine ? [...holes, ...fields].map(q => [q[0], q[1], q[2], q[3]] as const).concat(o.cuts ?? []) : [],
        stone = (r: Rect, bond: Bond) => lay(w.m, w.f, r, cuts, bond, w.r, fine)
      if (o.rock !== false) stone([0, o.low ?? -1, L, BASE - 0.1], ROCK)
      stone([0, o.rock === false ? (o.low ?? -1) : BASE - 0.1, L, top], ASHLAR)
      for (const [u0, v0, u1, v1, cols, trans = [], hood = true] of holes) {
        const [x, y] = [u1 - u0, v1 - v0]
        w.p.on(
          w.f,
          once(`w${x.toFixed(2)}/${y.toFixed(2)}/${cols}/${trans}/${hood}`, () => crossWindow(x, y, cols, trans, fine, hood)),
          (u0 + u1) / 2,
          v0,
        )
      }
      for (const [u0, v0, u1, v1, n, kind] of fields) {
        const [x, y] = [u1 - u0, v1 - v0]
        w.p.on(
          w.f,
          once(`t${x.toFixed(2)}/${y.toFixed(2)}/${n}/${kind}`, () => tracery(x, y, n, fine, kind)),
          u0,
          v0,
        )
      }
      more?.(w, L)
    })
  /** Rows of small teeth under a moulding. */
  const teeth = (w: Wall, u0: number, u1: number, v: number, h: number, step: number, d: number) => {
    if (!fine) return
    w.m.paint(TRIM)
    const n = Math.round((u1 - u0) / step)
    for (let i = 0; i < n; i++) {
      const u = u0 + ((u1 - u0) * (i + 0.25)) / n
      w.f.block(w.m, u, v, u + step / 2, v + h, 0, d)
    }
  }
  const drops = (w: Wall, us: readonly number[], v: number, h = 0.62) => {
    if (fine)
      for (const u of us)
        w.p.on(
          w.f,
          once(`d${h}`, () => drop(0.3, h, 0.24, true)),
          u,
          v - h,
        )
  }

  // ---- north front, from the bay to the portal and on to the wing in the west
  const first = (u0: number, u1: number, c: number): Hole => [u0, 5.4, u1, 8.35, c, [1.75]],
    second = (u0: number, u1: number, c: number): Hole => [u0, 10.55, u1, 13.15, c, [1.5]],
    low = (u0: number, u1: number, c: number): Hole => [u0, 1.35, u1, 3.4, c, [], false],
    LISENES = [1.2, 7.4, 13.5, 19.25]
  wall(
    A0,
    A1,
    'middle',
    {
      holes: [
        low(1.45, 2.4, 1),
        low(3.4, 5.5, 2),
        low(6.35, 7.25, 1),
        low(13.15, 14.1, 1),
        low(15.2, 17.4, 2),
        low(18.4, 19.35, 1),
        first(1.35, 2.4, 1),
        first(3.25, 5.4, 2),
        first(6.3, 7.3, 1),
        first(13.15, 14.2, 1),
        first(15.15, 17.35, 2),
        first(18.4, 19.4, 1),
        second(2.05, 2.95, 1),
        second(3.4, 5.4, 2),
        second(5.85, 6.75, 1),
        second(8.15, 9.05, 1),
        second(9.45, 11.45, 2),
        second(11.85, 12.75, 1),
        second(14.15, 15.05, 1),
        second(15.45, 17.45, 2),
        second(17.85, 18.75, 1),
      ],
      fields: [
        [3.55, 13.7, 5.25, 14.6, 3, 'arches'],
        [9.6, 13.7, 11.3, 14.6, 3, 'arches'],
        [15.6, 13.7, 17.3, 14.6, 3, 'arches'],
      ],
      cuts: [
        [DOOR - 1.2, -1, DOOR + 1.2, 4.7],
        [DOOR - 0.7, 6.7, DOOR + 0.7, 9.05],
      ],
    },
    (w, L) => {
      w.p.on(w.f, portal(fine), DOOR, SILL)
      for (const u of LISENES) {
        w.f.block(w.m, u - 0.17, STRING + 0.3, u + 0.17, CORNICE, 0, fine ? 0.13 : 0.1, TRIM)
        if (!fine) continue
        w.p.on(
          w.f,
          once('foot', () => drop(0.44, 0.55, 0.2, true)),
          u,
          STRING - 0.3,
        )
        w.p.on(
          w.f,
          once('head', () => drop(0.4, 0.8, 0.24, true)),
          u,
          CORNICE - 0.75,
        )
      }
      // flat relieving arches in the masonry over the windows of the first floor
      if (fine)
        for (const u of [4.32, 16.25])
          for (let i = -5; i <= 5; i++) {
            const c = u + i * 0.24
            w.m.face(
              [
                w.f.at(c - 0.1, 8.74, 0.05),
                w.f.at(c + 0.1, 8.74, 0.05),
                w.f.at(c + 0.1 + i * 0.014, 9.2 - i * i * 0.004, 0.05),
                w.f.at(c - 0.1 + i * 0.014, 9.2 - i * i * 0.004, 0.05),
              ],
              { mat: 'stone', tint: '#b3a789' },
            )
          }
      teeth(w, 0, L, STRING - 0.1, 0.1, 0.17, 0.09)
      teeth(w, 0, L, CORNICE - 0.12, 0.13, 0.2, 0.13)
      drops(w, [2.5, 6.3, 8.6, 12.3, 14.6, 18.3], CORNICE - 0.1, 0.5)
      if (fine) downpipe(w, 0.25)
    },
  )
  const AXES = [3, 5.88, 8.78]
  wall(
    A2,
    A3,
    'wing',
    {
      holes: AXES.flatMap(u => [
        [u - 0.98, 1.3, u + 0.98, 3.4, 2, [], false] as Hole,
        [u - 0.9, 5.4, u + 0.9, 8.3, 2, [1.6]] as Hole,
        [u - 0.9, 10.45, u + 0.9, 13.3, 2, [1.55]] as Hole,
      ]),
      fields: AXES.flatMap(u => [
        [u - 0.98, 8.68, u + 0.98, 9.45, 4, 'arches'] as Field,
        [u - 0.98, 13.7, u + 0.98, 14.6, 4, 'arches'] as Field,
      ]),
    },
    (w, L) => {
      teeth(w, 0, L, STRING - 0.1, 0.1, 0.17, 0.09)
      teeth(w, 0, L, CORNICE - 0.12, 0.13, 0.2, 0.13)
      drops(w, [0.35, 1.6, 4.44, 7.33, 10.1, L - 0.35], CORNICE - 0.1)
    },
  )
  wall(A3, A4, 'west1', {}, (w, L) => {
    teeth(w, 0, L, STRING - 0.1, 0.1, 0.17, 0.09)
    teeth(w, 0, L, CORNICE - 0.12, 0.13, 0.2, 0.13)
    drops(w, [0.35, 2.3, 4.2], CORNICE - 0.1)
    w.p.on(w.f, cartouche(fine), 3.35, 7.45)
    if (fine) downpipe(w, L - 0.45)
  })
  wall(A1, A2, 'step1', {})
  wall(A4, A5, 'step2', {})
  // ---- the sides towards the courts: no free photo shows them, so they keep to the pattern of the front
  const quiet = (us: readonly number[], w = 1.7): Hole[] =>
    us.flatMap(u => [
      [u, 1.35, u + w, 3.3, 2, [], false] as Hole,
      [u, 5.4, u + w, 8.3, 2, [1.7]] as Hole,
      [u, 10.5, u + w, 13.2, 2, [1.5]] as Hole,
    ])
  wall(A5, A6, 'west2', { holes: quiet([1.6, 5, 8.4]) }, (w, L) => {
    teeth(w, 0, L, STRING - 0.1, 0.1, 0.17, 0.09)
    drops(w, [0.4, 4.15, 7.55, L - 0.4], CORNICE - 0.1)
  })
  wall(A6, A7, 'step3', {})
  wall(A7, A8, 'west3', { holes: quiet([1.6, 5.3, 9, 12.4]) })
  wall(A8, A9, 'south1', { low: 10 })
  wall(A9, AA, 'south2', { low: 10 })
  wall(AA, AB, 'south3', { holes: quiet([2.6]) })
  wall(AB, AC, 'south4', { holes: quiet([1.2, 4.4, 7.6, 10.8]) })
  wall(AC, AD, 'south5', {})
  wall(AD, AE, 'east1', { holes: quiet([1.6, 5]) })
  wall(AE, AF, 'east2', { holes: quiet([1.4, 5, 8.4]) })
  // stair tower at the back
  const apse: V2[] = Array.from({ length: fine ? 17 : 7 }, (_, i): V2 => {
    const a = Math.PI + (i / (fine ? 16 : 6)) * Math.PI
    return [20.5 + Math.cos(a) * 3.15, 174 + Math.sin(a) * 3.15]
  })
  prism(m, [...apse, [23.65, 180], [17.35, 180]], -1, 18.95, { mat: 'stone', tint: '#c2b8a0' }, GRAVEL)
  sweep(
    m,
    [[17.35, 180], ...apse, [23.65, 180], [17.35, 180]],
    [
      [0, -0.3],
      [0.12, -0.2],
      [0.12, 0],
      [-0.3, 0],
    ],
    19.1,
    TRIM,
  )
  for (const y of [173.8, 175.8])
    lathe(
      m,
      [20.3, y, 18.95],
      [
        [0.8, 0],
        [0.8, 0.2],
        [0.66, 0.42],
        [0.36, 0.58],
        [0, 0.64],
      ],
      fine ? 14 : 6,
      { mat: 'metal', tint: '#c7ccce' },
    )

  // ---- the great bay on the corner
  const g = greatWindow(fine),
    lilies = (us: readonly number[], w: number): Field[] => us.map(u => [u, BAY + 0.3, u + w, BAYTOP - 0.28, 2, 'lily'] as Field)
  wall(
    B0,
    B1,
    'bay',
    {
      top: BAYTOP - 0.1,
      holes: [
        ...[2.05, 4.1, 8.2, 10.3].map(u => [u, 1.35, u + 1.3, 3.38, 1, [], false] as Hole),
        ...[1.8, 3.92, 8, 10.05].map(u => [u, 5.35, u + 1.55, 8.35, 1, [1.8]] as Hole),
      ],
      fields: lilies([0.75, 2.25, 9.75, 11.3], 1.32),
      cuts: g.cuts,
    },
    (w, L) => {
      w.p.put(g.part, [0, 0, 0])
      teeth(w, 0, L, STRING - 1, 0.1, 0.17, 0.09)
      balcony(w, fine, once)
      const f = w.f
      // cornices of the parapet stop at the raised field over the arch
      for (const [a, b] of [
        [0, 3.75],
        [9.65, L],
      ]) {
        w.m.paint(TRIM)
        f.block(w.m, a, BAY - 0.1, b, BAY + 0.06, 0, 0.14)
        f.block(w.m, a, BAY + 0.06, b, BAY + 0.16, 0, 0.08)
        teeth(w, a, b, BAY - 0.2, 0.1, 0.17, 0.08)
      }
      // the raised field over the arch, of the same stones as the wall
      f.block(w.m, 3.75, BAYTOP - 0.1, 9.65, 19.25, -0.5, 0.05, { mat: 'stone', tint: ASHLAR.tints[0][0] })
      lay(w.m, new Face(f.at(0, 0, 0.055), f.n), [3.75, BAY - 0.4, 9.65, 19.25], [], ASHLAR, w.r, fine)
      f.block(w.m, 3.7, 19.25, 9.7, 19.4, -0.55, 0.14, TRIM)
      for (const u of [5.2, 8.2]) f.block(w.m, u - 0.09, 17.6, u + 0.09, 19.25, 0, 0.16, TRIM)
      for (const u of [3.8, 9.6]) {
        f.block(w.m, u - 0.24, BAY - 0.5, u + 0.24, 19.1, 0, 0.3, TRIM)
        if (!fine) continue
        f.block(w.m, u - 0.34, 18.75, u + 0.34, 18.95, 0, 0.42, TRIM)
        f.block(w.m, u - 0.3, 19.1, u + 0.3, 19.3, 0, 0.36, TRIM)
        w.p.on(
          f,
          once('head', () => drop(0.4, 0.8, 0.24, true)),
          u,
          BAY - 1.2,
        )
        lump(w.m, f.at(u, 17.6, 0.32), 0.14, TRIM, 1.4, 3, 7)
      }
    },
  )
  wall(
    B5,
    B0,
    'east3',
    {
      top: BAYTOP - 0.1,
      holes: [
        [0.5, 5.35, 2.72, 8.4, 2, [1.8]],
        [4.75, 5.35, 7.05, 8.4, 2, [1.8]],
      ],
      fields: lilies([0.75, 3.4, 6.05], 1.32),
    },
    (w, L) => {
      w.p.on(w.f, saintGeorge(fine), 3.1, 12.55)
      teeth(w, 0, L, STRING - 0.1, 0.1, 0.17, 0.09)
      teeth(w, 0, L, BAY - 0.2, 0.1, 0.17, 0.08)
      if (fine) downpipe(w, 0.22)
    },
  )
  wall(
    B3,
    B4,
    'east4',
    {
      top: BAYTOP - 0.1,
      holes: [
        [2.3, 2.45, 7.1, 3.85, 3, [], false],
        [2.3, 5.4, 7.1, 8.4, 3, [1.8]],
        [2.3, 10.45, 7.1, 14.9, 3, [1.6, 3.1]],
      ],
      fields: lilies([0.9, 2.6, 5.3, 7.05], 1.32),
    },
    (w, L) => {
      teeth(w, 0, L, STRING - 0.1, 0.1, 0.17, 0.09)
      teeth(w, 0, L, BAY - 0.2, 0.1, 0.17, 0.08)
    },
  )
  wall(B4, B5, 'step4', { top: BAYTOP - 0.1 })
  wall(AF, B3, 'south6', {
    top: BAYTOP - 0.1,
    holes: [
      [2.2, 5.4, 4, 8.3, 2, [1.7]],
      [2.2, 10.5, 4, 13.2, 2, [1.5]],
    ],
  })
  wall(B1, B2, 'over1', { top: BAYTOP - 0.1, low: ATTIC, rock: false })
  wall(B2, AF, 'over2', { top: BAYTOP - 0.1, low: ATTIC, rock: false })
  for (const q of [B0, B1, B4, B3]) out.put(turret(fine), [q[0] + (q === B1 ? -0.02 : 0.02), q[1] + (q === B3 ? 0 : 0.02), 15.75])

  // ---- mouldings that run round the house
  const run = (path: V2[], z: number, prof: V2[]) =>
    sweep(m, path, fine ? prof : [prof[0], prof[Math.floor(prof.length / 2)], prof[prof.length - 1]], z, TRIM)
  const plinth: V2[] = [
      [0, -0.16],
      [0.07, -0.12],
      [0.1, -0.02],
      [0.04, 0.05],
      [0, 0.12],
    ],
    course: V2[] = [
      [0, 0],
      [0.11, 0.03],
      [0.17, 0.1],
      [0.17, 0.18],
      [0.08, 0.24],
      [0, 0.32],
    ],
    crown: V2[] = [
      [0, 0],
      [0.14, 0.04],
      [0.2, 0.12],
      [0.34, 0.2],
      [0.38, 0.3],
      [0.38, 0.4],
      [0.1, 0.46],
      [-0.05, 0.46],
      [-0.05, 0.9],
      [-0.5, 0.95],
    ],
    west: V2[] = [A1, A2, A3, A4, A5, A6, A7, A8],
    east: V2[] = [AF, B3, B4, B5, B0, B1]
  run([along(A0, A1, DOOR + 2.4), ...west], BASE, plinth)
  run([A0, along(A0, A1, DOOR - 2.4)], BASE, plinth)
  run([AF, B3, B4, B5, B0, B1], BASE, plinth)
  run([A0, ...west], STRING, course)
  run([AF, B3, B4, B5, B0, along(B0, B1, 1.45)], STRING, course)
  run([along(B0, B1, 13), B1], STRING, course)
  run([A0, ...west], CORNICE, crown)
  run([AA, AB, AC, AD, AE, AF], CORNICE, crown)
  run([...east.slice(0, 4), B0], BAY - 0.1, [
    [0, 0],
    [0.12, 0.03],
    [0.14, 0.12],
    [0.08, 0.16],
    [0, 0.26],
  ])
  const lid: V2[] = [
    [0, -0.26],
    [0.1, -0.22],
    [0.16, -0.12],
    [0.24, -0.06],
    [0.24, 0.04],
    [-0.4, 0.08],
    [-0.4, -0.5],
  ]
  sweep(m, [...east.slice(0, 5), along(B0, B1, 3.75)], lid, BAYTOP, TRIM)
  sweep(m, [along(B0, B1, 9.65), B1, B2, AF], lid, BAYTOP, TRIM)

  // ---- glass storey and canopy
  const flat: V2[] = [
      [20.9, 211.55],
      [-11, 214.6],
      [-13, 197.25],
      [-11.1, 197.1],
      [-12.6, 181.8],
      [-2.6, 181],
      [-3.3, 174.6],
      [25.35, 172.9],
      [27, 193.3],
      [19.2, 193.8],
    ],
    bay: V2[] = [B0, B1, B2, AF, B3, [34.35, 202]]
  hat(
    out,
    flat,
    [-0.75, -0.75, -0.6, -0.6, -0.6, -0.6, -0.6, -0.6, 0, 0],
    [1.05, 0.95, 0.1, 0.4, 0.1, 0.1, 0.4, 0.5, 0, 0],
    ATTIC,
    16.9,
    EDGE,
    fine,
  )
  hat(out, bay, [-0.8, -0.5, -0.5, -0.5, -0.7, -0.8], [1.1, 0.95, 0.5, 0.5, 0.9, 1], BAYTOP, 19.8, BAYEDGE, fine)
  deck(
    m,
    grow(
      flat,
      flat.map(() => -0.02),
    ),
    ATTIC - 0.05,
    GRAVEL,
  )
  deck(
    m,
    grow(
      bay,
      bay.map(() => -0.02),
    ),
    BAYTOP - 0.1,
    GRAVEL,
  )
  roofs(out, fine)

  // ---- what people bump into
  prism(
    out.hit,
    [A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, AA, AB, AC, [17.35, 172], [18.6, 170.9], [22.4, 170.9], [23.65, 173.4], AD, AE, AF, B2],
    -1.5,
    EDGE,
  )
  prism(out.hit, [B0, B1, B2, AF, B3, B4, B5], -1.5, BAYEDGE)
  const pier = (u0: number, u1: number, d: number, top: number) =>
    prism(out.hit, [along(A0, A1, u0, d), along(A0, A1, u1, d), along(A0, A1, u1, -0.1), along(A0, A1, u0, -0.1)], -1, top)
  pier(DOOR - 2.42, DOOR - 1.5, 0.86, 7)
  pier(DOOR + 1.5, DOOR + 2.42, 0.86, 7)
  return out
}

/** Rain pipe from the cornice to the ground. */
function downpipe(w: Wall, u: number) {
  const p: Paint = { mat: 'metal', tint: '#5f625c' }
  tube(w.m, [w.f.at(u, 0, 0.16), w.f.at(u, CORNICE + 0.05, 0.16)], 0.06, 8, p)
  for (let v = 1; v < CORNICE; v += 2.8) w.f.block(w.m, u - 0.08, v, u + 0.08, v + 0.06, 0, 0.24, p)
  w.f.block(w.m, u - 0.16, CORNICE - 0.75, u + 0.16, CORNICE - 0.35, 0, 0.32, p)
}

/** Stone balcony along the great window. */
function balcony(w: Wall, fine: boolean, once: (key: string, make: () => Part) => Part) {
  const [a, b] = [1.45, 13],
    D = 1.12,
    [z0, z1] = [9.22, 9.52],
    f = w.f,
    m = w.m
  m.paint(TRIM)
  f.block(m, a, z0, b, z1, 0, D + 0.1)
  for (let i = 0; i < 6; i++)
    w.p.on(
      f,
      once('bracket', () => bracket(fine)),
      a + 0.4 + ((b - a - 0.8) * i) / 5,
      z0 - 1,
    )
  const path: V2[] = [
    [a, 0],
    [a, -D],
    [b, -D],
    [b, 0],
  ]
  if (!fine) {
    f.block(m, a, z1, b, 10.5, 0, D, TRIM)
    return
  }
  // the parapet: posts, tracery between them, a heavy rail
  const sides: [Face, number, number][] = [
    [new Face([a, 0, 0], [-1, 0, 0]), -D, 1],
    [new Face([a, -D, 0], [0, -1, 0]), 0, 8],
    [new Face([b, -D, 0], [1, 0, 0]), 0, 1],
  ]
  for (const [g, u, n] of sides) {
    const L = n > 1 ? b - a : D,
      s = L / n
    for (let i = 0; i < n; i++) {
      const panel = once(`rail${s.toFixed(2)}`, () => tracery(s - 0.22, 0.72, n > 1 ? 2 : 1, true))
      w.p.on(g, panel, u + i * s + 0.11, z1 + 0.12, 0)
      m.paint(TRIM)
      g.block(m, u + i * s - 0.11, z1, u + i * s + 0.11, 10.45, -0.22, 0.05)
    }
    g.block(m, u + L - 0.11, z1, u + L + 0.11, 10.45, -0.22, 0.05)
    g.block(m, u, z1, u + L, z1 + 0.12, -0.2, 0.03)
    g.block(m, u, z1 + 0.84, u + L, 10.45, -0.2, 0.02)
    // its inner side, seen from the windows only
    m.face([g.at(u + L, z1, -0.2), g.at(u, z1, -0.2), g.at(u, 10.45, -0.2), g.at(u + L, 10.45, -0.2)])
  }
  sweep(
    m,
    path,
    [
      [0, -0.02],
      [0.1, 0],
      [0.13, 0.05],
      [0.1, 0.12],
      [-0.28, 0.12],
      [-0.28, -0.02],
    ],
    10.44,
    TRIM,
  )
  sweep(
    m,
    path,
    [
      [0.1, -0.02],
      [0.18, 0.04],
      [0.18, 0.12],
      [0.06, 0.16],
      [0, 0.2],
    ],
    z1 - 0.2,
    TRIM,
  )
}

/** Glass wall set back from the edge, and over it a canopy whose grey underside rises to a thin black edge. */
function hat(out: Part, ring: V2[], inn: number[], ext: number[], z0: number, z1: number, edge: number, fine: boolean) {
  const m = out.m,
    glass = grow(ring, inn),
    lip = grow(ring, ext),
    n = ring.length,
    SOFFIT: Paint = { mat: 'plain', tint: '#4f524f' },
    v = (q: V2, z: number): V3 => [q[0], q[1], z]
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [glass[i], glass[(i + 1) % n], lip[i], lip[(i + 1) % n]],
      L = span(a, b),
      k = Math.max(1, Math.round(L / 1.55))
    if (ext[i] > 0) {
      const f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
      glaze(out, f, [0, z0, L, z1 + 0.1], 0, { sashes: k, frame: '#46605a', fw: 0.05, room: 'dark' })
    }
    m.face([v(a, z1), v(c, edge - 0.2), v(d, edge - 0.2), v(b, z1)].reverse(), SOFFIT)
    m.face([v(c, edge - 0.2), v(d, edge - 0.2), v(d, edge), v(c, edge)], BLACK)
    if (!fine || ext[i] < 0.3) continue
    // black ribs under the panels, one along every corner
    const r = Math.max(1, Math.round(L / 2.35))
    for (let j = 0; j <= r; j++) {
      const t = j / r,
        p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z1 - 0.02],
        q: V3 = [c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t, edge - 0.21]
      tube(m, [p, q], 0.045, 4, BLACK)
    }
  }
  deck(m, lip, edge, { mat: 'roof-flat', tint: '#969081' })
  if (fine)
    sweep(
      m,
      lip,
      [
        [0.02, -0.22],
        [0.05, -0.22],
        [0.05, 0.05],
        [-0.25, 0.05],
        [-0.25, 0],
      ],
      edge,
      BLACK,
      true,
    )
}

/** Skylights and machines on the canopy, as the aerial picture shows them. */
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    WHITE: Paint = { mat: 'paint', tint: '#e3e2dc' },
    GREY: Paint = { mat: 'metal', tint: '#a7adae' }
  /** Long shed: outline at the foot, ridge along the longer axis. */
  const shed = (s: V2, n: V2, w: number, h: number) => {
    const L = span(s, n),
      f = (u: number, d: number, z: number): V3 => [...along(s, n, u, d), EDGE + z] as unknown as V3,
      r = w / 2
    m.face([f(0, r, 0), f(L, r, 0), f(L, r, 0.3), f(0, r, 0.3)], WHITE)
    m.face([f(L, -r, 0), f(0, -r, 0), f(0, -r, 0.3), f(L, -r, 0.3)], WHITE)
    m.face([f(0, r, 0.3), f(L, r, 0.3), f(L, 0, h), f(0, 0, h)], WHITE)
    m.face([f(L, -r, 0.3), f(0, -r, 0.3), f(0, 0, h), f(L, 0, h)], WHITE)
    m.face([f(0, -r, 0), f(0, r, 0), f(0, r, 0.3), f(0, 0, h), f(0, -r, 0.3)], WHITE)
    m.face([f(L, r, 0), f(L, -r, 0), f(L, -r, 0.3), f(L, 0, h), f(L, r, 0.3)], WHITE)
    if (fine) for (let u = 1.2; u < L; u += 1.2) tube(m, [f(u, r + 0.01, 0.31), f(u, 0, h + 0.02), f(u, -r - 0.01, 0.31)], 0.03, 4, GREY)
  }
  shed([-8.8, 199], [-8.3, 206.5], 3.4, 1.4)
  shed([-4.8, 198.4], [-4.3, 206], 3.3, 1.4)
  shed([-7.6, 182.9], [-6.7, 194.7], 4, 1.5)
  shed([2.4, 175.7], [4.1, 195.8], 4.4, 1.6)
  shed([7.1, 175.4], [8.8, 195.5], 4.3, 1.6)
  shed([12.1, 175], [13.8, 195.1], 4.2, 1.6)
  for (const [x, w] of [
    [4.4, 2.2],
    [9, 2.2],
    [13.8, 2.2],
  ])
    box(m, [x, 198.3, EDGE], w, 4.2, 0.8, 0.08, GREY)
  box(m, [-1.2, 181.9, EDGE], 2.4, 6.6, 2.5, 0.08, GREY)
  box(m, [18.4, 184.5, EDGE], 2.1, 3.7, 2.7, 0.08, GREY)
  box(m, [22.3, 186, EDGE], 4, 9.6, 0.7, 0.08, WHITE)
}
