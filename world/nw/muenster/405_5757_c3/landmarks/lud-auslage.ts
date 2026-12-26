// Shop windows one can look into: a shallow lit room behind clear glass, with clothes on dress forms or bags on shelves.
// No photo shows what stands in these windows; the goods are made up.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { Face, random } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'

const paint = (tint: string) => ({ mat: 'paint', tint }) satisfies Paint,
  CLOTH = ['#33425c', '#8f4338', '#c2a878', '#55654f', '#d8cfc0', '#6a5672', '#4a4a4f'],
  LEATHER = ['#7a4c2b', '#96623a', '#4a352a', '#85352f', '#3b566b', '#b98f5d'],
  WOOD = paint('#96765a'),
  STEEL = paint('#8d9092'),
  FRAME: Paint = { mat: 'paint', tint: '#3a3633' }

/** A skin of `n` sides around rings of [height, half width, half depth, shift to the side]; `fold` pleats the lowest ring. */
function loft(m: Mesh, at: V3, rings: number[][], n: number, p: Paint, fold = 0) {
  const q = rings.map(([z, a, b, s = 0], i) =>
    Array.from({ length: n }, (_, j): V3 => {
      const t = (2 * Math.PI * j) / n,
        k = i ? 1 : 1 + (j % 2 ? -fold : fold)
      return [at[0] + s + Math.cos(t) * a * k, at[1] + Math.sin(t) * b * k, at[2] + z]
    }),
  )
  for (let i = 0; i + 1 < q.length; i++)
    for (let j = 0; j < n; j++) m.face([q[i][j], q[i][(j + 1) % n], q[i + 1][(j + 1) % n], q[i + 1][j]], p)
  m.face(q[q.length - 1], p)
}
/** A dress or a coat on a form: round foot, pole, cloth, wooden neck. */
function form(m: Mesh, at: V3, coat: boolean, tint: string, second: string) {
  const c = paint(tint)
  loft(m, at, [[0, 0.17, 0.17], [0.03, 0.15, 0.15]], 8, STEEL) // prettier-ignore
  loft(m, at, [[0.03, 0.02, 0.02], [0.6, 0.02, 0.02]], 4, STEEL) // prettier-ignore
  if (coat) loft(m, at, [[0.5, 0.25, 0.18], [0.85, 0.205, 0.15], [1.06, 0.16, 0.12], [1.28, 0.2, 0.135], [1.42, 0.205, 0.09], [1.49, 0.08, 0.07]], 10, c, 0.05) // prettier-ignore
  else loft(m, at, [[0.48, 0.28, 0.23], [0.8, 0.2, 0.155], [1.03, 0.13, 0.1], [1.24, 0.17, 0.125], [1.38, 0.18, 0.085], [1.45, 0.07, 0.06]], 10, c, 0.09) // prettier-ignore
  loft(m, at, [[1.03, 0.14, 0.11], [1.08, 0.14, 0.11]], 10, paint(second)) // prettier-ignore
  loft(m, at, [[1.44, 0.056, 0.056], [1.57, 0.05, 0.05]], 6, WOOD) // prettier-ignore
  if (coat) for (const s of [-1, 1]) loft(m, at, [[0.84, 0.045, 0.05, s * 0.275], [1.12, 0.055, 0.062, s * 0.25], [1.42, 0.05, 0.06, s * 0.17]], 6, c) // prettier-ignore
}
/** A satchel on a shelf: body, flap, two straps, handle. */
function bag(m: Mesh, f: Face, u: number, v: number, d: number, w: number, h: number, tint: string) {
  const c = paint(tint)
  f.block(m, u - w / 2, v, u + w / 2, v + h, d - 0.14, d, c)
  f.panel(m, u - w / 2 - 0.005, v + h * 0.38, u + w / 2 + 0.005, v + h + 0.003, d + 0.008, { ...c, k: 0.82 })
  for (const s of [-1, 1]) f.panel(m, u + s * w * 0.27 - 0.018, v + h * 0.2, u + s * w * 0.27 + 0.018, v + h, d + 0.014, { ...c, k: 0.55 })
  const arc = [0, 1, 2, 3, 4].map(i => Math.PI - (i * Math.PI) / 4)
  for (let i = 0; i < 4; i++) {
    const [a, b] = [arc[i], arc[i + 1]],
      p = (t: number, r: number) => f.at(u + Math.cos(t) * r, v + h + Math.sin(t) * r * 0.9, d - 0.07)
    m.face([p(a, 0.085), p(a, 0.06), p(b, 0.06), p(b, 0.085)], { ...c, k: 0.7 })
  }
}

/** A shop window of `w` × `h` with its room; the frame lies in y = 0 with the lower left corner in the origin. */
export function display(w: number, h: number, goods: 'clothes' | 'bags', name: string, sashes = 2, deep = 1.25): Part {
  const out = new Part(),
    room = new Part(),
    m = room.m,
    r = random(name),
    f = new Face([0, 0, 0], [0, -1, 0]),
    back = new Face([0, deep, 0], [0, -1, 0]),
    wall = paint(r.pick(['#cfc8bb', '#c9c5bf', '#bcb7ad']))
  for (let i = 0; i <= sashes; i++) {
    const a = i === 0 ? 0 : i === sashes ? w - 0.06 : (w * i) / sashes - 0.025
    f.block(out.m, a, 0, a + (i % sashes ? 0.05 : 0.06), h, -0.05, 0.02, FRAME)
  }
  for (const v of [0, h - 0.07]) f.block(out.m, 0.06, v, w - 0.06, v + 0.07, -0.05, 0.01, FRAME)
  out.clear.face([f.at(0.05, 0.05, -0.02), f.at(w - 0.05, 0.05, -0.02), f.at(w - 0.05, h - 0.05, -0.02), f.at(0.05, h - 0.05, -0.02)], 'plain') // prettier-ignore
  // the room: raised floor, back wall with a coloured field, sides, ceiling with three lamps
  m.face([[0, 0, 0.05], [w, 0, 0.05], [w, deep, 0.05], [0, deep, 0.05]], WOOD) // prettier-ignore
  back.panel(m, 0, 0, w, h, 0, wall)
  m.face(
    (
      [
        [0, deep, 0],
        [0, 0, 0],
        [0, 0, h],
        [0, 0.06, h + 0.05],
        [0, deep, h + 0.05],
      ] as V3[]
    ).reverse(),
    { ...wall, k: 0.8 },
  )
  m.face(
    [
      [w, deep, 0],
      [w, 0, 0],
      [w, 0, h],
      [w, 0.06, h + 0.05],
      [w, deep, h + 0.05],
    ] as V3[],
    { ...wall, k: 0.8 },
  )
  m.face(
    [
      [0, 0, h],
      [-0.05, 0.06, h],
      [-0.05, deep + 0.05, h],
      [w + 0.05, deep + 0.05, h],
      [w + 0.05, 0.06, h],
      [w, 0, h],
    ] as V3[],
    paint('#a8a49b'),
  )
  // hidden skins over the ceiling: the sun would otherwise shine on the first hand's breadth of the walls below it
  for (const e of [0.15, 0.35])
    m.face(
      [
        [-0.1, 0.07, h + e],
        [-0.1, deep + 0.1, h + e],
        [w + 0.1, deep + 0.1, h + e],
        [w + 0.1, 0.07, h + e],
      ] as V3[],
      FRAME,
    )
  for (const t of [0.18, 0.5, 0.82]) m.face([[w * t - 0.16, 0.5, h - 0.02], [w * t - 0.16, 0.82, h - 0.02], [w * t + 0.16, 0.82, h - 0.02], [w * t + 0.16, 0.5, h - 0.02]] as V3[], { mat: 'glow', tint: '#ffe9c4' }) // prettier-ignore
  if (goods === 'bags') {
    for (const v of [0.55, 1.12, 1.69]) {
      back.block(m, 0.12, v - 0.04, w - 0.12, v, 0.01, 0.42, WOOD)
      for (let u = 0.4; u < w - 0.25; u += r.range(0.46, 0.6))
        bag(m, back, u, v, 0.34, r.range(0.3, 0.38), r.range(0.24, 0.3), r.pick(LEATHER))
    }
  } else {
    const n = Math.max(2, Math.round(w / 1.3)),
      gap = w / n,
      table = Math.floor(r() * n)
    back.panel(m, w * 0.12, 0.35, w * 0.88, h - 0.55, 0.012, { ...paint(r.pick(['#a9b0ab', '#b9a994', '#9da7b3'])), k: 1 })
    f.block(m, 0.15, 0.05, w - 0.15, 0.17, -0.95, -0.25, paint('#7a6a58'))
    for (let i = 0; i < n; i++) {
      const u = gap * (i + 0.5)
      if (n > 2 && i === table) {
        f.block(m, u - 0.42, 0.17, u + 0.42, 0.72, -0.8, -0.4, paint('#5a4d42'))
        for (const s of [-1, 0, 1])
          f.block(m, u + s * 0.26 - 0.1, 0.72, u + s * 0.26 + 0.1, 0.72 + r.range(0.06, 0.18), -0.74, -0.46, paint(r.pick(CLOTH)))
      } else form(m, [u + r.range(-0.08, 0.08), 0.62, 0.17], r() < 0.5, r.pick(CLOTH), r.pick(CLOTH))
    }
  }
  return out.put(shine(room), [0, 0, 0])
}
