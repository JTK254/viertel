// Domplatz 9, the west wing of the Borromaeum and its broad head towards the forecourt: three storeys of stone-framed windows
// between four giant pilasters, the portal in the middle, rounded corners under a wide cornice, eyebrow windows in the high roof.
//
// The head is measured in two photos at once (IMG 0739 and 0738), the wing in photo D of the yard, the roofs in the aerial picture.
// Heights are those of the main house next to it, which its zero (60.35 m above sea) keeps. Put right against the survey: its two
// slivers at the front are the middle pilasters; the rounded corner to the north-west is missing in it. The south side of the head
// hides behind a tall oak and the north side and back are on no free photo from near: their windows are guessed.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, sweep, tube, type Face } from '../../../../../kit/shapes.ts'
import { portal } from './domplatz-9-portal.ts'
import { at, bend, BRICK, BROWN, course, cut, DARK, dormerOf, FLAT, FOOTZ, giant, GREEN, headFront, HEADAXES, LEAD, LOW, lunetteOf, plain, RIDGE, ribbon, ringOf, rounded, runs, slope, STRING, TOP, under, wing } from './domplatz-8-parts.ts' // prettier-ignore
import { site } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

/** Foot of the yard front, left and right end in the block. Its zero is that of Domplatz 8, so that all bands run through. */
const SITE: [V2, V2, number] = [[6.13, 132.14], [11.31, 153.52], 60.35]
// ---- outline, counter-clockwise --------------------------------------------------------------------------------
const START: V2 = [0.68, 0], // where the house next to it ends
  INNER: V2 = [22, 0],
  SE: V2 = [22.67, -14.16],
  NE: V2 = [34.42, -13.61],
  NW: V2 = [33.56, 8.73],
  END: V2 = [0.72, 8.785]
/** Axis of the portal on the head's front, and half of its flat part. */
const MID = 5.93,
  HALF = 5.15,
  AXES = Array.from({ length: 8 }, (_, i) => 1.215 + 2.798 * i),
  EDGE: Paint = { mat: 'plaster', tint: '#cbc4ae' },
  WHITE: Paint = { mat: 'paint', tint: '#e2e0d8' }
const outline = (fine: boolean) => {
  const { f, L } = sheet(SE, NE, 0),
    on = (u: number): V2 => [f.at(u, 0, 0)[0], f.at(u, 0, 0)[1]]
  return { f, L, on, se: rounded(INNER, SE, NE, 0.65, fine ? 3 : 1), ne: rounded(SE, NE, NW, 0.65, fine ? 3 : 1), nw: rounded(NE, NW, END, 3.5, fine ? 5 : 2) } // prettier-ignore
}

/** Ground-floor window of the head: tall, narrow, three lights above each other. Origin: middle of its foot on the pavement line. */
function tall(fine: boolean): Part {
  const out = new Part(),
    [w, v, h] = [0.96, 0.73, 2.21],
    look = (H: number, rows: number) => ({ w: 0.9, h: H, sill: 0, sashes: 2, transom: 0, bars: [2, rows] as [number, number], frame: '#e2e0d8', fw: 0.05, deep: 0.15, arch: 0, room: 'office' as const }) // prettier-ignore
  const f = sheet([0, 0], [1, 0], 0).f
  if (!fine) {
    out.panes.add(f, -0.48, v, 0.48, v + h, 0.04, look(h, 4), 0.4)
    return out
  }
  ;[[0.8, 1.38, 1], [1.38, 2.36, 2], [2.36, 2.91, 1]].forEach(([a, b, n], i) => out.panes.add(f, -0.45, a, 0.45, b, -0.15, look(b - a, n), 0.2 + i * 0.3)) // prettier-ignore
  cut(out.m, f, ringOf(0, v, w, h), 0, -0.16, BRICK)
  f.panel(out.m, -w / 2, v, w / 2, v + h, -0.16, WHITE)
  f.block(out.m, -0.6, v + h, 0.6, v + h + 0.29, 0, 0.008, DARK)
  return out
}
/** Brick wall of the head's ground floor from u0 to u1 with tall windows; the bays between them lie a little behind the piers. */
function groundWall(out: Part, f: Face, u0: number, u1: number, windows: readonly number[], fine: boolean, relief = true) {
  const part = tall(fine)
  f.panel(out.hit, u0, LOW, u1, 4.1, 0)
  for (const u of windows) out.on(f, part, u, 0)
  if (!fine) return
  out.m.face([[u0, LOW], [u1, LOW], [u1, 4.1], [u0, 4.1]].map(q => f.at(q[0], q[1])), BRICK, windows.map(u => ringOf(u, 0.73, 0.96, 2.21).map(q => f.at(...q)))) // prettier-ignore
  if (!relief) return
  const piers = [u0 - 0.82, ...windows, u1 + 0.82]
  for (let i = 0; i + 1 < piers.length; i++) f.block(out.m, piers[i] + 0.82, 0.7, piers[i + 1] - 0.82, 3.36, 0, 0.035, BRICK)
  f.block(out.m, u0, 3.36, u1, 3.53, 0, 0.035, BRICK)
  out.stain('ledge', f, u0 + 0.1, 3, u1 - 0.1, 3.96, 0.5, 0.05)
}

/** The wing along the yard and the walls of the head. */
function walls(out: Part, fine: boolean) {
  const o = outline(fine),
    { f, on } = o,
    m = out.m
  wing(out, [0, 0], INNER, AXES, fine, { dormers: [BROWN, GREEN, GREEN, GREEN, GREEN, BROWN, BROWN, BROWN] })
  // front of the head
  const pilaster = (w: number, foot: number) => giant({ w, foot, top: 13.57, cap: 1.26 }, fine),
    [outer, inner] = [pilaster(1.02, STRING), pilaster(0.9, 4.74)]
  headFront(out, f, MID, HALF, fine, {
    piers: [
      [-4.53, outer],
      [-1.555, inner],
      [1.555, inner],
      [4.53, outer],
    ],
    notch: [
      [-1.17, 4.1],
      [-1.17, 4.45],
      [1.17, 4.45],
      [1.17, 4.1],
    ],
  })
  groundWall(out, f, MID - HALF, MID - 1.97, [MID - 3.17], fine)
  groundWall(out, f, MID + 1.97, MID + HALF, [MID + 3.17], fine)
  out.on(f, portal(fine), MID, 0)
  for (const u of HEADAXES) out.on(f, dormerOf(GREEN, fine), MID + u, 0, -0.28)
  // corners and sides
  const south: V2[] = [INNER, o.se[0]],
    s = sheet(south[0], south[1], 0),
    north: V2[] = [o.ne[o.ne.length - 1], o.nw[0]],
    n = sheet(north[0], north[1], 0),
    rows = [[0.9, 1.06, 2.02], [4.5, 1.06, 1.9], [8.12, 1.06, 1.9], [11.57, 1.06, 1.6]] as const // prettier-ignore
  bend(out, [...o.se, on(MID - HALF)], fine)
  bend(out, [on(MID + HALF), ...o.ne], fine)
  groundWall(out, s.f, 0, s.L, [3, 5.9, 8.9, 12], fine, false)
  plain(out, south[0], south[1], TOP + 0.03, { n: 4, rows: rows.slice(1), edge: 2.4, from: 4.1 }, fine)
  plain(out, north[0], north[1], TOP + 0.03, { n: 5, rows, flat: true, edge: 2.45 }, fine)
  for (const u of [2.45, 5.65, 8.85, 12.15, 15.55]) out.on(n.f, dormerOf(GREEN, false), u, 0, -0.28)
  bend(out, o.nw, fine)
  plain(out, o.nw[o.nw.length - 1], [10.89, 8.75], TOP + 0.03, { n: 6, rows, flat: true }, fine)
  plain(out, [10.89, 8.75], END, TOP + 0.03, { n: 0, rows: [] }, fine)
  // string, plinth, cornice
  const left: V2[] = [START, INNER, ...o.se, on(MID - 2.2)],
    right: V2[] = [on(MID + 2.2), ...o.ne, ...o.nw, END]
  course(out, left, fine)
  course(out, right, fine)
  runs(out, [START, [22.1, 0]], fine)
  runs(out, [[21.97, 0.6], ...o.se, ...o.ne, ...o.nw], fine, [[21.97, 0.6], SE, NE, ...o.nw])
  runs(out, [o.nw[o.nw.length - 1], END], fine)
  if (!fine) return
  for (const l of [
    [INNER, ...o.se, on(MID - 1.97)],
    [on(MID + 1.97), ...o.ne, north[1]],
  ]) {
    // prettier-ignore
    sweep(m, l, [[0.06, LOW], [0.06, 0.66]], 0, EDGE, false, false) // prettier-ignore
    sweep(m, l, [[0.06, 0.65], [0.1, 0.65], [0.1, 0.69], [0, 0.72]], 0, { mat: 'stone', tint: '#4b4844' }, false, false) // prettier-ignore
  }
}

// ---- roofs --------------------------------------------------------------------------------------------------------
const Z = FOOTZ,
  R = RIDGE,
  HIGH = 24.2
/** Upper roofs: the wing's ridge runs on into a hip over the rounded corner, the head has its own high one across it. */
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    inset = rounded([33.7, -13.2], [32.82, 8.17], [0.72, 8.2], 2.75, fine ? 5 : 2),
    q = (x: number, y: number): V3 => [x, y, Z],
    low = Z - 0.3, // the slates of the head end lower than those of the wing
    [a, b, c, d]: V3[] = [[22.85, 0.58, Z - 0.05], [23.39, -13.37, low], [33.63, -12.9, low], [33.08, 1.9, low]], // prettier-ignore
    [e, g]: V3[] = [[28.29, -8.68, HIGH], [28.11, -3.49, HIGH]], // prettier-ignore
    [h, k]: V3[] = [[28.1, -1.1, R], [27.66, 4.33, R]], // prettier-ignore
    [s, t]: V3[] = [[0.68, 0.58, Z], [0.68, 4.39, R]] // prettier-ignore
  slope(m, s, a, k, t)
  slope(m, a, h, k)
  slope(m, h, d, k)
  ;[d, ...inset.map(p => at(p, low))].forEach((p, i, l) => { if (i) slope(m, l[i - 1], p, k) }) // prettier-ignore
  slope(m, at(inset[inset.length - 1], low), q(0.72, 8.2), t, k)
  slope(m, a, b, e, g)
  slope(m, b, c, e)
  slope(m, c, d, g, e)
  slope(m, a, g, h)
  slope(m, h, g, d)
  // flat-roofed lift tower of the house behind, as high as the ridge
  prism(
    m,
    [
      [3.3, 4.45],
      [10.9, 4.4],
      [10.9, 8.85],
      [3.3, 8.9],
    ],
    17,
    21,
    EDGE,
    FLAT,
  )
  const brow = lunetteOf(fine),
    // on a slope through p and r (its foot line, left to right) that reaches the ridge after `run` metres
    eye = (p: V3, r: V3, u: number, back: number, run: number) => {
      const { f } = sheet([p[0], p[1]], [r[0], r[1]], 0)
      out.on(f, brow, u, low + ((HIGH - low) * back) / run, -back)
    }
  eye(a, b, 4.85, 1.15, 5.2)
  eye(a, b, 8.4, 1.15, 5.2)
  eye(b, c, 5.72, 1.2, 4.5)
  eye(c, d, 8.5, 1.15, 5.2)
  eye(c, d, 5.1, 1.15, 5.2)
  if (!fine) return
  under(m, s, a, k, t)
  under(m, a, b, e, g)
  under(m, b, c, e)
  prism(
    m,
    [
      [27.3, -9.15],
      [28.1, -9.15],
      [28.1, -8.4],
      [27.3, -8.4],
    ],
    23,
    24.75,
    BRICK,
    LEAD,
  )
  tube(m, [t, k, h], 0.07, 5, LEAD)
  tube(m, [e, g], 0.07, 5, LEAD)
  for (const p of [b, c]) tube(m, [p, e], 0.05, 4, LEAD)
  tube(m, [a, g], 0.05, 4, LEAD)
}

// ---- beside the head ------------------------------------------------------------------------------------------------
/** Plastered wall to the garage in the north, with an arched gate of white laths. */
function garden(out: Part, fine: boolean) {
  const m = out.m,
    from: V2 = [33.3, -13.66],
    to: V2 = [33.95, -23.8],
    gate = ringOf(0.72, -0.1, 1.04, 2.14, 0.42, 8), // hole
    skin: Paint = { mat: 'plaster', tint: '#cdc5ab' }
  for (const [a, b, back] of [
    [from, to, 0],
    [[to[0] + 0.24, to[1]], [from[0] + 0.24, from[1]], 1],
  ] as [V2, V2, number][]) {
    const { f, L } = sheet(a, b, 0),
      hole = back ? gate.map((q): V2 => [L - q[0], q[1]]).reverse() : gate
    f.panel(out.hit, 0, LOW, L, 2.45, 0)
    m.face(
      [
        [0, LOW],
        [L, LOW],
        [L, 2.45],
        [0, 2.45],
      ].map(q => f.at(q[0], q[1])),
      skin,
      [hole.map(q => f.at(...q))],
    )
    if (!fine) continue
    if (!back) cut(m, f, gate, 0, -0.24, skin)
    // laths, seen from both sides
    const u = back ? L - 0.72 : 0.72
    ribbon(m, f, [...hole, hole[0]], 0.09, -0.12, -0.09, WHITE, 0)
    for (const x of [-0.31, -0.1, 0.1, 0.31]) f.panel(m, u + x - 0.018, 0, u + x + 0.018, 1.98 - x * x, -0.105, WHITE)
    for (let i = 0; i < 7; i++) f.panel(m, u - 0.5, 0.28 + i * 0.27, u + 0.5, 0.315 + i * 0.27, -0.1, WHITE)
  }
  prism(m, [[from[0] - 0.05, from[1]], [to[0] - 0.05, to[1]], [to[0] + 0.29, to[1]], [from[0] + 0.29, from[1]]], 2.45, 2.52, LEAD, LEAD) // prettier-ignore
}
export function build(fine: boolean): Part {
  const out = new Part()
  walls(out, fine)
  roofs(out, fine)
  garden(out, fine)
  return out
}
export default landmark({
  title: 'Westflügel des Borromaeums, Domplatz 9',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_E_IMG_0739.jpg',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_G_IMG_0738.jpg',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_D_IMG_0741.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster2018_(70).JPG',
    'Geobasis NRW: building models, aerial picture and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
