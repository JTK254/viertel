// The glass hall of the government building: twelve panes wide, one storey-high sheet above the other, a roof of glass on
// steel beams with white slats between them, and behind it the stone wall of the higher part with its open foyer.
// It is lit from above and one looks through it from the square, so what stands inside is modelled too.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { lathe, random, tube } from '../../../../../kit/shapes.ts'
import {
  CALM,
  CAP,
  corner,
  crate,
  DEEP,
  east,
  FOOT,
  HIGH,
  JAMB,
  north,
  PANE,
  rows,
  south,
  STONE,
  wall,
  west,
  windowPart,
  zOf,
} from './domplatz-1-stein.ts'
import { SITE } from './domplatz-1-plan.ts'
import { shine } from './markt-laden.ts'

/** Plane of the glass, its two ends, the lines between the sheets, and the roof. */
export const G = -1.19,
  E0 = -29,
  W0 = 0,
  LINES = [4.63, 9.42],
  LID = 14.05,
  /** The wall behind the hall. */ BACKWALL = 10.55,
  BX: V2 = [-26.1, -3.2],
  /** Floor of the foyer, seven steps up. */ UP = 1.155
const FIELD = (W0 - E0) / 12,
  X = (k: number) => E0 + k * FIELD,
  STEEL: Paint = { mat: 'metal', tint: '#a2a8aa' },
  /** The upright fins behind the glass, 39 cm deep and painted light grey. */ FIN: Paint = { mat: 'paint', tint: '#e4e8e8' },
  LINE: Paint = { mat: 'metal', tint: '#2f3639' },
  /** Light metal of the door and of the bars between the sheets. */ DOOR: Paint = { mat: 'metal', tint: '#b9bcc1' },
  BAR: Paint = { mat: 'paint', tint: '#dfe3e4' },
  /** Roof of the hall as one sees it from above. */ TEAL: Paint = { mat: 'lacquer', tint: '#508794' },
  WHITE: Paint = { mat: 'paint', tint: '#d9dbd7' },
  SLAT: Paint = { mat: 'paint', tint: '#c6cacb' },
  FROSTED: Paint = { mat: 'paint', tint: '#b4c0b9' },
  /** Pale strip across all the glass on the ground floor, and the sliding door; both measured in two photos. */ STRIP = [1.5, 1.585],
  DOORWAY = [E0 + 12.49, E0 + 16.41],
  FLOOR: Paint = { mat: 'stone', tint: '#b8ad9b' },
  STEP: Paint = { mat: 'stone', tint: '#e6dac6' },
  ORANGE: Paint = { mat: 'plaster', tint: '#c4552b' },
  AXIS = (BX[0] + BX[1]) / 2,
  AXES = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map(i => AXIS + i * 3.67),
  F = north(G)
const flat = (m: Mesh, x0: number, x1: number, y0: number, y1: number, z: number, p: Paint, down = false) => {
  const q: V3[] = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ]
  m.face(down ? q.reverse() : q, p)
}

/** Everything in the hall is seen through panes that are green in the edge and in the depth; the clear glass of the game has no colour of its own. */
const GREENISH = [0.55, 0.78, 0.74]
function greenish(p: Part, done = new Set<Part>()): Part {
  if (done.has(p)) return p
  done.add(p)
  for (let i = 0; i < p.m.verts; i++)
    for (const j of [0, 1, 2]) p.m.col[i * 4 + j] = 255 * ((p.m.col[i * 4 + j] / 255) ** 2.2 * GREENISH[j]) ** (1 / 2.2)
  for (const u of p.uses) greenish(u.part, done)
  return p
}

export function hall(out: Part, fine: boolean) {
  if (!fine) {
    walls(out, out, fine)
    // from far away: three rows of sheets, and the roof as one plane
    for (const [v0, v1] of [
      [0.05, LINES[0]],
      [LINES[0], LINES[1]],
      [LINES[1], LID],
    ])
      for (let i = 0; i < 4; i++)
        out.panes.add(F, X(i * 3), v0, X(i * 3 + 3), v1, 0, { ...PANE, sashes: 3, fw: 0.03, frame: '#59666a', room: 'hall' }, 0.4)
    out.panes.add(west(W0), G, 0, 0, LID, 0, { ...PANE, fw: 0.03, frame: '#59666a', room: 'hall' }, 0.4)
    flat(out.m, E0, W0, G, 18.1, LID, TEAL)
    out.hit.face([F.at(E0, FOOT), F.at(W0, FOOT), F.at(W0, LID), F.at(E0, LID)])
    return
  }
  const r = new Part()
  walls(out, r, fine)
  front(out, r)
  roof(out, r)
  door(out, r)
  foyer(r)
  const m = r.m
  flat(m, E0 - 1.4, 1.2, G, 18.1, 0, FLOOR)
  // two slender columns lean against the roof
  for (const s of [-1, 1])
    tube(
      m,
      [
        [-14.5 + s * 4.8, 7.3, 0],
        [-14.5 + s * 5.15, 6.3, 13.25],
      ],
      0.2,
      12,
      WHITE,
    )
  const l = lamp()
  for (const y of [2.4, 6.4]) for (const x of [-2.4, 2.4, -7.2, 7.2, -11.95, 11.95]) r.put(l, [-14.5 + x, y, 0])
  const t = [tree(0), tree(1)]
  for (const [i, [x, y, a]] of (
    [
      [-25.6, 0.7, 0],
      [-21.3, 1.5, 0.3],
      [-7.5, 1.5, -0.25],
      [-3.3, 0.8, 0.12],
    ] as V3[]
  ).entries())
    r.put(t[i % 2], [x, y, 0], a)
  out.put(greenish(r), [0, 0, 0])
}

/** Stone all round the hall: the ends of the wings and the boxes that stand out of them, the higher part behind. */
function walls(out: Part, r: Part, fine: boolean) {
  if (!fine) {
    // only what rises above the roof of the hall
    const f = north(BACKWALL)
    wall(
      out,
      f,
      { u0: BX[0], u1: BX[1], n0: 44, foot: zOf(43), top: HIGH, hit: false, holes: rows(out, f, AXES, [44], windowPart(false)) },
      false,
    )
    wall(out, east(BX[0]), { u0: -17, u1: -BACKWALL, n0: 44, foot: zOf(43), top: HIGH, hit: false }, false)
    wall(out, west(BX[1]), { u0: BACKWALL, u1: 17, n0: 44, foot: zOf(43), top: HIGH, hit: false }, false)
    wall(out, west(E0), { u0: -2.22, u1: 4.15 }, false)
    return
  }
  const m = r.m,
    four = [4, 14, 24, 34],
    niche = { u0: -0.23, u1: 2.78, n0: 0, n1: 11, bare: true },
    slit = windowPart(fine, 0.9, 8, DEEP, 0.6),
    long = 1.5
  // the end of the east wing: a metre of it stands before the glass. Behind that the passage into the wing, and its box
  wall(out, west(E0), { u0: -2.22, u1: G, open: true, foot: -0.5, cap: false }, fine)
  wall(r, west(E0), { u0: G, u1: 4.15, holes: [niche], open: true, long, foot: -0.5, cap: false }, fine)
  west(E0).block(out.m, -2.22, 14.775, 4.15, 14.82, -0.02, 0.018, CAP)
  wall(r, south(4.15), { u0: -E0, u1: 30.39, hit: false, foot: 0, cap: false }, fine)
  let [a, b] = corner(r, north(5.5), -27.6, west(-27.6), 5.5, four, fine)
  wall(r, north(5.5), { u0: -30.39, u1: -27.6, holes: a, open: true, long, foot: 0, hit: false }, fine)
  wall(
    r,
    west(-27.6),
    { u0: 5.5, u1: 18.1, holes: [...b, ...rows(r, west(-27.6), [10.05], [34], slit, 0.9)], open: true, long, foot: 0, hit: false },
    fine,
  )
  // the same on the other side, turned round
  wall(r, east(-0.17), { u0: -6.22, u1: -0.03, open: true, long, foot: -0.3 }, fine)
  wall(r, south(6.22), { u0: -1.16, u1: 0.17, hit: false, foot: 0, cap: false }, fine)
  ;[a, b] = corner(r, east(-1.6), -7.68, north(7.68), -1.6, four, fine)
  wall(r, north(7.68), { u0: -1.6, u1: 1.16, holes: b, open: true, long, foot: 0, hit: false }, fine)
  wall(
    r,
    east(-1.6),
    { u0: -18.1, u1: -7.68, holes: [...a, ...rows(r, east(-1.6), [-12.23], [34], slit, 0.9)], open: true, long, foot: 0, hit: false },
    fine,
  )
  // the wall behind stands on nothing but the columns of the foyer; its top storey looks over the roof of the hall
  const win = windowPart(fine, 1.66, 8, 0.2, 0.45, CALM),
    f = north(BACKWALL),
    [low, high] = [[14, 24, 34], [44]].map((l, i) => rows(i ? out : r, f, AXES, l, win))
  wall(r, f, { u0: BX[0], u1: BX[1], n0: 12, foot: zOf(12), top: zOf(43), holes: low, open: true, long, hit: false, cap: false }, fine)
  wall(out, f, { u0: BX[0], u1: BX[1], n0: 43, foot: zOf(43), top: HIGH, holes: high, open: true, long, hit: false }, fine)
  for (const [w, u0, u1] of [
    [east(BX[0]), -17, -BACKWALL],
    [west(BX[1]), BACKWALL, 17],
  ] as const)
    wall(out, w, { u0, u1, top: HIGH, foot: 0, hit: false }, fine)
  flat(m, BX[0], BX[1], BACKWALL, BACKWALL + 0.6, zOf(12), STONE, true)
  // a white room behind the passage into the east wing
  const q = new Part(),
    [y0, y1] = [niche.u0, niche.u1],
    v = zOf(niche.n1),
    white: Paint = { mat: 'plaster', tint: '#dfe3d8' }
  west(E0 - 1.2).panel(q.m, y0, 0, y1, v, 0, white)
  south(y0).panel(q.m, -E0, 0, -E0 + 1.2, v, 0, white)
  north(y1).panel(q.m, E0 - 1.2, 0, E0, v, 0, white)
  flat(q.m, E0 - 1.2, E0, y0, y1, v, white, true)
  r.put(shine(q, 0, 0.8), [0, 0, 0])
  flat(m, E0 - 1.2, E0, y0, y1, 0.01, FLOOR)
}

/** Sheets of glass on slender fins; only the dark joints show from outside. */
function front(out: Part, r: Part) {
  const m = out.m,
    n = r.m,
    c = out.clear,
    side = west(W0),
    levels = [0.05, ...LINES, LID],
    [d0, d1] = DOORWAY
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 12; k++) {
      if (i === 0 && (k === 5 || k === 6)) continue
      F.panel(c, X(k), levels[i], X(k + 1), levels[i + 1], 0, 'plain')
    }
    side.panel(c, G, levels[i], 0, levels[i + 1], 0, 'plain')
  }
  // beside and above the door
  F.panel(c, X(5), 0.05, d0, LINES[0], 0, 'plain')
  F.panel(c, d1, 0.05, X(7), LINES[0], 0, 'plain')
  for (let k = 1; k < 13; k++) {
    const z0 = k === 6 ? LINES[0] : -0.2,
      x = k === 12 ? W0 - 0.04 : X(k)
    // the fin behind the glass, 39 cm deep, and before it a light bar between two dark joints
    crate(n, x - 0.02, x + 0.02, G + 0.03, G + 0.42, Math.max(0, z0), 13.55, FIN)
    F.panel(m, x - 0.042, z0, x + 0.042, LID, 0.005, LINE)
    F.block(m, x - 0.027, z0, x + 0.027, LID - 0.02, 0, 0.03, BAR)
  }
  F.panel(m, E0, -0.2, E0 + 0.05, LID, 0.012, LINE)
  side.panel(m, G, 0, G + 0.05, LID, 0.012, LINE)
  side.panel(m, -0.07, 0, 0, LID, 0.012, LINE)
  for (const v of LINES) {
    F.block(m, E0, v - 0.028, W0 + 0.01, v + 0.028, 0, 0.016, LINE)
    side.block(m, G, v - 0.028, 0, v + 0.028, 0, 0.016, LINE)
    crate(n, E0, W0, G + 0.02, G + 0.1, v - 0.06, v - 0.03, STEEL, STEEL, true)
  }
  F.block(m, E0, LID - 0.1, W0 + 0.03, LID + 0.06, -0.12, 0.03, LINE)
  side.block(m, G, LID - 0.1, 0, LID + 0.06, -0.12, 0.03, LINE)
  // rail at the foot, and the pale strip that keeps people from walking into the glass
  for (const [a, b] of [
    [E0, d0],
    [d1, W0],
  ]) {
    F.block(m, a, -0.25, b, 0.02, -0.1, 0.012, STEEL)
    F.panel(m, a, STRIP[0], b, STRIP[1], -0.008, FROSTED)
  }
  side.block(m, G, -0.25, 0, 0.02, -0.1, 0.012, STEEL)
  side.panel(m, G, STRIP[0], 0, STRIP[1], -0.008, FROSTED)
  out.hit.face([F.at(E0, FOOT), F.at(W0, FOOT), F.at(W0, LID), F.at(E0, LID)])
  out.hit.face([side.at(G, FOOT), side.at(0, FOOT), side.at(0, LID), side.at(G, LID)])
}

function roof(out: Part, r: Part) {
  const m = r.m,
    // The glass of the roof is teal, but clear glass has no colour in the game. So it is a sheet that shows only from above: from below one
    // looks through it at the sky, and the sun shines in.
    parts: [number, number, number, number][] = [],
    q = (x0: number, x1: number, y0: number, y1: number) => {
      parts.push([x0, x1, y0, y1])
      flat(out.m, x0, x1, y0, y1, LID - 0.01, TEAL)
    },
    // the boxes of the wings stand in the hall, so it gets narrower towards the back
    ends = (y: number): V2 => [y < 4.15 ? E0 : y < 5.5 ? -30.39 : -27.6, y < 6.22 ? -0.17 : y < 7.68 ? 1.16 : -1.6]
  q(E0, W0, G, 0)
  q(E0, -0.17, 0, 4.15)
  q(-30.39, -0.17, 4.15, 5.5)
  q(-27.6, -0.17, 5.5, 6.22)
  q(-27.6, 1.16, 6.22, 7.68)
  q(-27.6, -1.6, 7.68, BACKWALL)
  q(-27.6, BX[0], BACKWALL, 18.1)
  q(BX[1], -1.6, BACKWALL, 18.1)
  threads(out.m, parts)
  // glazing bars, white from above
  for (let k = 1; k < 12; k++) crate(out.m, X(k) - 0.035, X(k) + 0.035, G + 0.1, BACKWALL, LID, LID + 0.05, WHITE)
  for (let j = 1; j < 11; j++) {
    const y = G + j * 1.68
    if (y < BACKWALL) {
      const [a, b] = ends(y)
      crate(out.m, a, b, y - 0.03, y + 0.03, LID, LID + 0.045, WHITE)
    } else
      for (const [a, b] of [
        [-27.6, BX[0]],
        [BX[1], -1.6],
      ])
        crate(out.m, a, b, y - 0.03, y + 0.03, LID, LID + 0.045, WHITE)
  }
  // open beams from the glass to the back wall, white slats across them
  const post = new Part()
  west(0.03).panel(post.m, -0.05, 13.3, 0.05, 13.96, 0, STEEL)
  east(-0.03).panel(post.m, -0.05, 13.3, 0.05, 13.96, 0, STEEL)
  north(-0.05).panel(post.m, -0.03, 13.3, 0.03, 13.96, 0, STEEL)
  const ys = [0, 1, 2, 3, 4, 5, 6].map(j => G + 0.5 + j * 1.68)
  for (let k = 1; k < 12; k++) {
    const x = X(k),
      y0 = G + 0.3,
      y1 = BACKWALL
    for (const [w, v0, v1] of [
      [0.05, 13.08, 13.36],
      [0.04, 13.93, 14.02],
    ]) {
      west(x + w).panel(m, y0, v0, y1, v1, 0, STEEL)
      east(x - w).panel(m, -y1, v0, -y0, v1, 0, STEEL)
      flat(m, x - w, x + w, y0, y1, v0, STEEL, true)
      if (v0 < 13.5) flat(m, x - w, x + w, y0, y1, v1, STEEL)
    }
    for (const y of ys) out.put(post, [x, y - 0.09, 0])
  }
  for (const y of ys) {
    const [a, b] = ends(y)
    north(y - 0.03).panel(m, a, 13.42, b, 13.8, 0, SLAT)
    south(y + 0.03).panel(m, -b, 13.42, -a, 13.8, 0, SLAT)
    flat(m, a, b, y - 0.03, y + 0.03, 13.42, WHITE, true)
    flat(m, a, b, y - 0.03, y + 0.03, 13.8, SLAT)
  }
}

/** The light grid of the game takes a surface that looks up for the top of something solid, down to the next one that looks down. These threads,
 *  3 mm wide, run through the middle of every metre right below the roof and tell it that the hall is open. */
function threads(m: Mesh, parts: readonly [number, number, number, number][]) {
  const [[ax, ay], [bx, by]] = SITE,
    l = Math.hypot(bx - ax, by - ay),
    [tx, ty] = [(bx - ax) / l, (by - ay) / l],
    local = (X: number, Y: number): V3 => [(X - ax) * tx + (Y - ay) * ty, -(X - ax) * ty + (Y - ay) * tx, LID - 0.03]
  m.paint(WHITE)
  for (let j = Math.floor(ay) - 20; j < ay + 14; j++) {
    const Y = j + 0.50071
    let from = -1
    for (let i = Math.floor(ax) - 6; i < ax + 34; i++) {
      const [x, y] = local(i + 0.50137, Y),
        inside = parts.some(([x0, x1, y0, y1]) => x > x0 && x < x1 && y > y0 && y < y1)
      if (inside && from < 0) from = i
      if (!inside && from >= 0) {
        const [a, b] = [from + 0.48, i - 0.48]
        m.face([local(a, Y - 0.0015), local(a, Y + 0.0015), local(b, Y + 0.0015), local(b, Y - 0.0015)])
        from = -1
      }
    }
  }
}

/** Four tall leaves in a frame of light metal, behind them a porch of glass with a door on either side. */
function door(out: Part, r: Part) {
  const m = out.m,
    n = r.m,
    c = out.clear,
    [a, b] = DOORWAY,
    /** Where the posts begin, and how wide they are; the middle one is two leaves that meet. */
    posts = [
      [0, 0.15],
      [0.97, 0.15],
      [1.88, 0.095],
      [1.985, 0.095],
      [2.83, 0.14],
      [b - a - 0.15, 0.15],
    ],
    head = 4.2,
    y1 = 2.05,
    [p0, p1] = [X(4), X(8)],
    top = 4.6
  F.block(m, a, head, b, 4.56, -0.12, 0.13, DOOR)
  F.panel(m, a, 4.56, b, LINES[0], 0.004, LINE)
  for (const [i, [u, w]] of posts.entries()) F.block(m, a + u, -0.2, a + u + w, head, -0.08, i === 0 || i === 5 ? 0.13 : 0.045, DOOR)
  // cover joints of the head, a dark track above the leaves. The small dark boxes that open the doors are left out: one could take them for cameras
  for (const u of [1, 2.85]) F.panel(m, a + u - 0.006, head, a + u + 0.006, 4.56, 0.132, LINE)
  F.panel(m, a + 0.15, head - 0.05, b - 0.15, head, 0.012, LINE)
  for (const [u0, u1] of [
    [0.15, 0.97],
    [1.12, 1.88],
    [2.08, 2.83],
    [2.97, b - a - 0.15],
  ]) {
    F.block(m, a + u0, -0.2, a + u1, 0.07, -0.03, 0.02, DOOR)
    F.panel(c, a + u0, 0.07, a + u1, head, 0, 'plain')
    F.panel(m, a + u0, STRIP[0], a + u1, STRIP[1], -0.008, FROSTED)
  }
  // a round post of dark green steel behind the left leaf
  lathe(
    n,
    [a + 0.57, G + 0.55, 0],
    [
      [0.215, 0],
      [0.215, top],
    ],
    14,
    { mat: 'metal', tint: '#3f6f73' },
  )
  // the porch
  const g = north(y1)
  for (const [w, s] of [
    [west(p1), 1],
    [east(p0), -1],
  ] as const) {
    const [u0, u1] = s > 0 ? [G + 0.42, y1] : [-y1, -G - 0.42]
    w.panel(c, u0, 0, u1, top, 0, 'plain')
    w.block(n, u0, top - 0.03, u1, top + 0.03, -0.04, 0.01, STEEL)
    w.panel(n, u0, STRIP[0], u1, STRIP[1], 0.004, FROSTED)
  }
  flat(c, p0, p1, G, y1, top, 'plain')
  for (const x of [X(5), X(6), X(7)]) crate(n, x - 0.025, x + 0.025, G + 0.05, y1, top - 0.05, top - 0.01, WHITE)
  for (const s of [-1, 1]) {
    const [u0, u1] = s < 0 ? [p0 + 0.12, p0 + 2.42] : [p1 - 2.42, p1 - 0.12],
      mid = (u0 + u1) / 2
    g.block(n, u0, 4.33, u1, top, -0.12, 0.12, JAMB)
    for (const [u, w] of [
      [u0, 0.1],
      [mid - 0.06, 0.12],
      [u1 - (s < 0 ? 0.22 : 0.1), s < 0 ? 0.22 : 0.1],
    ])
      g.block(n, u, 0, u + w, 4.33, -0.08, 0.08, JAMB)
    g.panel(c, u0 + 0.1, 0.02, mid - 0.06, 4.33, 0, 'plain')
    g.panel(c, mid + 0.06, 0.02, u1 - 0.1, 4.33, 0, 'plain')
    g.panel(n, u0 + 0.1, STRIP[0], u1 - 0.1, STRIP[1], -0.005, FROSTED)
    crate(n, u0 + 0.1, u1 - 0.1, y1 - 2.2, y1 - 0.4, 0.004, 0.012, { mat: 'paint', tint: '#4a4a48' })
  }
  g.panel(c, p0 + 2.42, 0.02, p1 - 2.42, top, 0, 'plain')
  g.block(n, p0, top - 0.05, p1, top + 0.03, -0.04, 0.04, STEEL)
}

/** The foyer lies seven steps above the hall, open to it over its whole width. */
function foyer(out: Part) {
  const m = out.m,
    [x0, x1] = [BX[0] + 0.35, BX[1] - 0.35],
    n = 7,
    h = UP / n,
    t = 0.32,
    y0 = BACKWALL - (n - 1) * t,
    y1 = 16.4,
    v1 = 3.86
  for (let i = 0; i < n; i++) {
    const y = y0 + i * t
    north(y).panel(m, BX[0], i * h, BX[1], (i + 1) * h, 0, STEP)
    if (i < n - 1) flat(m, BX[0], BX[1], y, y + t, (i + 1) * h, STEP)
    west(BX[1]).panel(m, y, 0, BACKWALL, (i + 1) * h, 0, STEP)
    east(BX[0]).panel(m, -BACKWALL, 0, -y, (i + 1) * h, 0, STEP)
  }
  for (const [a, b] of [
    [BX[0], x0],
    [x1, BX[1]],
  ]) {
    north(BACKWALL).panel(m, a, UP, b, zOf(12), 0, STONE)
    ;(a === BX[0] ? west(b) : east(a)).panel(
      m,
      ...(a === BX[0] ? ([BACKWALL, UP, BACKWALL + 0.5, zOf(12)] as const) : ([-BACKWALL - 0.5, UP, -BACKWALL, zOf(12)] as const)),
      0,
      STONE,
    )
  }
  // handrails
  for (const x of [x0 + 0.5, -14.65, x1 - 0.5]) {
    tube(
      m,
      [
        [x, y0, 0.95],
        [x, BACKWALL, UP + 0.95],
        [x, BACKWALL + 0.7, UP + 0.95],
      ],
      0.022,
      5,
      WHITE,
    )
    for (const [y, z] of [
      [y0 + 0.05, 0],
      [BACKWALL + 0.6, UP],
    ])
      tube(
        m,
        [
          [x, y, z],
          [x, y, z + 0.95],
        ],
        0.018,
        4,
        WHITE,
      )
  }
  // By day the foyer is a dark room behind a bright hall. A little light of its own keeps it from going black at night.
  const r = new Part(),
    posts = new Part(),
    i = r.m,
    white: Paint = { mat: 'plaster', tint: '#dcdbd2' }
  flat(i, x0, x1, BACKWALL, y1, UP, FLOOR)
  flat(i, x0, x1, BACKWALL, y1, v1, white, true)
  north(y1).panel(i, x0, UP, x1, v1, 0, white)
  west(x0).panel(i, BACKWALL, UP, y1, v1, 0, white)
  east(x1).panel(i, -y1, UP, -BACKWALL, v1, 0, white)
  const back = north(y1)
  // orange walls with doors of light wood; the painting between them is a plain panel, its painter is not known
  for (const [a, b, d] of [
    [-17.8, -14.9, 0.55],
    [-7.6, -4.9, 0.6],
  ]) {
    back.panel(i, a, UP, b, UP + 2.05, 0.05, ORANGE)
    back.panel(i, a + (b - a) * d, UP, a + (b - a) * d + 0.95, UP + 2.02, 0.07, { mat: 'paint', tint: '#b98f5c' })
  }
  back.panel(i, -13.2, UP + 0.5, -10.6, UP + 2, 0.05, { mat: 'paint', tint: '#a9b3a2' })
  // a counter in front of the right hand wall, shelves on the left
  crate(i, -7.9, -4.6, y1 - 1.9, y1 - 1.3, UP, UP + 1.05, { mat: 'paint', tint: '#cfcabd' })
  for (let k = 0; k < 4; k++)
    crate(i, -24.6, -21.2, y1 - 0.35, y1 - 0.02, UP + 0.35 + k * 0.45, UP + 0.39 + k * 0.45, { mat: 'paint', tint: '#c9b795' })
  for (const a of AXES)
    for (const dy of [0.75, 3.6])
      lathe(
        posts.m,
        [a - 1.83, BACKWALL + dy, UP],
        [
          [0.17, 0],
          [0.17, v1 - UP],
        ],
        10,
        white,
      )
  for (const a of AXES)
    for (const y of [12.2, 13.4, 14.6]) flat(i, a - 0.6, a + 0.6, y, y + 0.14, v1 - 0.012, { mat: 'glow', tint: '#a8a294' }, true)
  // dark chairs in a row at the edge of the landing
  const chair = new Part(),
    black: Paint = { mat: 'paint', tint: '#33332f' }
  crate(chair.m, -0.24, 0.24, -0.22, 0.22, 0.42, 0.47, black)
  crate(chair.m, -0.23, 0.23, 0.2, 0.24, 0.55, 0.88, black)
  for (const s of [-1, 1]) crate(chair.m, s * 0.22 - 0.012, s * 0.22 + 0.012, -0.2, 0.2, 0, 0.42, { mat: 'metal', tint: '#9fa2a2' })
  const seat = random('stuhl')
  for (let k = 0; k < 16; k++)
    if (k !== 7 && k !== 8) r.put(chair, [-20.3 + k * 0.72, BACKWALL + 0.9, UP], Math.PI + seat.range(-0.12, 0.12))
  out.put(shine(r, 0, 0.3), [0, 0, 0])
  out.put(shine(posts, 0, 0.75), [0, 0, 0])
}

/** Three discs that catch the light of the spots below them. */
function lamp(): Part {
  const p = new Part(),
    m = p.m
  tube(
    m,
    [
      [0, 0, 8.9],
      [0, 0, 13.9],
    ],
    0.018,
    4,
    WHITE,
  )
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.5,
      c: V3 = [Math.cos(a) * 0.42, Math.sin(a) * 0.42, 11.35 + i * 0.14],
      ring = Array.from({ length: 10 }, (_, k): V3 => {
        const b = (k / 10) * Math.PI * 2,
          x = Math.cos(b) * 0.4,
          y = Math.sin(b) * 0.4
        return [c[0] + x, c[1] + y, c[2] + 0.2 * (x * Math.cos(a) + y * Math.sin(a))]
      })
    m.face(ring, WHITE)
    m.face(ring.map(([x, y, z]): V3 => [x, y, z - 0.02]).reverse(), { mat: 'glow', tint: '#d9d9d0' })
    const b = a + 1.05
    lathe(
      m,
      [Math.cos(b) * 0.17, Math.sin(b) * 0.17, 9.35],
      [
        [0.07, 0],
        [0.07, 0.24],
      ],
      6,
      STEEL,
    )
  }
  lathe(
    m,
    [0, 0, 8.85],
    [
      [0.06, 0],
      [0.06, 0.2],
    ],
    6,
    STEEL,
  )
  return p
}

/** The trees in the hall fork low and have big dark leaves: a broad crown, thinner boughs that hang out below it. The leaves are small torn
 *  pieces that all look towards the square, because nobody sees the other side: large dark ones deep inside, small ones outside. */
function tree(seed: number): Part {
  const p = new Part(),
    m = p.m,
    r = random(`hallenbaum ${seed}`),
    bark: Paint = { mat: 'bark-smooth', tint: '#7a6852' },
    s = seed ? -1 : 1,
    way = (q: V3[]) => q.map(([x, y, z]): V3 => [x * s, y, z])
  tube(
    m,
    way([
      [0, 0, 0],
      [0.03, 0, 1.1],
      [-0.05, 0, 2],
    ]),
    0.085,
    7,
    bark,
  )
  tube(
    m,
    way([
      [-0.05, 0, 1.95],
      [-0.25, 0.1, 3],
      [-0.2, 0.05, 4.4],
      [-0.3, 0, 6],
    ]),
    0.06,
    6,
    bark,
  )
  tube(
    m,
    way([
      [-0.05, 0, 1.95],
      [0.3, -0.1, 2.6],
      [0.55, -0.1, 3.8],
      [0.6, 0, 5.4],
    ]),
    0.05,
    6,
    bark,
  )
  for (const q of [
    [
      [-0.2, 0, 2.5],
      [-0.9, -0.2, 2.95],
      [-1.4, -0.3, 2.7],
    ],
    [
      [0.3, 0, 2.6],
      [1, -0.2, 2.85],
      [1.7, -0.2, 2.4],
    ],
    [
      [-0.22, 0, 3.4],
      [-1.1, 0, 4.3],
    ],
    [
      [0.5, 0, 3.6],
      [1.3, 0, 4.4],
    ],
  ] as V3[][])
    tube(m, way(q), 0.022, 4, bark)
  // crown and boughs: middle, half axes, how many pieces. The third one is short: on that side stand the glass walls of the porch
  const clouds = [
    [-0.05, 0.1, 5.8, 1.7, 1.1, 1.95, 138],
    [-1.15, 0, 4.45, 1.05, 0.7, 1, 58],
    [1.2, 0, 4.75, 1.05, 0.7, 1.05, 60],
    [-1.36, -0.3, 2.95, 0.52, 0.4, 0.6, 28],
    [1.7, -0.2, 2.65, 0.66, 0.4, 0.6, 26],
    [0.1, -0.2, 3.75, 0.6, 0.4, 0.5, 14],
  ]
  for (const [x, y, z, a, b, c, n] of clouds)
    for (let i = 0; i < n * 2.1; i++) {
      const inner = i > n * 1.35,
        t = r() * Math.PI * 2,
        e = Math.asin(r() * 2 - 1),
        k = inner ? 0.2 + 0.45 * r() : 0.62 + 0.45 * Math.sqrt(r()),
        d: V3 = [Math.cos(t) * Math.cos(e), -Math.abs(Math.sin(t) * Math.cos(e)), Math.sin(e)],
        o: V3 = [x * s + d[0] * a * k, y + d[1] * b * (inner ? 0.1 : k), z + d[2] * c * k],
        w = inner ? r.range(0.18, 0.29) : r.range(0.11, 0.18),
        // seen one by one the small ones have the shape of a leaf
        slim = inner ? 0.8 : 0.55,
        turn = r() * 6.28,
        lean = [r.range(-0.55, 0.55) + d[0] * 0.5, r.range(-0.3, 0.75)],
        at = (u: number, v: number): V3 => {
          const [p, q] = [u * Math.cos(turn) - v * Math.sin(turn), u * Math.sin(turn) + v * Math.cos(turn)]
          return [o[0] + p * w, o[1] + (p * lean[0] + q * lean[1]) * w, o[2] + q * w]
        }
      m.face([at(-1, -0.15 * slim), at(-0.1, -0.6 * slim), at(1, 0.2 * slim), at(-0.15, 0.7 * slim)], {
        mat: 'foliage',
        tint: i % 3 ? '#3f5230' : '#5a6d3c',
        k: inner ? 0.5 : 0.65 + 0.5 * Math.max(0, d[2] * 0.5 + 0.5),
      })
    }
  return p
}
