// The large flat building between Alter Steinweg and Mauritzstraße. Silver louvres over a row of shops, a rounded corner,
// the top storey set back under a wide roof with a rust-red edge. The survey lacks it. It goes on beyond x 250, where no
// block has been surveyed yet, so a plain wall closes it there.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, compass, prism, random, sweep, type Face } from '../../../../../kit/shapes.ts'
import { arc, lift, pane, rect, sheet, wallFace, type Win } from './alter-steinweg-ost-parts.ts'

const SILVER: Paint = { mat: 'plain', tint: '#d9dcdc' },
  SHADE: Paint = { mat: 'plain', tint: '#5c6266' },
  RUST: Paint = { mat: 'plain', tint: '#8a4433' },
  BRICK: Paint = { mat: 'brick', tint: '#9a5b47' },
  FASCIA: Paint = { mat: 'plain', tint: '#2b3239' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#b9b4a9' },
  STONE: Paint = { mat: 'stone', tint: '#8c877d' }
const LOW = 60.1,
  G = 60.92,
  SHOP = 64.4, // top of the shop windows
  UP = 65.3, // top of the fascia, foot of the louvres
  TOP = 74.95,
  TERRACE = 73.5,
  SOFFIT = 75.95,
  ROOF = 76.85,
  X = 249.98 // the edge of the block

const E: V2 = [X, 230.99],
  A: V2 = [X, 181.33],
  B: V2 = [238, 202],
  // the rounded corner touches both fronts here
  TN: V2 = [231.85, 219.5],
  TW: V2 = [230.83, 215.67]
const cross = (p: V2, u: V2, q: V2, v: V2): V2 => {
  const s = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0])
  return [p[0] + u[0] * s, p[1] + u[1] * s]
}
const nn = wallFace(E, TN).n,
  nw = wallFace(TW, B).n,
  M = cross(TN, [nn[0], nn[1]], TW, [nw[0], nw[1]]),
  R = (Math.hypot(TN[0] - M[0], TN[1] - M[1]) + Math.hypot(TW[0] - M[0], TW[1] - M[1])) / 2,
  ang = (p: V2) => (Math.atan2(p[1] - M[1], p[0] - M[0]) * 180) / Math.PI,
  [a0, a1] = [ang(TN), (ang(TW) + 360) % 360]

export function halle(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    r = random('alter steinweg ost'),
    n = fine ? 7 : 3,
    bend = arc(
      M,
      R,
      Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n),
    ),
    louvred: V2[] = [E, TN, ...bend.slice(1, -1), TW, B],
    whole: V2[] = [...louvred, A],
    faces = louvred.slice(1).map((b, i) => wallFace(louvred[i], b)),
    south = wallFace(B, A)

  // ---- shops: glass between dark posts, a dark fascia with their names
  const shopfront = (f: Face & { L: number }, first: number, last: number) => {
    const k = Math.max(1, Math.round((last - first) / 2.7)),
      step = (last - first) / k,
      wins: Win[] = Array.from({ length: k }, (_, i) => {
        const door = i % 4 === 1 && k > 2
        return {
          u: first + step * (i + 0.5),
          v: door ? G + 0.04 : G + 0.3,
          w: step - (f.L > 5 ? 0.22 : 0.08),
          h: SHOP - G - (door ? 0.04 : 0.3),
          look: pane({ sashes: door ? 2 : 1, transom: 0.74, frame: '#2f363d', room: 'shop', deep: 0.25 }),
          seed: r(),
        }
      })
    return wins
  }
  for (const f of faces) {
    const e = f.L > 5 ? 0.3 : 0
    sheet(out, f, rect(0, LOW, f.L, UP), FASCIA, shopfront(f, e, f.L - e), fine)
  }
  // the survey draws a driveway across the pavement at (244.5, 188), so there is a gate behind it
  const [g0, g1] = [14.1, 17.6],
    gate: V2[] = [
      [0, LOW],
      [g0, LOW],
      [g0, G + 3.2],
      [g1, G + 3.2],
      [g1, LOW],
      [south.L, LOW],
      [south.L, UP],
      [0, UP],
    ]
  sheet(out, south, gate, FASCIA, [...shopfront(south, 0.3, g0 - 0.2), ...shopfront(south, g1 + 0.2, south.L - 0.3)], fine)
  south.panel(m, g0, LOW, g1, G + 3.2, -0.3, { mat: 'plain', tint: '#80868a' })
  if (fine) {
    m.paint(FASCIA)
    m.face([south.at(g0, LOW, 0), south.at(g0, LOW, -0.3), south.at(g0, G + 3.2, -0.3), south.at(g0, G + 3.2, 0)])
    m.face([south.at(g1, LOW, -0.3), south.at(g1, LOW, 0), south.at(g1, G + 3.2, 0), south.at(g1, G + 3.2, -0.3)])
    m.face([south.at(g0, G + 3.2, -0.3), south.at(g1, G + 3.2, -0.3), south.at(g1, G + 3.2, 0), south.at(g0, G + 3.2, 0)])
    for (let v = G + 0.2; v < G + 3.15; v += 0.2) south.block(m, g0, v, g1, v + 0.03, -0.3, -0.28, { mat: 'plain', tint: '#6b7175' })
  }
  const name = (f: Face, u: number, text: string) => {
    out.signs.push({
      text,
      at: f.at(u, 64.86, 0.05),
      bearing: compass(f.n),
      w: Math.min(4, text.length * 0.24),
      h: 0.42,
      kind: 'letters',
      fg: '#e9e4d6',
    })
  }
  const [north, west] = [faces[0], faces[faces.length - 1]]
  name(north, 6, 'Buchhandlung Terhorst')
  name(north, 14.5, 'Galerie Westrup')
  name(west, 4.2, 'Café Uhlenkott')
  name(west, 11.5, 'Schuhhaus Wermeling')
  name(south, 5.5, 'Lütke Moden')
  name(south, 20.8, 'Feinkost Hagemann')

  // ---- louvres: rows of slats before a dark wall, held by thin posts, with a gap at every storey
  for (const f of faces) {
    if (!fine) {
      f.panel(m, 0, UP, f.L, TOP, 0, { mat: 'plain', tint: '#a4a9aa' })
      continue
    }
    f.panel(m, 0, UP, f.L, TOP, -0.22, SHADE)
    m.paint(SILVER)
    const pitch = 0.24
    for (let i = 0; UP + 0.12 + i * pitch < TOP - 0.2; i++) {
      const v = UP + 0.12 + i * pitch,
        joint = i % 13 === 12,
        h = joint ? 0.08 : 0.17
      m.face([f.at(0, v, 0.1), f.at(f.L, v, 0.1), f.at(f.L, v + h, 0.03), f.at(0, v + h, 0.03)])
      m.face([f.at(0, v, 0.02), f.at(f.L, v, 0.02), f.at(f.L, v, 0.1), f.at(0, v, 0.1)])
    }
    const k = Math.max(1, Math.round(f.L / 1.35))
    for (let i = 0; i <= (f.L > 5 ? k : 0); i++) f.block(m, (f.L * i) / k - 0.025, UP, (f.L * i) / k + 0.025, TOP, 0.08, 0.14, SILVER)
  }
  // the louvres end in a frame; the southern part is brick up to the same height
  if (fine) {
    north.block(m, 0, UP, 0.06, TOP, -0.22, 0.14, SILVER)
    west.block(m, west.L - 0.12, UP, west.L, TOP, -0.22, 0.16, SILVER)
    sweep(
      m,
      louvred,
      [
        [-0.22, 0],
        [0.14, 0],
        [0.14, 0.12],
        [-0.22, 0.12],
      ],
      UP - 0.04,
      SILVER,
    )
  }
  const rows: Win[] = [0, 1, 2].flatMap(k =>
    Array.from({ length: 8 }, (_, i) => ({
      u: (south.L * (i + 0.5)) / 8,
      v: UP + 0.95 + k * 3.1,
      w: 1.9,
      h: 1.55,
      look: pane({ sashes: 2, frame: '#d9d7d0', deep: 0.16 }),
      seed: r(),
      level: k + 1,
    })),
  )
  sheet(out, south, rect(0, UP, south.L, TOP), BRICK, rows, fine)
  if (fine)
    for (const w of rows) {
      south.block(m, w.u - w.w / 2 - 0.06, w.v - 0.1, w.u + w.w / 2 + 0.06, w.v, 0, 0.06, CONCRETE)
      south.block(m, w.u - w.w / 2 - 0.1, w.v + w.h, w.u + w.w / 2 + 0.1, w.v + w.h + 0.2, 0, 0.02, CONCRETE)
    }
  if (fine)
    sweep(
      m,
      louvred,
      [
        [0, 0],
        [0.04, 0],
        [0.04, 0.28],
        [0, 0.28],
      ],
      LOW + 0.72,
      STONE,
    )

  // ---- parapet, terrace, and the top storey behind it
  const inner = (d: number): V2[] => {
      // both fronts moved inwards, meeting in one sharp corner, cut at the edge of the block
      const pn: V2 = [TN[0] - nn[0] * d, TN[1] - nn[1] * d],
        tn: V2 = [north.t[0], north.t[1]],
        // the set-back storey is straight although the front has a slight bend
        w0: V2 = [233.2, 217.5],
        w1: V2 = [250, 186.25],
        l = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]),
        tw: V2 = [(w1[0] - w0[0]) / l, (w1[1] - w0[1]) / l],
        k = d - 2.05,
        pw: V2 = [w0[0] - tw[1] * k, w0[1] + tw[0] * k]
      return [cross(pn, tn, [X, 0], [0, 1]), cross(pn, tn, pw, tw), cross(pw, tw, [X, 0], [0, 1])]
    },
    edge = inner(2.05),
    wall = inner(3.0)
  m.face(
    [...whole].map(p => lift(p, TERRACE)),
    { mat: 'roof-flat', tint: '#77756f' },
  )
  const cap: V2[] = [
    [0.03, -0.12],
    [0.03, 0.05],
    [-0.32, 0.05],
    [-0.32, TERRACE - TOP],
  ]
  sweep(m, louvred, cap, TOP, { mat: 'plain', tint: '#d5d5d0' })
  sweep(m, [B, A], cap, TOP, RUST)
  for (let i = 0; i < 2; i++) {
    const f = wallFace(wall[i], wall[i + 1]),
      k = Math.round(f.L / 1.9),
      wins: Win[] = Array.from({ length: k }, (_, j) => ({
        u: (f.L * (j + 0.5)) / k,
        v: TERRACE + 0.15,
        w: f.L / k - 0.14,
        h: 2.1,
        look: pane({ frame: '#3a4046', deep: 0.06 }),
        seed: r(),
        level: 4,
      }))
    sheet(out, f, rect(0, TERRACE, f.L, SOFFIT), SHADE, fine ? wins : [], fine)
    // brackets under the wide eaves
    if (fine) for (let j = 1; j < k; j += 3) f.block(m, (f.L * j) / k - 0.06, SOFFIT - 0.35, (f.L * j) / k + 0.06, SOFFIT, 0, 0.7, RUST)
  }
  m.face(
    [...edge].reverse().map(p => lift(p, SOFFIT)),
    RUST,
  )
  m.face(
    edge.map(p => lift(p, ROOF)),
    { mat: 'plain', tint: '#d6d2c6' },
  )
  sweep(
    m,
    edge,
    [
      [0, 0],
      [0, ROOF - SOFFIT - 0.06],
      [0.05, ROOF - SOFFIT - 0.06],
      [0.05, ROOF - SOFFIT + 0.04],
      [-0.2, ROOF - SOFFIT + 0.04],
      [-0.2, ROOF - SOFFIT],
    ],
    SOFFIT,
    RUST,
  )
  if (fine)
    // joints of the metal edge
    for (let i = 0; i < 2; i++) {
      const f = wallFace(edge[i], edge[i + 1])
      for (let u = 1.2; u < f.L; u += 1.2) f.panel(m, u - 0.012, SOFFIT, u + 0.012, ROOF - 0.07, 0.006, SHADE)
    }
  // the stair tower on the roof, as far as it stands in this block
  prism(
    m,
    [
      [247.9, 211.2],
      [X, 207.98],
      [X, 212.5],
    ],
    ROOF - 0.1,
    78.05,
    { mat: 'plain', tint: '#c9c6bc' },
  )
  if (fine) {
    const f = wallFace(edge[1], edge[2])
    for (const [u, w] of [
      [9, 1.4],
      [22, 1],
    ])
      box(m, f.at(u, TERRACE, 1.1), w, 0.7, 0.8, Math.atan2(f.t[1], f.t[0]), { mat: 'metal', tint: '#b9bdbe' })
  }

  // ---- the plain wall at the edge of the block
  const y = (p: V2) => p[1],
    end = wallFace(A, E),
    u = (v: number) => v - A[1]
  m.paint(CONCRETE)
  m.face(rect(0, LOW, end.L, TERRACE).map(q => end.at(q[0], q[1])))
  m.face(rect(0, TERRACE, 0.37, TOP).map(q => end.at(q[0], q[1])))
  m.face(rect(end.L - 0.38, TERRACE, end.L, TOP).map(q => end.at(q[0], q[1])))
  m.face(rect(u(y(wall[2])), TERRACE, u(y(wall[0])), SOFFIT).map(q => end.at(q[0], q[1])))
  m.face(
    rect(u(y(edge[2])), SOFFIT, u(y(edge[0])), ROOF).map(q => end.at(q[0], q[1])),
    RUST,
  )

  prism(out.hit, whole, LOW, TERRACE)
  sweep(
    out.hit,
    whole,
    [
      [0, TERRACE - TOP],
      [0, 0],
      [-0.32, 0],
      [-0.32, TERRACE - TOP],
    ],
    TOP,
  )
  prism(out.hit, wall, TERRACE, ROOF)
  return out
}
