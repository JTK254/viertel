// No. 21, halls of residence of the sixties: a tower at the street with a frame of concrete, white windows and grey panels, a long wing of
// red brick set back behind the bicycles, balconies in the corner beside no. 19.
//
// MEASURED: outline and height from the survey; axes, bands and sills from street photos whose cameras were solved with the survey's
// house corners (Mapillary 2025), about 0.1 to 0.2 m. ASSUMED: the doors behind the balconies, the entrance hall, the garden side.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { bond, bump, DARK, flush, foot, grid, house, letters, line, number, recess, rect, skin, WHITE, windows, ZINC } from './fronts.ts'
import { PLANS } from './plans.ts'

const Z = 56.8,
  TOP = 14.85,
  BRICK: Paint = flush('#9a5f59'),
  BAND: Paint = { mat: 'concrete', tint: '#b9bab5' },
  FRAME: Paint = { mat: 'concrete', tint: '#a4a5a2' },
  PANEL: Paint = { mat: 'paint', tint: '#a7a8b1' },
  BLACK: Paint = { mat: 'paint', tint: '#33373d' },
  STONE: Paint = { mat: 'concrete', tint: '#77756f' },
  BANDS = [3.7, 6.47, 9.25, 12.02], // lower edges of the light strips, one for each floor
  H = 0.25,
  look: BuildingEdit = {
    style: 'block-60s',
    wall: BRICK,
    roof: { mat: 'roof-flat', tint: '#b9b8b1' },
    floors: 5,
    bay: 2.41,
    win: { w: 1.33, h: 1.3, frame: '#e6e5df', sashes: 1 },
    surround: 'sill',
    balconies: 0,
    bands: true,
    chimneys: 0,
    dormers: 'none',
    skylights: 0,
    base: null,
    wear: 1,
  }

/** Brick between the light strips, each piece with its windows. `list(k)` hangs the windows of floor k. */
function floors(
  out: Part,
  f: ReturnType<typeof line>['f'],
  u0: number,
  u1: number,
  list: (k: number) => Parameters<typeof skin>[4],
  fine: boolean,
  wear = 0.5,
) {
  let v = -0.6
  for (let k = 0; k < 5; k++) {
    const top = BANDS[k] ?? TOP
    skin(out, f, rect(u0, v, u1, top), BRICK, list(k), fine, 0, k ? wear : wear * 0.5)
    if (k < 4) f.block(out.m, u0, top, u1, top + H, 0, 0.015, BAND)
    v = top + H
  }
}

function tower(fine: boolean) {
  const A: V2 = [125.22, 117.67],
    B: V2 = [113.28, 117.3],
    W: V2 = [113.37, 114.37],
    E: V2 = [125.3, 114.78],
    out = house(
      PLANS.s21t,
      look,
      [
        [A, B],
        [B, W],
        [E, A],
      ],
      fine,
    ),
    m = out.m,
    { f, L } = line(A, B, Z),
    west = line(B, W, Z),
    east = line(E, A, Z),
    bays: V2[] = [
      [0.62, 2.62],
      [2.8, 4.86],
      [5.04, 7.12],
      [7.3, 9.2],
    ],
    win = windows(
      {
        w: 1.94,
        h: 1.42,
        light: 0.42,
        sashes: [0.5, 0.5],
        deep: 0.05,
        side: FRAME,
        sill: ZINC,
        ledge: [0.04, 0.03, 0.02],
        e: 0.075,
        room: 'home',
      },
      fine,
    ),
    big = windows(
      {
        w: 1.94,
        h: 1.62,
        light: 0.45,
        sashes: [0.5, 0.5],
        deep: 0.05,
        side: FRAME,
        sill: ZINC,
        ledge: [0.04, 0.03, 0.02],
        e: 0.075,
        room: 'office',
      },
      fine,
    )
  floors(out, f, 0, 0.45, () => [], fine, 0)
  floors(out, f, 9.38, L, () => [], fine)
  // the concrete frame: posts run through, beams between them, panels and windows a hand deeper
  const posts = [0.45, 2.62, 4.86, 7.12, 9.2]
  posts.forEach((u, i) => f.block(m, u, i === 4 ? 3 : -0.6, i === 4 ? 9.38 : i ? u + 0.18 : 0.62, TOP - 0.18, -0.1, 0.03, FRAME))
  f.block(m, 9.2, -0.6, 9.38, 3, -0.1, 0.03, FRAME)
  bays.forEach(([a, b], i) => {
    const c = (a + b) / 2
    // the ground floor: windows in three bays, the way in under the fourth
    if (i < 3) skin(out, f, rect(a, -0.6, b, 3.7), { mat: 'concrete', tint: '#a19f9a' }, [big(c, 1.98)], fine, -0.03, 0)
    else skin(out, f, rect(a, 3.3, b, 3.7), FRAME, [], fine, -0.03, 0)
    BANDS.forEach((v, k) => {
      f.block(m, a, v, b, v + H, -0.1, 0.02, FRAME)
      const top = BANDS[k + 1] ?? TOP - 0.18
      skin(out, f, rect(a, v + H, b, top), PANEL, [win(c, v + 1.27)], fine, -0.03, 0)
      if (!fine) return
      // the foot of each panel: a ledge of sheet metal, and the dirt that gathers above it
      f.block(m, a, v + H, b, v + H + 0.05, -0.03, 0.05, ZINC)
      out.stain('damp', f, a + 0.02, v + H + 0.03, b - 0.02, v + H + 0.62, 0.62, -0.015)
      for (const u of [a, b - 0.045]) f.block(m, u, v + 1.22, u + 0.045, top, -0.03, 0.0, WHITE)
    })
  })
  // sides: small windows of the bathrooms to the west, plain brick to the balconies
  const small = windows(
    { w: 0.72, h: 0.72, sashes: [1], deep: 0.07, side: BRICK, sill: ZINC, ledge: [0.04, 0.03, 0.03], e: 0.075, room: 'dark' },
    fine,
  )
  floors(
    out,
    west.f,
    0,
    west.L,
    k => (k ? [small(0.85, BANDS[k - 1] + 1.35), small(1.98, BANDS[k - 1] + 1.35)] : [small(0.85, 2.2), small(1.98, 2.2)]),
    fine,
    0.3,
  )
  floors(out, east.f, 0, east.L, () => [], fine, 0.3)
  for (const s of [{ f, L }, west, east])
    s.f.block(m, s === west ? 0 : -0.04, TOP - 0.18, s.L + 0.04, TOP + 0.16, -0.12, 0.05, { mat: 'metal', tint: '#6d7072' })
  bump(out, f, 0, -0.6, 7.3, TOP)
  bump(out, f, 9.2, -0.6, L, TOP)
  bump(out, f, 7.3, 3.2, 9.2, TOP)
  bump(out, west.f, 0, -0.6, west.L, TOP)
  bump(out, east.f, 0, -0.6, east.L, TOP)
  // the way in, two metres deep
  const g = recess(out, f, 7.3, -0.3, 9.2, 3.3, 2.1, flush('#7f4c47'), STONE, { mat: 'paint', tint: '#8d8f90' })
  if (fine)
    out.on(
      g,
      grid(
        {
          w: 1.9,
          h: 2.75,
          cols: [
            [
              0,
              [
                [2.15, 'leaf'],
                [0, 'glass'],
              ],
            ],
            [0.7, [[0, 'glass']]],
          ],
          frame: BLACK,
          deep: 0,
          side: BLACK,
          room: 'hall',
          seed: 21,
        },
        fine,
      ),
      0,
      0.72,
      0.06,
    )
  else g.panel(m, 0, 0.6, 1.9, 3.6, 0.05, BLACK)
  bump(out, g, 0, 0, 1.9, 3.6)
  // two steps, the canopy with its flat box
  g.block(m, 0, 0, 1.9, 0.72, 0, 0.9, STONE)
  g.block(m, 0, 0, 1.9, 0.54, 0.9, 1.35, STONE)
  f.block(m, 6.7, 3.02, 9.55, 3.38, -0.03, 1.85, BLACK)
  if (!fine) return out
  f.panel(m, 6.75, 3.03, 9.5, 3.03, 0, BLACK)
  f.block(m, 6.62, 3.32, 9.63, 3.42, -0.03, 1.93, { mat: 'paint', tint: '#22262b' })
  letters(out, f, 8.1, 3.2, 0.9, 0.16, 'Haus 21', '#d9dadb', 1.86)
  letters(out, f, 10.6, 2.75, 1.5, 0.2, 'Wohnheim', '#2e2422')
  letters(out, f, 10.6, 2.45, 0.5, 0.18, '21', '#2e2422')
  f.block(m, 9.62, 1.55, 9.9, 2.05, 0, 0.05, { mat: 'lacquer', tint: '#d6d8d8' })
  for (let i = 0; i < 5; i++) f.block(m, 9.66, 1.6 + i * 0.085, 9.86, 1.655 + i * 0.085, 0.05, 0.054, { mat: 'metal', tint: '#8f9497' })
  // the ramp with its railing of steel tubes, across the bays beside the door
  const rail: Paint = { mat: 'metal', tint: '#7f8486' }
  for (const d of [0.55, 1.75]) {
    for (const v of [0.85, 1.3]) tube(m, [f.at(2.2, v, d), f.at(6.6, v + 0.25, d)], 0.022, 6, rail, true)
    for (const u of [2.2, 3.7, 5.2, 6.6]) tube(m, [f.at(u, 0.2, d), f.at(u, 1.3 + (u - 2.2) * 0.057, d)], 0.024, 6, rail)
  }
  f.block(m, 2.2, -0.4, 9.2, 0.42, 0, 1.85, STONE)
  // pipe and small grey boxes in the corner to the wing
  const q = west.f
  tube(m, [q.at(west.L - 0.12, TOP - 0.2, 0.09), q.at(west.L - 0.12, 0.2, 0.09)], 0.05, 8, { mat: 'metal', tint: '#3e4042' })
  for (const v of [...BANDS, TOP]) q.block(m, west.L - 0.62, v - 0.42, west.L - 0.34, v - 0.12, 0, 0.09, { mat: 'metal', tint: '#8b8d8d' })
  foot(out, f, 7, 0.4)
  foot(out, q, west.L, 0.7)
  return out
}

function wing(fine: boolean) {
  // both walls run a hand into the tower, so that no light falls through the corner
  const A: V2 = [113.6, 114.347],
    B: V2 = [97.21, 113.84],
    C: V2 = [132.85, 115.004],
    D: V2 = [125.1, 114.774],
    out = house(
      PLANS.s21,
      look,
      [
        [A, B],
        [C, D],
      ],
      fine,
    ),
    m = out.m,
    { f, L } = line(A, B, Z),
    axes = [1.92, 4.27, 6.67, 9.02, 11.47, 13.82],
    win = windows(
      { w: 1.0, h: 1.1, sashes: [1], deep: 0.07, side: BRICK, sill: ZINC, ledge: [0.05, 0.03, 0.04], e: 0.09, shutter: undefined },
      fine,
    ),
    low = windows({ w: 1.0, h: 1.3, sashes: [1], deep: 0.07, side: BRICK, sill: ZINC, ledge: [0.05, 0.03, 0.04], e: 0.09 }, fine)
  floors(out, f, 0, L, k => axes.map(u => (k ? win(u, BANDS[k - 1] + 1.13) : low(u, 2.05))), fine)
  f.block(m, 0, TOP - 0.18, L + 0.05, TOP + 0.16, -0.12, 0.05, { mat: 'metal', tint: '#6d7072' })
  bump(out, f, 0, -0.6, L, TOP)
  if (fine) foot(out, f, L, 0.8)

  // balconies in the corner beside no. 19: a door and a window for each, white boards, posts of steel
  const { f: b, L: M } = line(C, D, Z),
    door = windows({ w: 1.7, h: 2.15, sashes: [0.5, 0.5], deep: 0.1, side: BRICK, sill: STONE, ledge: [0.03, 0.03, 0.02], e: 0.09 }, fine)
  floors(out, b, 0, M, k => [1.9, 5.5].map(u => door(u, k ? BANDS[k - 1] + 0.3 : 0.95)), fine, 0.2)
  bump(out, b, 0, -0.6, M, TOP)
  for (const v of BANDS) {
    const z = v + 0.02
    b.block(m, 0.05, z, M - 0.02, z + 0.2, 0, 2.05, { mat: 'concrete', tint: '#c3c3bd' })
    if (fine) {
      // dark behind the boards: otherwise the sun throws a grid of bright dots on the street
      b.block(m, 0.09, z + 0.3, M - 0.02, z + 1.13, 1.965, 1.99, { mat: 'paint', tint: '#3a3634' })
      for (let i = 0; i < 4; i++) {
        b.block(m, 0.05, z + 0.3 + i * 0.225, M - 0.02, z + 0.46 + i * 0.225, 2.0, 2.04, WHITE)
        b.block(m, 0.05, z + 0.3 + i * 0.225, 0.09, z + 0.46 + i * 0.225, 0.02, 2.0, WHITE)
      }
    } else b.block(m, 0.05, z + 0.3, M - 0.02, z + 1.14, 2.0, 2.04, WHITE)
  }
  if (fine) {
    for (const u of [0.1, 2.5, 4.9, M - 0.08])
      b.block(m, u - 0.035, -0.2, u + 0.035, BANDS[3] + 1.2, 1.9, 1.98, { mat: 'metal', tint: '#8f9496' })
    // bins of the house stand below
    for (const [i, u] of [1.0, 1.75, 2.5, 3.6, 4.35].entries())
      wheelie(out, b.at(u, 0.38, 1.1 + (i % 2) * 0.12), b, ['#d1a72b', '#d1a72b', '#2f5f8f', '#3a3d3f', '#3a3d3f'][i])
  }
  return out
}
/** A bin on two wheels with a lid in the colour of what goes in. */
function wheelie(out: Part, [x, y, z]: readonly [number, number, number], f: ReturnType<typeof line>['f'], lid: string) {
  const m = out.m,
    a = Math.atan2(f.t[1], f.t[0]),
    body: Paint = { mat: 'plain', tint: '#3b3e40' }
  box(m, [x, y, z + 0.08], 0.52, 0.6, 0.9, a, body)
  box(m, [x, y, z + 0.98], 0.6, 0.74, 0.07, a, { mat: 'plain', tint: lid })
  box(m, [x - f.n[0] * 0.34, y - f.n[1] * 0.34, z + 0.86], 0.5, 0.05, 0.06, a, body)
  for (const s of [-0.24, 0.24]) box(m, [x + f.t[0] * s - f.n[0] * 0.3, y + f.t[1] * s - f.n[1] * 0.3, z], 0.05, 0.2, 0.2, a, DARK)
}

export default landmark({
  title: 'Frauenstraße 21',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1302814541496611',
  ],
  at: [114, 114],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const part of [tower(fine), wing(fine)]) out.put(part, [-114, -114, -57])
    return bond(out)
  },
})
