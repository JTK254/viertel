import { stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { add, axes as across, dot, normalOf, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { axes, grid, ring, ridge, shed, windows, type Span } from './fassade.ts'
import { cedar } from './zeder.ts'

const BRICK: Paint = { mat: 'brick', tint: '#8f695b' },
  FIN: Paint = { mat: 'concrete', tint: '#bfae98' },
  /** Exposed pebbles, on the pillars of the lobby. */ PEBBLE: Paint = { mat: 'roof-flat', tint: '#b19a7a', uv: 2.4 },
  SOFFIT: Paint = { mat: 'plaster', tint: '#e9e2d6' },
  TILE: Paint = { mat: 'roof-tile', tint: '#574740' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#454b52' },
  ZINC: Paint = { mat: 'metal', tint: '#8b8f8e' },
  DARK: Paint = { mat: 'paint', tint: '#33383b' },
  WHITE: Paint = { mat: 'paint', tint: '#e6e6e0' },
  CREAM: Paint = { mat: 'plaster', tint: '#cfc2a4' },
  RISER: Paint = { mat: 'concrete', tint: '#7d776c' },
  TREAD: Paint = { mat: 'concrete', tint: '#a59d8f' },
  GLASS: Paint = { mat: 'lacquer', tint: '#27323b' }

// Counter-clockwise from the corner at Krummer Timpen. Survey points, with the lobby and two kinks of half a metre left out.
const A: V2 = [134.81, 29.7],
  Q: V2 = [147.6, 34.2],
  M: V2 = [176.81, 47.07],
  K: V2 = [175.49, 61.23],
  J: V2 = [189.65, 62.45],
  I: V2 = [191.75, 39.03],
  outline: V2[] = [A, [139.4, 16.4], [140.1, 14.85], [154.1, 19.95], [161.65, 24.51], [171.53, 28.78], [180.01, 32.83], I, J, K, M, Q],
  R1: V3 = [143.83, 25.14, 16.55],
  R2: V3 = [184.1, 43.4, 16.55],
  R3: V3 = [183.22, 54.75, 16.55],
  on = (t: number): V3 => [R1[0] + (R2[0] - R1[0]) * t, R1[1] + (R2[1] - R1[1]) * t, 16.55],
  tops: V3[] = [R1, R1, R1, on(0.17), on(0.36), on(0.6), on(0.8), R2, R3, R3, R2, on(0.15)],
  TOP = 11.6
/** Bottom and top of the windows, read off two photos laid flat on the wall: a half-sunk floor and three full ones, 3.3 m apart. */
const FLOORS: V2[] = [
    [0.12, 1.42],
    [2.95, 4.98],
    [6.22, 8.26],
    [9.5, 11.16],
  ],
  BAY = 1.64,
  /** The fins stand this far in front of brick and glass. */ OUT = 0.2,
  /** Half the width of a fin. */ HALF = 0.08

/** Corners of the glazed lobby from the survey, counter-clockwise from its east end. A pillar stands at all but the first. */
const LOBBY: V2[] = [
    [147.34, 34.88],
    [146.38, 36.39],
    [144.03, 36.96],
    [141.8, 36.76],
    [139.77, 35.64],
    [138.39, 33.87],
    [138.62, 31.1],
  ],
  /** Rim of the canopy, from the aerial picture. */ CANOPY: V2[] = [
    [147.75, 34.25],
    [147.72, 35.6],
    [147.52, 36.65],
    [147.15, 37.22],
    [146.6, 37.55],
    [145.95, 37.8],
    [145, 38.02],
    [144.05, 38.1],
    [143, 38.02],
    [142, 37.8],
    [141, 37.43],
    [140, 36.93],
    [139, 36.24],
    [138.1, 35.4],
    [137.5, 34.63],
    [137.15, 33.9],
    [137.14, 33.3],
    [137.95, 30.78],
  ]
/** A point on the flight of steps: `k` steps out from the edge of the landing, `t` round it from east to west. */
const C: V2 = [142.9, 32.85],
  E: V2 = [0.9435, 0.332],
  step = (k: number, t: number): V2 => {
    const x = (6.95 + 0.47 * k) * Math.cos(t),
      y = (6.05 + 0.47 * k) * Math.sin(t)
    return [C[0] + E[0] * x - E[1] * y, C[1] + E[1] * x + E[0] * y]
  },
  T0 = 0.69,
  T1 = Math.PI - 0.69,
  /** The laser of the terrain model saw the landing at 0.66 and the steps as a mound: a little lower and the paving would swallow them. */ FLOOR = 0.78,
  RISE = 0.15,
  /** Underside of the canopy. */ CEIL = 3.34

/** One row of pantiles seen from below, as [part of its 22 cm, height]: a hollow and a roll, where the drawn tiles of `roof-tile` have theirs. */
const WAVE: V2[] = [
    [0, 0.006],
    [0.36, -0.012],
    [0.7, 0.006],
    [0.86, 0.036],
  ],
  TILE_W = 0.22
/** Lighter patterns for a large roof, and for the slopes one never sees from near. */
export const SHALLOW: V2[] = [
    [0, 0.004],
    [0.42, -0.012],
    [0.86, 0.034],
  ],
  FAR_UP: V2[] = [
    [0.35, -0.01],
    [0.86, 0.034],
  ]
/** A plane, convex piece of roof with real rolls and hollows running up it. Against the light a flat one shines like a sheet of metal. */
export function pantiles(m: Mesh, poly: readonly V3[], p: Paint, fine = true, wave = WAVE) {
  if (!fine) return m.face(poly, p)
  m.paint(p)
  const n = normalOf(poly),
    [t, b] = across(n),
    flat = poly.map((q): V2 => [dot(q, t), dot(q, b)]),
    d = dot(poly[0], n),
    lo = Math.min(...flat.map(q => q[0])),
    hi = Math.max(...flat.map(q => q[0])),
    lines: V2[] = [[lo, 0]]
  for (let k = Math.floor(lo / TILE_W); k * TILE_W < hi; k++)
    for (const [f, h] of wave) {
      const u = (k + f) * TILE_W
      if (u > lo + 0.01 && u < hi - 0.01) lines.push([u, h])
    }
  lines.push([hi, 0])
  let last = -1
  for (const [i, [u, h]] of lines.entries()) {
    let v0 = 1e9,
      v1 = -1e9
    for (let j = 0; j < flat.length; j++) {
      const [q, r] = [flat[j], flat[(j + 1) % flat.length]]
      if (Math.abs(q[0] - r[0]) < 1e-6) {
        if (Math.abs(q[0] - u) < 1e-6) [v0, v1] = [Math.min(v0, q[1], r[1]), Math.max(v1, q[1], r[1])]
        continue
      }
      const s = (u - q[0]) / (r[0] - q[0])
      if (s < -1e-9 || s > 1 + 1e-9) continue
      const v = q[1] + (r[1] - q[1]) * s
      v0 = Math.min(v0, v)
      v1 = Math.max(v1, v)
    }
    const [a, c] = [lines[Math.max(0, i - 1)], lines[Math.min(lines.length - 1, i + 1)]],
      nn = unit(add(n, t, -(c[1] - a[1]) / (c[0] - a[0] || 1))),
      at = (v: number): V3 => add(add(add([0, 0, 0], t, u), b, v), n, d + h),
      [q0, q1] = [at(v0), at(v1)],
      e = m.vert(q0[0], q0[1], q0[2], nn[0], nn[1], nn[2], u, v0)
    m.vert(q1[0], q1[1], q1[2], nn[0], nn[1], nn[2], u, v1)
    if (last >= 0) {
      m.tri(last, e, e + 1)
      m.tri(last, e + 1, last + 1)
    }
    last = e
  }
}
/** `hips` of the block's own helpers, laid with real pantiles. */
export function tiled(m: Mesh, eave: readonly V3[], top: readonly V3[], p: Paint, fine: boolean) {
  for (let i = 0; i < eave.length; i++) {
    const j = (i + 1) % eave.length
    pantiles(m, [eave[i], eave[j], top[j]], p, fine)
    if (top[i].some((v, k) => Math.abs(v - top[j][k]) > 0.01)) pantiles(m, [eave[i], top[j], top[i]], p, fine)
  }
}

/** A second plain skin inside a house, out of sight behind glass and niches. Only faces turned away from the sun throw a shadow, and it begins a
 *  hand's breadth behind them, so a front in the shade that is one thin sheet lets its own stone and frames glitter. This skin stands far enough
 *  behind it; a strip from every corner closes the gap between the two, and a lid under the roof where `lid` asks for it. */
export function lining(m: Mesh, outline: readonly V2[], z0: number, z1: number, deep = 0.6, lid = true) {
  const [o, i, past] = [0.03, deep, deep + 0.05].map(d => ring(outline, -d, 0)),
    up = (q: V3, z: number): V3 => [q[0], q[1], z]
  // pale, for its colour tints the light in the reveals
  m.paint({ mat: 'plaster', tint: '#cfc6b6' })
  for (let k = 0; k < outline.length; k++) {
    const n = (k + 1) % outline.length
    m.face([up(i[k], z0), up(i[n], z0), up(i[n], z1), up(i[k], z1)])
    if (lid) {
      // with a top side too: a lone face looking down would be the bottom of the house to kit/columns.ts, and the light would come in below it
      m.face([up(o[k], z1), up(i[k], z1), up(i[n], z1), up(o[n], z1)])
      m.face([up(o[n], z1 + 0.02), up(i[n], z1 + 0.02), up(i[k], z1 + 0.02), up(o[k], z1 + 0.02)])
    }
    // drawn from both sides, for a sun that shines along the wall
    const strip = [up(o[k], z0), up(past[k], z0), up(past[k], z1), up(o[k], z1)]
    m.face(strip)
    m.face([...strip].reverse())
  }
}

/** Where a plumb line meets the roof, and which way the roof looks there. */
function onRoof(eave: readonly V3[], x: number, y: number): { z: number; n: V3 } {
  let best = { z: -1, n: [0, 0, 1] as V3 }
  for (let i = 0; i < eave.length; i++) {
    const j = (i + 1) % eave.length
    for (const t of [
      [eave[i], eave[j], tops[j]],
      [eave[i], tops[j], tops[i]],
    ]) {
      const [a, b, c] = t,
        det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      if (Math.abs(det) < 0.01) continue
      const s = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / det,
        r = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / det,
        z = a[2] + s * (b[2] - a[2]) + r * (c[2] - a[2])
      if (s >= 0 && r >= 0 && s + r <= 1 && z > best.z) best = { z, n: normalOf(t) }
    }
  }
  return best
}

export default landmark({
  title: 'Bispinghof 9–14, former state insurance office',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OF8, and the official aerial picture',
    'https://commons.wikimedia.org/wiki/File:Bispinghof9-14_EhemLandesversicherungsanstalt_A_IMG_9786.jpg (RoxFuchs, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_ehemalige_Landesversicherungsanstalt,_Bispinghof_9_--_2020_--_8352.jpg (Dietmar Rabich, CC BY-SA 4.0)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 55.35,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = windows(fine, {
        sashes: 1,
        bars: [1, 1],
        transom: 0,
        surround: 0,
        sill: 0,
        fw: 0.055,
        deep: 0.07,
        frame: '#e4e7e5',
        trim: FIN,
        room: 'office',
      })
    prism(out.hit, outline, -1.2, TOP)
    if (fine) lining(m, outline, -1.2, TOP + 0.3)

    /** Stone rail between two fins, over a window: its top slopes so that rain runs off. */
    const beam = (f: Face, u0: number, u1: number, v: number, h = 0.24) => {
      const d = OUT - 0.035
      m.paint(FIN)
      m.face([f.at(u0, v, d), f.at(u1, v, d), f.at(u1, v + h * 0.6, d), f.at(u0, v + h * 0.6, d)])
      m.face([f.at(u0, v + h * 0.6, d), f.at(u1, v + h * 0.6, d), f.at(u1, v + h, 0), f.at(u0, v + h, 0)])
      m.face([f.at(u0, v, 0), f.at(u1, v, 0), f.at(u1, v, d), f.at(u0, v, d)])
    }
    const fin = (f: Face, u: number, v0: number, v1 = TOP) => {
      const [a, b] = [u - HALF, u + HALF]
      m.paint(FIN)
      m.face([f.at(a, v0, OUT), f.at(b, v0, OUT), f.at(b, v1, OUT), f.at(a, v1, OUT)])
      m.face([f.at(a, v0, 0), f.at(a, v0, OUT), f.at(a, v1, OUT), f.at(a, v1, 0)])
      m.face([f.at(b, v0, OUT), f.at(b, v0, 0), f.at(b, v1, 0), f.at(b, v1, OUT)])
    }
    /** The band of stone under the eave: out to the fins above windows, almost flush above bare brick. */
    const frieze = (f: Face, u0: number, u1: number, v: number, d: number) => {
      if (u1 - u0 > 0.02) f.block(m, u0, v, u1, TOP, 0, d, FIN)
    }

    /** Stone fins from the ground to the eave, a window and a brick panel between each two. */
    const front = (a: V2, b: V2, from: number, n: number, pitch = BAY, floors = FLOORS) => {
      const list = grid(axes(n, from + pitch / 2, from + pitch * (n - 0.5), pitch - 2 * HALF), floors).map(s => win(s)),
        f = wall(out, a, b, -1.2, TOP, BRICK, list, fine),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        end = from + n * pitch
      for (let i = 0; i <= n; i++) fin(f, from + i * pitch, -0.6)
      const top = floors[floors.length - 1][1]
      frieze(f, from - HALF, end + HALF, top + 0.02, OUT - 0.02)
      frieze(f, 0, from - HALF, TOP - 0.24, 0.04)
      frieze(f, end + HALF, L, TOP - 0.24, 0.04)
      for (const [k, [v0, v1]] of floors.entries()) {
        if (k < floors.length - 1) {
          if (fine) for (let i = 0; i < n; i++) beam(f, from + i * pitch + HALF, from + (i + 1) * pitch - HALF, v1)
          else beam(f, from, end, v1)
        }
        if (!fine) continue
        for (let i = 0; i < n; i++) {
          const [u0, u1] = [from + i * pitch + HALF, from + (i + 1) * pitch - HALF]
          f.block(m, u0, v0 - 0.035, u1, v0, 0, 0.07, ZINC)
          if (k && i % 3 !== 1) out.stain('sill', f, u0, v0 - 0.7, u1, v0 - 0.035, 0.6)
        }
      }
      return f
    }
    // The long front towards the lawn. Seen from outside it runs from the wing on the left to the stairwell on the right.
    const long = front(M, Q, 31.82 - 19 * BAY, 19)
    // Stairwell: four bays of tall panes at half levels, then bare brick to the corner.
    const big: Opening[] = [],
      PITCH = 1.67,
      half: V2[] = [
        [3.62, 5.02],
        [5.3, 8.3],
        [8.6, 11.16],
      ]
    for (let i = 0; i < 4; i++)
      for (const [k, [v0, v1]] of half.entries())
        big.push(
          win([i * PITCH - 0.1 + HALF, (i + 1) * PITCH - 0.1 - HALF, v0, v1].map(v => Math.max(v, 0.01)) as unknown as Span, {
            transom: k ? 0.32 : 0,
          }),
        )
    const stairs = wall(out, Q, A, -1.2, TOP, BRICK, big, fine)
    for (let i = 1; i <= 4; i++) fin(stairs, i * PITCH - 0.1, 3.4)
    for (let i = 0; i < 4; i++) {
      const [u0, u1] = [Math.max(0, i * PITCH - 0.1 + HALF), (i + 1) * PITCH - 0.1 - HALF]
      for (const v of [5.02, 8.3]) beam(stairs, u0, u1, v, 0.29)
      if (fine) for (const v of [5.3, 8.6]) stairs.block(m, u0, v - 0.03, u1, v, 0, 0.06, ZINC)
      // white film on the lower part of the tall panes
      if (fine) stairs.panel(m, u0 + 0.06, 6.3, u1 - 0.06, 6.98, -0.055, { mat: 'paint', tint: '#cfd6d5' })
    }
    frieze(stairs, 0, 4 * PITCH - 0.1 + HALF, 11.18, OUT - 0.02)
    frieze(stairs, 4 * PITCH - 0.1 + HALF, 13.56, TOP - 0.24, 0.04)
    if (fine) {
      // the bare brick stands on a rough foot of concrete, a hand's breadth above the paving
      stairs.block(m, 9.4, -0.6, 13.56, 0.08, 0, 0.035, { mat: 'concrete', tint: '#a8a192' })
      // an overflow pipe that leaves the eave and turns into the wall, the cable of the lightning rod, number and letter boxes
      tube(m, [stairs.at(11.95, TOP, 0.34), stairs.at(11.95, TOP - 0.62, 0.3), stairs.at(11.95, TOP - 0.72, 0)], 0.06, 9, {
        mat: 'metal',
        tint: '#55585a',
      })
      tube(m, [stairs.at(13.5, -0.4, 0.03), stairs.at(13.5, TOP, 0.03)], 0.011, 5, DARK)
      stairs.block(m, 12.72, 0.62, 13.4, 1.24, 0, 0.09, ZINC)
      for (const v of [0.82, 1.03]) stairs.block(m, 12.76, v - 0.006, 13.36, v + 0.006, 0.09, 0.097, DARK)
      const no = stairs.at(10.1, 2.28, 0.02)
      out.signs.push({
        text: '9-14',
        at: [no[0], no[1], no[2]],
        bearing: (Math.atan2(stairs.n[0], stairs.n[1]) * 180) / Math.PI,
        w: 0.2,
        h: 0.13,
        kind: 'number',
        fg: '#26282a',
        bg: '#e9e9e4',
      })
      stairs.block(m, 9.99, 2.205, 10.21, 2.355, 0, 0.016, WHITE)
      out.stain('foot', stairs, 9.2, -0.15, 13.56, 0.5, 0.5)
      out.stain('ledge', stairs, 7, TOP - 1.7, 13.5, TOP - 0.24, 0.5)
    }
    // Both short ends look alike: six bays between brick piers.
    const west = front(A, outline[1], 2.15, 6, 1.65)
    const north = front(J, K, 2.15, 6, 1.65)
    front(K, M, 14.22 - 5 * BAY - 0.35, 5)
    // The garden sides are not in any photo: the same rhythm, without the fins.
    wall(out, outline[1], outline[2], -1.2, TOP, BRICK, [], fine)
    for (const [i, n] of [
      [2, 6],
      [3, 4],
      [4, 5],
      [5, 4],
      [6, 6],
      [7, 11],
    ]) {
      const a = outline[i],
        b = outline[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        list = grid(axes(n, L / n / 2, L - L / n / 2, 1.36), FLOORS)
          // the link to the next house covers the first metres
          .filter(s => i !== 2 || s[0] > 8.9 || s[2] > 9)
          .map(s => win(s, { deep: 0.14 })),
        f = wall(out, a, b, -1.2, TOP, BRICK, list, fine)
      frieze(f, 0, L, TOP - 0.24, 0.04)
      if (fine)
        for (const h of list) {
          const w = 1.36 / 2 + 0.05
          f.block(m, h.u - w, h.v - 0.08, h.u + w, h.v, 0, 0.09, FIN)
        }
    }

    // Broad pale eave below a shallow tiled roof, with a square gutter as its rim.
    sweep(
      m,
      outline,
      [
        [0, 0],
        [0.95, 0.02],
      ],
      TOP,
      SOFFIT,
      true,
    )
    sweep(
      m,
      outline,
      fine
        ? [
            [0.93, 0.03],
            [0.93, -0.03],
            [1.02, -0.03],
            [1.05, 0.02],
            [1.05, 0.2],
            [1.01, 0.23],
            [0.98, 0.2],
            [0.98, 0.1],
            [0.8, 0.1],
          ]
        : [
            [0.93, -0.03],
            [1.05, -0.03],
            [1.05, 0.22],
            [0.8, 0.24],
          ],
      TOP,
      ZINC,
      true,
    )
    const eave = ring(outline, 0.97, TOP + 0.3)
    tiled(m, eave, tops, TILE, fine)
    ridge(m, [R1, R2, R3], TILE, 0.12)
    if (fine)
      for (const [i, r] of [
        [0, R1],
        [1, R1],
        [8, R3],
        [9, R3],
        [7, R2],
      ] as const)
        ridge(m, [eave[i], r], TILE, 0.11)
    // the edge of the lowest tiles
    sweep(
      m,
      outline,
      [
        [0.9, -0.09],
        [0.97, -0.09],
        [0.97, 0],
      ],
      TOP + 0.3,
      { mat: 'roof-tile', tint: '#574740', k: 0.7 },
      true,
    )
    const back = TOP + 0.3 + 0.97 * 0.563,
      slope = (d: number) => back + d * 0.563,
      dormer = (f: Face, u0: number, u1: number, d: number, h: number) => {
        const v0 = slope(d) - 0.12
        shed(
          out,
          f,
          {
            span: [u0, u1, v0, v0 + h],
            back: d,
            roof: slope,
            rise: 0.16,
            openings: [],
            front: DARK,
            cheek: SLATE,
            top: TILE,
            edge: ZINC,
            over: 0.26,
          },
          fine,
        )
        if (!fine) return
        const n = Math.max(2, Math.round((u1 - u0) / 1)),
          w = (u1 - u0 - 0.12) / n
        for (let i = 0; i < n; i++)
          for (let v = v0 + 0.22; v < v0 + h - 0.14; v += 0.1) {
            const [a, b] = [u0 + 0.06 + i * w + 0.05, u0 + 0.06 + (i + 1) * w - 0.05]
            m.face([f.at(a, v, 0.07 - d), f.at(b, v, 0.07 - d), f.at(b, v + 0.08, 0.01 - d), f.at(a, v + 0.08, 0.01 - d)], {
              mat: 'metal',
              tint: '#6a7073',
            })
          }
      }
    dormer(long, 29.4, 31.45, 3.35, 1.5)
    dormer(long, -0.1, 3.75, 1.5, 1.5)
    dormer(new Face([I[0], I[1], 0], [0.996, 0.089, 0]), 13.7, 16.8, 4.6, 1.3)
    const turn = Math.atan2(R2[1] - R1[1], R2[0] - R1[0])
    box(m, [153.95, 26.65, 13.3], 4.9, 2.5, 2.2, turn, { mat: 'metal', tint: '#5b6163' })
    box(m, [153.95, 26.65, 15.5], 5.2, 2.85, 0.16, turn, ZINC, true)

    /** Roof windows: middle, width, height. They lie in the roof like the tiles. */
    const light = (x: number, y: number, w: number, h: number) => {
      const { z, n } = onRoof(eave, x, y),
        f = new Face([x, y, z], n)
      f.block(m, -w / 2, -h / 2, w / 2, h / 2, 0, 0.07, { mat: 'metal', tint: '#4b4f52' })
      f.panel(m, -w / 2 + 0.07, -h / 2 + 0.08, w / 2 - 0.07, h / 2 - 0.07, 0.076, GLASS)
      f.panel(m, -w / 2 - 0.12, -h / 2 - 0.2, w / 2 + 0.12, h / 2 + 0.1, 0.03, ZINC)
    }
    for (const [x, y] of [
      [159.7, 36.1],
      [161.1, 36.75],
      [162.5, 37.4],
      [173.4, 42.4],
      [163.9, 28.5],
      [166, 29.4],
      [168.3, 30.3],
      [177.2, 34.5],
      [178.6, 35.2],
    ])
      light(x, y, 1.14, 1.4)
    light(140.9, 23.7, 1.14, 1.4)
    if (fine)
      for (const [x, y] of [
        [146.5, 31.4],
        [147.25, 31.7],
        [150.4, 32.7],
        [153.3, 33.85],
        [155.5, 34.7],
        [157.7, 35.6],
        [165, 38.65],
        [167.2, 39.7],
        [169.3, 40.7],
        [159.1, 26.2],
        [161.4, 27.1],
        [170.3, 31],
        [172.5, 32],
        [174.7, 33.1],
        [149.7, 22.7],
      ])
        light(x, y, 0.55, 0.8)
    /** Sheet-metal flue with a hat on four legs. */
    const flue = (x: number, y: number, w: number, h: number) => {
      const z = onRoof(eave, x, y).z
      box(m, [x, y, z - 0.3], w, w, h + 0.3, turn, ZINC)
      if (!fine) return
      box(m, [x, y, z + h * 0.02 - 0.12], w + 0.34, w + 0.34, 0.16, turn, { mat: 'metal', tint: '#6c7071' })
      for (const [i, j] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        box(m, [x + i * w * 0.4, y + j * w * 0.4, z + h], 0.03, 0.03, 0.14, turn, DARK)
      box(m, [x, y, z + h + 0.14], w + 0.24, w + 0.24, 0.05, turn, { mat: 'metal', tint: '#5d5f5f' }, true)
    }
    flue(141.1, 27.85, 0.34, 1.15)
    flue(180.6, 37.7, 0.6, 1.2)
    flue(165.4, 33.1, 0.3, 0.7)
    flue(186.1, 57, 0.3, 0.7)
    if (fine) {
      // Grating that holds the snow back above the pavement and the lawn.
      const LONG = 1.5,
        grate = new Part(),
        g = new Face([0, 0, 0], [0, -1, 0]),
        IRON: Paint = { mat: 'paint', tint: '#5d6264' }
      for (const v of [0.05, 0.25]) tube(grate.m, [g.at(0, v), g.at(LONG, v)], 0.013, 3, IRON)
      for (let u = 0.06; u < LONG; u += 0.125) tube(grate.m, [g.at(u, 0.05), g.at(u, 0.25)], 0.007, 3, IRON)
      tube(grate.m, [g.at(0.75, 0.25, 0), g.at(0.75, 0.02, 0.16)], 0.012, 3, IRON)
      const run = (f: Face, u0: number, u1: number) => {
        const n = Math.floor((u1 - u0) / LONG)
        for (let i = 0; i < n; i++) out.on(f, grate, u0 + i * LONG, slope(-0.62) + 0.01, 0.62)
      }
      run(long, 0.6, 31.9)
      run(stairs, 0, 13.6)
      run(west, 0.4, 13.8)
      run(north, 0.4, 13.8)
    }

    // The link to the next house: three rows of windows between cream panels, a flat roof at 9 m.
    const link: V2[] = [
        [140.1, 14.85],
        [141.2, 11.42],
        [148.6, 14.17],
        [147.5, 17.5],
      ],
      rows: V2[] = [
        [0.55, 1.75],
        [3.15, 5],
        [6.3, 8.2],
      ]
    prism(out.hit, link, -1.2, 8.8)
    if (fine) lining(m, link, -1.2, 8.8, 0.5)
    for (const [i, n] of [
      [0, 1],
      [1, 0],
      [2, 1],
    ]) {
      const [a, b] = [link[i], link[i + 1]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        list = n ? rows.map(([v0, v1]) => win([0.3, L - 0.3, v0, v1], { sashes: 3, deep: 0.12 })) : [],
        f = wall(out, a, b, -1.2, 8.85, CREAM, list, fine)
      if (n) for (const [v0] of rows) f.block(m, 0.2, v0 - 0.09, L - 0.2, v0, 0, 0.08, FIN)
    }
    m.face(
      link.map((p): V3 => [p[0], p[1], 8.85]),
      { mat: 'roof-flat', tint: '#6f6d69' },
    )
    sweep(
      m,
      link.slice(0, 4),
      [
        [0, 0],
        [0.14, 0],
        [0.14, 0.16],
        [-0.1, 0.18],
        [-0.1, 0],
      ],
      8.72,
      ZINC,
    )

    // Glazed lobby under a thin rounded canopy.
    prism(out.hit, LOBBY, -1, 3.5)
    const inner = LOBBY.map((p): V2 => [p[0], p[1]]),
      rim = fine ? CANOPY : CANOPY.filter((_, i) => i % 3 === 0 || i === CANOPY.length - 1)
    m.face(
      [...rim].reverse().map((p): V3 => [p[0], p[1], CEIL]),
      SOFFIT,
    )
    sweep(
      m,
      rim,
      [
        [0, 0],
        [0.03, 0],
        [0.03, 0.13],
        [-0.02, 0.15],
      ],
      CEIL - 0.01,
      WHITE,
      false,
      false,
    )
    // the roof of the canopy rises a hand's breadth towards the lobby
    m.face(
      rim.map((p): V3 => [p[0], p[1], CEIL + 0.135]),
      { mat: 'roof-flat', tint: '#7d7a74' },
    )
    prism(m, inner, CEIL + 0.13, 3.56, ZINC, { mat: 'roof-flat', tint: '#7d7a74' })
    for (let i = 0; i + 1 < LOBBY.length; i++) {
      const a = LOBBY[i],
        b = LOBBY[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
        door = i === 2 || i === 3,
        w = L - 0.22,
        h = 2.38
      out.on(
        f,
        stoneWindow(
          {
            w,
            h,
            sashes: 2,
            bars: [1, 1],
            transom: 0,
            surround: 0,
            sill: 0,
            deep: 0.03,
            fw: door ? 0.1 : 0.06,
            frame: '#eceae4',
            trim: WHITE,
            room: 'hall',
          },
          fine,
        ),
        L / 2,
        FLOOR + 0.05,
        0.03,
      )
      f.panel(m, 0, FLOOR - 0.1, L, CEIL + 0.03, -0.01, WHITE)
      if (!fine) continue
      // frame all round, a foot board, and for the doors posts, hinges and long handles
      for (const u of [0.05, L - 0.13]) f.block(m, u, FLOOR, u + 0.08, FLOOR + 2.52, -0.01, 0.06, WHITE)
      f.block(m, 0.05, FLOOR + 2.44, L - 0.05, FLOOR + 2.53, -0.01, 0.075, WHITE)
      f.block(m, 0.05, FLOOR, L - 0.05, FLOOR + (door ? 0.2 : 0.13), -0.01, 0.05, WHITE)
      if (door) {
        f.block(m, L / 2 - 0.055, FLOOR, L / 2 + 0.055, FLOOR + 2.45, -0.01, 0.055, WHITE)
        f.block(m, 0.16, FLOOR + 0.98, L - 0.16, FLOOR + 1.02, 0, 0.05, ZINC)
        for (const s of [-0.16, 0.16])
          tube(
            m,
            [
              f.at(L / 2 + s, FLOOR + 0.8, 0.05),
              f.at(L / 2 + s, FLOOR + 0.8, 0.11),
              f.at(L / 2 + s, FLOOR + 1.6, 0.11),
              f.at(L / 2 + s, FLOOR + 1.6, 0.05),
            ],
            0.014,
            6,
            DARK,
          )
      }
    }
    // Pillars like blades: broad under the canopy, narrow at the foot, each pointing outwards.
    for (let i = 1; i < 6; i++) {
      const [p, q, r] = [LOBBY[i - 1], LOBBY[i], LOBBY[i + 1]],
        la = Math.hypot(q[0] - p[0], q[1] - p[1]),
        lb = Math.hypot(r[0] - q[0], r[1] - q[1]),
        x = (q[1] - p[1]) / la + (r[1] - q[1]) / lb,
        y = -(q[0] - p[0]) / la - (r[0] - q[0]) / lb,
        l = Math.hypot(x, y),
        n: V3 = [x / l, y / l, 0],
        f = new Face([q[0], q[1], 0], n),
        [d0, d1, top, w] = [0.24, 0.6, CEIL + 0.01, 0.1]
      m.paint(PEBBLE)
      m.face([f.at(-w, FLOOR, d0), f.at(w, FLOOR, d0), f.at(w, top, d1), f.at(-w, top, d1)])
      m.face([f.at(-w, FLOOR, -0.05), f.at(-w, FLOOR, d0), f.at(-w, top, d1), f.at(-w, top, -0.05)])
      m.face([f.at(w, FLOOR, d0), f.at(w, FLOOR, -0.05), f.at(w, top, -0.05), f.at(w, top, d1)])
    }
    if (fine)
      for (const i of [2, 3]) {
        const [a, b] = [LOBBY[i], LOBBY[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          [x, y] = [(a[0] + b[0]) / 2 + ((b[1] - a[1]) / l) * 0.75, (a[1] + b[1]) / 2 - ((b[0] - a[0]) / l) * 0.75]
        // round lamps on the ceiling: a dark ring and a milky bowl
        lathe(
          m,
          [x, y, CEIL - 0.1],
          [
            [0.13, 0.02],
            [0.17, 0],
            [0.18, 0.1],
          ],
          16,
          DARK,
        )
        lathe(
          m,
          [x, y, CEIL - 0.125],
          [
            [0, 0],
            [0.09, 0.012],
            [0.135, 0.045],
          ],
          16,
          { mat: 'lacquer', tint: '#e8e6dc' },
        )
      }
    // Five steps round the landing, cut off by a railing at either end.
    const n = fine ? 26 : 7,
      arc = (k: number): V2[] => Array.from({ length: n }, (_, i) => step(k, T0 + ((T1 - T0) * i) / (n - 1))),
      ends: V2[] = [step(-4, T1), [138.9, 31.2], [147.2, 34], step(-4, T0)]
    for (let k = 0; k < 5; k++) {
      const z = FLOOR - k * RISE,
        p = [...arc(k), ...ends]
      if (fine || k === 0 || k === 4) prism(m, p, k === 4 ? -0.7 : z - RISE - (fine ? 0 : 0.36), z, RISER, TREAD)
      prism(out.hit, p, -0.7, z)
      // a worn, lighter edge on every tread
      if (fine)
        sweep(
          m,
          arc(k),
          [
            [0, -0.035],
            [0.018, -0.03],
            [0.018, 0.002],
            [-0.05, 0.003],
          ],
          z,
          { mat: 'concrete', tint: '#b3ab9c' },
        )
    }
    if (fine) {
      // a cheek of concrete closes either end of the steps, down into the ground
      for (const [t, s] of [
        [T0, -1],
        [T1, 1],
      ]) {
        const [p, q] = [step(-4, t), step(4, t)],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          o: V2 = [((p[1] - q[1]) / l) * 0.11 * s, ((q[0] - p[0]) / l) * 0.11 * s],
          out2 = (a: V2): V2 => [a[0] + o[0], a[1] + o[1]]
        for (let k = 0; k < 5; k++) {
          const [a, b] = [step(k ? k - 1 : -4, t), step(k, t)],
            foot = [a, b, out2(b), out2(a)]
          prism(m, s > 0 ? foot : foot.reverse(), -0.7, FLOOR - k * RISE - 0.012, { mat: 'concrete', tint: '#8f887b' })
        }
      }
      const rail = (t: number) => {
        const at = (k: number, z: number): V3 => {
            const p = step(k, t)
            return [p[0], p[1], z]
          },
          floor = (k: number) => (k < 0 ? FLOOR : FLOOR - Math.min(5, Math.ceil(k + 0.001)) * RISE),
          top = (k: number) => FLOOR + 0.92 - Math.max(0, k + 0.2) * RISE
        tube(m, [at(-3.4, top(-3.4)), at(-0.2, top(-0.2)), at(4.4, top(4.4)), at(4.6, top(4.6) - 0.09)], 0.024, 7, DARK, true)
        tube(m, [at(-3.4, FLOOR + 0.1), at(-0.2, FLOOR + 0.1), at(4.4, FLOOR + 0.1 - 4.6 * RISE)], 0.014, 5, WHITE)
        for (let k = -3.4; k < 4.5; k += 0.24)
          tube(m, [at(k, k < -0.2 ? FLOOR + 0.1 : FLOOR + 0.1 - (k + 0.2) * RISE), at(k, top(k) - 0.02)], 0.008, 4, WHITE)
        for (const k of [-3.4, -0.2, 4.4]) tube(m, [at(k, floor(k) - 0.1), at(k, top(k))], 0.02, 6, WHITE)
      }
      rail(T0 + 0.01)
      rail(T1 - 0.01)
      // a white handrail up the middle of the steps
      const h = (k: number, z: number): V3 => {
        const p = step(k, 1.6)
        return [p[0], p[1], z]
      }
      tube(m, [h(4.5, -0.15), h(4.5, 0.8), h(0, FLOOR + 0.92), h(-1.9, FLOOR + 0.92), h(-1.9, FLOOR)], 0.024, 8, WHITE)
      tube(m, [h(-0.1, FLOOR), h(-0.1, FLOOR + 0.92)], 0.02, 7, WHITE)
      out.stain('foot', stairs, 0.2, FLOOR, 0.6, FLOOR + 0.3, 0.3)
    }
    // two thin walls, so that nobody walks through the railings
    for (const t of [T0 + 0.01, T1 - 0.01]) {
      const [a, b] = [step(-3.4, t), step(4.5, t)]
      out.hit.face([
        [a[0], a[1], -0.5],
        [b[0], b[1], -0.5],
        [b[0], b[1], 0.9],
        [a[0], a[1], 1.4],
      ])
      out.hit.face([
        [b[0], b[1], -0.5],
        [a[0], a[1], -0.5],
        [a[0], a[1], 1.4],
        [b[0], b[1], 0.9],
      ])
    }
    cedar(out, [185.2, 92.6, -0.03], fine)
    return out
  },
})
