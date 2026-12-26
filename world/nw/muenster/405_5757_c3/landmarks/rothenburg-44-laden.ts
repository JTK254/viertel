// The optician's shop of Rothenburg 44: glass in black metal from the passage behind the arches to the corner of the new
// wing, and as much of the rooms behind it as one sees from the pavement. Name and goods are made up.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'
import { flat } from './rothenburg-44-teile.ts'

export const FRAME: Paint = { mat: 'metal', tint: '#26282a' }
const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  SHEET: Paint = { mat: 'plaster', tint: '#8a857b' },
  LOW = -0.2

/** A pair of glasses lying open: two rims and a bridge. Origin: middle of its lower edge. */
function glassesOf(tint: string): Part {
  const out = new Part(),
    m = out.m
  m.paint(paint(tint))
  for (const s of [-1, 1]) {
    const at = (i: number, r: number): V2 => [
      s * 0.034 + Math.cos((i / 6) * Math.PI * 2) * r * 1.15,
      0.028 + Math.sin((i / 6) * Math.PI * 2) * r,
    ]
    for (let i = 0; i < 6; i++) flat(m, [at(i, 0.021), at(i, 0.027), at(i + 1, 0.027), at(i + 1, 0.021)], 0)
    const x = s * 0.061
    m.face([
      [x - 0.003, 0, 0.034],
      [x + 0.003, 0, 0.034],
      [x + 0.003, 0.12, 0.034],
      [x - 0.003, 0.12, 0.034],
    ])
  }
  F.panel(m, -0.012, 0.03, 0.012, 0.035, 0)
  return out
}
/** Room behind a front: u0…u1 wide, `deep` metres, with lit shelves full of glasses along its back, low white tables in the window, or `cubes` small blocks along the glass. `f` is the sheet of the glass. The floor rises a little, as the pavement under the house does. */
export function optician(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  floor: number,
  top: number,
  deep: number,
  tables: number[],
  seed: number,
  cubes = 0,
) {
  const inside = new Part(),
    m = inside.m,
    r = random(`optik${seed}`),
    back = floor + 0.17,
    // the room is built on F and set behind the glass
    b = (u: number, v: number, d: number) => F.at(u, v, -d),
    far = (q: V3) => 0.62 + 0.38 / (1 + Math.max(0, q[1]) * 0.8)
  m.face([b(u0, floor, 0), b(u1, floor, 0), b(u1, back, deep), b(u0, back, deep)], paint('#6d5a45'), [], far)
  m.face([b(u0, top, deep), b(u1, top, deep), b(u1, top, 0), b(u0, top, 0)], paint('#403d39'), [], far)
  m.face([b(u0, floor, deep), b(u1, floor, deep), b(u1, top, deep), b(u0, top, deep)], paint('#544c42'), [], far)
  m.face([b(u0, floor, 0), b(u0, floor, deep), b(u0, top, deep), b(u0, top, 0)], paint('#7a705f'), [], far)
  m.face([b(u1, floor, deep), b(u1, floor, 0), b(u1, top, 0), b(u1, top, deep)], paint('#7a705f'), [], far)
  // fields of shelves: a pale lit back between posts of oak, thin boards, a row of glasses on each
  const n = Math.max(1, Math.round((u1 - u0) / 1.3)),
    lit: V3[][] = [],
    spec = ['#2b2a2c', '#5a3a28', '#30405a', '#7a2f33', '#3f3f42'].map(glassesOf)
  for (let i = 0; i < n; i++) {
    const [a, e] = [u0 + ((u1 - u0) * i) / n + 0.13, u0 + ((u1 - u0) * (i + 1)) / n - 0.13]
    F.panel(m, a, back, e, back + 0.62, -deep + 0.32, paint('#5a4332'))
    m.face(
      [F.at(a, back + 0.62, -deep + 0.32), F.at(e, back + 0.62, -deep + 0.32), F.at(e, back + 0.62, -deep), F.at(a, back + 0.62, -deep)],
      paint('#7a6250'),
    )
    m.face([F.at(a, back + 0.72, -deep + 0.015), F.at(e, back + 0.72, -deep + 0.015), F.at(e, back + 2.3, -deep + 0.015), F.at(a, back + 2.3, -deep + 0.015)], paint('#cfc0a2'), [], q => 0.55 + 0.45 * ((q[2] - back - 0.72) / 1.58)) // prettier-ignore
    for (let k = 0; k < 5; k++) {
      const v = back + 0.78 + k * 0.31
      F.panel(m, a, v - 0.012, e, v + 0.012, -deep + 0.13, paint('#e4d9c2'))
      for (let c = 0; c < 5; c++)
        if (!r.chance(0.14)) {
          const u = a + ((e - a) * (c + 0.5)) / 5
          F.panel(
            m,
            u - 0.062,
            v + 0.014,
            u + 0.062,
            v + 0.055,
            -deep + 0.12,
            paint(r.pick(['#2b2a2c', '#5a3a28', '#34425a', '#7a2f33', '#4a4a4e'])),
          )
        }
    }
    for (const u of [a, e]) F.block(m, u - 0.04, back, u + 0.04, back + 2.5, -deep, -deep + 0.2, paint('#7b5c3e'))
    lit.push([
      F.at(a, back + 2.36, -deep + 0.1),
      F.at(e, back + 2.36, -deep + 0.1),
      F.at(e, back + 2.41, -deep + 0.04),
      F.at(a, back + 2.41, -deep + 0.04),
    ])
  }
  // pale boards that hang from the ceiling at uneven heights
  for (let u = u0 + 0.5; u < u1 - 0.4; u += r.range(0.5, 0.95)) {
    const [v, d, w] = [r.range(top - 0.85, top - 0.55), r.range(0.9, 1.6), r.range(0.1, 0.2)]
    F.panel(m, u - w, v, u + w, v + 0.36, -d, paint(r.pick(['#d8c9a4', '#cdbb90', '#8d8168'])))
  }
  // white tables with a few chosen pairs in the window
  for (const u of tables) {
    for (const [x, w, h] of [
      [-0.42, 0.5, 0.42],
      [0.16, 0.5, 0.66],
    ] as const) {
      box(m, [u + x, 0.5, floor], w, 0.42, h, 0, paint('#d6d2c7'))
      for (const s of [-0.12, 0.12]) {
        box(m, [u + x + s, 0.42, floor + h], 0.15, 0.09, 0.05, 0, paint('#a39d90'))
        inside.put(spec[Math.floor(r() * 5)], [u + x + s, 0.38, floor + h + 0.05])
      }
    }
  }
  for (let i = 0; i < cubes; i++) {
    const [u, h, w] = [u0 + 0.12 + ((u1 - u0 - 0.24) * (i + 0.5)) / cubes, r.pick([0.09, 0.14, 0.2, 0.32, 0.5]), r.range(0.09, 0.17)]
    box(m, [u, r.range(0.24, 0.5), floor + 0.3], w, w, h, 0, paint(r.pick(['#dedad0', '#dedad0', '#d3cbb8', '#b9ae98'])))
    if (h < 0.15) inside.put(spec[i % 5], [u, 0.24, floor + 0.3 + h])
  }
  if (cubes) box(m, [(u0 + u1) / 2, 0.42, floor], u1 - u0, 0.7, 0.3, 0, paint('#c9c0ae'))
  shine(inside, 0, 0.85)
  for (const p of spec) shine(p)
  for (const q of lit) m.face(q, { mat: 'glow', tint: '#ffe9bd', k: 0.95 })
  // rows of small lamps under the ceiling
  for (const d of [0.35, 1.3]) for (let u = u0 + 0.5; u < u1 - 0.2; u += 0.8) m.face([b(u - 0.05, top - 0.01, d + 0.05), b(u + 0.05, top - 0.01, d + 0.05), b(u + 0.05, top - 0.01, d - 0.05), b(u - 0.05, top - 0.01, d - 0.05)], { mat: 'glow', tint: '#fff3da' }) // prettier-ignore
  out.on(f, inside, 0, 0)
  // hidden sheets over and behind the room, which look away from the sun and keep it out
  for (const e of [0.12, 0.32])
    out.m.face(
      [f.at(u0 - e, top + e, -deep - e), f.at(u1 + e, top + e, -deep - e), f.at(u1 + e, top + e, 0), f.at(u0 - e, top + e, 0)],
      SHEET,
    )
  out.m.face(
    [
      f.at(u1 + 0.2, LOW, -deep - 0.15),
      f.at(u0 - 0.2, LOW, -deep - 0.15),
      f.at(u0 - 0.2, top + 0.33, -deep - 0.15),
      f.at(u1 + 0.2, top + 0.33, -deep - 0.15),
    ],
    SHEET,
  )
}
/** Metal frame of a glazed field, with clear glass in it. `rails` are heights of bars across. */
export function field(out: Part, f: Face, u0: number, v0: number, u1: number, v1: number, w = 0.05, rails: number[] = [], d = 0) {
  const m = out.m,
    bar = (a: number, b: number, c: number, e: number) => f.block(m, a, b, c, e, d - 0.05, d + 0.02, FRAME)
  bar(u0, v0, u0 + w, v1)
  bar(u1 - w, v0, u1, v1)
  bar(u0 + w, v1 - w, u1 - w, v1)
  bar(u0 + w, v0, u1 - w, v0 + w)
  for (const v of rails) bar(u0 + w, v - w / 2, u1 - w, v + w / 2)
  out.clear.face(
    [f.at(u0 + w, v0 + w, d - 0.02), f.at(u1 - w, v0 + w, d - 0.02), f.at(u1 - w, v1 - w, d - 0.02), f.at(u0 + w, v1 - w, d - 0.02)],
    'plain',
  )
}
/** Two leaves of glass with long handles. */
export function leaves(out: Part, f: Face, u0: number, v0: number, u1: number, v1: number) {
  const c = (u0 + u1) / 2
  field(out, f, u0, v0, c - 0.004, v1, 0.06)
  field(out, f, c + 0.004, v0, u1, v1, 0.06)
  for (const s of [-1, 1]) {
    const u = c + s * 0.1
    tube(out.m, [f.at(u, 0.95, 0.02), f.at(u, 0.97, 0.065), f.at(u, 1.55, 0.065), f.at(u, 1.57, 0.02)], 0.012, 5, {
      mat: 'metal',
      tint: '#b9b8b2',
    })
  }
}
