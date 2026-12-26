// The old house of 1908 at Domplatz, a stone front between Gothic and Renaissance, with the glass storey and the wide
// flat canopy that were set on top of it later. Outline from the survey; the heights of the flat roofs come from the
// official surface model, because the survey draws them one to three metres too low.
import { lump } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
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
  EDGE = 18.26,
  BAY = 17,
  BAYTOP = 18.6,
  BAYEDGE = 20.8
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
    },
  )
  wall(A3, A4, 'west1', {}, (w, L) => {
    teeth(w, 0, L, STRING - 0.1, 0.1, 0.17, 0.09)
    teeth(w, 0, L, CORNICE - 0.12, 0.13, 0.2, 0.13)
    drops(w, [0.35, 2.3, 4.2], CORNICE - 0.1)
    w.p.on(w.f, cartouche(fine), 3.35, 7.45)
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
  wall(B1, A0, 'step5', { top: ATTIC }) // the bay stands half a metre before the long front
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

  // ---- walls inside the walls. Only faces turned away from the sun throw shadows, so without them light falls through the hollow house, out of its windows and under its doors
  const inner = (a: V2, b: V2, d: number, top: number) => {
    const L = span(a, b),
      n: V3 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0],
      f = new Face([a[0] - n[0] * d, a[1] - n[1] * d, 0], n)
    m.face([f.at(0, -1, 0), f.at(L, -1, 0), f.at(L, top, 0), f.at(0, top, 0)], { mat: 'plain', tint: '#3a3733' })
  }
  inner(A0, A3, 1.9, ATTIC)
  inner(A3, A8, 1.2, ATTIC)
  inner(B1, A0, 0.6, ATTIC)
  inner(B0, B1, 1.2, BAYTOP)
  inner(B1, B2, 1.2, BAYTOP)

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
  const court = (n: number) => Array<null>(n).fill(null)
  hat(
    out,
    flat,
    [-0.75, -0.75, -0.6, -0.6, -0.6, -0.6, -0.6, -0.6, 0, 0],
    [1.05, 0.95, 0.1, 0.4, 0.1, 0.1, 0.4, 0.5, 0, 0],
    [
      { at: [0, 2.2, 4.1, 8.35, 12.5, 16.75, 20.7, 24.85, 29, 32], fill: { 0: 'solid', 1: 'curtain', 6: 'curtain' } },
      { at: [0, 2, 6.1, 10.2, 14.3, 18], fill: { 3: 'curtain' } },
      ...court(8),
    ],
    ATTIC,
    17.53,
    EDGE,
    fine,
  )
  hat(
    out,
    bay,
    [-0.8, -0.5, -0.5, -0.5, -0.7, -0.8],
    [1.1, 1.25, 0.5, 0.5, 0.9, 1],
    [
      { at: [0, 1.9, 3.85, 5.8, 7.75, 9.7, 11.65, 14], fill: { 0: 'blind', 1: 'blind', 5: 'blind', 6: 'blind' } },
      { at: [0, 2.05, 3.4, 6, 8.65, 11, 13.6, 18], fill: { 1: 'blind', 4: 'blind' } },
      ...court(2),
      { at: [0, 3.1, 6.2, 9.6], fill: { 1: 'blind' } },
      { at: [0, 2.8, 5.6, 9], fill: { 0: 'blind', 2: 'blind' } },
    ],
    BAYTOP,
    20.15,
    BAYEDGE,
    fine,
  )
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
  if (fine)
    for (const u of [6.85, 7.75, 9.15, 11.8, 14.2, 16.45, 20.5, 24.5, 28.4, 32.2]) {
      const q = along(flat[0], flat[1], u, 0.85)
      tube(
        m,
        [
          [q[0], q[1], EDGE],
          [q[0], q[1], EDGE + 0.5],
        ],
        0.03,
        3,
        { mat: 'paint', tint: '#e8e8e2' },
      )
    }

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

/** What closes the glass storey between two thick uprights. */
type Fill = 'glass' | 'solid' | 'curtain' | 'blind'
/** One side of the glass storey: where the thick uprights stand, in metres from its start, and what is not clear glass between them. */
type Glazed = { at: readonly number[]; fill?: Readonly<Record<number, Fill>> }

/**
 * Glass wall set back from the edge, and over it a flat canopy: a pale metal edge in two steps, a dark gap below it, a grey
 * underside that is nearly level, and black brackets that grow thinner towards the edge. One looks into the rooms behind
 * the sides that are given in `sides`; the others, towards the courts, have painted panes.
 */
function hat(
  out: Part,
  ring: V2[],
  inn: number[],
  ext: number[],
  sides: readonly (Glazed | null)[],
  z0: number,
  z1: number,
  edge: number,
  fine: boolean,
) {
  const m = out.m,
    glass = grow(ring, inn),
    lip = grow(ring, ext),
    gap = grow(
      ring,
      ext.map(d => d - 0.07),
    ),
    n = ring.length,
    foot = edge - 0.54,
    r = random(`hat${edge}`),
    PALE: Paint = { mat: 'paint', tint: '#c6cacb' },
    SOFFIT: Paint = { mat: 'plaster', tint: '#a3a19e' },
    POST: Paint = { mat: 'paint', tint: '#34302f' },
    // the clear glass of the game has no colour of its own, so everything behind it carries the green of these panes
    ROOM: Paint = { mat: 'plain', tint: '#39453f' },
    v = (q: V2, z: number): V3 => [q[0], q[1], z]
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [glass[i], glass[(i + 1) % n], gap[i], gap[(i + 1) % n]],
      L = span(a, b),
      f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
      side = sides[i]
    m.face([v(b, z1), v(d, foot), v(c, foot), v(a, z1)], SOFFIT)
    if (!fine) m.face([v(c, foot), v(d, foot), v(d, edge), v(c, edge)], PALE)
    if (!fine || !side) {
      if (ext[i] > 0)
        glaze(out, f, [0, z0, L, z1], 0, { sashes: Math.max(1, Math.round(L / 2.1)), frame: '#3b4643', fw: 0.05, room: 'dark' })
      continue
    }
    const at = side.at.map(u => Math.min(L, u)),
      D = ext[i] - inn[i] - 0.07,
      deep = 2.6
    // the room: a wall at its back, a ceiling, a few dark things standing about
    f.panel(m, -0.1, z0 - 0.1, L + 0.1, z1, -deep, ROOM)
    m.face([f.at(L, z1 - 0.02, 0), f.at(0, z1 - 0.02, 0), f.at(0, z1 - 0.02, -deep), f.at(L, z1 - 0.02, -deep)], {
      mat: 'plain',
      tint: '#4a5750',
    })
    m.paint(POST)
    f.panel(m, 0, z0, L, z0 + 0.09, 0.012)
    f.panel(m, 0, z1 - 0.05, L, z1, 0.012)
    for (let k = 0; k + 1 < at.length; k++) {
      const [u0, u1] = [at[k], at[k + 1]],
        fill = side.fill?.[k] ?? 'glass',
        s = Math.max(1, Math.round((u1 - u0) / 2.1))
      if (fill === 'solid') {
        f.panel(m, u0, z0, u1, z1, 0, { mat: 'paint', tint: '#5d534d' })
        continue
      }
      f.panel(out.clear, u0, z0, u1, z1, 0, { mat: 'plain', tint: '#ffffff' })
      if (fill === 'curtain') f.panel(m, u0 + 0.1, z0 + 0.1, u1 - (u1 - u0) * 0.22, z1 - 0.03, -0.22, { mat: 'plain', tint: '#b9b3a8' })
      if (fill === 'blind') f.panel(m, u0 + 0.05, z0 + 0.1, u1 - 0.05, z1 - 0.03, -0.16, { mat: 'plain', tint: '#86b3a8' })
      for (let j = 1; j < s; j++) f.panel(m, u0 + ((u1 - u0) * j) / s - 0.022, z0, u0 + ((u1 - u0) * j) / s + 0.022, z1, 0.012, POST)
      if (fill === 'glass' && u1 - u0 > 3) {
        const u = r.range(u0 + 0.4, u1 - 1.8),
          w = r.range(0.5, 1.3)
        f.block(m, u, z0, u + w, z0 + r.range(0.7, 1.25), -deep + 0.2, -r.range(0.9, 1.5), {
          mat: 'plain',
          tint: r.pick(['#37423b', '#4c4a3f', '#2d3634']),
        })
      }
    }
    // thick uprights with a bracket under the canopy, a thin joint in the underside between two of them
    const bar = (u: number, w: number, x: number) => {
      const e = Math.max(-0.3, Math.min(L + 0.3, u + x)),
        q = (s: number, t: number, low: number): V3 => f.at((t ? e : u) + s * w, (t ? foot : z1) - low, t ? D : 0)
      m.paint(BLACK)
      m.face([q(-1, 0, 0.26), q(1, 0, 0.26), q(1, 1, 0.07), q(-1, 1, 0.07)].reverse())
      m.face([q(-1, 0, 0), q(-1, 0, 0.26), q(-1, 1, 0.07), q(-1, 1, 0)])
      m.face([q(1, 0, 0.26), q(1, 0, 0), q(1, 1, 0), q(1, 1, 0.07)])
    }
    at.forEach((u, k) => {
      if (k && k + 1 < at.length) {
        f.block(m, u - 0.06, z0, u + 0.06, z1, 0, 0.09, POST)
        bar(u, 0.04, 0)
      }
      if (k + 1 === at.length || at[k + 1] - u < 3) return
      const c = (u + at[k + 1]) / 2,
        q = (x: number, t: number): V3 => f.at(c + x, (t ? foot : z1) - 0.004, t ? D : 0)
      m.face([q(-0.015, 0), q(0.015, 0), q(0.015, 1), q(-0.015, 1)].reverse(), BLACK)
    })
  }
  if (!fine) return deck(m, lip, edge, { mat: 'roof-flat', tint: '#746d62' })
  // the corners: an upright, and a bracket that runs out to the corner of the edge
  for (let i = 0; i < n; i++) {
    const h = (i + n - 1) % n
    if (!sides[i] || !sides[h]) continue
    const [a, c] = [glass[i], gap[i]],
      L = span(a, c),
      f = new Face([a[0], a[1], 0], [(c[1] - a[1]) / L, -(c[0] - a[0]) / L, 0]),
      q = (u: number, z: number, d: number) => f.at(u, z, d)
    prism(
      m,
      (
        [
          [-0.07, -0.07],
          [0.07, -0.07],
          [0.07, 0.07],
          [-0.07, 0.07],
        ] as V2[]
      ).map((e): V2 => [a[0] + e[0], a[1] + e[1]]),
      z0,
      z1,
      POST,
    )
    m.paint(BLACK)
    m.face([q(0, z1 - 0.26, 0.05), q(L, foot - 0.07, 0.05), q(L, foot, 0.05), q(0, z1, 0.05)])
    m.face([q(L, foot - 0.07, -0.05), q(0, z1 - 0.26, -0.05), q(0, z1, -0.05), q(L, foot, -0.05)])
    m.face([q(0, z1 - 0.26, -0.05), q(L, foot - 0.07, -0.05), q(L, foot - 0.07, 0.05), q(0, z1 - 0.26, 0.05)])
  }
  deck(m, lip, edge - 0.03, { mat: 'roof-flat', tint: '#746d62' })
  // the edge: a broad pale strip of metal, a ledge, a narrower strip where moss grows, and the dark gap over the underside
  sweep(
    m,
    lip,
    [
      [0.03, -0.25],
      [0.03, -0.235],
      [0, -0.23],
      [0, 0],
      [-0.25, 0],
      [-0.25, 0.11],
      [-1.05, 0.11],
      [-1.05, -0.05],
    ],
    edge,
    PALE,
    true,
  )
  sweep(
    m,
    lip,
    [
      [-0.07, -0.36],
      [-0.015, -0.36],
      [-0.015, -0.25],
      [0.03, -0.25],
    ],
    edge,
    { mat: 'paint', tint: '#a4a698' },
    true,
  )
  sweep(
    m,
    gap,
    [
      [0, -0.54],
      [0, -0.36],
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
    // a band of clear glass runs across the long ones near their southern end
    if (L < 15) return
    const PANE: Paint = { mat: 'plain', tint: '#34495a' }
    for (const [p, q] of [
      [2.7, 3.45],
      [3.6, 4.35],
    ]) {
      m.face([f(p, r + 0.01, 0.31), f(q, r + 0.01, 0.31), f(q, 0.1, h + 0.01), f(p, 0.1, h + 0.01)], PANE)
      m.face([f(q, -r - 0.01, 0.31), f(p, -r - 0.01, 0.31), f(p, -0.1, h + 0.01), f(q, -0.1, h + 0.01)], PANE)
    }
  }
  shed([-8.8, 199], [-8.3, 206.5], 3.4, 1.4)
  shed([-4.8, 198.4], [-4.3, 206], 3.3, 1.4)
  shed([-7.6, 182.9], [-6.7, 194.7], 4, 1.5)
  shed([2.4, 175.7], [4.1, 195.8], 4.4, 1.6)
  shed([7.1, 175.4], [8.8, 195.5], 4.3, 1.6)
  shed([12.1, 175], [13.8, 195.1], 4.2, 1.6)
  shed([22, 181], [23.4, 191.2], 3.5, 1.3)
  // zinc hoods with a ridge, louvres in the gables and a pane on each slope (photo of 2019)
  for (const [x, y] of [
    [4.3, 198.5],
    [9.3, 198.1],
    [14, 197.6],
  ]) {
    const c = Math.cos(0.08),
      k = Math.sin(0.08),
      at = (u: number, v: number, z: number): V3 => [x + u * c - v * k, y + u * k + v * c, EDGE + z],
      low = [at(-2, -2.2, 0.5), at(2, -2.2, 0.5), at(2, 2.2, 0.5), at(-2, 2.2, 0.5)],
      [a, b] = [at(0, -2.2, 1.95), at(0, 2.2, 1.95)],
      // a sheet of glass on each slope
      pane = (s: number): V3[] => [
        at(s * 1.72, -1.2 * s, 0.75),
        at(s * 1.72, 1.2 * s, 0.75),
        at(s * 0.45, 1.2 * s, 1.67),
        at(s * 0.45, -1.2 * s, 1.67),
      ]
    box(m, [x, y, EDGE], 4, 4.4, 0.5, 0.08, GREY)
    m.face([low[1], low[2], b, a], GREY)
    m.face([low[3], low[0], a, b], GREY)
    // dark louvres fill both gables
    for (const g of [
      [low[0], low[1], a],
      [low[2], low[3], b],
    ])
      m.face(g, { mat: 'metal', tint: '#3d4246' })
    if (fine) for (const s of [-1, 1]) m.face(pane(s), { mat: 'plain', tint: '#5d7180' })
  }
  box(m, [-1.2, 181.9, EDGE], 2.4, 6.6, 2.5, 0.08, GREY)
  // cooling machine with two rows of fans
  box(m, [18.5, 184.5, EDGE], 2.1, 3.7, 2.5, 0.08, { mat: 'metal', tint: '#4b5153' })
  if (fine)
    for (let i = 0; i < 8; i++)
      box(m, [18 + (i % 2) * 0.98 - (i >> 1) * 0.07, 183.2 + (i >> 1) * 0.88 + (i % 2) * 0.08, EDGE + 2.5], 0.74, 0.74, 0.06, 0.08, {
        mat: 'paint',
        tint: '#1f262b',
      })
  // two flues and a hatch on the higher roof
  for (const [x, y] of [
    [24.4, 202.8],
    [28.4, 202.2],
  ])
    box(m, [x, y, BAYEDGE], 0.45, 0.8, 1, 0.08, WHITE)
  box(m, [23.7, 196.6, BAYEDGE], 1.2, 1.2, 0.45, 0.08, { mat: 'metal', tint: '#5f6462' })
}
