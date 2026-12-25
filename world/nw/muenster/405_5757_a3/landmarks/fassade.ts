// Shared by the landmarks of this block: openings given as they were measured on a photo, hipped roofs over any outline, shed dormers.
import { holeOf, stoneWindow, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { mitres, tube, type Face } from '../../../../../kit/shapes.ts'

/** Left, right, bottom and top of an opening, in metres on its wall. */
export type Span = [u0: number, u1: number, v0: number, v1: number]
const r2 = (v: number) => Math.round(v * 100) / 100

/** Makes windows by size and keeps them, so that a hundred alike are stored once. */
export function windows(fine: boolean, look: StoneWindow) {
  const made = new Map<string, Part>()
  return ([u0, u1, v0, v1]: Span, more: StoneWindow = {}): Opening => {
    const w = r2(u1 - u0),
      h = r2(v1 - v0),
      key = JSON.stringify([w, h, more])
    let part = made.get(key)
    if (!part) made.set(key, (part = stoneWindow({ ...look, ...more, w, h }, fine)))
    return { u: (u0 + u1) / 2, v: v0, part, ring: holeOf(w, h, more.arch ?? look.arch ?? 0) }
  }
}
/** Every axis on every floor. */
export const grid = (axes: readonly V2[], floors: readonly V2[]): Span[] =>
  floors.flatMap(([v0, v1]) => axes.map(([u0, u1]): Span => [u0, u1, v0, v1]))
/** n axes of width w, the first and the last one centred on a and b. */
export const axes = (n: number, a: number, b: number, w: number): V2[] =>
  Array.from({ length: n }, (_, i) => {
    const c = n > 1 ? a + ((b - a) * i) / (n - 1) : (a + b) / 2
    return [c - w / 2, c + w / 2]
  })

/** An outline (counter-clockwise) moved outwards by d and lifted to z. */
export function ring(outline: readonly V2[], d: number, z: number): V3[] {
  const o = mitres(outline, true)
  return outline.map((p, i) => [p[0] + o[i][0] * d, p[1] + o[i][1] * d, z])
}
/** Roof planes between an eave and the point of the ridge that belongs to each of its corners. */
export function hips(m: Mesh, eave: readonly V3[], top: readonly V3[], p: Paint, skip: readonly number[] = []) {
  for (let i = 0; i < eave.length; i++) {
    if (skip.includes(i)) continue
    const j = (i + 1) % eave.length
    m.face([eave[i], eave[j], top[j]], p)
    if (top[i].some((v, k) => Math.abs(v - top[j][k]) > 0.01)) m.face([eave[i], top[j], top[i]], p)
  }
}
/** Rounded tiles along ridges and hips. */
export const ridge = (m: Mesh, path: readonly V3[], p: Paint, r = 0.1) => tube(m, path, r, 7, p)
/** A rain pipe on a wall. */
export const pipe = (m: Mesh, f: Face, u: number, v0: number, v1: number, p: Paint, r = 0.055) =>
  tube(m, [f.at(u, v0, r + 0.03), f.at(u, v1, r + 0.03)], r, 7, p)

export type Dormer = {
  /** On the wall below: left, right, bottom and top of the front. */ span: Span
  /** How far the front stands behind the wall. */ back: number
  /** Height of the main roof, metres behind the wall. */ roof: (d: number) => number
  /** Rise of the dormer's own roof per metre. */ rise: number
  openings: Opening[]
  front: Paint
  cheek: Paint
  top: Paint
  edge: Paint
  over?: number
}
/** A broad dormer with a roof of its own that runs back into the main roof. */
export function shed(out: Part, f: Face, o: Dormer, fine: boolean) {
  const m = out.m,
    [u0, u1, v0, v1] = o.span,
    b = o.back,
    over = o.over ?? 0.22
  let end = b
  while (o.roof(end) < v1 + o.rise * (end - b) && end < b + 7) end += 0.05
  const v2 = v1 + o.rise * (end - b),
    holes = fine ? o.openings.map(h => h.ring(f, h.u, h.v).map((q): V3 => [q[0] - f.n[0] * b, q[1] - f.n[1] * b, q[2]])) : []
  m.face([f.at(u0, v0, -b), f.at(u1, v0, -b), f.at(u1, v1, -b), f.at(u0, v1, -b)], o.front, holes)
  for (const h of o.openings) out.on(f, h.part, h.u, h.v, -b)
  const low = Math.min(v0, o.roof(b))
  m.face([f.at(u0, low, -b), f.at(u0, v1, -b), f.at(u0, v2, -end)], o.cheek)
  m.face([f.at(u1, low, -b), f.at(u1, v2, -end), f.at(u1, v1, -b)], o.cheek)
  const e = v1 - o.rise * over,
    a: V3[] = [
      f.at(u0 - over / 2, e, over - b),
      f.at(u1 + over / 2, e, over - b),
      f.at(u1 + over / 2, v2, -end),
      f.at(u0 - over / 2, v2, -end),
    ],
    up = (p: V3): V3 => [p[0], p[1], p[2] + 0.12]
  m.face(a.map(up), o.top)
  m.face([a[0], a[1], up(a[1]), up(a[0])], o.edge)
  if (!fine) return
  m.face([a[1], a[2], up(a[2]), up(a[1])], o.edge)
  m.face([a[3], a[0], up(a[0]), up(a[3])], o.edge)
  m.face([a[0], f.at(u0 - over / 2, v1, -b), f.at(u1 + over / 2, v1, -b), a[1]], o.edge)
  tube(m, [up(a[0]), up(a[1])], 0.055, 6, o.edge, true)
}
