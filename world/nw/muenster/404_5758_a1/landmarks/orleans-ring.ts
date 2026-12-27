// Orléans-Ring 10 and 12: the offices of Mathematics Münster in silver sheet metal, and the Seminarraumzentrum of 2013, whose storeys are bands of
// pale metal and dark clinker. A bridge on the third floor joins them. Fronts and heights from the photo taken on the car park across the ring.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import {
  ALU,
  coping,
  core,
  DARK,
  doorway,
  far,
  FOOT,
  inset,
  lid,
  PANE,
  plain,
  quad,
  railing,
  SEAM,
  side,
  soffit,
  STEEL,
} from './bauteile.ts'
import { afar } from './ferne.ts'

const O: V2 = [40, 228],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  p3 = (x: number, y: number, z: number): V3 => [x - O[0], y - O[1], z]
const PALE: Paint = { mat: 'paint', tint: '#aeb2b2' },
  CLINKER: Paint = { mat: 'brick-fine', tint: '#45474f' },
  SILVER: Paint = { mat: 'paint', tint: '#a3a8ac' },
  RIB: Paint = { mat: 'paint', tint: '#8d9195' },
  LEAD: Paint = { mat: 'metal', tint: '#6e7578' },
  WHITE: Paint = { mat: 'paint', tint: '#cfd2d0' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#a09b93' },
  SHEET: Paint = { mat: 'roof-flat', tint: '#c9c6bb' }

// ---- Seminarraumzentrum
const S = [at(0.62, 220.21), at(30.21, 219.91), at(30.47, 250.73), at(0.9, 251.01)],
  EDGE = 17.05,
  /** Lower edge of every row of windows; 1.98 high. */ ROWS = [1.0, 4.97, 8.88, 12.76],
  HIGH = 1.98,
  /** The ground floor leaves the eastern strip open, one walks through there. */ OPEN = 26.0

function rooms(n: number, w: number, fine: boolean, seed: string): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    r = random(seed),
    L = n * w
  if (!fine) {
    p.panes.add(f, 0, 0, L, HIGH, 0, { ...PANE, sashes: n, fw: 0.12, frame: '#7d8284' }, 0.35)
    return p
  }
  m.face([f.at(0, HIGH, -0.16), f.at(L, HIGH, -0.16), f.at(L, HIGH, 0), f.at(0, HIGH, 0)], SEAM)
  m.face([f.at(0, 0, 0), f.at(0, 0, -0.16), f.at(0, HIGH, -0.16), f.at(0, HIGH, 0)], SEAM)
  m.face([f.at(L, 0, -0.16), f.at(L, 0, 0), f.at(L, HIGH, 0), f.at(L, HIGH, -0.16)], SEAM)
  f.block(m, 0, -0.05, L, 0.03, -0.16, 0.06, ALU)
  for (let i = 0; i < n; i++) {
    p.panes.add(f, i * w, 0.03, (i + 1) * w, HIGH, -0.15, { ...PANE, transom: 0.84, frame: '#3f4449', fw: 0.075 }, r())
    if (i % 2 === 0) f.block(m, Math.max(0, i * w - 0.04), 0.03, i * w + 0.04, HIGH, -0.15, 0.02, ALU)
  }
  f.block(m, L - 0.04, 0.03, L, HIGH, -0.15, 0.02, ALU)
  return p
}
function seminar(out: Part, fine: boolean) {
  const m = out.m
  /** Where windows stand in each front: from, number of panes; the rest of the row is clinker. */
  const fronts: [Face, number, [number, number][]][] = [
    [side(S[0], S[1]), far(S[0], S[1]), [[9.15, 15]]],
    [
      side(S[1], S[2]),
      far(S[1], S[2]),
      [
        [1.3, 5],
        [12.4, 13],
      ],
    ],
    [side(S[2], S[3]), far(S[2], S[3]), [[1.4, 15]]],
    [side(S[3], S[0]), far(S[3], S[0]), [[0.6, 23]]],
  ]
  const W = 1.27
  for (const [i, [f, L, list]] of fronts.entries()) {
    // pale bands between the rows, with a joint every five metres
    const cuts = [0, ...Array.from({ length: Math.round(L / 5) - 1 }, (_, k) => ((k + 1) * L) / Math.round(L / 5)), L],
      pale = (z0: number, z1: number, u0 = 0, u1 = L) => {
        for (let k = 0; k + 1 < cuts.length; k++) {
          const [a, b] = [Math.max(u0, cuts[k]), Math.min(u1, cuts[k + 1])]
          if (b <= a) continue
          m.face(quad(f, a + (fine && k ? 0.012 : 0), z0, b, z1), PALE)
          if (fine && k && cuts[k] > u0) m.face(quad(f, cuts[k], z0, cuts[k] + 0.012, z1), RIB)
        }
        if (fine) for (let v = z0 + 0.34; v < z1 - 0.1; v += 0.36) f.block(m, u0, v, u1, v + 0.02, 0, 0.018, RIB)
      }
    // on the ground the eastern strip is open: only what stands west of it has walls there
    const ground = i === 0 ? ([0, OPEN] as const) : i === 1 ? undefined : i === 2 ? ([L - OPEN, L] as const) : ([0, L] as const)
    for (let k = 0; k < 4; k++) {
      const z = ROWS[k]
      pale(z + HIGH, k < 3 ? ROWS[k + 1] : EDGE - 0.12)
      if (!k && !ground) continue
      const [g0, g1] = k || !ground ? [0, L] : ground
      let u = g0
      for (const [from, n] of list) {
        const a = Math.max(g0, from),
          count = Math.max(0, Math.min(n, Math.floor((Math.min(g1, from + n * W) - a) / W + 0.01)))
        if (!count) continue
        m.face(quad(f, u, z, a, z + HIGH), CLINKER)
        if (k || i !== 0) out.on(f, rooms(count, W, fine, `srz${i}${k}`), a, z)
        else {
          // the foyer: glass from floor to ceiling
          for (let j = 0; j < count; j++)
            out.panes.add(
              f,
              a + j * W,
              0.36,
              a + (j + 1) * W,
              z + HIGH,
              -0.12,
              { ...PANE, transom: 0.8, frame: '#3f4449', fw: 0.07, room: 'hall' },
              (j * 0.37) % 1,
            )
          f.block(m, a, 0, a + count * W, 0.36, -0.14, 0.01, FOOT)
          // posts at both ends, so that nobody looks past the glass into the hollow wall
          for (const e of [a, a + count * W - 0.07]) f.block(m, e, 0.36, e + 0.07, z + HIGH, -0.2, 0.012, { mat: 'paint', tint: '#3f4449' })
        }
        u = a + count * W
      }
      m.face(quad(f, u, z, g1, z + HIGH), CLINKER)
      if (!k)
        for (const [a, b] of i === 0
          ? [
              [g0, list[0][0]],
              [u, g1],
            ]
          : [[g0, g1]]) {
          // the pier at the end of the foyer is clinker down to the paving
          m.face(quad(f, a, -0.8, b, z), !i && a > 9 ? CLINKER : PALE)
        }
    }
    if (fine) out.stain('ledge', f, 0, 14.9, L, EDGE - 0.15, 0.4)
  }
  // cores that nobody sees: without them the sun reaches the ledges and the foot of the shaded side through the thin walls
  if (fine) {
    const inner = [S[0], at(0.62 + OPEN, 219.95), at(0.9 + OPEN, 250.76), S[3]]
    core(m, S, 0.26, ROWS[0] + HIGH + 0.1, EDGE - 0.7)
    core(m, inner, 0.26, -1, ROWS[0] + HIGH)
  }
  // the open strip: ceiling, inner wall of glass and clinker, two slim columns
  const e0 = at(0.62 + OPEN, 219.95),
    e1 = at(0.9 + OPEN, 250.76),
    fe = side(e0, e1),
    LE = far(e0, e1)
  soffit(m, S, ROWS[0] + HIGH, { mat: 'paint', tint: '#8b8f90' })
  for (const [a, b, glass] of [
    [0, 9, true],
    [9, 15, false],
    [15, 24, true],
    [24, LE, false],
  ] as [number, number, boolean][]) {
    if (!glass) m.face(quad(fe, a, -0.8, b, ROWS[0] + HIGH), CLINKER)
    else {
      const n = Math.round((b - a) / 1.3)
      m.face(quad(fe, a, -0.8, b, 0.36), FOOT)
      for (let k = 0; k < n; k++)
        out.panes.add(
          fe,
          a + ((b - a) * k) / n,
          0.36,
          a + ((b - a) * (k + 1)) / n,
          ROWS[0] + HIGH,
          0,
          { ...PANE, sashes: k === 3 ? 2 : 1, transom: 0.8, frame: '#3f4449', fw: 0.07, room: 'hall' },
          (k * 0.29) % 1,
        )
    }
  }
  for (const y of [220.5, 230.3, 240.3, 250.2]) {
    const [a, b] = at(29.75, y)
    lathe(
      m,
      [a, b, -0.8],
      [
        [0.17, 0],
        [0.17, ROWS[0] + HIGH + 0.8],
      ],
      fine ? 12 : 5,
      { mat: 'concrete', tint: '#9d9b95' },
    )
    box(out.hit, [a, b, -0.8], 0.32, 0.32, ROWS[0] + HIGH + 0.8)
  }
  // roofs: gravel, and the plant room set back in white
  coping(m, S, EDGE - 0.12, EDGE, LEAD, 0.05, 0.35, EDGE - 0.55)
  lid(m, inset(S, 0.35), EDGE - 0.55, GRAVEL)
  const top = [at(4.45, 229.25), at(26.3, 229.05), at(26.42, 241.75), at(4.56, 241.95)]
  prism(m, top, EDGE - 0.6, 19.75, PALE, false)
  coping(m, top, 19.75, 19.9, LEAD, 0.05, 0.25, 19.7)
  lid(m, inset(top, 0.25), 19.7, { mat: 'roof-flat', tint: '#cfcac6' })
  if (fine) {
    const f = side(top[0], top[1])
    f.block(m, 1.0, 17.4, 3.6, 18.75, 0, 0.06, RIB)
    for (let v = 17.5; v < 18.7; v += 0.13) f.block(m, 1.05, v, 3.55, v + 0.05, 0.06, 0.09, LEAD)
    // rain pipes on the southern front
    for (const u of [9.05, 19.1]) {
      const g = fronts[0][0]
      tube(m, [g.at(u, 0.1, 0.11), g.at(u, 15.6, 0.11)], 0.055, 7, LEAD)
      g.block(m, u - 0.16, 15.4, u + 0.16, 15.75, 0, 0.22, LEAD)
    }
    // balconies that lead to the fire stairs, in the west
    const w = fronts[3][0]
    for (const z of [3.72, 7.55]) {
      w.block(m, 6, z, 26.7, z + 0.16, 0, 1.15, STEEL)
      railing(m, [w.at(6, z + 0.16, 1.1), w.at(26.65, z + 0.16, 1.1), w.at(26.65, z + 0.16, 0.05)], 1.05, 1, STEEL, true, 1.25)
    }
    // the number at the corner
    const [x, y] = w.at(29.5, 0, 0.02)
    out.signs.push({ text: '12', at: [x, y, 2.45], bearing: 270, w: 0.5, h: 0.4, kind: 'plate', fg: '#eef2e6', bg: '#8fae4a' })
  }
  prism(out.hit, S, ROWS[0] + HIGH, 19.8)
  prism(out.hit, [S[0], e0, e1, S[3]], -1, ROWS[0] + HIGH)
}

// ---- Orléans-Ring 10
const T = [at(45.98, 221.2), at(82.48, 220.86), at(82.62, 233.82), at(59.04, 234.06), at(59.28, 256.73), at(46.32, 256.87)],
  ROOF = 15.2
function offices(out: Part, fine: boolean) {
  const m = out.m,
    wide = plain(2.4, 1.62, { sashes: 2, frame: '#4d5357', fw: 0.07, deep: 0.2 }, fine, RIB, 0.3),
    small = plain(1.3, 1.45, { frame: '#4d5357', fw: 0.07, deep: 0.2 }, fine, RIB, 0.6),
    /** Heights of the four rows of windows. */ Z = [1.7, 5.27, 8.82, 12.4]
  const front = (
    a: V2,
    b: V2,
    us: number[],
    extra: [Part, number, number, number, number][] = [],
    skip: (u: number, k: number) => boolean = () => false,
  ) => {
    const f = side(a, b),
      L = far(a, b),
      list = [...us.flatMap(u => Z.map((z, k) => [wide, u, z, 2.4, 1.62, k] as const)).filter(q => !skip(q[1], q[5])), ...extra],
      holes = fine ? list.map(([, u, z, w, h]) => quad(f, u, z, u + w, z + h)) : []
    m.face(quad(f, 0, -0.8, L, ROOF), SILVER, holes)
    for (const [p, u, z] of list) out.on(f, p, u, z)
    if (fine) {
      // sheets of ribbed metal between smooth strips at the corners: a level line every hand's breadth would shimmer, so only every fourth is there
      for (const u of [0.11, L - 0.12]) m.face(quad(f, u, 0, u + 0.01, ROOF, 0.01), RIB)
      for (let v = 0.35; v < ROOF - 0.2; v += 0.445) {
        const gaps = list.filter(([, , z, , h]) => v > z - 0.06 && v < z + h + 0.03).sort((p, q) => p[1] - q[1])
        let u = 0.12
        for (const [, g, , w] of [...gaps, [wide, L - 0.12, 0, 0]] as [Part, number, number, number][]) {
          if (g - u > 0.05) f.block(m, u, v, g, v + 0.016, 0, 0.016, RIB)
          u = g + w
        }
      }
      out.stain('ledge', f, 0, ROOF - 1, L, ROOF, 0.4)
    }
    return f
  }
  const every = (from: number, step: number, n: number) => Array.from({ length: n }, (_, i) => from + step * i),
    fs = front(T[0], T[1], every(5.28, 3.83, 8), [], (u, k) => k === 1 && u < 4)
  const fe = front(
    T[1],
    T[2],
    [],
    [
      [small, 1.2, 12.5, 1.3, 1.45],
      [small, 1.2, 8.95, 1.3, 1.45],
      [small, 10.4, 12.5, 1.3, 1.45],
      [small, 10.4, 8.95, 1.3, 1.45],
      [small, 10.4, 5.4, 1.3, 1.45],
    ],
  )
  front(T[2], T[3], every(1.2, 3.83, 6))
  front(T[3], T[4], every(1.6, 4, 5))
  front(
    T[4],
    T[5],
    [],
    [
      [small, 5.8, 12.5, 1.3, 1.45],
      [small, 5.8, 8.95, 1.3, 1.45],
      [small, 5.8, 5.4, 1.3, 1.45],
    ],
  )
  const fw = front(
    T[5],
    T[0],
    every(0.35, 3.98, 7),
    [
      [small, 33.1, 10.72, 1.3, 1.45],
      [small, 33.1, 7.12, 1.3, 1.45],
      [small, 33.1, 3.45, 1.3, 1.45],
      [small, 27.95, 5.3, 1.3, 1.45],
      // the main door, in the photo of 2014 up to 3.2 m
      [doorway(2.1, 2.78, 2.1, fine, RIB, '10'), 27.65, 0.42, 2.1, 2.78],
    ],
    // where the bridge comes in there are no windows
    (u, k) => u > 23 && k === 3,
  )
  if (fine) {
    core(m, T, 0.26, -1, ROOF - 0.3)
    prism(m, inset(T, 0.06), -1, 0.38, DARK, false)
  }
  coping(m, T, ROOF, ROOF + 0.16, WHITE, 0.05, 0.4, ROOF - 0.15)
  lid(m, inset(T, 0.4), ROOF - 0.15, SHEET)
  if (fine) {
    for (const [f, u] of [
      [fs, 4.35],
      [fs, 24],
      [fw, 3.3],
      [fw, 11.3],
      [fw, 19.35],
      [fw, 31.1],
    ] as [Face, number][]) {
      tube(m, [f.at(u, -0.4, 0.09), f.at(u, ROOF - 0.35, 0.09)], 0.05, 7, LEAD)
      f.block(m, u - 0.14, ROOF - 0.45, u + 0.14, ROOF - 0.15, 0, 0.2, LEAD)
    }
    for (const [x, y, w, d, h] of [
      [47.6, 224.6, 1.6, 1.5, 0.5],
      [49.6, 224.8, 1.1, 1.1, 0.4],
      [47.3, 229.6, 0.6, 0.6, 1.1],
      [48.2, 236.5, 0.8, 1.6, 0.5],
    ])
      box(m, [...at(x, y), ROOF - 0.15], w, d, h, 0, LEAD)
  }
  // the main door has a small roof, beside it stands a grey box; further on a blue sign with a pale one next to it
  fw.block(m, 27.3, 3.36, 30, 3.48, 0, 1.1, LEAD)
  if (fine) {
    fw.block(m, 30.3, -0.2, 30.75, 1.42, 0.1, 0.4, { mat: 'paint', tint: '#85898a' })
    const sign = (u0: number, v0: number, u1: number, v1: number, d: number, tint: string) => fw.block(m, u0, v0, u1, v1, 0, d, { mat: 'paint', tint }) // prettier-ignore
    sign(33.15, 1.86, 33.6, 2.52, 0.02, '#1d4f8c')
    // a wheelchair, as far as one can tell
    const ring = Array.from({ length: 10 }, (_, i) => [33.36 + Math.cos(i * 0.6283) * 0.095, 2.07 + Math.sin(i * 0.6283) * 0.095])
    ring.forEach(([a, c], i) => { const [e, g] = ring[(i + 1) % 10]; tube(m, [fw.at(a, c, 0.022), fw.at(e, g, 0.022)], 0.011, 4, WHITE) }) // prettier-ignore
    for (const [a, c, e, g] of [[33.35, 2.36, 33.37, 2.17], [33.37, 2.17, 33.47, 2.15], [33.47, 2.15, 33.52, 1.99]]) tube(m, [fw.at(a, c, 0.022), fw.at(e, g, 0.022)], 0.016, 4, WHITE) // prettier-ignore
    sign(33.66, 2.06, 34.1, 2.34, 0.02, '#a58a4a')
  }
  prism(out.hit, T, -1, ROOF)
  fireStairs(out, fe, fine)
}
/** Stairs of steel at the eastern end. Plan from the orthophoto: landings with doors at the north end, half landings in the south, flights of 2.9 m. No
 *  photo shows them; their levels are the floors behind the windows. */
function fireStairs(out: Part, wall: Face, fine: boolean) {
  const m = out.m,
    [x0, xm, x1] = [82.72, 83.92, 85.2],
    [y0, ys, yn, y1] = [222.1, 223.5, 226.4, 229],
    floors = [4.37, 7.92, 11.5],
    p = (x: number, y: number, z: number): V3 => [...at(x, y), z],
    /** An upright sheet between two points, seen from both sides. */ sheet = (
      o: Mesh,
      x: number,
      ya: number,
      za: number,
      yb: number,
      zb: number,
      lo: number,
      hi: number,
    ) => {
      const q = [p(x, ya, za + lo), p(x, yb, zb + lo), p(x, yb, zb + hi), p(x, ya, za + hi)]
      o.face(q)
      o.face([...q].reverse())
    },
    /** A landing, and the solid rails along its open sides. */ landing = (
      xa: number,
      xb: number,
      ya: number,
      yb: number,
      z: number,
      open: V3[],
    ) => {
      for (const o of [m, out.hit]) {
        if (o === m) m.paint(STEEL)
        box(o, p((xa + xb) / 2, (ya + yb) / 2, z - 0.14), xb - xa, yb - ya, 0.14, 0, o === m ? STEEL : undefined, true)
      }
      if (fine) railing(m, open, 1.05, 2, STEEL, true, 1.3)
      for (let i = 0; i + 1 < open.length; i++) {
        const [q, r] = [open[i], open[i + 1]]
        out.hit.face([q, r, [r[0], r[1], r[2] + 1.05], [q[0], q[1], q[2] + 1.05]])
      }
    }
  for (const [x, y] of [
    [x0 + 0.05, y0],
    [x1, y0],
    [x0 + 0.05, y1],
    [x1, y1],
  ])
    // prettier-ignore
    for (const o of [m, out.hit]) box(o, p(x, y, -0.5), 0.1, 0.1, 13, 0, o === m ? STEEL : undefined)
  for (const [k, z] of floors.entries()) {
    const low = k ? floors[k - 1] : 0,
      half = (z + low) / 2,
      last = k === 2
    // on the top floor the landing is only as wide as the flight beside the wall
    if (last) landing(x0, xm, yn, y1, z, [p(x0 + 0.05, y1, z), p(xm, y1, z), p(xm, yn, z)])
    else landing(x0, x1, yn, y1, z, [p(x0 + 0.05, y1, z), p(x1, y1, z), p(x1, yn, z)])
    landing(x0, x1, y0, ys, half, [p(x1, ys, half), p(x1, y0, half), p(x0 + 0.05, y0, half)])
    // two flights: one along the wall down to the half landing, one on the outside from there to the next floor
    for (const [xa, xb, ya, za, yb, zb] of [
      [x0 + 0.06, xm - 0.04, yn, z, ys, half],
      [xm + 0.04, x1, ys, half, yn, low],
    ]) {
      m.paint(STEEL)
      for (const x of [xa, xb]) sheet(m, x, ya, za, yb, zb, -0.24, 0.03)
      if (fine) {
        for (let i = 1; i < 10; i++)
          box(
            m,
            p((xa + xb) / 2, ya + ((yb - ya) * (i - 0.5)) / 10, za + ((zb - za) * i) / 10 - 0.035),
            xb - xa,
            0.29,
            0.035,
            0,
            STEEL,
            true,
          )
        for (const x of [xa, xb]) if (x !== x0 + 0.06) railing(m, [p(x, ya, za), p(x, yb, Math.max(0.1, zb))], 1.05, 2, STEEL, true, 1.4)
      }
      const [q, r, s, t] = [p(xa, ya, za), p(xb, ya, za), p(xb, yb, zb), p(xa, yb, zb)]
      out.hit.face(ya < yb ? [q, r, s, t] : [t, s, r, q])
      for (const x of [xa, xb]) out.hit.face([p(x, ya, za), p(x, yb, zb), p(x, yb, zb + 1.05), p(x, ya, za + 1.05)])
    }
    // the way out of each floor
    const u = 227.05 - 220.86
    wall.block(m, u - 0.07, z, u + 1.12, z + 2.17, 0, 0.035, { mat: 'paint', tint: '#7d8486' })
    wall.block(m, u, z, u + 1.05, z + 2.1, 0.035, 0.05, { mat: 'paint', tint: '#5c6467' })
    if (fine) wall.block(m, u + 0.92, z + 1, u + 0.98, z + 1.14, 0.05, 0.1, STEEL)
  }
}
/** The bridge on the third floor. */
function bridge(out: Part, fine: boolean) {
  const m = out.m,
    ring = [at(30.27, 226.46), at(46.03, 226.29), at(46.06, 229.13), at(30.28, 229.3)]
  for (const [a, b] of [
    [ring[0], ring[1]],
    [ring[2], ring[3]],
  ]) {
    const f = side(a, b),
      L = far(a, b),
      n = 12
    m.face(quad(f, 0, 11.0, L, 12.5), WHITE)
    m.face(quad(f, 0, 14.5, L, 14.92), WHITE)
    if (!fine) {
      out.panes.add(f, 0, 12.5, L, 14.5, 0, { ...PANE, sashes: n, frame: '#5a6064', fw: 0.09 }, 0.4)
      continue
    }
    for (let i = 0; i < n; i++)
      out.panes.add(f, (L * i) / n, 12.5, (L * (i + 1)) / n, 14.5, -0.05, { ...PANE, frame: '#5a6064', fw: 0.05 }, (i * 0.31) % 1)
    f.block(m, 0, 14.5, L, 14.92, -0.05, 0.16, WHITE)
    for (let u = 1.2; u < L; u += 2.6) f.block(m, u, 11, u + 0.015, 12.5, 0, 0.006, RIB)
  }
  soffit(m, ring, 11.0, { mat: 'paint', tint: '#878b8d' })
  lid(m, ring, 14.92, { mat: 'roof-flat', tint: '#d7d5cc' })
  prism(out.hit, ring, 11, 14.9)
}

export default landmark({
  title: 'Seminarraumzentrum und Mathematics Münster, Orléans-Ring 10 und 12',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Parkhaus_am_Coesfelder_Kreuz_--_2019_--_0023.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'Geobasis NRW: LoD2, DOM1, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 61.42,
  build({ fine }) {
    const out = new Part()
    out.m.wear = 0.7
    seminar(out, fine)
    offices(out, fine)
    bridge(out, fine)
    return fine ? out : afar(out)
  },
})
