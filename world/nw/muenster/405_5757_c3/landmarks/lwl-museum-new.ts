// The new house of 2014: one long body of pale split sandstone between Domplatz and Rothenburg, with a sharp tip, big
// windows and two open courts. It is younger than the survey, so its outline was read off the official aerial picture,
// its roofs off the official surface model. The openings towards Domplatz, Pferdegasse and the forecourt were measured in
// photos with a camera fitted to both; those on the yards and at the far end of Rothenburg are guesses in the same manner.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  along,
  BLACK,
  CONCRETE,
  COPING,
  deck,
  flat,
  glaze,
  GRAVEL,
  raise,
  reveal,
  screen,
  SLAB,
  span,
  split,
  STEEL,
  STEP,
  UMBER,
  WHITE,
  type Rect,
  type Wall,
} from './lwl-museum-wall.ts'
import { CAFE, curtain, desk, FOYER, front, GALLERY, inside, lamp, MINT, post, table, windowRoom, type Room } from './lwl-museum-rooms.ts'

/** Heights: top of the parapet, lower edge of the stone, soffit below its white band, the café terrace. */
const T = 15.35,
  H = 4.2,
  S = 3.8,
  TERRACE = -0.66

// ---- the outline, counter-clockwise from the tip at Domplatz
const T1: V2 = [-21.8, 215.6],
  T0: V2 = [-22.75, 215.6],
  W1: V2 = [-35.4, 193.6],
  W2: V2 = [-40.6, 187],
  W3: V2 = [-44.1, 172.4],
  SW: V2 = [-62.6, 101.7],
  F1: V2 = [-38.6, 95.5],
  F2: V2 = [-39.3, 66.8],
  S1: V2 = [-20, 62.4],
  S2: V2 = [-6.05, 59.25],
  E1: V2 = [0.2, 78.4],
  E2: V2 = [-24.6, 84.5],
  E3: V2 = [-1.6, 173.4],
  Q: V2 = [-1.7, 174.5],
  /** Where it leans on the old house. */ K1: V2 = [-3.3, 174.6],
  K2: V2 = [-2.6, 181],
  K3: V2 = [-12.6, 181.8],
  D: V2 = [-12.45, 181.12],
  C: V2 = [-25.2, 182.6]
/** Upper wall behind the lower front at the entrance, and behind the set-back top floor in Rothenburg. */
const X: V2 = [-42.1, 171.9],
  R: V2 = [-4.8, 63.4]
/** The passage behind the tip: two corners at the court, one at the street (the other is W1). */
const P1 = along(T1, C, 4.3),
  P2 = along(T1, C, 13.9),
  P0 = along(T0, W1, 9.5)
/** The inner court. */
const NW: V2 = [-43.1, 138.8],
  NE: V2 = [-30.2, 135.2],
  SE: V2 = [-38, 104.6],
  SO: V2 = [-50.8, 108.6]
/** The way into it from the terrace: café corner in front, its inner end at the court. */
const J1 = along(SW, F1, 14.2, -0.5),
  J2 = along(SE, SO, 9.2)
const TOP: V2[] = [K1, K2, K3, D, C, T1, T0, W1, W2, X, W3, SW, F1, F2, S1, R, E1, E2, E3, Q]

/** A big window: white lintel over its whole width, a white field beside dark glass set deep into the wall. */
function display(w: Wall, q: Rect, field: 'left' | 'right', share: number, fine: boolean, depth = 4.5, sashes = 2) {
  const [u0, v0, u1, v1] = q,
    cut = field === 'left' ? u0 + (u1 - u0) * share : u1 - (u1 - u0) * share,
    top = v1 - 0.38,
    g: Rect = field === 'left' ? [cut, v0, u1, top] : [u0, v0, cut, top],
    h: Rect = field === 'left' ? [u0, v0, cut, top] : [cut, v0, u1, top]
  if (!fine) {
    w.f.panel(w.m, u0, top, u1, v1, 0.04, WHITE)
    w.f.panel(w.m, h[0], h[1], h[2], h[3], 0.04, WHITE)
  } else {
    w.f.block(w.m, u0, top, u1, v1, -0.4, 0.055, WHITE)
    reveal(w.m, w.f, [u0, v0, u1, top], -0.4, 0.01, WHITE, 't')
    w.f.block(w.m, h[0], h[1], h[2], h[3], -0.4, -0.07, WHITE)
    w.f.block(w.m, g[0] - 0.02, v0 - 0.06, g[2] + 0.02, v0, -0.4, 0.05, BLACK)
  }
  windowRoom(w, g, fine ? -0.34 : 0.04, sashes, depth, GALLERY, fine, 0.09)
}
/** Where two lines meet, each given by two points. */
const meet = (a: V2, b: V2, c: V2, d: V2): V2 => {
  const [x, y, z, w] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]],
    t = ((c[0] - a[0]) * w - (c[1] - a[1]) * z) / (x * w - y * z)
  return [a[0] + x * t, a[1] + y * t]
}

const SETT: Paint = { mat: 'sett-small', tint: '#a39c90' }
/** A row of thin dark lines: the open joints between big slabs. */
const JOINT: Paint = { mat: 'paint', tint: '#8f8b83' }
export function newHouse(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  const wall = (a: V2, b: V2, name: string, make: (w: Wall, L: number) => void) => raise(out, a, b, `lwl-${name}`, make)
  const stone = (w: Wall, whole: Rect, cuts: Rect[]) => split(w.p, w.f, whole, cuts, w.r, fine),
    /** The white band under the stone. */ band = (w: Wall, u0: number, u1: number) =>
      fine ? w.f.block(w.m, u0, S, u1, H, -0.5, 0.055, WHITE) : w.f.panel(w.m, u0, S, u1, H, 0, WHITE)
  const DEEP = fine ? -0.45 : 0

  // ---- Pferdegasse, from the tip to the south
  wall(T1, T0, 'tip', (w, L) => {
    stone(w, [0, H, L, T], [])
    flat(w.m, w.f, [0, -1.2, L, H], [], CONCRETE)
  })
  wall(T0, W1, 'west1', (w, L) => {
    stone(w, [0, -1.2, L, T], [[9.5, -2, L + 1, H]])
    band(w, 9.5, L)
  })
  wall(W1, W2, 'west2', (w, L) => stone(w, [0, -1.6, L, T], []))
  wall(W2, W3, 'west3', (w, L) => {
    stone(w, [0, -1.8, L, 13.35], [])
    w.f.block(w.m, 0, 13.35, L, 13.65, -0.4, 0.055, WHITE)
  })
  deck(m, [W2, W3, X], 13.65, WHITE)
  wall(W2, X, 'fin', (w, L) => {
    const n = 5
    for (let i = 0; i < n; i++) flat(w.m, w.f, [(L * i) / n + 0.01, 13.65, (L * (i + 1)) / n - 0.01, T], [], WHITE)
    if (fine) flat(w.m, w.f, [0, 13.65, L, T], [], BLACK, -0.02)
  })
  wall(X, W3, 'fin2', (w, L) => stone(w, [0, 13.65, L, T], []))
  const lib: Rect = [17, 5.6, 24.5, 11.75],
    white: Rect = [31.6, 9.5, 64.6, T]
  wall(W3, SW, 'west4', (w, L) => {
    const f = w.f,
      g = w.m
    stone(w, [0, -2.8, L, T], [[0.7, -3, 28.5, H], [52.5, -3, L + 1, H], lib, white])
    display(w, lib, 'left', 0.53, fine)
    band(w, 0.7, 28.5)
    band(w, 52.5, L)
    // the long white field below the parapet, in panels with open joints
    flat(g, f, white, [], { mat: 'paint', tint: '#a9a59c' }, fine ? -0.27 : 0)
    if (fine) {
      const n = 11
      for (let i = 0; i < n; i++) flat(g, f, [31.6 + (33 * i) / n + 0.012, 9.5, 31.6 + (33 * (i + 1)) / n - 0.012, T], [], WHITE, -0.25)
      reveal(g, f, white, -0.25, 0.02, CONCRETE, 't')
    }
    // pier and shop window beside the entrance
    flat(g, f, [17.5, -2, 28.5, S], [[20.8, -0.25, 28.3, S]], WHITE)
    if (fine) reveal(g, f, [20.8, -0.25, 28.3, S], -0.4, 0, WHITE, 't')
    windowRoom(w, [20.8, -0.25, 28.3, S], fine ? -0.35 : 0.01, 4, 5, FOYER, fine)
    // white base, dark panels and the glass of the café, which runs round the corner
    const e = L + DEEP
    flat(g, f, [52.5, -3.2, L, S], [[55.7, TERRACE, L, S]], WHITE)
    if (fine) {
      f.panel(g, 53.6, -2.1, 54.6, 0.1, 0.012, { mat: 'paint', tint: '#c9c5bb' })
      for (const [a, b, c, d] of [
        [53.6, -2.1, 53.62, 0.1],
        [54.58, -2.1, 54.6, 0.1],
        [53.6, 0.08, 54.6, 0.1],
      ])
        f.panel(g, a, b, c, d, 0.016, { mat: 'paint', tint: '#6d6a64' })
      reveal(g, f, [55.7, TERRACE, L, S], DEEP, 0, WHITE, 'tr')
    }
    const slots: Rect[] = [
      [56.9, 1.4, 57.9, 3],
      [61.7, 1.4, 62.6, 3],
    ]
    flat(g, f, [55.7, TERRACE, 65, S], slots, UMBER, fine ? DEEP + 0.03 : 0.01)
    for (const s of slots) glaze(w.p, f, s, fine ? DEEP - 0.05 : 0.02, { room: 'dark' })
    front(w, [65, TERRACE, e, S], fine ? DEEP : 0.01, 3, fine)
  })

  // ---- the forecourt
  const g1 = along(SW, F1, 0, DEEP),
    cafe: V2 = fine ? [g1[0] + 0.436, g1[1] + 0.116] : g1
  wall(SW, F1, 'south', (w, L) => {
    const q: Rect = [14.3, 5.6, 20.9, 11.75]
    stone(w, [0, H, L, T], [q])
    display(w, q, 'left', 0.28, fine)
    band(w, 0, L)
    w.f.panel(w.m, -DEEP, -3, 14.2, TERRACE, fine ? DEEP + 0.02 : 0, WHITE)
    // the white base turns the corner and stops at the first step
    w.f.panel(w.m, 0, -3, 0.5, TERRACE, 0, WHITE)
    if (fine) reveal(w.m, w.f, [0, -3, 0.5, TERRACE], DEEP, 0, WHITE, 'blr')
    const o: Rect[] = [
      [-DEEP, TERRACE, 7.6, S],
      [9.6, TERRACE, 14.2, S],
    ]
    front(w, o[0], DEEP, 4, fine)
    front(w, o[1], DEEP, 2, fine)
    w.f.panel(w.m, 7.6, TERRACE, 9.6, S, DEEP + 0.01, UMBER)
    if (fine) {
      for (const s of [-1, 1])
        w.f.block(w.m, 8.6 + s * 0.12 - 0.015, TERRACE + 0.9, 8.6 + s * 0.12 + 0.015, TERRACE + 1.9, DEEP, DEEP + 0.07, STEEL)
      w.f.panel(w.m, 8.59, TERRACE, 8.61, S - 1.2, DEEP + 0.016, BLACK)
    }
  })
  wall(F1, F2, 'court', (w, L) => {
    const q: Rect = [10.27, 5.6, 19.2, 10],
      f = w.f,
      g = w.m
    stone(w, [0, -3.4, L, T], [[-1, -4, 7.8, H], [14.15, -4, L + 1, H], q])
    display(w, q, 'left', 0.475, fine)
    band(w, 0, 7.8)
    band(w, 14.15, L)
    flat(g, f, [5, -3, 7.8, S], [], WHITE)
    front(w, [-DEEP, TERRACE, 5, S], DEEP, 3, fine)
    flat(g, f, [0, -3, 5, TERRACE], [], WHITE, DEEP)
    flat(g, f, [14.15, -3.4, 18.1, S], [], WHITE)
    if (fine) reveal(g, f, [18.1, -1.45, L, S], DEEP, 0, WHITE, 'tr')
    front(w, [18.1, -1.45, 19.4, S], DEEP, 1, fine)
    flat(g, f, [19.4, -1.45, 21.6, S], [], UMBER, DEEP + 0.01)
    front(w, [21.6, -1.45, L + DEEP, S], DEEP, 3, fine)
    flat(g, f, [18.1, -3.4, L, -1.45], [], CONCRETE)
    if (fine) {
      glaze(w.p, f, [20.3, -1.45, 21.45, 1], DEEP + 0.03, { room: 'dark' })
      for (const u of [20.2, 21.5]) f.block(g, u - 0.02, -0.7, u + 0.02, 0.6, DEEP, DEEP + 0.09, STEEL)
    }
  })

  // ---- Rothenburg: the offices of the art society and the museum
  const office = (w: Wall, u0: number, u1: number, v: number, seed: number) => {
    const n = Math.max(2, Math.round((u1 - u0) / 2.1)),
      q: Rect = [u0, v, u1, v + 1.95]
    if (!fine) return glaze(w.p, w.f, q, 0.02, { sashes: n, room: 'dark' }, seed)
    reveal(w.m, w.f, q, -0.26, 0.02, BLACK)
    glaze(w.p, w.f, q, -0.22, { sashes: n, fw: 0.07, room: 'dark' }, seed)
    // one leaf in three is a metal shutter for the night air
    const k = Math.floor(n / 2),
      a = u0 + ((u1 - u0) * k) / n
    w.f.block(w.m, a, v + 0.05, a + (u1 - u0) / n, v + 1.9, -0.2, -0.14, { mat: 'plain', tint: '#85807a' })
  }
  wall(F2, S1, 'rothenburg1', (w, L) => {
    const l: [number, number, number][] = [
      [1.1, 3, 5.75],
      [5.1, 13.6, 5.75],
      [16.2, 19, 5.75],
      [1.1, 7.3, 9],
      [9.5, 15.5, 9],
      [17.4, 19.2, 9],
      [1.1, 4.2, 12.2],
      [6.3, 12.7, 12.2],
      [15, 18.4, 12.2],
    ]
    stone(
      w,
      [0, H, L, T],
      l.map(q => [q[0], q[2], q[1], q[2] + 1.95]),
    )
    l.forEach((q, i) => office(w, q[0], q[1], q[2], (i * 0.37) % 1))
    band(w, 0, L)
    front(w, [-DEEP, -1.45, 15, S], DEEP, 7, fine)
    if (fine) {
      // a crossbar, and behind it a gallery that begins one pane from the corner
      const u = 0.45 + 14.55 / 7
      w.f.block(w.m, u, 2.36, 15, 2.5, DEEP - 0.07, DEEP + 0.035, BLACK)
      w.f.block(w.m, u + 0.6, 2.32, 14.95, 2.54, -4.6, -0.9, WHITE)
      for (let i = 0; i < 5; i++)
        w.f.block(w.m, u + 1.5 + i * 2.3, 2.54, u + 2.7 + i * 2.3, 3.25, -2, -1.4, { mat: 'wood', tint: '#6f6456' })
    }
    flat(w.m, w.f, [0, -3, 15, -1.45], [], CONCRETE)
    flat(w.m, w.f, [15, -3, L, S], fine ? [[16.4, -1.5, 18.3, 1.4]] : [], WHITE)
    if (fine) {
      reveal(w.m, w.f, [16.4, -1.5, 18.3, 1.4], -0.3, 0, WHITE)
      w.f.panel(w.m, 16.4, -1.5, 18.3, 1.4, -0.28, { mat: 'plain', tint: '#6d6965' })
      reveal(w.m, w.f, [-DEEP, -1.45, 15, S], DEEP, 0, WHITE, 'tl')
    }
  })
  wall(S1, S2, 'rothenburg2', (w, L) => {
    const l: [number, number, number][] = [
      [1.4, 6.6, 5.75],
      [8.6, 12.9, 5.75],
    ]
    stone(
      w,
      [0, H, L, 10.9],
      l.map(q => [q[0], q[2], q[1], q[2] + 1.95]),
    )
    l.forEach((q, i) => office(w, q[0], q[1], q[2], 0.2 + i * 0.4))
    band(w, 0, L)
    flat(
      w.m,
      w.f,
      [0, -3, L, S],
      fine
        ? [
            [2.2, -1.5, 6.4, S],
            [8.4, -1.5, 12.6, 2.4],
          ]
        : [],
      WHITE,
    )
    windowRoom(w, [2.2, -1.5, 6.4, S], fine ? -0.3 : 0.01, 2, 5, FOYER, fine)
    if (fine) {
      reveal(w.m, w.f, [2.2, -1.5, 6.4, S], -0.32, 0, WHITE, 't')
      reveal(w.m, w.f, [8.4, -1.5, 12.6, 2.4], -0.3, 0, WHITE)
      for (let i = 0; i < 16; i++)
        w.f.block(w.m, 8.4, -1.5 + i * 0.244, 12.6, -1.28 + i * 0.244, -0.28, -0.25, { mat: 'plain', tint: '#8b8782' })
    }
  })
  deck(m, [S1, S2, R], 10.5, GRAVEL)
  wall(S1, R, 'attic', (w, L) => flat(w.m, w.f, [0, 10.5, L, T], [], WHITE))
  sweep(
    m,
    [S1, S2, along(S2, E1, 4.3)],
    [
      [0, 0],
      [0.04, 0],
      [0.04, 0.07],
      [-0.35, 0.07],
      [-0.35, -0.35],
    ],
    10.9,
    COPING,
  )

  // ---- the plain sides: party wall, car park, lane behind the seminary. No free photo shows them: windows are guesses
  const PALE: Paint = { mat: 'plaster', tint: '#cdc4b0' }
  wall(S2, E1, 'east1', (w, L) => {
    flat(w.m, w.f, [0, -3, L, T], [[-1, 10.9, 4.35, T + 1]], PALE)
  })
  const plain = (a: V2, b: V2, name: string, low: number, l: [number, number, number, number][]) =>
    wall(a, b, name, (w, L) => {
      const cuts: Rect[] = l.map(q => [q[0], q[1], q[0] + q[2], q[1] + q[3]])
      flat(w.m, w.f, [0, low, L, T], fine ? cuts : [], PALE)
      cuts.forEach((q, i) => {
        if (fine) reveal(w.m, w.f, q, -0.25, 0, PALE)
        glaze(w.p, w.f, q, fine ? -0.22 : 0.02, { sashes: Math.max(1, Math.round((q[2] - q[0]) / 1.5)), room: 'dark' }, (i * 0.31) % 1)
      })
    })
  const rows = (us: number[], w: number): [number, number, number, number][] =>
    us.flatMap(u => [1, 5.75, 9, 12.2].map(v => [u, v, w, 1.7] as [number, number, number, number]))
  plain(E1, E2, 'yard', -4.4, rows([2, 7, 12, 17], 3))
  plain(E2, E3, 'lane', -4.4, [
    [6, 5.75, 4, 1.7],
    [6, 9, 4, 1.7],
    [24, 5.6, 5, 3],
    [51, 9, 4, 1.7],
    [70, 5.6, 5, 3],
  ])
  wall(E3, Q, 'lane2', (w, L) => flat(w.m, w.f, [0, -1, L, T], [], PALE))

  // ---- the court at Domplatz, all in white
  wall(D, C, 'domplatz1', (w, L) => {
    const q: Rect = [0.9, 5.6, 7.4, 11.75]
    screen(w.m, w.f, [0, H, L, T], fine ? [q] : [], WHITE, fine, [0, 0.3])
    if (fine) reveal(w.m, w.f, q, -0.4, 0, WHITE)
    windowRoom(w, q, fine ? -0.34 : 0.02, 3, 4, GALLERY, fine, 0.09)
    w.f.panel(w.m, 0, S, L, H, 0, CONCRETE)
    front(w, [0.3, 0.02, 4.6, S], DEEP, 2, fine)
    front(w, [8.2, 0.02, L + DEEP, S], DEEP, 2, fine)
    flat(w.m, w.f, [4.6, 0.02, 8.2, S], [], UMBER, DEEP + 0.01)
    flat(w.m, w.f, [0, -1, L, 0.02], [], CONCRETE)
    if (fine) {
      reveal(w.m, w.f, [0.3, 0.02, L, S], DEEP, 0, CONCRETE, 'r')
      for (const u of [5, 6.5]) glaze(w.p, w.f, [u, 0.03, u + 1.3, 2.6], DEEP + 0.03, { room: 'dark' })
      for (const u of [6.24, 6.56]) w.f.block(w.m, u - 0.015, 0.8, u + 0.015, 1.9, DEEP + 0.02, DEEP + 0.1, STEEL)
    }
  })
  const seen: Rect = [28.92, 0.7, 31.62, 3.9]
  wall(C, T1, 'domplatz2', (w, L) => {
    const q: Rect = [22.97, 5.6, 30.3, 11.75],
      open: Rect = [19.27, -2, 28.87, S],
      // four small square openings in a row under the parapet, measured in a photo from Domplatz
      peep = [6.55, 14, 21.45, 28.9].map((u): Rect => [u - 0.31, 13.76, u + 0.31, 14.38])
    screen(w.m, w.f, [0, H, L, T], fine ? [q, ...peep] : [], WHITE, fine, [0.3, 0])
    display(w, q, 'right', 0.45, fine, 1.7)
    for (const r of peep) {
      if (fine) reveal(w.m, w.f, r, -0.34, 0, WHITE)
      glaze(w.p, w.f, r, fine ? -0.32 : 0.02, { fw: 0.1, room: 'dark' })
    }
    screen(w.m, w.f, [0, -1.2, L, H], [[-1, -2, 9.1, S], open, seen], CONCRETE, fine, [0.3, 0])
    front(w, [-DEEP, 0.02, 9.1, S], DEEP, 4, fine)
    flat(w.m, w.f, [0, -1, 9.1, 0.02], [], CONCRETE)
    if (fine) {
      reveal(w.m, w.f, [0, 0.02, 9.1, S], DEEP, 0, CONCRETE, 'l')
      // joint between smooth wall and base
      w.f.panel(w.m, 0, H - 0.012, L, H + 0.012, 0.004, { mat: 'paint', tint: '#77736b' })
    } else glaze(w.p, w.f, seen, 0.02, { fw: 0.12 })
  })
  // the passage behind the tip
  const roofOf = (ring: V2[]) => deck(m, ring, S, WHITE, true)
  roofOf([P1, P0, W1, P2])
  wall(P2, W1, 'pass1', (w, L) => screen(w.m, w.f, [0, -1.6, L, S], [], CONCRETE, fine))
  wall(P0, P1, 'pass2', (w, L) => {
    const glass: Rect = [L - 3.6, 0.7, L, 3.9]
    screen(w.m, w.f, [0, -1.6, L, S], [[glass[0] - 0.9, 0.7, L, 3.9]], CONCRETE, fine)
    flat(w.m, w.f, [glass[0] - 0.9, 0.7, glass[0], S], [], UMBER, 0.01)
    if (!fine) glaze(w.p, w.f, [glass[0], 0.7, L, S], 0.02)
  })
  if (fine) showcase(out, P0, P1, seen)

  // ---- the inner court and the way into it
  wall(NW, NE, 'patio-n', (w, L) => {
    const a: Rect = [0, 10.9, 4.6, 13.05],
      b: Rect = [7, 5.8, 12, 8.6],
      c: Rect = [4.6, 0, 12.6, S]
    screen(w.m, w.f, [0, H, L, T], [a, b], WHITE, fine, [0.3, 0.3])
    screen(w.m, w.f, [0, -1, L, H], [c], CONCRETE, fine, [0.3, 0.3])
    if (fine) {
      reveal(w.m, w.f, a, -0.16, 0.02, BLACK, 'l')
      reveal(w.m, w.f, b, -0.16, 0.02, BLACK)
      reveal(w.m, w.f, c, -1.1, 0, CONCRETE)
    }
    glaze(w.p, w.f, a, fine ? -0.12 : 0, { sashes: 2, room: 'dark' })
    glaze(w.p, w.f, b, fine ? -0.12 : 0, { room: 'dark' })
    windowRoom(w, c, fine ? -1.1 : 0, 4, 6, FOYER, fine)
  })
  wall(NE, SE, 'patio-e', (w, L) => {
    const a: Rect = [5, 0, 22, S],
      b: Rect = [9, 5.8, 14.5, 8.6]
    screen(w.m, w.f, [0, H, L, T], [b], WHITE, fine, [0.3, 0.3])
    screen(w.m, w.f, [0, -1, L, H], [a], CONCRETE, fine, [0.3, 0.3])
    if (fine) {
      reveal(w.m, w.f, b, -0.16, 0.02, BLACK)
      reveal(w.m, w.f, a, -0.4, 0, CONCRETE)
    }
    glaze(w.p, w.f, b, fine ? -0.12 : 0, { sashes: 2, room: 'dark' })
    windowRoom(w, a, fine ? -0.36 : 0, 8, 5, FOYER, fine)
  })
  wall(SE, SO, 'patio-s', (w, L) => screen(w.m, w.f, [0, -1, L, T], [[-1, -2, 9.2, S]], WHITE, fine, [0.3, 0.3]))
  wall(SO, NW, 'patio-w', (w, L) => {
    const a: Rect = [L - 4.2, 10.9, L, 13.05],
      b: Rect = [4, 0.5, 15, S]
    screen(w.m, w.f, [0, H, L, T], [a], WHITE, fine, [0.3, 0.3])
    screen(w.m, w.f, [0, -1, L, H], [b], CONCRETE, fine, [0.3, 0.3])
    if (fine) {
      reveal(w.m, w.f, a, -0.16, 0.02, BLACK, 'r')
      reveal(w.m, w.f, b, -0.3, 0, CONCRETE)
    }
    glaze(w.p, w.f, a, fine ? -0.12 : 0, { sashes: 2, room: 'dark' })
    windowRoom(w, b, fine ? -0.26 : 0, 5, 4, FOYER, fine)
  })
  // the soffit reaches a little over the walls on both sides, so that no light falls through
  roofOf([SW, F1, along(F1, F2, 0.3, -0.6), [SE[0] + 0.3, SE[1]], SE, along(SE, SO, 9.6), along(SW, F1, 13.8, -0.5), cafe])
  wall(J1, J2, 'cafe-side', (w, L) => screen(w.m, w.f, [0, -1.5, L, S], [], WHITE, fine))
  wall(SE, along(F1, F2, 0, DEEP), 'foyer-side', (w, L) => {
    front(w, [0.3, 0, L, S], 0.01, 4, fine)
    screen(w.m, w.f, [0, -1.5, L, S], fine ? [[0.3, 0, L, S]] : [], WHITE, fine)
  })
  // floors: the court lies on the museum's level, a ramp leads down to the terrace
  deck(m, [SO, SE, NE, NW], 0, SLAB)
  deck(out.hit, [SO, SE, NE, NW], 0, SLAB)
  const o1 = along(SW, F1, 14.2),
    ramp: V3[] = [
      [o1[0], o1[1], TERRACE],
      [F1[0], F1[1], TERRACE],
      [SE[0], SE[1], 0],
      [J2[0], J2[1], 0],
    ]
  m.face(ramp, SLAB)
  out.hit.face(ramp)
  entrance(out, fine)
  if (fine) {
    terrace(out)
    halls(out)
  }
  roofs(out, fine)

  // ---- what people bump into: the ground floor as it stands, open where one can walk through
  const solid: V2[] = [
    P2,
    W1,
    W2,
    W3,
    along(W3, SW, 0.7),
    along(W3, SW, 0.7, -3.4),
    along(W3, SW, 17.5, -2),
    along(W3, SW, 17.5),
    along(W3, SW, 55.7),
    along(W3, SW, 55.7, -0.45),
    cafe,
    J1,
    J2,
    SO,
    NW,
    NE,
    SE,
    along(F1, F2, 0, -0.45),
    along(F1, F2, 5, -0.45),
    along(F1, F2, 5),
    along(F1, F2, 18.1),
    along(F1, F2, 18.1, -0.45),
    along(F1, F2, 28.2, -0.45),
    along(F2, S1, 15, -0.45),
    along(F2, S1, 15),
    S1,
    S2,
    E1,
    E2,
    E3,
    Q,
    K1,
    K2,
    K3,
    D,
    along(D, C, 0.3, -0.45),
    along(C, T1, 0.45, -0.45),
    along(C, T1, 9.1, -0.45),
    along(C, T1, 9.1),
  ]
  prism(out.hit, solid, -4, S)
  prism(out.hit, [T1, T0, P0, P1], -1.5, S)
  // the storeys above: only their undersides and walls, so that nobody climbs through the soffit
  const top = TOP
  for (let i = 0; i < top.length; i++) {
    const a = top[i],
      b = top[(i + 1) % top.length]
    out.hit.face([
      [a[0], a[1], S],
      [b[0], b[1], S],
      [b[0], b[1], T],
      [a[0], a[1], T],
    ])
  }
  return out
}

/** The showcase in the tip: a blue wall behind glass on two sides. What it shows changes and its makers are not known, so only plain plinths stand in it. */
function showcase(out: Part, p0: V2, p1: V2, q: Rect) {
  const m = out.m,
    f = new Face([C[0], C[1], 0], [Math.cos(-0.103), Math.sin(-0.103), 0]),
    L = span(p0, p1),
    g = new Face([p0[0], p0[1], 0], [(p1[1] - p0[1]) / L, -(p1[0] - p0[0]) / L, 0]),
    BLUE: Paint = { mat: 'plaster', tint: '#2c86a3' },
    [z0, z1] = [q[1], q[3]],
    a = f.at(q[2], 0, 0),
    b = along(T1, T0, 0.6),
    ring: V2[] = [[a[0], a[1]], [b[0] + 0.02, a[1]], along(T0, W1, 7.4, -0.35), along(p0, p1, L - 3.6), p1]
  deck(m, ring, z0, WHITE)
  deck(m, ring, z1, WHITE, true)
  m.paint(BLUE)
  for (let i = 0; i < 3; i++) {
    const [s, t] = [ring[i], ring[i + 1]]
    m.face(
      [
        [s[0], s[1], z0],
        [s[0], s[1], z1],
        [t[0], t[1], z1],
        [t[0], t[1], z0],
      ].reverse() as unknown as V3[],
    )
  }
  out.clear.face([f.at(q[0] - 0.05, z0, -0.06), f.at(q[2], z0, -0.06), f.at(q[2], z1, -0.06), f.at(q[0] - 0.05, z1, -0.06)], 'plain')
  out.clear.face([g.at(L - 3.6, z0, -0.06), g.at(L, z0, -0.06), g.at(L, z1, -0.06), g.at(L - 3.6, z1, -0.06)], 'plain')
  // dark frames
  for (const [u0, v0, u1, v1] of [
    [q[0], z0 - 0.02, q[2], z0 + 0.09],
    [q[0], z1 - 0.09, q[2], z1 + 0.02],
    [q[0] - 0.02, z0, q[0] + 0.09, z1],
    [q[2] - 0.09, z0, q[2], z1],
  ])
    f.block(m, u0, v0, u1, v1, -0.12, 0.03, BLACK)
  for (const [u0, v0, u1, v1] of [
    [L - 3.6, z0 - 0.02, L, z0 + 0.09],
    [L - 3.6, z1 - 0.09, L, z1 + 0.02],
    [L - 1, z0, L - 0.92, z1],
    [L - 3.65, z0, L - 3.55, z1],
  ])
    g.block(m, u0, v0, u1, v1, -0.12, 0.03, BLACK)
  const PEDESTAL: Paint = { mat: 'paint', tint: '#5d625c' }
  for (const [u, d, h] of [
    [30.9, -1, 0.55],
    [30.1, -1.35, 1.05],
    [29.3, -1.3, 0.8],
  ])
    box(m, f.at(u, z0, d), 0.62, 0.55, h, 0.4, PEDESTAL)
}

/** The way in from Pferdegasse: five steps, beside them stone seats, behind them doors and the glass of the museum shop. */
function entrance(out: Part, fine: boolean) {
  const m = out.m,
    at = (u: number, d: number) => along(W3, SW, u, d),
    ring: V2[] = [at(0.7, 0), at(17.5, 0), at(17.5, -2), at(0.7, -3.4)]
  deck(
    m,
    ring.map((q, i) => (i > 1 ? q : at(i ? 17.5 : 0.7, -0.02))),
    S,
    WHITE,
    true,
  )
  raise(out, at(0.7, -3.4), at(17.5, -2), 'lwl-entrance', (back, L) => {
    if (fine) {
      front(back, [0, 0, 2.2, S], 0, 1, fine)
      flat(back.m, back.f, [2.2, 0, 5.9, S], [], UMBER, 0.02)
      for (const u of [2.7, 4.1]) glaze(back.p, back.f, [u, 0.02, u + 1.25, 2.7], 0.04, { room: 'dark' })
      for (const u of [3.86, 4.2]) back.f.block(back.m, u - 0.015, 0.8, u + 0.015, 1.9, 0.02, 0.12, STEEL)
      front(back, [5.9, 0, L, S], 0, 5, fine)
    } else front(back, [0, 0, L, S], 0, 8, fine)
  })
  for (const [a, b] of [
    [at(0.7, 0), at(0.7, -3.4)],
    [at(17.5, -2), at(17.5, 0)],
  ])
    m.face(
      [
        [a[0], a[1], -2],
        [b[0], b[1], -2],
        [b[0], b[1], H - 0.02],
        [a[0], a[1], H - 0.02],
      ],
      WHITE,
    )
  if (!fine) return deck(m, ring, 0, SLAB)
  const block = (u0: number, u1: number, d: number, z: number, p: Paint) => {
    const back = (u: number) => at(u, -3.4 + ((u - 0.7) / 16.8) * 1.4),
      r = [at(u0, d), at(u1, d), back(u1), back(u0)]
    prism(m, r, -2, z, p)
    prism(out.hit, r, -2, z)
  }
  for (let i = 0; i < 5; i++) block(0.7, 6.4, -0.06 - 0.34 * i, -0.92 + 0.23 * i, STEP)
  for (let i = 0; i < 3; i++) block(6.4, 17.5, -0.04 - 0.55 * i, -0.76 + 0.38 * i, STEP)
  // joints of the seats
  for (let i = 0; i < 3; i++)
    for (const u of [8.6, 11.1, 13.5, 15.6]) {
      const f = new Face(
        [...at(0, 0), 0] as V3,
        [-(SW[1] - W3[1]) / span(W3, SW), (SW[0] - W3[0]) / span(W3, SW), 0].map(v => -v) as unknown as V3,
      )
      f.panel(m, u + i * 0.35 - 0.006, -1.14 + 0.38 * i, u + i * 0.35 + 0.006, -0.76 + 0.38 * i, -0.036 - 0.55 * i, {
        mat: 'paint',
        tint: '#77736b',
      })
    }
  for (const u of [2.3, 5]) {
    const p = (d: number, z: number): V3 => [...at(u, d), z] as unknown as V3
    tube(m, [p(-0.12, -1), p(-0.12, -0.02), p(-1.6, 0.92), p(-1.95, 0.92)], 0.022, 6, STEEL)
    tube(m, [p(-1.75, 0), p(-1.75, 0.92)], 0.02, 6, STEEL)
  }
}

/** The rooms on the ground floor that one looks into from the street: café, art society, foyers. */
function halls(out: Part) {
  const IN = -0.45,
    room = (ring: V2[], open: number[], z0: number, look: Room) =>
      inside(
        out,
        ring,
        ring.map((_, i) => open.includes(i)),
        z0,
        S,
        look,
      ),
    lights = (l: V2[], drop: number) => {
      const p = lamp(drop)
      for (const q of l) out.put(p, [q[0], q[1], S])
    }
  // café: glass to the street and to the terrace, green curtains, a dark counter at the back
  const south = (u: number, d: number) => along(SW, F1, u, d),
    corner = meet(along(W3, SW, 0, IN), along(W3, SW, 60, IN), south(0, IN), south(10, IN)),
    lane = along(W3, SW, 65, IN)
  room([lane, corner, south(7.6, IN), south(9.6, IN), south(14.1, IN), south(14.1, -8)], [0, 1, 3], TERRACE, CAFE)
  for (const [a, b] of [
    [0.9, 2.3],
    [5.7, 7.4],
    [9.8, 11],
  ])
    curtain(out, south(a, -0.7), south(b, -0.7), TERRACE, S - 0.05)
  curtain(out, along(W3, SW, 66, -0.75), along(W3, SW, 67.6, -0.75), TERRACE, S - 0.05)
  const seat = table(),
    turn = Math.atan2(F1[1] - SW[1], F1[0] - SW[0])
  for (const [u, d, t] of [
    [2.6, -2, 0.2],
    [5, -2.3, 1.1],
    [3.4, -4.4, 0.5],
    [11.6, -2, 0.9],
    [12.6, -4, 0.1],
  ])
    out.put(seat, [...south(u, d), TERRACE] as unknown as V3, turn + t)
  desk(out, south(8.6, -5.9), 6.4, 0.7, TERRACE, turn, { mat: 'wood', tint: '#4b382b' })
  lights(
    [2.6, 5, 7.4, 9.8, 12.2].map(u => south(u, -2.2)),
    1.25,
  )
  lights(
    [6.2, 7.8, 9.4, 11].map(u => south(u, -5.7)),
    1.5,
  )
  // the art society at the corner of Rothenburg: a pale green hall with round posts
  const west = (u: number, d: number) => along(F1, F2, u, d),
    roth = (u: number, d: number) => along(F2, S1, u, d),
    tip = meet(west(0, IN), west(20, IN), roth(0, IN), roth(10, IN))
  room([west(18.1, IN), west(19.4, IN), west(21.6, IN), tip, roth(15, IN), roth(15, -9.5), west(18.1, -13.6)], [0, 2, 3], -1.45, MINT)
  for (const q of [west(23.4, -2.2), roth(5.6, -2.4), roth(11, -2.4)]) post(out, q, -1.45, S)
  desk(out, west(22, -7.6), 3, 0.8, -1.45, Math.PI / 2)
  for (const u of [3, 7.6, 12.2])
    box(out.m, [...roth(u, -7.4), -1.45] as unknown as V3, 1.7, 0.45, 0.45, turn, { mat: 'wood', tint: '#8a6f52' })
  // foyer of the entrance in Pferdegasse
  const gate = (u: number, d: number) => along(W3, SW, u, d),
    [g0, g1] = [gate(0.7, -3.4), gate(17.5, -2)],
    lobby = (u: number) => along(g0, g1, u)
  room([g0, lobby(2.2), lobby(5.9), g1, gate(17.5, -9), gate(0.7, -10)], [0, 2], 0, FOYER)
  for (const u of [5, 10, 15]) post(out, gate(u, -5.6), 0, S)
  desk(out, gate(9, -8.2), 5, 0.8, 0, Math.PI / 2 - 0.25)
  // foyers at the Domplatz court and beside the way into the inner court
  const north = (u: number, d: number) => along(D, C, u, d),
    side = (u: number, d: number) => along(C, T1, u, d),
    nook = meet(north(0, IN), north(5, IN), side(0, IN), side(5, IN))
  room(
    [north(0.3, IN), north(4.6, IN), north(8.2, IN), nook, side(9.1, IN), side(9.1, -6), [-31, 174.5], north(0.3, -8)],
    [0, 2, 3],
    0.02,
    FOYER,
  )
  for (const q of [north(4.4, -3), north(9, -3), side(6.5, -3)]) post(out, q, 0.02, S)
  desk(out, north(6, -5.6), 4, 0.8, 0.02, turn)
  room(
    [SE, west(0, IN), west(5, IN), west(5, -6.5), [-31.2, SE[1]]].map((q, i) => (i ? q : along(SE, west(0, IN), 0, -0.02))) as V2[],
    [0, 1],
    TERRACE,
    FOYER,
  )
}

/**
 * The café terrace. Eight steps run round it, along Pferdegasse and then, spreading like a fan, across the forecourt,
 * where they die away one after the other in the rising setts. Read off the aerial picture; heights from the survey.
 */
function terrace(out: Part) {
  const m = out.m,
    b = (x: number, y: number): V2 => [x - 250, y],
    RISE = 0.18,
    z = (k: number) => TERRACE - RISE * k,
    KERB = 0.3,
    /** Where each step turns the corner, and where it ends. */ turns: V2[] = [
      b(189.3, 91.8),
      b(188.7, 91),
      b(188.1, 90.2),
      b(187.5, 89.5),
      b(187, 88.7),
      b(186.4, 88),
      b(185.8, 87.2),
      b(185.2, 86.5),
    ],
    ends: V2[] = [b(208, 87.7), b(206.6, 86.1), b(203.7, 85.3), b(201, 84.5), b(197.8, 83.8), b(194.7, 83.5), b(192, 83.3), b(189.1, 83.4)],
    wall = (k: number) => along(SW, F1, 2.6 - 0.31 * k, -0.5),
    UP: V3 = [0, 0, 1],
    both = (ring: V3[], p: Paint, n?: V3) => {
      m.face(ring, p, [], undefined, n)
      out.hit.face(ring, undefined, [], undefined, n)
    },
    v = (q: V2, h: number): V3 => [q[0], q[1], h],
    beside = b(211.95, 93)
  // the terrace itself, level as far as the way into the court
  both(
    [
      v(wall(0), z(0)),
      v(turns[0], z(0)),
      v(ends[0], z(0)),
      v(beside, z(0)),
      v([F1[0] + 0.6, 95.9], z(0)),
      v(along(SW, F1, 16, -0.5), z(0)),
    ],
    SETT,
    UP,
  )
  for (let k = 0; k < 8; k++) {
    const line = [wall(k), turns[k], ends[k]],
      foot = k < 7 ? z(k + 1) - 0.02 : -2.9
    if (k)
      both(
        [v(wall(k), z(k)), v(turns[k], z(k)), v(ends[k], z(k)), v(ends[k - 1], z(k)), v(turns[k - 1], z(k)), v(wall(k - 1), z(k))],
        SETT,
        UP,
      )
    for (let i = 0; i < 2; i++) {
      const [p, q] = [line[i], line[i + 1]],
        L = span(p, q)
      both([v(p, foot), v(q, foot), v(q, z(k)), v(p, z(k))], STEP)
      // the kerb along the edge, mitred at the corner, with a joint every metre and a half
      const near = i
          ? meet(along(line[0], line[1], 0, -KERB), along(line[0], line[1], 1, -KERB), along(p, q, 0, -KERB), along(p, q, 1, -KERB))
          : along(p, q, 0, -KERB),
        far = i
          ? along(p, q, L, -KERB)
          : meet(along(p, q, 0, -KERB), along(p, q, 1, -KERB), along(line[1], line[2], 0, -KERB), along(line[1], line[2], 1, -KERB))
      m.face([v(p, z(k) + 0.006), v(q, z(k) + 0.006), v(far, z(k) + 0.006), v(near, z(k) + 0.006)], STEP)
      const f = new Face([p[0], p[1], 0], [(q[1] - p[1]) / L, -(q[0] - p[0]) / L, 0])
      for (let u = 1.5 - (k % 3) * 0.4; u < L - 0.4; u += 1.5) {
        f.panel(m, u - 0.005, z(k) - RISE + 0.01, u + 0.005, z(k) + 0.006, 0.004, JOINT)
        m.face([
          v(along(p, q, u - 0.005), z(k) + 0.009),
          v(along(p, q, u + 0.005), z(k) + 0.009),
          v(along(p, q, u + 0.005, -KERB), z(k) + 0.009),
          v(along(p, q, u - 0.005, -KERB), z(k) + 0.009),
        ])
      }
    }
    // its blunt end, which the rising ground swallows on the way to the step above
    const next = k ? ends[k - 1] : beside
    both([v(ends[k], z(k + 1) - 0.1), v(next, z(k) - 0.1), v(next, z(k)), v(ends[k], z(k))], STEP)
  }
  // the setts between the ends of the steps, the wall of the art society and the street
  const rows: [number, number, number][][] = [
    [...ends.map((q, k): [number, number, number] => [q[0] + 250, q[1], z(k + 1)]).reverse(), [211.95, 90.4, TERRACE - 0.13]],
    [
      [189.3, 81.5, -2.12],
      [192, 81.5, -1.98],
      [194.7, 81.5, -1.83],
      [197.8, 81.5, -1.68],
      [201, 81.6, -1.53],
      [203.8, 81.8, -1.42],
      [206.6, 82, -1.38],
      [208.6, 82.4, -1.37],
      [211.95, 82.4, -1.42],
    ],
    [
      [189.3, 78, -2.11],
      [192, 78, -2.01],
      [194.7, 78, -1.9],
      [197.8, 78, -1.8],
      [201, 78, -1.7],
      [203.8, 78, -1.61],
      [206.6, 78, -1.61],
      [208.6, 78, -1.62],
      [211.95, 78, -1.66],
    ],
    [
      [189.3, 74, -2.25],
      [192, 74, -2.18],
      [194.7, 74, -2.06],
      [197.8, 74, -1.98],
      [201, 74, -1.8],
      [203.8, 74, -1.74],
      [206.6, 74, -1.73],
      [208.6, 74, -1.73],
      [211.95, 74, -1.74],
    ],
    [
      [189.3, 69, -2.2],
      [192, 69, -2.2],
      [194.7, 69, -2.2],
      [197.8, 69, -2.1],
      [201, 69, -1.86],
      [203.8, 69, -1.79],
      [206.6, 69, -1.77],
      [208.6, 69, -1.77],
      [211.95, 69, -1.76],
    ],
    [
      [189.3, 64.2, -2.3],
      [192, 64.2, -2.3],
      [194.7, 64.2, -2.2],
      [197.8, 64.2, -2.1],
      [201, 64.2, -1.83],
      [203.8, 64.2, -1.78],
      [206.6, 64.2, -1.74],
      [208.6, 64.2, -1.71],
      [211.95, 64.2, -1.67],
    ],
  ]
  both([v(ends[0], z(1)), v([211.95 - 250, 90.4], TERRACE - 0.13), v(beside, z(0))], SETT)
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = i > 1 ? 4 : 0; j < 8; j++) {
      const c = [rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]].map((q): V3 => [q[0] - 250, q[1], q[2]])
      both([c[0], c[1], c[2]], SETT)
      both([c[0], c[2], c[3]], SETT)
    }
  // handrails across the flight
  for (const x of [-58.6, -53.2, -48.2]) {
    const cross: V2[] = []
    for (let k = 0; k < 8; k++) {
      const t = (x - turns[k][0]) / (ends[k][0] - turns[k][0])
      if (t > 0 && t < 0.97) cross.push([turns[k][1] + (ends[k][1] - turns[k][1]) * t, z(k)])
    }
    const n = cross.length,
      [y0, y1] = [cross[0][0] + 0.35, cross[n - 1][0] - 0.3],
      low = cross[n - 1][1] - RISE,
      ground = (y: number) => {
        let g = low
        for (const [c, h] of cross) if (y > c) g = Math.max(g, h)
        return g
      },
      rail = (y: number) => z(0) + 0.9 + ((low - z(0)) * (y0 - y)) / (y0 - y1)
    for (const t of [0.015, 0.34, 0.66, 0.985]) {
      const y = y0 + (y1 - y0) * t
      tube(m, [v([x, y], ground(y) - 0.02), v([x, y], rail(y))], 0.021, 6, STEEL)
    }
    tube(m, [v([x, y0 + 0.3], rail(y0)), v([x, y0], rail(y0)), v([x, y1], rail(y1)), v([x, y1 - 0.3], rail(y1))], 0.024, 8, STEEL)
  }
}

/** Everything on the roof that the aerial picture shows: parapets, the glass roof of the great hall, skylights, machines, solar panels. */
function roofs(out: Part, fine: boolean) {
  const m = out.m
  deck(m, TOP, T - 0.4, GRAVEL, false, [[NW, NE, SE, SO]])
  const cap: V2[] = fine
    ? [
        [0, -0.02],
        [0.045, -0.02],
        [0.045, 0.06],
        [-0.36, 0.075],
        [-0.36, -0.4],
      ]
    : [
        [0, 0],
        [-0.36, 0],
        [-0.36, -0.4],
      ]
  sweep(m, TOP, cap, T, COPING)
  sweep(m, [NW, NE, SE, SO], cap, T, COPING, true)
  const Z = T - 0.4,
    b = (x: number, y: number): V2 => [x - 250, y],
    GLASS: Paint = { mat: 'plain', tint: '#4f9390' },
    SKY: Paint = { mat: 'plain', tint: '#7f9fb6' },
    LID: Paint = { mat: 'paint', tint: '#eceae4' },
    BAR: Paint = { mat: 'paint', tint: '#d5dedb' }
  /** A shallow gable over four corners (going round from the north-west), its ridge along the long side. */
  const gable = (q: V2[], base: number, eave: number, ridge: number, p: [Paint, Paint], bars: number) => {
    const [nw, ne, se, sw] = q,
      mid = (s: V2, t: V2): V2 => [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2],
      [n, s] = [mid(nw, ne), mid(sw, se)],
      v = (c: V2, z: number): V3 => [c[0], c[1], z]
    m.paint(LID)
    for (const [i, j] of [
      [nw, sw],
      [se, ne],
    ])
      m.face([v(i, base), v(j, base), v(j, eave), v(i, eave)])
    m.face([v(sw, base), v(se, base), v(se, eave), v(s, ridge), v(sw, eave)])
    m.face([v(ne, base), v(nw, base), v(nw, eave), v(n, ridge), v(ne, eave)])
    m.face([v(nw, eave), v(sw, eave), v(s, ridge), v(n, ridge)], p[0])
    m.face([v(se, eave), v(ne, eave), v(n, ridge), v(s, ridge)], p[1])
    if (!fine) return
    for (let i = 0; i <= bars; i++) {
      const t = i / bars,
        k = (c: V2, d: V2, z: number): V3 => [c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t, z + 0.02]
      tube(m, [k(nw, sw, eave), k(n, s, ridge), k(ne, se, eave)], 0.045, 4, BAR)
    }
    tube(m, [v(n, ridge + 0.03), v(s, ridge + 0.03)], 0.06, 4, BAR)
  }
  gable([b(223.7, 177.4), b(236.3, 174.3), b(228.2, 142.7), b(215.7, 146.4)], Z, 15.5, 16.8, [GLASS, GLASS], 22)
  gable([b(239.6, 170.9), b(245.8, 169.3), b(244.1, 163.4), b(237.9, 164.9)], Z, 15.6, 16, [SKY, SKY], 5)
  gable([b(232.9, 153), b(240, 151.3), b(237.3, 141.3), b(230.4, 143.1)], Z, 15.6, 16.1, [SKY, { mat: 'metal', tint: '#a9b6bb' }], 8)
  gable([b(224.8, 142.5), b(223.4, 136.4), b(210.2, 139.7), b(211.6, 145.9)], Z, 15.4, 15.9, [{ mat: 'metal', tint: '#c3ccca' }, SKY], 9)
  gable([b(224.7, 130.6), b(233.6, 128.3), b(229.9, 113.8), b(221, 116)], Z, 15.7, 16.2, [LID, LID], 14)
  gable([b(218.8, 107.7), b(227.6, 105.5), b(225.4, 97.5), b(216.6, 99.6)], Z, 15.7, 16.2, [LID, LID], 6)
  gable([b(218, 127.5), b(221, 126.8), b(216.4, 109), b(213.9, 109.6)], Z, 15.2, 15.35, [LID, LID], 12)
  prism(m, [b(219.5, 94.5), b(217.8, 88.8), b(222.3, 87.4), b(224.1, 93.3)], Z, 16, { mat: 'metal', tint: '#7c8380' })
  // the machines beside the glass roof, in their pit
  const units = (a: V2, c: V2, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        x = a[0] + (c[0] - a[0]) * t,
        y = a[1] + (c[1] - a[1]) * t,
        turn = Math.atan2(c[1] - a[1], c[0] - a[0])
      box(m, [x, y, Z], (span(a, c) / n) * 0.94, 2.2, 0.75, turn, LID)
      if (fine)
        for (const [s, k] of [
          [-0.25, 0.5],
          [0.25, 0.5],
          [-0.25, -0.5],
          [0.25, -0.5],
        ])
          prism(
            m,
            Array.from({ length: 10 }, (_, j): V2 => {
              const w = (j / 10) * 6.2832,
                X = s * (span(a, c) / n) + Math.cos(w) * 0.36,
                Y = k + Math.sin(w) * 0.36
              return [x + X * Math.cos(turn) - Y * Math.sin(turn), y + X * Math.sin(turn) + Y * Math.cos(turn)]
            }),
            Z + 0.75,
            Z + 0.83,
            BLACK,
          )
    }
  }
  units(b(225.2, 179.9), b(234.8, 177.7), 4)
  units(b(235.4, 177.4), b(244, 175.3), 4)
  units(b(235.2, 161.4), b(243.6, 159.4), 4)
  // solar panels: corner in the south-west, length, width
  const slope = Math.atan2(70.7, 18.5)
  for (const [x, y, l, w] of [
    [201.9, 144, 26.3, 2.1],
    [205.8, 148.5, 33, 2.1],
    [197.4, 130, 14, 2.1],
    [192.8, 112, 12.1, 2.1],
    [190.9, 102.6, 5.8, 2.1],
    [214.5, 184.2, 9, 2],
    [219.6, 182.8, 9, 2],
    [215.8, 169.6, 8.9, 2],
    [213.1, 159.5, 9, 2],
    [210.4, 149.5, 9, 2],
    [226, 131.8, 7, 2],
    [228.6, 131.2, 7, 2],
    [231.1, 130.5, 7, 2],
    [220.7, 112.4, 3.4, 2],
    [223.1, 111.8, 3.4, 2],
    [225.6, 111.2, 3.4, 2],
    [196.9, 103.9, 2.4, 2],
    [199.3, 103.3, 2.4, 2],
    [201.7, 102.7, 2.4, 2],
    [204.2, 102, 2.4, 2],
    [206.7, 101.4, 2.4, 2],
    [209.2, 100.8, 2.4, 2],
    [211.7, 100.2, 2.4, 2],
    [215.2, 76, 8.9, 2],
    [220.4, 74.6, 9, 2],
    [222.9, 74, 9, 2],
    [227, 73, 9, 2],
    [229.5, 72.4, 9, 2],
    [213.6, 69.4, 5.4, 2],
    [218.5, 67.6, 5.6, 2],
    [224.1, 66.3, 5.6, 2],
    [228, 67.2, 3.8, 2],
    [234.2, 76.8, 3.4, 2],
    [236.6, 76.1, 3.4, 2],
    [239.1, 75.3, 3.4, 2],
  ]) {
    const c = Math.cos(slope),
      s = Math.sin(slope),
      at = (i: number, j: number): V2 => [x - 250 + c * i + s * j, y + s * i - c * j],
      ring = [at(0, 0), at(0, w), at(l, w), at(l, 0)]
    if (fine) prism(m, ring, Z, Z + 0.22, { mat: 'plain', tint: '#1d2438' })
    else deck(m, ring, Z + 0.22, { mat: 'plain', tint: '#1d2438' })
  }
}
