// The great portal on Rothenburg: two storeys high and open to the street, with the passage leaving through its left
// side, a glass wall over the doors, and a white lamp as tall as a man. Beside it the shop at the corner.
import { Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe } from '../../../../../kit/shapes.ts'
import { LINTEL, PORTAL } from './arkaden-front.ts'
import { cornerShop, hall, skins } from './arkaden-laden.ts'
import { BLACK, DARKGLASS, INNER, LOOK, LOW, SLAB, slabs, STONE, WHITE } from './arkaden-teile.ts'
import { shine } from './markt-laden.ts'
import { sheet } from './rothenburg-plan.ts'

/** The glass wall over the entrance, and the doors below and behind it. */
const [GLASS, DOORS] = [4.3, 6.25]

export function portal(out: Part, fine: boolean) {
  const [x0, x1, top] = PORTAL,
    m = out.m,
    left = sheet([x0, 0], [x0, DOORS], 0).f,
    right = sheet([x1, DOORS], [x1, 0], 0).f
  // sides: courses of stone above, tall slabs below; on the left the passage goes on behind the first pier
  // the sides run on a little behind the glass, or the sky shines through the corner
  left.panel(m, 0, LINTEL, GLASS + 0.3, top, 0, STONE)
  right.panel(m, DOORS - GLASS - 0.3, LINTEL, DOORS, top, 0, STONE)
  slabs(m, left, 0, 0.6, LOW, LINTEL, 3, fine)
  slabs(m, left, 3.83, DOORS, LOW, LINTEL, 3, fine)
  slabs(m, right, 0, DOORS, LOW, LINTEL, 3, fine)
  // the wall between portal and passage is 64 cm thick
  m.face([[x0 - 0.64, 0.6, LINTEL], [x0 - 0.64, 3.83, LINTEL], [x0, 3.83, LINTEL], [x0, 0.6, LINTEL]], SLAB) // prettier-ignore
  m.face([[x0 - 0.64, 3.83, LINTEL], [x0 - 0.64, 0.6, LINTEL], [x0 - 0.64, 0.6, 4.17], [x0 - 0.64, 3.83, 4.17]], STONE) // prettier-ignore
  // ceilings: a strip of stone at the edge, then white with a line round it
  const over = new Part()
  over.m.face([[x0, 0, top], [x0, 0.6, top], [x1, 0.6, top], [x1, 0, top]], SLAB) // prettier-ignore
  over.m.face([[x0, 0.6, top], [x0, GLASS + 0.3, top], [x1, GLASS + 0.3, top], [x1, 0.6, top]], WHITE) // prettier-ignore
  over.m.face([[x0 - 0.3, GLASS, LINTEL], [x0 - 0.3, DOORS + 0.2, LINTEL], [x1 + 0.3, DOORS + 0.2, LINTEL], [x1 + 0.3, GLASS, LINTEL]], WHITE) // prettier-ignore
  out.put(shine(over, 0, 0.5), [0, 0, 0])
  const up = new Face([0, GLASS, 0], [0, -1, 0]),
    door = new Face([0, DOORS, 0], [0, -1, 0]),
    /** Edges of the three fields of glass. */ fields: V2[] = [[57.25, 59], [59.35, 61.16], [61.51, 63.26]] // prettier-ignore
  up.panel(m, x0, LINTEL, x1, top, -0.12, INNER)
  for (const [i, [a, b]] of fields.entries())
    out.panes.add(up, a, 4.55, b, 9.05, -0.1, { ...LOOK, w: b - a, h: 4.5, fw: 0.03, room: 'hall' }, 0.2 + i * 0.27)
  out.hit.face([up.at(x0, LINTEL), up.at(x1, LINTEL), up.at(x1, top), up.at(x0, top)])
  out.hit.face([door.at(x0, LOW), door.at(x1, LOW), door.at(x1, LINTEL), door.at(x0, LINTEL)])
  out.hit.face([left.at(3.83, LOW), left.at(DOORS, LOW), left.at(DOORS, LINTEL), left.at(3.83, LINTEL)])
  out.hit.face([right.at(0, LOW), right.at(DOORS, LOW), right.at(DOORS, top), right.at(0, top)])
  if (!fine) {
    door.panel(m, x0, LOW, x1, LINTEL, 0, INNER)
    out.panes.add(door, x0 + 0.3, 0.1, x1 - 0.3, 3.7, 0.03, { ...LOOK, w: 3, h: 3, fw: 0.06, sashes: 2, room: 'hall' }, 0.4)
    return
  }
  // frames of the glass wall
  const bars: V2[] = [
    [x0 + 0.02, 57.25],
    [59, 59.35],
    [61.16, 61.51],
    [63.26, x1 - 0.02],
  ]
  for (const [a, b] of bars) up.block(m, a, 4.55, b, 9.05, -0.12, 0.06, BLACK)
  up.block(m, x0 + 0.02, LINTEL, x1 - 0.02, 4.55, -0.12, 0.08, BLACK)
  up.block(m, x0 + 0.02, 9.05, x1 - 0.02, top - 0.01, -0.12, 0.06, BLACK)
  // the line in the ceiling
  const [a, b, c, d, z] = [x0 + 0.62, 1.2, x1 - 0.62, GLASS - 0.62, top - 0.008]
  for (const [q0, w0, q1, w1] of [[a, b, c, b + 0.03], [a, d - 0.03, c, d], [a, b, a + 0.03, d], [c - 0.03, b, c, d]]) m.face([[q0, w0, z], [q0, w1, z], [q1, w1, z], [q1, w0, z]], { mat: 'plaster', tint: '#8f8c85' }) // prettier-ignore
  // the doors: a black frame, the two middle leaves stand open
  const T = 2.62,
    marks = [x0, x0 + 1.75, x0 + 3.455, x1 - 1.75, x1]
  door.block(m, x0, 3.72, x1, LINTEL, -0.06, 0.06, BLACK)
  door.block(m, x0, T, x1, T + 0.14, -0.06, 0.09, BLACK)
  for (const u of marks.filter((_, i) => i !== 2))
    door.block(m, Math.max(x0, u - 0.06), LOW, Math.min(x1, u + 0.06), 3.72, -0.06, 0.06, BLACK)
  door.panel(m, x0, T + 0.14, x1, 3.72, 0, DARKGLASS)
  for (const i of [0, 3]) out.clear.face([door.at(marks[i] + 0.06, 0.05), door.at(marks[i + 1] - 0.06, 0.05), door.at(marks[i + 1] - 0.06, T), door.at(marks[i] + 0.06, T)], 'plain') // prettier-ignore
  for (const [u0, u1] of [
    [marks[1] + 0.06, marks[1] + 0.75],
    [marks[3] - 0.75, marks[3] - 0.06],
  ]) {
    // leaves pushed to the side
    for (const u of [u0, u1 - 0.06]) door.block(m, u, 0.03, u + 0.06, T, -0.1, -0.04, BLACK)
    door.block(m, u0 + 0.06, 0.03, u1 - 0.06, 0.12, -0.1, -0.04, BLACK)
    out.clear.face(
      [door.at(u0 + 0.06, 0.12, -0.07), door.at(u1 - 0.06, 0.12, -0.07), door.at(u1 - 0.06, T, -0.07), door.at(u0 + 0.06, T, -0.07)],
      'plain',
    )
  }
  const room = hall(x1 - x0 - 0.1, 13, 3.3)
  out.put(room, [x0 + 0.05, DOORS + 0.12, 0])
  skins(m, [[x0 - 0.2, DOORS - 0.1], [x1 + 0.2, DOORS - 0.1], [x1 + 0.2, DOORS + 13.4], [x0 - 0.2, DOORS + 13.4]], 3.35) // prettier-ignore
  // the lamp: a white cylinder between two black caps on a rod
  const at: V3 = [60.1, 2.4, 0]
  lathe(
    m,
    at,
    [
      [0.275, 5.72],
      [0.275, 7.28],
    ],
    14,
    { mat: 'glow', tint: '#efeee8', k: 0.8 },
  )
  lathe(
    m,
    at,
    [
      [0.001, 5.6],
      [0.29, 5.6],
      [0.29, 5.72],
      [0.27, 5.72],
    ],
    14,
    BLACK,
  )
  lathe(
    m,
    at,
    [
      [0.27, 7.28],
      [0.29, 7.28],
      [0.29, 7.4],
      [0.02, 7.41],
      [0.02, top],
    ],
    14,
    BLACK,
  )
}

/** The shop behind the two windows on Rothenburg and the first two on Königsstraße. `k` turns a place on that front into one of the plan. */
export function corner(out: Part, k: (u: number, d: number) => V2, fine: boolean) {
  if (!fine) return
  const IN = 0.33,
    ring: V2[] = [[63.95, IN], [71.9 - 0.2, IN], k(7.3, IN), k(7.3, 6), [63.95, 9.4]], // prettier-ignore
    out0 = Math.atan2(k(0, 0)[1] - k(0, 1)[1], k(0, 0)[0] - k(0, 1)[0])
  cornerShop(out, ring, [[65.95, IN, -Math.PI / 2], [69.72, IN, -Math.PI / 2], ...[1.965, 5.465].map((u): V3 => [...k(u, IN), out0])], 3.7) // prettier-ignore
}
