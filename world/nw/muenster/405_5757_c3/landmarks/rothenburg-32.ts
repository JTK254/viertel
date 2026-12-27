// Rothenburg 32: a bank house of the years after the war, brick over a ground floor of yellow sandstone slabs. It is
// 17.7 m wide and stands on two pieces of the survey. Its roof storey steps back behind a balcony that runs along the
// whole front, under a flat zinc roof; only behind that begins the old tiled roof. The survey knows none of this and lets the
// tiles come down to the second floor. Measured from two photos solved together (one along the street from the west, one
// straight at the left end); roof from the aerial picture. Left out: the bank's name, colours and stickers.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { course, F, front, houseNo, name, pipe, row, site, windowOf } from './markt-parts.ts'
import { HOUSES, PLACE, SITE } from './rothenburg-32-plan.ts'
import { raise } from './rothenburg-plan.ts'

// ---- colours -------------------------------------------------------------------------------------------
const BRICK: Paint = { mat: 'brick', tint: '#775a53' },
  SAND = '#c6b99d', // slabs of the ground floor, each a little different
  STONE = { mat: 'plaster', tint: SAND } satisfies Paint,
  FRAME: Paint = { mat: 'plaster', tint: '#cabd9e' }, // round the windows of the first floor
  BLOCKS: Paint = { mat: 'ashlar', tint: '#c0b08f' },
  JOINT: Paint = { mat: 'plaster', tint: '#7d6d52' },
  SHADE: Paint = { mat: 'plaster', tint: '#4b463f' },
  WHITE = '#e4e4e0',
  PVC: Paint = { mat: 'paint', tint: WHITE },
  RENDER: Paint = { mat: 'plaster', tint: '#dcd7ca' },
  SMOOTH: Paint = { mat: 'plaster', tint: '#e2dfd6' },
  CREAM: Paint = { mat: 'plaster', tint: '#d6c8a8' },
  ZINC: Paint = { mat: 'paint', tint: '#566169' },
  FASCIA: Paint = { mat: 'plaster', tint: '#4d565e' }, // dull, or it mirrors the sun
  ROOF: Paint = { mat: 'metal', tint: '#929b9a' },
  STEEL: Paint = { mat: 'paint', tint: '#a4a9ab' },
  BOARDS: Paint = { mat: 'concrete', tint: '#a0937d' },
  GREY: Paint = { mat: 'paint', tint: '#a9aca8' },
  SIGN = '#275a4d'

// ---- measures ------------------------------------------------------------------------------------------
const L0 = -4.03, // party wall towards No 31
  L1 = 13.71, // party wall towards No 33
  AXES = [-2.28, 0.13, 2.51, 4.92, 7.29, 9.67, 12.04], // the same on all floors; the second and third are hidden in the photos
  BAND = [2.745, 3.55] as V2, // slabs over the shop windows
  LEDGE = 3.79, // top of the string course
  FLOOR = 9.49, // underside of the balcony
  BACK = 0.8, // how far the roof storey stands behind the brick
  EAVES = 12.64,
  KINK = [3.8, 13.02] as V2, // where the zinc ends and the tiles begin: depth and height
  RIDGE = [7.95, 16.69] as V2,
  OUT = 0.34, // how far the slab of the balcony stands out
  POSTS = Array.from({ length: 13 }, (_, i) => 13.34 - (12 - i) * 1.42),
  TALL = [5, 7, 10], // posts that reach over the eaves
  DRIVE = [-2.95, -0.4] as V2, // the driveway through the house
  PIERS: V2[] = [[-0.4, 0], [1.69, 2.03], [3.77, 4.11], [5.85, 6.19], [8.42, 8.78], [10.52, 10.85]], // prettier-ignore
  PANES: [V2, number][] = [[[0, 1.69], 0.85], [[2.03, 3.77], 2.84], [[4.11, 5.85], 4.92], [[6.19, 8.42], 7.22], [[10.85, 12.54], 11.62]], // prettier-ignore
  DOOR = [8.78, 10.52] as V2, // recess of the entrance
  RECESS = 0.68
/** The party walls run askew. x at a given depth. */
const left = (y: number) => (y < 0.84 ? -4.03 + 0.4458 * y : -3.66 + 0.45246 * (y - 0.84)),
  right = (y: number) => 13.71 + 0.19244 * y

/** A gutter along the front: half a pipe, open at the top. */
function gutter(m: Mesh, u0: number, u1: number, v: number, d: number, r: number, n: number) {
  m.paint(ZINC)
  const q = (i: number): V2 => [v - Math.sin((i / n) * Math.PI) * r, d + Math.cos((i / n) * Math.PI) * r]
  for (let i = 0; i < n; i++) {
    const [a, b] = [q(i), q(i + 1)]
    m.face([F.at(u0, b[0], b[1]), F.at(u1, b[0], b[1]), F.at(u1, a[0], a[1]), F.at(u0, a[0], a[1])])
  }
  m.face([F.at(u0, v - 0.015, d + r), F.at(u1, v - 0.015, d + r), F.at(u1, v - 0.015, d - r), F.at(u0, v - 0.015, d - r)], {
    mat: 'metal',
    tint: '#4d5356',
  })
}

// ---- windows -------------------------------------------------------------------------------------------
function upper(fine: boolean) {
  const first = AXES.map((_, i) => {
      const w = windowOf(
        { w: 1.21, h: 1.74, p: FRAME, sashes: 1, bars: [1, 1], frame: WHITE, fw: 0.09, deep: 0.18, sillOut: null, room: 'office', seed: i },
        fine,
      )
      if (fine) {
        // frame of four pieces of sandstone, and the white ledge the window stands on
        const m = w.part.m
        F.block(m, -0.73, 1.74, 0.73, 1.87, 0, 0.028, FRAME)
        F.block(m, -0.73, -0.135, 0.73, 0, 0, 0.028, FRAME)
        for (const s of [-1, 1]) F.block(m, s < 0 ? -0.73 : 0.605, 0, s < 0 ? -0.605 : 0.73, 1.74, 0, 0.028)
        F.block(m, -0.6, 0, 0.6, 0.07, -0.2, -0.05, PVC)
        w.part.stain('sill', F, -0.72, -0.8, 0.72, -0.13, 0.35)
      }
      return w
    }),
    second = AXES.map((_, i) => {
      const w = windowOf(
        { w: 1.16, h: 1.5, p: PVC, sashes: 1, bars: [1, 1], frame: WHITE, fw: 0.13, deep: 0.05, sillOut: null, room: 'home', seed: i + 20 },
        fine,
      )
      if (fine) {
        const m = w.part.m
        m.paint(PVC)
        for (const s of [-1, 1]) F.block(m, s < 0 ? -0.608 : 0.565, -0.01, s < 0 ? -0.565 : 0.608, 1.545, -0.02, 0.03)
        F.block(m, -0.565, 1.5, 0.565, 1.545, -0.02, 0.03)
        F.block(m, -0.63, -0.045, 0.63, -0.01, -0.03, 0.055, { mat: 'metal', tint: '#6b6f71' })
        w.part.stain('sill', F, -0.6, -0.75, 0.6, -0.05, 0.4)
      }
      return w
    })
  return AXES.flatMap((u, i) => [...row(first[i], 4.24, [u]), ...row(second[i], 7.49, [u])])
}

// ---- ground floor --------------------------------------------------------------------------------------
/** The slabs of the band, with open joints between them. */
function band(out: Part) {
  const m = out.m,
    r = random('band32'),
    [u0, u1] = [L0 + 0.2, L1 - 0.12],
    n = Math.round((u1 - u0) / 0.4925),
    s = (u1 - u0) / n,
    low = (a: number, b: number) => (a > DRIVE[0] - 0.02 && b < DRIVE[1] + 0.12 ? BAND[0] + 0.15 : BAND[0])
  F.block(m, u0, BAND[0], DRIVE[0] + 0.05, BAND[1], -0.02, 0.062, JOINT)
  F.block(m, DRIVE[0] + 0.05, BAND[0] + 0.15, DRIVE[1] - 0.05, BAND[1], -0.02, 0.062)
  F.block(m, DRIVE[1] - 0.05, BAND[0], u1, BAND[1], -0.02, 0.062)
  for (let i = 0; i < n; i++) {
    const [a, b] = [u0 + s * i, u0 + s * (i + 1)]
    F.panel(m, a + 0.004, low(a, b), b - 0.004, BAND[1], 0.07, { ...STONE, k: 0.9 + r() * 0.17 })
  }
  F.panel(m, u0, BAND[1] - 0.01, u1, LEDGE - 0.13, 0.004, SHADE)
  out.stain('ledge', F, u0, BAND[0], u1, BAND[1], 0.3, 0.075)
}
/** A pier of two slabs, one above the other. */
function pier(m: Mesh, u0: number, u1: number, cuts: number[], k: () => number) {
  const v = [-0.45, ...cuts, BAND[0]]
  F.panel(m, u0, -0.45, u1, BAND[0], -0.022, JOINT)
  for (let i = 0; i + 1 < v.length; i++)
    F.block(m, u0, v[i] + (i ? 0.004 : 0), u1, v[i + 1] - 0.004, -0.35, -0.01, { ...STONE, k: 0.9 + k() * 0.17 })
}
function shopWindow(out: Part, [a, b]: V2, mid: number) {
  const m = out.m,
    [d0, d1, g] = [-0.16, -0.07, -0.11]
  F.block(m, a, -0.45, b, 0.18, -0.3, -0.03, STONE)
  m.paint(PVC)
  F.block(m, a, 0.18, b, 0.35, d0, d1 + 0.015)
  F.block(m, a, 2.65, b, BAND[0] + 0.01, d0, d1)
  F.block(m, a, 0.35, a + 0.07, 2.65, d0, d1)
  F.block(m, b - 0.07, 0.35, b, 2.65, d0, d1)
  F.block(m, mid - 0.1, 0.35, mid + 0.1, 2.65, d0, d1)
  for (const [p, q] of [[a + 0.07, mid - 0.1], [mid + 0.1, b - 0.07]]) out.clear.face([F.at(p, 0.35, g), F.at(q, 0.35, g), F.at(q, 2.65, g), F.at(p, 2.65, g)], 'plain') // prettier-ignore
}
/** The room behind the glass: desks for talks between low screens, a counter opposite the entrance. */
function hall(): Part {
  const p = new Part(),
    m = p.m,
    r = random('hall32'),
    [x0, x1, y1, z1] = [0.04, 13.5, 4.3, 2.92],
    desk = (x: number, y: number, turn: number) => {
      const q = new Part()
      box(q.m, [0, 0, 0.72], 1.5, 0.75, 0.035, 0, { mat: 'wood', tint: '#b99a74' }, true)
      for (const s of [-1, 1]) box(q.m, [s * 0.68, 0, 0], 0.04, 0.66, 0.72, 0, { mat: 'paint', tint: '#d9d9d4' })
      box(q.m, [0.35, 0.05, 0.86], 0.5, 0.03, 0.31, 0.2, { mat: 'paint', tint: '#2c2f32' })
      box(q.m, [0.35, 0.06, 0.755], 0.05, 0.05, 0.11, 0.2)
      box(q.m, [-0.3, -0.1, 0.755], 0.21, 0.3, 0.012, 0.3, { mat: 'paint', tint: '#e6e4dc' })
      for (const [cx, cy, t] of [
        [-0.35, -0.75, 0],
        [0.4, -0.8, 0.3],
        [0, 0.8, Math.PI],
      ]) {
        // prettier-ignore
        const c = (dx: number, dy: number, z: number): V3 => [cx + dx * Math.cos(t) - dy * Math.sin(t), cy + dx * Math.sin(t) + dy * Math.cos(t), z]
        box(q.m, c(0, 0, 0.42), 0.46, 0.46, 0.07, t, { mat: 'paint', tint: '#51625c' })
        box(q.m, c(0, -0.22, 0.5), 0.44, 0.05, 0.42, t)
        box(q.m, c(0, 0, 0), 0.05, 0.05, 0.42, t, { mat: 'paint', tint: '#8a8d8e' })
      }
      p.put(shine(q, 0, 0.55), [x, y, 0.03], turn)
    }
  const w = new Part()
  w.m.face([[x0, 0.1, 0.03], [x1, 0.1, 0.03], [x1, y1, 0.03], [x0, y1, 0.03]], { mat: 'plaster', tint: '#5f5c56' }) // prettier-ignore
  w.m.face([[x0, y1, z1], [x1, y1, z1], [x1, 0.1, z1], [x0, 0.1, z1]], { mat: 'plaster', tint: '#dfddd6' }) // prettier-ignore
  w.m.face([[x0, y1, 0.03], [x1, y1, 0.03], [x1, y1, z1], [x0, y1, z1]], { mat: 'plaster', tint: '#d6d2c6' }) // prettier-ignore
  w.m.face([[x0, 0.1, 0.03], [x0, y1, 0.03], [x0, y1, z1], [x0, 0.1, z1]]) // prettier-ignore
  w.m.face([[x1, y1, 0.03], [x1, 0.1, 0.03], [x1, 0.1, z1], [x1, y1, z1]]) // prettier-ignore
  // a broad green field on the back wall, a counter, low screens between the desks
  w.m.face([[8.9, y1 - 0.02, 0.9], [11.9, y1 - 0.02, 0.9], [11.9, y1 - 0.02, 2.3], [8.9, y1 - 0.02, 2.3]], { mat: 'plaster', tint: '#4d7a6c' }) // prettier-ignore
  box(w.m, [10.4, 3.1, 0.03], 2.4, 0.6, 1.08, 0, { mat: 'paint', tint: '#dedcd5' })
  box(w.m, [10.4, 3.05, 1.11], 2.5, 0.75, 0.04, 0, { mat: 'wood', tint: '#a98660' }, true)
  for (const x of [1.95, 4.2, 6.4]) box(w.m, [x, 2.5, 0.03], 0.05, 2.6, 1.55, 0, { mat: 'paint', tint: '#cfd6d1' })
  // plants in tubs behind the glass
  for (const [x, h] of [
    [1.3, 1.5],
    [6.6, 1.25],
    [12.2, 1.6],
  ]) {
    // prettier-ignore
    lathe(w.m, [x, 0.62, 0.03], [[0.13, 0], [0.18, 0.36], [0.15, 0.36]], 8, { mat: 'paint', tint: '#5b5f60' })
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        l = 0.22 + r() * 0.16,
        z = 0.4 + (h - 0.4) * ((i + 1) / 9),
        c: V3 = [x, 0.62, z - 0.12],
        t: V3 = [x + Math.cos(a) * l, 0.62 + Math.sin(a) * l, z + 0.1],
        s: V3 = [-Math.sin(a) * 0.07, Math.cos(a) * 0.07, 0]
      const leaf = [
        c,
        [(c[0] + t[0]) / 2 + s[0], (c[1] + t[1]) / 2 + s[1], (c[2] + t[2]) / 2 + 0.06],
        t,
        [(c[0] + t[0]) / 2 - s[0], (c[1] + t[1]) / 2 - s[1], (c[2] + t[2]) / 2 + 0.06],
      ] as V3[]
      w.m.face(leaf, { mat: 'paint', tint: i % 2 ? '#55713f' : '#466336' })
      w.m.face([...leaf].reverse())
    }
  }
  shine(w, 0, 0.5)
  p.put(w, [0, 0, 0])
  for (const x of [1, 3.1, 5.3, 7.4, 9.6, 11.8]) for (const y of [1.1, 2.9]) m.face([[x - 0.6, y + 0.08, z1 - 0.01], [x + 0.6, y + 0.08, z1 - 0.01], [x + 0.6, y - 0.08, z1 - 0.01], [x - 0.6, y - 0.08, z1 - 0.01]], { mat: 'glow', tint: '#fff6e4' }) // prettier-ignore
  desk(1, 2.1, 0.1)
  desk(3.05, 2.2, Math.PI / 2)
  desk(5.3, 2.1, -0.08)
  desk(7.7, 2.5, 0.05)
  desk(12.4, 2.4, Math.PI / 2)
  return p
}
/** Entrance: a recess with a glazed door to the bank and a grey one to the stairs. */
function entrance(out: Part) {
  const m = out.m,
    [a, b] = DOOR,
    d = -RECESS,
    c = 9.7,
    top = BAND[0]
  m.face([F.at(a, -0.3, 0), F.at(a, -0.3, d), F.at(a, top, d), F.at(a, top, 0)], STONE)
  m.face([F.at(b, -0.3, d), F.at(b, -0.3, -0.01), F.at(b, 1.37, -0.01), F.at(b, 1.37, d)], { ...STONE, k: 0.93 })
  m.face([F.at(b, 1.376, d), F.at(b, 1.376, -0.01), F.at(b, top, -0.01), F.at(b, top, d)], STONE)
  m.face([F.at(a, top, d), F.at(b, top, d), F.at(b, top, 0), F.at(a, top, 0)], CREAM)
  F.block(m, a, -0.45, b, 0.03, d, 0.04, { mat: 'concrete', tint: '#8f8b83' })
  F.panel(m, a + 0.12, 0.034, a + 0.13, 0.035, d) // keeps the mat below from being the first thing in the recess
  m.face([F.at(a + 0.15, 0.035, -0.12), F.at(b - 0.15, 0.035, -0.12), F.at(b - 0.15, 0.035, d + 0.1), F.at(a + 0.15, 0.035, d + 0.1)], {
    mat: 'plaster',
    tint: '#3c3d3d',
  })
  // the glazed door
  m.paint(PVC)
  F.block(m, a, 0.03, a + 0.08, top, d - 0.06, d + 0.02)
  F.block(m, c - 0.08, 0.03, c, top, d - 0.06, d + 0.02)
  F.block(m, a + 0.08, 2.18, c - 0.08, 2.27, d - 0.06, d + 0.02)
  F.block(m, a + 0.08, 0.03, c - 0.08, 0.2, d - 0.05, d + 0.01)
  F.block(m, a + 0.08, top - 0.07, c - 0.08, top, d - 0.06, d + 0.02)
  out.clear.face(
    [F.at(a + 0.08, 0.2, d - 0.02), F.at(c - 0.08, 0.2, d - 0.02), F.at(c - 0.08, 2.18, d - 0.02), F.at(a + 0.08, 2.18, d - 0.02)],
    'plain',
  )
  out.clear.face(
    [
      F.at(a + 0.08, 2.27, d - 0.02),
      F.at(c - 0.08, 2.27, d - 0.02),
      F.at(c - 0.08, top - 0.07, d - 0.02),
      F.at(a + 0.08, top - 0.07, d - 0.02),
    ],
    'plain',
  )
  tube(m, [F.at(c - 0.17, 0.75, d + 0.07), F.at(c - 0.17, 1.75, d + 0.07)], 0.016, 6, { mat: 'metal', tint: '#b9bdbe' })
  // the grey door: frame, leaf, a fixed panel over it, plate and knob
  F.block(m, c, 0.03, b, top, d - 0.06, d - 0.02, { mat: 'paint', tint: '#8f928e' })
  F.block(m, c + 0.05, 0.05, b - 0.05, 2.1, d - 0.05, d, GREY)
  F.block(m, c + 0.05, 2.14, b - 0.05, top - 0.04, d - 0.05, d, GREY)
  F.block(m, c + 0.1, 0.92, c + 0.17, 1.22, d, d + 0.012, { mat: 'metal', tint: '#6c7072' })
  lathe(
    m,
    F.at(c + 0.135, 1.04, d + 0.05),
    [
      [0.001, -0.03],
      [0.03, -0.02],
      [0.03, 0.02],
      [0.001, 0.03],
    ],
    8,
  )
  out.signs.push({ text: 'Praxis, 1. Stock', at: F.at(b - 0.24, 1.55, d + 0.006), bearing: 180, w: 0.3, h: 0.14, kind: 'plate' })
}
/** The way into the yard, under the left end of the house. It runs askew like the party walls. */
function driveway(out: Part, fine: boolean) {
  const m = out.m,
    top = BAND[0] + 0.15,
    A: V2[] = [[DRIVE[0], 0.02], [DRIVE[0], 0.4], [-0.86, 6.58]], // prettier-ignore
    B: V2[] = [[DRIVE[1], 0.02], [DRIVE[1], 0.4], [2.08, 6.66]], // prettier-ignore
    G = [
      [-0.2, -0.17],
      [-0.3, -0.26],
      [-0.49, -0.43],
      [-0.44, -0.4],
      [-0.39, -0.33],
    ], // the ground as the block has it, a finger above
    at = (l: V2[], t: number): V2 =>
      t < 0.06
        ? [l[0][0], l[0][1] + ((l[1][1] - l[0][1]) * t) / 0.06]
        : [l[1][0] + ((l[2][0] - l[1][0]) * (t - 0.06)) / 0.94, l[1][1] + ((l[2][1] - l[1][1]) * (t - 0.06)) / 0.94],
    wall: Paint = { mat: 'plaster', tint: '#cfccc3' }
  for (const [l, s] of [
    [A, 1],
    [B, -1],
  ] as [V2[], number][])
    for (const i of [1, 0]) {
      const [p, q] = s > 0 ? [l[i], l[i + 1]] : [l[i + 1], l[i]],
        f = (z0: number, z1: number, paint: Paint) => m.face([[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]], paint) // prettier-ignore
      f(-0.7, 0.05, { mat: 'plaster', tint: '#85827b' })
      f(0.05, top, i ? wall : STONE)
      out.hit.face([
        [p[0], p[1], -0.7],
        [q[0], q[1], -0.7],
        [q[0], q[1], top],
        [p[0], p[1], top],
      ])
    }
  m.face(
    [
      [...A[2], top],
      [...B[2], top],
      [...B[0], top],
      [...A[0], top],
    ] as V3[],
    { mat: 'plaster', tint: '#bdb9ae' },
  )
  const T = [-0.005, 0.25, 0.5, 0.75, 1]
  m.paint({ mat: 'paving-small', tint: '#7f7a72' })
  for (let i = 0; i < 4; i++) {
    const [a, b, c, d] = [at(A, Math.max(0, T[i])), at(B, Math.max(0, T[i])), at(B, T[i + 1]), at(A, T[i + 1])]
    m.face([
      [...a, G[i][0]],
      [...b, G[i][1]],
      [...c, G[i + 1][1]],
      [...d, G[i + 1][0]],
    ] as V3[])
  }
  if (!fine) return
  // door to the stairs in the right wall, and a bulkhead lamp over it
  const n = [B[2][0] - B[1][0], B[2][1] - B[1][1]],
    l = Math.hypot(n[0], n[1]),
    p = new Part()
  F.block(p.m, -0.56, -0.42, 0.56, 1.75, 0, 0.03, { mat: 'paint', tint: '#a4a6a2' })
  F.block(p.m, -0.48, -0.38, 0.48, 1.67, 0.03, 0.05, { mat: 'paint', tint: '#c9cac5' })
  F.block(p.m, -0.42, 0.6, -0.36, 0.84, 0.05, 0.06, { mat: 'metal', tint: '#8b8f90' })
  tube(p.m, [F.at(-0.39, 0.74, 0.09), F.at(-0.27, 0.74, 0.09)], 0.012, 5)
  F.block(p.m, -0.12, 1.95, 0.12, 2.09, 0, 0.09, { mat: 'glow', tint: '#f4ead2' })
  out.put(p, [B[1][0] + n[0] * 0.55, B[1][1] + n[1] * 0.55, 0], Math.atan2(-n[1] / l, -n[0] / l))
}
function ground(out: Part, fine: boolean) {
  const m = out.m,
    r = random('piers32')
  F.panel(m, L0, -0.6, L0 + 0.2, LEDGE - 0.1, 0, BRICK)
  F.panel(m, L1 - 0.12, -0.6, L1, LEDGE - 0.1, 0)
  if (fine) {
    band(out)
    pier(m, L0 + 0.2, DRIVE[0], [0.725, 1.725], r)
    for (const [a, b] of PIERS) pier(m, a, b, [1.37], r)
    F.panel(m, 12.54, -0.45, L1 - 0.12, 2.62, -0.01, BLOCKS)
    F.block(m, 12.54, 2.62, L1 - 0.12, BAND[0], -0.02, 0.03, SHADE)
    for (const [w, mid] of PANES) shopWindow(out, w, mid)
    entrance(out)
    out.put(hall(), [0, 0, 0])
    // nobody sees it: turned away from the sun, it keeps the light out of the house and the driveway
    m.face([F.at(L1, -0.5, -0.5), F.at(DRIVE[1], -0.5, -0.5), F.at(DRIVE[1], FLOOR, -0.5), F.at(L1, FLOOR, -0.5)], SHADE)
    m.face([F.at(DRIVE[1], 2.95, -0.5), F.at(L0 + 0.3, 2.95, -0.5), F.at(L0 + 0.3, FLOOR, -0.5), F.at(DRIVE[1], FLOOR, -0.5)])
  } else {
    F.panel(m, L0 + 0.2, -0.5, DRIVE[0], BAND[0], 0, STONE)
    F.panel(m, DRIVE[1], -0.5, L1 - 0.12, BAND[0], 0)
    F.block(m, L0 + 0.2, BAND[0] + 0.1, L1 - 0.12, BAND[1], 0, 0.07)
    const look = {
      w: 1.7,
      h: 2.4,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: WHITE,
      fw: 0.14,
      deep: 0.1,
      arch: 0,
      room: 'shop' as const,
    }
    for (const [w] of PANES) out.panes.add(F, w[0], 0.18, w[1], BAND[0], 0.02, look, 0.4, 0)
    F.panel(m, DOOR[0], 0, DOOR[1], BAND[0], 0.02, { mat: 'paint', tint: '#6f6d68' })
  }
  driveway(out, fine)
  course(out, L0 + 0.18, L1 - 0.1, LEDGE, [[0, -0.14], [0.11, -0.14], [0.11, -0.065], [0, 0]], STONE, fine, 0.25) // prettier-ignore
  // what one bumps into: the closed parts of the front and the recess
  const hit = (a: number, b: number, d = 0) => F.panel(out.hit, a, -0.6, b, 3.6, d)
  hit(L0, DRIVE[0])
  hit(DRIVE[1], DOOR[0])
  hit(DOOR[1], L1)
  hit(DOOR[0], DOOR[1], -RECESS)
  out.hit.face([F.at(DOOR[0], -0.6, 0), F.at(DOOR[0], -0.6, -RECESS), F.at(DOOR[0], 3, -RECESS), F.at(DOOR[0], 3, 0)])
  out.hit.face([F.at(DOOR[1], -0.6, -RECESS), F.at(DOOR[1], -0.6, 0), F.at(DOOR[1], 3, 0), F.at(DOOR[1], 3, -RECESS)])
}

// ---- balcony and roof storey ---------------------------------------------------------------------------
function balcony(out: Part, fine: boolean) {
  const m = out.m,
    [a, b] = [POSTS[0] - 0.12, POSTS[12] + 0.12]
  F.block(m, L0 + 0.02, FLOOR, L1 - 0.01, FLOOR + 0.1, -BACK - 0.05, 0.01, BOARDS)
  F.block(m, a, FLOOR, b, FLOOR + 0.12, 0, OUT, BOARDS)
  F.panel(m, a, FLOOR + 0.01, b, FLOOR + 0.125, OUT + 0.006, SMOOTH)
  gutter(m, a - 0.02, b + 0.12, 9.54, OUT + 0.08, 0.065, fine ? 5 : 2)
  m.paint(STEEL)
  F.block(m, a + 0.1, 10.58, b - 0.1, 10.625, 0.385, 0.435)
  if (!fine) return
  F.block(m, a + 0.1, 10.44, b - 0.1, 10.475, 0.395, 0.425)
  F.block(m, a + 0.1, 9.67, b - 0.1, 9.7, 0.395, 0.425)
  const bar = (u: number, v0: number, v1: number, d: number, w = 0.007) => {
    F.panel(m, u - w, v0, u + w, v1, d)
    m.face([F.at(u - w, v0, d - 0.02), F.at(u - w, v0, d), F.at(u - w, v1, d), F.at(u - w, v1, d - 0.02)])
    m.face([F.at(u + w, v0, d), F.at(u + w, v0, d - 0.02), F.at(u + w, v1, d - 0.02), F.at(u + w, v1, d)])
  }
  POSTS.forEach((u, i) => {
    const tall = TALL.includes(i)
    m.paint(STEEL)
    F.block(m, u - 0.022, FLOOR, u + 0.022, tall ? 12.08 : 10.58, 0.38, tall ? 0.43 : 0.42)
    if (i < 12) for (let k = 1; k < 11; k++) bar(u + (1.42 * k) / 11, 9.7, 10.44, 0.415)
    // bracket under the slab with its end turned up
    F.block(m, u + 0.024, 9.43, u + 0.074, FLOOR, 0, 0.5, { mat: 'metal', tint: '#565a5b' })
    F.block(m, u + 0.024, 9.43, u + 0.074, 9.71, 0.49, 0.515, STEEL)
    if (tall) {
      tube(m, [F.at(u, 12.06, 0.41), F.at(u + 0.12, 12.24, -BACK)], 0.018, 5, { mat: 'metal', tint: '#77766f' })
      F.block(m, u + 0.05, 12.17, u + 0.19, 12.3, -BACK, -BACK + 0.012)
    }
  })
  // the rail turns back to the wall at both ends
  m.paint(STEEL)
  for (const u of [POSTS[0], POSTS[12]]) {
    for (const [v0, v1] of [[10.58, 10.625], [10.44, 10.475], [9.67, 9.7]]) F.block(m, u - 0.02, v0, u + 0.02, v1, 0, 0.385) // prettier-ignore
    for (const d of [0.1, 0.2, 0.3]) F.block(m, u - 0.007, 9.7, u + 0.007, 10.44, d - 0.01, d + 0.01)
  }
  out.stain('ledge', F, a, FLOOR - 1.2, b, FLOOR, 0.35)
}
function attic(out: Part, fine: boolean) {
  const p = new Part(),
    [a, b] = [left(BACK) + 0.01, right(BACK) - 0.01],
    ring: V2[] = [[a, 9.5], [b, 9.5], [b, 12.32], [a, 12.32]], // prettier-ignore
    spots = AXES.map((u, i) => {
      const w = windowOf(
        {
          w: 1.12,
          h: 1.4,
          p: SMOOTH,
          sashes: 1,
          bars: [1, 1],
          frame: '#eceae4',
          fw: 0.07,
          deep: 0.27,
          sillOut: null,
          room: 'home',
          seed: i + 40,
        },
        fine,
      )
      if (fine) {
        const m = w.part.m
        m.paint(SMOOTH)
        F.block(m, -0.62, 1.4, 0.62, 1.46, -0.01, 0.008)
        for (const s of [-1, 1]) F.block(m, s < 0 ? -0.62 : 0.56, -0.5, s < 0 ? -0.56 : 0.62, 1.4, -0.01, 0.008)
      }
      return row(w, 10.44, [u])[0]
    })
  front(p, ring, RENDER, spots, fine)
  out.put(p, [0, BACK, 0])
  const m = out.m,
    [u0, u1] = [L0 + 0.12, L1 + 0.02],
    d = -0.6 // the zinc board under the gutter
  m.face([F.at(u0, 12.28, -BACK), F.at(u1, 12.28, -BACK), F.at(u1, 12.28, d), F.at(u0, 12.28, d)].reverse(), CREAM)
  F.panel(m, u0, 12.28, u1, 12.6, d, FASCIA)
  m.face([F.at(u0, 12.28, -BACK), F.at(u0, 12.28, d), F.at(u0, 12.6, d), F.at(u0, 12.6, -BACK)])
  gutter(m, u0 - 0.03, u1, EAVES, d + 0.11, 0.095, fine ? 5 : 2)
  m.face(
    [
      [u0, 0.5, EAVES],
      [u1 + 0.05, 0.5, EAVES],
      [right(KINK[0]), KINK[0], KINK[1]],
      [left(KINK[0]), KINK[0], KINK[1]],
    ],
    ROOF,
  )
  if (!fine) return
  F.block(m, u0, 12.28, u1, 12.31, d, d + 0.02, CREAM)
  m.paint(ZINC)
  for (let u = u0 + 0.2; u < u1; u += 0.313) {
    F.panel(m, u - 0.01, 12.31, u + 0.01, 12.55, d + 0.03)
    m.face([F.at(u - 0.01, 12.31, d), F.at(u - 0.01, 12.31, d + 0.03), F.at(u - 0.01, 12.55, d + 0.03), F.at(u - 0.01, 12.55, d)])
    m.face([F.at(u + 0.01, 12.31, d + 0.03), F.at(u + 0.01, 12.31, d), F.at(u + 0.01, 12.55, d), F.at(u + 0.01, 12.55, d + 0.03)])
  }
  // the plastered end of No 33's wall beside the balcony
  const e: V2[] = [[0.03, 9.6], [0.82, 9.6], [0.82, 12.5], [0.03, 12.5]] // prettier-ignore
  m.face(e.map(([y, z]): V3 => [13.6, y, z]).reverse(), { mat: 'plaster', tint: '#e2e5e8' })
  m.face([[13.6, 0.03, 9.6], [L1, 0.03, 9.6], [L1, 0.03, 12.5], [13.6, 0.03, 12.5]], BRICK) // prettier-ignore
  F.block(m, 13.56, 12.5, L1 + 0.03, 12.57, -0.85, 0.02, FASCIA)
}
/** Walls to the yard and the tiled roof, grown by the kit on corrected planes. */
function body(out: Part, fine: boolean) {
  const main = HOUSES['43fa4eb3'],
    z = -0.51,
    l = (y: number, h: number): V3 => [left(y), y, h],
    r = (y: number, h: number): V3 => [right(y), y, h],
    [k, kz] = KINK,
    [t, tz] = RIDGE
  raise(
    {
      ...main,
      foot: [[16.41, 14.03], [5.67, 14], [2.41, 6.68], [-1.09, 6.52], [-3.66, 0.84], [L0, 0.01], [L1, 0]], // prettier-ignore
      walls: [
        [[2.41, 6.68, 15.55], [5.67, 14, 12.64], [5.67, 14, z], [2.41, 6.68, z]],
        [[5.67, 14, 12.64], [16.41, 14.03, 12.63], [16.41, 14.03, z], [5.67, 14, z]],
        [[5.67, 14, 12.64], [2.41, 6.68, 15.55], [2.98, 7.96, 16.69]],
        [[2.41, 6.68, 3], [-1.09, 6.52, 3], [-1.09, 6.52, 15.43], [2.41, 6.68, 15.55]],
        [r(14.03, 12.63), r(t, tz), r(k, kz), r(BACK, 12.6), r(BACK, z), r(14.03, z)],
        [l(6.52, z), l(BACK, z), l(BACK, 12.6), l(k, kz), l(6.52, 15.43)],
      ], // prettier-ignore
      roofs: [
        [l(k, kz), r(k, kz), r(t, tz), [2.98, t, tz], [2.41, 6.68, 15.55], [-1.09, 6.52, 15.43]],
        [r(t, tz), [16.41, 14.03, 12.63], [5.67, 14, 12.64], [2.98, t, tz]],
      ], // prettier-ignore
      edit: {
        style: 'town-plaster', wall: { mat: 'plaster', tint: '#cdc8bc' }, trim: { mat: 'plaster', tint: '#cfcabd' }, roof: { mat: 'roof-tile', tint: '#8a5441' },
        floors: 4, ground: 3.6, storey: 3.2, bay: 2.4, win: { w: 1.1, h: 1.5, sashes: 1, bars: [1, 1], frame: WHITE }, surround: 'none', course: 'none', cornice: 'none',
        eave: 0, verge: 0, gutter: null, dormers: 'none', chimneys: 0, skylights: 0, door: 'none', shop: [],
      }, // prettier-ignore
    },
    PLACE,
    out,
    fine,
  )
  if (!fine) return
  // three small vents of sheet metal in the tiles
  for (const x of [1.1, 4.4, 10.2]) prism(out.m, [[x, 4.7], [x + 0.45, 4.7], [x + 0.45, 5.2], [x, 5.2]], 13.8, 14.45, ROOF) // prettier-ignore
}

/** A white box sign with bulging sides, standing out from the wall; the name is on both. */
function boxSign(out: Part, u: number, fine: boolean) {
  if (!fine) return
  const m = out.m,
    [v0, v1, d0, d1] = [2.98, 3.45, 0.16, 0.94],
    half = [0.055, 0.1, 0.12, 0.1, 0.055],
    side = (s: number) => half.map((w, i): V2 => [u + s * w, -(d0 + ((d1 - d0) * i) / 4)])
  // lit from inside, by day as well
  prism(m, [...side(1), ...side(-1).reverse()].reverse(), v0, v1, { mat: 'glow', tint: '#c4c9c6' })
  m.face(
    [...side(1), ...side(-1).reverse()].map(([x, y]): V3 => [x, y, v0]),
    { mat: 'paint', tint: '#b9bbb8' },
  )
  for (const v of [v0 + 0.08, v1 - 0.1]) F.block(m, u - 0.015, v, u + 0.015, v + 0.03, 0.06, d0 + 0.02, { mat: 'metal', tint: '#6f7374' })
  for (const s of [-1, 1])
    out.signs.push({
      text: 'Stadtbank',
      at: [u + s * 0.126, -(d0 + d1) / 2, (v0 + v1) / 2],
      bearing: s > 0 ? 90 : 270,
      w: 0.56,
      h: 0.12,
      kind: 'letters',
      fg: SIGN,
    })
}

export function build(fine: boolean): Part {
  const out = new Part()
  front(out, [[L0, LEDGE - 0.15], [L1, LEDGE - 0.15], [L1, FLOOR + 0.05], [L0, FLOOR + 0.05]], BRICK, upper(fine), fine) // prettier-ignore
  ground(out, fine)
  balcony(out, fine)
  attic(out, fine)
  body(out, fine)
  const zinc: Paint = { mat: 'paint', tint: '#929ca0' }
  pipe(out, 13.6, -0.1, 9.12, { p: zinc, d: 0.13 }, fine)
  pipe(out, -3.93, -0.3, 9.12, { p: zinc, d: 0.1 }, fine)
  name(out, 'STADTBANK', 9.98, 3.15, 3.5, 0.42, SIGN, 0.09)
  boxSign(out, -3.42, fine)
  boxSign(out, 13.2, fine)
  if (fine) houseNo(out, '32', 10.685, 1.95, 0)
  return out
}

export default landmark({
  title: 'Rothenburg 32',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg,_1,_Mitte,_Münster.jpg (GeorgDerReisende, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:Münster,_Rothenburg_31_--_2020_--_7977.jpg (Dietmar Rabich, CC BY-SA 4.0; left end)',
    'Geobasis NRW: building models, terrain and aerial picture',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
