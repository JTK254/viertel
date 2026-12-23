// Parts for older, grander buildings: windows in stone surrounds, columns, balustrades, dormers, sculpture.
// Every part is modelled against the wall plane y = 0 with its front towards −y, centred on x = 0, unless it says otherwise.
import { opening } from './building.ts'
import { Part } from './landmark.ts'
import { add, cross, dot, Mesh, sub, unit, type Paint, type V2, type V3 } from './mesh.ts'
import { box, Face, lathe, random, sweep, tube, mitres } from './shapes.ts'
import type { WindowLook } from './types.ts'

export const STONE: Paint = { mat: 'stone', tint: '#c5b390' }, IRON: Paint = { mat: 'paint', tint: '#1d2022' }, GOLD: Paint = { mat: 'metal', tint: '#e0a92f' }
/** The wall plane y = 0 with its zero at x, z. */
export const front = (x = 0, z = 0) => new Face([x, 0, z], [0, -1, 0])
const WINDOW: WindowLook = { w: 1.3, h: 2.2, sill: 0, sashes: 2, transom: .68, bars: [2, 3], frame: '#f1efe8', fw: .055, deep: .24, arch: 0, room: 'office' }

/** Outlines for a hole in a wall: pass the rings to Mesh.face as holes. */
export const hole = (f: Face, u: number, v: number, w: number, h: number, arch = 0): V3[] => opening(u - w / 2, v, u + w / 2, v + h, arch).map(q => f.at(q[0], q[1]))

/** Raised band around an opening: `e` wide, `d` thick. Leaves the bottom open unless `under`. */
export function band(m: Mesh, f: Face, w: number, h: number, arch: number, e: number, d: number, p?: Paint, d0 = 0, inset = 0) {
  if (p) m.paint(p)
  const a = opening(-w / 2 - inset, 0, w / 2 + inset, h + inset, arch && arch * (w + 2 * inset) / w), W = w + 2 * (inset + e), b = opening(-W / 2, 0, W / 2, h + inset + e, arch && (arch * W) / w), n = a.length
  for (let i = 1; i < n; i++) { const [q, r, s, t] = [a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]]; m.face([f.at(q[0], q[1], d), f.at(t[0], t[1], d), f.at(s[0], s[1], d), f.at(r[0], r[1], d)]); m.face([f.at(t[0], t[1], d), f.at(t[0], t[1], d0), f.at(s[0], s[1], d0), f.at(s[0], s[1], d)]); m.face([f.at(q[0], q[1], d0), f.at(q[0], q[1], d), f.at(r[0], r[1], d), f.at(r[0], r[1], d0)]); if (i === n - 1) break }
}
export type StoneWindow = Partial<WindowLook> & { /** Width and thickness of the surround; 0 leaves it out. */ surround?: number; proud?: number; trim?: Paint; sill?: number; /** Height of the panel under the sill. */ apron?: number; key?: boolean; seed?: number }
/** A window with reveal, surround, sill and, if asked for, apron and keystone. Its origin is the middle of the opening's lower edge. */
export function stoneWindow(o: StoneWindow, fine: boolean): Part {
  const p = new Part(), m = p.m, look = { ...WINDOW, ...o } as WindowLook, { w, h, arch, deep } = look, f = front(), e = o.surround ?? .2, d = o.proud ?? .06, trim = o.trim ?? STONE, g = new Face([-w / 2, 0, 0], [0, -1, 0])
  if (!fine) { p.panes.add(g, 0, 0, w, h, .03, { ...look, fw: look.fw * 1.4 }, .5); return p }
  const ring = opening(-w / 2, 0, w / 2, h, arch); m.paint(trim); for (let i = 0; i < ring.length; i++) { const a = ring[i], c = ring[(i + 1) % ring.length]; m.face([f.at(a[0], a[1], 0), f.at(c[0], c[1], 0), f.at(c[0], c[1], -deep), f.at(a[0], a[1], -deep)]) }
  p.panes.add(g, 0, 0, w, h, -deep, look, random((o.seed ?? 1) + w * 7 + h)())
  if (e) { band(m, f, w, h, arch, e, d, trim); band(m, f, w, h, arch, .05, d + .035, trim, 0, e - .05) }
  if (o.sill !== 0) f.block(m, -w / 2 - e - .06, -.13, w / 2 + e + .06, 0, -deep, d + .07, trim)
  if (o.apron) f.block(m, -w / 2 - e, -o.apron, w / 2 + e, -.13, 0, d - .01, trim)
  if (o.key) { const y = h - .05, k = (z: number, W: number, D: number) => [f.at(-W, z, D), f.at(W, z, D), f.at(W, z, 0), f.at(-W, z, 0)] as V3[], [a, b] = [k(y, .1, .13), k(y + .48, .16, .2)]; m.paint(trim); m.face([a[0], a[1], b[1], b[0]]); m.face([a[1], a[2], b[2], b[1]]); m.face([a[3], a[0], b[0], b[3]]); m.face([b[0], b[1], b[2], b[3]]); m.face([a[3], a[2], a[1], a[0]]) }
  return p
}

/** Something set into a wall: `part` hangs at u, v; `ring` is the hole it needs. */
export type Opening = { u: number; v: number; part: Part; ring: (f: Face, u: number, v: number) => V3[] }
export const holeOf = (w: number, h: number, arch = 0) => (f: Face, u: number, v: number) => hole(f, u, v, w, h, arch)
/** Flat wall from a to b (outside on the right, so counter-clockwise round the house) with everything that is set into it. */
export function wall(out: Part, a: V2, b: V2, z0: number, z1: number, p: Paint, list: Opening[], fine: boolean): Face {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
  out.m.face([f.at(0, z0), f.at(L, z0), f.at(L, z1), f.at(0, z1)], p, fine ? list.map(h => h.ring(f, h.u, h.v)) : []); for (const h of list) out.on(f, h.part, h.u, h.v); return f
}
/** Moulding that follows a line drawn on a wall, for arched cornices and curved gables. The line runs to the right in u, v; the profile lists [out of the wall, above the line], from bottom to top. */
export function mould(m: Mesh, f: Face, line: readonly V2[], profile: readonly V2[], p?: Paint) {
  if (p) m.paint(p); const o = mitres(line, false), at = (i: number, k: number) => f.at(line[i][0] - o[i][0] * profile[k][1], line[i][1] - o[i][1] * profile[k][1], profile[k][0])
  for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k + 1 < profile.length; k++) m.face([at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)])
}

/** Horizontal courses with sunk joints, the usual ground floor of a palace. */
export function banded(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, step = .44, d = .05, p?: Paint) { if (p) m.paint(p); const n = Math.max(1, Math.round((v1 - v0) / step)), s = (v1 - v0) / n; for (let i = 0; i < n; i++) f.block(m, u0, v0 + i * s + .02, u1, v0 + (i + 1) * s - .02, 0, d) }

/** A leaf that curls over at the tip, for capitals. */
function acanthus(m: Mesh, at: V3, out: V3, w: number, h: number) {
  const side: V3 = unit(cross(out, [0, 0, 1])), P = (t: number, s: number): V3 => { const r = .05 * h + .42 * h * Math.max(0, t - .45) ** 1.6 * 1.9, z = h * (t < .82 ? t * 1.1 : .9 - (t - .82) * .9), ww = w * (1 - .75 * Math.max(0, t - .55) / .45) * (.8 + .2 * Math.sin(t * 9)); return add(add([at[0], at[1], at[2] + z], out, r - Math.abs(s) * .03), side, s * ww) }
  for (let i = 0; i < 4; i++) for (const s of [-1, 0]) { const a = i / 4, b = (i + 1) / 4, q = [P(a, s), P(b, s), P(b, s + 1), P(a, s + 1)], n = cross(sub(q[1], q[0]), sub(q[2], q[0])); m.face(dot(n, out) >= 0 || i === 3 ? q : [...q].reverse()) }
}
/** Curled band of a capital or bracket, seen from the side: `r` is its radius. */
export function volute(m: Mesh, at: V3, axis: V3, r: number, w: number) { const a = unit(axis), s = unit(cross(a, [0, 0, 1])), P = (t: number, k: number, d: number): V3 => add(add(add(at, s, Math.cos(t) * k), [0, 0, 1], Math.sin(t) * k), a, d); const n = 10; for (let i = 0; i < n; i++) { const t0 = (i / n) * 6.2832, t1 = ((i + 1) / n) * 6.2832; m.face([P(t0, r, w / 2), P(t0, r, -w / 2), P(t1, r, -w / 2), P(t1, r, w / 2)].reverse()); for (const d of [1, -1]) { const q = [P(t0, r, (d * w) / 2), P(t1, r, (d * w) / 2), P(t1, r * .55, (d * w) / 2 + d * r * .12), P(t0, r * .55, (d * w) / 2 + d * r * .12)]; m.face(d > 0 ? q : q.reverse()); const e = [P(t0, r * .55, (d * w) / 2 + d * r * .12), P(t1, r * .55, (d * w) / 2 + d * r * .12), add(at, a, d * (w / 2 + r * .25))]; m.face(d > 0 ? e : e.reverse()) } } }

/** Full column on its own centre: base, swelling shaft, composite capital, square slab. `h` includes base and capital. */
export function column(o: { r: number; h: number; p?: Paint; cap?: number }, fine: boolean): Part {
  const part = new Part(), m = part.m, { r, h } = o, p = o.p ?? STONE, c = o.cap ?? r * 2.2, top = h - c, R = r * .86; m.paint(p)
  if (!fine) { lathe(m, [0, 0, 0], [[r, 0], [R, top], [r * 1.25, h]], 7, p); return part }
  box(m, [0, 0, 0], r * 2.7, r * 2.7, r * .32); lathe(m, [0, 0, r * .32], [[r * 1.32, 0], [r * 1.36, r * .12], [r * 1.3, r * .24], [r * 1.12, r * .3], [r * 1.1, r * .4], [r * 1.18, r * .48], [r * 1.14, r * .58], [r, r * .64]], 18)
  lathe(m, [0, 0, 0], [[r, r * .96], [r, h * .3], [r * .97, h * .5], [r * .92, h * .7], [R, top - r * .16], [R * 1.1, top - r * .1], [R * 1.1, top]], 18)
  lathe(m, [0, 0, top], [[R * .98, 0], [R, c * .5], [R * 1.16, c * .84]], 14); for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.2832, d: V3 = [Math.cos(a), Math.sin(a), 0]; acanthus(m, add([0, 0, top], d, R * .96), d, R * .34, c * .5); const b = a + .3927, e: V3 = [Math.cos(b), Math.sin(b), 0]; acanthus(m, add([0, 0, top + c * .14], e, R * .96), e, R * .32, c * .62) }
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2; volute(m, [Math.cos(a) * R * 1.42, Math.sin(a) * R * 1.42, h - c * .24], [-Math.sin(a), Math.cos(a), 0], c * .17, R * .3) } box(m, [0, 0, h - c * .11], R * 2.5, R * 2.5, c * .11, 0, undefined, true); return part
}
/** Flat pilaster standing `d` out of the wall, base and leafy capital included; `plain` swaps the capital for a moulding. */
export function pilaster(o: { w: number; h: number; d?: number; p?: Paint; plain?: boolean }, fine: boolean): Part {
  const part = new Part(), m = part.m, f = front(), { w, h } = o, d = o.d ?? .14, p = o.p ?? STONE, c = o.plain ? .3 : w * .95; m.paint(p)
  if (!fine) { f.block(m, -w / 2, 0, w / 2, h, 0, d, p); return part }
  f.block(m, -w * .6, 0, w * .6, w * .2, 0, d + .1); f.block(m, -w * .56, w * .2, w * .56, w * .34, 0, d + .06); f.block(m, -w / 2, w * .34, w / 2, h - c, 0, d); f.block(m, -w * .54, h - c - .07, w * .54, h - c, 0, d + .04)
  if (o.plain) { f.block(m, -w * .53, h - .22, w * .53, h - .1, 0, d + .05); f.block(m, -w * .57, h - .1, w * .57, h, 0, d + .1); return part }
  f.block(m, -w * .46, h - c, w * .46, h - c * .12, 0, d - .02); f.block(m, -w * .62, h - c * .12, w * .62, h, 0, d + .14)
  for (const [n, z, s] of [[3, 0, .5], [4, .14, .62]]) for (let k = 0; k < n; k++) acanthus(m, [(-(n - 1) / 2 + k) * (w * .92) / n, -d + .03, h - c + c * z], [0, -1, 0], (w * .42) / n, c * s)
  for (const s of [-1, 1]) volute(m, [s * w * .5, -d - .03, h - c * .27], [0, 1, 0], c * .17, .14); return part
}

/** One turned post, about 0.7 m tall for a height of 1. */
export function baluster(h = .72, p: Paint = STONE): Part { const part = new Part(); lathe(part.m, [0, 0, 0], [[.09, 0], [.09, .06], [.05, .1], [.095, h * .32], [.055, h * .66], [.05, h * .74], [.085, h * .8], [.085, h]].map(q => [q[0], q[1]] as V2), 8, p); return part }
/** Stone balustrade along a path at height z; the path runs with the outside on its right. */
export function balustrade(out: Part, path: V2[], z: number, o: { h?: number; p?: Paint; post?: Part; solid?: boolean } = {}, fine = true) {
  const h = o.h ?? 1, p = o.p ?? STONE; sweep(out.m, path, [[.14, 0], [.14, .16], [-.14, .16], [-.14, 0]], z, p); sweep(out.m, path, [[.12, h - .14], [.17, h - .08], [.17, h], [-.17, h], [-.17, h - .08], [-.12, h - .14]], z, p); if (!fine) return
  const post = o.post ?? baluster(h - .3, p); for (let i = 0; i + 1 < path.length; i++) { const a = path[i], b = path[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / .3), t = Math.atan2(b[1] - a[1], b[0] - a[0]); box(out.m, [a[0], a[1], z + .1], .3, .3, h - .2, t, p); if (i + 2 === path.length) box(out.m, [b[0], b[1], z + .1], .3, .3, h - .2, t, p); for (let k = 1; k < n; k++) out.put(post, [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, z + .16]) }
}

/** Wrought-iron balcony front, `w` wide and `d` deep, with scrolls. Origin: middle of its floor line on the wall. */
export function ironBalcony(w: number, d = .42, h = .95, fine = true, slab: Paint = STONE): Part {
  const part = new Part(), m = part.m, f = front(), x = w / 2, bar = (a: V3, b: V3, r = .012) => tube(m, [a, b], r, 4, IRON)
  f.block(m, -x - .06, -.16, x + .06, 0, 0, d + .06, slab); if (!fine) { f.block(m, -x, 0, x, h, d - .02, d, { mat: 'paint', tint: '#5b5a56' }); return part }
  for (const z of [.05, .16, h - .1, h]) { const r = z === h ? .02 : .011; tube(m, [[-x, 0, z], [-x, -d, z], [x, -d, z], [x, 0, z]], r, z === h ? 6 : 4, IRON) } for (const s of [-1, 1]) { bar([s * x, -d, 0], [s * x, -d, h], .016); bar([s * x, -.03, 0], [s * x, -.03, h], .012); bar([s * x, -d / 2, 0], [s * x, -d / 2, h - .1]) }
  const curl = (cx: number, cz: number, r: number, from: number, dir: number, turns = 1.35) => { const n = 11; tube(m, Array.from({ length: n }, (_, i): V3 => { const t = i / (n - 1), a = from + dir * t * turns * 6.2832, k = r * (1 - .78 * t); return [cx + Math.cos(a) * k, -d, cz + Math.sin(a) * k] }), .0095, 4, IRON) }
  const n = Math.max(2, Math.round(w / .5)), s = w / n; for (let i = 0; i < n; i++) { const c = -x + s * (i + .5), k = i % 2 ? 1 : -1, mid = (h + .06) / 2; if (i) bar([-x + s * i, -d, .05], [-x + s * i, -d, h - .1], .011); curl(c, mid + .17, s * .36, k > 0 ? -2.2 : -.95, k); curl(c, mid - .17, s * .36, k > 0 ? .95 : 2.2, k); curl(c + k * s * .1, mid, s * .16, 0, -k, 1) } return part
}

/** Carved relief: a lively surface between the outline `mask` (1 inside, falling to 0 at the edge) and the wall. x and y run −1…1. */
export function relief(m: Mesh, f: Face, u: number, v: number, w: number, h: number, o: { depth?: number; seed?: number; lumps?: number; cols?: number; rows?: number; mask?: (x: number, y: number) => number; /** Distance the wall behind bends away at u. */ bend?: (u: number) => number; p?: Paint } = {}) {
  const r = random(o.seed ?? 5), D = o.depth ?? .2, C = o.cols ?? 18, R = o.rows ?? 14, mask = o.mask ?? ((x, y) => Math.max(0, 1 - (x * x + y * y) ** 2)), lumps = Array.from({ length: o.lumps ?? 26 }, () => { const x = r() * 2 - 1, y = r() * 2 - 1; return { x, y, a: r() * 3.14, l: .1 + r() * .22, t: .045 + r() * .07, k: .45 + r() * .75 } })
  const height = (x: number, y: number) => { let q = .12; for (const b of lumps) { const dx = x - b.x, dy = y - b.y, c = Math.cos(b.a), s = Math.sin(b.a), p = (dx * c + dy * s) / b.l, t = (dy * c - dx * s) / b.t; q = Math.max(q, b.k * Math.exp(-(p * p + t * t) * .8)) } return D * q * Math.min(1, mask(x, y) * 1.6) }
  if (o.p) m.paint(o.p); const at = (i: number, j: number) => [-1 + (2 * i) / C, -1 + (2 * j) / R] as const, first = m.verts, e = .03
  for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) { const [x, y] = at(i, j), z = height(x, y), nx = (height(x - e, y) - height(x + e, y)) / (e * w), ny = (height(x, y - e) - height(x, y + e)) / (e * h), n = unit(add(add(f.n, f.t, nx), f.b, ny)), q = f.at(u + (x * w) / 2, v + (y * h) / 2, z + .004 - (o.bend?.(u + (x * w) / 2) ?? 0)); m.vert(q[0], q[1], q[2], n[0], n[1], n[2], (x * w) / 2, (y * h) / 2, .62 + .42 * Math.min(1, z / (D * .7))) }
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const [x, y] = at(i + .5, j + .5); if (mask(x, y) <= 0) continue; const a = first + j * (C + 1) + i, b = a + C + 1; m.tri(a, a + 1, b + 1); m.tri(a, b + 1, b) }
}
/** Small round-ish lump, for fruit, flowers, rocks, hair. */
export function lump(m: Mesh, at: V3, r: number, p?: Paint, flat = 1, seed = 1, sides = 7) { if (p) m.paint(p); const q = random(seed), k = Array.from({ length: 24 }, () => .82 + q() * .32), rows = 5; m.sheet(rows, sides + 1, (i, j) => { const t = -Math.PI / 2 + (Math.PI * i) / (rows - 1), a = ((j % sides) / sides) * 6.2832, s = i === 0 || i === rows - 1 ? .95 : k[(i * 5 + (j % sides)) % 24], n: V3 = [Math.cos(t) * Math.cos(a), Math.cos(t) * Math.sin(a), Math.sin(t)]; return { p: [at[0] + n[0] * r * s, at[1] + n[1] * r * s, at[2] + n[2] * r * s * flat], n, u: a * r, v: t * r } }) }

/** Draped standing figure on its own centre, facing −y. */
export function figure(o: { h: number; p?: Paint; seed?: number; arms?: 'down' | 'up' | 'wide'; wings?: boolean; plinth?: number }, fine: boolean): Part {
  const part = new Part(), m = part.m, H = o.h, p = o.p ?? STONE, r = random(o.seed ?? 3), base = o.plinth ?? 0, ph = r() * 6, sway = (r() < .5 ? -1 : 1) * (.02 + r() * .035) * H, sides = fine ? 16 : 6, rows = fine ? 13 : 4; m.paint(p); if (base) box(m, [0, 0, 0], H * .3, H * .28, base)
  const R = (t: number) => t < .05 ? .19 : t < .42 ? .185 - .045 * (t / .42) : t < .58 ? .14 - .025 * ((t - .42) / .16) : t < .77 ? .115 + .035 * ((t - .58) / .19) : .15 * Math.max(.3, 1 - ((t - .77) / .09) ** 2 * .72)
  const body = (t: number, a: number): V3 => { const w = 1 - Math.min(1, t / .62), knee = .16 * Math.exp(-(((t - .3) / .13) ** 2)) * Math.max(0, Math.cos(a + 1.1 + (sway > 0 ? .9 : 0))), k = H * R(t) * (1 + .17 * w * Math.sin(5 * a + ph + t * 5) + .07 * Math.sin(9 * a - t * 8) + knee), lean = sway * Math.sin(t * 3.1); return [Math.cos(a) * k * 1.14 + lean, Math.sin(a) * k * .82, base + t * H] }
  m.sheet(rows, sides + 1, (i, j) => { const t = (.86 * i) / (rows - 1), a = ((j % sides) / sides) * 6.2832, e = .02, q = body(t, a), n = unit(cross(sub(body(t, a + e), body(t, a - e)), sub(body(Math.min(.86, t + e), a), body(Math.max(0, t - e), a)))); return { p: q, n, u: a * H * .12, v: t * H } })
  const head: V3 = [sway * .5, -H * .012, base + H * .925]; lathe(m, [head[0], head[1], base + H * .83], [[H * .04, 0], [H * .034, H * .06]], fine ? 8 : 5); lump(m, head, H * .076, undefined, 1.16, 9, fine ? 9 : 5); if (!fine) return part
  lump(m, [head[0], head[1] + H * .018, head[2] + H * .022], H * .083, undefined, .95, 4)
  const arm = (s: number, pose: string) => { const a: V3 = [s * H * .145 + sway * .4, 0, base + H * .775], q: V3[] = pose === 'up' ? [a, [s * H * .2, -H * .06, base + H * .9], [s * H * .19, -H * .09, base + H * 1.09]] : pose === 'wide' ? [a, [s * H * .23, -H * .05, base + H * .74], [s * H * .33, -H * .1, base + H * .86]] : [a, [s * H * .19, -H * .03, base + H * .62], [s * H * .1, -H * .14, base + H * .57]]; tube(m, q, i => H * [.056, .046, .034][i], 7, p, true); lump(m, q[2], H * .04) }
  const pose = o.arms ?? 'down'; arm(1, pose === 'down' ? 'down' : pose); arm(-1, pose === 'wide' ? 'wide' : 'down')
  tube(m, Array.from({ length: 7 }, (_, i): V3 => { const t = i / 6, a = -2.6 + t * 3.6; return [Math.cos(a) * H * .15, Math.sin(a) * H * .125, base + H * (.8 - t * .4)] }), i => H * (.04 + .018 * Math.sin(i)), 6, p) // cloak
  if (o.wings) for (const s of [-1, 1]) for (const back of [0, 1]) { m.paint(p); m.sheet(6, 5, (i, j) => { const t = i / 5, k = j / 4, x = s * H * (.05 + .34 * t ** .8), z = base + H * (.74 + .42 * t ** .7 - k * (.42 - .16 * t) - .016 * Math.sin(j * 2.4)), y = H * (.09 + .13 * Math.sin(t * 2.2)) + (back ? H * .02 : 0); return { p: [x, y, z], n: [0, back ? 1 : -1, 0], u: t, v: k } }, s > 0 === !!back) } return part
}
/** Stone vase with fruit or a flame on top, on its own centre. */
export function vase(h: number, p: Paint = STONE, fine = true, seed = 2): Part {
  const part = new Part(), m = part.m, n = fine ? 12 : 6; lathe(m, [0, 0, 0], ([[.19, 0], [.19, .06], [.12, .09], [.07, .13], [.06, .2], [.09, .24], [.16, .29], [.215, .37], [.235, .46], [.22, .54], [.17, .6], [.13, .635], [.14, .67], [.22, .71], [.235, .74], [.2, .755], [0, .76]] as V2[]).map(q => [q[0] * h, q[1] * h] as V2), n, p); if (!fine) return part
  for (const s of [-1, 1]) tube(m, ([[.2, .4], [.3, .5], [.31, .62], [.24, .69], [.17, .66]] as V2[]).map(q => [s * q[0] * h, 0, q[1] * h] as V3), h * .022, 6, p); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832; lump(m, [Math.cos(a) * h * .225, Math.sin(a) * h * .225, h * (.5 - .035 * Math.abs(Math.sin(a * 2)))], h * .035, p, 1, i + 3, 5) }
  const r = random(seed); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = i < 6 ? .13 : .05; lump(m, [Math.cos(a) * k * h, Math.sin(a) * k * h, h * (.78 + (i < 6 ? 0 : .1) + r() * .04)], h * (.075 + r() * .03), p, 1, i + seed, 6) } return part
}
/** Clock dial, centred, facing −y. */
export function clock(r: number, fine = true): Part {
  const part = new Part(), m = part.m, f = front(), n = fine ? 28 : 10, disc = (R: number, d: number, p: Paint) => m.face(Array.from({ length: n }, (_, k): V3 => f.at(Math.cos((k / n) * 6.2832) * R, Math.sin((k / n) * 6.2832) * R, d)), p); disc(r, .02, GOLD); disc(r * .93, .03, { mat: 'plain', tint: '#efece2' }); disc(r * .52, .034, { mat: 'paint', tint: '#23282a' }); if (!fine) return part
  const hand = (a: number, l: number, w: number) => { const c = Math.cos(a), s = Math.sin(a); m.face(([[-w, -l * .18], [w, -l * .18], [w * .5, l], [-w * .5, l]] as V2[]).map(([x, y]) => f.at(x * c + y * s, y * c - x * s, .05)), GOLD) }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832, c = Math.cos(a), s = Math.sin(a), w = r * (k % 3 ? .025 : .045); m.face(([[-w, r * .62], [w, r * .62], [w, r * .86], [-w, r * .86]] as V2[]).map(([x, y]) => f.at(x * c + y * s, y * c - x * s, .036)), { mat: 'paint', tint: '#1b1d1e' }) } hand(5.3, r * .56, r * .05); hand(1.2, r * .82, r * .035); return part
}
/** Stone-framed dormer for a mansard roof. Origin: middle of the sill line on the plane of its front; the roof lies `back(z)` metres behind it at height z. */
export function dormer(o: { w: number; h: number; e?: number; back: (z: number) => number; trim?: Paint; slate: Paint; bars?: [number, number] }, fine: boolean): Part {
  const part = new Part(), m = part.m, f = front(), { w, h } = o, e = o.e ?? .2, trim = o.trim ?? STONE, W = w / 2 + e, z0 = -.22, z1 = h + e; m.paint(trim)
  const win = stoneWindow({ w, h, surround: 0, sill: 0, deep: .16, bars: o.bars ?? [2, 3], transom: 0, trim }, fine); part.put(win, [0, 0, 0]); m.face([f.at(-W, z0), f.at(W, z0), f.at(W, z1), f.at(-W, z1)], trim, fine ? [hole(f, 0, 0, w, h)] : [])
  if (fine) { f.block(m, -W - .05, z0 - .02, W + .05, z0 + .12, 0, .09); f.block(m, -W - .03, z1 - .06, W + .03, z1 + .02, 0, .05); f.block(m, -W - .09, z1 + .02, W + .09, z1 + .13, -.05, .13) }
  const b0 = o.back(z0), b1 = o.back(z1 + .13); for (const s of [-1, 1]) { const q = [f.at(s * W, z0, 0), f.at(s * W, z0, -b0), f.at(s * W, z1, -b1), f.at(s * W, z1, 0)]; m.face(s > 0 ? q : q.reverse(), o.slate) } const zt = z1 + .13, up = .42, bt = o.back(zt + up) + .05; m.face([f.at(-W - .09, zt, .13), f.at(W + .09, zt, .13), f.at(W + .02, zt + up, -bt), f.at(-W - .02, zt + up, -bt)], o.slate)
  if (fine) for (const s of [-1, 1]) { const q = [f.at(s * (W + .09), zt, .13), f.at(s * (W + .09), zt - .02, -b1 - .1), f.at(s * (W + .02), zt + up, -bt)]; m.face(s > 0 ? q : q.reverse(), o.slate) } return part
}
