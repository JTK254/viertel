// The old riding stable and coach house beside the Schloss, Schlossplatz 3: a long, low brick house of 1774 with a
// mansard roof, rebuilt in 1953 as a workshop of the physics institutes, today offices of the university.
// Seen from the car park: x runs from the south end (−) to the north end (+), the arched front looks to −y.
// Outline and ridge come from the official survey. The front was measured in one frontal photo (91 pixels per metre).
import { front, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import { add, cross, sub, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, mitres, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const BRICK: Paint = { mat: 'brick', tint: '#9a624b' }, DARK: Paint = { mat: 'brick', tint: '#744c44' }, UPRIGHT: Paint = { mat: 'brick', tint: '#80513f', turn: true }
const STONE: Paint = { mat: 'stone', tint: '#c2ab82' }, PLINTH: Paint = { mat: 'stone', tint: '#a89d88' }, SILL: Paint = { mat: 'stone', tint: '#a39a86' }, CREAM: Paint = { mat: 'paint', tint: '#e4dfd0' }
const SLATE: Paint = { mat: 'roof-slate', tint: '#33353a' }, ZINC: Paint = { mat: 'paint', tint: '#7b848a' }, WHITE: Paint = { mat: 'paint', tint: '#eceae4' }
const PANE: WindowLook = { w: 1, h: 1, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#eceae4', fw: .05, deep: 0, arch: 0, room: 'office' }

/** Outline from the survey, counter-clockwise, front first. The north end is a little deeper than the south end. */
const PLAN: V2[] = [[-18.61, 0], [18.61, 0], [18.53, 10.14], [-18.61, 9.23]]
const RIDGE: [V3, V3] = [[-13.19, 4.68, 11.35], [13.19, 5, 11.35]]
/** Axes of the front: the portal at 0, three glazed arches on each side, a blind arch at each end. */
const GLAZED = [-12.2, -8.39, -4.58, 4.58, 8.39, 12.2], BLIND = [-15.95, 15.95]
/** Half width of an arch, height of its springing and of its crown above that. */
const ARCH = { a: 1.47, z: 2.89, b: 1.06 }
/** Heights: underside of the stone cornice, start of the slates. */
const Z = { cornice: 5.8, eaves: 6.2 }
/** The lower roof, hollow towards the eaves: [distance from the wall, height]. */
const SLOPE: V2[] = [[.44, Z.eaves], [.14, 6.36], [-.16, 6.66], [-.44, 7.1], [-.68, 7.6], [-.88, 8.1], [-.95, 8.3]]
const inset = (z: number) => { for (let i = 0; i + 1 < SLOPE.length; i++) { const [a, b] = [SLOPE[i], SLOPE[i + 1]]; if (z <= b[1]) return a[0] + ((b[0] - a[0]) * Math.max(0, z - a[1])) / (b[1] - a[1]) } return -.95 }

/** Bow of a basket arch from right to left. */
const bow = (a: number, b: number, z: number, n: number): V2[] => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI; return [a * Math.cos(t), z + b * Math.sin(t)] })
/** Outline of an arched opening that starts at z0. */
const arched = (z0: number, n: number, a = ARCH.a): V2[] => [[-a, z0], [a, z0], ...bow(a, ARCH.b, ARCH.z, n)]
const cut = (list: V2[]) => (f: Face, u: number, v: number): V3[] => list.map(q => f.at(u + q[0], v + q[1]))
const rect = (w: number, h: number): V2[] => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]

/** Ring of upright bricks round an arch, `e` wide and `d` in front of the wall. The bricks point to the middle. */
function ring(m: Mesh, f: Face, a: number, b: number, z: number, e: number, d: number, p: Paint, n = 16) {
  m.paint(p); const at = (i: number, k: number, o: number) => { const t = (i / n) * Math.PI; return f.at((a + e * k) * Math.cos(t), z + (b + e * k) * Math.sin(t), o) }
  let v = 0; const run = Array.from({ length: n + 1 }, (_, i) => { if (i) { const q = sub(at(i, .5, 0), at(i - 1, .5, 0)); v += Math.hypot(q[0], q[1], q[2]) } return v })
  m.sheet(2, n + 1, (k, i) => ({ p: at(i, 1 - k, d), n: f.n, u: k * e, v: run[i] }), false)
  for (let i = 0; i < n; i++) m.face([at(i, 1, 0), at(i, 1, d), at(i + 1, 1, d), at(i + 1, 1, 0)].reverse(), p)
}
/** The sides of an opening, `deep` into the wall. */
function reveal(m: Mesh, f: Face, list: V2[], from: number, to: number, p: (i: number) => Paint) {
  for (let i = 0; i < list.length; i++) { const a = list[i], b = list[(i + 1) % list.length]; m.face([f.at(a[0], a[1], from), f.at(b[0], b[1], from), f.at(b[0], b[1], to), f.at(a[0], a[1], to)], p(i)) }
}
/** Keystone and the two stones the ring stands on. */
function stones(m: Mesh, f: Face, a: number, top: number, d: number) {
  m.paint(STONE); const k = [f.at(-.14, ARCH.z + ARCH.b - .02, d), f.at(.14, ARCH.z + ARCH.b - .02, d), f.at(.19, top, d), f.at(-.19, top, d)], back = (q: V3) => add(q, f.n, -d - .3)
  m.face(k); for (let i = 0; i < 4; i++) m.face([k[(i + 1) % 4], k[i], back(k[i]), back(k[(i + 1) % 4])])
  for (const s of [-1, 1]) f.block(m, s < 0 ? -a - .28 : a - .012, ARCH.z - .28, s < 0 ? -a + .012 : a + .28, ARCH.z, -.12, d, STONE) // a finger thicker than the pier
}

// ---- openings of the front, all with their foot on the ground at z = 0
/** One of the six great windows: nine lights wide, white timber, a heavy beam where the arch begins. */
function greatWindow(fine: boolean): Part {
  const out = new Part(), m = out.m, f = front(), { a, z, b } = ARCH, D = -.34, top = z + b
  if (!fine) { out.panes.add(f, -a, 1.04, a, z, .03, { ...PANE, bars: [9, 1], transom: .4, fw: .08 }, .4); m.face(bow(a, b, z, 8).map(q => f.at(q[0], q[1], .03)), { mat: 'paint', tint: '#9ea39f' }); f.panel(m, -a, .86, a, 1.04, .03, SILL); return out }
  f.panel(m, -a, -.4, a, .88, -.07, DARK); f.block(m, -a, .87, a, 1.04, D, .025, SILL); reveal(m, f, arched(-.4, 14), 0, D, i => i > 1 && i < 16 ? DARK : BRICK)
  out.panes.add(f, -a, 1.04, a, top, D, { ...PANE, bars: [9, 1] }, .37)
  const bar = (u0: number, v0: number, u1: number, v1: number, d: number) => f.block(m, u0, v0, u1, v1, D, D + d, WHITE)
  bar(-a, 1.04, a, 1.14, .06); for (const s of [-1, 1]) { bar(s < 0 ? -a : a - .075, 1.14, s < 0 ? -a + .075 : a, 2.67, .05); bar(s * .817 - .055, 1.14, s * .817 + .055, 2.67, .06) }
  bar(-a, 1.665, a, 1.745, .05); bar(-a, 2.2, a, 2.226, .02); bar(-a, 3.42, a, 3.446, .02); bar(-a, 2.67, a, 2.93, .08); bar(-a, 2.78, a, 2.93, .12)
  timberBow(m, f, a, D); stones(m, f, a, 4.4, .03); ring(m, f, a, b, z, .28, .012, DARK); return out
}
/** White frame that follows the arch in front of the glass. */
function timberBow(m: Mesh, f: Face, a: number, D: number) {
  const n = 16, o = bow(a, ARCH.b, ARCH.z, n), i = bow(a - .075, ARCH.b - .075, ARCH.z, n), d = D + .05; m.paint(WHITE)
  for (let k = 0; k < n; k++) { m.face([f.at(o[k][0], o[k][1], d), f.at(o[k + 1][0], o[k + 1][1], d), f.at(i[k + 1][0], i[k + 1][1], d), f.at(i[k][0], i[k][1], d)]); m.face([f.at(i[k][0], i[k][1], d), f.at(i[k + 1][0], i[k + 1][1], d), f.at(i[k + 1][0], i[k + 1][1], D), f.at(i[k][0], i[k][1], D)]) }
}
/** Small window of the end axes and of the back: two sashes, one row of lights below the rail and two above. */
function smallWindow(fine: boolean): Part {
  const out = new Part(), f = front(), w = 1.42, h = 1.62, D = -.07; if (!fine) { out.panes.add(f, -w / 2, 0, w / 2, h, .03, { ...PANE, sashes: 2, bars: [2, 1], transom: .36, fw: .08 }, .4); return out }
  reveal(out.m, f, rect(w, h), 0, D, () => BRICK); out.panes.add(f, -w / 2, 0, w / 2, h, D, { ...PANE, sashes: 2, bars: [2, 1], transom: .36, fw: .065 }, .4)
  f.block(out.m, -w / 2, 0, w / 2, .1, D, D + .03, WHITE); f.block(out.m, -.05, .1, .05, h, D, D + .025, WHITE); f.block(out.m, -w / 2, 1.09, w / 2, 1.116, D, D + .015, WHITE)
  f.block(out.m, -w / 2 - .05, -.1, w / 2 + .05, 0, -.1, .045, SILL); f.block(out.m, -w / 2 - .02, h, w / 2 + .02, h + .24, D, .012, UPRIGHT); return out
}
/** The bricked-up arch at each end with its small window. */
function blindArch(fine: boolean): Part {
  const out = new Part(), m = out.m, f = front(), { a, z, b } = ARCH, g = new Face(f.at(0, 0, -.13), f.n, f.t); out.on(fine ? g : f, smallWindow(fine), 0, .98); if (!fine) return out
  m.face(arched(-.4, 14).map(q => g.at(q[0], q[1])), BRICK, [cut(rect(1.42, 1.62))(g, 0, .98)]); reveal(m, f, arched(-.4, 14), 0, -.13, () => BRICK); stones(m, f, a, 4.4, .03); ring(m, f, a, b, z, .28, .012, DARK); return out
}
/** The way in: a white beam with a fanlight above, three glazed leaves set well back below. */
function portal(fine: boolean): Part {
  const out = new Part(), m = out.m, f = front(), a = 1.5, { z, b } = ARCH, D = -.16, B = -.75, leaves: [number, number, number][] = [[-1.42, -.62, 2], [-.56, .56, 3], [.62, 1.42, 2]]
  if (!fine) { out.panes.add(f, -a, .4, a, 2.67, .03, { ...PANE, bars: [7, 4], room: 'dark', fw: .09 }, .2); m.face(bow(a, b, z, 8).map(q => f.at(q[0], q[1], .03)), { mat: 'paint', tint: '#6d7371' }); f.panel(m, -a, 2.67, a, z, .04, WHITE); return out }
  reveal(m, f, arched(-.4, 14, a), 0, D, i => i > 1 && i < 16 ? DARK : BRICK); for (const s of [-1, 1]) { const q = [f.at(s * a, -.4, D), f.at(s * a, 2.67, D), f.at(s * a, 2.67, B), f.at(s * a, -.4, B)]; m.face(s > 0 ? q : q.reverse(), BRICK) }
  // fanlight: four and four lights, a glass box with a lamp between them
  for (const s of [-1, 1]) out.panes.add(f, s < 0 ? -a : .17, 2.9, s < 0 ? -.17 : a, z + b, D, { ...PANE, bars: [4, 1], room: 'dark' }, .3); f.block(m, -a, 3.42, a, 3.446, D, D + .02, WHITE); f.block(m, -.17, 2.9, .17, z + b, D, D + .1, WHITE); f.panel(m, -.13, 2.97, .13, z + b - .08, D + .102, { mat: 'paint', tint: '#b9c4c4' })
  f.block(m, -a, 2.67, a, 2.92, B, D + .08, WHITE); f.block(m, -a, 2.79, a, 2.92, D, D + .12, WHITE); timberBow(m, f, a, D); stones(m, f, a, 4.37, .03); ring(m, f, a, b, z, .28, .012, DARK)
  // the door
  f.panel(m, -a, 0, a, 2.67, B, WHITE); f.block(m, -a, 2.37, a, 2.45, B, B + .1, WHITE); for (const u of [-1.46, -.59, .59, 1.46]) f.block(m, u - .04, 0, u + .04, 2.4, B, B + .08, WHITE)
  for (const [u0, u1, n] of leaves) { out.panes.add(f, u0, .45, u1, 2.34, B + .03, { ...PANE, bars: [n, 4], fw: .07, room: 'dark' }, .6); f.block(m, u0, .06, u1, .46, B, B + .04, WHITE); f.block(m, u1 - .06, .95, u1 - .03, 1.35, B, B + .1, ZINC) }
  m.face([f.at(-a, .02, .05), f.at(a, .02, .05), f.at(a, .02, B), f.at(-a, .02, B)], PLINTH); return out
}
/** Window in a plain stone frame, as at the narrow ends. */
const framed = (fine: boolean) => stoneWindow({ w: .85, h: 1.08, surround: .19, proud: .03, sill: 0, deep: .16, sashes: 2, transom: 0, bars: [2, 3], fw: .05, trim: STONE }, fine)

/** Dormer with cream frame and flat head; the slates sweep up to it from both sides. Origin: middle of the sill on its front. */
function dormer(z: number, y: number, fine: boolean): Part {
  const out = new Part(), m = out.m, f = front(), W = .645, w = .85, h = .96, back = (v: number) => Math.max(0, -inset(z + v) - y), top = 1.2
  out.put(stoneWindow({ w, h, surround: 0, sill: 0, deep: .07, sashes: 2, transom: 0, bars: [2, 3], fw: .05, trim: CREAM }, fine), [0, 0, 0]); m.face([f.at(-W, -.24), f.at(W, -.24), f.at(W, top), f.at(-W, top)], CREAM, fine ? [cut(rect(w, h))(f, 0, 0)] : [])
  const lid = back(top) + .15; m.face([f.at(-W - .14, top + .05, .14), f.at(W + .14, top + .05, .14), f.at(W + .14, top + .08, -lid), f.at(-W - .14, top + .08, -lid)], SLATE)
  if (!fine) { for (const s of [-1, 1]) { const q = [f.at(s * W, -.24, 0), f.at(s * (W + .3), -.24, -back(-.24)), f.at(s * W, top, -back(top)), f.at(s * W, top, 0)]; m.face(s > 0 ? q : q.reverse(), SLATE) } return out }
  f.block(m, -w / 2 - .06, -.08, w / 2 + .06, 0, 0, .05, CREAM); sweep(m, [[-W, lid], [-W, 0], [W, 0], [W, lid]], [[0, top - .16], [.03, top - .15], [.04, top - .07], [.12, top - .02], [.14, top + .05], [0, top + .05]], 0, CREAM)
  const n = 4, rows = 6; for (const s of [-1, 1]) { // hollow cheeks
    m.paint(SLATE); const P = (i: number, j: number): V3 => { const t = j / rows, v = -.3 + (top + .14) * t, k = i / n, flare = .1 + .5 * (1 - t) ** 1.4; return f.at(s * (W + flare * k ** 1.7), v, -back(v) * k + .01) }
    const N = (i: number, j: number): V3 => { const q = cross(sub(P(Math.min(n, i + 1), j), P(Math.max(0, i - 1), j)), sub(P(i, Math.min(rows, j + 1)), P(i, Math.max(0, j - 1)))), l = Math.hypot(q[0], q[1], q[2]); return l < 1e-7 ? [s, 0, 0] : unit(s > 0 ? q : [-q[0], -q[1], -q[2]]) }
    m.sheet(rows + 1, n + 1, (j, i) => ({ p: P(i, j), n: N(i, j), u: (i / n) * .7, v: (j / rows) * 1.35 }), s < 0)
  }
  return out
}
/** Sunk brick field `w` by `h`; its origin is the middle of the lower edge. `foot`: a row of upright bricks at the bottom. */
function sunk(w: number, h: number, d: number, foot: boolean, fine: boolean): Part {
  const out = new Part(), f = front(); if (!fine) return out
  f.panel(out.m, -w / 2, 0, w / 2, h, -d, BRICK); reveal(out.m, f, rect(w, h), 0, -d, () => BRICK); if (foot) f.panel(out.m, -w / 2, 0, w / 2, .13, -d + .012, UPRIGHT); return out
}

/** Door of the south end: a stone frame with a flat bow, brick above the door, a hood and two plain stones on it. */
function southDoor(fine: boolean): Part {
  const out = new Part(), m = out.m, f = front(), a = .82, z = 3.48, b = .52, D = -.24, n = 10, line: V2[] = [[-a, -.4], [a, -.4], ...bow(a, b, z, n)]
  // hood; on it lie two carved horses with a scroll, sculpture of the 1950s: only the plain stones are here
  f.block(m, -1.3, 4.22, 1.3, 4.45, 0, .16, STONE); f.block(m, -1.2, 4.45, 1.2, 4.52, 0, .22, STONE); f.block(m, -1.12, 4.52, 1.12, 4.64, 0, .28, STONE); f.block(m, -.95, 4.64, .95, 4.78, 0, .2, STONE); f.block(m, -.88, 4.78, .88, 5.24, 0, .1, STONE); f.block(m, -.32, 4.82, .32, 5.74, 0, .12, STONE)
  if (!fine) { f.block(m, -1.235, 0, 1.235, 4.22, 0, .06, STONE); out.panes.add(f, -.61, .42, .61, 2.7, .08, { ...PANE, bars: [3, 5], room: 'dark', fw: .14 }, .4); return out }
  const plate = (u: number, v: number) => f.at(u, v, .07); m.face([plate(-1.235, -.4), plate(1.235, -.4), plate(1.235, 4.22), plate(-1.235, 4.22)], STONE, [[[-a, -.39], [a, -.39], ...bow(a, b, z, n)].map(q => plate(q[0], q[1]))])
  for (const s of [-1, 1]) { const q = [f.at(s * 1.235, -.4, .07), f.at(s * 1.235, -.4, 0), f.at(s * 1.235, 4.22, 0), f.at(s * 1.235, 4.22, .07)]; m.face(s > 0 ? q : q.reverse(), STONE); f.block(m, s < 0 ? -1.28 : .93, 3.42, s < 0 ? -.93 : 1.28, 4.22, .06, .11, STONE) }
  reveal(m, f, line, .07, D, () => STONE); f.panel(m, -a, 3.03, a, z + b, D, BRICK); f.block(m, -a, 2.72, a, 3.05, D, D + .1, STONE); for (const s of [-1, 1]) f.block(m, s < 0 ? -a : .61, -.4, s < 0 ? -.61 : a, 2.72, D, D + .1, STONE)
  f.panel(m, -.61, .4, .61, 2.72, D + .02, WHITE); out.panes.add(f, -.44, .92, .44, 2.55, D + .03, { ...PANE, bars: [3, 4], room: 'dark', fw: .05 }, .4); f.block(m, -.36, .52, .36, .8, D, D + .035, WHITE); f.block(m, -.54, 1.35, -.5, 1.5, D, D + .09, ZINC)
  box(m, [0, .06, 3.14], .3, .16, .4, 0, { mat: 'paint', tint: '#d9dcda' }, true); box(m, [0, .06, 3.54], .36, .22, .05, 0, ZINC, true); out.signs.push({ text: '3', at: f.at(0, 2.88, D + .115), bearing: 180, w: .15, h: .13, kind: 'number' })
  box(m, [0, -.32, -.3], 2.8, .75, .5, 0, PLINTH); box(m, [0, -.18, -.1], 2.06, .5, .5, 0, PLINTH); return out
}

/** Brick chimney through the roof with a thin slab on top. */
const chimney = (w: number, d: number, top: number, p: Paint, fine: boolean): Part => { const out = new Part(); box(out.m, [0, 0, 9], w, d, top - 9, 0, p); if (fine) { box(out.m, [0, 0, top - .2], w + .07, d + .07, .1, 0, p, true); box(out.m, [0, 0, top], w + .05, d + .05, .07, 0, { mat: 'concrete', tint: '#77736c' }, true) } return out }

function house({ fine }: Context): Part {
  const out = new Part(), m = out.m, C = Z.cornice, great = greatWindow(fine), blind = blindArch(fine), small = smallWindow(fine), panel = sunk(2.9, 1.03, .08, true, fine), end = framed(fine), slot = sunk(.42, 4.8, .06, false, fine), under = sunk(1.23, 3.54, .06, false, fine)
  const arch = (u: number, part: Part, a = ARCH.a): Opening => ({ u, v: 0, part, ring: cut(arched(-.4, 14, a)) }), field = (u: number, v: number, part: Part, w: number, h: number): Opening => ({ u, v, part, ring: cut(rect(w, h)) })

  // ---- the front to the car park
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -18.61 : 2.8, x1 = s < 0 ? -2.8 : 18.61, mine = (list: number[]) => list.filter(x => x * s > 0)
    const f = wall(out, [x0, 0], [x1, 0], -.5, C + .2, BRICK, [...mine(GLAZED).map(x => arch(x - x0, great)), ...mine(BLIND).map(x => arch(x - x0, blind)), ...mine([-15.95, -8.39, 8.39, 15.95]).map(x => field(x - x0, 4.42, panel, 2.9, 1.03))], fine), F = front(); if (!fine) continue
    // raised frame of brick round every axis, stone blocks under the piers, a second bow over every other arch
    for (const [a, b] of [[17.7, 18.61], [13.95, 14.2], [10.14, 10.45], [6.33, 6.64]]) F.block(m, Math.min(s * a, s * b), .38, Math.max(s * a, s * b), 5.57, 0, .03, BRICK)
    F.block(m, x0, 5.55, x1, C, 0, .03, UPRIGHT); for (const [a, b] of [[17.42, 18.61], [13.67, 14.48], [9.86, 10.73], [6.05, 6.92], [2.8, 3.11]]) F.block(m, Math.min(s * a, s * b), -.4, Math.max(s * a, s * b), .4, -.05, .035, STONE)
    for (const x of mine([-12.2, -4.58, 4.58, 12.2])) mould(m, F, x)
    F.block(m, s * 6.48 - .22, 1.48, s * 6.48 + .22, 1.78, 0, .05, { mat: 'plain', tint: '#dedcd6' }) // name plates of the offices, left blank
    tube(m, s < 0 ? [[-3.02, -.42, 6.1], [-3.02, -.36, 5.8], [-2.96, -.13, 5.45], [-2.95, -.12, .12]] : [[3.3, -.42, 6.1], [3.28, -.4, 5.85], [3, -.2, 5.5], [2.95, -.12, 5.3], [2.95, -.12, .12]], .055, 8, ZINC)
  }
  // ---- the way in: a bay that stands forward, a stone field and a pediment
  const P = wall(out, [-2.82, -.07], [2.82, -.07], -.5, C + .2, BRICK, [arch(2.82, portal(fine), 1.5)], fine), G = new Face(P.at(2.82, 0), P.n, P.t)
  for (const s of [-1, 1]) { G.block(m, s < 0 ? -2.82 : 1.82, -.4, s < 0 ? -1.82 : 2.82, 5.6, -.1, .05, BRICK); G.block(m, s < 0 ? -2.84 : 1.5, -.4, s < 0 ? -1.5 : 2.84, .4, -.05, .07, STONE) } G.block(m, -2.82, 5.55, 2.82, C, -.1, .05, UPRIGHT)
  // over the door lie two carved figures of 1953 with a tablet; their field is kept, the figures are left out
  G.block(m, -1.35, 4.3, 1.35, 4.5, 0, .16, STONE); G.block(m, -1.5, 4.5, 1.5, 4.57, 0, .3, STONE); G.block(m, -1.55, 4.57, 1.55, 4.66, 0, .36, STONE); G.block(m, -1.35, 4.66, 1.35, C, 0, .05, STONE); G.block(m, -1.38, 5.5, 1.38, 5.62, 0, .12, STONE); G.block(m, -.46, 5.34, .46, C, 0, .16, STONE)
  if (fine) { for (const s of [-1, 1]) G.block(m, s * 1.2 - .13, 4.66, s * 1.2 + .13, 5.5, 0, .1, STONE); G.block(m, -.5, 4.66, .5, 4.98, 0, .2, STONE) }
  pediment(m, G, fine)

  // ---- the south end with its own door
  const S = wall(out, [-18.61, 9.23], [-18.61, 0], -.5, C + .2, BRICK, [{ u: 4.62, v: 0, part: southDoor(fine), ring: cut([[-.82, -.4], [.82, -.4], ...bow(.82, .52, 3.48, 10)]) }, ...[2.37, 6.86].flatMap(u => [field(u, 4.18, end, .85, 1.08), field(u, .43, under, 1.23, 3.4)]), field(.86, .43, slot, .42, 4.8), field(8.38, .43, slot, .42, 4.8)], fine)
  // ---- the north end and the back: no photo found, kept quiet and like the rest of the house
  const N = wall(out, [18.61, 0], [18.53, 10.14], -.5, C + .2, BRICK, [...[2.6, 7.4].flatMap(u => [field(u, 4.18, end, .85, 1.08), field(u, .43, under, 1.23, 3.4)]), field(.86, .43, slot, .42, 4.8), field(9.28, .43, slot, .42, 4.8)], fine)
  const axes = [...GLAZED, ...BLIND, 0], W = wall(out, [18.53, 10.14], [-18.61, 9.23], -.5, C + .2, BRICK, axes.map(x => field(18.53 - x, 1.2, small, 1.42, 1.62)), fine)
  if (fine) {
    for (const [f, L] of [[S, 9.23], [N, 10.14], [W, 37.15]] as const) f.block(m, 0, -.4, L, .43, 0, .03, PLINTH); for (const x of [-17.9, -14.07, -10.29, -6.48, -2.4, 2.4, 6.48, 10.29, 14.07, 17.9]) W.block(m, 18.53 - x - .16, .43, 18.53 - x + .16, 5.57, 0, .03, BRICK); W.block(m, 0, 5.57, 37.15, C, 0, .03, UPRIGHT)
    for (const [f, u] of [[S, 8.92], [W, .35], [W, 36.8]] as const) { const q = (v: number, d: number) => f.at(u, v, d); tube(m, [q(6.1, .42), q(5.85, .36), q(5.5, .1), q(.12, .09)], .05, 7, ZINC) }
  }
  roof(out, fine); prism(out.hit, PLAN, -.5, 8.4); prism(out.hit, [[-19.4, 3.2], [-18.6, 3.2], [-18.6, 6], [-19.4, 6]], -.5, .3); return out
}
/** The second, flatter bow of upright bricks above an arch. */
function mould(m: Mesh, f: Face, x: number) { const n = 10, P = (i: number, k: number) => { const t = -1 + (2 * i) / n; return f.at(x + 1.52 * t, 3.98 + .46 * (1 - t * t) + k * .16, .06) }; m.paint(UPRIGHT); m.sheet(2, n + 1, (k, i) => ({ p: P(i, k), n: f.n, u: k * .15, v: i * .31 })); for (let i = 0; i < n; i++) for (const k of [0, 1]) { const q = [P(i, k), P(i + 1, k), add(P(i + 1, k), f.n, -.06), add(P(i, k), f.n, -.06)]; m.face(k ? q : q.reverse()) } }
/** Gable over the way in: stone mouldings round a brick field, zinc on top that runs back into the roof. */
function pediment(m: Mesh, f: Face, fine: boolean) {
  const base = 6.06, k = .49, cosT = 1 / Math.hypot(1, k), top = 7.07, prof: V2[] = fine ? [[0, 0], [.06, .01], [.06, .13], [.14, .17], [.16, .28], [.3, .34], [.32, .44], [.36, .46], [.36, .5]] : [[0, 0], [.34, .3], [.36, .5]]
  const x = (above: number) => (top - base + above / cosT) / k, peak = (above: number) => top + above / cosT
  f.panel(m, -2.82, Z.cornice, 2.82, base, .02, BRICK); m.face([f.at(-x(0), base, .02), f.at(x(0), base, .02), f.at(0, top, .02)], BRICK)
  m.paint(STONE); for (let i = 0; i + 1 < prof.length; i++) { const [[d0, a0], [d1, a1]] = [prof[i], prof[i + 1]]; m.face([f.at(-x(a0), base, d0), f.at(0, peak(a0), d0), f.at(0, peak(a1), d1), f.at(-x(a1), base, d1)]); m.face([f.at(0, peak(a0), d0), f.at(x(a0), base, d0), f.at(x(a1), base, d1), f.at(0, peak(a1), d1)]) }
  sweep(m, [[-2.82, .1], [-2.82, -.12], [2.82, -.12], [2.82, .1]], CORNICE(fine), 0, STONE); m.face([f.at(-3.2, base + .02, .36), f.at(3.2, base + .02, .36), f.at(3.2, base + .02, 0), f.at(-3.2, base + .02, 0)], ZINC)
  const n = fine ? 5 : 2, X = x(.52), Y = peak(.52), at = (s: number, i: number, back: boolean): V3 => { const t = i / n, z = base + (Y - base) * t; return [s * X * (1 - t), back ? -inset(Math.max(Z.eaves, z)) + .12 : -.5, z] }
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const q = [at(s, i, false), at(s, i + 1, false), at(s, i + 1, true), at(s, i, true)]; m.face(s < 0 ? q : q.reverse(), ZINC); const e = [at(s, i, false), at(s, i + 1, false)].map(v => add(v, [0, 0, -.07])); const w = [at(s, i + 1, false), at(s, i, false), e[0], e[1]]; m.face(s < 0 ? w : w.reverse(), ZINC) }
}
/** Stone cornice under the gutter: [out of the wall, height]. */
const CORNICE = (fine: boolean): V2[] => fine ? [[0, 5.8], [.05, 5.81], [.05, 5.88], [.11, 5.9], [.15, 5.96], [.27, 6], [.29, 6.07], [.33, 6.09], [.33, 6.11], [0, 6.13]] : [[0, 5.8], [.3, 6], [.33, 6.11]]

function roof(out: Part, fine: boolean) {
  const m = out.m, around: V2[] = [[2.82, 0], [18.61, 0], [18.53, 10.14], [-18.61, 9.23], [-18.61, 0], [-2.82, 0]], off = mitres(PLAN, true), ringAt = (d: number, z: number): V3[] => PLAN.map((q, i) => [q[0] + off[i][0] * d, q[1] + off[i][1] * d, z])
  sweep(m, around, CORNICE(fine), 0, STONE); sweep(m, [[3.2, 0], ...around.slice(1, 5), [-3.2, 0]], fine ? [[.33, 6.1], [.46, 6.09], [.51, 6.13], [.51, 6.21], [.47, 6.21], [.46, 6.15], [.36, 6.14]] : [[.33, 6.1], [.5, 6.12], [.5, 6.21]], 0, ZINC)
  sweep(m, PLAN, SLOPE, 0, SLATE, true); sweep(m, PLAN, fine ? [[-.97, 8.14], [-.89, 8.18], [-.87, 8.27], [-.8, 8.31], [-.8, 8.42]] : [[-.95, 8.16], [-.8, 8.42]], 0, CREAM, true); sweep(m, PLAN, [[-.8, 8.42], [-.75, 8.43], [-.75, 8.49]], 0, SLATE, true)
  const e = ringAt(-.75, 8.49), [a, b] = RIDGE; m.face([e[0], e[1], b, a], SLATE); m.face([e[1], e[2], b], SLATE); m.face([e[2], e[3], a, b], SLATE); m.face([e[3], e[0], a], SLATE)
  // dormers on the axes of the front, one more in the middle of the back, one at each narrow end
  const d = dormer(7.05, .42, fine), F = front(), W = new Face([18.53, 10.14, 0], unit([-.0245, 1, 0])), S = new Face([-18.61, 9.23, 0], [-1, 0, 0]), N = new Face([18.61, 0, 0], unit([1, .008, 0]))
  for (const x of [...GLAZED, ...BLIND]) { out.on(F, d, x, 7.05, -.42); out.on(W, d, 18.53 - x, 7.05, -.42) } out.on(W, d, 18.53, 7.05, -.42); out.on(S, d, 4.62, 7.05, -.42); out.on(N, d, 5.05, 7.05, -.42)
  // chimneys and rooflights as they lie in the aerial picture, given in metres of the block
  const loc = (x: number, y: number): V2 => { const dx = x - AT[0], dy = y - AT[1], t = (TURN * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t); return [-dx * c + dy * s, -dx * s - dy * c] }
  for (const [x, y, w, l, top, red] of [[49.37, 5.8, .55, 1.2, 12.1, 0], [51.2, 16.87, .55, 1.8, 12.25, 0], [51.67, 21.77, .6, 1.8, 12.25, 0], [50.7, 33, .55, 1, 12.1, 0], [54, 32.8, .55, 1, 12.5, 1]]) { const q = loc(x, y); out.put(chimney(w, l, top, red ? { mat: 'brick', tint: '#a5533b' } : BRICK, fine), [q[0], q[1], 0]); if (fine) tube(m, [[q[0], q[1], top], [q[0], q[1], top + 1.3]], .012, 4, ZINC) }
  if (!fine) return
  for (const [x, y, w, h] of [[53.1, 18.4, 1.1, .9], [52.6, 19.6, .55, .7], [50.15, 11.9, .5, .6], [50.95, 26.9, .5, .6], [50.7, 21, .5, .6], [49.7, 30.7, .5, .6], [49.8, 34.4, .5, .6]]) {
    const q = loc(x, y), back = q[1] > 4.85 + q[0] * .012, [p0, p1, p2] = back ? [e[2], e[3], a] : [e[0], e[1], b], n = unit(cross(sub(p1, p0), sub(p2, p0))), z = p0[2] - (n[0] * (q[0] - p0[0]) + n[1] * (q[1] - p0[1])) / n[2], f = new Face([q[0], q[1], z], n)
    f.block(m, -w / 2, -h / 2, w / 2, h / 2, 0, .09, { mat: 'paint', tint: '#4c4f50' }); out.panes.add(f, -w / 2 + .05, -h / 2 + .05, w / 2 - .05, h / 2 - .05, .095, { ...PANE, room: 'dark', frame: '#4c4f50', fw: .03 }, .5)
  }
  // grating that keeps the snow on the upper roof
  const g = ringAt(-1.02, 8.72), grey: Paint = { mat: 'paint', tint: '#9aa0a1' }; for (let i = 0; i < 4; i++) {
    const p = g[i], q = g[(i + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.atan2(q[1] - p[1], q[0] - p[0]), n = Math.round(L / .16), P = (k: number): V3 => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n, p[2]]
    for (const z of [0, .2]) box(m, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2] + z], L, .025, .025, t, grey, true); for (let k = 0; k <= n; k++) box(m, k % 8 ? P(k) : add(P(k), [0, 0, -.14]), .022, .012, k % 8 ? .21 : .4, t, grey)
  }
}
const AT: V2 = [56.605, 19.055], TURN = 93.53
export default landmark({
  title: 'Riding stable of 1774, later coach house (Schlossplatz 3)', at: [56.605, 19.055], bearing: TURN, build: house,
  sources: [
    'Geobasis NRW: outline, eaves and ridge (LoD2 survey), dormers, chimneys and rooflights (aerial picture)',
    'Wikimedia Commons, Dietmar Rabich, "Münster, Fürstbischöfliches Schloss, Marstall -- 2021 -- 2330", CC BY-SA 4.0: the front, measured',
    'Wikimedia Commons, RoxFuchs, "Schlossplatz 03 Unigebäude" A IMG 3044, B IMG 3045, C IMG 3046, D IMG 3041, CC BY-SA 4.0: whole front, details, south end',
  ],
})
