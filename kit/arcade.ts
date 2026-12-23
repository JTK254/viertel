// Fronts that open into an arcade and end in a gable: the rows of merchants' houses around a market.
// Every house builds its own piece of the passage and closes it on both sides with a cross arch in the party wall.
// So two arcades side by side join by themselves, whoever the neighbour is and whichever block it lies in, and where
// the row stops the last arch looks into the side street or at the neighbour's wall.
import { rgb } from './materials.ts'
import { Mesh, normalOf, type Paint, type V2, type V3 } from './mesh.ts'
import type { Wall } from './building.ts'
import { box, compass, Face, lathe, mitres, sweep, tube, type Random } from './shapes.ts'
import type { Arcade, Look, Sign } from './types.ts'

/** The measures of one passage. Heights count from the foot of the building, `d` runs from the street into the house. */
export type Passage = {
  a: Arcade
  /** Pavement in the middle of the front, and how far down the piers go so that none hovers on a slope. */ g: number
  low: number
  spring: number
  crown: number
  /** Ceiling. */ top: number
  /** Depth of the passage, thickness of the front with its piers, of the cross arches, of the pilasters at the back on the left and on the right. */ D: number
  t: number
  cross: number
  back: V2
  /** Openings in the front, and the piers between them. */ open: V2[]
  piers: V2[]
  /** Party walls rarely stand at a right angle: metres sideways per metre of depth, on the left and on the right. */ lean: V2
  /** The arcade goes round this corner, so there is no cross arch, and the wall at the back starts this far from it. */ round: [
    number | undefined,
    number | undefined,
  ]
  /** A bevelled corner of the house: the passage ends there with a wall. */ shut: [boolean, boolean]
  /** Shop windows and their name boards end below this height: ceiling, or the foot of the vaults. */ lid: number
  vault: boolean
}

const PALE: Paint = { mat: 'plaster', tint: '#e6dfd0' }

/** All walls that make up the same front as `seed`. The survey cuts a front at the eaves and under the ridge, and old
 *  fronts are not quite straight: what strays little from the line between their two ends counts as one. */
export function frontOf(seed: Wall, walls: Wall[]): Wall[] {
  const got = [seed],
    spot = (w: Wall): V2[] =>
      [w.f.at(0, 0), w.f.at(w.L, 0)].map(q => [seed.f.uv(q)[0], (q[0] - seed.f.o[0]) * seed.f.n[0] + (q[1] - seed.f.o[1]) * seed.f.n[1]]),
    fits = (w: Wall) => {
      const l = got.flatMap(spot),
        q = spot(w),
        all = [...l, ...q].sort((a, c) => a[0] - c[0]),
        [a, c] = [all[0], all[all.length - 1]]
      return (
        Math.min(q[0][0], q[1][0]) < Math.max(...l.map(e => e[0])) + 0.06 &&
        Math.max(q[0][0], q[1][0]) > Math.min(...l.map(e => e[0])) - 0.06 &&
        all.every(e => Math.abs(e[1] - a[1] - ((c[1] - a[1]) * (e[0] - a[0])) / (c[0] - a[0])) < BENT)
      )
    }
  for (let again = true; again;) {
    again = false
    for (const w of walls) {
      if (got.includes(w) || w.f.n[0] * seed.f.n[0] + w.f.n[1] * seed.f.n[1] < 0.985 || !fits(w)) continue
      got.push(w)
      again = true
    }
  }
  return got
}
/** So far the pieces of one front may stray from a straight line, in metres. */
export const BENT = 0.3
/** The pieces of a front as one sheet, and the line of the roof above it from left to right. */
export function joined(pieces: Wall[]): { f: Face; L: number; roof: V2[] } {
  const s = pieces[0].f,
    ends = pieces.flatMap(w => [w.f.at(0, 0), w.f.at(w.L, 0)]).sort((p, q) => s.uv(p)[0] - s.uv(q)[0]),
    a = ends[0],
    c = ends[ends.length - 1],
    L = Math.hypot(c[0] - a[0], c[1] - a[1]),
    t: V3 = [(c[0] - a[0]) / L, (c[1] - a[1]) / L, 0],
    f = new Face(a, [t[1], -t[0], 0], t),
    polys = pieces.map(w => w.poly.map(q => f.uv(w.f.at(q[0], q[1])))),
    see = (u: number) => {
      let v = 0
      for (const p of polys)
        p.forEach((q, i) => {
          const e = p[(i + 1) % p.length],
            [l, r] = q[0] < e[0] ? [q, e] : [e, q]
          if (u < l[0] - 1e-9 || u > r[0] + 1e-9) return
          v = Math.max(v, r[0] - l[0] < 1e-6 ? Math.max(l[1], r[1]) : l[1] + ((r[1] - l[1]) * (u - l[0])) / (r[0] - l[0]))
        })
      return v
    },
    // between two pieces the survey often leaves a gap of a few millimetres; there the line goes on as at the nearest corner
    at = (u: number) => see(u) || see(polys.flat().reduce((a, q) => (Math.abs(q[0] - u) < Math.abs(a - u) ? q[0] : a), 1e9)),
    us = [...new Set(polys.flat().map(q => Math.round(Math.max(0, Math.min(L, q[0])) * 200) / 200))].sort((p, q) => p - q),
    roof: V2[] = []
  for (const u of us) {
    // a jump in the roof line gives two points above each other
    const l = at(Math.max(0, u - 0.01)),
      r = at(Math.min(L, u + 0.01))
    if (u > 0.02 && u < L - 0.02 && Math.abs(l - r) > 0.08) roof.push([u, l], [u, r])
    else roof.push([Math.min(u, L), at(Math.max(0.002, Math.min(L - 0.002, u)))])
  }
  roof[0] = [0, roof[0][1]]
  roof[roof.length - 1] = [L, roof[roof.length - 1][1]]
  // points on a straight line only cost triangles
  for (let i = 1; i + 1 < roof.length;) {
    const [p, q, e] = [roof[i - 1], roof[i], roof[i + 1]],
      k = e[0] - p[0]
    if (k > 0.02 && Math.abs(p[1] + ((e[1] - p[1]) * (q[0] - p[0])) / k - q[1]) < 0.02) roof.splice(i, 1)
    else i++
  }
  return { f, L, roof }
}
/** Highest point of a line between two places. */
const over = (line: V2[], a: number, c: number) => {
  let v = -1e9
  const see = (u: number) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i], line[i + 1]]
      if (u < p[0] - 1e-6 || u > q[0] + 1e-6) continue
      v = Math.max(v, q[0] - p[0] < 1e-6 ? Math.max(p[1], q[1]) : p[1] + ((q[1] - p[1]) * (u - p[0])) / (q[0] - p[0]))
    }
  }
  see(a)
  see(c)
  for (const q of line) if (q[0] > a && q[0] < c) v = Math.max(v, q[1])
  return v
}

// ---- the arcade -------------------------------------------------------------------------------------

/** Party walls rarely stand at a right angle to the street: how far they lean, in metres sideways per metre of depth.
 *  `bent` is a corner of the house that is bevelled or rounded, so that no straight wall runs back from it. */
export function leanOf(w: Wall, walls: Wall[], deep = 2.6): { lean: V2; bent: [boolean, boolean] } {
  const l = [0, 1].map(k => {
    // the wall starts at this corner of the front and runs back, sometimes in several short pieces
    const corner = w.f.at(k * w.L, 0),
      way: V2[] = []
    let at = corner
    for (let step = 0; step < 8 && !way.some(q => q[1] > deep); step++) {
      const next = walls
        .filter(q => q !== w)
        .map(q => [q.f.at(k ? 0 : q.L, 0), q.f.at(k ? q.L : 0, 0)])
        .find(([p, e]) => Math.hypot(p[0] - at[0], p[1] - at[1]) < 0.12 && Math.hypot(e[0] - at[0], e[1] - at[1]) > 0.02)
      if (!next) break
      at = next[1]
      way.push([w.f.uv(at)[0] - k * w.L, -((at[0] - corner[0]) * w.f.n[0] + (at[1] - corner[1]) * w.f.n[1])])
    }
    // the farthest point that is still in one line with the corner; what comes behind it is the back of the house
    let s = 0,
      far = 0
    way.forEach(([u, d], n) => {
      if (d > far && Math.abs(u) < d * 0.7 && way.slice(0, n).every(q => Math.abs(q[0] - (u / d) * q[1]) < 0.14)) {
        s = u / d
        far = d
      }
    })
    return { s, bent: far < Math.min(deep, 3) * 0.6 }
  })
  return { lean: [l[0].s, l[1].s], bent: [l[0].bent, l[1].bent] }
}
/** Works out a passage, or says why there is none. `inside` tells whether a point (u, d) lies in the building. */
export function passageOf(
  w: Wall,
  a: Arcade,
  walls: Wall[],
  ceiling: number,
  ground: (u: number, d: number) => number,
  inside: (u: number, d: number) => boolean,
): Passage | string {
  const L = w.L,
    { lean, bent } = leanOf(w, walls, a.depth),
    g = ground(L / 2, 1),
    low = Math.min(...[0, 0.5, 1].flatMap(k => [ground(k * L, -0.2), ground(k * L, 2)])) - 0.2
  /** How far one gets into the building at `k` of the front. Where the part that the survey calls the arcade ends, the
   *  passage stays just in front of its back wall. */
  const room = (k: number) => {
      for (let d = 0.3; d <= a.depth + 0.05; d += 0.05) if (!inside(k * L + d * (lean[0] + (lean[1] - lean[0]) * k), d)) return d - 0.08
      return a.depth
    },
    // between party walls that lean towards each other a passage ends before they meet
    closing = lean[0] - lean[1],
    wedge = closing > 0 ? (L - 1.2) / closing : 1e9,
    D = Math.min(room(0.12), room(0.5), room(0.88), wedge)
  if (D < 1.6 && D === wedge) return 'no room for an arcade, the house gets too narrow behind its front'
  if (D < 1.6) return `no room for an arcade, the building is only ${D.toFixed(1)} m deep there`
  if (ceiling - g < 2.6)
    return `no room for an arcade, its ground floor is only ${Math.max(0, ceiling - g).toFixed(1)} m high. Raise "ground" to 4 or set "floors"`
  const t = Math.max(0.4, Math.min(0.7, a.pier * 0.85, D * 0.3)),
    e = Math.min(Math.max(0.36, a.pier * 0.62), L * 0.2),
    thin = Math.min(0.26, D * 0.08),
    // the part behind rarely starts parallel to the street: a deeper pilaster hides the corner that comes forward
    behind = (u: number) => thin + Math.max(0, Math.min(D - room(u / L), 0.5, D - t - thin - 1.1)),
    back: V2 = [behind(0.15), behind(L - 0.15)],
    n = Math.max(1, Math.min(a.n ?? Math.round((L - 2 * e + a.pier) / (2.15 + a.pier)), Math.floor((L - 2 * e + a.pier) / (1 + a.pier)))),
    W = (L - 2 * e - (n - 1) * a.pier) / n,
    open = Array.from({ length: n }, (_, i): V2 => [e + i * (W + a.pier), e + i * (W + a.pier) + W]),
    crown = g + Math.min(a.h ?? 3.4, ceiling - g - 0.3),
    vault = a.vault ?? a.arch === 'pointed',
    rise = a.arch === 'flat' ? 0 : Math.min(a.arch === 'pointed' ? W * 0.72 : W / 2, crown - g - 1.9)
  return {
    a,
    g,
    low,
    crown,
    spring: crown - rise,
    top: ceiling,
    D,
    t,
    cross: Math.min(0.34, e),
    back,
    open,
    piers: [[0, open[0][0]], ...open.map((q, i): V2 => [q[1], open[i + 1]?.[0] ?? L])],
    lean,
    round: [undefined, undefined],
    shut: bent,
    lid: vault ? vaultFoot(g, ceiling) : ceiling - 0.05,
    vault,
  }
}
/** Vaults start high enough to leave room for the shop signs under them. */
const vaultFoot = (g: number, top: number) => Math.min(top - 0.3, Math.max(g + 3.2, top - 0.95))
/** Sideways shift of a point that lies `d` behind the front, so that everything follows leaning party walls. */
const shift = (p: Passage, L: number, u: number, d: number) => u + d * (p.lean[0] + ((p.lean[1] - p.lean[0]) * u) / L)
/** Two passages meet at the corner where the front `a` ends and `c` begins. How far from that corner, along each front, do
 *  the walls at their backs meet? */
export function cornerOf(a: { f: Face; L: number; D: number }, c: { f: Face; D: number }): V2 {
  const p = a.f.at(a.L, 0, -a.D),
    q = c.f.at(0, 0, -c.D),
    across = (x: readonly number[], y: readonly number[]) => x[0] * y[1] - x[1] * y[0],
    way = [q[0] - p[0], q[1] - p[1]],
    turn = across(a.f.t, c.f.t)
  return [-across(way, c.f.t) / turn, across(way, a.f.t) / turn]
}
/** The wall at the back of the passage, where the shop windows and doors go. */
export function backFace(w: Wall, p: Passage): { f: Face; L: number } {
  // it ends inside the pilasters, or one could look past them into the house
  const a = p.round[0] ?? shift(p, w.L, 0, p.D) + p.cross - 0.1,
    c = w.L - (p.round[1] ?? w.L - shift(p, w.L, w.L, p.D) + p.cross - 0.1)
  return { f: new Face(w.f.at(a, 0, -p.D), w.f.n, w.f.t), L: c - a }
}
/** Where another wall of the house stands beside the passage and has to open: from, to, and how high. */
export function notchOf(w: Wall, p: Passage, q: Wall): [number, number, number] | undefined {
  const P = (u: number): V2 => {
      const r = q.f.at(u, 0)
      return [w.f.uv(r)[0], -((r[0] - w.f.o[0]) * w.f.n[0] + (r[1] - w.f.o[1]) * w.f.n[1])]
    },
    a = P(0),
    c = P(q.L),
    k = c[1] - a[1],
    // where a party wall steps aside by a hand's breadth, that step stands in the way as well
    level = Math.abs(k) < 0.05
  if (level && (a[1] < 0.05 || a[1] > p.D - 0.05)) return
  const s = level ? [0, q.L] : [-0.05, p.D].map(d => Math.max(0, Math.min(1, (d - a[1]) / k)) * q.L).sort((x, y) => x - y),
    beside = (u: number) => {
      const [x, d] = P(u)
      return [0, 1].some(s => !p.shut[s] && Math.abs(x - shift(p, w.L, s * w.L, d)) < 0.2)
    }
  return s[1] - s[0] > 0.05 && beside(s[0]) && beside(s[1]) ? [s[0], s[1], p.top] : undefined
}
/** The party walls hardly ever run exactly in the line of the cross arches before them. Without a strip of ceiling and a
 *  jamb between the two one sees the sky through the crack. `cut` are the walls that `notchOf` has opened. */
export function lining(w: Wall, p: Passage, cut: Wall[], m: Mesh) {
  const at = (u: number, v: number, d: number) => w.f.at(u, v, -d)
  m.solid = false
  for (const s of [0, 1]) {
    // one end of an opening: its depth, the wall there, and a point just inside the arch
    const edge = (q: Wall, u: number) => {
        const r = q.f.at(u, 0),
          d = (w.f.o[0] - r[0]) * w.f.n[0] + (w.f.o[1] - r[1]) * w.f.n[1],
          x = w.f.uv(r)[0],
          line = shift(p, w.L, s * w.L, d)
        return { d, x, arch: line + (s ? -0.02 : 0.02), out: s ? x - line : line - x }
      },
      side = cut.map(q => ({ q, e: [edge(q, q.notch![0]), edge(q, q.notch![1])] })).filter(({ e }) => e[0].x > w.L / 2 === !!s)
    for (const { q, e } of side) {
      const [a, c] = e,
        l = [at(a.x, p.top, a.d), at(c.x, p.top, c.d), at(c.arch, p.top, c.d), at(a.arch, p.top, a.d)]
      // seen from below where the wall stands outside the arch, from above where the arch does
      m.face(normalOf(l)[2] > 0 === a.out + c.out < 0 ? l : l.reverse(), q.look.wall)
    }
    const far = side
      .flatMap(({ q, e }) => e.map(k => ({ ...k, q })))
      .reduce((a, k) => (k.d > a.d ? k : a), { d: 0, x: 0, arch: 0, out: -1, q: w })
    if (far.out < -0.015) continue
    const [l, r] = s ? [far.arch, far.x] : [far.x, far.arch]
    m.face([at(l, p.low, far.d), at(r, p.low, far.d), at(r, p.top, far.d), at(l, p.top, far.d)], far.q.look.wall)
  }
}
/** Cuts such an opening out of the foot of a wall. */
export function notched(poly: V2[], [a, c, v]: [number, number, number]): V2[] {
  const n = poly.length,
    i = poly.findIndex((q, k) => {
      const e = poly[(k + 1) % n]
      return q[1] < 0.05 && e[1] < 0.05 && Math.min(q[0], e[0]) < a + 0.05 && Math.max(q[0], e[0]) > c - 0.05
    })
  if (i < 0) return poly
  const p = poly[i],
    e = poly[(i + 1) % n],
    [l, r]: V2[] = p[0] < e[0] ? [p, e] : [e, p],
    mid: V2[] = [
      ...(a - l[0] > 0.02 ? [l, [a, l[1]] as V2, [a, v] as V2] : [[l[0], v] as V2]),
      ...(r[0] - c > 0.02 ? [[c, v] as V2, [c, r[1]] as V2, r] : [[r[0], v] as V2]),
    ]
  if (p[0] > e[0]) mid.reverse()
  const o: V2[] = []
  for (let k = 0; k < n; k++)
    if (k === i) o.push(...mid)
    else if (k !== (i + 1) % n) o.push(poly[k])
  return o
}
/** The line of an arch, from its right springer over the crown to the left one. */
export function arc(kind: Arcade['arch'], u0: number, u1: number, v: number, rise: number, n = 12): V2[] {
  const w = (u1 - u0) / 2,
    c = (u0 + u1) / 2
  if (kind === 'flat' || rise < 0.05)
    return [
      [u1, v + rise],
      [u0, v + rise],
    ]
  if (kind === 'round')
    return Array.from({ length: n + 1 }, (_, i): V2 => {
      const t = (Math.PI * i) / n
      return [i === n ? u0 : i ? c + Math.cos(t) * w : u1, v + (i % n ? Math.sin(t) * rise : 0)]
    })
  // two circles that meet in a point; a low one is a flattened copy of a steep one
  const H = Math.max(rise, w * 1.3),
    R = (w * w + H * H) / (2 * w),
    end = Math.acos((R - w) / R),
    k = Math.max(2, n >> 1),
    half = Array.from({ length: k + 1 }, (_, i): V2 => [R - Math.cos((end * i) / k) * R, (Math.sin((end * i) / k) * R * rise) / H])
  return [
    ...half.map(([x, y]): V2 => [u1 - x, v + y]),
    ...half
      .slice(0, -1)
      .reverse()
      .map(([x, y]): V2 => [u0 + x, v + y]),
  ]
}
/** Front of a wall that stands on arches: everything between the springers and `top`. */
const spandrel = (u0: number, u1: number, v: number, top: number, arcs: V2[][]): V2[] => {
  const r: V2[] = [[u0, v]]
  for (const l of arcs) {
    if (l[l.length - 1][1] > v + 0.01) r.push([l[l.length - 1][0], v])
    r.push(...[...l].reverse())
    if (l[0][1] > v + 0.01) r.push([l[0][0], v])
  }
  r.push([u1, v], [u1, top], [u0, top])
  return r.filter((q, i) => {
    const e = r[(i + 1) % r.length]
    return Math.abs(q[0] - e[0]) + Math.abs(q[1] - e[1]) > 1e-4
  })
}
/** Block with a back side as well: piers and slabs that are seen from all around. */
function slab(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number) {
  f.block(m, u0, v0, u1, v1, d0, d1)
  m.face([f.at(u1, v0, d0), f.at(u0, v0, d0), f.at(u0, v1, d0), f.at(u1, v1, d0)])
}

type Kit = { m: Mesh; hit: Mesh; signs: Sign[]; fine: boolean }
export function buildArcade(w: Wall, p: Passage, look: Look, k: Kit) {
  const { m, hit, fine } = k,
    { f, L } = w,
    { a, low, spring, top, D, t } = p,
    rise = p.crown - spring,
    stone = look.trim,
    lobe = a.arch === 'pointed' ? 'pointed' : a.arch,
    at = (u: number, v: number, d: number) => f.at(shift(p, L, u, d), v, -d),
    front = p.open.map(q => arc(lobe, q[0], q[1], spring, rise, fine ? 20 : 4)),
    skin = spandrel(0, L, spring, top, front),
    on = (F: Face, l: V2[], d = 0) => l.map(q => F.at(q[0], q[1], d))
  m.solid = false
  hit.solid = true
  m.face(on(f, skin), look.wall)
  // the ceiling, seen from below
  const lid = [at(0, top, t), at(0, top, D), at(L, top, D), at(L, top, t)]
  if (!p.vault || !fine) m.face(lid, PALE)
  if (!fine) {
    m.paint(stone)
    for (const q of p.piers) f.block(m, q[0], low, q[1], spring, -t, 0)
    // instead of the cross arches: closed sides, so that no sky shows through the houses
    for (const s of [0, 1]) {
      const l = [at(s * L, low, D), at(s * L, low, 0), at(s * L, top, 0), at(s * L, top, D)]
      m.face(s ? l.reverse() : l, PALE)
    }
    return
  }
  hit.face(lid, 'plain')
  hit.face(
    on(
      f,
      spandrel(
        0,
        L,
        spring,
        top,
        p.open.map(q => arc(lobe, q[0], q[1], spring, rise, 4)),
      ),
    ),
    'plain',
  )
  arches(f, front, skin, t, look.wall === look.trim ? look.wall : PALE)
  if (look.surround === 'keystone' && rise > 0.05)
    for (const [u0, u1] of p.open)
      f.block(m, (u0 + u1) / 2 - 0.12, p.crown - 0.03, (u0 + u1) / 2 + 0.12, Math.min(top - 0.02, p.crown + 0.32), -0.1, 0.08, stone)
  p.piers.forEach((q, i) => pier(f, q[0], q[1], t, i === 0 || i === p.piers.length - 1 ? [i > 0, i === 0] : [true, true], !!a.column))

  // cross arches in the two party walls
  for (const s of [0, 1]) {
    if (p.round[s] !== undefined) continue
    const A = f.at(s * L, 0),
      B = at(s * L, 0, D),
      l = Math.hypot(B[0] - A[0], B[1] - A[1]),
      d: V3 = [((B[0] - A[0]) / l) * (s ? 1 : -1), ((B[1] - A[1]) / l) * (s ? 1 : -1), 0],
      n: V3 = [d[1], -d[0], 0],
      [x, y, z] = s ? A : B,
      // a hair inside the party wall: a wall of the part behind may run in the same plane, and the two would flicker
      F = new Face([x - n[0] * 0.005, y - n[1] * 0.005, z], n, d)
    if (p.shut[s]) {
      const l4: V2[] = [
        [0, low],
        [l, low],
        [l, top],
        [0, top],
      ]
      // in the stone of the house: what one sees in the last arch is the side of the part next to it
      for (const q of [m, hit]) q.face(on(F, l4, -p.cross).reverse(), q === m ? look.wall : 'plain')
      continue
    }
    const hole: V2 = s ? [t, l - p.back[1]] : [p.back[0], l - t],
      span = hole[1] - hole[0],
      up = a.arch === 'flat' ? 0 : Math.min(a.arch === 'pointed' ? span * 0.72 : span / 2, top - 0.16 - spring),
      from = a.arch === 'flat' ? top - 0.22 : spring,
      line = arc(lobe, hole[0], hole[1], from, up),
      side = spandrel(0, l, from, top, [line])
    m.face(on(F, side), look.wall)
    // a flat arch between two houses starts higher than the beam over the front, whose end would be hollow
    if (from > spring + 0.01) slab(m.paint(look.wall), F, s ? 0 : l - t, spring, s ? t : l, from, -p.cross, 0)
    arches(F, [line], side, p.cross, PALE)
    hit.face(on(F, spandrel(0, l, from, top, [arc(lobe, hole[0], hole[1], from, up, 4)])), 'plain')
    pier(F, s ? hole[1] : 0, s ? l : hole[0], p.cross, [!!s, !s], false, from, false)
  }
  if (p.vault) vault()

  /** Undersides, inner side and stone band of a wall on arches. */
  function arches(F: Face, lines: V2[][], ring: V2[], T: number, inner: Paint) {
    m.face(on(F, ring, -T).reverse(), inner)
    for (const l of lines) {
      m.paint(stone)
      const lip = 0.025,
        off = mitres(l, false),
        o = l.map((q, i): V2 => [q[0] + off[i][0] * 0.19, Math.min(top - 0.01, q[1] + off[i][1] * 0.19)])
      for (let i = 0; i + 1 < l.length; i++) {
        const [p0, p1, q1, q0] = [l[i], l[i + 1], o[i + 1], o[i]]
        m.face([F.at(p0[0], p0[1], lip), F.at(p1[0], p1[1], lip), F.at(p1[0], p1[1], -T), F.at(p0[0], p0[1], -T)])
        m.face([F.at(p0[0], p0[1], lip), F.at(q0[0], q0[1], lip), F.at(q1[0], q1[1], lip), F.at(p1[0], p1[1], lip)])
        m.face([F.at(q0[0], q0[1], 0), F.at(q1[0], q1[1], 0), F.at(q1[0], q1[1], lip), F.at(q0[0], q0[1], lip)])
      }
    }
  }
  /** One pier from the pavement to the springers, with foot and moulded head. `free` says on which sides it may stand out. */
  function pier(F: Face, u0: number, u1: number, T: number, free: [boolean, boolean], round: boolean, v = spring, out = true) {
    const c = F.at((u0 + u1) / 2, 0, -T / 2),
      foot = p.g + 0.24,
      wide = (v0: number, v1: number, by: number) =>
        slab(m, F, u0 - (free[0] ? by : 0), v0, u1 + (free[1] ? by : 0), v1, -T - by, out ? by : 0)
    m.paint(stone)
    if (round && free[0] && free[1]) {
      const R = Math.min(u1 - u0, T) * 0.5
      lathe(
        m,
        c,
        [
          // hardly any foot, as on the real ones, and a head that ends under the cover slab
          [R + 0.045, low],
          [R + 0.045, foot - 0.12],
          [R, foot - 0.06],
          [R * 0.94, v - 0.4],
          [R * 0.94 + 0.03, v - 0.38],
          [R * 0.94 + 0.03, v - 0.34],
          [R * 0.94, v - 0.32],
          [R + 0.03, v - 0.2],
        ],
        20,
      )
    } else {
      slab(m, F, u0, low, u1, v, -T, 0)
      wide(low, foot, 0.045)
    }
    wide(v - 0.2, v - 0.1, 0.05)
    wide(v - 0.1, v, 0.1)
    box(hit, [c[0], c[1], F.o[2] + low], u1 - u0, T, v - low, Math.atan2(F.t[1], F.t[0]), 'plain')
  }
  /** Groin vaults, one over each opening: two barrels that cross. Low enough at the back for the shop signs to stay free. */
  function vault() {
    const mids = [0, ...p.piers.slice(1, -1).map(q => (q[0] + q[1]) / 2), L],
      foot = vaultFoot(p.g, top),
      h = top - 0.03 - foot,
      N = 8
    m.paint(PALE)
    for (let i = 0; i + 1 < mids.length; i++) {
      const [x0, x1] = [mids[i], mids[i + 1]],
        P = (x: number, y: number, z: number) => at((x0 + x1) / 2 + (x * (x1 - x0)) / 2, foot + z * h, (t + D) / 2 + (y * (D - t)) / 2)
      for (const [ux, uy] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]) {
        // the quarter of the bay that looks to this side is a piece of the barrel that runs that way
        const half = ux ? (D - t) / 2 : (x1 - x0) / 2,
          side: V3 = ux ? [-f.n[0], -f.n[1], 0] : f.t
        m.sheet(
          6,
          N + 1,
          (row, c) => {
            const q = row / 5,
              s = -1 + (2 * c) / N,
              x = ux ? ux * q : s * q,
              y = uy ? uy * q : s * q,
              e = s * q,
              z = Math.sqrt(Math.max(0, 1 - e * e)),
              sl = Math.max(-4, Math.min(4, (-h * e) / Math.max(0.12, z) / half)),
              l = Math.hypot(sl, 1)
            return { p: P(x, y, z), n: [(side[0] * sl) / l, (side[1] * sl) / l, -1 / l], u: e * half, v: q * 2 }
          },
          ux ? ux < 0 : uy > 0,
        )
      }
    }
  }
}
/** The lamp that lights the pavement: a tall cone of frosted glass on an arm, at the right end of the house. */
export function wallLamp(w: Wall, p: Passage, m: Mesh) {
  const last = p.piers[p.piers.length - 1],
    u = last[0] * 0.4 + last[1] * 0.6,
    v = Math.max(p.g + 2.7, p.crown - 0.35),
    iron: Paint = { mat: 'metal', tint: '#4a5a55' },
    c = w.f.at(u, v, 0.45)
  m.solid = false
  w.f.block(m, u - 0.06, v - 0.2, u + 0.06, v + 0.12, 0, 0.035, iron)
  w.f.block(m, u - 0.02, v - 0.05, u + 0.02, v, 0.035, 0.53, iron)
  lathe(
    m,
    c,
    [
      [0.13, 0.02],
      [0.21, 0.62],
    ],
    12,
    { mat: 'glow', tint: '#f3ecd8', k: 0.92 },
  )
  lathe(
    m,
    c,
    [
      [0.001, -0.06],
      [0.09, -0.05],
      [0.14, 0.02],
      [0.13, 0.04],
    ],
    12,
    iron,
  )
  lathe(
    m,
    c,
    [
      [0.2, 0.6],
      [0.25, 0.61],
      [0.25, 0.65],
      [0.1, 0.71],
      [0.001, 0.72],
    ],
    12,
  )
}
/** What hangs in a passage: a lantern in every other bay, and boards with the shops' names across it. */
export function hangings(w: Wall, p: Passage, shops: { text: string; fg: string; bg: string }[], k: Kit, r: Random) {
  const { m, signs } = k,
    { f, L } = w,
    mid = (p.t + p.D) / 2,
    iron: Paint = { mat: 'metal', tint: '#3a3835' },
    spot = (u: number, v: number) => f.at(shift(p, L, u, mid), v, -mid),
    turn = Math.atan2(f.t[1], f.t[0])
  m.solid = false
  const rod = (c: V3, z0: number, z1: number) => box(m, [c[0], c[1], f.o[2] + z0], 0.022, 0.022, z1 - z0, turn, iron)
  p.open.forEach((q, i) => {
    if (p.open.length > 2 && i % 2) return
    const v = Math.max(p.g + 2.75, p.top - 1.15),
      c = spot((q[0] + q[1]) / 2, v)
    if (p.top - v < 0.5) return
    lathe(
      m,
      c,
      [
        [0.001, 0],
        [0.085, 0.01],
        [0.13, 0.32],
      ],
      10,
      { mat: 'glow', tint: '#f4e3bd', k: 0.9 },
    )
    lathe(
      m,
      c,
      [
        [0.13, 0.31],
        [0.2, 0.31],
        [0.2, 0.34],
        [0.12, 0.4],
        [0.03, 0.44],
      ],
      10,
      { mat: 'metal', tint: '#a08048' },
    )
    rod(c, v + 0.43, p.top)
  })
  shops.slice(0, 2).forEach((s, i) => {
    // it hangs in line with a pier, between two lanterns
    const piers = p.piers.slice(1, -1),
      q = piers[Math.min(piers.length - 1, i)],
      u = q ? (q[0] + q[1]) / 2 : L * 0.24,
      W = Math.min(p.D - p.t - Math.max(...p.back) - 0.5, 1.7, Math.max(0.95, s.text.length * 0.14)),
      v = p.g + r.range(2.5, 2.72),
      c = spot(u, v),
      H = 0.36
    if (p.top - v < H + 0.25) return
    box(m, [c[0], c[1], f.o[2] + v], 0.05, W, H, turn, { mat: 'paint', tint: s.bg }, true)
    for (const e of [-0.36, 0.36]) {
      const o: V3 = [c[0] + f.n[0] * W * e, c[1] + f.n[1] * W * e, c[2]]
      rod(o, v + H, p.top)
    }
    for (const e of [-1, 1])
      signs.push({
        text: s.text,
        at: [c[0] + f.t[0] * 0.03 * e, c[1] + f.t[1] * 0.03 * e, f.o[2] + v + H / 2],
        bearing: compass([f.t[0] * e, f.t[1] * e]),
        w: W - 0.06,
        h: H - 0.05,
        kind: 'shop',
        fg: s.fg,
        bg: s.bg,
      })
  })
}

// ---- the gable --------------------------------------------------------------------------------------

export type Gable = {
  kind: 'stepped' | 'curved' | 'triangular'
  /** Its upper edge, from left to right. */ line: V2[]
  /** Level steps that carry a cover slab. */ flats: [number, number, number][]
  /** The part of the edge covered by a sloping or curved coping, one list for each piece. */ rakes: V2[][]
  /** Where a ball or a small obelisk may stand. */ tips: V2[]
  /** Middle of the round eyes in the volutes. */ eyes: V2[]
  /** A flat roof behind it, or one that slopes to the street, gets a small roof of its own: eaves left and right, ridge. */
  saddle?: { u: number; v: number; left: number; right: number }
}
/** Draws the outline of a gable over the line of the roof. It always covers that line, whatever shape the survey found. */
export function gableOf(look: Look, roof: V2[], L: number, g: number, r: Random, fine: boolean): Gable {
  const kind = look.gable as Gable['kind'],
    H = look.gableH,
    high = Math.max(...roof.map(q => q[1])),
    left = over(roof, 0, 0.01),
    right = over(roof, L - 0.01, L),
    tops = roof.filter(q => q[1] > high - 0.12)
  // the ridge: in the middle if the roof is level there
  let peak = look.gableAt === undefined ? (tops[0][0] + tops[tops.length - 1][0]) / 2 : look.gableAt * L,
    saddle: Gable['saddle'],
    line = roof
  const want = H === undefined ? 0 : g + H,
    // a curved gable ends in a round pediment, whose rise is part of the height the recipe asks for
    wide = Math.min(3, Math.max(1.5, L * 0.34)),
    bow = (w: number) => (kind === 'curved' ? Math.min(w * 0.42, 1) : 0)
  if (high - Math.min(left, right) < 0.9 || want > high + 2.4) {
    if (high - Math.min(left, right) < 0.9 && look.gableAt === undefined) peak = L / 2
    const v = want ? Math.max(high + 0.6, want - (kind === 'curved' ? bow(wide) + 0.35 : 0.9)) : high + Math.min(7, L * 0.56)
    saddle = { u: peak, v, left, right }
    line = [[0, left] as V2, [peak, v] as V2, [L, right] as V2]
    line = [...new Set([...roof, ...line].map(q => q[0]))]
      .sort((a, c) => a - c)
      .map((u): V2 => {
        const s = u < peak - 1e-6 ? left + ((v - left) * u) / peak : L - peak < 1e-6 ? v : right + ((v - right) * (L - u)) / (L - peak)
        return [u, Math.max(s, over(roof, u, u))]
      })
  }
  const ridge = Math.max(...line.map(q => q[1])),
    flats: Gable['flats'] = [],
    rakes: V2[][] = [],
    tips: V2[] = [],
    eyes: V2[] = [],
    out: V2[] = [],
    /** One half as if it were the left one: `at(x)` is the roof line x metres from the outer corner. */
    half = (w: number, mirror: boolean, top: number): V2[] => {
      const U = (x: number) => (mirror ? L - x : x),
        hi = (a: number, c: number) => (mirror ? over(line, L - c, L - a) : over(line, a, c)),
        o: V2[] = []
      if (w < 0.25) return o
      if (kind === 'stepped') {
        const n = Math.max(1, Math.min(6, Math.round(Math.min((ridge - hi(0, 0)) / big, w / 0.45))))
        for (let i = 0; i < n; i++) {
          const a = (w * i) / n,
            c = (w * (i + 1)) / n,
            v = Math.min(top - 0.3, hi(a, c) + 0.2)
          o.push([a, v], [c, v])
          flats.push(mirror ? [U(c), U(a), v] : [a, c, v])
          if (i === 0 || n < 4) tips.push([U(a + Math.min(0.24, (c - a) / 2)), v])
        }
      } else if (kind === 'triangular') {
        const s = 0.42,
          v0 = hi(0, s) + 0.12,
          pts: V2[] = [
            [0, v0],
            [Math.min(s, w * 0.4), v0],
          ]
        for (const q of line) {
          const x = mirror ? L - q[0] : q[0]
          if (x > s + 0.3 && x < w - 0.3) pts.push([x, hi(x, x) + 0.17])
        }
        pts.push([w, hi(w, w) + 0.17])
        const [a, ...rest] = [pts[0], pts[1], ...pts.slice(2).sort((p, q) => p[0] - q[0])]
        o.push(a, ...rest)
        rakes.push(rest.map(q => [U(q[0]), q[1]]))
        flats.push(mirror ? [U(rest[0][0]), U(0), v0] : [0, rest[0][0], v0])
        tips.push([U(0.22), v0])
      } else {
        // one or two sweeps, each swinging out over the roof and back in again
        const n = ridge - hi(0, 0) > 4.6 && w > 1.7 ? 2 : 1,
          S = fine ? 9 : 3
        let x = 0,
          v = hi(0, 0.3) + 0.15
        o.push([0, v])
        for (let i = 0; i < n; i++) {
          const x1 = (w * (i + 1)) / n,
            v1 = hi(x1, x1) + (i + 1 < n ? 0.35 : 0.3),
            shelf = i ? 0.24 : 0
          if (i) {
            flats.push(mirror ? [U(x + shelf), U(x), v] : [x, x + shelf, v])
            tips.push([U(x + 0.12), v])
          }
          const a: V2 = [x + shelf, v + 0.12],
            dx = x1 - a[0],
            dv = v1 - a[1],
            l = Math.hypot(dx, dv),
            b = Math.min(0.24, l * 0.1),
            run: V2[] = []
          for (let j = 0; j <= S; j++) {
            const q = j / S,
              s = Math.sin(q * Math.PI * 2) * b,
              X = Math.max(i ? x + 0.05 : 0, Math.min(x1, a[0] + dx * q - (dv / l) * s))
            run.push([X, Math.max(hi(X, X) + 0.1, a[1] + dv * q + (dx / l) * s)])
          }
          if (shelf) o.push([x + shelf, v])
          o.push(...run)
          rakes.push(run.map(q => [U(q[0]), q[1]]))
          eyes.push([U(a[0] + 0.36), a[1] + 0.02])
          x = x1
          v = run[run.length - 1][1]
        }
      }
      return o.map(q => [U(q[0]), q[1]] as V2)
    },
    big = r.pick([1.15, 1.45, 2.1]),
    c = kind === 'triangular' ? Math.min(1.4, L * 0.2) : kind === 'curved' ? wide : Math.min(3.6, Math.max(1.1, L * r.range(0.2, 0.34))),
    wl = Math.max(0, peak - c / 2),
    wr = Math.max(0, L - peak - c / 2),
    a = wl < 0.25 ? 0 : wl,
    e = L - (wr < 0.25 ? 0 : wr),
    top = Math.max(want - bow(e - a), ridge + (kind === 'triangular' ? 1.1 : kind === 'curved' ? 0.35 : 0.45))
  const l = half(a, false, top),
    rr = half(L - e, true, top).reverse()
  out.push(...l)
  if (kind === 'curved') {
    // a round pediment on a small shoulder
    const v = Math.max(top, (l[l.length - 1]?.[1] ?? 0) + 0.15, (rr[0]?.[1] ?? 0) + 0.15),
      crown = arc('round', a, e, v, bow(e - a), fine ? 10 : 4).reverse()
    out.push(...crown)
    rakes.push([...crown])
    tips.push([(a + e) / 2, v + bow(e - a)])
  } else {
    out.push([a, top], [e, top])
    flats.push([a, e, top])
    if (l.length && rr.length) tips.push([(a + e) / 2, top]) // half a top belongs to the gable next door as well
  }
  out.push(...rr)
  if (!l.length) out[0] = [0, out[0][1]]
  if (!rr.length) out[out.length - 1] = [L, out[out.length - 1][1]]
  return {
    kind,
    line: out.filter((q, i) => !i || Math.abs(q[0] - out[i - 1][0]) + Math.abs(q[1] - out[i - 1][1]) > 0.004),
    flats,
    rakes: rakes.map(q => (q[0][0] < q[q.length - 1][0] ? [...q].reverse() : q)),
    tips,
    eyes,
    saddle,
  }
}
/** Thickness of a gable wall. The roof ends inside it. */
export const THICK = 0.36
/** Everything of a gable except its front, which is drawn with the windows in it: back, edges, coping, ornaments, and the
 *  small roof behind it where the survey has none. `roofAt` is the height of the building's roof over a point (u, d). */
export function buildGable(
  w: Wall,
  q: Gable,
  roof: V2[],
  look: Look,
  k: Kit,
  r: Random,
  lean: V2,
  roofAt: (u: number, d: number) => number | undefined,
) {
  const { m, hit, fine } = k,
    { f, L } = w,
    low = Math.max(0, Math.min(...roof.map(p => p[1])) - 0.5),
    at = (u: number, v: number, d: number) => f.at(u + Math.max(0, d) * (lean[0] + ((lean[1] - lean[0]) * u) / L), v, -d),
    edge: V2[] = [[L, low], ...[...q.line].reverse(), [0, low]],
    T = THICK
  m.solid = false
  m.face(
    [...edge].reverse().map(p => at(p[0], p[1], T)),
    look.wall,
  )
  m.paint(look.wall)
  for (let i = 0; i + 1 < edge.length; i++) {
    const [a, c] = [edge[i], edge[i + 1]]
    m.face([at(c[0], c[1], 0), at(a[0], a[1], 0), at(a[0], a[1], T), at(c[0], c[1], T)])
  }
  if (q.saddle) {
    // runs back until it meets the roof of the house or its end
    const s = q.saddle
    let d = T
    for (; d < 14; d += 0.2) {
      const h = roofAt(s.u, d)
      if (h === undefined || h > s.v - 0.1) break
    }
    const P = (u: number, v: number, e: number) => at(u, v, e),
      e = Math.max(d, T + 0.3),
      sides: [V2, V2][] = []
    if (s.u > 0.3)
      sides.push([
        [0, s.left],
        [s.u, s.v],
      ])
    if (L - s.u > 0.3)
      sides.push([
        [s.u, s.v],
        [L, s.right],
      ])
    for (const [a, c] of sides) {
      const p = [P(a[0], a[1], T - 0.1), P(c[0], c[1], T - 0.1), P(c[0], c[1], e), P(a[0], a[1], e)]
      m.face(p, look.roof)
      if (fine) hit.face(p, 'plain')
    }
    const tri: V2[] = [
      [0, s.left],
      [L, s.right],
      [s.u, s.v],
    ]
    m.face(tri.map(p => P(p[0], p[1], e)).reverse(), look.wall)
  }
  if (!fine) return
  const stone = look.trim,
    cover = 0.12
  m.paint(stone)
  for (const [a, c, v] of q.flats) {
    const inner = (u: number) =>
        u < 0.02 || u > L - 0.02 || q.flats.some(p => p[2] > v + 0.05 && (Math.abs(p[0] - u) < 0.02 || Math.abs(p[1] - u) < 0.02)),
      by = q.kind === 'triangular' ? 0.05 : 0.07
    slab(m, f, a - (inner(a) ? 0 : by), v, c + (inner(c) ? 0 : by), v + cover, -T - by, by)
    // a hollow under the slab makes the shadow that draws the step
    if (q.kind === 'stepped') f.block(m, a, v - 0.09, c, v, 0, 0.035)
  }
  // where the rain pipe is copper, the slope of a plain gable has a copper verge too
  const [cr, cg] = rgb(look.gutter || '#000000')
  if (q.kind === 'triangular' && cg > cr + 12) m.paint({ mat: 'copper', tint: look.gutter! })
  for (const l of q.rakes) {
    const off = mitres(l, false),
      o = l.map((p, i): V2 => [Math.max(0, Math.min(L, p[0] + off[i][0] * cover)), p[1] + off[i][1] * cover]),
      d1 = 0.06,
      d0 = -T - 0.06
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, c, A, C] = [l[i], l[i + 1], o[i], o[i + 1]],
        p = (x: V2, d: number) => f.at(x[0], x[1], d)
      m.face([p(C, d1), p(A, d1), p(A, d0), p(C, d0)])
      m.face([p(a, d1), p(A, d1), p(C, d1), p(c, d1)])
      m.face([p(c, d0), p(C, d0), p(A, d0), p(a, d0)])
      m.face([p(a, d1), p(c, d1), p(c, 0), p(a, 0)])
      m.face([p(a, -T), p(c, -T), p(c, d0), p(a, d0)])
    }
    const [a, A, c, C] = [l[0], o[0], l[l.length - 1], o[o.length - 1]]
    m.face([f.at(a[0], a[1], d1), f.at(a[0], a[1], d0), f.at(A[0], A[1], d0), f.at(A[0], A[1], d1)])
    m.face([f.at(c[0], c[1], d0), f.at(c[0], c[1], d1), f.at(C[0], C[1], d1), f.at(C[0], C[1], d0)])
  }
  for (const [u, v] of q.eyes) disc(u, v)
  const finial =
    q.kind === 'triangular' ? r.pick(['none', 'none', 'ball']) : r.pick(['none', 'ball', 'obelisk', q.kind === 'curved' ? 'ball' : 'none'])
  if (finial !== 'none')
    for (const [u, v] of q.tips) {
      if (u < 0.12 || u > L - 0.12) continue
      const c = f.at(u, v + cover, -T / 2)
      if (finial === 'ball')
        lathe(
          m,
          c,
          [
            [0.12, 0],
            [0.12, 0.07],
            [0.055, 0.1],
            [0.05, 0.16],
            [0.12, 0.22],
            [0.155, 0.32],
            [0.12, 0.42],
            [0.001, 0.47],
          ],
          9,
          stone,
        )
      else
        lathe(
          m,
          c,
          [
            [0.17, 0],
            [0.17, 0.12],
            [0.12, 0.14],
            [0.11, 0.2],
            [0.001, 0.95],
          ],
          4,
          stone,
          Math.PI / 4 + Math.atan2(f.t[1], f.t[0]),
          Math.PI * 2.25 + Math.atan2(f.t[1], f.t[0]),
        )
    }
  /** The round eye of a volute, lying on the front. */
  function disc(u: number, v: number) {
    for (const [R, d] of [
      [0.27, 0.05],
      [0.13, 0.09],
    ]) {
      const n = 12,
        l = Array.from({ length: n }, (_, i): V2 => [u + Math.cos((i / n) * Math.PI * 2) * R, v + Math.sin((i / n) * Math.PI * 2) * R])
      if (l.some(p => p[0] < 0 || p[0] > L || p[1] > over(q.line, p[0], p[0]) - 0.02)) return
      m.face(
        l.map(p => f.at(p[0], p[1], d)),
        stone,
      )
      l.forEach((a, i) => {
        const c = l[(i + 1) % n]
        m.face([f.at(a[0], a[1], 0), f.at(c[0], c[1], 0), f.at(c[0], c[1], d), f.at(a[0], a[1], d)])
      })
    }
  }
}
/** String courses in the gable, as wide as it is at that height, and the rain pipe that comes down between two houses. */
export function dressGable(w: Wall, q: Gable, look: Look, levels: number[], eave: number, ground: number, k: Kit, r: Random) {
  const { m } = k,
    { f, L } = w
  m.solid = false
  if (look.course === 'all')
    for (const z of levels) {
      if (z < eave - 0.4 || z > Math.max(...q.line.map(p => p[1])) - 1.4) continue
      // from under the top outwards; the top need not stand in the middle
      const [mid] = q.line.reduce((p, e) => (e[1] > p[1] ? e : p))
      let a = mid,
        c = mid
      while (a > 0 && over(q.line, a - 0.05, a) > z + 0.15) a = Math.max(0, a - 0.05)
      while (c < L && over(q.line, c, c + 0.05) > z + 0.15) c = Math.min(L, c + 0.05)
      if (c - a < 1.2) continue
      const A = f.at(a, 0),
        C = f.at(c, 0)
      sweep(
        m,
        [
          [A[0], A[1]],
          [C[0], C[1]],
        ],
        [
          [0, -0.1],
          [0.05, -0.06],
          [0.05, 0.02],
          [0.08, 0.05],
          [0.08, 0.09],
          [0, 0.12],
        ],
        f.o[2] + z - 0.1,
        look.trim,
      )
    }
  if (look.gutter && r.chance(0.75)) {
    const u = 0.2,
      v = over(w.roof!, 0, 0.3) - 0.25,
      metal: Paint = { mat: 'metal', tint: look.gutter }
    // on the right half of a shared gable the left edge is its middle, and no gutter ends there
    if (v - ground < 3 || over(q.line, 0, 0.3) > over(q.line, L - 0.3, L) + 1) return
    f.block(m, u - 0.12, v - 0.05, u + 0.12, v + 0.22, 0, 0.22, metal)
    tube(m, [f.at(u, v, 0.13), f.at(u, ground + 0.02, 0.13)], 0.05, 7, metal)
  }
}
