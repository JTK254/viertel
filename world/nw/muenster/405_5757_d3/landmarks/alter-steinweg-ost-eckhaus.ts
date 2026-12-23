// Salzstraße 40, the corner house of 1906: shop windows over two storeys, brick panels between stucco pilasters above,
// a rounded corner with a balcony, and a dark dome on it. The survey has only its eastern part.
import { Part } from '../../../../../kit/landmark.ts'
import { lump } from '../../../../../kit/classical.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, compass, lathe, prism, random, sweep, tube, type Face } from '../../../../../kit/shapes.ts'
import { arc, clip, depthTo, frame, lift, pane, rect, sheet, wallFace, WHITE, type Win } from './alter-steinweg-ost-parts.ts'
import { topOf } from './salzstrasse-house.ts'

const STUCCO: Paint = { mat: 'stone', tint: '#d8cab2' },
  BRICK: Paint = { mat: 'brick', tint: '#a2574a' },
  PLASTER: Paint = { mat: 'plaster', tint: '#cfc3ae' },
  TILE: Paint = { mat: 'roof-tile', tint: '#7a4c3a' },
  SEAM: Paint = { mat: 'copper', tint: '#414b54' },
  IRON: Paint = { mat: 'metal', tint: '#2c2f33' },
  FOOT: Paint = { mat: 'stone', tint: '#77726a' }
const LOW = 60.2, // below the lowest ground
  G = 60.98, // pavement
  SIGN = 64.15,
  ONE = 65.05, // cornice over the shops
  TWO = 68.25, // cornice over the first floor
  TOP = 71.5, // foot of the main cornice
  EAVE = 72.25,
  RISE = 1.12,
  FLAT = 79.3
const R = 3.3,
  C: V2 = [237.06, 125.25],
  A0 = 61.5, // the rounded corner turns from here …
  A1 = 154.5 // … to here
const [NW, WN] = arc(C, R, [A0, A1]),
  NE: V2 = [248.51, 122.82],
  SW: V2 = [226.4, 110.4],
  SE: V2 = [241.21, 105.97]

/** One axis of the two long fronts, `B` metres wide, centred on `c`. */
function axis(out: Part, f: Face, c: number, B: number, fine: boolean, seed: number) {
  const m = out.m,
    shop: Win = { u: c, v: G + 0.38, w: B - 0.86, h: 2.72, look: pane({ sashes: 3, transom: 0.76, room: 'shop', deep: 0.2 }), seed },
    one: Win = { u: c, v: ONE + 0.42, w: B - 1.1, h: 2.45, look: pane({ sashes: 3, transom: 0.74 }), seed: 1 - seed, level: 1 },
    two: Win = {
      u: c,
      v: TWO + 0.85,
      w: 1.35,
      h: 2.05,
      look: pane({ sashes: 2, transom: 0.68, arch: 0.3 }),
      seed: seed / 2,
      level: 2,
    },
    [a, b] = [c - B / 2, c + B / 2]
  sheet(out, f, rect(a, LOW, b, ONE), STUCCO, [shop], fine)
  sheet(out, f, rect(a, ONE, b, TWO), STUCCO, [one], fine)
  sheet(out, f, rect(a, TWO, b, TOP), BRICK, [two], fine, STUCCO)
  if (!fine) return
  frame(m, f, two, 0.2, 0.07, STUCCO)
  f.block(m, c - 0.95, TWO + 0.72, c + 0.95, TWO + 0.85, 0, 0.16, STUCCO)
  f.block(m, c - 0.82, TWO + 0.2, c + 0.82, TWO + 0.72, 0, 0.06, STUCCO)
  f.block(m, c - 0.62, TWO + 0.3, c + 0.62, TWO + 0.62, 0.06, 0.1, STUCCO)
  f.block(m, c - 0.13, two.v + two.h - 0.02, c + 0.13, TOP + 0.05, 0, 0.14, STUCCO) // keystone
  f.block(m, c - B / 2 + 0.5, ONE + 0.3, c + B / 2 - 0.5, ONE + 0.42, 0, 0.1, STUCCO)
  f.block(m, a + 0.4, LOW, b - 0.4, G + 0.38, 0, 0.05, FOOT)
}
/** Pilaster between two axes, over all storeys, with a hanging ornament under the cornice. */
function pier(out: Part, f: Face, u: number, fine: boolean, w = 0.62) {
  const m = out.m
  if (!fine) return f.panel(m, u - w / 2, TWO, u + w / 2, TOP, 0.04, STUCCO)
  f.block(m, u - w / 2, LOW, u + w / 2, SIGN - 0.05, 0, 0.1, STUCCO)
  f.block(m, u - w / 2 - 0.03, LOW, u + w / 2 + 0.03, G + 0.38, 0, 0.13, FOOT)
  f.block(m, u - w / 2 + 0.05, ONE + 0.2, u + w / 2 - 0.05, TWO - 0.12, 0, 0.08, STUCCO)
  f.block(m, u - 0.17, TWO - 0.62, u + 0.17, TWO - 0.22, 0.08, 0.14, STUCCO)
  f.block(m, u - w / 2, TWO + 0.12, u + w / 2, TOP, 0, 0.13, STUCCO)
  f.block(m, u - w / 2 - 0.06, TOP - 0.34, u + w / 2 + 0.06, TOP - 0.16, 0, 0.22, STUCCO)
  // volutes and a string of fruit, in plain lumps
  for (const [x, v, r] of [
    [-0.2, TOP - 0.5, 0.13],
    [0.2, TOP - 0.5, 0.13],
    [0, TOP - 0.55, 0.15],
    [0, TOP - 0.82, 0.12],
    [0, TOP - 1.04, 0.1],
    [0, TOP - 1.22, 0.07],
  ])
    lump(m, f.at(u + x, v, 0.14), r, STUCCO, 0.9, 1 + Math.round(v * 10), 6)
}
/** Dormer in the slope behind the main cornice: arched with standing seams, or a plain box. */
function dormer(out: Part, f: Face, u: number, arched: boolean, fine: boolean) {
  const m = out.m,
    w = arched ? 2.1 : 1.8,
    z0 = EAVE - 0.05,
    z1 = arched ? 73.75 : 74.05,
    rise = arched ? 0.55 : 0,
    d0 = -0.3,
    d1 = -0.3 - (z1 + rise - EAVE) / RISE - 0.2,
    n = arched ? (fine ? 8 : 4) : 1,
    line: V2[] = Array.from({ length: n + 1 }, (_, i) => {
      const x = 1 - (2 * i) / n
      return [u + (x * w) / 2, z1 + rise * Math.sqrt(Math.max(0, 1 - x * x))]
    })
  m.paint(SEAM)
  m.face([[u - w / 2, z0] as V2, [u + w / 2, z0] as V2, ...line].map(q => f.at(q[0], q[1], d0)))
  m.face([f.at(u - w / 2, z0, d1), f.at(u - w / 2, z0, d0), f.at(u - w / 2, z1, d0), f.at(u - w / 2, z1, d1)])
  m.face([f.at(u + w / 2, z0, d0), f.at(u + w / 2, z0, d1), f.at(u + w / 2, z1, d1), f.at(u + w / 2, z1, d0)])
  const e = 0.12
  for (let i = 0; i < n; i++) {
    const [a, b] = [line[i], line[i + 1]],
      s = (q: V2): number => u + (q[0] - u) * (1 + (2 * e) / w)
    m.face([f.at(s(b), b[1] + 0.07, d0 + e), f.at(s(a), a[1] + 0.07, d0 + e), f.at(s(a), a[1] + 0.07, d1), f.at(s(b), b[1] + 0.07, d1)])
    if (!fine) continue
    m.face([
      f.at(s(b), b[1] - 0.03, d0 + e),
      f.at(s(a), a[1] - 0.03, d0 + e),
      f.at(s(a), a[1] + 0.07, d0 + e),
      f.at(s(b), b[1] + 0.07, d0 + e),
    ])
    m.face([f.at(s(b), b[1] - 0.03, d0), f.at(s(a), a[1] - 0.03, d0), f.at(s(a), a[1] - 0.03, d0 + e), f.at(s(b), b[1] - 0.03, d0 + e)])
  }
  out.panes.add(
    f,
    u - w / 2 + 0.28,
    z0 + 0.4,
    u + w / 2 - 0.28,
    z1 + rise * 0.55,
    d0 + 0.015,
    pane({ sashes: 2, arch: arched ? 0.3 : 0 }),
    u % 1,
    3,
  )
}

export function eckhaus(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    N = wallFace(NE, NW),
    W = wallFace(WN, SW),
    bn = N.L / 3,
    bw = W.L / 5
  for (let i = 0; i < 3; i++) axis(out, N, bn * (i + 0.5), bn, fine, [0.2, 0.55, 0.8][i])
  for (let i = 0; i < 5; i++) axis(out, W, bw * (i + 0.5), bw, fine, [0.35, 0.7, 0.15, 0.9, 0.5][i])
  for (let i = 0; i < 3; i++) pier(out, N, Math.max(0.31, bn * i), fine)
  for (let i = 1; i <= 5; i++) pier(out, W, Math.min(W.L - 0.31, bw * i), fine)

  // ---- the rounded corner in five facets; the three in the middle are glass
  const turns = [0, 13, 34, 59, 80, 93].map(a => A0 + a),
    pts = arc(C, R, turns),
    facets = pts.slice(1).map((b, i) => wallFace(pts[i], b))
  facets.forEach((f, i) => {
    const mid = i === 2,
      glass = i > 0 && i < 4,
      c = f.L / 2,
      win = (v: number, h: number, w: number, o: Parameters<typeof pane>[0], level: number): Win[] =>
        glass ? [{ u: c, v, w, h, look: pane(o), seed: 0.4, level }] : []
    sheet(
      out,
      f,
      rect(0, LOW, f.L, ONE),
      STUCCO,
      win(mid ? G + 0.04 : G + 0.38, mid ? 3.06 : 2.72, f.L - 0.1, { sashes: mid ? 2 : 1, transom: 0.78, room: 'shop' }, 0),
      fine,
    )
    sheet(out, f, rect(0, ONE, f.L, TWO), STUCCO, win(ONE + 0.42, 2.45, f.L - 0.12, { transom: 0.74 }, 1), fine)
    sheet(
      out,
      f,
      rect(0, TWO, f.L, TOP),
      glass ? STUCCO : BRICK,
      win(TWO + 0.3, mid ? 2.75 : 2.3, mid ? 1.12 : 0.72, { sashes: mid ? 2 : 1, transom: 0.66, arch: mid ? 0.5 : 0 }, 2),
      fine,
    )
    if (fine && i === 1) f.block(m, 0.02, TWO + 0.1, 0.16, TOP, 0, 0.1, STUCCO)
    if (fine && i === 3) f.block(m, f.L - 0.16, TWO + 0.1, f.L - 0.02, TOP, 0, 0.1, STUCCO)
  })
  pier(out, facets[0], 0.32, fine, 0.6)
  pier(out, facets[4], facets[4].L - 0.32, fine, 0.6)

  // ---- mouldings from end to end round the corner
  const path = [NE, ...(fine ? pts : [NW, ...arc(C, R, [A0 + 46]), WN]), SW]
  if (fine) {
    const string: V2[] = [
      [0, -0.1],
      [0.07, -0.05],
      [0.07, 0.03],
      [0.17, 0.09],
      [0.17, 0.15],
      [0, 0.2],
    ]
    sweep(m, path, string, ONE, STUCCO)
    sweep(m, path, string, TWO, STUCCO)
    sweep(
      m,
      path,
      [
        [0, -0.02],
        [0.04, 0],
        [0.04, 0.05],
        [0, 0.07],
      ],
      SIGN - 0.02,
      STUCCO,
    )
  }
  sweep(
    m,
    path,
    fine
      ? [
          [0, 0],
          [0.08, 0.05],
          [0.08, 0.2],
          [0.2, 0.3],
          [0.2, 0.36],
          [0.42, 0.48],
          [0.42, 0.6],
          [0.48, 0.66],
          [0, 0.76],
        ]
      : [
          [0, 0.1],
          [0.45, 0.5],
          [0.45, 0.66],
          [0, 0.76],
        ],
    TOP,
    STUCCO,
  )
  // shell over the middle window
  if (fine)
    for (const [i, x, v, r] of [
      [2, 0.5, TOP - 0.02, 0.24],
      [2, 0.24, TOP - 0.05, 0.17],
      [2, 0.76, TOP - 0.05, 0.17],
      [1, 0.72, TOP - 0.14, 0.15],
      [3, 0.28, TOP - 0.14, 0.15],
      [1, 0.42, TOP - 0.22, 0.12],
      [3, 0.58, TOP - 0.22, 0.12],
    ])
      lump(m, facets[i].at(facets[i].L * x, v, 0.05), r, STUCCO, 0.7, i + Math.round(x * 9), 7)
  // balcony with an iron railing, bent like the wall
  if (fine) {
    const turn = Array.from({ length: 11 }, (_, i) => A0 + 14 + (65 * i) / 10),
      slab = arc(C, R + 0.55, turn),
      inner = arc(C, R - 0.05, turn).reverse(),
      ends = [arc(C, R, [turn[0]])[0], arc(C, R, [turn[10]])[0]]
    prism(m, [...slab, ...inner], TWO + 0.06, TWO + 0.24, STUCCO)
    m.face(
      [...[...inner].reverse(), ...[...slab].reverse()].map(p => lift(p, TWO + 0.06)),
      STUCCO,
    )
    const rail = [ends[0], ...arc(C, R + 0.48, turn), ends[1]]
    for (const [z, r] of [
      [TWO + 0.34, 0.018],
      [TWO + 1.2, 0.026],
    ])
      tube(
        m,
        rail.map(p => lift(p, z)),
        r,
        5,
        IRON,
      )
    for (const a of Array.from({ length: 34 }, (_, i) => A0 + 14 + (65 * i) / 33)) {
      const [p] = arc(C, R + 0.48, [a])
      box(m, [p[0], p[1], TWO + 0.24], 0.022, 0.022, 0.96, (a * Math.PI) / 180, IRON)
    }
  }

  // ---- roof: 48 degrees steep on three sides, flat on top; the east side leans on the next house
  const base: V2[] = [NE, NW, WN, SW, SE],
    dn = depthTo(NE, NW),
    dw = depthTo(WN, SW),
    ds = depthTo(SW, SE),
    D = (FLAT - EAVE) / RISE,
    slopes: V3[][] = [],
    side = (me: (q: V2) => number, others: ((q: V2) => number)[]) => {
      let p = clip(base, q => D - me(q))
      for (const o of others) p = clip(p, q => o(q) - me(q))
      const r = p.map(q => lift(q, EAVE + RISE * me(q)))
      slopes.push(r)
      m.face(r, TILE)
    }
  side(dn, [dw, ds])
  side(dw, [dn, ds])
  side(ds, [dn, dw])
  const deck = [dn, dw, ds].reduce((p, d) => clip(p, q => d(q) - D), base)
  slopes.push(deck.map(q => lift(q, FLAT)))
  m.face(slopes[3], { mat: 'roof-flat', tint: '#6d6a65' })
  const mid = deck.reduce((s, q) => [s[0] + q[0] / deck.length, s[1] + q[1] / deck.length] as V2, [0, 0] as V2),
    turnN = Math.atan2(N.t[1], N.t[0])
  box(m, [mid[0], mid[1], FLAT], 4.2, 1.8, 0.7, turnN, { mat: 'plain', tint: WHITE })
  // back wall and party wall
  const S = wallFace(SW, SE)
  sheet(
    out,
    S,
    rect(0, LOW, S.L, EAVE),
    PLASTER,
    [0, 1, 2].flatMap(k =>
      [2, 5.4, 8.8, 12.2].map(u => ({
        u,
        v: [62, ONE + 0.9, TWO + 0.8][k],
        w: 1.15,
        h: 1.7,
        look: pane({ sashes: 2, bars: [1, 2] }),
        level: k,
      })),
    ),
    fine,
  )
  m.face([lift(SE, LOW), lift(NE, LOW), ...topOf(SE, NE, slopes).reverse()], PLASTER)

  // ---- dome over the corner, dormers beside it
  const drum = [0, 23.25, 46.5, 69.75, 93, 122, 151, 180, 209, 238, 267, 296, 330].map(a => A0 + a),
    ring = arc(C, R, drum)
  prism(m, ring, EAVE - 0.05, 74.1, SEAM)
  for (let i = 0; i < 4; i++) {
    const f = wallFace(ring[i], ring[i + 1])
    if (fine) f.block(m, 0.1, 72.52, f.L - 0.1, 73.98, 0, 0.05, { mat: 'plain', tint: WHITE })
    out.panes.add(f, 0.17, 72.6, f.L - 0.17, 73.9, 0.065, pane({ sashes: 2, arch: 0.12 }), i / 4, 3)
  }
  lathe(
    m,
    [C[0], C[1], 74],
    [
      [R, -0.02],
      [R + 0.16, 0.02],
      [R + 0.16, 0.14],
      [R - 0.05, 0.42],
      [2.7, 1.02],
      [1.9, 1.5],
      [0.9, 1.86],
      [0, 2.02],
    ],
    fine ? 24 : 9,
    SEAM,
  )
  dormer(out, N, bn * 0.5, true, fine)
  dormer(out, N, bn * 1.5, true, fine)
  dormer(out, N, bn * 2.42, false, fine)
  dormer(out, W, bw * 1.5, true, fine)
  dormer(out, W, bw * 3.5, false, fine)
  dormer(out, W, bw * 4.4, false, fine)

  // ---- letters: the address over the door as in reality, invented shops beside it
  const letters = (f: Face, u: number, text: string, w: number, h = 0.3) =>
    out.signs.push({ text, at: f.at(u, 64.6, 0.03), bearing: compass(f.n), w, h, kind: 'letters', fg: '#6a5b4a' })
  const one = 'Modehaus Overbeck', // written here, because the kit's own choice stood three times in this street
    two = 'Schuhhaus Roters'
  letters(facets[2], facets[2].L / 2, 'SALZSTRASSE 40', 1.42, 0.16)
  letters(N, bn * 2.5, one, one.length * 0.17)
  letters(N, bn * 1.5, two, Math.min(3, two.length * 0.17))
  letters(W, bw * 0.5, one, one.length * 0.17)

  prism(out.hit, [NE, ...arc(C, R, [A0, A0 + 31, A0 + 62, A1]), SW, SE], LOW, EAVE)
  prism(out.hit, deck, EAVE, FLAT)
  return out
}
