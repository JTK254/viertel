// Prinzipalmarkt 29: the sober one among its neighbours. A flat sandstone front with four strips that stand a little proud,
// windows in pairs without any ornament, and instead of a gable two plain blocks set on top of each other, both under a cornice.
// Below, three round arches on thick shafts with heads left rough from the chisel.
//
// All measures come from photo 1264 (see `sources`), straightened with the camera solved for it, on the scale of photo 6882.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { COURSES } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, mitres, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shop } from './markt-laden.ts'
import { type Arch, back, F, front, houseNo, lampOf, passage, roof, site, type Spot, type Win } from './markt-parts.ts'
import { letters } from './prinzipalmarkt-29-letters.ts'

type Tint = { mat: 'stone' | 'dressed' | 'plain' | 'compacted'; tint: string; uv?: number; k?: number }
const L = 9.17,
  /** The whole front stands this far behind the neighbour on the right, whose wall lies on the line of the survey. */ SET = 0.1,
  /** The strips stand this far before the wall between them. */ IN = 0.045,
  /** Thickness of the wall above the roof, and of the wall over the arches. */ T = 0.45,
  UNDER = 0.5,
  /** From the front to the shops: the house behind begins at 3.6. */ D = 3.4,
  TOP = 3.8,
  // colours: linear means of sunlit patches in photo 1264, scaled so that No 30 beside it comes out at its own measured #b4a58f
  WALL: Tint = { mat: 'dressed', tint: '#9a8c7a', uv: 1.5 }, // courses of 30 cm
  SMOOTH: Tint = { mat: 'plain', tint: '#a2988c' }, // frames of the windows; `stone` has cracks in it that this smooth front has not
  RING: Tint = { mat: 'plain', tint: '#a39583' },
  MOULD: Tint = { mat: 'stone', tint: '#94866f' },
  SLAB: Tint = { mat: 'stone', tint: '#564b3f' }, // the upper slabs of all mouldings are nearly black with rain, and so is the hollow below them
  SLAB1: Tint = { mat: 'stone', tint: '#695c4d' },
  HOLLOW: Tint = { mat: 'stone', tint: '#5d5245' },
  SHAFT: Tint = { mat: 'plain', tint: '#9e8b77', uv: 2 },
  BAND: Tint = { mat: 'plain', tint: '#978a78', uv: 2 },
  ROUGH: Tint = { mat: 'compacted', tint: '#8f8170' },
  BOSS: Tint = { mat: 'compacted', tint: '#7d6f5f' },
  PIER: Tint = { mat: 'plain', tint: '#957b5c', uv: 2 },
  TILE: Paint = { mat: 'roof-tile', tint: '#834e3b' }, // as the kit lays it on the house behind
  ZINC: Paint = { mat: 'metal', tint: '#8f9396' },
  IRON: Paint = { mat: 'stone', tint: '#26282a' },
  GILT: Paint = { mat: 'metal', tint: '#94702f' },
  MATT: Paint = { mat: 'stone', tint: '#1f2022' },
  WHITE: Paint = { mat: 'plain', tint: '#e4e2dc' },
  // ---- measures
  /** The four strips. */ STRIPS: V2[] = [
    [0, 0.62],
    [2.8625, 3.445],
    [5.7075, 6.295],
    [8.535, L],
  ],
  /** The two blocks on top. */ BLOCK = { u0: 1, u1: 8.15, v: 16.63 },
  HIGH = { u0: 2.8625, u1: 6.295, v: 19.85 },
  SHOULDER = 13.46,
  ARCHES: Arch[] = [
    { u0: 0.288, u1: 2.75, spring: 2.286 },
    { u0: 3.3425, u1: 5.82, spring: 2.286 },
    { u0: 6.41, u1: 8.885, spring: 2.286 },
  ],
  /** Below their centre the arches go straight down to the heads of the shafts. */ FOOT = 2.13,
  VOUSSOIR = 0.22,
  COLUMNS = [3.07, 6.15],
  /** Mouldings, [out of the wall, up], from below; their upper edge lies at 0. */
  STRING: V2[] = [
    [0, -0.225],
    [0.02, -0.22],
    [0.022, -0.203],
    [0.036, -0.2],
    [0.038, -0.182],
    [0.058, -0.155],
    [0.092, -0.125],
    [0.108, -0.112],
  ],
  CORNICE: V2[] = [
    [0, -0.265],
    [0.02, -0.26],
    [0.022, -0.24],
    [0.038, -0.236],
    [0.04, -0.215],
    [0.07, -0.18],
    [0.078, -0.145],
    [0.09, -0.12],
    [0.115, -0.112],
  ],
  LEDGE: V2[] = [
    [0, -0.145],
    [0.025, -0.135],
    [0.06, -0.095],
    [0.09, -0.086],
  ],
  slabOn = (l: V2[], h: number, by = 0.012): V2[] => {
    const d = l[l.length - 1][0] + by
    return [l[l.length - 1], [d, -h], [d, -0.012], [0, 0]]
  }

// ---- mouldings that step round the strips ----------------------------------------------------------------
/** Line of a moulding in plan. It steps forward with the strips, and runs back along the sides of a block that stands free. */
function plan(u0: number, u1: number, sides: [boolean, boolean]): V2[] {
  const l: V2[] = [],
    e = 0.03 // on a strip the moulding starts a little inside its edge
  for (const [a, b] of STRIPS) {
    if (b <= u0 || a >= u1) continue
    if (a > u0) l.push([a + e, IN], [a + e, 0])
    else l.push([u0, 0])
    if (b < u1) l.push([b - e, 0], [b - e, IN])
    else l.push([u1, 0])
  }
  if (!l.length || l[0][0] > u0) l.unshift([u0, IN])
  if (l[l.length - 1][0] < u1) l.push([u1, IN])
  if (sides[0]) l.unshift([u0, T])
  if (sides[1]) l.push([u1, T])
  return l
}
/** Runs a profile along a line in plan. With `long` it is laid from stones of about that length, each with a shade of its own. */
function run(m: Mesh, line: readonly V2[], profile: readonly V2[], v: number, p: Tint, long = 0) {
  const r = random(`run${v}${line.length}`),
    l: V2[] = [line[0]]
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]],
      n = long ? Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / long)) : 1
    for (let k = 1; k <= n; k++) {
      const t = k === n ? 1 : (k + r.range(-0.14, 0.14)) / n
      l.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
  }
  const off = mitres(l, false),
    at = (i: number, k: number): V3 => [l[i][0] + off[i][0] * profile[k][0], l[i][1] + off[i][1] * profile[k][0], v + profile[k][1]]
  m.paint(p)
  for (let i = 0; i + 1 < l.length; i++) {
    if (long) m.paint({ ...p, k: r.range(0.86, 1.12) })
    for (let k = 0; k + 1 < profile.length; k++) m.face([at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)])
  }
}
/** A string course or cornice: light mouldings, and on them the dark slabs. `lid` closes the top of a wall that ends here. */
function course(
  out: Part,
  u0: number,
  u1: number,
  v: number,
  o: { form: V2[]; slab: number; p?: Tint; sides?: [boolean, boolean]; lid?: boolean; line?: V2[]; dirt?: number },
  fine: boolean,
) {
  const { form, slab, p = SLAB, sides = [false, false], lid = false, dirt = 0.5 } = o,
    line = o.line ?? plan(u0, u1, sides),
    m = out.m
  if (!fine) {
    // from afar the dark band and the shadow below it
    const flat: V2[] = [...(sides[0] ? [[u0, T] as V2] : []), [u0, 0], [u1, 0], ...(sides[1] ? [[u1, T] as V2] : [])]
    run(m, flat, [form[0], [0.11, -slab], [0.11, 0], [0, 0]], v, p)
  } else {
    // two thin light fillets, and the dark hollow above them
    const k = form.length > 6 ? 5 : 1
    run(m, line, form.slice(0, k + 1), v, MOULD)
    run(m, line, form.slice(k), v, HOLLOW)
    for (const e of [0, line.length - 1]) {
      const q = [...form, ...slabOn(form, slab).slice(1)].map((c): V3 => F.at(line[e][0], v + c[1], c[0] - line[e][1]))
      if (!sides[e ? 1 : 0]) m.face(e ? q.reverse() : q, HOLLOW)
    }
    run(m, line, slabOn(form, slab), v, p, 0.62)
    if (dirt) out.stain('ledge', F, u0, v + form[0][1] - 0.8, u1, v + form[0][1], dirt)
  }
  if (lid)
    m.face(
      [...(sides[0] ? line : [[u0, T] as V2, ...line]), ...(sides[1] ? [] : [[u1, T] as V2])].map((q): V3 => [q[0], q[1], v]),
      p,
    )
}

// ---- single stones -----------------------------------------------------------------------------------------
/** The sandstone is not one colour: some stones are grey, some orange, some black with soot. Shares and colours after the spread of the stones in photo 1264. */
const STONES: readonly (readonly [share: number, tint: string])[] = [
  [0.1, '#a59a8a'],
  [0.14, '#9b9287'],
  [0.15, '#9a856f'],
  [0.07, '#8e775f'],
  [0.04, '#7c6b59'],
]
/** What is left of a stone beside an arch: cut off along a line that lies hidden below the ring of the arch. */
function beside(ring: V2[], a: Arch): V2[] {
  const c: V2 = [(a.u0 + a.u1) / 2, a.spring],
    r = (a.u1 - a.u0) / 2 + 0.6 * VOUSSOIR,
    mid = ring.reduce((s, q): V2 => [s[0] + q[0] / ring.length, s[1] + q[1] / ring.length], [0, 0] as V2)
  if (mid[1] > a.spring + r + 0.4 || Math.abs(mid[0] - c[0]) > r + 0.6) return ring
  const x = mid[0] - c[0],
    z = Math.max(0, mid[1] - c[1]),
    l = Math.hypot(x, z) || 1,
    over = (q: V2) => ((q[0] - c[0]) * x + (q[1] - c[1]) * z) / l - r,
    out: V2[] = []
  ring.forEach((q, i) => {
    const e = ring[(i + 1) % ring.length],
      [s, t] = [over(q), over(e)]
    if (s >= 0) out.push(q)
    if (s >= 0 !== t >= 0) out.push([q[0] + ((e[0] - q[0]) * s) / (s - t), q[1] + ((e[1] - q[1]) * s) / (s - t)])
  })
  return out
}
/** Colours single stones of the wall inside a rectangle [u0, v0, u1, v1], exactly on the joints that the texture `dressed` has at the scale of WALL. `soot` adds dark ones. */
function stones(m: Mesh, list: readonly (readonly [number, number, number, number])[], d: number, soot = 0, arches: readonly Arch[] = []) {
  const W = 2.7 / WALL.uv!, // one repeat of the picture: six courses of three stones
    R = W / 6
  for (const [u0, v0, u1, v1] of list)
    for (let k = Math.floor(v0 / R); k * R < v1; k++) {
      const c = COURSES[5 - (((k % 6) + 6) % 6)],
        cuts = [0, c[1], c[2], 1]
      for (let n = Math.floor(u0 / W + c[0]); (n - c[0]) * W < u1; n++)
        for (let i = 0; i < 3; i++) {
          const [a, b] = [Math.max(u0, (n + cuts[i] - c[0]) * W), Math.min(u1, (n + cuts[i + 1] - c[0]) * W)],
            [z0, z1] = [Math.max(v0, k * R), Math.min(v1, (k + 1) * R)]
          if (b - a < 0.02 || z1 - z0 < 0.02) continue
          let r = random(`stone${k}/${n * 3 + i}`)(), // the same for all pieces of a stone that a window cuts
            tint = r < soot ? '#6f6051' : ''
          r = (r - soot) / (1 - soot)
          for (const [share, t] of STONES) if (!tint && (r -= share) < 0) tint = t
          if (!tint || (b - a < 0.16 && tint < '#9')) continue // no dark slivers beside the frames
          let ring: V2[] = [
            [a, z0],
            [b, z0],
            [b, z1],
            [a, z1],
          ]
          for (const q of arches) ring = beside(ring, q)
          if (ring.length > 2)
            m.face(
              ring.map(q => F.at(q[0], q[1], d)),
              { ...WALL, tint },
            )
        }
    }
}

// ---- windows -----------------------------------------------------------------------------------------------
/** Small rail before the lower part of a window: thin uprights with a knot, the upper bar curled in at both ends. Origin: middle of the sill, on the face of the wall. */
function railOf(o: { w: number; v: number; r: number; n: number; step: number; knots?: number }): Part {
  const out = new Part(),
    m = out.m,
    d = -0.03,
    { w, v, r, n, step } = o,
    c = w / 2 - r - 0.006
  m.paint(IRON)
  F.panel(m, -c, v - 0.014, c, v, d)
  m.face([F.at(-c, v - 0.014, d - 0.012), F.at(c, v - 0.014, d - 0.012), F.at(c, v - 0.014, d), F.at(-c, v - 0.014, d)])
  // the curls
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const at = (k: number, q: number): V3 => {
          const a = Math.PI / 2 - s * (k / 9) * Math.PI * 2
          return F.at(s * c + Math.cos(a) * q, v - r + Math.sin(a) * q, d)
        },
        q = [at(i, r - 0.013), at(i, r), at(i + 1, r), at(i + 1, r - 0.013)]
      m.face(s > 0 ? q.reverse() : q)
    }
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * step
    F.panel(m, u - 0.007, 0, u + 0.007, v - 0.01, d)
    m.face([F.at(u - 0.007, 0, d - 0.014), F.at(u - 0.007, 0, d), F.at(u - 0.007, v, d), F.at(u - 0.007, v, d - 0.014)])
    m.face([F.at(u + 0.007, 0, d), F.at(u + 0.007, 0, d - 0.014), F.at(u + 0.007, v, d - 0.014), F.at(u + 0.007, v, d)])
    if (o.knots) {
      const k = v - o.knots
      m.face([F.at(u, k - 0.04, d), F.at(u + 0.017, k, d + 0.012), F.at(u, k + 0.03, d), F.at(u - 0.017, k, d + 0.012)])
    }
  }
  return out
}
/** One or two openings in a smooth frame that lies flush in the wall. Their edges are cut off at an angle down to a stop above the sill. Origin: middle of the sill. */
type Opening = {
  /** Clear width and height of one opening. */ w: number
  h: number
  /** Middles of the openings. */ at: number[]
  /** The frame: half its width, what it adds below and above. */ half: number
  low: number
  top: number
  /** Height of the stop. */ stop: number
  sashes: number
  bars: [number, number]
  /** How far the frame lies behind the wall. */ back?: number
  rail?: Part
  seed: number
}
function windowIn(o: Opening, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    { w, h, half, low, top, stop, back: d0 = 0 } = o,
    c = 0.026, // the cut edge
    deep = d0 + 0.18,
    look: WindowLook = {
      w,
      h,
      sill: 0,
      sashes: o.sashes,
      transom: 0,
      bars: o.bars,
      frame: '#e9e7e0',
      fw: 0.078,
      deep: 0.18,
      arch: 0,
      room: 'office',
    },
    ring: V2[] = [
      [-half, -low],
      [half, -low],
      [half, h + top],
      [-half, h + top],
    ]
  if (!fine) {
    for (const u of o.at) part.panes.add(F, u - w / 2, 0, u + w / 2, h, 0.03, { ...look, fw: 0.09 }, 0.5)
    return { part, ring }
  }
  const holes = o.at.map(u => {
    const a: V2[] = [
        [u - w / 2, 0],
        [u + w / 2, 0],
        [u + w / 2, stop],
        [u + w / 2 + c, stop + c],
        [u + w / 2 + c, h + c],
        [u - w / 2 - c, h + c],
        [u - w / 2 - c, stop + c],
        [u - w / 2, stop],
      ],
      b: V3[] = [
        [u - w / 2, 0, 0],
        [u + w / 2, 0, 0],
        [u + w / 2, stop, 0],
        [u + w / 2, stop + c, c],
        [u + w / 2, h, c],
        [u - w / 2, h, c],
        [u - w / 2, stop + c, c],
        [u - w / 2, stop, 0],
      ],
      O = a.map(q => F.at(q[0], q[1], -d0)),
      I = b.map(q => F.at(q[0], q[1], -d0 - q[2])),
      E = b.map(q => F.at(q[0], q[1], -deep))
    m.paint(SMOOTH)
    m.face([O[2], O[3], I[3]])
    for (const i of [3, 4, 5]) m.face([O[i], O[i + 1], I[i + 1], I[i]])
    m.face([O[6], O[7], I[6]])
    I.forEach((q, i) => m.face([q, I[(i + 1) % 8], E[(i + 1) % 8], E[i]]))
    part.panes.add(F, u - w / 2, 0, u + w / 2, h, -deep, look, random(`29w${o.seed}${u}`)())
    if (o.rail) part.on(F, o.rail, u, 0, -d0)
    return O
  })
  m.face(
    ring.map(q => F.at(q[0], q[1], -d0)),
    SMOOTH,
    holes,
  )
  if (d0) ring.forEach((q, i) => m.face([F.at(...q), F.at(...ring[(i + 1) % 4]), F.at(...ring[(i + 1) % 4], -d0), F.at(...q, -d0)], SMOOTH))
  part.stain('sill', F, -half, -low - 0.6, half, -low, 0.4)
  return { part, ring }
}

// ---- rough stone -------------------------------------------------------------------------------------------
/** Four-sided block with sides hewn by hand: `rows` say how far it bulges at which height, `rough` how uneven it is. Towards the street and at the sides it is cut finer than at the back. With `half` it starts at a party wall and has no left side. */
function hewn(
  m: Mesh,
  b: { x0: number; x1: number; y0: number; y1: number },
  rows: readonly V2[],
  p: Tint,
  o: { rough: number; step: number; half?: boolean; seed: string },
) {
  const r = random(o.seed),
    e = 0.045, // the corners are worn round
    q: { p: V2; n: V2; t: V2; s: number; end: boolean }[] = [],
    { x0, x1, y0, y1 } = b,
    side = (a: V2, c: V2, n: V2, step = o.step) => {
      const l = Math.hypot(c[0] - a[0], c[1] - a[1]),
        k = Math.max(1, Math.round(l / step)),
        t: V2 = [(c[0] - a[0]) / l, (c[1] - a[1]) / l]
      for (let i = 0; i <= k; i++)
        q.push({ p: [a[0] + ((c[0] - a[0]) * i) / k, a[1] + ((c[1] - a[1]) * i) / k], n, t, s: (2 * i) / k - 1, end: !i || i === k })
    }
  side([o.half ? x0 : x0 + e, y0], [x1 - e, y0], [0, -1])
  side([x1, y0 + e], [x1, y1 - e], [1, 0])
  side([x1 - e, y1], [o.half ? x0 : x0 + e, y1], [0, 1], o.step * 2)
  if (!o.half) side([x0, y1 - e], [x0, y0 + e], [-1, 0])
  const n = q.length,
    grid = rows.map(([v, out], i) => {
      const inner = i > 0 && i + 1 < rows.length,
        dv = inner ? Math.min(rows[i + 1][0] - v, v - rows[i - 1][0]) : 0
      return q.map((c): V3 => {
        const w = out + (inner ? r.range(-1, 1) * o.rough : 0),
          z = w * c.s + (inner && !c.end ? r.range(-0.3, 0.3) * o.step : 0),
          at = o.half && c.p[0] === x0 ? 0 : z
        return [c.p[0] + c.n[0] * w + c.t[0] * at, c.p[1] + c.n[1] * w + c.t[1] * at, v + r.range(-0.3, 0.3) * dv]
      })
    })
  for (let i = 0; i + 1 < grid.length; i++)
    for (let k = 0; k < (o.half ? n - 1 : n); k++) {
      const [a, c, d, f] = [grid[i][k], grid[i][(k + 1) % n], grid[i + 1][(k + 1) % n], grid[i + 1][k]]
      m.paint({ ...p, k: o.rough ? r.range(0.94, 1.05) : 1 })
      if (!o.rough) m.face([a, c, d, f])
      else if (r() < 0.5) {
        m.face([a, c, d])
        m.face([a, d, f])
      } else {
        m.face([a, c, f])
        m.face([c, d, f])
      }
    }
  m.face([...grid[0]].reverse(), p)
  m.face(grid[grid.length - 1], p)
}
/** Shaft from one piece, a thin roll below its neck, and the head: a cushion left rough under a smooth band. Origin: axis of the shaft, on the pavement, in the face of the wall. */
function columnOf(o: { r: number; head: [w: number, v0: number, v1: number, v2: number]; half?: boolean }): Part {
  const out = new Part(),
    m = out.m,
    { r, half } = o,
    [w, v0, v1, v2] = o.head,
    y = 0.375,
    k = r / 0.313,
    from = -Math.PI / 2,
    neck = v0 - 0.08
  lathe(
    m,
    [0, y, 0],
    (
      [
        [0.345, -0.25],
        [0.345, 0.012],
        [0.316, 0.013],
        [0.309, 0.4],
        [0.302, 1],
        [0.293, neck],
        [0.305, neck + 0.004],
        [0.313, neck + 0.02],
        [0.305, neck + 0.038],
        [0.29, neck + 0.042],
        [0.29, v0 + 0.03],
      ] as V2[]
    ).map(([a, b]): V2 => [a * k, b]),
    half ? 10 : 20,
    SHAFT,
    from,
    from + (half ? Math.PI : Math.PI * 2),
  )
  const b = { x0: half ? 0 : -w / 2, x1: half ? w : w / 2, y0: -0.02, y1: 0.75 }
  hewn(
    m,
    b,
    [
      [v0, -0.075],
      [v0 + 0.022, -0.028],
      [v0 + 0.08, 0.008],
      [v0 + 0.17, 0.017],
      [v1, 0.003],
    ],
    ROUGH,
    { rough: 0.0085, step: 0.095, half, seed: `head${r}${v0}` },
  )
  hewn(
    m,
    b,
    [
      [v1, 0],
      [v2, 0],
    ],
    BAND,
    { rough: 0, step: 9, half, seed: 'band' },
  )
  return out
}
/** Rough stones that stand out from the wall in a square, in four courses. */
function bosses(m: Mesh, u0: number, u1: number, seed: string) {
  const r = random(seed),
    d = 0.125
  for (const [v0, v1, cut] of [
    [14.07, 14.375, 0.5],
    [14.385, 14.535, 0],
    [14.545, 14.865, 0.53],
    [14.875, 15.16, 0],
  ] as const) {
    const c = u0 + (u1 - u0) * (cut + r.range(-0.03, 0.03))
    for (const [a, b] of cut
      ? [
          [u0, c - 0.004],
          [c + 0.004, u1],
        ]
      : [[u0, u1]]) {
      const n = Math.max(2, Math.round((b - a) / 0.14)),
        k = Math.max(2, Math.round((v1 - v0) / 0.13)),
        p = { ...BOSS, k: r.range(0.88, 1.12) },
        g = Array.from({ length: k + 1 }, (_, j) =>
          Array.from({ length: n + 1 }, (_, i): V3 => {
            const rim = !i || !j || i === n || j === k
            return F.at(
              a + ((b - a) * (i + (rim ? 0 : r.range(-0.25, 0.25)))) / n,
              v0 + ((v1 - v0) * (j + (rim ? 0 : r.range(-0.25, 0.25)))) / k,
              (rim ? d - 0.022 : d) - IN + r.range(-0.012, 0.014),
            )
          }),
        )
      m.paint(p)
      for (let j = 0; j < k; j++)
        for (let i = 0; i < n; i++) {
          m.face([g[j][i], g[j][i + 1], g[j + 1][i + 1]])
          m.face([g[j][i], g[j + 1][i + 1], g[j + 1][i]])
        }
      // the four edges, back to the wall
      const rim = [
        ...g[0],
        ...g.slice(1, k).map(q => q[n]),
        ...[...g[k]].reverse(),
        ...g
          .slice(1, k)
          .reverse()
          .map(q => q[0]),
      ]
      rim.forEach((q, i) => {
        const s = rim[(i + 1) % rim.length]
        m.face([q, [q[0], IN, q[2]], [s[0], IN, s[2]], s])
      })
    }
  }
}

// ---- the arches --------------------------------------------------------------------------------------------
/** Nine stones and the straight feet below them, with open joints. They line the wall through its whole thickness. */
function ringOf(m: Mesh, a: Arch, seed: string) {
  const c = (a.u0 + a.u1) / 2,
    r = (a.u1 - a.u0) / 2,
    lip = 0.016,
    k = random(seed),
    joint = 0.0024,
    at = (deg: number, q: number): V2 => {
      const w = (deg * Math.PI) / 180
      return [c + Math.sin(w) * q, a.spring + Math.cos(w) * q]
    },
    cuts = [-90, -72, -51.4, -30.9, -10.3, 10.3, 30.9, 51.4, 72, 90]
  // what shows in the joints
  for (const w of cuts.slice(1, -1)) {
    const e = 0.5
    m.face(
      [
        F.at(...at(w - e, r), lip - 0.007),
        F.at(...at(w + e, r), lip - 0.007),
        F.at(...at(w + e, r + VOUSSOIR), lip - 0.007),
        F.at(...at(w - e, r + VOUSSOIR), lip - 0.007),
      ],
      { ...RING, k: 0.55 },
    )
  }
  for (let i = 0; i + 1 < cuts.length; i++) {
    m.paint({ ...RING, k: k.range(0.9, 1.06) })
    const g = ((joint / r) * 180) / Math.PI,
      [w0, w1] = [cuts[i] + (i ? g : 0), cuts[i + 1] - (i + 2 < cuts.length ? g : 0)],
      mid = (w0 + w1) / 2,
      l: [V2, V2, V2][] = [w0, mid, w1].map((w, j) => [at(w, r), at(w, r + VOUSSOIR), at([cuts[i], mid, cuts[i + 1]][j], r)])
    if (!i)
      l.unshift([
        [a.u0, FOOT],
        [a.u0 - VOUSSOIR, FOOT],
        [a.u0, FOOT],
      ])
    if (i + 2 === cuts.length)
      l.push([
        [a.u1, FOOT],
        [a.u1 + VOUSSOIR, FOOT],
        [a.u1, FOOT],
      ])
    for (let j = 0; j + 1 < l.length; j++) {
      const [[a0, b0, s0], [a1, b1, s1]] = [l[j], l[j + 1]]
      m.face([F.at(...a0, lip), F.at(...a1, lip), F.at(...b1, lip), F.at(...b0, lip)])
      m.face([F.at(...s0, lip), F.at(...s0, -UNDER), F.at(...s1, -UNDER), F.at(...s1, lip)])
      m.face([F.at(...b0, lip), F.at(...b1, lip), F.at(...b1, -0.01), F.at(...b0, -0.01)])
      // a narrow rim on the inner side hides that the plaster there follows the arch in other steps
      const w: [V2, V2] = [s0, s1].map(q =>
        q[1] < a.spring
          ? [q[0] + Math.sign(q[0] - c) * 0.02, q[1]]
          : [c + (q[0] - c) * (1 + 0.02 / r), a.spring + (q[1] - a.spring) * (1 + 0.02 / r)],
      ) as readonly V2[] as [V2, V2]
      m.face([F.at(...s1, -UNDER), F.at(...s0, -UNDER), F.at(...w[0], -UNDER - 0.004), F.at(...w[1], -UNDER - 0.004)])
    }
  }
}
/** The wall over the arches. Its edge hides behind the stones of the arches. */
function lowerRing(fine: boolean, top: number): V2[] {
  const n = fine ? 10 : 6,
    by = fine ? VOUSSOIR / 2 : 0,
    l: V2[] = [[0, FOOT]]
  for (const a of ARCHES) {
    const c = (a.u0 + a.u1) / 2,
      r = (a.u1 - a.u0) / 2 + by
    l.push(
      [c - r, FOOT],
      ...Array.from({ length: n + 1 }, (_, i): V2 => [c - Math.cos((i / n) * Math.PI) * r, a.spring + Math.sin((i / n) * Math.PI) * r]),
      [c + r, FOOT],
    )
  }
  l.push([L, FOOT], [L, top], [0, top])
  return l
}

export function build(fine: boolean): Part {
  const all = new Part(),
    out = new Part(),
    m = out.m
  all.put(out, [0, SET, 0])

  // ---- the passage and the shop
  const hall = new Part()
  hall.m.wear = 0.3 // white and clean
  passage(hall, { L, arches: ARCHES, t: UNDER, D, top: TOP, inner: WHITE }, fine)
  hall.uses = [] // no lanterns here: this house has small lamps let into a lower ceiling
  out.put(hall, [0, 0, 0])
  const laden = new Part()
  shop(
    laden,
    {
      L,
      D,
      top: TOP,
      goods: 'porzellan',
      seed: 29,
      wall: { mat: 'metal', tint: '#3a332c' },
      frame: '#3a332c',
      bays: [
        { u0: 1.05, u1: 2.3, kind: 'glass', v0: 0.3, v1: 2.45 },
        { u0: 2.42, u1: 4.62, kind: 'glass', v0: 0.3, v1: 2.45 },
        { u0: 4.8, u1: 6.4, kind: 'door', v1: 2.45 },
        { u0: 6.58, u1: 8.1, kind: 'glass', v0: 0.3, v1: 2.45 },
      ],
    },
    fine,
  )
  // a fifth of the pieces on the shelves at the back and less than half of those on the tables are enough, with room between them
  const thin = random('29 shelves')
  for (const u of laden.uses)
    u.part.uses = u.part.uses.filter(q => q.at[2] > 2.5 || q.at[1] < D + 1.4 || thin() < (q.at[1] > D + 3 ? 0.18 : 0.45))
  out.put(laden, [0, 0, 0])
  F.panel(m, 0, 2.52, L, TOP, 0.012 - D, WHITE)
  if (fine) {
    box(m, [L / 2, 2.13, TOP - 0.09], L - 0.5, D - 0.95, 0.09, 0, WHITE, true)
    for (let i = 0; i < 5; i++)
      for (const y of [1.35, 2.9])
        m.face(
          Array.from({ length: 10 }, (_, k): V3 => [
            L / 2 + (i - 2) * 1.75 + Math.cos((-k / 10) * Math.PI * 2) * 0.055,
            y + Math.sin((-k / 10) * Math.PI * 2) * 0.055,
            TOP - 0.093,
          ]),
          { mat: 'glow', tint: '#f3ecd8', k: 0.8 },
        )
    // the inner side of the wall between the feet of the arches
    const gaps: V2[] = [[0, ARCHES[0].u0], ...ARCHES.slice(1).map((a, i): V2 => [ARCHES[i].u1, a.u0]), [ARCHES[2].u1, L]]
    for (const [a, b] of gaps)
      m.face([F.at(b, FOOT, -UNDER), F.at(a, FOOT, -UNDER), F.at(a, ARCHES[0].spring, -UNDER), F.at(b, ARCHES[0].spring, -UNDER)], WHITE)
  }

  // ---- shafts and heads
  const put = (u: number, r: number, w: number, half: boolean) =>
    box(out.hit, [half ? u + r / 2 : u, 0.375, -0.25], half ? r : 2 * r, 2 * r, FOOT + 0.25, 0, 'plain')
  if (fine) {
    const col = columnOf({ r: 0.313, head: [0.775, 1.765, 2.035, FOOT] })
    out.put(col, [COLUMNS[0], 0, 0])
    out.put(col, [COLUMNS[1], 0, 0], 0)
    out.put(columnOf({ r: 0.285, head: [0.365, 1.8, 2.06, FOOT], half: true }), [0, 0, 0])
    // the pier at the right party wall is square and smooth, from two stones
    const x = 8.88,
      w = L - x
    for (const [z0, z1, k] of [
      [0.1, 1.196, 0.94],
      [1.204, 1.79, 1.08],
    ] as const)
      box(m, [x + w / 2, UNDER / 2, z0], w, UNDER, z1 - z0, 0, { ...PIER, k })
    box(m, [x + w / 2 + 0.005, UNDER / 2 + 0.005, 1.1], w - 0.01, UNDER - 0.01, 0.2, 0, { ...PIER, k: 0.5 })
    box(m, [x + w / 2 - 0.015, UNDER / 2, -0.25], w + 0.03, UNDER + 0.05, 0.36, 0, { ...PIER, k: 0.85 })
    hewn(
      m,
      { x0: 8.86, x1: L + 0.03, y0: -0.02, y1: 0.75 },
      [
        [1.79, -0.03],
        [1.815, -0.004],
        [1.87, 0.01],
        [1.94, 0.012],
        [2, 0.003],
      ],
      ROUGH,
      { rough: 0.007, step: 0.095, seed: 'end' },
    )
    hewn(
      m,
      { x0: 8.86, x1: L + 0.03, y0: -0.02, y1: 0.75 },
      [
        [2, 0],
        [FOOT, 0],
      ],
      BAND,
      { rough: 0, step: 9, seed: 'end' },
    )
  } else
    for (const [u, w] of [
      [0.15, 0.3],
      [COLUMNS[0], 0.62],
      [COLUMNS[1], 0.62],
      [9.02, 0.3],
    ])
      box(m, [u, 0.35, -0.25], w, 0.55, FOOT + 0.25, 0, SHAFT)
  for (const u of COLUMNS) put(u, 0.31, 0, false)
  put(0, 0.29, 0, true)
  box(out.hit, [9.02, 0.25, -0.25], 0.3, UNDER, FOOT + 0.25, 0, 'plain')

  // ---- the wall over the arches, and the wall above it, which lies a little deeper between the four strips
  front(out, lowerRing(fine, 4.4), WALL, [], fine)
  if (fine) ARCHES.forEach((a, i) => ringOf(m, a, `ring29${i}`))
  const rail1 = railOf({ w: 0.777, v: 0.68, r: 0.045, n: 4, step: 0.157, knots: 0.17 }),
    rail2 = railOf({ w: 0.777, v: 0.25, r: 0.04, n: 5, step: 0.13 }),
    rail3 = railOf({ w: 1.127, v: 0.24, r: 0.04, n: 7, step: 0.135 }),
    rail4 = railOf({ w: 0.99, v: 0.23, r: 0.04, n: 6, step: 0.137 }),
    pair = { at: [-0.4485, 0.4485], w: 0.777, half: 1 },
    first = windowIn({ ...pair, h: 2.73, low: 0.2, top: 0.14, stop: 0.62, sashes: 1, bars: [2, 4], rail: rail1, seed: 1 }, fine),
    second = windowIn({ ...pair, h: 1.95, low: 0.19, top: 0.145, stop: 0.47, sashes: 1, bars: [2, 3], rail: rail2, seed: 2 }, fine),
    third = windowIn(
      {
        at: [0],
        w: 1.127,
        h: 1.58,
        half: 0.727,
        low: 0.19,
        top: 0.205,
        stop: 0.34,
        sashes: 2,
        bars: [2, 3],
        back: 0.018,
        rail: rail3,
        seed: 3,
      },
      fine,
    ),
    last = windowIn(
      {
        at: [0],
        w: 0.99,
        h: 1.37,
        half: 0.665,
        low: 0.145,
        top: 0.205,
        stop: 0.3,
        sashes: 2,
        bars: [2, 3],
        back: 0.012,
        rail: rail4,
        seed: 4,
      },
      fine,
    ),
    spots: Spot[] = [
      ...[1.735, 4.57, 7.398].flatMap((u): Spot[] => [
        { u, v: 4.65, win: first },
        { u, v: 8.29, win: second },
      ]),
      ...[1.8225, 4.5625, 7.305].map(u => ({ u, v: 11.15, win: third })),
      { u: 4.5525, v: 13.91, win: last },
    ],
    sky: V2[] = [
      [L, SHOULDER - 0.02],
      [BLOCK.u1, SHOULDER - 0.02],
      [BLOCK.u1, BLOCK.v - 0.02],
      [HIGH.u1, BLOCK.v - 0.02],
      [HIGH.u1, HIGH.v - 0.02],
      [HIGH.u0, HIGH.v - 0.02],
      [HIGH.u0, BLOCK.v - 0.02],
      [BLOCK.u0, BLOCK.v - 0.02],
      [BLOCK.u0, SHOULDER - 0.02],
      [0, SHOULDER - 0.02],
    ],
    wall = new Part()
  front(wall, [[0, 4.4], [L, 4.4], ...sky], WALL, spots, fine)
  out.put(wall, [0, IN, 0])
  for (const [i, [a, b]] of STRIPS.entries()) {
    const top = i === 1 || i === 2 ? HIGH.v - 0.02 : SHOULDER - 0.02
    if (fine) F.block(m, a, 4.4, b, top, -IN - 0.01, 0, WALL)
    else F.panel(m, a, 4.4, b, top, 0, WALL)
  }
  if (fine) {
    const e = 0.003,
      rows: [number, number, number, number][] = [
        [4.45, 7.56, 0, 0],
        [7.79, 10.43, 8.1, 10.385],
        [10.66, 13.2, 10.96, 12.935],
      ],
      gaps: V2[] = [
        [0.62, 2.8625],
        [3.445, 5.7075],
        [6.295, 8.535],
      ],
      frames: V2[][] = [
        [
          [1.735, 1],
          [4.57, 1],
          [7.398, 1],
        ],
        [
          [1.735, 1],
          [4.57, 1],
          [7.398, 1],
        ],
        [
          [1.8225, 0.727],
          [4.5625, 0.727],
          [7.305, 0.727],
        ],
      ]
    for (const [i, [v0, v1, g0, g1]] of rows.entries())
      for (const [k, [a, b]] of gaps.entries()) {
        const [c, h] = frames[i][k]
        stones(
          wall.m,
          [
            [a, v0, c - h, v1],
            [c + h, v0, b, v1],
            ...(g0
              ? ([
                  [c - h, v0, c + h, g0],
                  [c - h, g1, c + h, v1],
                ] as [number, number, number, number][])
              : []),
          ],
          e,
        )
      }
    stones(
      wall.m,
      [
        [BLOCK.u0, 13.46, 1.5, 15.66],
        [2.33, 13.46, 2.8625, 15.66],
        [3.445, 13.46, 3.88, 15.66],
        [5.225, 13.46, 5.7075, 15.66],
        [6.295, 13.46, 6.78, 15.66],
        [7.6, 13.46, BLOCK.u1, 15.66],
        [1.5, 15.16, 2.33, 15.66],
        [6.78, 15.16, 7.6, 15.66],
      ],
      e,
      0.03,
    )
    stones(
      wall.m,
      [
        [BLOCK.u0, 15.81, 2.8625, 16.37],
        [3.445, 15.81, 5.7075, 16.37],
        [6.295, 15.81, BLOCK.u1, 16.37],
        [3.445, 19.04, 5.7075, 19.57],
      ],
      e,
      0.12,
    )
    stones(
      wall.m,
      [
        [3.445, 16.63, 4.06, 18.85],
        [5, 16.63, 5.7075, 18.85],
        [4.06, 16.63, 5, 17.34],
      ],
      e,
      0.05,
    )
    for (const [i, [a, b]] of STRIPS.entries()) {
      stones(
        m,
        [
          [a, 7.79, b, 10.44],
          [a, 10.66, b, 13.2],
        ],
        e,
        0.02,
      )
      stones(m, [[a, 4.44, b, 7.56]], e, i ? 0.02 : 0.22)
      if (i % 3)
        stones(
          m,
          [
            [a, 13.46, b, 16.37],
            [a, 16.63, b, 19.57],
          ],
          e,
          0.05,
        )
    }
    stones(m, [[0.03, FOOT, L, 4.21]], e, 0.02, ARCHES)
  }
  // sides and back of what stands above the roofs
  m.paint(WALL)
  const side = (u: number, v0: number, v1: number, to: -1 | 1, d = 0) => {
    const q = [F.at(u, v0, -T), F.at(u, v0, -d), F.at(u, v1, -d), F.at(u, v1, -T)]
    m.face(to < 0 ? q : q.reverse())
  }
  side(0, 10, SHOULDER - 0.02, -1)
  side(L, 10, SHOULDER - 0.02, 1)
  side(BLOCK.u0, SHOULDER - 0.05, BLOCK.v - 0.02, -1, IN)
  side(BLOCK.u1, SHOULDER - 0.05, BLOCK.v - 0.02, 1, IN)
  side(HIGH.u0, BLOCK.v - 0.05, HIGH.v - 0.02, -1)
  side(HIGH.u1, BLOCK.v - 0.05, HIGH.v - 0.02, 1)
  back(m, [[0, 10], [L, 10], ...sky], T, WALL)

  // ---- string courses and cornices
  course(
    out,
    0.05,
    9.1,
    4.435,
    {
      form: STRING,
      slab: 0.11,
      p: SLAB1,
      line: [
        [0.05, 0],
        [9.1, 0],
      ],
    },
    fine,
  )
  if (fine) m.face([F.at(0.05, 4.435, 0), F.at(9.1, 4.435, 0), F.at(9.1, 4.44, -IN), F.at(0.05, 4.44, -IN)], SLAB1)
  course(out, 0.05, 9.1, 7.785, { form: STRING, slab: 0.1 }, fine)
  course(out, 0.05, 9.1, 10.655, { form: STRING, slab: 0.1 }, fine)
  course(out, 0, L, SHOULDER, { form: CORNICE, slab: 0.11, sides: [false, true], lid: true }, fine)
  course(out, BLOCK.u0, BLOCK.u1, 15.81, { form: LEDGE, slab: 0.08, sides: [true, true], dirt: 0.4 }, fine)
  course(out, BLOCK.u0, BLOCK.u1, BLOCK.v, { form: CORNICE, slab: 0.1, sides: [true, true], lid: true }, fine)
  course(out, HIGH.u0, HIGH.u1, 19.04, { form: LEDGE, slab: 0.085, sides: [true, true], dirt: 0.4 }, fine)
  course(out, HIGH.u0, HIGH.u1, HIGH.v, { form: CORNICE, slab: 0.11, sides: [true, true], lid: true }, fine)

  // ---- on the blocks: two squares of rough stone. The seated figure on the upper block and the line below it are left out, as
  // their maker is not known; a plain tablet of the same size stands in its place, on the same small slab
  if (fine) {
    bosses(m, 1.5, 2.33, 'boss-l')
    bosses(m, 6.78, 7.6, 'boss-r')
    F.block(m, 4.1, 17.5, 4.96, 18.7, -IN - 0.01, 0.02, SMOOTH)
  } else for (const u of [1.5, 6.78]) F.panel(m, u, 14.07, u + 0.82, 15.16, 0.03, BOSS)
  F.block(m, 4.06, 17.34, 5, 17.5, -IN - 0.01, fine ? 0.11 : 0.05, MOULD)

  // ---- the roof behind. It starts low enough to stay behind the steps, and meets the roof of the house at its own height
  roof(
    out,
    {
      left: [
        [0, 0.3, 11.72],
        [-0.2, 3.58, 11.79],
      ],
      ridge: [
        [4.56, 0.3, 19.2],
        [4.56, 3.54, 19.65],
      ],
      right: [
        [L, 0.3, 11.62],
        [9.1, 3.5, 12.11],
      ],
      tile: TILE,
    },
    fine,
  )

  // ---- what hangs on the front
  all.on(F, lampOf(fine), -0.12, 3.48)
  // raised letters, gilded
  if (fine) letters(m, 'TASSE & TELLER', { u: 4.59, v: 3.775, h: 0.302, d: 0.035, p: GILT })
  else
    out.signs.push({ text: 'TASSE & TELLER', at: F.at(4.59, 3.925, 0.03), bearing: 180, w: 3.5, h: 0.33, kind: 'letters', fg: '#7a5a26' })
  houseNo(out, '29', 8.9, 3.33, 0.02, 0.22)
  if (fine) {
    // the front of the left neighbour stands before this one: the narrow edge between the two
    m.face([F.at(0, 0, 0), F.at(0, 0, SET), F.at(0, 10.8, SET), F.at(0, 10.8, 0)].reverse(), WALL)
    for (const u of [3.08, 6.12]) F.block(m, u - 0.055, 2.66, u + 0.055, 2.97, 0, 0.12, MATT)
    // rain pipe of zinc in the corner to the right neighbour; near the ground it steps round his pier and goes on in cast iron
    const [a, b, d] = [9.12, 9.225, 0.055]
    tube(
      m,
      [
        F.at(a, 11.1, d),
        F.at(a, 3.2, d),
        F.at(a + 0.02, 3.08, d + 0.03),
        F.at(b - 0.02, 2.93, SET + 0.03),
        F.at(b, 2.8, SET + 0.06),
        F.at(b, 2.2, SET + 0.06),
      ],
      0.038,
      8,
      ZINC,
    )
    lathe(
      m,
      F.at(b, 0, SET + 0.06),
      [
        [0.052, -0.2],
        [0.052, 2.18],
        [0.062, 2.185],
        [0.062, 2.24],
        [0.04, 2.25],
      ],
      8,
      IRON,
    )
    for (const v of [5.3, 7.4, 9.5])
      lathe(
        m,
        F.at(a, v, d),
        [
          [0.038, 0],
          [0.05, 0.004],
          [0.05, 0.03],
          [0.038, 0.034],
        ],
        8,
        ZINC,
      )
    // the sign across the passage: a sheet of glass, frosted in the middle, on two dark rods
    const [u, y, w, h, z] = [3.4, 1.95, 1.42, 0.36, 2.78]
    box(m, [u, y, z], 0.014, w, h, 0, { mat: 'lacquer', tint: '#c3d2ca' }, true)
    for (const s of [-1, 1]) {
      tube(
        m,
        [
          [u, y + s * 0.55, z + h],
          [u, y + s * 0.55, TOP - 0.09],
        ],
        0.012,
        5,
        MATT,
      )
      box(m, [u, y + s * 0.55, z + 0.05], 0.034, 0.028, 0.028, 0, MATT, true)
      out.signs.push({
        text: 'TASSE & TELLER',
        at: [u + s * 0.012, y, z + h / 2 + 0.02],
        bearing: s > 0 ? 90 : 270,
        w: 1.02,
        h: 0.135,
        kind: 'letters',
        fg: '#6b3a22',
      })
    }
  }
  return all
}
export default landmark({
  title: 'Prinzipalmarkt 29',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt_29_Gesch%C3%A4ftshaus_A_IMG_1264.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt,_Giebel_--_2019_--_3564.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Altstadt-Prinzipalmarkt_DSC4119.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882-9999.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_4521-5.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([222.16, 188.96], [225.71, 197.42], 60.54),
  build: ({ fine }) => build(fine),
})
