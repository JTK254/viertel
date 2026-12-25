// The faculty of law from 1957: five wings around a court, clinker on a base of smooth stone, tall reading rooms on the street side and three
// rows of offices elsewhere. Two walks cross it: a barrel vault from the street, and a covered walk of 75 m through the north wing.
import { wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { ring } from './fassade.ts'
import { evergreen, YEW } from './immergruen.ts'
import { CEIL, portals, solid, walk } from './juridicum-gang.ts'
import { flight, globe, hall, reading } from './juridicum-halle.ts'
import {
  A1,
  A2,
  along,
  angle,
  BASE,
  BRICK,
  C1,
  C2,
  C3,
  C4,
  CREAM,
  DARK,
  doorway,
  E2,
  E3,
  eaves,
  facade,
  far,
  flat,
  front,
  GRID,
  H1,
  H2,
  map,
  meet,
  N1,
  N2,
  OVER,
  P1,
  P2,
  PALE,
  pipe,
  RIDGE,
  RISE,
  side,
  SOFFIT,
  spread,
  STONE,
  TALL,
  TILE,
  TOP,
  UPRIGHT,
  W1,
  W2,
  W3,
  WALL,
  WHITE,
  windows,
  ZINC,
  type Look,
} from './juridicum-teile.ts'
import { tower } from './juridicum-turm.ts'

const TURN = (-20.03 * Math.PI) / 180
/** Rows of the offices: lower edge of the opening above the model's ground. */
const ROWS = [9.82, 6.22, 2.63],
  OFFICE: Look = { upright: 0.37 },
  SLIT: Look = { reveal: STONE, transom: 0, sashes: 2, fw: 0.07, room: 'dark', deep: 0.27 }

export default landmark({
  title: 'Juridicum, Universitätsstraße',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OK3',
    'https://commons.wikimedia.org/wiki/File:Universitaetstr14-16_Juridicum_A_IMG_9752a.jpg',
    'https://commons.wikimedia.org/wiki/File:Universitaetstr14-16_Juridicum_B_IMG_9774a.jpg',
    'https://commons.wikimedia.org/wiki/File:Universitaetstr14-16_Juridicum_C_IMG_9771a.jpg',
    'https://commons.wikimedia.org/wiki/File:Universitaetstr14-16_Juridicum_D_IMG_9776a.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Juridicum_05.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Juridicum_08.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Juridikum_6597.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Juridicum_der_Universit%C3%A4t_M%C3%BCnster,_Glockenturm_--_2025_--_8774.jpg',
  ],
  at: [191.85, 174.85],
  bearing: 180,
  z: 56.19,
  build({ fine }) {
    const out = new Part(),
      win = windows(fine),
      { east, west } = portals()
    out.put(hall(fine, [-44.5, 25.25, 22.02]), [0, 0, 0], TURN)

    /** Offices on the common grid: `n` axes from `u0`, three rows and a cellar window each in the base. */
    const offices = (
      a: V2,
      b: V2,
      u0: number,
      n: number,
      o: {
        rows?: number[]
        pipes?: number[]
        skip?: (i: number, row: number) => boolean
        more?: Opening[]
        bare?: (i: number) => boolean
        /** Lower edge and height of the cellar windows. */ cellar?: V2
      } = {},
    ) => {
      const [cv, ch] = o.cellar ?? [0.05, 0.92],
        us = Array.from({ length: n }, (_, i) => u0 + i * GRID),
        up = us.flatMap((u, i) => (o.rows ?? ROWS).filter((_, k) => !o.skip?.(i, k)).map(v => win(u, v, 1.24, 2.16, OFFICE))),
        low = us.filter((_, i) => !o.bare?.(i)).map(u => win(u, cv, 1.06, ch, SLIT)),
        f = facade(out, a, b, low, [...up, ...(o.more ?? [])], fine)
      for (const u of o.pipes ?? []) pipe(out.m, f, u, fine)
      return f
    }
    /** As many axes as fit, the same distance to both corners. */
    const bays = (a: V2, b: V2, pipes: number[] = [], cellar?: V2) => {
      const edge = 0.8
      const l = far(a, b),
        n = Math.max(1, Math.floor((l - 2 * edge) / GRID) + 1)
      return offices(a, b, (l - (n - 1) * GRID) / 2, n, { pipes, cellar })
    }
    const cutE = [east.u0, east.u1].map(u => along(P2, E2, u)),
      cutW = [west.u0, west.u1].map(u => along(W2, W1, u))
    // east front, both sides of the portal, and round the north to Krummer Timpen
    const eu = far(P2, cutE[0])
    offices(P2, cutE[0], eu - 3.1 - 30 * GRID, 31, { pipes: [1.25, eu - 38.1, eu - 20.19, eu - 5.54] })
    offices(cutE[1], E2, 3.12, Math.floor((far(cutE[1], E2) - 4) / GRID) + 1, { pipes: [5.57, 20.21] })
    bays(E2, E3)
    bays(E3, N1, [1])
    bays(N1, N2, [0.4, 22, 41])
    bays(N2, W3)
    bays(W3, W2)
    // Krummer Timpen: no photo stands far enough back; the measured rhythm of the east front, turned round
    const nu = far(W2, cutW[0])
    offices(W2, cutW[0], nu - 3.12 - Math.floor((nu - 4) / GRID) * GRID, Math.floor((nu - 4) / GRID) + 1, { pipes: [nu - 5.57] })
    offices(cutW[1], W1, 3.1, Math.floor((far(cutW[1], W1) - 3.9) / GRID) + 1, { pipes: [5.54, 20.19, 38.1] })
    bays(W1, A2, [0.3])
    bays(A2, A1)
    // the head towards the street: reading rooms on its west side, bare brick with a loggia to the south
    const l = far(P1, H1),
      row = (k: number) => l - 2.92 - k * GRID,
      high = Array.from({ length: 8 }, (_, k) => l - 4.14 - k * TALL),
      hw = side(P1, H1)
    facade(
      out,
      P1,
      H1,
      [],
      [
        ...Array.from({ length: 13 }, (_, k) => win(row(k), 9.82, 1.24, 2.16, OFFICE)),
        ...reading(out, hw, high, fine, { box: () => true }),
      ],
      fine,
    )
    pipe(out.m, hw, l - 0.8, fine)
    // runs on behind the corner, or daylight shows in the joint of the two wings
    hw.panel(out.m, -0.4, -1.2, 0.02, TOP + 0.3, -0.005, BRICK)
    south(out, fine)
    // the lawn lies higher here than elsewhere
    bays(H2, P2, [12], [0.36, 0.72])
    // the court: 30 axes in both long wings
    const wc = offices(C1, C4, 0.87, 30, { pipes: [24.55], bare: i => i === 15 }),
      lc = far(C3, C2),
      ec = offices(C3, C2, lc - 0.79 - 29 * GRID, 30, {
        skip: (i, k) => i === 27 && k === 2,
        bare: i => i === 27 || i === 26,
        more: [win(lc - 4.06, 1.8, 1.24, 2.99, { transom: 0.77, upright: 0.37 })],
      })
    if (fine) {
      out.on(wc, grille(1.06, 0.92), 0.87 + 15 * GRID, 0.05)
      for (const u of [20.5, 27.1]) out.on(wc, globe(), u, 1.72)
      rail(out, wc, 5.5, 11.4, 1.75, 0.83)
      out.on(ec, globe(), lc - 4.15, 5.2)
      out.on(ec, flight({ s: -1, land: [3.3, 5.1], out: [0.02, 2.16], way: [0.85, 2.16], z: 1.8, run: 2.2, low: -0.02, steps: 9 }), lc, 0)
    }
    // above the walk: two rows, and a band of stone that carries the bricks
    const over = far(C4, C3),
      f = wall(
        out,
        C4,
        C3,
        CEIL + 0.42,
        TOP,
        BRICK,
        spread(26, over / 2 - 12.5 * GRID, over / 2 + 12.5 * GRID).flatMap(u => [
          win(u, 9.82, 1.24, 2.16, OFFICE),
          win(u, 6.22, 1.24, 2.16, OFFICE),
        ]),
        fine,
      )
    f.block(out.m, 0, CEIL - 0.14, over, CEIL + 0.42, -0.4, 0.02, PALE)
    if (fine) f.panel(out.m, 0.8, CEIL + 0.1, over - 0.8, TOP + 0.3, -0.8, BRICK)
    if (fine) {
      // Behind the corner of the court, where a wall in the shade begins right beside the one that shades it. Above the walk it reaches further.
      ec.panel(out.m, -0.5, -1.2, 0.9, TOP + 0.3, -0.8, STONE)
      ec.panel(out.m, -6, CEIL + 0.7, -0.4, TOP + 0.3, -0.8, STONE)
      // and the same at its other end, where it meets the reading rooms
      ec.panel(out.m, lc - 0.9, -1.2, lc + 5, TOP + 0.3, -0.8, STONE)
    }
    walk(out, fine)

    roof(out, fine)
    garden(out, fine)
    const e = side(P2, E2)
    out.put(tower(fine), [...map(243.34, 227.92), 0], angle(e))
    bodies(out.hit)
    return out
  },
})

/** Slats of an air intake in the base. */
function grille(w: number, h: number): Part {
  const p = new Part(),
    f = new Face([-w / 2, 0, 0], [0, -1, 0])
  f.panel(p.m, 0, 0, w, h, 0.004, DARK)
  for (let v = 0.05; v < h - 0.04; v += 0.085) f.block(p.m, 0.04, v, w - 0.04, v + 0.03, 0, 0.03, ZINC)
  f.block(p.m, 0, 0, w, 0.04, 0, 0.035, ZINC)
  f.block(p.m, 0, h - 0.04, w, h, 0, 0.035, ZINC)
  return p
}
/** A low rail of two galvanised tubes, `d` metres before a front. */
function rail(out: Part, f: Face, u0: number, u1: number, d: number, top: number) {
  for (const v of [top, top - 0.4]) tube(out.m, [f.at(u0, v, d), f.at(u1, v, d)], 0.024, 8, ZINC)
  const n = Math.round((u1 - u0) / 1.5)
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n
    tube(out.m, [f.at(u, -0.4, d), f.at(u, top, d)], 0.024, 8, ZINC)
  }
}
/** The south front of the head: bare clinker with one loggia under the eaves, and doors and small windows along the ground. */
function south(out: Part, fine: boolean) {
  const f = side(H1, H2),
    L = far(H1, H2),
    m = out.m,
    win = windows(fine),
    [a, b, floor, deep] = [6.44, 8.89, 8.86, 1.3],
    [d1, d2] = [doorway(6.425, 1.15, 2.1), doorway(9.055, 1.17, 2.1)],
    small = [2.79, 4.765, 10.63].map(u => win(u, BASE + 0.01, 1, 0.89, { transom: 0, sashes: 1, fw: 0.1, deep: 0.2, upright: 0.25 })),
    hollow: Opening = {
      u: (a + b) / 2,
      v: floor,
      part: new Part(),
      ring: g => [g.at(a, floor), g.at(b, floor), g.at(b, TOP - 0.02), g.at(a, TOP - 0.02)],
    }
  front(out, f, 0, L, [], [...small, hollow], [d1, d2], fine, false)
  pipe(m, f, L - 0.25, fine)
  if (!fine) {
    f.panel(m, a, floor, b, TOP - 0.02, 0.01, DARK)
    f.block(m, 6.03, 8.66, 9.17, floor, 0, 0.4, WHITE)
    for (const g of [d1, d2]) f.panel(m, g.l, -0.1, g.r, 2.1, 0.01, CREAM)
    return
  }
  // the skin against the bright line at the foot, below and beside the loggia
  f.panel(m, 0.8, -1.2, L - 0.8, floor - 0.3, -0.8, BRICK)
  out.on(f, grille(0.98, 0.89), 12.59, BASE + 0.01)
  out.on(f, globe(), 6.48, 2.48)
  for (const g of [d1, d2]) {
    const n: V3[] = [f.t, [-f.t[0], -f.t[1], 0]]
    for (const [i, u] of [g.l, g.r].entries())
      flat(m, [f.at(u, -0.6, 0), f.at(u, -0.6, -0.25), f.at(u, 2.1, -0.25), f.at(u, 2.1, 0)], n[i], STONE)
    flat(m, [f.at(g.l, 2.1, 0), f.at(g.r, 2.1, 0), f.at(g.r, 2.1, -0.25), f.at(g.l, 2.1, -0.25)], [0, 0, -1], BRICK)
    f.panel(m, g.l, -0.6, g.r, 2.1, -0.25, CREAM)
    f.block(m, g.l, -0.6, g.r, -0.12, -0.25, 0.1, PALE)
    f.block(m, g.r - 0.17, 0.95, g.r - 0.05, 0.98, -0.25, -0.19, ZINC)
    f.panel(m, g.l - 0.1, 2.1, g.r + 0.1, 2.35, 0.006, UPRIGHT)
  }
  // loggia: brick cheeks, a dark glazed door behind, a white slab and railing in front
  for (const [u, s] of [
    [a, 1],
    [b, -1],
  ])
    flat(m, [f.at(u, floor, 0), f.at(u, floor, -deep), f.at(u, TOP, -deep), f.at(u, TOP, 0)], [f.t[0] * s, f.t[1] * s, 0], BRICK)
  flat(m, [f.at(a, floor, 0), f.at(b, floor, 0), f.at(b, floor, -deep), f.at(a, floor, -deep)], [0, 0, 1], PALE)
  flat(m, [f.at(a, TOP - 0.03, 0), f.at(b, TOP - 0.03, 0), f.at(b, TOP - 0.03, -deep), f.at(a, TOP - 0.03, -deep)], [0, 0, -1], SOFFIT)
  f.panel(m, a, floor, b, TOP, -deep, BRICK)
  out.panes.add(
    f,
    6.94,
    floor + 0.02,
    8.4,
    11.97,
    -deep + 0.03,
    { w: 1.46, h: 3.1, sill: 0, sashes: 2, transom: 0.76, bars: [1, 1], frame: '#4a4540', fw: 0.09, deep: 0.1, arch: 0, room: 'dark' },
    0.3,
  )
  f.block(m, 6.03, 8.66, 9.17, floor, 0, 0.4, WHITE)
  const [r0, r1, d, z0, z1] = [6.14, 9.05, 0.3, floor + 0.17, floor + 1.02],
    bar = (u: number, h: number, w: number, q = d) => f.block(m, u - w / 2, floor, u + w / 2, h, q - w / 2, q + w / 2, WHITE)
  for (let i = 0; i <= 3; i++) bar(r0 + ((r1 - r0) * i) / 3, z1, 0.045)
  for (const z of [z0, z1 - 0.03]) {
    f.block(m, r0, z, r1, z + 0.035, d - 0.018, d + 0.018, WHITE)
    for (const u of [r0, r1]) f.block(m, u - 0.018, z, u + 0.018, z + 0.035, 0, d, WHITE)
  }
  for (let i = 0; i < 21; i++) if (i % 7) f.block(m, r0 + i * 0.1386 - 0.011, z0, r0 + i * 0.1386 + 0.011, z1, d - 0.011, d + 0.011, WHITE)
  for (const u of [r0, r1]) {
    for (const q of [0.1, 0.2]) f.block(m, u - 0.011, z0, u + 0.011, z1, q - 0.011, q + 0.011, WHITE)
    const [x, y] = f.at(u, 0, d)
    lathe(
      m,
      [x, y, z1 + 0.055],
      Array.from({ length: 9 }, (_, i): V2 => [0.055 * Math.sin((i * Math.PI) / 8), -0.055 * Math.cos((i * Math.PI) / 8)]),
      12,
      WHITE,
    )
  }
}

/** Tiled slopes over all wings. Where two of them cross, the higher one hides the lower; only the hips have to be cut exactly. */
function roof(out: Part, fine: boolean) {
  const m = out.m,
    o = OVER - 0.12,
    low = WALL - o * RISE,
    outer = [A1, P1, H1, H2, P2, E2, E3, N1, N2, W3, W2, W1, A2],
    court = [C1, C4, C3, C2],
    e = ring(outer, o, low),
    c = ring(court, o, low)
  eaves(m, outer, fine)
  eaves(m, court, fine)
  const [a1, , h1, h2, , e2, e3, n1, n2, w3, w2] = e,
    a2 = e[12],
    w1 = e[11],
    [c1, c4, c3, c2] = c,
    xy = (p: V3): V2 => [p[0], p[1]],
    up = (p: V2): V3 => [p[0], p[1], RIDGE],
    down = (p: V2): V3 => [p[0], p[1], low],
    // corners of the ridges
    sw = up(map(160.2, 194.83)),
    jw = up(map(166.69, 192.49)),
    nw = up(map(192.68, 262.61)),
    se = up(map(222.87, 171.97)),
    ne = up(map(253.64, 255.86)),
    head = up(map(227.01, 152.55)),
    rw = up(map(189.25, 253.29)),
    re = up(map(245.04, 232.4)),
    on = (a: V3, b: V3, r: V3, q: V3) => down(meet(xy(a), xy(b), xy(r), xy(q)))
  const corner = down(meet(xy(a1), xy(e[1]), xy(e[4]), xy(e2)))
  const f = (...r: V3[]) => m.face(r, TILE)
  // street wing
  f(a1, corner, se, sw)
  f(a2, a1, sw)
  f(on(a2, w1, se, ne), a2, sw, se)
  // head
  f(e[1], h1, head, se)
  f(h1, h2, head)
  f(h2, down(map(230.2, 173.58)), se, head)
  // east wing
  f(corner, e2, ne, se)
  f(e2, e3, ne)
  f(e3, n1, c3, on(c3, c2, sw, se), se, ne)
  // west wing
  f(w2, on(w2, w1, sw, se), jw, nw)
  f(w3, w2, nw)
  f(on(c4, c1, sw, se), w3, nw, jw)
  // north wing
  f(on(n1, n2, se, ne), on(n1, n2, jw, nw), rw, re)
  f(on(c4, c3, jw, nw), on(c4, c3, se, ne), re, rw)
  if (!fine) return
  const cap = (...p: V3[]) => tube(m, p, 0.1, 8, TILE)
  cap(sw, se, ne)
  cap(jw, nw)
  cap(rw, re)
  cap(se, head)
  for (const [p, q] of [
    [a1, sw],
    [a2, sw],
    [h1, head],
    [h2, head],
    [e2, ne],
    [e3, ne],
    [w3, nw],
    [w2, nw],
  ])
    cap(p, q)
  windowsOf(out)
}

/** What stands on the slopes, at the places read off the official aerial picture (metres of the block). */
function windowsOf(out: Part) {
  const m = out.m,
    s = Math.atan(RISE),
    tilt = new Face([0, 0, 0], [0, -Math.sin(s), Math.cos(s)]),
    make = (w: number, l: number, h: number, pane: Paint) => {
      const p = new Part()
      tilt.block(p.m, -w / 2, -l / 2, w / 2, l / 2, -0.05, h, ZINC)
      tilt.panel(p.m, -w / 2 + 0.09, -l / 2 + 0.09, w / 2 - 0.09, l / 2 - 0.09, h + 0.01, pane)
      return p
    },
    GLAZED: Paint = { mat: 'metal', tint: '#3f4a52' },
    light = make(1.35, 1.2, 0.12, GLAZED),
    small = make(0.55, 0.9, 0.1, GLAZED),
    vent = make(1, 1, 0.22, { mat: 'metal', tint: '#8d918f' }),
    shaft = make(2.3, 5.4, 0.34, { mat: 'metal', tint: '#6e7a72' }),
    on = (part: Part, a: V2, b: V2, list: readonly V2[]) => {
      const f = side(a, b)
      for (const [x, y] of list) {
        const [px, py] = map(x, y),
          u = f.uv([px, py, 0])[0],
          d = (px - f.o[0]) * f.n[0] + (py - f.o[1]) * f.n[1]
        out.put(part, f.at(u, WALL - d * RISE, d), angle(f))
      }
    }
  // street wing: to the street, to the court, on its western hip
  on(light, A1, P1, [
    [156.4, 189.7],
    [159.7, 188.5],
    [162.9, 187.3],
    [166.2, 186.2],
    [169.6, 184.8],
    [174, 183.2],
    [178.6, 181.5],
    [183.2, 179.7],
    [187.7, 178.1],
    [192.3, 176.4],
    [197.1, 174.7],
    [201.6, 173],
    [206.2, 171.3],
    [210.8, 169.6],
    [214.8, 168.2],
    [161.9, 193],
  ])
  on(light, C2, C1, [
    [160.9, 201.7],
    [178.3, 195.3],
    [183, 193.5],
    [187.6, 191.9],
    [192.2, 190.1],
    [196.7, 188.4],
    [201.5, 186.7],
    [205.9, 185],
    [210.6, 183.4],
    [215.2, 181.7],
  ])
  on(light, A2, A1, [
    [155, 199.3],
    [153.5, 195.5],
  ])
  // head
  on(light, P1, H1, [
    [217.6, 165.2],
    [218.6, 160.8],
    [219.7, 156],
    [220.5, 152.4],
    [221.3, 149.5],
  ])
  on(light, H2, P2, [
    [231.2, 163.7],
    [232.3, 158.9],
    [233.1, 155.3],
    [233.8, 152.4],
  ])
  // east wing: outside and court side; none over the portal
  on(light, P2, E2, [
    [230.6, 175.2],
    [232.3, 179.5],
    [234, 184.1],
    [235.7, 188.7],
    [237.3, 193.3],
    [239, 197.7],
    [240.8, 202.5],
    [242.4, 207.1],
    [244.5, 211.7],
    [245.9, 216.3],
    [247.6, 221],
    [253.4, 235.9],
    [254.8, 240.1],
    [256.3, 244.7],
    [258, 249.4],
  ])
  on(light, C3, C2, [
    [220.1, 184],
    [221.8, 188.5],
    [223.6, 193.2],
    [225.4, 197.7],
    [226.9, 202.2],
    [228.8, 207],
    [230.4, 211.6],
    [232.1, 216.1],
    [233.8, 220.8],
    [235.4, 225.3],
    [242.4, 244.5],
    [244.3, 249.1],
  ])
  on(small, P2, E2, [
    [247.6, 234],
    [248.8, 231.4],
  ])
  // west wing: Krummer Timpen, court side, northern hip
  on(light, W2, W1, [
    [186.5, 265.3],
    [184.9, 260.6],
    [183.1, 255.9],
    [182.5, 250.6],
    [179.4, 246.2],
    [177.8, 241.4],
    [176.1, 236.9],
    [174.4, 232.3],
    [172.7, 227.6],
    [170.7, 222.5],
    [169.4, 218.8],
    [167.5, 213.5],
    [166, 209.8],
    [164.2, 204.6],
  ])
  on(light, C1, C4, [
    [198.8, 260.6],
    [191.6, 241.6],
    [189.8, 236.9],
    [188.1, 232.3],
    [186.5, 227.8],
    [184.8, 223.1],
    [182.8, 218],
    [181.5, 214.4],
    [179.5, 209.1],
    [178, 204.7],
    [176.3, 200.2],
  ])
  on(light, W3, W2, [[194.8, 269]])
  // north wing: vents and one glazed shaft on either slope
  on(vent, C4, C3, [
    [196.4, 243.6],
    [200.9, 241.9],
    [205.6, 240.2],
    [210.1, 238.4],
    [219.3, 235.1],
    [224, 233.5],
    [228.5, 231.7],
    [233.2, 230],
  ])
  on(vent, N1, N2, [
    [200.9, 255.9],
    [205.5, 254.2],
    [214.7, 250.8],
    [223.9, 247.4],
    [233.1, 244],
    [237.8, 242.4],
  ])
  on(light, C4, C3, [[192.4, 250.2]])
  on(shaft, C4, C3, [[215.3, 238]])
  on(shaft, N1, N2, [[219, 248]])
  on(small, C2, C1, [[194.9, 183.2]])
  // three brick chimneys, and a sheet-metal dormer on the head
  box(m, [...map(197.87, 183.15), 16.4], 0.55, 0.9, 2, TURN, BRICK)
  box(m, [...map(197.87, 183.15), 18.38], 0.66, 1, 0.1, TURN, PALE, true)
  for (const [x, y] of [
    [157.4, 196.8],
    [162.2, 196.8],
  ]) {
    box(m, [...map(x, y), 15.6], 1.05, 0.6, 3.3, TURN, BRICK)
    box(m, [...map(x, y), 18.9], 1.2, 0.75, 0.12, TURN, PALE, true)
  }
  box(m, [...map(229.7, 166.9), 14], 3.8, 1.7, 1.75, 0.2, ZINC)
}

const YEW_FAR: Paint = { mat: 'foliage', tint: '#2b3a22' }
/** Light columns and clipped yews of the court, where the aerial picture shows them. */
function garden(out: Part, fine: boolean) {
  const lamp = new Part(),
    n = fine ? 14 : 5
  lathe(
    lamp.m,
    [0, 0, 0],
    [
      [0.1, -0.4],
      [0.1, 3.3],
      [0, 3.3],
    ],
    n,
    { mat: 'metal', tint: '#aab0b3' },
  )
  lathe(
    lamp.m,
    [0, 0, 3.3],
    [
      [0.085, 0],
      [0.085, 1.22],
      [0, 1.24],
    ],
    n,
    { mat: 'paint', tint: '#cdd3d4' },
  )
  if (fine)
    for (const z of [3.3, 3.9, 4.5])
      lathe(
        lamp.m,
        [0, 0, z],
        [
          [0.1, 0],
          [0.1, 0.05],
          [0, 0.05],
        ],
        n,
        { mat: 'metal', tint: '#8d9396' },
      )
  box(lamp.hit, [0, 0, 0], 0.2, 0.2, 4.5)
  for (const [x, y] of [
    [193.2, 221],
    [202.6, 231.1],
    [202.5, 215],
    [215.4, 212.3],
    [205.4, 209.2],
    [223.2, 203.2],
    [192.2, 200.3],
  ])
    out.put(lamp, [...map(x, y), -0.12])
  // benches along the path: a closed seat of grey boards between two plates of dark metal
  const bench = new Part(),
    IRON: Paint = { mat: 'metal', tint: '#565b5e' }
  if (fine) {
    for (const y of [-0.17, 0, 0.17])
      box(bench.m, [0, y, 0.39], 2.24, 0.162, 0.075, 0, { mat: 'wood', tint: '#a59a8e', k: 0.95 + y * 0.4 }, true)
    for (const x of [-1.15, 1.15]) box(bench.m, [x, 0, -0.15], 0.06, 0.52, 0.62, 0, IRON, true)
    box(bench.m, [0, 0, 0.1], 2.24, 0.05, 0.05, 0, IRON, true)
  } else box(bench.m, [0, 0, 0], 2.3, 0.5, 0.46, 0, { mat: 'plain', tint: '#8c847b' })
  // higher than it is, or people would stride over it like a step
  box(bench.hit, [0, 0, 0], 2.36, 0.52, 0.8)
  for (const [x, y, b] of [
    [201.7, 228.1, 248],
    [204.1, 222.5, 248],
    [205.2, 219.7, 248],
    [206.8, 214.4, 248],
    [200.1, 223.4, 68],
    [203, 216.1, 68],
  ])
    out.put(bench, [...map(x, y), -0.13], (-b * Math.PI) / 180)
  const cone = new Part(),
    ball = new Part()
  // five clipped yews in a row and twelve box balls, counted in the aerial picture; their height is from a photo of the court
  const small = { ...YEW, at: [0, 0, 0] as V3, tints: ['#2f3d27', '#33432a', '#3a4b2f', '#2a3722'] }
  if (fine) {
    evergreen(
      cone.m,
      {
        ...small,
        side: [
          [0.2, -0.25],
          [0.5, -0.1],
          [0.58, 0.3],
          [0.56, 0.75],
          [0.47, 1.25],
          [0.35, 1.7],
          [0.2, 2.1],
          [0.04, 2.32],
        ],
        rough: 0.045,
        net: [10, 16],
        tufts: 520,
        size: [0.15, 0.06],
        up: 0.45,
        seed: 'cone',
      },
      fine,
    )
    evergreen(
      ball.m,
      {
        ...small,
        side: [
          [0.25, -0.2],
          [0.44, 0.1],
          [0.45, 0.32],
          [0.34, 0.54],
          [0.03, 0.66],
        ],
        rough: 0.02,
        net: [7, 13],
        tufts: 150,
        size: [0.055, 0.045],
        up: 0.02,
        seed: 'ball',
      },
      fine,
    )
  } else {
    lathe(
      cone.m,
      [0, 0, -0.2],
      [
        [0.55, 0],
        [0.45, 1.4],
        [0, 2.5],
      ],
      6,
      YEW_FAR,
    )
    lathe(
      ball.m,
      [0, 0, -0.1],
      [
        [0.44, 0],
        [0, 0.74],
      ],
      5,
      YEW_FAR,
    )
  }
  box(cone.hit, [0, 0, 0], 0.9, 0.9, 2)
  for (let i = 0; i < 5; i++) out.put(cone, [...map(209.92 - i * 0.355, 229.65 - i * 1.06), -0.1], i * 1.9)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) out.put(ball, [...map(207.7 + j * 1.25 + i * 0.3, 221.6 - j * 0.42 + i * 1.02), -0.1], i + j * 1.3)
}

/** Plain boxes to bump into; the street wing brings its own, the walk leaves its way open. */
function bodies(hit: Mesh) {
  const block = (a: V2, b: V2, deep: number) => {
    const f = side(a, b),
      l = far(a, b)
    box(hit, f.at(l / 2, -1.2, -deep / 2), l, deep, 14.2, angle(f))
  }
  const { east, west } = portals()
  block(P2, along(P2, E2, east.u0 - 0.4), 15.2)
  block(along(P2, E2, east.u1), E2, 15.2)
  block(W2, along(W2, W1, west.u0), 15.4)
  block(along(W2, W1, west.u1 + 0.4), along(W1, W2, -6), 15.4)
  block(H1, H2, 27)
  solid(hit)
}
