// Planted beds: perennials in flower, grasses, big leaves, ground cover, shrubs. One sort stands together in drifts, the way gardeners plant.
import { lump } from './classical.ts'
import type { Mesh, V3 } from './mesh.ts'
import type { Random } from './shapes.ts'
import { blade } from './shore.ts'

export const BEDS = ['flowers', 'grasses', 'leaves', 'cover', 'heather', 'shrubs', 'mixed'] as const
export type Bed = { of: (typeof BEDS)[number]; /** Outline, or `at`: middle and radius. */ p?: [number, number][]; at?: [number, number, number]; /** Height of the plants in metres. */ h?: number; /** One colour for all blossoms. */ tint?: string; /** Little white name plates along the edge, as in a botanical garden. */ labels?: boolean }
/** How one sort grows, for plants one metre high: leaves, then what stands above them. */
type Sort = { n: number; reach: [number, number]; lean: [number, number]; w: [number, number]; foot: number; green: string[]; head?: 'star' | 'spike' | 'ball' | 'plume'; heads?: number; size?: number; colours?: string[] }

const SORTS: Record<'flowers' | 'grasses' | 'leaves' | 'cover', { h: number; d: number; list: Sort[] }> = {
  flowers: { h: .75, d: .43, list: [
    { n: 9, reach: [.4, .66], lean: [.1, .34], w: [.03, .05], foot: 1, green: ['#5f7a42', '#6d8450', '#4f6d3a'], head: 'spike', heads: 7, size: .034, colours: ['#6a55a6', '#8b70c4', '#4b5ea6', '#a9559a'] },
    { n: 11, reach: [.3, .62], lean: [.12, .4], w: [.06, .1], foot: .25, green: ['#4f7136', '#5c7d3c', '#6a8a46'], head: 'star', heads: 8, size: .07, colours: ['#e2b42c', '#e4dfd0', '#c95f98', '#cf6b2c', '#b23a3a'] },
    { n: 11, reach: [.35, .7], lean: [.08, .3], w: [.05, .09], foot: .3, green: ['#557339', '#647f45'], head: 'ball', heads: 6, size: .085, colours: ['#c76a88', '#a5476b', '#e5ddcf', '#8d6db4'] },
  ] },
  grasses: { h: 1.1, d: .62, list: [
    { n: 24, reach: [.55, .95], lean: [.16, .62], w: [.016, .03], foot: 1, green: ['#7f8f4c', '#8f9a58', '#6f8443', '#a39f63'], head: 'plume', heads: 7, size: .035, colours: ['#c9b78a', '#b8a377', '#a98f7a'] },
    { n: 26, reach: [.4, .8], lean: [.25, .7], w: [.014, .024], foot: 1, green: ['#5f7d3d', '#6e8a48', '#7b9450'] },
  ] },
  leaves: { h: .8, d: .64, list: [
    { n: 10, reach: [.45, 1], lean: [.2, .62], w: [.16, .28], foot: .16, green: ['#4d7a35', '#5b8a3d', '#6d9648'] },
    { n: 12, reach: [.4, .9], lean: [.3, .6], w: [.1, .17], foot: .2, green: ['#3f6632', '#527a4a', '#6b8a5e', '#7a4a45'] },
  ] },
  cover: { h: .22, d: .31, list: [
    { n: 13, reach: [.5, 1.1], lean: [.4, 1.3], w: [.3, .5], foot: .2, green: ['#3d5c2c', '#4a6b33', '#58783c'] },
    { n: 13, reach: [.5, 1.1], lean: [.4, 1.2], w: [.24, .42], foot: .25, green: ['#4f6d38', '#5d7a42'], head: 'star', heads: 2, size: .12, colours: ['#7a6bbf', '#d9d4c6', '#c77aa6'] },
  ] },
}

/** Corners of a bed, whichever way it was written. */
export const outline = (b: Bed): [number, number][] => b.p ?? Array.from({ length: 18 }, (_, i): [number, number] => { const a = (i / 18) * 6.2832, k = b.at![2] * (1 + .05 * Math.sin(i * 2.4 + b.at![0])); return [b.at![0] + Math.cos(a) * k, b.at![1] + Math.sin(a) * k] })

/** Blossom or seed head on its stalk. */
function bloom(m: Mesh, s: Sort, x: number, y: number, z: number, top: number, dir: number, lean: number, R: number, colour: string, green: string) {
  const X = x + Math.cos(dir) * lean, Y = y + Math.sin(dir) * lean, Z = z + top; m.paint({ mat: 'foliage', tint: green }); blade(m, x, y, z, top, dir, lean, .014)
  const ring = (n: number, r: number, h: number, t = 0): V3[] => Array.from({ length: n }, (_, k): V3 => { const a = t + (k / n) * 6.2832; return [X + Math.cos(a) * r, Y + Math.sin(a) * r, Z + h] }), p = { mat: 'plain' as const, tint: colour }
  if (s.head === 'star') { const o = ring(5, R, .012, dir), i = ring(5, R * .42, 0, dir + .628); for (let k = 0; k < 5; k++) { const q: V3[] = [[X, Y, Z], i[(k + 4) % 5], o[k], i[k]]; m.face(q, p, [], undefined, [0, 0, 1]); m.face([...q].reverse(), p, [], undefined, [0, 0, -1]) } m.face(ring(5, R * .3, .016, dir), { mat: 'plain', tint: '#8a6a2a' }, [], undefined, [0, 0, 1]); return }
  if (s.head === 'ball') { const a = ring(5, R, -R * .3, dir), b = ring(5, R * .74, R * .3, dir + .628); for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; m.face([a[j], a[k], [X, Y, Z - R * .75]], p); m.face([a[k], a[j], b[k]], p); m.face([b[k], a[j], b[j]], p); m.face([b[k], b[j], [X, Y, Z + R * .5]], p) } return }
  const tall = R * (s.head === 'plume' ? 7 : 8), a = ring(4, R * (s.head === 'plume' ? .6 : 1), -tall * .55, dir), tip: V3 = [X, Y, Z + tall * .45], low: V3 = [X, Y, Z - tall]
  for (let k = 0; k < 4; k++) { m.face([a[k], a[(k + 1) % 4], tip], p); m.face([a[(k + 1) % 4], a[k], low], p) }
}
function clump(m: Mesh, s: Sort, x: number, y: number, z: number, h: number, fat: number, r: Random, colour: string) {
  const green = r.pick(s.green); for (let i = 0; i < s.n; i++) { const a = r() * 6.2832, q = Math.sqrt(r()) * .16 * fat, k = r.range(...s.reach) * h; m.paint({ mat: 'foliage', tint: r.chance(.7) ? green : r.pick(s.green) }); blade(m, x + Math.cos(a) * q, y + Math.sin(a) * q, z - .03, k + .03, a + r.range(-.7, .7), r.range(...s.lean) * h, r.range(...s.w) * h * fat, s.foot) }
  if (s.head) for (let i = Math.round(s.heads! * r.range(.5, 1.2)); i > 0; i--) { const a = r() * 6.2832, q = Math.sqrt(r()) * .17 * fat; bloom(m, s, x + Math.cos(a) * q, y + Math.sin(a) * q, z, h * r.range(.78, 1.06), a + r.range(-.8, .8), r.range(.02, .2) * h, s.size! * h * r.range(.8, 1.15), colour, green) }
}

/** Heather and other cushions: a low dome with short shoots sticking out. */
function cushion(m: Mesh, x: number, y: number, z: number, h: number, r: Random, colour: string) {
  const R = h * r.range(.7, 1.05), green = r.pick(['#5e6b3f', '#6a7549', '#55613a']); lump(m, [x, y, z + h * .2], R, { mat: 'foliage', tint: r.chance(.6) ? colour : green, uv: 2.6 }, .72, Math.floor(r() * 9999), 6)
  for (let i = 0; i < 9; i++) { const a = r() * 6.2832, q = R * r.range(.2, .8); m.paint({ mat: 'foliage', tint: r.chance(.6) ? colour : green }); blade(m, x + Math.cos(a) * q, y + Math.sin(a) * q, z + h * .35, h * r.range(.55, .8), a, r.range(.05, .3) * h, .07 * h + .012, .8) }
}
const HEATHER = ['#7f5f78', '#8b6b83', '#8f8189', '#7a5367', '#6b5d70', '#8d6d7a']
/** Name plate on a stick, tilted towards whoever looks at the bed; `turn` points into the bed. */
function plate(m: Mesh, x: number, y: number, ground: (x: number, y: number) => number, turn: number) {
  const z = ground(x, y), c = Math.cos(turn), s = Math.sin(turn), at = (u: number, v: number, h: number): V3 => [x + c * v - s * u, y + s * v + c * u, z + h], q: V3[] = [at(.07, -.03, .2), at(-.07, -.03, .2), at(-.07, .04, .3), at(.07, .04, .3)]
  m.face(q, { mat: 'plain', tint: '#e8e7e1' }); m.face([...q].reverse(), { mat: 'plain', tint: '#b9b9b3' }); for (const e of [1, -1]) m.face([at(-.008 * e, .02, -.02), at(.008 * e, .02, -.02), at(.008 * e, .02, .27), at(-.008 * e, .02, .27)], { mat: 'metal', tint: '#7d8283' })
}
/** Plants one bed, wherever `free` allows. `shrub` sets a bush at a place, with its height. */
export function plantBed(m: Mesh, b: Bed, ground: (x: number, y: number) => number, r: Random, free: (x: number, y: number) => boolean, shrub: (x: number, y: number, h: number) => void) {
  const p = outline(b), xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const edge = (x: number, y: number) => { let c = false, d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], q = p[j], dx = q[0] - a[0], dy = q[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y)); if (a[1] > y !== q[1] > y && x < (dx * (y - a[1])) / dy + a[0]) c = !c } return c ? d : -d }
  let area = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) area += (p[j][0] * p[i][1] - p[i][0] * p[j][1]) / 2; area = Math.abs(area)
  const pick = () => { const of = b.of === 'mixed' ? r.pick(['flowers', 'flowers', 'grasses', 'leaves', 'cover', 'shrubs'] as const) : b.of; if (of === 'shrubs') { const h = b.h ?? 1.3; return { of, h, d: .3 + h * .8, s: undefined, colour: '' } }; if (of === 'heather') return { of, h: (b.h ?? .34) * r.range(.85, 1.15), d: .4, s: undefined, colour: b.tint ?? r.pick(HEATHER) }; const g = SORTS[of], s = r.pick(g.list); return { of, h: (b.of === 'mixed' && b.h ? (b.h / .9) * g.h : b.h ?? g.h) * r.range(.85, 1.15), d: g.d, s, colour: b.tint ?? r.pick(s.colours ?? ['']) } }
  const drifts = Array.from({ length: Math.max(1, Math.min(60, Math.round(area / (b.of === 'mixed' || b.of === 'flowers' ? 3 : 9)))) }, () => ({ x: r.range(x0, x1), y: r.range(y0, y1), ...pick() })), thin = Math.max(1, Math.sqrt(area / 700)) // very large beds get fewer, fatter plants
  const step = Math.min(...drifts.map(d => d.d)) * thin
  for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
    const X = x + r() * step, Y = y + r() * step, in_ = edge(X, Y); let g = drifts[0], bd = 1e9; for (const d of drifts) { const q = (d.x - X) ** 2 + (d.y - Y) ** 2; if (q < bd) { bd = q; g = d } }
    if (in_ < Math.min(.3, g.h * .25) || X < 0 || Y < 0 || X >= 250 || Y >= 250 || !r.chance((step / (g.d * thin)) ** 2 * .92) || !free(X, Y)) continue
    if (g.s) clump(m, g.s, X, Y, ground(X, Y), g.h * r.range(.8, 1.12), Math.min(1.6, thin), r, g.colour); else if (g.of === 'heather') cushion(m, X, Y, ground(X, Y), g.h * r.range(.75, 1.15), r, g.colour); else shrub(X, Y, g.h * r.range(.65, 1.2))
  }
  if (b.labels) for (let i = 0, j = p.length - 1, run = r() * 2; i < p.length; j = i++) { const a = p[j], q = p[i], L = Math.hypot(q[0] - a[0], q[1] - a[1]); for (; run < L; run += r.range(1.4, 3.4)) { const t = run / L, x = a[0] + (q[0] - a[0]) * t, y = a[1] + (q[1] - a[1]) * t, cx = (x0 + x1) / 2 - x, cy = (y0 + y1) / 2 - y, k = Math.hypot(cx, cy) || 1; plate(m, x + (cx / k) * .16, y + (cy / k) * .16, ground, Math.atan2(cy, cx)) } run -= L }
}
