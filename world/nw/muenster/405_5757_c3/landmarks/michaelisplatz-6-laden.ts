// Displays of the three shops at the Michaelisplatz: a shallow box behind real glass with a few goods in it, lit by the shop
// itself. Everything shows only its front half, because nobody can walk round it. All goods are made up.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'

export type Goods = 'wine' | 'cake' | 'photo'
const flat = (tint: string): Paint => ({ mat: 'plain', tint }),
  half = (m: Mesh, at: V3, profile: V2[], sides: number, tint: string) => lathe(m, at, profile, sides, flat(tint), -Math.PI, 0)

function bottle(m: Mesh, x: number, y: number, z: number, glass: string, paper: string) {
  half(m, [x, y, z], [[0.039, 0], [0.039, 0.19], [0.014, 0.245], [0.014, 0.315]], 4, glass) // prettier-ignore
  m.face([[x - 0.026, y - 0.041, z + 0.05], [x + 0.026, y - 0.041, z + 0.05], [x + 0.026, y - 0.041, z + 0.14], [x - 0.026, y - 0.041, z + 0.14]], flat(paper)) // prettier-ignore
}
function cake(m: Mesh, x: number, y: number, z: number, r: number, foot: number, body: string, top: string) {
  half(m, [x, y, z], [[0.045, 0], [0.02, foot], [r + 0.03, foot + 0.025], [0, foot + 0.031]], 6, '#e9e5dc') // prettier-ignore
  half(
    m,
    [x, y, z + foot + 0.032],
    [
      [r, 0],
      [r, r * 0.68],
      [0, r * 0.72],
    ],
    8,
    body,
  )
  for (let i = 0; i < 3; i++)
    box(m, [x + (i - 1) * r * 0.6, y - r * (i % 2 ? 0.7 : 0.4), z + foot + 0.03 + r * 0.68], 0.035, 0.035, 0.035, i, flat(top))
}
function camera(m: Mesh, x: number, y: number, z: number, turn: number, k = 1) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)],
    at = (u: number, v: number, h: number): V3 => [x + (u * c - v * s) * k, y + (u * s + v * c) * k, z + h * k]
  box(m, at(0, 0, 0), 0.15 * k, 0.05 * k, 0.095 * k, turn, flat('#2b2b2d'))
  box(m, at(0, 0, 0.095), 0.15 * k, 0.05 * k, 0.012 * k, turn, flat('#b4b1aa'))
  box(m, at(0, 0, 0.107), 0.05 * k, 0.045 * k, 0.03 * k, turn, flat('#2b2b2d'))
  tube(m, [at(0, -0.025, 0.05), at(0, -0.095, 0.05)], 0.036 * k, 7, flat('#3a3a3d'))
  tube(m, [at(0, -0.08, 0.05), at(0, -0.086, 0.05)], 0.028 * k, 7, flat('#56687c'), true)
}
/** Framed landscape: frame, white mount and three bands of colour. */
function picture(m: Mesh, x: number, z: number, w: number, h: number, d: number, sky: string, hill: string, field: string) {
  const at = (u0: number, v0: number, u1: number, v1: number, k: number, p: string) =>
    F.panel(m, x + u0 * w, z + v0 * h, x + u1 * w, z + v1 * h, d + k, flat(p))
  at(-0.5, 0, 0.5, 1, 0.012, '#2f2c29')
  at(-0.46, 0.05, 0.46, 0.95, 0.016, '#eeece6')
  at(-0.36, 0.45, 0.36, 0.83, 0.02, sky)
  m.face([[-0.36, 0.45], [0.36, 0.45], [0.36, 0.52], [0.12, 0.62], [-0.08, 0.53], [-0.22, 0.6], [-0.36, 0.55]].map(([u, v]) => F.at(x + u * w, z + v * h, d + 0.024)), flat(hill)) // prettier-ignore
  at(-0.36, 0.17, 0.36, 0.46, 0.028, field)
}
/** Display of w × h metres. Origin: middle of its floor, straight behind the glass; it goes `deep` metres into the house. */
export function display(w: number, h: number, deep: number, goods: Goods, seed: number): Part {
  const p = new Part(),
    m = p.m,
    r = random(seed * 7919 + 13),
    [a, b] = [-w / 2, w / 2],
    [wall, ground, wood] = {
      wine: ['#8f8069', '#7d6247', '#94714a'],
      cake: ['#d9cfbd', '#c9bda6', '#e4ded2'],
      photo: ['#cbc8c0', '#a08b6b', '#dcd9d2'],
    }[goods],
    pick = <T>(l: readonly T[]): T => l[Math.min(l.length - 1, Math.floor(r() * l.length))]
  m.face([[a, 0, 0], [b, 0, 0], [b, deep, 0], [a, deep, 0]], flat(ground)) // prettier-ignore
  m.face([[a, deep, h], [b, deep, h], [b, 0, h], [a, 0, h]], flat('#cfcabf')) // prettier-ignore
  m.face([[a, 0, 0], [a, deep, 0], [a, deep, h], [a, 0, h]], flat(wall)) // prettier-ignore
  m.face([[b, deep, 0], [b, 0, 0], [b, 0, h], [b, deep, h]], flat(wall)) // prettier-ignore
  F.panel(m, a, 0, b, h, -deep, flat(wall))
  if (goods === 'wine') {
    const glass = ['#24362b', '#2b2320', '#39482c', '#7d8a55', '#5b2229'],
      paper = ['#e8e2d2', '#d8c9a2', '#c9d0cf', '#a03a34']
    // boards on the back wall, and one low step for the row in front
    for (const z of [0.98, 1.42]) box(m, [0, deep - 0.11, z], w - 0.24, 0.2, 0.03, 0, flat(wood), true)
    box(m, [0.15, deep - 0.28, 0], w - 0.9, 0.24, 0.2, 0, flat(wood))
    for (const [z, y, n, from, to] of [
      [1.01, deep - 0.12, 9, a + 0.25, b - 0.25],
      [1.45, deep - 0.12, 8, a + 0.3, b - 0.3],
      [0.2, deep - 0.28, 8, a + 0.72, b - 0.42],
    ])
      // prettier-ignore
      for (let i = 0; i < n; i++) if (r() > 0.18) bottle(m, from + ((to - from) * (i + r() * 0.25)) / (n - 0.75), y, z, pick(glass), pick(paper))
    if (seed % 2) half(m, [a + 0.36, 0.33, 0], [[0.2, 0], [0.255, 0.2], [0.255, 0.44], [0.2, 0.64], [0, 0.641]], 8, '#8a5f38') // prettier-ignore
    else for (const [x, z, k] of [[a + 0.36, 0, 0.1], [a + 0.33, 0.21, -0.08], [b - 0.34, 0, 0.12]]) box(m, [x, 0.24, z], 0.5, 0.32, 0.2, k, flat('#b28d5c')) // prettier-ignore
  } else if (goods === 'cake') {
    box(m, [0, deep - 0.16, 0], w - 0.2, 0.3, 0.42, 0, flat(wood))
    box(m, [0, deep - 0.03, 1.2], w - 0.3, 0.05, 0.02, 0, flat('#b48d4c'), true)
    // a curtain hides the shop behind it
    const n = 12
    for (let i = 0; i < n; i++)
      F.panel(
        m,
        a + 0.15 + ((w - 0.3) * i) / n,
        0.45,
        a + 0.15 + ((w - 0.3) * (i + 1)) / n,
        1.2,
        -deep + 0.012,
        flat(i % 2 ? '#efe9dc' : '#ddd5c5'),
      )
    const body = ['#5a3422', '#efe3cc', '#d98f92', '#c99a52', '#f3efe6'],
      top = ['#a8323a', '#f2ecdf', '#4b2b1c', '#d8a640']
    for (const [x, y, z, s, foot] of [[-0.3, 0.74, 0.42, 0.13, 0.13], [0.06, 0.74, 0.42, 0.1, 0.2], [0.34, 0.74, 0.42, 0.13, 0.08], [-0.38, 0.3, 0, 0.12, 0.05], [-0.1, 0.32, 0, 0.14, 0.12], [0.2, 0.3, 0, 0.12, 0.06]]) cake(m, x * w, y * deep, z, s, foot, pick(body), pick(top)) // prettier-ignore
    for (let i = 0; i < 6; i++) box(m, [w * 0.36 + (i % 2) * 0.17, 0.16 + (i % 2) * 0.03, 0.06 * Math.floor(i / 2)], 0.15, 0.1, 0.055, 0.1 * (i - 2), flat(['#7c2f36', '#e6d9bd', '#c6a04e'][i % 3])) // prettier-ignore
  } else {
    const sky = ['#9fb9cf', '#d9b98d', '#bcc6cc', '#87a3bd'],
      hill = ['#5d6f57', '#5b5148', '#6b7787'],
      field = ['#b9a062', '#7e8d5a', '#8fa6b5', '#6d6a66'],
      show = (x: number, z: number, u: number, v: number) => picture(m, x, z, u, v, -deep, pick(sky), pick(hill), pick(field))
    if (seed % 2) {
      show(a + w * 0.3, 0.86, 1.1, 0.8)
      for (const [x, z] of [[0.66, 1.3], [0.85, 1.3], [0.66, 0.84], [0.85, 0.84]]) show(a + w * x, z, 0.42, 0.36) // prettier-ignore
    } else for (const [x, z, u, v] of [[0.2, 0.92, 0.6, 0.78], [0.5, 1.02, 0.86, 0.62], [0.8, 0.92, 0.6, 0.78]]) show(a + w * x, z, u, v) // prettier-ignore
    for (const [x, y, s, z, t] of [
      [0.16, 0.6, 0.34, 0.52, 0.2],
      [0.33, 0.42, 0.3, 0.26, -0.15],
      [0.5, 0.55, 0.34, 0.42, 0.05],
      [0.7, 0.42, 0.3, 0.2, 0.25],
      [0.86, 0.6, 0.34, 0.5, -0.25],
    ]) {
      // prettier-ignore
      box(m, [a + w * x, deep * y, 0], s, s * 0.8, z, 0, flat(wood))
      camera(m, a + w * x, deep * y, z, t, 1 + 0.3 * r())
    }
  }
  // a line of lamps along the front of the ceiling
  for (let i = 0; i < 4; i++) box(m, [a + (w * (i + 0.5)) / 4, 0.14, h - 0.07], 0.07, 0.07, 0.07, 0, flat('#f4f1e8'), true)
  shine(p, 0, 0.9)
  return p
}
