// Pieces of the bank house Domplatz 41 that stand in many places: the pillars and beams, the rails with their gilt
// sleeves, the tall grilles of the ground floor. Sizes from the photos of 2020 and 2014, straightened on the front.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { lathe, type Face } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { F } from './markt-parts.ts'

/** Smooth slabs of sandstone, grey with a little pink. */
export const STONE: Paint = { mat: 'plaster', tint: '#b9ad9d' },
  JOINT: Paint = { mat: 'plaster', tint: '#8a8074' },
  /** Thin dark sheet on every beam. */ PLATE: Paint = { mat: 'metal', tint: '#4c4543' },
  IRON: Paint = { mat: 'paint', tint: '#30333a' },
  GILT: Paint = { mat: 'metal', tint: '#c89a42' },
  ANTHRACITE: Paint = { mat: 'paint', tint: '#454852' },
  GRANITE: Paint = { mat: 'plaster', tint: '#5c5d5f' },
  BRICK: Paint = { mat: 'brick', tint: '#5b4640' },
  SHEET: Paint = { mat: 'plaster', tint: '#8a857b' },
  /** The big single panes with pale curtains. */ GLASS: WindowLook = {
    w: 1.43,
    h: 2.8,
    sill: 0,
    sashes: 1,
    transom: 0,
    bars: [1, 1],
    frame: '#3b4145',
    fw: 0.085,
    deep: 0.39,
    arch: 0,
    room: 'home',
  }

/** Width of the pillars at the corners and between the windows, and how far the windows stand behind them. */
export const CORNER = 0.44,
  POST = 0.295,
  DEEP = 0.39
/** Heights over the pavement of Domplatz: for each storey the lower and upper edge of the openings and the top of the beam. */
export const STOREYS = [
  { z0: 0.615, z1: 3.43, beam: 3.975, plate: 4.015, back: 0 },
  { z0: 4.015, z1: 6.84, beam: 7.395, plate: 7.43, back: 0.022 },
  { z0: 7.43, z1: 10.685, beam: 11.245, plate: 11.25, back: 0.022 },
] as const

/** Left and right edge of the n openings of a front. */
export const bays = (L: number, n: number): V2[] => {
  const w = (L - 2 * CORNER - (n - 1) * POST) / n
  return Array.from({ length: n }, (_, i): V2 => [CORNER + i * (w + POST), CORNER + i * (w + POST) + w])
}
/** An upright bar with its edge to the front, like the real ones: two faces are enough. */
export function edge(m: Mesh, u: number, v0: number, v1: number, d: number, r: number, cap = false) {
  m.face([F.at(u - r, v0, d), F.at(u, v0, d + r), F.at(u, v1, d + r), F.at(u - r, v1, d)])
  m.face([F.at(u, v0, d + r), F.at(u + r, v0, d), F.at(u + r, v1, d), F.at(u, v1, d + r)])
  if (cap) m.face([F.at(u - r, v1, d), F.at(u, v1, d + r), F.at(u + r, v1, d)])
}
/** A rail that runs across: its front, and its upper or lower side, whichever one can see. */
export function rail(
  m: Mesh,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  d0: number,
  d1: number,
  top = true,
  under = false,
  f: Face = F,
) {
  f.panel(m, u0, v0, u1, v1, d1)
  if (top) m.face([f.at(u0, v1, d1), f.at(u1, v1, d1), f.at(u1, v1, d0), f.at(u0, v1, d0)])
  if (under) m.face([f.at(u0, v0, d0), f.at(u1, v0, d0), f.at(u1, v0, d1), f.at(u0, v0, d1)])
}
const PITCH = 0.19,
  SEVEN = [-3, -2, -1, 0, 1, 2, 3].map(i => i * PITCH)
/** Rail before a window of the upper storeys. Its origin is the middle of the sill. `flat`: high up, where nobody sees the edges. */
export function railing(w: number, flat: boolean): Part {
  const p = new Part(),
    m = p.m,
    d = -0.13,
    h = w / 2
  m.paint(IRON)
  rail(m, -h, 0.695, h, 0.77, d - 0.03, d + 0.035, true, true)
  rail(m, -h, 0.05, h, 0.095, d - 0.03, d + 0.02)
  for (const u of SEVEN) flat ? F.panel(m, u - 0.013, 0.09, u + 0.013, 0.7, d) : edge(m, u, 0.09, 0.7, d - 0.01, 0.014)
  m.paint(GILT)
  for (const u of SEVEN)
    for (const [a, b] of [[0.57, 0.69], [0.425, 0.545]] as const) flat ? F.panel(m, u - 0.03, a, u + 0.03, b, d + 0.012) : edge(m, u, a, b, d - 0.01, 0.031) // prettier-ignore
  return p
}
/** Grille before a window of the ground floor, with sleeves, balls and two cross bars. Its origin is the middle of the opening at the height of the pavement. */
export function grille(w: number): Part {
  const p = new Part(),
    m = p.m,
    d = -0.17,
    h = w / 2
  m.paint(IRON)
  rail(m, -h, 0.63, h, 0.7, d - 0.03, d + 0.012)
  rail(m, -h, 1.1, h, 1.17, d - 0.05, d - 0.022)
  rail(m, -h, 2.7, h, 2.77, d - 0.05, d - 0.022, false, true)
  rail(m, -h, 3.345, h, 3.43, d - 0.03, d + 0.012, false, true)
  for (const u of SEVEN) edge(m, u, 0.7, 3.35, d - 0.02, 0.023)
  m.paint(GILT)
  for (const u of SEVEN) {
    edge(m, u, 2.855, 2.985, d - 0.02, 0.036, true)
    edge(m, u, 1.17, 1.285, d - 0.02, 0.034, true)
    edge(m, u, 0.98, 1.095, d - 0.02, 0.034, true)
    lathe(m, F.at(u, 2.82, d - 0.005), [[0.022, -0.05], [0.047, -0.004], [0.03, 0.036]], 3, GILT, -Math.PI, 0) // prettier-ignore
  }
  return p
}
/** Upright piece of a pillar: its front and the sides back to the window. */
export function post(m: Mesh, f: Face, a: number, b: number, z0: number, z1: number, d: number, left = true, right = true, deep = DEEP) {
  f.panel(m, a, z0, b, z1, d)
  if (left) m.face([f.at(a, z0, -deep), f.at(a, z0, d), f.at(a, z1, d), f.at(a, z1, -deep)])
  if (right) m.face([f.at(b, z0, d), f.at(b, z0, -deep), f.at(b, z1, -deep), f.at(b, z1, d)])
}
/** Beam over the openings, from u0 to u1, with its dark sheet on top. `over`: how far the sheet runs past the left and right end. */
export function beam(m: Mesh, f: Face, u0: number, u1: number, z0: number, z1: number, plate: number, over: V2 = [0, 0], deep = DEEP) {
  rail(m, u0, z0, u1, z1, -deep, 0, false, true, f)
  if (plate <= z1 + 0.01) return
  m.paint(PLATE)
  const [a, b] = [u0 - over[0], u1 + over[1]]
  rail(m, a, z1, b, plate, -deep, 0.026, true, true, f)
}
/** Hidden faces inside the house that look away from the outside: only faces that look away from the sun throw a shadow. */
export const skin = (m: Mesh, f: Face, u0: number, u1: number, z0: number, z1: number, d: number) =>
  m.face([f.at(u1, z0, -d), f.at(u0, z0, -d), f.at(u0, z1, -d), f.at(u1, z1, -d)], SHEET)
/** Hidden floor: one face looks down for the shadow, its twin just above looks up for the light of the sky. */
export function floor(m: Mesh, ring: V2[], z: number) {
  const at = (h: number) => ring.map((q): V3 => [q[0], q[1], h])
  m.face(at(z).reverse(), SHEET)
  m.face(at(z + 0.05), SHEET)
}
