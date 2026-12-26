// Rothenburg 35: a shop and office house of recent years between two gabled ones. A thin shell of red clinker stands before
// a wall of pale concrete, with windows that run round its corners; over it a glazed gable in a broad white frame, below
// a shop front of steel and glass and an open passage to the stairs at the right.
// Measured from two photos solved together (GeorgDerReisende 2019, from the east and from the west), checked against a third of
// 2016. The survey knows neither shell nor gable and gives the whole plot one hipped roof; the aerial picture shows a house of
// 14 m depth and a low, flat part with a glass roof behind it, whose height is a guess. The roof is dark in the photos of 2016
// and 2019 and red in the newer aerial picture; here it is as in the photos. Left out: the shop's name, its star and its posters.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shine } from './markt-laden.ts'
import { F, houseNo, name, reveal, site } from './markt-parts.ts'
import { SITE } from './rothenburg-35-plan.ts'

// ---- colours -------------------------------------------------------------------------------------------
const BRICK: Paint = { mat: 'brick', tint: '#995a4d' }, // from afar and where the single bricks do not show
  // the clinker itself: most of it red, some of it burnt dark or orange
  RED = '#8d4638',
  BURNT = '#5f5148',
  ORANGE = '#96563d',
  MORTAR: Paint = { mat: 'plaster', tint: '#a07a6e' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#afaba4' },
  DIM: Paint = { mat: 'concrete', tint: '#8f8b83' },
  FRAME: Paint = { mat: 'plaster', tint: '#c8c4b8' }, // round the gable
  ZINC: Paint = { mat: 'paint', tint: '#8b969d' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#4b4e53' },
  STEEL: Paint = { mat: 'paint', tint: '#8f999f' }, // shop front
  DARK: Paint = { mat: 'paint', tint: '#454d53' }, // boxes of the blinds
  CAP: Paint = { mat: 'metal', tint: '#6d7173' },
  CLAD: Paint = { mat: 'plaster', tint: '#66544b' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#8f8e89' },
  BLIND: Paint = { mat: 'plaster', tint: '#94918a' },
  OLD: Paint = { mat: 'brick', tint: '#6c4a3f' }, // the wall of No 34
  WIN: WindowLook = { w: 1.5, h: 1.6, sill: 0, sashes: 1, transom: 0.5, bars: [1, 1], frame: '#7d878d', fw: 0.06, deep: 0.26, arch: 0, room: 'office' } // prettier-ignore

// ---- measures ------------------------------------------------------------------------------------------
const PL = -0.73, // party walls
  PR = 9.47,
  BAY: V2 = [-0.2, 8.26],
  OUT = 0.16, // face of the clinker
  WALL = -0.04, // face of the concrete
  GLASS = -0.1,
  // Bricks of 24 x 11.3 cm: 7 or 8 courses to a band, 16 to a window, counted in the photo
  BASE = 4.62,
  C = 0.12705, // one course
  H = 0.12441, // half a brick
  COURSES: V2[] = [
    [0, 7],
    [23, 31],
    [47, 55],
    [71, 78],
  ], // the bands between the windows, from below; prettier-ignore
  BANDS = COURSES.map((n): V2 => [BASE + n[0] * C, BASE + n[1] * C]),
  PIERS: V2[] = [[BAY[0] + 15 * H, BAY[0] + 29 * H], [BAY[0] + 41 * H, BAY[0] + 54 * H]], // prettier-ignore
  STEP = 11.5, // here the concrete ends and the top floor steps back at both sides
  BACK = 0.95,
  /** How far the blinds are down: rows from below, windows from the left. */ BLINDS = [[0.34, 0.12, 0], [0.88, 0.88, 0.9], [0, 0.52, 0.12]], // prettier-ignore
  // the gable: outer and inner edge of its frame
  FOOT = [1, 7.46, 14.64] as V3,
  TOP: V2 = [4.23, 19.22],
  RISE = (TOP[1] - FOOT[2]) / (TOP[0] - FOOT[0]),
  SILL = 14.95,
  PROUD = 0.38,
  PANE = -0.33,
  OUTER: V2[] = [[FOOT[0], FOOT[2]], [FOOT[1], FOOT[2]], TOP], // prettier-ignore
  WIDE = 0.51, // width of the frame, measured level
  INNER: V2[] = [[FOOT[0] + (SILL - FOOT[2]) / RISE + WIDE, SILL], [FOOT[1] - (SILL - FOOT[2]) / RISE - WIDE, SILL], [TOP[0], TOP[1] - WIDE * RISE]], // prettier-ignore
  // ground floor
  SHOP = [-0.24, 1.79, 3.9, 5.97], // posts of the shop front
  TRANSOM = 2.74,
  HEAD = 4.17,
  PILLAR: V2 = [6.05, 6.55],
  GATE = 9.3, // right side of the passage
  DEEP = 6 // depth of the passage

const quad = (m: Mesh, q: V3[], p?: Paint) => m.face(q, p)

// ---- the clinker shell ---------------------------------------------------------------------------------
/** Clinker brick by brick on a ground of mortar: a course of long sides, then one of heads. The bond starts at `at`. */
function clinker(m: Mesh, f: Face, u0: number, u1: number, n0: number, n1: number, d: number, r: () => number, at = u0) {
  const j = 0.005 // half a joint
  f.panel(m, u0, BASE + n0 * C, u1, BASE + n1 * C, d, MORTAR)
  for (let n = n0; n < n1; n++) {
    const w = n % 2 ? H : 2 * H
    let a = at + (n % 2 ? 0 : H / 2 + (n % 4 ? H : 0))
    a -= Math.ceil((a - u0) / w) * w
    for (; a < u1; a += w) {
      const [p, q] = [Math.max(a + j, u0), Math.min(a + w - j, u1)],
        t = r()
      if (q - p < 0.02) continue
      m.paint({ mat: 'plaster', tint: t < 0.06 ? BURNT : t < 0.1 ? ORANGE : RED, k: 0.92 + r() * 0.16 })
      f.panel(m, p, BASE + n * C + j, q, BASE + (n + 1) * C - j, d + 0.005)
    }
  }
}
function shell(out: Part, fine: boolean) {
  const m = out.m,
    [a, b] = BAY,
    top = BANDS[3][1]
  if (!fine) {
    // from afar the windows lie on a plain block
    F.block(m, a, BANDS[0][0], b, STEP, WALL, OUT, BRICK)
    F.block(m, a, STEP, b, top, -BACK, OUT)
    F.block(m, a, top, b, top + 0.09, -0.2, OUT + 0.03, CAP)
    return
  }
  const r = random('clinker35'),
    // a narrow side looking left (-1) or right (1), from the depth d to the front
    side = (x: number, to: number, d: number, n0: number, n1: number) =>
      clinker(m, new Face([x, to > 0 ? -OUT : -d, 0], [to, 0, 0]), 0, OUT - d, n0, n1, 0, r)
  COURSES.forEach(([n0, n1], i) => {
    const d = i === 3 ? -BACK : WALL
    clinker(m, F, a, b, n0, n1, OUT, r)
    side(a, -1, d, n0, n1)
    side(b, 1, d, n0, n1)
    if (i === 3) return
    const n2 = COURSES[i + 1][0],
      [v0, v1] = [BANDS[i][1], BANDS[i + 1][0]],
      e = i === 2 ? -BACK : GLASS
    for (const [u0, u1] of PIERS) {
      clinker(m, F, u0, u1, n1, n2, OUT, r, a)
      side(u0, -1, GLASS, n1, n2)
      side(u1, 1, GLASS, n1, n2)
    }
    // sill and soffit of the three openings
    for (const [u0, u1, g] of [
      [a, PIERS[0][0], e],
      [PIERS[0][1], PIERS[1][0], GLASS],
      [PIERS[1][1], b, e],
    ]) {
      // prettier-ignore
      quad(m, [F.at(u0, v0, OUT), F.at(u1, v0, OUT), F.at(u1, v0, g), F.at(u0, v0, g)], BRICK)
      quad(m, [F.at(u0, v1, g), F.at(u1, v1, g), F.at(u1, v1, OUT), F.at(u0, v1, OUT)], g < GLASS ? DIM : BRICK)
    }
  })
  quad(m, [F.at(a, BASE, WALL - 0.02), F.at(b, BASE, WALL - 0.02), F.at(b, BASE, OUT), F.at(a, BASE, OUT)], DIM)
  // sheet metal on top of the parapet, round the corners to the walls that step back
  F.block(m, a - 0.03, top, b + 0.03, top + 0.09, -0.2, OUT + 0.03, CAP)
  for (const u of [a, b]) F.block(m, u - 0.03, top, u + 0.03 + (u === a ? 0.2 : 0), top + 0.09, -BACK, -0.2)
  F.block(m, PL - 0.05, top, a, top + 0.09, -BACK - 0.25, -BACK + 0.03)
  F.block(m, b, top, PR - 0.05, top + 0.09, -BACK - 0.25, -BACK + 0.03)
  for (const [v0] of BANDS.slice(0, 3)) out.stain('ledge', F, a, v0 - 0.02, b, v0 + 0.8, 0.22, OUT + 0.012)
}
/** A window behind the shell: the box of its blind on top, steel frame, and the blind as far down as it is. */
function pane(out: Part, f: Face, u0: number, u1: number, v0: number, v1: number, d: number, blind: number, seed: number, fine: boolean) {
  const m = out.m,
    h = v1 - 0.42
  if (fine) {
    f.block(m, u0, h, u1, v1, d - 0.03, d + 0.07, DARK)
    f.block(m, u0, h - 0.03, u1, h + 0.015, d - 0.03, d + 0.1, { mat: 'paint', tint: '#6e7880' })
    f.block(m, u0, v0, u1, v0 + 0.06, d - 0.03, d + 0.05, { mat: 'paint', tint: '#7d878d' })
    if (blind) f.panel(m, u0 + 0.05, h - (h - v0 - 0.06) * blind, u1 - 0.05, h - 0.02, d + 0.035, BLIND)
  }
  out.panes.add(f, u0, v0 + 0.05, u1, h, d, { ...WIN, w: u1 - u0, h: h - v0 - 0.05 }, random(`p35${seed}`)(), 1)
}
function windows(out: Part, fine: boolean) {
  const m = out.m
  for (let i = 0; i < 3; i++) {
    const [v0, v1] = [BANDS[i][1], BANDS[i + 1][0]],
      d = fine ? GLASS : OUT + 0.02,
      e = i === 2 ? 0.1 : 0
    pane(out, F, fine ? e : BAY[0], PIERS[0][0], v0, v1, d, BLINDS[i][0], i * 3, fine)
    pane(out, F, PIERS[0][1], PIERS[1][0], v0, v1, d, BLINDS[i][1], i * 3 + 1, fine)
    pane(out, F, PIERS[1][1], fine ? 8.06 - e : BAY[1], v0, v1, d, BLINDS[i][2], i * 3 + 2, fine)
  }
  // on the top floor the glass turns the corner; behind it the clinker wall steps back
  const [v0, v1] = [BANDS[2][1], BANDS[3][0]]
  F.panel(m, PL - 0.06, STEP, 0.08, BANDS[3][1], -BACK, BRICK)
  F.panel(m, 7.98, STEP, PR - 0.06, BANDS[3][1], -BACK)
  if (!fine) return
  const l = new Face([0.08, BACK, 0], [-1, 0, 0]),
    r = new Face([7.98, -GLASS, 0], [1, 0, 0]),
    w = BACK + GLASS
  pane(out, l, 0, w, v0, v1, 0, 0, 20, fine)
  pane(out, r, 0, w, v0, v1, 0, 0.45, 21, fine)
  for (const x of [0.1, 7.96]) box(m, [x, -GLASS, v0], 0.1, 0.1, v1 - v0, 0, STEEL)
  // rails of thin rods before the windows of the top floor
  m.paint({ mat: 'metal', tint: '#b4b8ba' })
  for (const [u0, u1] of [[0, PIERS[0][0]], [PIERS[0][1], PIERS[1][0]], [PIERS[1][1], 8.06]]) tube(m, [F.at(u0, v0 + 0.27, 0.0), F.at(u1, v0 + 0.27, 0.0)], 0.013, 5) // prettier-ignore
  tube(m, [[-0.02, 0, v0 + 0.27], [-0.02, BACK, v0 + 0.27]], 0.013, 5) // prettier-ignore
  tube(m, [[8.08, 0, v0 + 0.27], [8.08, BACK, v0 + 0.27]], 0.013, 5) // prettier-ignore
}
/** The concrete behind the shell: plates with open joints, and the beam over shop and passage. */
function plates(out: Part, fine: boolean) {
  const m = out.m,
    j = 0.007,
    d0 = -0.4
  m.paint(CONCRETE)
  if (!fine) {
    for (const [u0, u1] of [[PL, 0.02], [8.04, PR]]) F.block(m, u0, HEAD, u1, STEP, -BACK, WALL) // prettier-ignore
    F.panel(m, 0, HEAD, 8.1, 4.62, WALL)
    F.panel(m, PL, -0.4, SHOP[0], HEAD, WALL)
    F.panel(m, GATE, -0.4, PR, HEAD, WALL)
    F.block(m, PILLAR[0], -0.4, PILLAR[1], HEAD, -0.37, 0)
    return
  }
  for (const [u0, u1] of [
    [PL, 0.02],
    [8.04, PR],
  ]) {
    // prettier-ignore
    F.block(m, u0, 4.62 + j, u1, 7.95 - j, d0, WALL)
    F.block(m, u0, 7.95 + j, u1, STEP - 0.05, d0, WALL)
    F.block(m, u0 - 0.01, STEP - 0.05, u1 + 0.01, STEP + 0.02, -BACK, WALL + 0.03, CAP)
    m.paint(CONCRETE)
    F.panel(m, u0 + 0.01, 4.5, u1 - 0.01, 8, WALL - 0.03, { mat: 'plaster', tint: '#4a4742' })
    m.paint(CONCRETE)
  }
  F.block(m, PL, HEAD, PR, 4.62 - j, d0, WALL, CONCRETE)
  F.block(m, PL, -0.4, SHOP[0] - 0.04, HEAD - j, d0, WALL)
  F.block(m, GATE, -0.4, PR, HEAD - j, d0, WALL)
  F.block(m, PILLAR[0], -0.4, PILLAR[1], HEAD, -0.37, 0)
  out.stain('ledge', F, 8.3, 9.4, PR, STEP - 0.06, 0.5, WALL + 0.012)
  out.stain('ledge', F, PL, 9.4, BAY[0], STEP - 0.06, 0.5, WALL + 0.012)
  // plates with the names of the practices upstairs; without the names
  for (const f of [F, new Face([PILLAR[1], 0, 0], [1, 0, 0])]) {
    const u = f === F ? PILLAR[0] + 0.05 : 0.03
    f.block(m, u, 1.05, u + (f === F ? 0.4 : 0.31), 2.25, 0, 0.014, { mat: 'paint', tint: '#c4cbcf' })
    for (const v of [1.34, 1.62, 1.95])
      f.panel(m, u + 0.02, v, u + (f === F ? 0.38 : 0.29), v + 0.01, 0.0155, { mat: 'paint', tint: '#6f787d' })
  }
}

// ---- the gable -----------------------------------------------------------------------------------------
function gable(out: Part, fine: boolean) {
  const m = out.m,
    at = (l: V2[], d: number) => l.map(q => F.at(q[0], q[1], d)),
    [L, R, T] = OUTER,
    s = Math.hypot(T[0] - L[0], T[1] - L[1]),
    n: V2 = [(T[1] - L[1]) / s, (T[0] - L[0]) / s], // out of the right slope; the left one is its mirror image
    e = 0.05,
    L1: V2 = [L[0] - n[0] * e, L[1] + n[1] * e],
    R1: V2 = [R[0] + n[0] * e, R[1] + n[1] * e],
    T1: V2 = [T[0], T[1] + e / n[1]]
  m.face(at(OUTER, PROUD), FRAME, fine ? [at(INNER, PROUD)] : [])
  quad(m, [F.at(L[0], L[1], 0), F.at(R[0], R[1], 0), F.at(R[0], R[1], PROUD), F.at(L[0], L[1], PROUD)], FRAME)
  // its roof of sheet metal, as deep as the frame
  m.paint(ZINC)
  const [f, b] = [PROUD + 0.02, PANE - 0.02]
  quad(m, [F.at(...L1, f), F.at(...T1, f), F.at(...T1, b), F.at(...L1, b)])
  quad(m, [F.at(...T1, f), F.at(...R1, f), F.at(...R1, b), F.at(...T1, b)])
  m.face(at([L, T, T1, L1], f), CAP)
  m.face(at([T, R, R1, T1], f))
  if (!fine) {
    m.face(at(INNER, PROUD + 0.02), { mat: 'lacquer', tint: '#39434a' })
    return
  }
  reveal(m, INNER, -PANE, FRAME, PROUD)
  // seams across the slopes
  m.paint({ mat: 'paint', tint: '#6d777e' })
  for (let k = 0.25; k < s; k += 0.42) {
    const [x, z] = [L1[0] + ((T1[0] - L1[0]) * k) / s, L1[1] + ((T1[1] - L1[1]) * k) / s]
    for (const u of [x, 2 * T[0] - x]) tube(m, [F.at(u, z, f), F.at(u, z, b)], 0.02, 4)
  }
  // glass, posts and a cross bar; a bare room behind it
  out.clear.face(at(INNER, PANE + 0.03), 'plain')
  m.paint({ mat: 'paint', tint: '#b9c0c4' })
  const line = (u: number) => SILL + (u < T[0] ? u - INNER[0][0] : INNER[1][0] - u) * RISE
  for (const u of [2.45, 3.2, 3.95, 4.7, 5.45]) F.block(m, u - 0.035, SILL, u + 0.035, line(u) + 0.03, PANE - 0.03, PANE + 0.06)
  F.block(m, 3.2, 16.72, 5.45, 16.79, PANE - 0.03, PANE + 0.06)
  F.block(m, INNER[0][0] + 0.05, SILL, INNER[1][0] - 0.05, SILL + 0.06, PANE - 0.03, PANE + 0.05)
  const w = new Part(),
    y0 = -PANE + 0.04,
    y1 = 3.4,
    [i, j, k] = INNER
  quad(w.m, [[i[0], y0, i[1]], [j[0], y0, i[1]], [j[0], y1, i[1]], [i[0], y1, i[1]]], { mat: 'wood', tint: '#8f7455' }) // prettier-ignore
  quad(w.m, [[i[0], y1, i[1]], [j[0], y1, i[1]], [k[0], y1, k[1]]], { mat: 'plaster', tint: '#cfcabd' }) // prettier-ignore
  quad(w.m, [[i[0], y0, i[1]], [i[0], y1, i[1]], [k[0], y1, k[1]], [k[0], y0, k[1]]]) // prettier-ignore
  quad(w.m, [[j[0], y1, j[1]], [j[0], y0, j[1]], [k[0], y0, k[1]], [k[0], y1, k[1]]]) // prettier-ignore
  box(w.m, [3.2, 1.6, SILL], 1.5, 0.7, 0.75, 0, { mat: 'paint', tint: '#d7d5ce' })
  box(w.m, [5.1, 2.4, SILL], 0.9, 0.4, 1.3, 0, { mat: 'wood', tint: '#a98a66' })
  out.put(shine(w, 0, 0.3), [0, 0, 0])
}

// ---- shop and passage ----------------------------------------------------------------------------------
/** A figure in walking clothes. */
function figure(coat: string, legs: string): Part {
  const p = new Part(),
    m = p.m
  for (const s of [-1, 1]) {
    tube(m, [[s * 0.1, 0, 0.04], [s * 0.095, 0, 0.45], [s * 0.08, 0, 0.92]], i => [0.055, 0.065, 0.09][i], 6, { mat: 'paint', tint: legs }) // prettier-ignore
    box(m, [s * 0.1, -0.04, 0], 0.09, 0.25, 0.08, 0, { mat: 'paint', tint: '#4b3b30' })
    tube(m, [[s * 0.2, 0, 1.42], [s * 0.27, -0.02, 1.15], [s * 0.24, -0.1, 0.9]], i => [0.06, 0.055, 0.04][i], 6, { mat: 'paint', tint: coat }) // prettier-ignore
  }
  lathe(m, [0, 0, 0], [[0.17, 0.86], [0.18, 1], [0.165, 1.15], [0.2, 1.36], [0.14, 1.48], [0.06, 1.52]], 9, { mat: 'paint', tint: coat }) // prettier-ignore
  lathe(m, [0, 0, 0], [[0.05, 1.5], [0.05, 1.56], [0.085, 1.64], [0.09, 1.72], [0.06, 1.79], [0.001, 1.81]], 8, { mat: 'paint', tint: '#dcd8d0' }) // prettier-ignore
  return p
}
/** A rail of jackets. */
function rail(r: () => number, tints: string[], n = 13): Part {
  const p = new Part(),
    m = p.m,
    w = n * 0.085
  tube(m, [[-w / 2, 0, 0.02], [-w / 2, 0, 1.45], [w / 2, 0, 1.45], [w / 2, 0, 0.02]], 0.016, 5, { mat: 'metal', tint: '#a4a8aa' }) // prettier-ignore
  for (const s of [-1, 1]) box(m, [(s * w) / 2, 0, 0], 0.04, 0.5, 0.03)
  for (let i = 0; i < n; i++) {
    const h = 0.72 + r() * 0.16,
      x = -w / 2 + (i + 0.5) * 0.085,
      t = tints[Math.floor((i / n) * tints.length)]
    m.paint({ mat: 'paint', tint: t, k: 0.85 + r() * 0.25 })
    prism(m, [[x - 0.028, -0.17], [x + 0.028, -0.2], [x + 0.03, 0.2], [x - 0.03, 0.17]], 1.4 - h, 1.38) // prettier-ignore
  }
  return p
}
function room(out: Part) {
  const w = new Part(),
    m = w.m,
    r = random('wander35'),
    [x0, x1, y0, y1, z0, z1] = [SHOP[0] + 0.02, PILLAR[0] + 0.05, 0.05, 5.2, 0.05, 4.06]
  quad(m, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], { mat: 'wood', tint: '#7d6248' }) // prettier-ignore
  quad(m, [[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]], { mat: 'plaster', tint: '#3a3b3a' }) // prettier-ignore
  quad(m, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], { mat: 'plaster', tint: '#66635b' }) // prettier-ignore
  quad(m, [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]]) // prettier-ignore
  quad(m, [[x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1]]) // prettier-ignore
  // shelves along the back wall: rucksacks, shoes and folded things
  const TINTS = ['#a8473a', '#c98b3c', '#3f6a5a', '#35546f', '#6f7466', '#8a5a7a', '#b9b4a6']
  for (let i = 0; i < 4; i++) box(m, [2.9, y1 - 0.2, 0.55 + i * 0.52], 5.6, 0.36, 0.035, 0, { mat: 'wood', tint: '#a98a66' }, true)
  for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) if (r() > 0.12) box(m, [0.4 + k * 0.62 + r() * 0.1, y1 - 0.2, 0.585 + i * 0.52], 0.26 + r() * 0.16, 0.26, 0.14 + r() * 0.22, 0, { mat: 'paint', tint: TINTS[Math.floor(r() * 7)] }) // prettier-ignore
  // a table with boots in the middle
  box(m, [2.85, 2.7, 0.78], 1.5, 0.8, 0.05, 0, { mat: 'wood', tint: '#b2926b' }, true)
  for (const s of [-1, 1]) box(m, [2.85 + s * 0.66, 2.7, z0], 0.06, 0.7, 0.74)
  for (let k = 0; k < 8; k++)
    box(m, [2.3 + (k % 4) * 0.36, 2.52 + Math.floor(k / 4) * 0.36, 0.83], 0.11, 0.27, 0.13, 0.1, { mat: 'paint', tint: TINTS[(k * 3) % 7] })
  shine(w, 0, 0.42)
  const add = (p: Part, x: number, y: number, t = 0) => w.put(shine(p, 0, 0.8), [x, y, z0], t)
  add(figure('#b5533f', '#4a4f52'), 0.45, 0.42, 0.25)
  add(figure('#3f6b5c', '#8c7a5f'), 1.2, 0.5, -0.2)
  add(figure('#c49a48', '#3d4a58'), 4.6, 0.42, 0.2)
  add(figure('#46607a', '#5c5a50'), 5.35, 0.5, -0.3)
  add(rail(r, ['#a8473a', '#c0605a', '#35546f', '#6b8aa3']), 1.35, 1.35, 0.12)
  add(rail(r, ['#3f6a5a', '#7f9a55', '#c98b3c']), 4.45, 1.45, -0.1)
  add(rail(r, ['#6f7466', '#b9b4a6', '#8a5a7a', '#35546f']), 4.7, 3.6, 0)
  add(rail(r, ['#35546f', '#a8473a', '#b9b4a6']), 0.9, 3.7, 0.05)
  // spots on two tracks under the dark ceiling
  for (const y of [1.2, 3.2]) {
    box(w.m, [2.9, y, z1 - 0.35], 5.4, 0.04, 0.04, 0, { mat: 'paint', tint: '#26282a' }, true)
    for (let k = 0; k < 6; k++) quad(w.m, [[0.6 + k * 0.92, y + 0.06, z1 - 0.38], [0.74 + k * 0.92, y + 0.06, z1 - 0.38], [0.74 + k * 0.92, y - 0.08, z1 - 0.42], [0.6 + k * 0.92, y - 0.08, z1 - 0.42]], { mat: 'glow', tint: '#fff3dc' }) // prettier-ignore
  }
  out.put(w, [0, 0, 0])
}
function front(out: Part, fine: boolean) {
  const m = out.m,
    [a, , , b] = SHOP
  if (!fine) {
    const look: WindowLook = { ...WIN, w: 2, h: 4, transom: 0.66, frame: '#8f999f', fw: 0.08, room: 'shop' }
    for (let i = 0; i < 3; i++) out.panes.add(F, SHOP[i], 0.05, SHOP[i + 1], HEAD, 0, look, 0.4, 0)
    return
  }
  F.block(m, a - 0.04, -0.4, b + 0.04, 0.06, -0.12, 0.01, DIM)
  m.paint(STEEL)
  for (const u of SHOP) F.block(m, u - 0.04, 0.06, u + 0.04, HEAD, -0.1, 0.02)
  for (const [v0, v1] of [[0.06, 0.13], [TRANSOM - 0.035, TRANSOM + 0.035], [HEAD - 0.08, HEAD]]) F.block(m, a, v0, b, v1, -0.09, 0.005) // prettier-ignore
  // the door: two leaves of glass with long bars to pull
  for (const u of [2.82, 2.87]) F.block(m, u - 0.012, 0.13, u + 0.012, TRANSOM, -0.06, -0.01)
  F.block(m, SHOP[1], 2.3, SHOP[2], 2.34, -0.07, -0.01)
  for (const u of [2.72, 2.97])
    tube(m, [F.at(u, 0.75, -0.02), F.at(u, 0.75, 0.05), F.at(u, 1.95, 0.05), F.at(u, 1.95, -0.02)], 0.014, 6, {
      mat: 'metal',
      tint: '#c3c7c9',
    })
  for (let i = 0; i < 3; i++)
    for (const [v0, v1] of [[0.13, TRANSOM], [TRANSOM, HEAD - 0.08]]) out.clear.face([F.at(SHOP[i], v0, -0.04), F.at(SHOP[i + 1], v0, -0.04), F.at(SHOP[i + 1], v1, -0.04), F.at(SHOP[i], v1, -0.04)], 'plain') // prettier-ignore
  room(out)
}
function passage(out: Part, fine: boolean) {
  const m = out.m,
    x0 = PILLAR[1],
    x1 = (y: number) => GATE - 0.077 * y,
    G = [
      [0.038, 0.103],
      [0.186, 0.228],
      [0.267, 0.3],
      [0.31, 0.344],
    ], // the ground as the block has it, a finger above: left and right, every 2 m
    side: Paint = { mat: 'plaster', tint: '#8e8a83' }
  // the paving throws light up at the ceiling; the game does not know that, so it shines a little itself
  const lid = new Part()
  quad(lid.m, [[x0, DEEP, HEAD], [x1(DEEP), DEEP, HEAD], [GATE, 0.3, HEAD], [x0, 0.3, HEAD]], { mat: 'concrete', tint: '#c2beb4' }) // prettier-ignore
  out.put(shine(lid, 0, 1.5), [0, 0, 0])
  quad(m, [[GATE, 0.04, -0.5], [GATE, 0.04, HEAD], [x1(DEEP), DEEP, HEAD], [x1(DEEP), DEEP, -0.5]], side) // prettier-ignore
  quad(m, [[x0, 0.37, -0.5], [x0, DEEP, -0.5], [x0, DEEP, HEAD], [x0, 0.37, HEAD]], side) // prettier-ignore
  quad(m, [[x0, DEEP, -0.5], [x1(DEEP), DEEP, -0.5], [x1(DEEP), DEEP, HEAD], [x0, DEEP, HEAD]], side) // prettier-ignore
  m.paint({ mat: 'paving-small', tint: '#878076' })
  for (let i = 0; i < 3; i++) quad(m, [[x0, i * 2, G[i][0]], [x1(i * 2), i * 2, G[i][1]], [x1(i * 2 + 2), i * 2 + 2, G[i + 1][1]], [x0, i * 2 + 2, G[i + 1][0]]]) // prettier-ignore
  const hit = (p: V2, q: V2) =>
    out.hit.face([
      [...p, -0.6],
      [...q, -0.6],
      [...q, HEAD],
      [...p, HEAD],
    ])
  hit([PL - 1.15, 0], [x0, 0])
  hit([x0, 0], [x0, DEEP])
  hit([x0, DEEP], [x1(DEEP), DEEP])
  hit([x1(DEEP), DEEP], [GATE, 0])
  hit([GATE, 0], [PR, 0])
  const look: WindowLook = { ...WIN, sashes: 2, transom: 0.8, h: 2.7, frame: '#99a2a7', fw: 0.07, room: 'office' },
    l = new Face([x0, 0, 0], [1, 0, 0])
  // the way to the stairs, all glass, in the left wall; another door at the end
  out.panes.add(l, 0.5, 0.03, 3.9, 2.95, 0.02, { ...look, w: 3.4, sashes: 3 }, 0, 1)
  out.panes.add(F, x0 + 0.35, G[3][0] + 0.02, x1(DEEP) - 0.35, 2.6, -DEEP + 0.03, { ...look, w: 1.6 }, 0.7, 1)
  if (!fine) return
  l.block(m, 0.42, 2.95, 3.98, 3.03, 0, 0.07, STEEL)
  for (const u of [0.42, 3.9]) l.block(m, u, -0.1, u + 0.08, 2.95, 0, 0.07)
  tube(m, [[x0 + 0.1, 1.72, 0.85], [x0 + 0.1, 1.72, 1.6]], 0.014, 6, { mat: 'metal', tint: '#c3c7c9' }) // prettier-ignore
  for (const y of [1.6, 4.2]) quad(m, [[x0 + 0.9, y + 0.12, HEAD - 0.01], [x0 + 1.5, y + 0.12, HEAD - 0.01], [x0 + 1.5, y - 0.12, HEAD - 0.01], [x0 + 0.9, y - 0.12, HEAD - 0.01]], { mat: 'glow', tint: '#fff1d8' }) // prettier-ignore
}

// ---- the rest ------------------------------------------------------------------------------------------
/** Side and back walls, the slate roof, dormers with flat roofs, and the low part in the yard. */
function body(out: Part, fine: boolean) {
  const m = out.m,
    z = 14.5,
    low = 5,
    B0: V2 = [-1.84, 13.4], // back corners of the house
    B1: V2 = [8.4, 13.9],
    [x0, x1, zr] = [0.95, 7.51, 19.2],
    h = -PANE
  quad(m, [[...B0, -0.3], [PL, 0.04, -0.3], [PL, 0.04, STEP], [PL - 0.08, BACK, STEP], [PL - 0.08, BACK, z], [...B0, z]] as V3[], CLAD) // prettier-ignore
  quad(m, [[PR, 0.1, -0.3], [...B1, -0.3], [...B1, z], [PR - 0.07, BACK, z], [PR - 0.07, BACK, STEP], [PR, 0.1, STEP]] as V3[], CLAD) // prettier-ignore
  quad(
    m,
    [
      [...B1, -0.3],
      [...B0, -0.3],
      [...B0, z],
      [...B1, z],
    ] as V3[],
    { mat: 'plaster', tint: '#cdc9be' },
  )
  quad(
    m,
    [
      [BAY[0], -0.1, z],
      [BAY[1], -0.1, z],
      [BAY[1], BACK, z],
      [PR - 0.07, BACK, z],
      [...B1, z],
      [...B0, z],
      [PL - 0.08, BACK, z],
      [BAY[0], BACK, z],
    ] as V3[],
    FLAT,
  )
  quad(m, [[x0, h, z], [TOP[0], h, zr], [TOP[0], 13.8, zr], [x0, 13.55, z]], SLATE) // prettier-ignore
  quad(m, [[TOP[0], h, zr], [x1, h, z], [x1, 13.85, z], [TOP[0], 13.8, zr]]) // prettier-ignore
  quad(m, [[x1, 13.85, z], [x0, 13.55, z], [TOP[0], 13.8, zr]], CLAD) // prettier-ignore
  // boxes of sheet metal in both slopes
  for (const [a, b, y0, y1] of [
    [0.7, 2.75, 3, 11.6],
    [5.7, 7.7, 3.9, 11.7],
  ]) {
    // prettier-ignore
    prism(m, [[a, y0], [b, y0], [b, y1], [a, y1]], z, 16.92, { mat: 'paint', tint: '#7f878c' }, { mat: 'roof-flat', tint: '#84867f' }) // prettier-ignore
    out.panes.add(F, a + 0.3, z + 0.5, b - 0.45, 16.4, -y0 + 0.02, { ...WIN, transom: 0, sashes: 2, h: 1.4 }, 0.4, 3)
  }
  // the low part behind
  const ring: V2[] = [B1, [8.37, 14.16], [8.29, 15.31], [7.24, 17.11], [6.96, 22.92], [6.65, 22.94], [7.15, 30.95], [7.21, 31.73], [5.17, 32.22], [-1.24, 34.12], [-1.4, 33.34], [-2.51, 27.8], [-2.59, 22.34], B0] // prettier-ignore
  prism(m, ring, -0.4, low, { mat: 'plaster', tint: '#c6c2b7' }, FLAT)
  prism(out.hit, ring, -0.6, low)
  prism(m, [[-1.9, 14.6], [4.5, 14.9], [4.2, 22.2], [-2.2, 22]], low, low + 0.5, STEEL, { mat: 'lacquer', tint: '#8fa2ab' }) // prettier-ignore
  const n = new Face([...B1, 0] as V3, [-0.0488, 0.9988, 0])
  for (const v of [6, 9, 12]) for (const u of [1.6, 3.9, 6.2, 8.5]) out.panes.add(n, u - 0.55, v, u + 0.55, v + 1.5, 0.02, { ...WIN, transom: 0, w: 1.1, h: 1.5, room: 'home' }, random(`n${u}${v}`)(), 2) // prettier-ignore
  if (!fine) return
  tube(
    m,
    [
      [TOP[0], h + 0.05, zr + 0.02],
      [TOP[0], 13.8, zr + 0.02],
    ],
    0.09,
    6,
    { mat: 'roof-slate', tint: '#43464a' },
  )
  // turned away from the sun: keeps the light out of the hollow house
  quad(m, [F.at(7.85, 4.7, -0.6), F.at(0.2, 4.7, -0.6), F.at(0.2, z - 0.1, -0.6), F.at(7.85, z - 0.1, -0.6)], DIM)
  quad(m, [F.at(PILLAR[0], 0, -0.6), F.at(SHOP[0], 0, -0.6), F.at(SHOP[0], 4.1, -0.6), F.at(PILLAR[0], 4.1, -0.6)])
}
/** The survey ends No 34 1.2 m short of No 35; the photos show its brick going on, over the entrance to its stairs. */
function gap(out: Part, fine: boolean) {
  const m = out.m,
    [a, b] = [-1.9, PL],
    d = 0.1,
    top = 11.9
  F.panel(m, a, 3.95, b, top, d, OLD)
  quad(m, [F.at(b, 3.95, d), F.at(b, 3.95, WALL), F.at(b, top, WALL), F.at(b, top, d)])
  quad(m, [[a, -d, top], [b, -d, top], [-1.4, 8, top], [-3.1, 8, top]], { mat: 'roof-tile', tint: '#925c40' }) // prettier-ignore
  if (!fine) {
    F.panel(m, a, -0.4, b, 3.95, 0, { mat: 'plaster', tint: '#8f978f' })
    return
  }
  F.block(m, a, top, b + 0.03, top + 0.1, -0.2, d + 0.07, { mat: 'copper', tint: '#6f8f82' })
  F.block(m, a, 3.85, b, 3.95, -0.1, d + 0.16, { mat: 'metal', tint: '#4a4a48' })
  F.block(m, a, -0.4, a + 0.27, 3.85, -0.9, d, { mat: 'plaster', tint: '#b9ae98' })
  F.panel(m, a + 0.27, 2.55, b, 3.85, 0, { mat: 'lacquer', tint: '#a8bdb4' })
  quad(m, [F.at(b, -0.4, 0.04), F.at(b, -0.4, -0.95), F.at(b, 2.55, -0.95), F.at(b, 2.55, 0.04)].reverse(), CONCRETE)
  quad(m, [F.at(a + 0.27, 2.55, -0.95), F.at(b, 2.55, -0.95), F.at(b, 2.55, 0), F.at(a + 0.27, 2.55, 0)], DIM)
  F.panel(m, a + 0.27, -0.4, b, 2.55, -0.95, { mat: 'paint', tint: '#5a5f60' })
  F.panel(m, a + 0.27, -0.02, b, 0, -0.9, DIM)
  quad(m, [F.at(a + 0.27, 0.03, 0.05), F.at(b, 0.03, 0.05), F.at(b, 0.03, -0.95), F.at(a + 0.27, 0.03, -0.95)], DIM)
  out.panes.add(F, a + 0.38, 0.06, b - 0.1, 2.3, -0.93, { ...WIN, w: 0.7, h: 2.2, transom: 0.8, frame: '#7f8586', room: 'hall' }, 0.5, 0)
}

export function build(fine: boolean): Part {
  const out = new Part()
  shell(out, fine)
  windows(out, fine)
  plates(out, fine)
  gable(out, fine)
  front(out, fine)
  passage(out, fine)
  body(out, fine)
  gap(out, fine)
  name(out, 'WANDERZEUG', 2.7, 3.38, 2.9, 0.44, '#eef0ec', 0.05)
  if (fine) {
    // a box on the pillar, seen along the street; a plain letter instead of the brand's star
    box(out.m, [6.02, -0.44, 3.1], 0.14, 0.62, 0.62, 0, { mat: 'paint', tint: '#2f5143' }, true)
    F.block(out.m, 5.99, 3.35, 6.05, 3.41, 0, 0.15, STEEL)
    for (const s of [-1, 1])
      out.signs.push({
        text: 'W',
        at: [6.02 + s * 0.075, -0.44, 3.41],
        bearing: s > 0 ? 90 : 270,
        w: 0.4,
        h: 0.36,
        kind: 'letters',
        fg: '#eef0ec',
      })
    houseNo(out, '35', -0.5, 2.1, WALL + 0.01)
  }
  return out
}

export default landmark({
  title: 'Rothenburg 35',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg_35,_1,_Mitte,_Münster.jpg (GeorgDerReisende, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:Rothenburg,_1,_Mitte,_Münster.jpg (GeorgDerReisende, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:Geschäftshaus_Rincklake_van_Endert_in_Münster,_Rothenburg_35.jpg (from the west, 2016)',
    'Geobasis NRW: building models, terrain and aerial picture',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
