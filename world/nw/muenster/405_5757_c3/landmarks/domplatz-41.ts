// Domplatz 41: the bank house that Cäsar Pinnau built in 1962 at the corner of Michaelisplatz. A grid of smooth sandstone,
// eleven by seven windows, three storeys; dark rails with gilt sleeves before every one of them, and a shallow hipped roof
// of slate. To the north a lower wing with dormers, to the east low roofs with round skylights, to the south a glass porch.
// The survey cuts the house into four wrong pieces under one sloping roof. Outline of the main house from its corners and the
// aerial picture, the grid measured on photos with solved cameras, the ridge from two photos (15.9 m over the pavement).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { compass, lathe, prism, type Face } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { hall, porch } from './domplatz-41-eingang.ts'
import { garden } from './domplatz-41-garten.ts'
import { SITE } from './domplatz-41-plan.ts'
import {
  bays,
  beam,
  BRICK,
  CORNER,
  DEEP,
  floor,
  GILT,
  GLASS,
  GRANITE,
  grille,
  IRON,
  JOINT,
  PLATE,
  post,
  rail,
  railing,
  skin,
  STONE,
  STOREYS,
} from './domplatz-41-teile.ts'
import { F, site } from './markt-parts.ts'
import { sheet, up } from './rothenburg-plan.ts'

const SLATE: Paint = { mat: 'roof-slate', tint: '#5d6266', uv: 1.5 },
  COPPER: Paint = { mat: 'metal', tint: '#7f9490' },
  PALECOPPER: Paint = { mat: 'copper', tint: '#b4cbbf' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#737570' },
  CHEEK: Paint = { mat: 'roof-shingle', tint: '#b4b0a8' }

/** Corners of the main house, counter-clockwise from the north end of the front on Domplatz. */
const A: V2 = [0, 0],
  B: V2 = [19.32, 0.01],
  C: V2 = [19.59, 12.78],
  D: V2 = [-0.05, 12.78],
  EAVE = 11.25,
  RIDGE: [V3, V3] = [[2.45, 6.4, 15.89], [16.7, 6.47, 15.89]], // prettier-ignore
  LOW = 3.95, // the flat roofs behind
  DOWN = -0.9 // below the lowest pavement
const WEST = { f: F, L: 19.32, n: 11 },
  SOUTH = { ...sheet(B, C, 0), n: 7 },
  EAST = sheet(C, D, 0),
  NORTH = sheet(D, A, 0),
  // the wing towards Domplatz 39, two metres back, and its windows
  WING = sheet([-14.76, 2.2], [0, 2.2], 0),
  LIGHTS = [3.03, 6.33, 9.63, 12.93]

type Front = { f: Face; L: number; n: number }
/** One street front: three storeys of pillars and beams. `door`: these openings of the ground floor lead into the hall. */
function street(out: Part, { f, L, n }: Front, door: number[], over: V2) {
  const m = out.m,
    at = bays(L, n),
    w = at[0][1] - at[0][0],
    under = grille(w),
    near = railing(w, false),
    high = railing(w, true)
  STOREYS.forEach((s, k) => {
    m.paint(STONE)
    for (let i = 0; i <= n; i++) {
      if (!k && door.includes(i) && door.includes(i - 1)) continue
      const [a, b] = [i ? at[i - 1][1] : 0, i < n ? at[i][0] : L]
      post(m, f, a, b, s.z0, s.z1, -s.back, i > 0, i < n)
    }
    beam(m, f, 0, L, s.z1, s.beam, s.plate, over)
    // joints: half-way up the pillars, and over some of them in the beam
    m.paint(JOINT)
    const mid = [2.035, 5.435, 9.065][k]
    for (let i = 0; i <= n; i++)
      if (k || !door.includes(i) || !door.includes(i - 1))
        f.panel(m, i ? at[i - 1][1] : 0, mid, i < n ? at[i][0] : L, mid + 0.007, 0.002 - s.back)
    for (let i = 1; i <= n; i += 2) f.panel(m, at[i - 1][1] + 0.14, s.z1, at[i - 1][1] + 0.147, s.beam, 0.002)
    at.forEach(([a, b], i) => {
      if (!k && door.includes(i)) return
      out.panes.add(f, a, s.z0, b, s.z1, -DEEP + 0.004, GLASS, (i * 0.37 + k * 0.21) % 1)
      const c = (a + b) / 2
      if (!k) out.on(f, under, c, 0)
      else if (k > 1 || !door.includes(i))
        out.on(f, k > 1 ? high : near, c, s.plate === STOREYS[2].plate ? STOREYS[1].plate : STOREYS[0].plate)
    })
  })
  // sill and plinth
  const runs: V2[] = door.length ? [[0, at[door[0]][0] - 0.25], [at[door[door.length - 1]][1] - 0.04, L]] : [[0, L]] // prettier-ignore
  for (const [a, b] of runs) {
    m.paint(STONE)
    rail(m, a, 0.565, b, 0.615, -DEEP, 0.012, true, true, f)
    f.panel(m, a, DOWN, b, 0.565, 0, GRANITE)
  }
  f.panel(out.hit, 0, DOWN, L, EAVE, 0)
}

/** The hipped roof with its pale gutter and the snow guards along it. */
function roof(out: Part, fine: boolean) {
  const m = out.m,
    o = 0.07,
    z = EAVE + 0.05,
    [a, b, c, d] = [[A[0] - o, A[1] - o], [B[0] + o, B[1] - o], [C[0] + o, C[1] + o], [D[0] - o, D[1] + o]].map(q => up(q as unknown as V2, z)), // prettier-ignore
    [n, s] = RIDGE
  for (const q of [[a, b, s, n], [b, c, s], [c, d, n, s], [d, a, n]]) m.face(q, SLATE) // prettier-ignore
  if (!fine) return
  for (const { f, L } of [WEST, SOUTH, EAST, NORTH]) {
    m.paint(COPPER)
    rail(m, -o, EAVE, L + o, z + 0.012, -0.1, o + 0.004, true, true, f)
  }
  m.paint(IRON)
  for (const { f, L } of [WEST, SOUTH]) {
    // a lattice right behind the gutter; the south side is steeper, so its foot stands higher there
    const h = z + (f === F ? 0.08 : 0.17),
      n = Math.round((L - 0.9) / 0.15)
    for (const v of [0.02, 0.25]) f.panel(m, 0.45, h + v, L - 0.45, h + v + 0.028, -0.1)
    for (let i = 0; i <= n; i++) f.panel(m, 0.44 + ((L - 0.9) * i) / n, h, 0.462 + ((L - 0.9) * i) / n, h + 0.27, -0.097)
  }
  // a small hatch of sheet metal low on the south slope
  SOUTH.f.block(m, 6.05, z + 0.95, 6.6, z + 1.5, -1.0, -0.42, { mat: 'metal', tint: '#a3aaab' })
  const [p, q] = [RIDGE[1], 0.02]
  for (const t of [0, Math.PI / 2]) {
    const [x, y] = [Math.cos(t) * q, Math.sin(t) * q]
    m.face([[p[0] - x, p[1] - y, p[2]], [p[0] + x, p[1] + y, p[2]], [p[0] + x, p[1] + y, p[2] + 0.6], [p[0] - x, p[1] - y, p[2] + 0.6]]) // prettier-ignore
  }
  // hidden floors, or the sun would shine through the edges of the roof into the windows
  const inside: V2[] = [[0.42, 0.42], [18.9, 0.42], [19.15, 12.6], [0.1, 12.6]] // prettier-ignore
  for (const h of [3.6, 7.0, 10.9])
    floor(
      m,
      h < 4
        ? [
            [0.42, 0.42],
            [14.2, 0.42],
            [14.2, 12.6],
            [0.1, 12.6],
          ]
        : inside,
      h,
    )
  skin(m, SOUTH.f, 0.5, 5.3, 0, 4, 0.8)
  skin(m, SOUTH.f, 9.2, 12.3, 0, 4, 0.8)
  skin(m, SOUTH.f, 0.5, 12.3, 4.1, 11, 0.8)
  skin(m, EAST.f, 0.3, 19.1, 0, 11, 0.4)
}

const TALL: WindowLook = { ...GLASS, w: 1.53, h: 1.86, frame: '#3a3e40', fw: 0.06, deep: 0.28, room: 'office' }
/** The wing towards Domplatz 39: windows and brick by turns between pillars, a steep slope of slate with four square dormers. */
function wing(out: Part, fine: boolean) {
  const m = out.m,
    { f, L } = WING,
    [e, k] = [7.5, 0.82],
    back = 11.4,
    slope = (y: number) => e + (y - 2.12) * k,
    top = slope(5.9)
  STOREYS.slice(0, 2).forEach((s, i) => {
    const z0 = i ? s.z0 : DOWN
    if (fine) {
      m.paint(STONE)
      for (const c of LIGHTS) for (const a of [c - 1.015, c + 0.765]) post(m, f, a, a + 0.25, z0, s.z1, 0, true, true, 0.28)
      beam(m, f, 0, L, s.z1, s.beam, i ? s.beam : s.plate, [0, 0], 0.28)
      let u = 0
      for (const c of [...LIGHTS, L + 1.015]) {
        f.panel(m, u, z0, c - 1.015, s.z1, -0.1, BRICK)
        u = c + 1.015
      }
    } else f.panel(m, 0, z0, L, s.beam, 0, STONE)
    for (const c of LIGHTS) {
      const d = fine ? -0.28 : 0.03
      if (fine && i) out.panes.add(f, c - 0.765, s.z0, c + 0.765, s.z0 + 0.9, d, { ...TALL, h: 0.9 }, c % 1)
      out.panes.add(f, c - 0.765, i ? s.z0 + (fine ? 0.9 : 0) : 0.45, c + 0.765, s.z1, d, TALL, (c * 3.7) % 1)
      if (fine && !i) f.panel(m, c - 0.765, DOWN, c + 0.765, 0.45, -0.26, GRANITE)
    }
  })
  m.paint(COPPER)
  rail(m, 0, 7.4, L, e + 0.012, -0.12, 0.08, true, true, f)
  const [x0, x1] = [-14.76, 0]
  m.face([[x0, 2.12, e], [x1, 2.12, e], [x1, 5.9, top], [x0 + 0.3, 5.9, top]], SLATE) // prettier-ignore
  m.face([[x0 + 0.3, 5.9, top], [x1, 5.9, top], [x1, 8.35, top + 0.12], [x0 + 0.5, 8.35, top + 0.12]], PALECOPPER) // prettier-ignore
  m.face([[x0 + 0.5, 8.35, top + 0.12], [x1, 8.35, top + 0.12], [x1, back, top], [x0 + 0.74, back, top]], GRAVEL) // prettier-ignore
  // gable towards No 39, and the wall over the low roofs
  m.face([[x0 + 0.74, back, DOWN], [x0, 2.2, DOWN], [x0, 2.2, e], [x0 + 0.3, 5.9, top], [x0 + 0.74, back, top]], BRICK) // prettier-ignore
  m.face([[x1, back, DOWN], [x0 + 0.74, back, DOWN], [x0 + 0.74, back, top], [x1, back, top]], { mat: 'brick', tint: '#8a5a48' }) // prettier-ignore
  // dormers, each over its window
  const dormer = new Part(),
    q = dormer.m,
    [w, y0, h] = [0.85, 0.28, 2.5],
    y1 = h / k - 0.05
  F.panel(q, -w, y0 * k, w, h, -y0, { mat: 'metal', tint: '#4b4f52' })
  for (const s of [-1, 1]) {
    const c: V3[] = [[s * w, y0, y0 * k - 0.05], [s * w, y1, h], [s * w, y0, h]] // prettier-ignore
    q.face(s > 0 ? c : c.reverse(), CHEEK)
  }
  if (fine) {
    F.block(q, -w - 0.06, h, w + 0.06, h + 0.09, -y1 - 0.1, -y0 + 0.08, { mat: 'metal', tint: '#6d7472' })
    q.face([F.at(-w, h + 0.095, -y0 - 0.02), F.at(w, h + 0.095, -y0 - 0.02), F.at(w, h + 0.095, -y1 - 0.05), F.at(-w, h + 0.095, -y1 - 0.05)], PALECOPPER) // prettier-ignore
  } else q.face([[-w, y0, h], [w, y0, h], [w, y1, h], [-w, y1, h]], PALECOPPER) // prettier-ignore
  dormer.panes.add(F, -w + 0.12, y0 * k + 0.16, w - 0.12, h - 0.1, -y0 + 0.015, { ...TALL, w: 1.46, h: 2, sashes: 2 }, 0.4, 3)
  for (const c of LIGHTS) out.put(dormer, [x0 + c, 2.12, e])
  if (fine) {
    skin(m, sheet([x1, back], [x0 + 0.8, back], 0).f, 0.2, 13.8, 0, 9.9, 0.4)
    for (const v of [3.6, 6.9]) floor(m, [[x0 + 0.3, 2.6], [x1 - 0.1, 2.6], [x1 - 0.1, 11.2], [x0 + 0.9, 11.2]], v) // prettier-ignore
  }
  prism(out.hit, [[x0, 2.2], [0, 2.2], [0, back], [x0 + 0.74, back]], DOWN, top) // prettier-ignore
}

/** Low roofs over the counter hall, with round skylights, round a small yard. */
const BACK: V2[] = [[19.1, 12.78], [20.3, 18.4], [20.54, 19.55], [12.88, 21.11], [-6.18, 24.95], [-6.51, 23.55], [-12.4, 24.68], [-12.9, 20.25], [-13.07, 20.29], [-13.87, 13.12], [-14.0, 11.4], [0, 11.4], [0, 12.78]] // prettier-ignore
const YARD: V2[] = [[5.6, 12.9], [11.6, 12.9], [11.7, 15.6], [6.0, 16.2]] // prettier-ignore
const DOMES: V2[] = [[186.3, 237], [189.2, 236.5], [192.2, 236], [185.8, 234], [188.7, 233.5], [191.6, 233], [185.2, 230.9], [188.2, 230.3], [191, 229.8], [184.6, 227.8], [187.6, 227.4], [190.5, 226.8], [184.1, 224.2], [189.9, 223.3], [189.3, 219.8]] // prettier-ignore
/** From metres of the block to those of the front. */
export const here = ([x, y]: V2): V2 => {
  const [a, b] = SITE,
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    [dx, dy] = [x - a[0], y - a[1]]
  return [dx * t[0] + dy * t[1], dy * t[0] - dx * t[1]]
}
function low(out: Part, fine: boolean) {
  const m = out.m,
    flat = (r: V2[], z: number) => r.map(q => up(q, z))
  m.face(flat(BACK, LOW), GRAVEL, [flat(YARD, LOW)])
  for (let i = 1; i < 10; i++) {
    const { f, L } = sheet(BACK[i], BACK[i + 1], 0)
    if (i > 1 || !fine) f.panel(m, 0, DOWN, L, LOW + 0.12, 0, BRICK)
    f.panel(out.hit, 0, DOWN, L, LOW, 0)
  }
  const { f, L } = sheet(BACK[0], BACK[2], 0)
  f.panel(out.hit, 0, DOWN, L, LOW, 0)
  // the yard: four walls that look inwards, and its floor
  YARD.forEach((q, i) =>
    sheet(YARD[(i + 1) % 4], q, 0).f.panel(m, 0, 0, Math.hypot(q[0] - YARD[(i + 1) % 4][0], q[1] - YARD[(i + 1) % 4][1]), LOW, 0, BRICK),
  )
  m.face(flat(YARD, 0.05), { mat: 'paving', tint: '#3f4144' })
  const dome = new Part()
  if (fine) lathe(dome.m, [0, 0, 0], [[0.8, 0], [0.76, 0.2], [0.42, 0.5], [0.001, 0.6]], 8, { mat: 'plain', tint: '#e2e2de' }) // prettier-ignore
  else dome.m.face([[-0.7, -0.7, 0.3], [0.7, -0.7, 0.3], [0.7, 0.7, 0.3], [-0.7, 0.7, 0.3]], { mat: 'plain', tint: '#e2e2de' }) // prettier-ignore
  for (const q of DOMES) out.put(dome, up(here(q), LOW + 0.01))
  // ---- the brick wall towards Michaelisplatz, right of the main house
  if (!fine) {
    f.panel(m, 0, DOWN, L, 3.3, 0, BRICK)
    f.panel(m, 0, 3.3, L, LOW + 0.12, 0, STONE)
    for (const u of [1.17, 4.15]) out.panes.add(f, u, 0.5, u + 1.45, 3.23, 0.03, GLASS, 0.3)
    return
  }
  const [z0, z1] = [0.47, 3.24],
    holes = [1.17, 4.15],
    bars = grille(1.45)
  m.face([f.at(0, DOWN), f.at(L, DOWN), f.at(L, 3.3), f.at(0, 3.3)], BRICK, holes.map(u => [f.at(u, z0), f.at(u + 1.45, z0), f.at(u + 1.45, z1), f.at(u, z1)])) // prettier-ignore
  f.panel(m, 0, DOWN, L, 0.36, 0.02, GRANITE)
  beam(m, f, -0.1, L, 3.3, 3.88, 3.92, [0, 0], 0.25)
  f.panel(m, -0.1, 3.3, L, 3.88, 0.012, STONE)
  f.panel(m, 3.4, 3.3, 3.407, 3.88, 0.014, JOINT)
  for (const u of holes) {
    m.paint(BRICK)
    for (const s of [0, 1]) m.face(s ? [f.at(u + 1.45, z0, -0.3), f.at(u + 1.45, z0, 0), f.at(u + 1.45, z1, 0), f.at(u + 1.45, z1, -0.3)] : [f.at(u, z0, 0), f.at(u, z0, -0.3), f.at(u, z1, -0.3), f.at(u, z1, 0)]) // prettier-ignore
    m.face([f.at(u, z0, 0), f.at(u + 1.45, z0, 0), f.at(u + 1.45, z0, -0.3), f.at(u, z0, -0.3)], STONE)
    m.face([f.at(u, z1, -0.3), f.at(u + 1.45, z1, -0.3), f.at(u + 1.45, z1, 0), f.at(u, z1, 0)], STONE)
    out.panes.add(f, u, z0, u + 1.45, z1, -0.3, GLASS, u % 1)
    out.on(f, bars, u + 0.725, -0.17)
  }
  skin(m, f, 0.2, L - 0.1, 0, 3.8, 0.8)
  floor(
    m,
    BACK.map(([x, y]): V2 => [x * 0.985 + 0.05, y * 0.99 + 0.15]),
    3.6,
  )
}

/** Seen from far away: walls with their windows, the roofs, the porch as a box. */
function far(out: Part) {
  const m = out.m
  for (const { f, L, n } of [WEST, SOUTH]) {
    f.panel(m, 0, DOWN, L, EAVE, 0, STONE)
    f.panel(out.hit, 0, DOWN, L, EAVE, 0)
    bays(L, n).forEach(([a, b], i) =>
      STOREYS.forEach((s, k) => {
        if (f !== F && !k && (i === 3 || i === 4)) return
        out.panes.add(f, a, s.z0, b, s.z1, 0.03, GLASS, 0.4)
      }),
    )
    for (const z of [2.87, 4.45, 7.87]) f.panel(m, CORNER, z, L - CORNER, z + 0.2, 0.05, { mat: 'metal', tint: '#7d6a45' })
  }
  prism(m, [[19.4, 5.4], [21.63, 5.36], [21.7, 8.78], [19.5, 8.83]], 0, 4, STONE) // prettier-ignore
  sheet([21.63, 5.36], [21.7, 8.78], 0).f.panel(m, 0.1, 0.3, 3.32, 3.4, 0.03, { mat: 'paint', tint: '#4a4a4c' })
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  if (fine) {
    street(out, WEST, [], [0, 0.026])
    street(out, SOUTH, [3, 4], [0.026, 0.026])
    out.on(sheet([21.63, 5.36], [21.7, 8.78], 0).f, porch(), 0, 0)
    out.on(SOUTH.f, hall(3.19, 5), 5.666, 0)
    out.signs.push({
      text: '41',
      at: SOUTH.f.at(0.62, 3.7, 0.014),
      bearing: compass(SOUTH.f.n),
      w: 0.2,
      h: 0.15,
      kind: 'letters',
      fg: '#a5803c',
    })
    // the narrow side of the corner that stands before the brick wall
    m.face(
      [SOUTH.f.at(SOUTH.L, DOWN, 0), SOUTH.f.at(SOUTH.L, DOWN, -0.7), SOUTH.f.at(SOUTH.L, EAVE, -0.7), SOUTH.f.at(SOUTH.L, EAVE, 0)],
      STONE,
    )
  } else far(out)
  // the sides that no photo shows: the same stone, with the windows of the grid on the yard
  EAST.f.panel(m, 0, fine ? LOW : DOWN, EAST.L, EAVE, 0, STONE)
  NORTH.f.panel(m, 0, DOWN, NORTH.L, EAVE, 0, STONE)
  if (fine) {
    for (const s of STOREYS.slice(1))
      for (const [a, b] of bays(EAST.L, 11)) out.panes.add(EAST.f, a, s.z0 + 0.4, b, s.z1, 0.012, { ...GLASS, deep: 0.05 }, a % 1)
    m.paint(PLATE)
    for (const s of STOREYS.slice(0, 2))
      for (const { f, L } of [EAST, NORTH]) rail(m, 0, s.beam, L, s.beam + 0.035, 0, 0.026, true, true, f)
  }
  EAST.f.panel(out.hit, 0, LOW, EAST.L, EAVE, 0)
  roof(out, fine)
  wing(out, fine)
  low(out, fine)
  garden(out, here, fine)
  return out
}

export default landmark({
  title: 'Bankhaus Domplatz 41',
  sources: [
    'https://commons.wikimedia.org/wiki/File:C%C3%A4sar_Pinnau,_Bankhaus_Lampe,_M%C3%BCnster_(Westfalen),_Domplatz_2020.jpg',
    'https://commons.wikimedia.org/wiki/File:C%C3%A4sar_Pinnau,_Bankhaus_Lampe,_M%C3%BCnster_(Westfalen),_Domplatz.jpg',
    'https://commons.wikimedia.org/wiki/File:C%C3%A4sar_Pinnau,_Bankhaus_Lampe,_M%C3%BCnster_(Westfalen),_Foyer.jpg',
    'https://commons.wikimedia.org/wiki/File:Bankhaus_Lampe_(en_rechts_Sint-Lambertuskerk)_-_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Stadtmodell_am_Michaelisplatz_--_2022_--_1386.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
