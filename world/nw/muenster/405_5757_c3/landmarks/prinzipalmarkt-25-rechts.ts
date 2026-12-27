// The front of No 26: red brick with light stone at the corners and round the windows, two wide arches on stout columns, a stepped
// gable with half-round pierced stones on its shoulders and top. Its own metres: s to the right from the wall it shares with No 25.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, sweep } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import {
  arcade,
  bar as rail,
  type Bow,
  bow,
  eightSided,
  fanOf,
  flat,
  leaded,
  leafColumnOf,
  tone,
  upright,
  voussoirs,
} from './prinzipalmarkt-25-zier.ts'
import { back, circle, edges, F, houseNo, name, solid, spotOf } from './markt-parts.ts'

export const L26 = 6.41
const DEEP = 0.62,
  T = 0.36,
  BRICK: Paint = { mat: 'brick-fine', tint: '#6e463d', uv: 1.2 }, // 13 courses to the metre
  STONE: Paint = { mat: 'stone', tint: '#b5a786' },
  WALL: Paint = { mat: 'dressed', tint: '#b3a585', uv: 0.9 },
  JOINT: Paint = { mat: 'stone', tint: '#c4b89b' },
  GREY: Paint = { mat: 'stone', tint: '#6c6963' }, // the stone on top has weathered to grey
  PLINTH: Paint = { mat: 'stone', tint: '#3a3837' },
  LEAD: Paint = { mat: 'metal', tint: '#384341' },
  WOOD: Paint = { mat: 'paint', tint: '#e2dfd6' }
export const BOWS: Bow[] = [
  { c: 1.495, r: 1.228, v: 2.451, foot: 2.14 },
  { c: 4.63, r: 1.268, v: 2.423, foot: 2.14 },
]
/** Stones in every arch. */
export const ARCS = 9
/** Brick hoods over the arches, struck from a point a little higher: from where to where they run, in degrees, below and above; both are 25 cm high. `cubes`: where the cut edge of the stones below carries its tiny cubes. */
const HOOD = [
    { c: 1.54, r: 1.49, lo: [29, 138], hi: [26, 138], cubes: [29, 144] },
    { c: 4.625, r: 1.49, lo: [42, 151], hi: [42, 154], cubes: [37, 149] },
  ] as const,
  MID = 2.53,
  HIGH = 1.74,
  /** Where stone ends and brick begins beside the hoods. */ LINE = 3.694

// ---- windows: a white wooden cross in a stone frame, leaded glass above, one clear pane below --------------------------
type Cross = { u: V2; v: V2; /** Outer edges of the stone frame. */ fu: V2; fv: V2; /** Wooden transom. */ bar: V2; lead: [number, number] }
const row = (v: V2, fv: V2, bar: V2, lead: [number, number], l: [number, number, number, number][]): Cross[] =>
    l.map(([a, b, c, d]) => ({ u: [b, c], v, fu: [a, d], fv, bar, lead })),
  WINDOWS: Cross[] = [
    ...row(
      [5.31, 8.29],
      [5.15, 8.456],
      [6.77, 6.92],
      [4, 6],
      [
        [0.71, 0.896, 2.096, 2.29],
        [2.415, 2.596, 3.81, 4.0],
        [4.12, 4.32, 5.53, 5.715],
      ],
    ),
    ...row(
      [9.81, 11.77],
      [9.625, 11.95],
      [10.74, 10.9],
      [4, 4],
      [
        [0.73, 0.903, 2.11, 2.29],
        [2.42, 2.596, 3.796, 3.98],
        [4.115, 4.3, 5.51, 5.696],
      ],
    ),
    ...row(
      [13.125, 14.69],
      [12.94, 14.86],
      [13.84, 14.0],
      [4, 3],
      [
        [1.765, 1.95, 2.896, 3.084],
        [3.34, 3.51, 4.45, 4.63],
      ],
    ),
  ]
const look = (w: number, h: number, o: Partial<WindowLook> = {}): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes: 2,
  transom: 0,
  bars: [1, 1],
  frame: '#e4e1d8',
  fw: 0.06,
  deep: 0.15,
  arch: 0,
  room: 'office',
  ...o,
})
const rect = (u: V2, v: V2): V2[] => [
  [u[0], v[0]],
  [u[1], v[0]],
  [u[1], v[1]],
  [u[0], v[1]],
]
function window(out: Part, g: Cross, i: number, fine: boolean) {
  const m = out.m,
    { u, v, bar } = g,
    [w, c, D] = [u[1] - u[0], (u[0] + u[1]) / 2, -0.15],
    seed = (0.173 * i + 0.09) % 1
  if (!fine) {
    flat(m, rect(g.fu, g.fv), 0.012, STONE)
    out.panes.add(F, u[0], v[0], u[1], v[1], 0.03, look(w, v[1] - v[0], { transom: (v[1] - bar[0]) / (v[1] - v[0]), fw: 0.08 }), seed)
    return
  }
  flat(m, rect(g.fu, g.fv), 0.008, STONE, [rect(u, v)])
  const q = rect(u, v)
  q.forEach((a, k) => {
    const b = q[(k + 1) % 4]
    m.face([F.at(...a, 0.008), F.at(...b, 0.008), F.at(...b, D), F.at(...a, D)], STONE)
  })
  out.panes.add(F, u[0], v[0] + 0.05, u[1], bar[0] + 0.03, D, look(w, bar[0] - v[0]), seed)
  out.panes.add(F, u[0], bar[1] - 0.03, u[1], v[1], D, look(w, v[1] - bar[1]), seed)
  const half = w / 2 - 0.038
  for (const s of [0, 1]) {
    const a = s ? c + 0.038 : u[0]
    leaded(out, a + 0.056, bar[1] + 0.03, a + half - 0.056, v[1] - 0.056, D + 0.004, g.lead, seed)
  }
  // the cross stands before the glass
  rail(m, F, c - 0.055, v[0] + 0.08, c + 0.055, v[1], D, D + 0.035, WOOD)
  rail(m, F, u[0], bar[0], u[1], bar[1], D, D + 0.055)
  // sill board with a dark drip
  rail(m, F, u[0], v[0], u[1], v[0] + 0.075, D, 0.03)
  F.panel(m, u[0] - 0.03, v[0] - 0.022, u[1] + 0.03, v[0], 0.024, { mat: 'paint', tint: '#4a4a48' })
}
/** Flat arch of bricks on end over a stone frame: `half` is half its span. */
function relief(out: Part, u: number, v: number, half: number) {
  const n = 5,
    at = (i: number, h: number): V2 => {
      const t = (i / n) * 2 - 1
      return [u + t * (half + h * 0.18), v + 0.055 * (1 - t * t) + h]
    }
  flat(out.m, [...Array.from({ length: n + 1 }, (_, i) => at(i, 0)), ...Array.from({ length: n + 1 }, (_, i) => at(n - i, 0.155))], 0.004, {
    ...(BRICK as object),
    mat: 'brick-fine',
    turn: true,
    k: 0.97,
  })
}

// ---- gable -------------------------------------------------------------------------------------------------
const STEP: V2 = [1.665, 4.765],
  [EAVE, TOP] = [15.38, 18.09],
  OUTLINE: V2[] = [
    [L26, LINE],
    [L26, EAVE],
    [STEP[1], EAVE],
    [STEP[1], TOP],
    [STEP[0], TOP],
    [STEP[0], EAVE],
    [0, EAVE],
    [0, LINE],
  ],
  /** Under the shoulders and the top: a small moulding, a band of dentils, a hollow, a slab. */
  CORNICE: V2[] = [
    [0, 0],
    [0.04, 0.02],
    [0.045, 0.085],
    [0.075, 0.09],
    [0.155, 0.145],
    [0.165, 0.185],
  ]
function cornice(out: Part, path: V2[], v: number, a: number, b: number, p: Paint) {
  const m = out.m
  sweep(m, path, CORNICE.slice(0, 2), v, p, false, false)
  sweep(m, path, CORNICE.slice(1, 3), v, tone(p, 0.6), false, false)
  sweep(m, path, CORNICE.slice(2), v, p, false, false)
  sweep(
    m,
    path,
    [
      [0.16, 0.18],
      [0.178, 0.21],
      [-0.02, 0.23],
    ],
    v,
    LEAD,
    false,
    false,
  )
  const n = Math.round((b - a) / 0.07)
  m.paint(tone(p, 1.1))
  for (let i = 0; i < n; i++) {
    const u = a + ((i + 0.5) * (b - a)) / n
    F.panel(m, u - 0.021, v + 0.027, u + 0.021, v + 0.077, 0.06)
  }
  out.stain('ledge', F, a, v - 1, b, v, 0.6)
}

export function rechts(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    hood = (i: 0 | 1, r: number, [a, b]: readonly [number, number], n: number) => bow(HOOD[i].c, MID, r, a, b, n),
    n = fine ? 9 : 3,
    // from right to left: where the bricks begin
    seam: V2[] = [[L26, LINE], ...hood(1, HIGH, HOOD[1].hi, n), ...hood(0, HIGH, HOOD[0].hi, n).slice(1), [0, LINE]],
    eye: V2 = [3.2, 16.8],
    round = circle(0.34, 14).map((q): V2 => [q[0] + eye[0], q[1] + eye[1]])
  flat(m, [...arcade(L26, BOWS, fine ? 10 : 5, fine ? 0.1 : 0), ...seam], 0, WALL)
  flat(m, [...OUTLINE.slice(1, -1), ...[...seam].reverse()], 0, BRICK, fine ? [...WINDOWS.map(g => rect(g.u, g.v)), round] : [])
  out.hit.face([...arcade(L26, BOWS, 6), ...OUTLINE].map(q => F.at(q[0], q[1])))
  WINDOWS.forEach((g, i) => window(out, g, i, fine))
  back(m, OUTLINE, T, BRICK)
  edges(m, OUTLINE, T, WALL) // the narrow sides are of stone from front to back

  // ---- corner stones: long and short in turn
  const stone = (a: number, b: number, v0: number, v1: number, k: number) => {
    F.panel(m, a, v0, b, v1, 0.008, tone(STONE, k))
    F.panel(m, L26 - b, v0, L26 - a, v1, 0.008)
  }
  if (!fine) stone(0, 0.34, LINE, EAVE - 0.1, 1)
  else {
    stone(0, 0.24, LINE, 4.275, 0.98)
    for (let k = 0; k < 11; k++) {
      const v = 4.275 + 0.994 * k
      stone(0, 0.435, v, v + 0.46, [1.03, 0.97, 1.0][k % 3])
      stone(0, 0.24, v + 0.465, Math.min(v + 0.99, EAVE - 0.17), [0.95, 1.02, 0.98][k % 3])
    }
    // the same on the narrow top
    for (let k = 0; k < 4; k++) {
      const v = 15.3 + 0.757 * k
      for (const s of [0, 1]) {
        const long: V2 = s ? [STEP[1] - 0.385, STEP[1]] : [STEP[0], STEP[0] + 0.385],
          short: V2 = s ? [STEP[1] - 0.2, STEP[1]] : [STEP[0], STEP[0] + 0.2]
        F.panel(m, long[0], v, long[1], v + 0.375, 0.008, tone(STONE, [1.02, 0.96, 1.0, 0.98][(k + s) % 4]))
        if (k < 3) F.panel(m, short[0], v + 0.38, short[1], v + 0.752, 0.008, tone(STONE, [0.95, 1.02, 0.98][(k + s) % 3]))
      }
    }
    for (const g of WINDOWS) relief(out, (g.fu[0] + g.fu[1]) / 2, g.fv[1], (g.u[1] - g.u[0]) / 2 + 0.11)
  }

  // ---- arches: a ring of smooth stones, tiny cubes on its cut edge, a hood of bricks on end
  if (fine) {
    BOWS.forEach((b, i) => {
      const h = HOOD[i]
      voussoirs(m, b, {
        w: 0.275,
        t: DEEP,
        n: ARCS,
        cut: 0.055,
        span: [h.cubes[0] - 4, h.cubes[1] + 4],
        vary: 0.06,
        p: STONE,
        edge: tone(STONE, 0.5),
        joint: JOINT,
        lo: i ? 3.04 : 0,
        hi: i ? L26 : 3.04,
        seed: 26 + i,
      })
      const [a0, a1] = h.cubes,
        k = Math.round(((((a1 - a0) * Math.PI) / 180) * b.r) / 0.05),
        q = (a: number, r: number, d: number) => F.at(b.c + Math.cos(a) * r, b.v + Math.sin(a) * r, d)
      m.paint(tone(STONE, 1.12))
      for (let j = 0; j < k; j++) {
        const a = ((a0 + ((j + 0.5) * (a1 - a0)) / k) * Math.PI) / 180,
          e = 0.0145 / b.r
        m.face([q(a + e, b.r + 0.004, -0.032), q(a - e, b.r + 0.004, -0.032), q(a - e, b.r + 0.038, 0.002), q(a + e, b.r + 0.038, 0.002)])
      }
      // bricks of the hood
      const c = 42
      for (let j = 0; j < c; j++) {
        const at = (l: readonly [number, number], r: number, t: number): V2 => {
          const a = ((l[0] + ((l[1] - l[0]) * t) / c) * Math.PI) / 180
          return [h.c + Math.cos(a) * r, MID + Math.sin(a) * r]
        }
        const g = 0.09
        m.face(
          [
            at(h.lo, h.r + 0.006, j + g),
            at(h.hi, HIGH - 0.006, j + g),
            at(h.hi, HIGH - 0.006, j + 1 - g),
            at(h.lo, h.r + 0.006, j + 1 - g),
          ].map(q => F.at(q[0], q[1], 0.006)),
          { mat: 'paint', tint: ['#74463b', '#693d35', '#7a4c3e', '#5d3d38', '#6f4137'][(j * 7 + i * 3) % 5] },
        )
      }
    })
    out.on(F, spotOf(true), 3.01, 3.4)
    const pin = { p: STONE, joint: JOINT, plinth: PLINTH }
    out.put(leafColumnOf({ ...pin, r: 0.298, a: 0.377, h: 0.315, v: 2.14, half: 1 }), [0.03, DEEP / 2, 0])
    out.put(leafColumnOf({ ...pin, r: 0.345, a: 0.41, h: 0.125, v: 2.14 }), [3.06, DEEP / 2, 0])
    rightPier(out)
  } else
    for (const [a, b] of [
      [0, 0.33],
      [2.74, 3.38],
      [5.95, L26],
    ])
      box(m, [(a + b) / 2, DEEP / 2, -0.25], b - a, DEEP, 2.4, 0, STONE)
  for (const [a, b] of [
    [0, 0.36],
    [2.68, 3.44],
    [5.9, L26],
  ])
    box(out.hit, [(a + b) / 2, DEEP / 2, -0.25], b - a, DEEP + 0.1, 2.4, 0, 'plain')

  // ---- cornices and the half-round stones on them
  const fan = fanOf(
      { r: 0.7, T: 0.5, p: GREY, field: 0.53, hub: 0.13, drops: [16, 53, 90, 127, 164].map(a => [a, 0.17, 0.5, 0.068] as const) },
      fine,
    ),
    [low, high] = [15.2, 17.92]
  if (fine) {
    cornice(
      out,
      [
        [0, T],
        [0, 0],
        [1.63, 0],
        [1.63, 0.06],
      ],
      low,
      0.05,
      1.62,
      GREY,
    )
    cornice(
      out,
      [
        [4.8, 0.06],
        [4.8, 0],
        [L26, 0],
        [L26, T],
      ],
      low,
      4.82,
      L26 - 0.05,
      GREY,
    )
    cornice(
      out,
      [
        [STEP[0], T],
        [STEP[0], 0],
        [STEP[1], 0],
        [STEP[1], T],
      ],
      high,
      STEP[0] + 0.03,
      STEP[1] - 0.03,
      GREY,
    )
  } else {
    for (const [a, b, v] of [
      [-0.12, 1.75, low],
      [4.68, L26 + 0.12, low],
      [STEP[0] - 0.15, STEP[1] + 0.15, high],
    ])
      solid(m, a, v + 0.03, b, v + 0.24, -T, 0.15, GREY)
  }
  for (const [u, v] of [
    [0.885, 15.63],
    [5.55, 15.63],
    [2.46, 18.31],
    [3.97, 18.31],
  ]) {
    if (fine) solid(m, u - 0.7, v - 0.24, u + 0.7, v, -0.48, 0.045, GREY) // hidden behind the cornice from below
    out.on(F, fan, u, v)
  }
  if (!fine) return out

  // ---- the round window
  const rim = circle(0.525, 14).map((q): V2 => [q[0] + eye[0], q[1] + eye[1]]),
    glass = circle(0.29, 14).map((q): V2 => [q[0] + eye[0], q[1] + eye[1]])
  flat(m, rim, 0.008, STONE, [round])
  round.forEach((q, i) => {
    const k = round[(i + 1) % round.length]
    m.face([F.at(...q, 0.008), F.at(...k, 0.008), F.at(...k, -0.16), F.at(...q, -0.16)], STONE)
    m.face([F.at(...glass[i], -0.145), F.at(...q, -0.145), F.at(...k, -0.145), F.at(...glass[(i + 1) % round.length], -0.145)], WOOD)
  })
  out.panes.add(
    F,
    eye[0] - 0.3,
    eye[1] - 0.3,
    eye[0] + 0.3,
    eye[1] + 0.3,
    -0.16,
    look(0.6, 0.6, { sashes: 1, bars: [2, 2], fw: 0.02, room: 'dark' }),
    0.31,
  )
  name(out, 'Haus Morgenrot', 3.04, 4.87, 1.75, 0.27, '#c9a452')
  houseNo(out, '26', 0.17, 2.75, 0.014, 0.22)
  return out
}
/** Left half of the stout eight-sided pier under the wall to No 27, with a plain square head. */
function rightPier(out: Part) {
  const m = out.m,
    p = new Part(),
    a = 0.44
  upright(p.m, eightSided(a + 0.065, -1), -0.25, 0.125, -1, PLINTH)
  upright(p.m, eightSided(a + 0.065, -1), 0.125, 0.23, -1, STONE)
  p.m.face(
    eightSided(a + 0.065, -1).map(q => [q[0], q[1], 0.23]),
    STONE,
  )
  for (const [z0, z1, e] of [
    [0.23, 0.3, 0.05],
    [0.3, 0.345, 0.025],
  ]) {
    upright(p.m, eightSided(a + e, -1), z0, z1, -1, STONE)
    p.m.face(eightSided(a + e, -1).map(q => [q[0], q[1], z1]))
  }
  upright(p.m, eightSided(a, -1), 0.345, 1.85, -1, STONE)
  out.put(p, [L26, a, 0])
  const u = 5.875,
    y: V2 = [-0.075, 2 * a + 0.075]
  box(m, [(u + L26) / 2, (y[0] + y[1]) / 2, 1.85], L26 - u, y[1] - y[0], 0.2, 0, STONE, true)
  sweep(
    m,
    [
      [L26, y[1]],
      [u, y[1]],
      [u, y[0]],
      [L26, y[0]],
    ],
    [
      [0, 0],
      [0.015, 0.01],
      [0.065, 0.05],
      [0.07, 0.09],
      [0, 0.092],
    ],
    2.048,
    STONE,
    false,
    false,
  )
}
