// Michaelisplatz 6 and 9: two shops of the years after the war side by side. No 6, at the garden of the bank, has two storeys
// of red brick banded with pale sandstone, tall windows and three flat copper dormers; its shop stands back behind a wide
// opening. No 9 has yellow sandstone frames, French windows with curved balconies, and a gable with a low pediment.
// Widths and heights from three photos with solved cameras (5 to 8 cm), the gable from a frontal photo, dormers, chimney and
// roof lines from the aerial picture. The relief in the pediment is a work of an unknown maker: a plain disc stands for it.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { floor, rail, skin } from './domplatz-41-teile.ts'
import { circle, F, houseNo, lampOf, pipe, reveal, row, site, windowOf, type Spot, type Win } from './markt-parts.ts'
import { SITE } from './michaelisplatz-6-plan.ts'
import { display } from './michaelisplatz-6-laden.ts'
import {
  balcony,
  BRICK,
  GILT,
  IRON,
  moulding,
  PALE,
  pretzelSign,
  SHEET,
  slab,
  STONE,
  TILE,
  vineSign,
  wall,
} from './michaelisplatz-6-teile.ts'
import { sheet, up } from './rothenburg-plan.ts'

const COPPER: Paint = { mat: 'copper', tint: '#7f9c8f' },
  PLASTER: Paint = { mat: 'plaster', tint: '#cfc8ba' },
  WHITE = '#e6e3db',
  DARK = '#3c3f41',
  /** Upright bricks over the openings. */ SOLDIER: Paint = { mat: 'brick', tint: '#80544b', turn: true },
  GLASS: WindowLook = {
    w: 1.25,
    h: 2,
    sill: 0,
    sashes: 1,
    transom: 0,
    bars: [1, 1],
    frame: WHITE,
    fw: 0.06,
    deep: 0.15,
    arch: 0,
    room: 'home',
  }
const DOWN = -0.7,
  /** Heights of No 6 over the pavement: opening of the shop, band of two courses, windows, band under the eaves, gutter. */
  [SHOP, MID, BAND, HEAD, EAVE, GUTTER] = [2.97, 3.8, 4.44, 7.38, 7.88, 8.02],
  X9 = 10.85,
  L9 = 8.57,
  F9 = new Face([X9, 0, 0], [0, -1, 0]),
  WEST = sheet([0, 11.67], [0, 0], 0),
  /** Places of the windows: along the front of No 6, and along its west side. */ SOUTH6 = [1.7, 5.33, 9.0],
  WEST6 = [4.55, 8.59]

/** Tall window of No 6: one pane from the band almost to the eaves, a dark rail before its foot, stone on both sides. */
function tall(fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    [w, h] = [1.25, HEAD - BAND - 0.08],
    ring: V2[] = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], // prettier-ignore
    d = fine ? -0.15 : 0.03
  part.panes.add(F, -w / 2, 0.8, w / 2, h, d, { ...GLASS, h: h - 0.8 }, 0.3)
  part.panes.add(F, -w / 2, 0, w / 2, 0.8, d, { ...GLASS, h: 0.8, frame: DARK, room: 'dark' }, 0.6)
  if (!fine) return { part, ring }
  reveal(m, ring, 0.15, PALE)
  for (const s of [-1, 1]) slab(m, F, s < 0 ? -w / 2 - 0.22 : w / 2, 0, s < 0 ? -w / 2 : w / 2 + 0.22, HEAD - BAND, 0.014, PALE)
  slab(m, F, -w / 2, h, w / 2, HEAD - BAND, 0.014, PALE, false, true)
  m.paint(IRON)
  rail(m, -w / 2 - 0.02, 0.76, w / 2 + 0.02, 0.8, -0.04, 0.03, true, true)
  rail(m, -w / 2, 0.06, w / 2, 0.09, -0.04, 0.02)
  for (let i = 0; i <= 11; i++) F.panel(m, -0.59 + i * 0.1073 - 0.011, 0.08, -0.59 + i * 0.1073 + 0.011, 0.77, 0.012)
  return { part, ring }
}
/** Shop window of No 6 beside the garden: closed with grey marbled film and a thin gilt line. */
function film(fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    [w, h] = [1.25, MID - 0.4],
    ring: V2[] = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]] // prettier-ignore
  if (!fine) {
    F.panel(m, -w / 2, 0, w / 2, h, 0.03, { mat: 'lacquer', tint: '#7f8a90' })
    return { part, ring }
  }
  reveal(m, ring, 0.14, { mat: 'paint', tint: DARK })
  for (const [a, b, c, e] of [[-w / 2, 0, -w / 2 + 0.08, h], [w / 2 - 0.08, 0, w / 2, h], [-w / 2 + 0.08, h - 0.09, w / 2 - 0.08, h]]) F.panel(m, a, b, c, e, -0.09, { mat: 'paint', tint: DARK }) // prettier-ignore
  F.panel(m, -w / 2, 0, w / 2, h, -0.13, { mat: 'lacquer', tint: '#8b979d' })
  for (const [a, b, c, e] of [[-0.51, 0.1, -0.49, h - 0.14], [0.49, 0.1, 0.51, h - 0.14], [-0.51, h - 0.16, 0.51, h - 0.14]]) F.panel(m, a, b, c, e, -0.122, GILT) // prettier-ignore
  for (const s of [-1, 1]) slab(m, F, s < 0 ? -w / 2 - 0.24 : w / 2, -0.4, s < 0 ? -w / 2 : w / 2 + 0.24, h, 0.014, PALE)
  part.signs.push({ text: 'Weinkontor', at: F.at(0, 2.6, -0.11), bearing: 180, w: 0.86, h: 0.15, kind: 'letters', fg: '#c79a3e' })
  part.signs.push({ text: 'Rebe', at: F.at(0, 2.36, -0.11), bearing: 180, w: 0.4, h: 0.15, kind: 'letters', fg: '#c79a3e' })
  return { part, ring }
}
/** Shop window of No 9: a wide frame of white wood with a top light, and cakes behind real glass. */
function pastry(fine: boolean, seed: number): Win {
  const part = new Part(),
    m = part.m,
    [w, h] = [2.05, 2.5],
    ring: V2[] = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], // prettier-ignore
    wood: Paint = { mat: 'paint', tint: WHITE }
  if (!fine) {
    part.panes.add(F, -w / 2, 0, w / 2, h, 0.03, { ...GLASS, w, h, sashes: 2, transom: 0.7, bars: [1, 2], room: 'shop' }, 0.4)
    return { part, ring }
  }
  reveal(m, ring, 0.15, STONE)
  for (const s of [-1, 1]) slab(m, F, s < 0 ? -w / 2 - 0.3 : w / 2, -0.06, s < 0 ? -w / 2 : w / 2 + 0.3, h + 0.27, 0.02, STONE)
  slab(m, F, -w / 2, h, w / 2, h + 0.27, 0.02, STONE, false, true)
  F.block(m, -w / 2 - 0.3, -0.09, w / 2 + 0.3, 0, -0.15, 0.06, STONE)
  for (const [a, b, c, d] of [[-w / 2, 0, -w / 2 + 0.09, h], [w / 2 - 0.09, 0, w / 2, h], [-0.055, 0.09, 0.055, h - 0.09], [-w / 2 + 0.09, 0, w / 2 - 0.09, 0.09], [-w / 2 + 0.09, h - 0.09, w / 2 - 0.09, h], [-w / 2 + 0.09, 1.66, w / 2 - 0.09, 1.78], [-w / 2 + 0.09, 0.82, w / 2 - 0.09, 0.865]]) F.block(m, a, b, c, d, -0.15, c - a > 0.2 && d - b < 0.06 ? -0.09 : -0.075, wood) // prettier-ignore
  part.clear.face([F.at(-w / 2, 0, -0.125), F.at(w / 2, 0, -0.125), F.at(w / 2, h, -0.125), F.at(-w / 2, h, -0.125)], 'plain')
  part.on(F, display(w, h, 0.6, 'cake', seed), 0, 0, -0.16)
  return { part, ring }
}
const bandsOf = (out: Part, f: Face, a: number, b: number) => {
  slab(out.m, f, a, MID, b, BAND, 0.014, PALE, true, true)
  slab(out.m, f, a, HEAD, b, EAVE, 0.014, PALE, false, true)
}
function six(out: Part, fine: boolean) {
  const m = out.m,
    win = tall(fine),
    glass = film(fine),
    south: V2[] = [[0, DOWN], [1, DOWN], [1, SHOP], [9.8, SHOP], [9.8, DOWN], [X9, DOWN], [X9, EAVE], [0, EAVE]] // prettier-ignore
  wall(out, F, south, BRICK, row(win, BAND, SOUTH6), fine)
  wall(out, WEST.f, [[0, DOWN], [WEST.L, DOWN], [WEST.L, EAVE], [0, EAVE]], BRICK, [...row(win, BAND, WEST6), ...row(glass, 0.4, WEST6)], fine) // prettier-ignore
  bandsOf(out, F, 0, X9 - 0.22)
  bandsOf(out, WEST.f, 0, WEST.L)
  slab(m, F, 0.92, SHOP, 9.9, MID, 0.014, PALE, false, true)
  for (const f of [F, WEST.f]) f.panel(out.hit, 0, DOWN, f === F ? X9 + L9 : WEST.L, 8, 0)
  // ---- the shop stands back behind the opening
  const D = 0.73,
    look: WindowLook = { ...GLASS, w: 2.5, h: 2.5, frame: DARK, fw: 0.055, room: 'shop' }
  m.face([F.at(1, SHOP, -D), F.at(9.8, SHOP, -D), F.at(9.8, SHOP, 0), F.at(1, SHOP, 0)], PLASTER)
  m.face([F.at(1, DOWN, 0), F.at(1, DOWN, -D), F.at(1, SHOP, -D), F.at(1, SHOP, 0)], BRICK)
  m.face([F.at(9.8, DOWN, -D), F.at(9.8, DOWN, 0), F.at(9.8, SHOP, 0), F.at(9.8, SHOP, -D)], BRICK)
  const fields = [
      [1.06, 3.62],
      [3.7, 6.26],
      [7.52, 9.74],
    ],
    rect = (a: number, z0: number, b: number, z1: number) => [F.at(a, z0, -D), F.at(b, z0, -D), F.at(b, z1, -D), F.at(a, z1, -D)]
  m.face(rect(1, DOWN, 9.8, SHOP), { mat: 'paint', tint: '#45494b' }, fine ? fields.map(([a, b]) => rect(a, 0.52, b, SHOP - 0.14)) : [])
  if (fine)
    fields.forEach(([a, b], i) => {
      out.on(F, display(b - a, SHOP - 0.66, 0.66, 'wine', i + 1), (a + b) / 2, 0.52, -D - 0.02)
      out.clear.face(rect(a, 0.52, b, SHOP - 0.14), 'plain')
    })
  m.face([F.at(1, 0.2, 0), F.at(9.8, 0.2, 0), F.at(9.8, 0.2, -D), F.at(1, 0.2, -D)], { mat: 'stone', tint: '#99948b' })
  m.face([F.at(1, DOWN, 0), F.at(9.8, DOWN, 0), F.at(9.8, 0.2, 0), F.at(1, 0.2, 0)], { mat: 'stone', tint: '#99948b' })
  for (const [a, b, z, n] of fine ? [[6.34, 7.44, 0.22, 1]] : [[1.06, 3.62, 0.52, 1], [3.7, 6.26, 0.52, 1], [6.34, 7.44, 0.22, 1], [7.52, 9.74, 0.52, 1]]) out.panes.add(F, a, z, b, SHOP - 0.14, -D + 0.03, { ...look, sashes: n, transom: z < 0.3 ? 0.84 : 0 }, a % 1) // prettier-ignore
  if (fine) for (const u of [3.66, 6.3, 7.48]) F.block(m, u - 0.04, 0.2, u + 0.04, SHOP, -D, -D + 0.09, { mat: 'paint', tint: DARK })
  // ---- gutter, roof with a hip to the west, dormers
  const o = 0.21,
    [nw, sw, se, ne]: V3[] = [[-o, 10.4, GUTTER], [-o, -o, GUTTER], [11, -o, GUTTER], [12, 10.4, GUTTER]], // prettier-ignore
    [r1, r2]: V3[] = [[3.0, 5.0, 13.3], [11.35, 5.0, 13.3]] // prettier-ignore
  m.face([sw, se, r2, r1], TILE)
  m.face([nw, sw, r1], TILE)
  m.face([ne, nw, r1, r2], TILE)
  m.face(
    [
      [X9 + 0.05, -0.1, 7.8],
      [11.9, 10.3, 7.8],
      [r2[0], r2[1], r2[2]],
    ],
    BRICK,
  )
  m.paint({ mat: 'metal', tint: '#434d49' })
  rail(m, -o, EAVE - 0.02, X9 + 0.1, GUTTER + 0.012, 0, o, true, true)
  rail(m, 1.3, EAVE - 0.02, WEST.L + o, GUTTER + 0.012, 0, o, true, true, WEST.f)
  const k = (13.3 - GUTTER) / (5 + o),
    dormer = new Part(),
    q = dormer.m,
    [w, y0, top] = [0.56, 0.5, 9.95],
    y1 = (top - GUTTER) / k - o
  F.panel(q, -w, GUTTER + (y0 + o) * k - 0.02, w, top, -y0, COPPER)
  for (const s of [-1, 1]) {
    const c: V3[] = [[s * w, y0, GUTTER + (y0 + o) * k - 0.05], [s * w, y1, top], [s * w, y0, top]] // prettier-ignore
    q.face(s > 0 ? c : c.reverse(), COPPER)
  }
  if (fine) F.block(q, -w - 0.07, top, w + 0.07, top + 0.08, -y1 - 0.12, -y0 + 0.1, COPPER)
  else
    q.face(
      [
        [-w, y0, top],
        [w, y0, top],
        [w, y1, top],
        [-w, y1, top],
      ],
      COPPER,
    )
  dormer.panes.add(
    F,
    -w + 0.1,
    GUTTER + (y0 + o) * k + 0.1,
    w - 0.1,
    top - 0.06,
    -y0 + 0.012,
    { ...GLASS, w: 0.92, h: 1, sashes: 2 },
    0.3,
    3,
  )
  for (const x of [2.97, 5.57, 7.91]) out.put(dormer, [x, 0, 0])
  // ---- the part behind, with a flat roof and square skylights
  const rear: V2[] = [[0.03, 19.49], [0.02, 10.2], [12.02, 10.2], [12.32, 12.91], [11.75, 12.94], [12.27, 19.46]], // prettier-ignore
    grey: Paint = { mat: 'brick', tint: '#6e554f' }
  prism(m, rear, DOWN, 6.95, grey, { mat: 'roof-flat', tint: '#7a7d7c' })
  prism(out.hit, rear, DOWN, 6.95)
  for (const [x, y] of [[2.1, 17.9], [5.0, 17.9], [7.8, 17.9], [2.05, 15.1], [5.0, 15.1], [7.8, 14.9], [10.6, 14.9]]) box(m, [x, y, 6.95], 0.95, 0.95, fine ? 0.35 : 0.2, 0, { mat: 'plain', tint: '#dfe0dd' }) // prettier-ignore
  if (!fine) return
  // copings between the roofs of the two houses
  for (const [a, b] of [
    [
      [11.0, -0.28, 8.05],
      [11.35, 5, 13.35],
    ],
    [
      [11.35, 5, 13.35],
      [11.9, 10.3, 8.1],
    ],
  ] as [V3, V3][]) {
    const [x, y, z] = [0.17, 0, 0.16]
    m.face([[a[0] - x, a[1] + y, a[2] + z], [a[0] + x, a[1] + y, a[2] + z], [b[0] + x, b[1] + y, b[2] + z], [b[0] - x, b[1] + y, b[2] + z]], { mat: 'metal', tint: '#a9a49b' }) // prettier-ignore
    m.face([
      [a[0] - x, a[1], a[2] - 0.1],
      [a[0] - x, a[1], a[2] + z],
      [b[0] - x, b[1], b[2] + z],
      [b[0] - x, b[1], b[2] - 0.1],
    ])
  }
  out.put(vineSign('Weinkontor Rebe'), F.at(0.42, 4.78))
  for (const f of [F, WEST.f]) {
    const len = f === F ? X9 : WEST.L
    out.stain('ledge', f, 0, BAND + 0.1, len, HEAD, 0.4)
    out.stain('ledge', f, 0, SHOP - 1.2, len, MID, 0.4)
  }
}

/** The house with the pediment. Its own u runs from the wall of No 6. */
function nine(out: Part, fine: boolean) {
  const m = out.m,
    f = F9,
    [g0, g1, c] = [1.8, 7.3, 4.55], // sides and middle of the gable
    [COR, APEX] = [10.03, 11.8],
    ring: V2[] = [[0, DOWN], [L9, DOWN], [L9, 7.55], [g1, 7.55], [g1, 10.33], [c, 11.65], [g0, 10.33], [g0, 7.55], [0, 7.55]], // prettier-ignore
    french = windowOf(
      {
        w: 1.25,
        h: 2.3,
        p: STONE,
        frameW: 0.27,
        frameD: 0.02,
        sillOut: null,
        sashes: 2,
        bars: [2, 4],
        frame: WHITE,
        fw: 0.085,
        deep: 0.13,
        room: 'home',
      },
      fine,
    ),
    small = windowOf(
      {
        w: 0.68,
        h: 1.06,
        p: STONE,
        frameW: 0.21,
        frameD: 0.018,
        sillOut: [0.05, 0.03, 0.02],
        sillP: SHEET,
        sashes: 1,
        bars: [4, 3],
        frame: WHITE,
        fw: 0.065,
        deep: 0.13,
        room: 'home',
        seed: 4,
      },
      fine,
    ),
    door: Win = { part: new Part(), ring: [[-0.6, 0], [0.6, 0], [0.6, 3.35], [-0.6, 3.35]] }, // prettier-ignore
    spots: Spot[] = [
      { u: 2.08, v: 0.95, win: pastry(fine, 4) },
      { u: 6.98, v: 0.95, win: pastry(fine, 7) },
      ...row(french, 4.62, [1.95, 4.4, 6.9]),
      ...row(small, 8.5, [2.85, 4.48, 6.1]),
      { u: 4.5, v: 0.1, win: door },
    ]
  // the door stands deep in its opening, the light above it in line with the windows
  const p = door.part
  if (fine) {
    reveal(p.m, door.ring, 0.55, STONE)
    p.panes.add(F, -0.6, 2.55, 0.6, 3.35, -0.2, { ...GLASS, w: 1.2, h: 0.8, sashes: 1, bars: [2, 1] }, 0.2)
    rail(p.m, -0.6, 2.46, 0.6, 2.55, -0.55, -0.17, true, true)
    p.panes.add(F, -0.6, 0, 0.6, 2.46, -0.54, { ...GLASS, w: 1.2, h: 2.4, frame: '#dcd8ce', fw: 0.11, sashes: 1, room: 'shop' }, 0.7)
  } else p.panes.add(F, -0.6, 0, 0.6, 3.35, 0.03, { ...GLASS, w: 1.2, h: 3.35, room: 'shop' }, 0.7)
  wall(out, f, ring, BRICK, spots, fine)
  // ---- roofs: the long one along the street, and the one of the gable that runs into it
  const [e, rz, ry] = [7.78, 12.5, 3.93],
    k = (rz - e) / (ry + 0.32),
    yAt = (z: number) => (z - e) / k - 0.32,
    at = (u: number, y: number, z: number): V3 => [X9 + u, y, z]
  m.face([at(0.03, -0.32, e), at(g0, -0.32, e), at(g0, yAt(10.36), 10.36), at(c, yAt(APEX), APEX), at(g1, yAt(10.36), 10.36), at(g1, -0.32, e), at(L9, -0.32, e), at(L9, ry, rz), at(0.45, ry, rz)], TILE) // prettier-ignore
  m.face([at(L9, 7.95, 8.0), at(0.92, 7.95, 8.0), at(0.45, ry, rz), at(L9, ry, rz)], TILE)
  m.face(
    [
      at(g0 - 0.28, -0.3, 10.28),
      at(c, -0.3, APEX + 0.02),
      at(c, yAt(APEX) + 0.05, APEX + 0.02),
      at(g0 - 0.28, yAt(10.28) + 0.05, 10.28),
    ].reverse(),
    TILE,
  )
  m.face(
    [at(g1 + 0.28, -0.3, 10.28), at(c, -0.3, APEX + 0.02), at(c, yAt(APEX) + 0.05, APEX + 0.02), at(g1 + 0.28, yAt(10.28) + 0.05, 10.28)],
    TILE,
  )
  m.face([at(g1, 0, 7.5), at(g1, yAt(7.9), 7.9), at(g1, yAt(10.36), 10.36), at(g1, 0, 10.36)], BRICK)
  m.face([at(g0, 0, 7.5), at(g0, yAt(7.9), 7.9), at(g0, yAt(10.36), 10.36), at(g0, 0, 10.36)].reverse(), BRICK)
  // back and east side
  sheet([X9 + L9, 7.87], [11.76, 7.91], 0).f.panel(m, 0, DOWN, 7.65, 8, 0, BRICK)
  m.face([at(L9, 0, DOWN), at(L9, 7.87, DOWN), at(L9, 7.87, 8), at(L9, ry, rz), at(L9, 0, 7.6)], BRICK)
  box(m, [12.05, 4.6, 10.5], 0.95, 1.45, 3.6, 0.06, BRICK)
  box(m, [12.05, 4.6, 14.1], 1.1, 1.6, 0.12, 0.06, { mat: 'concrete', tint: '#a19c93' }, true)
  // ---- the pediment
  const steps: V2[] = fine ? [[0, 0], [0.07, 0], [0.09, 0.06], [0.2, 0.09], [0.28, 0.1], [0.28, 0.2]] : [[0, 0], [0.28, 0.02], [0.28, 0.2]] // prettier-ignore
  moulding(
    m,
    f,
    [
      [g0 - 0.02, COR],
      [g1 + 0.02, COR],
    ],
    steps,
    STONE,
  )
  if (fine)
    m.face(
      [f.at(g0 - 0.02, COR + 0.2, 0.28), f.at(g1 + 0.02, COR + 0.2, 0.28), f.at(g1 + 0.02, COR + 0.27, 0), f.at(g0 - 0.02, COR + 0.27, 0)],
      SHEET,
    )
  moulding(
    m,
    f,
    [
      [g0 - 0.26, 10.24],
      [c, APEX - 0.2],
      [g1 + 0.26, 10.24],
    ],
    steps,
    STONE,
  )
  if (!fine) return
  m.face(
    circle(0.27, 16, c - 0.03, 10.86).map(([u, v]) => f.at(u, v, 0.03)),
    { ...STONE, k: 0.95 } as Paint,
  )
  const [o0, o1] = [circle(0.27, 16, c - 0.03, 10.86), circle(0.39, 16, c - 0.03, 10.86)]
  o0.forEach((a, i) =>
    m.face([f.at(...a, 0.02), f.at(...o1[i], 0.02), f.at(...o1[(i + 1) % 16], 0.02), f.at(...o0[(i + 1) % 16], 0.02)], {
      mat: 'brick',
      tint: '#80574c',
      k: i % 2 ? 0.9 : 1.05,
    }),
  )
  // ---- stone string over the shop, upright bricks under it and over the windows, stone under the shop windows
  f.panel(m, 0, 3.75, L9, 3.97, 0.004, SOLDIER)
  for (const u of [1.95, 4.4, 6.9]) f.panel(m, u - 0.95, 7.19, u + 0.95, 7.42, 0.004, SOLDIER)
  for (const u of [2.85, 4.48, 6.1]) f.panel(m, u - 0.6, 9.78, u + 0.6, 10.0, 0.004, SOLDIER)
  moulding(m, f, [[-0.2, 3.97], [L9, 3.97]], [[0, 0], [0.05, 0], [0.07, 0.08], [0.15, 0.16], [0.2, 0.21], [0.2, 0.3]], STONE) // prettier-ignore
  m.paint(SHEET)
  rail(m, -0.22, 4.27, L9, 4.31, 0, 0.235, true, true, f)
  for (const u of [2.08, 6.98]) slab(m, f, u - 1.33, DOWN, u + 1.33, 0.88, 0.025, STONE, true)
  for (const [a, b] of [[3.55, 3.9], [5.1, 5.45]]) slab(m, f, a, DOWN, b, 3.72, 0.02, STONE) // prettier-ignore
  slab(m, f, 3.9, 3.45, 5.1, 3.72, 0.02, STONE, false, true)
  f.block(m, 3.9, DOWN, 5.1, 0.1, -0.56, 0.06, { mat: 'stone', tint: '#a59b88' })
  for (const u of [1.95, 4.4, 6.9]) out.on(f, balcony(1.72), u, 4.66)
  // ---- eaves on both sides of the gable: moulded stone and a deep gutter
  for (const [a, b] of [
    [0, g0],
    [g1, L9],
  ]) {
    moulding(m, f, [[a, 7.2], [b, 7.2]], [[0, 0], [0.06, 0.02], [0.12, 0.14], [0.26, 0.26], [0.3, 0.36]], STONE) // prettier-ignore
    m.paint({ mat: 'metal', tint: '#4b4d4c' })
    f.block(m, a, 7.55, b - (a ? 0 : 0.0), 7.78, 0, 0.42)
  }
  out.on(f, lampOf(true), -0.45, 3.42)
  out.on(f, lampOf(true), 8.25, 3.42)
  out.put(pretzelSign('Zuckerhut'), f.at(3.5, 4.42))
  out.signs.push({
    text: 'Konditorei Zuckerhut',
    at: f.at(4.5, 3.58, 0.035),
    bearing: 180,
    w: 1.5,
    h: 0.13,
    kind: 'letters',
    fg: '#5b3d1f',
  })
  pipe(out, X9 + 8.42, 0, 7.6, { p: { mat: 'metal', tint: '#47443f' }, hopper: false, d: 0.1 }, true)
  pipe(out, X9 + 0.12, 4.4, 7.6, { p: { mat: 'metal', tint: '#4a4f4d' }, hopper: false, d: 0.1 }, true)
  houseNo(out, '9', X9 + 3.725, 1.72, 0.035)
  houseNo(out, '6', 0.72, 1.95)
  out.stain('ledge', f, 0, 2.9, L9, 3.97, 0.5)
  out.stain('ledge', f, g0, 9.2, g1, COR, 0.6)
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  six(out, fine)
  nine(out, fine)
  if (fine) {
    // hidden: what keeps the sun out of the rooms and off the glass
    skin(m, F, 0.2, X9 + L9 - 0.2, 0, 7.6, 0.95)
    for (const h of [3.9, 7.3]) floor(m, [[0.3, 0.95], [19.2, 0.95], [19.2, 7.7], [11.6, 10], [0.3, 10]], h) // prettier-ignore
    floor(m, [[X9 + 2, 0.4], [X9 + 7.1, 0.4], [X9 + 7.1, 3.4], [X9 + 2, 3.4]], 9.9) // prettier-ignore
  }
  return out
}

export default landmark({
  title: 'Michaelisplatz 6 und 9',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Michaelisplatz,_1,_Mitte,_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_B%C3%A4ckerei_Krimphove_--_2015_--_7423.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_B%C3%A4ckerei_Krimphove_--_2015_--_7422.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Michaelisplatz,_Krimphove_--_2022_--_4246.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Stadtmodell_am_Michaelisplatz_--_2022_--_1386.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Michaelisplatz,_Michaelisbrunnen_--_2014_--_6850.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Stadtmodell_am_Michaelisplatz_--_2016_--_2437.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
