// Prinzipalmarkt 30 and 31: two numbers behind one broad and very calm front. Smooth sandstone without a single string course,
// windows cut deep into it, and above them a gable whose edges swing up in one long hollow curve to a small pediment.
// Below, four round arches on square piers; one moulding runs up each pier, round the arch and down again.
//
// Heights and depths come from two photos taken from different places, 6882 by day and 4521-5-2 at night (see `sources`):
// where the two lines of sight meet, there the edge is.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { COURSES } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { type Bay, shine, shop } from './markt-laden.ts'
import {
  type Arch,
  back,
  body,
  F,
  front,
  frontRing,
  hopper,
  houseNo,
  lampOf,
  lineOf,
  passage,
  reveal,
  roof,
  site,
  type Spot,
  type Win,
} from './markt-parts.ts'
import { word } from './prinzipalmarkt-30-letters.ts'

type Tint = { mat: 'dressed' | 'plaster'; tint: string; uv?: number; k?: number }
const L = 8.72,
  /** Axis of the curved gable, and of the pediment on it. */ M = 4.36,
  PEAK: V2 = [4.39, 18.9],
  /** Thickness of the gable, and of the wall over the arches. */ T = 0.34,
  UNDER = 0.46,
  /** From the front to the wall of the shops (photo DSC4119). */ D = 3.19,
  /** Ceiling of the passage, and the level line where the stone of its piers ends and plaster begins (photo DSC4119). */ TOP = 3.87,
  LINE = 2.47,
  // colours: linear means of patches in photo 6882 (warm light) and 6859 (light of an overcast sky), each scaled so that the wall between
  // the windows comes out at its own #b4a58f. Where the two photos disagree, the mean of both
  UV = 1.36,
  /** Height of a course: six of them fill the picture of the material. */ R = 2.7 / UV / 6,
  WALL: Tint = { mat: 'dressed', tint: '#b1a28c', uv: UV },
  GABLE: Tint = { mat: 'dressed', tint: '#aca394', uv: UV }, // the gable is greyer than the wall below it
  // the smooth stones have the grain that `plaster` shows from close by: `stone` would draw an upright joint through every pier
  SMOOTH: Tint = { mat: 'plaster', tint: '#9b8f80' },
  RING: Tint = { mat: 'plaster', tint: '#9d8975' }, // the arches are of a stone with more red in it
  SPRINGER: Tint = { mat: 'plaster', tint: '#998570' },
  SPANDREL: Tint = { mat: 'plaster', tint: '#b0a591' },
  PIER: Tint = { mat: 'plaster', tint: '#9f8e79' },
  SOFFIT: Tint = { mat: 'plaster', tint: '#a39480' },
  MORTAR: Tint = { mat: 'plaster', tint: '#c3b9a5' },
  FILLET: Tint = { mat: 'plaster', tint: '#b8b1a0' },
  FRIEZE: Tint = { mat: 'dressed', tint: '#b4aa99', uv: UV },
  TILE: Paint = { mat: 'roof-tile', tint: '#77594c' }, // old brown tiles; between the photo, #79645d, and what the kit lays on the body behind
  ZINC = { mat: 'paint', tint: '#8a9399' } as const, // weathered sheet zinc is dull: as `metal` it would flash in the sun
  LEAD: Paint = { mat: 'metal', tint: '#5f6265' },
  BROWN: Paint = { mat: 'metal', tint: '#43372f' },
  IRON: Paint = { mat: 'stone', tint: '#26282a' },
  MATT: Paint = { mat: 'stone', tint: '#1f2022' },
  GILT: Paint = { mat: 'lacquer', tint: '#b98d2e' },
  WHITE: Paint = { mat: 'plain', tint: '#e4e2dc' },
  /** White paint of the windows. */ FRAME = '#e6e4dc',
  /** Red-brown paint of the shop front. */ RED = '#612e23',
  GREY = { mat: 'paint', tint: '#a8a196' } satisfies Paint,
  STEP: Paint = { mat: 'stone', tint: '#a79d8b' },
  STEEL: Paint = { mat: 'metal', tint: '#b4b2ab' },
  // ---- measures
  SPRING = 2.05,
  ARCHES: Arch[] = [
    { u0: 0.2, u1: 1.97, spring: SPRING },
    { u0: 2.42, u1: 4.19, spring: SPRING },
    { u0: 4.645, u1: 6.395, spring: SPRING },
    { u0: 6.86, u1: 8.63, spring: SPRING },
  ],
  /** The moulding on both edges of every pier and arch, [into the opening, back]: a step, a flat roll, a groove. */ EDGE: V2[] = [
    [0, 0],
    [0.006, 0.031],
    [0.032, 0.037],
    [0.052, 0.056],
    [0.053, 0.068],
    [0.06, 0.072],
  ],
  /** The same through the whole wall, a little simpler on the side of the passage. */ FORM: V2[] = [
    ...EDGE,
    ...[EDGE[5], EDGE[3], EDGE[1], EDGE[0]].map((q): V2 => [q[0], UNDER - q[1]]),
  ],
  /** Outer edge of the stones round the arches, and the joints between them, in degrees from the top. */ OUTER = 1.14,
  JOINTS = [22.3, 63.8],
  /** The hollow edge of the gable, [height, half the width]. */ HOLLOW: V2[] = [
    [17.42, 1.763],
    [16.88, 1.77],
    [16.38, 1.81],
    [15.89, 1.9],
    [15.39, 2.03],
    [14.89, 2.186],
    [14.4, 2.39],
    [13.9, 2.67],
    [13.4, 3.16],
    [13.06, 3.7],
    [12.96, 4.15],
  ],
  /** The upright pieces of wall at the foot of the curve: their outer edges, and the height of their corner. */ SHOULDER = {
    u0: 0.43,
    u1: 8.355,
    v: 12.99,
  },
  KNEELER = 11.41,
  /** Heights of the seams in the sheet metal on the curve. */ SEAMS = [14.13, 15, 15.94, 16.82],
  /** The block that carries the pediment. */ HEAD = { u0: 2.585, u1: 6.195, v0: 17.45, v1: 17.885, d: 0.145, back: 0.24 },
  /** One cornice serves the kneelers, the curved edges and the pediment: [out of the wall, up]; its upper edge lies at 0. */ RIM: V2[] = [
    [0, -0.112],
    [0.014, -0.108],
    [0.02, -0.094],
    [0.1, -0.067],
    [0.118, -0.064],
    [0.122, -0.056],
    [0.135, -0.056],
    [0.135, 0],
  ]

// ---- shapes in the sheet ---------------------------------------------------------------------------------
/** The part of an outline to the left of the line from a to b. */
function cut(ring: readonly V2[], a: V2, b: V2): V2[] {
  const out: V2[] = [],
    over = (q: V2) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])
  ring.forEach((q, i) => {
    const e = ring[(i + 1) % ring.length],
      [s, t] = [over(q), over(e)]
    if (s >= 0) out.push(q)
    if (s >= 0 !== t >= 0) out.push([q[0] + ((e[0] - q[0]) * s) / (s - t), q[1] + ((e[1] - q[1]) * s) / (s - t)])
  })
  return out
}
const square = (u0: number, v0: number, u1: number, v1: number): V2[] => [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ],
  sheet = (m: Mesh, ring: readonly V2[], d: number, p: Paint) =>
    ring.length > 2 &&
    m.face(
      ring.map(q => F.at(q[0], q[1], d)),
      p,
    ),
  rad = (deg: number) => (deg * Math.PI) / 180,
  mid = (a: Arch) => (a.u0 + a.u1) / 2,
  /** Every arch is drawn with this many straight pieces, and one of them is so many degrees long. */ PIECES = 24,
  PIECE = 180 / PIECES,
  /** Outline of the wall over the open arches, closed by `top`, which runs from right to left. */
  openings = (top: readonly V2[]): V2[] => [[0, SPRING], ...ARCHES.flatMap(a => lineOf(a, PIECES)), [L, SPRING], ...top]
/** A point of the edge of an arch, on the straight pieces it is drawn with; the angle counts from its top. */
const inner = (a: Arch, deg: number): V2 => {
    const r = ((a.u1 - a.u0) / 2) * (Math.cos(rad(PIECE / 2)) / Math.cos(rad(((((deg + 90) % PIECE) + PIECE) % PIECE) - PIECE / 2)))
    return [mid(a) + Math.sin(rad(deg)) * r, a.spring + Math.cos(rad(deg)) * r]
  },
  /** The same at the outer edge of its stones; the party walls cut them off. */ outer = (a: Arch, deg: number, r = OUTER): V2 => {
    const s = Math.sin(rad(deg)),
      q = s > 0 ? Math.min(r, (L - mid(a)) / s) : s < 0 ? Math.min(r, -mid(a) / s) : r
    return [mid(a) + s * q, a.spring + Math.cos(rad(deg)) * q]
  },
  /** Angles from one joint to the next, with the corners of the arch in between. */ angles = (from: number, to: number): number[] => {
    const l = [from]
    for (let i = 0; i <= PIECES; i++) if (i * PIECE - 90 > from + 0.3 && i * PIECE - 90 < to - 0.3) l.push(i * PIECE - 90)
    return [...l, to]
  }

// ---- mouldings --------------------------------------------------------------------------------------------
/** Puts a point of a moulding in its place. */
type Frame = (out: number, up: number) => V3
/** Skin between lines that follow each other from left to right, their points counted from below. */
function skin(m: Mesh, lines: readonly (readonly V3[])[]) {
  for (let i = 0; i + 1 < lines.length; i++)
    for (let k = 0; k + 1 < lines[i].length; k++) m.face([lines[i][k], lines[i + 1][k], lines[i + 1][k + 1], lines[i][k + 1]])
}
const run = (m: Mesh, frames: readonly Frame[], form: readonly V2[], p: Paint) => {
  m.paint(p)
  skin(
    m,
    frames.map(f => form.map(q => f(q[0], q[1]))),
  )
}
/** The cornice: the underside in the darker colour, the upright edge in the light one. */
function rim(m: Mesh, frames: readonly Frame[], fine: boolean, light: Paint = FILLET) {
  if (!fine) return run(m, frames, [RIM[0], RIM[6], RIM[7]], light)
  run(m, frames, RIM.slice(0, 6), SOFFIT)
  run(m, frames, RIM.slice(5), light)
}
/** The curved edge of the gable from its foot to the top, `s` −1 left and 1 right, with the direction square to it. */
type Bend = { u: number; v: number; n: V2 }[]
function bend(s: -1 | 1, fine: boolean): Bend {
  // a smooth line through the measured points
  const dense: V2[] = []
  HOLLOW.forEach((b, i) => {
    const c = HOLLOW[i + 1]
    if (!c) return
    const a = HOLLOW[i - 1] ?? b,
      d = HOLLOW[i + 2] ?? c
    for (let k = 0; k < 8; k++) {
      const t = k / 8,
        f = (j: 0 | 1) =>
          0.5 *
          (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)
      dense.push([f(0), f(1)])
    }
  })
  const half = (v: number) => {
      const i = dense.findIndex(q => q[0] <= v)
      if (i < 1) return dense[0][1]
      const [a, b] = [dense[i - 1], dense[i]]
      return a[1] + ((b[1] - a[1]) * (a[0] - v)) / (a[0] - b[0])
    },
    at = fine
      ? [13.01, 13.065, 13.15, 13.27, 13.43, 13.65, 13.88, ...SEAMS, 14.56, 15.47, 16.38, 17.47].sort((a, b) => a - b)
      : [13.07, 13.4, 14.25, 15.6, 17.47],
    l: V2[] = [[s < 0 ? SHOULDER.u0 : SHOULDER.u1, SHOULDER.v], ...at.map((v): V2 => [M + s * half(v), v])],
    dir = (i: number): V2 => {
      const [a, b] = [l[i], l[i + 1]],
        k = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [(-(b[1] - a[1]) / k) * -s, ((b[0] - a[0]) / k) * -s]
    }
  return l.map((q, i) => {
    const a = dir(Math.max(0, i - 1)),
      b = dir(Math.min(l.length - 2, i)),
      k = 1 + a[0] * b[0] + a[1] * b[1]
    return { u: q[0], v: q[1], n: [(a[0] + b[0]) / k, (a[1] + b[1]) / k] }
  })
}
const along =
  (q: Bend[number], d = 0): Frame =>
  (o, h) =>
    F.at(q.u + q.n[0] * h, q.v + q.n[1] * h, o + d)

/** The cover of the curve: sheets of metal with seams between them, and a small difference between one sheet and the next. */
function hollowEdge(m: Mesh, s: -1 | 1, fine: boolean) {
  const l = bend(s, fine),
    { u, v } = l[0],
    LID: V2[] = [
      [0.14, -0.014],
      [0.14, 0.008],
      [-T - 0.006, 0.008],
      [-T - 0.006, -0.05],
    ],
    // it goes round the corner and back along the upright piece of wall
    corner: Frame = (o, h) => F.at(u + s * o * 1.15, v + h, o),
    end: Frame = (o, h) => F.at(u + s * o * 1.15, v + h, -T),
    line: Frame[] = [end, corner, ...l.slice(1).map(q => along(q))]
  rim(m, s < 0 ? line : line.reverse(), fine)
  // the cover
  const tip: Frame = (o, h) => F.at(u + s * 0.16, v + h, o),
    k = random(`sheets${s}`),
    lid: Frame[] = [tip, ...l.slice(1).map(q => along(q))]
  let first = 0
  for (let i = 1; i < lid.length; i++) {
    if (i + 1 < lid.length && !SEAMS.includes(l[i].v)) continue
    const part = lid.slice(first, i + 1)
    run(m, s < 0 ? part : part.reverse(), fine ? LID : LID.slice(1, 3), { ...ZINC, k: k.range(0.93, 1.07) })
    first = i
  }
  if (!fine) return
  m.face(
    (s < 0 ? LID : [...LID].reverse()).map(q => tip(q[0], q[1])),
    ZINC,
  )
  for (const q of l) {
    if (!SEAMS.includes(q.v)) continue
    const at =
      (t: number): Frame =>
      (o, h) =>
        F.at(q.u + q.n[0] * h - q.n[1] * t, q.v + q.n[1] * h + q.n[0] * t, o)
    run(
      m,
      [at(0.009), at(-0.009)],
      [
        [0.143, -0.012],
        [0.143, 0.017],
        [-T - 0.008, 0.017],
      ],
      { ...ZINC, k: 0.8 },
    )
    for (const e of [-1, 1]) {
      const f = at(e * -0.009),
        r = [f(0.143, 0), f(-T, 0), f(-T, 0.017), f(0.143, 0.017)]
      m.face(e > 0 ? r : r.reverse())
    }
  }
}

// ---- single stones -----------------------------------------------------------------------------------------
type Shades = readonly (readonly [share: number, tint: string])[]
/** Hardly two stones of this front have the same colour. Shares and colours after the spread of the stones in photo 6882. */
const MIXED: Shades = [
    [0.13, '#b9b0a0'],
    [0.15, '#b29f7d'],
    [0.12, '#a99271'],
    [0.09, '#9f8c72'],
    [0.05, '#978876'],
    [0.11, '#bbab91'],
  ],
  YELLOW: Shades = [
    [0.12, '#b9b0a0'],
    [0.21, '#b29f7b'],
    [0.2, '#a8916d'],
    [0.1, '#9d896c'],
    [0.05, '#978876'],
  ],
  PALER: Shades = [
    [0.15, '#b9b1a2'],
    [0.15, '#b3a68d'],
    [0.14, '#a39881'],
    [0.1, '#a69475'],
    [0.07, '#988d7f'],
  ]
type Box = readonly [u0: number, v0: number, u1: number, v1: number]
const minus = (a: Box, h: Box): Box[] =>
  a[0] >= h[2] || a[2] <= h[0] || a[1] >= h[3] || a[3] <= h[1]
    ? [a]
    : (
        [
          [a[0], a[1], h[0], a[3]],
          [h[2], a[1], a[2], a[3]],
          [Math.max(a[0], h[0]), a[1], Math.min(a[2], h[2]), h[1]],
          [Math.max(a[0], h[0]), h[3], Math.min(a[2], h[2]), a[3]],
        ] as Box[]
      ).filter(q => q[2] - q[0] > 0.02 && q[3] - q[1] > 0.02)
/** Colours single stones in the courses from k0 to k1, exactly on the joints that the texture `dressed` has at this scale. `holes` are the frames of the windows, `trim` cuts off what lies outside the wall. */
function stones(
  m: Mesh,
  k0: number,
  k1: number,
  base: Tint,
  list: Shades,
  holes: readonly Box[],
  trim?: (ring: V2[], v0: number, v1: number) => V2[],
) {
  const W = 6 * R
  for (let k = k0; k < k1; k++) {
    const c = COURSES[5 - (((k % 6) + 6) % 6)],
      cuts = [0, c[1], c[2], 1]
    for (let n = Math.floor(c[0]); (n - c[0]) * W < L; n++)
      for (let i = 0; i < 3; i++) {
        const [a, b] = [Math.max(0, (n + cuts[i] - c[0]) * W), Math.min(L, (n + cuts[i + 1] - c[0]) * W)]
        if (b - a < 0.03) continue
        let r = random(`no30-${k}/${n * 3 + i}`)(),
          tint = ''
        for (const [share, t] of list) if (!tint && (r -= share) < 0) tint = t
        if (!tint) continue
        let bits: Box[] = [[a, k * R, b, (k + 1) * R]]
        for (const h of holes) bits = bits.flatMap(q => minus(q, h))
        for (const q of bits) {
          const ring: V2[] = [
            [q[0], q[1]],
            [q[2], q[1]],
            [q[2], q[3]],
            [q[0], q[3]],
          ]
          sheet(m, trim ? trim(ring, k * R, (k + 1) * R) : ring, 0.003, { ...base, tint })
        }
      }
  }
}

// ---- windows -----------------------------------------------------------------------------------------------
/** Low rail in the reveal: thin uprights between two bars, with a small curl to both sides under the upper one. Origin: middle of the sill, on the face of the wall. */
function railOf(w: number, n: number): Part {
  const out = new Part(),
    m = out.m,
    d = -0.06,
    deep = 0.014,
    bar = (v0: number, v1: number) => {
      F.panel(m, -w / 2, v0, w / 2, v1, d)
      m.face([F.at(-w / 2, v0, d - deep), F.at(w / 2, v0, d - deep), F.at(w / 2, v0, d), F.at(-w / 2, v0, d)])
    }
  m.paint(IRON)
  bar(0.35, 0.37)
  bar(0.02, 0.036)
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * (w / (n + 0.55)),
      e = 0.0085
    F.panel(m, u - e, 0.036, u + e, 0.35, d - 0.002)
    for (const s of [-1, 1]) {
      const q = [
        F.at(u + s * e, 0.036, d - deep),
        F.at(u + s * e, 0.036, d - 0.002),
        F.at(u + s * e, 0.35, d - 0.002),
        F.at(u + s * e, 0.35, d - deep),
      ]
      m.face(s < 0 ? q : q.reverse())
      const c = [
        F.at(u + s * e, 0.351, d - 0.004),
        F.at(u + s * e, 0.314, d - 0.004),
        F.at(u + s * 0.022, 0.324, d - 0.004),
        F.at(u + s * 0.041, 0.351, d - 0.004),
      ]
      m.face(s < 0 ? c.reverse() : c)
    }
  }
  return out
}
/** An opening with a frame of smooth stone that lies flush in the wall. Origin: middle of the sill. */
type Opening = {
  w: number
  h: number
  side: number
  low: number
  top: number
  sashes: number
  bars: [number, number]
  rail?: Part
  seed: number
}
/** The white window itself, on the face of its frame: a broad frame with a high rail at the bottom, and panes that are all of one size.
 *  The glass is a little larger than the opening of the frame, which hides its own thin border. */
const LEAF = { side: 0.105, bottom: 0.19, top: 0.135, middle: 0.056, face: -0.205, glass: -0.238 }
function leaves(part: Part, o: Opening, look: WindowLook, seed: number) {
  const { side, bottom, top, middle, face, glass } = LEAF,
    m = part.m,
    [a, b, c, d] = [o.w / 2 - side, bottom, o.h - top, o.w / 2],
    at = (l: V2[], z = face) => l.map(q => F.at(q[0], q[1], z)),
    hole = square(-a, b, a, c),
    under = 0.013 // half a glazing bar
  m.paint({ mat: 'paint', tint: FRAME })
  m.face(at(square(-d, 0, d, o.h)), undefined, [at(hole)])
  hole.forEach((q, i) => m.face([...at([q, hole[(i + 1) % 4]]), ...at([hole[(i + 1) % 4], q], glass)]))
  if (o.sashes > 1) {
    F.panel(m, -middle, b, middle, c, face + 0.004)
    for (const s of [-1, 1]) {
      const q = [
        F.at(s * middle, b, glass),
        F.at(s * middle, c, glass),
        F.at(s * middle, c, face + 0.004),
        F.at(s * middle, b, face + 0.004),
      ]
      m.face(s > 0 ? q : q.reverse())
    }
  }
  const e = o.sashes > 1 ? middle : under
  part.panes.add(F, -a - e, b - under, a + e, c + under, glass, { ...look, w: 2 * (a + e), h: c - b + 2 * under, fw: under }, seed)
}
function windowIn(o: Opening, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    { w, h, side, low, top } = o,
    deep = 0.225,
    look: WindowLook = { w, h, sill: 0, sashes: o.sashes, transom: 0, bars: o.bars, frame: FRAME, fw: 0.1, deep, arch: 0, room: 'office' },
    ring: V2[] = [
      [-w / 2 - side, -low],
      [w / 2 + side, -low],
      [w / 2 + side, h + top],
      [-w / 2 - side, h + top],
    ],
    hole: V2[] = [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      [-w / 2, h],
    ]
  if (!fine) {
    part.panes.add(F, -w / 2, 0, w / 2, h, 0.03, look, 0.5)
    return { part, ring }
  }
  m.face(
    ring.map(q => F.at(...q)),
    SMOOTH,
    [hole.map(q => F.at(...q))],
  )
  hole.forEach((q, i) => m.face([F.at(...q), F.at(...hole[(i + 1) % 4]), F.at(...hole[(i + 1) % 4], -deep), F.at(...q, -deep)], SMOOTH))
  leaves(part, o, look, random(`30w${o.seed}`)())
  if (o.rail) part.on(F, o.rail, 0, 0)
  part.stain('sill', F, -w / 2 - side, -low - 0.5, w / 2 + side, -low, 0.22)
  return { part, ring }
}

// ---- piers and arches --------------------------------------------------------------------------------------
/** A pier from the pavement to the springers: a front face from a to b, and on its free sides the moulding of the arches. */
function pier(out: Part, a: number, b: number, fine: boolean) {
  const free = [a > 0, b < L],
    w = EDGE[EDGE.length - 1][0],
    [x0, x1] = [free[0] ? a - w : a, free[1] ? b + w : b],
    m = out.m,
    c = (x0 + x1) / 2
  box(out.hit, [c, UNDER / 2, -0.25], x1 - x0, UNDER, SPRING + 0.25, 0, 'plain')
  if (!fine) return box(m, [c, UNDER / 2, -0.25], x1 - x0, UNDER, SPRING + 0.25, 0, PIER)
  const side = (u: number, s: -1 | 1): V2[] => FORM.map(q => [u + s * q[0], q[1]]),
    right: V2[] = free[1]
      ? side(b, 1)
      : [
          [b, 0],
          [b, UNDER],
        ],
    left: V2[] = free[0]
      ? side(a, -1)
      : [
          [a, 0],
          [a, UNDER],
        ],
    plan: V2[] = [...right, ...left.reverse()],
    r = random(`pier30${a}`),
    wall = (v0: number, v1: number, p: Paint) => {
      m.paint(p)
      plan.forEach((q, i) => {
        const e = plan[(i + 1) % plan.length]
        m.face([
          [...q, v0],
          [...e, v0],
          [...e, v1],
          [...q, v1],
        ])
      })
    }
  // two blocks with a dark joint between them, on a foot that stands out a little
  wall(0.06, 1.087, { ...PIER, k: r.range(0.92, 1.06) })
  wall(1.087, 1.093, { ...PIER, k: 0.55 })
  wall(1.093, SPRING - 0.007, { ...PIER, k: r.range(0.94, 1.08) })
  wall(SPRING - 0.007, SPRING, { ...PIER, k: 0.6 })
  box(m, [c, UNDER / 2, -0.25], x1 - x0 + (free[0] && free[1] ? 0.03 : 0), UNDER + 0.04, 0.315, 0, { ...PIER, k: 0.8 })
}
/** The moulding round an arch, through the whole wall and out again on the side of the passage. */
function archOf(m: Mesh, a: Arch, seed: string) {
  const r = random(seed),
    rows = FORM.map(q => lineOf({ ...a, u0: a.u0 + q[0], u1: a.u1 - q[0] }, PIECES).map(e => F.at(e[0], e[1], -q[1]))),
    shade = [-JOINTS[1], -JOINTS[0], JOINTS[0], JOINTS[1], 91].map(to => [to, r.range(0.93, 1.05)])
  for (let j = 0; j < PIECES; j++) {
    const w = (j + 0.5) * PIECE - 90
    m.paint({ ...RING, k: shade.find(q => w < q[0])![1] })
    for (let k = 0; k + 1 < rows.length; k++) m.face([rows[k][j], rows[k + 1][j], rows[k + 1][j + 1], rows[k][j + 1]])
  }
}
/** The stones of the arches. They lie flush in the wall, so these are thin sheets on it; the mortar between them is paler than they are. */
function voussoirs(m: Mesh) {
  const d = 0.006,
    gap = 0.15, // degrees
    [j0, j1] = JOINTS,
    r = random('voussoirs30')
  for (const a of ARCHES) {
    for (const [from, to] of [
      [-j1, -j0],
      [-j0, j0],
      [j0, j1],
    ]) {
      m.paint({ ...RING, k: r.range(0.94, 1.07) })
      const l = angles(from + gap, to - gap)
      for (let i = 0; i + 1 < l.length; i++)
        m.face([inner(a, l[i]), inner(a, l[i + 1]), outer(a, l[i + 1]), outer(a, l[i])].map(q => F.at(...q, d)))
    }
    for (const w of [-j1, -j0, j0, j1])
      sheet(m, [inner(a, w - 0.3), inner(a, w + 0.3), outer(a, w + 0.3), outer(a, w - 0.3)], d - 0.0025, MORTAR)
  }
  // one block reaches from the foot of an arch to the foot of the next, and a pale stone fills the corner above it
  for (let i = 0; i <= ARCHES.length; i++) {
    const [a, b] = [ARCHES[i - 1], ARCHES[i]],
      up = (s: number, w: number) => 90 * s - s * w,
      foot = angles(up(-1, 0), -j1 - gap),
      right = b
        ? [...foot.map(w => inner(b, w)), outer(b, -j1 - gap)]
        : ([
            [L, SPRING],
            [L, outer(a, j1 + gap)[1]],
          ] as V2[]),
      left = a
        ? [outer(a, j1 + gap), ...foot.map(w => inner(a, -w)).reverse()]
        : ([
            [0, outer(b, -j1 - gap)[1]],
            [0, SPRING],
          ] as V2[]),
      k = 9 * R, // the ninth joint
      top = (Math.acos((k - SPRING) / (OUTER - 0.03)) * 180) / Math.PI,
      arc = [62, 53, 44, top]
    sheet(m, [...right, ...left], d, { ...SPRINGER, k: r.range(0.95, 1.07) })
    const field: V2[] = [
      ...(b
        ? arc.map(w => outer(b, -w, OUTER - 0.03))
        : ([
            [L, 2.5],
            [L, k],
          ] as V2[])),
      ...(a
        ? [...arc].reverse().map(w => outer(a, w, OUTER - 0.03))
        : ([
            [0, k],
            [0, 2.5],
          ] as V2[])),
    ]
    sheet(m, field, 0.003, { ...SPANDREL, k: r.range(0.97, 1.05) })
    F.panel(m, a ? outer(a, top, OUTER - 0.03)[0] : 0, k - 0.006, b ? outer(b, -top, OUTER - 0.03)[0] : L, k + 0.006, 0.005, MORTAR)
  }
}
/** The front seen from the passage: plastered down to a level line, but the piers below it and a narrow band round each arch are bare
 *  stone. All of it is one sheet: pieces that share their edges leave no slit for the light. */
function innerSide(m: Mesh, plaster: Mesh) {
  const r = random('inside30'),
    band = (a: Arch) => (a.u1 - a.u0) / 2 + 0.085,
    /** Angle where the outer edge of the band meets the level line. */ up = (a: Arch) =>
      (Math.acos((LINE - SPRING) / band(a)) * 180) / Math.PI,
    face = (ring: readonly V2[], p: Paint, to = m) => to.face(ring.map(q => F.at(q[0], q[1], -UNDER)).reverse(), p),
    rim = ARCHES.map(a => angles(-up(a), up(a)))
  face([[0, LINE], ...ARCHES.flatMap((a, i) => rim[i].map(w => outer(a, w, band(a)))), [L, LINE], [L, TOP], [0, TOP]], WHITE, plaster)
  for (let i = 0; i <= ARCHES.length; i++) {
    const [a, b] = [ARCHES[i - 1], ARCHES[i]],
      foot = (q: Arch) => angles(-90, -up(q)),
      right: V2[] = b
        ? [...foot(b).map(w => inner(b, w)), outer(b, -up(b), band(b))]
        : [
            [L, SPRING],
            [L, LINE],
          ],
      left: V2[] = a
        ? [
            outer(a, up(a), band(a)),
            ...foot(a)
              .map(w => inner(a, -w))
              .reverse(),
          ]
        : [
            [0, LINE],
            [0, SPRING],
          ]
    face([...right, ...left], { ...PIER, k: r.range(0.94, 1.02) })
  }
  ARCHES.forEach((a, i) => {
    const tone = [r.range(0.9, 1), r.range(0.95, 1.05), r.range(0.9, 1)]
    for (let j = 0; j + 1 < rim[i].length; j++) {
      const [w, x] = [rim[i][j], rim[i][j + 1]],
        at = (w + x) / 2
      face([inner(a, w), inner(a, x), outer(a, x, band(a)), outer(a, w, band(a))], {
        ...RING,
        k: tone[at < -JOINTS[0] ? 0 : at < JOINTS[0] ? 1 : 2],
      })
    }
  })
}

// ---- the pediment -----------------------------------------------------------------------------------------
function pediment(out: Part, fine: boolean) {
  const { u0, u1, v0, v1, d, back: b } = HEAD,
    m = out.m,
    o = 0.141,
    [tip0, tip1]: V2[] = [
      [u0 - o, v1],
      [u1 + o + 0.02, v1],
    ],
    [pu, pv] = PEAK,
    rise = (q: V2) => {
      const l = Math.hypot(pu - q[0], pv - q[1])
      return [(pu - q[0]) / l, (pv - q[1]) / l] as V2
    },
    [r0, r1] = [rise(tip0), rise(tip1)],
    field: V2[] = [
      [u0, v0],
      [u1, v0],
      [u1, v1 - 0.02],
      [pu, pv - 0.04],
      [u0, v1 - 0.02],
    ]
  sheet(m, field, d, FRIEZE)
  m.face(
    [...field].reverse().map(q => F.at(q[0], q[1], -b)),
    FRIEZE,
  )
  m.face([F.at(u0, v0, -b), F.at(u0, v0, d), F.at(u0, v1, d), F.at(u0, v1, -b)], FRIEZE)
  m.face([F.at(u1, v0, d), F.at(u1, v0, -b), F.at(u1, v1, -b), F.at(u1, v1, d)], FRIEZE)
  m.face([F.at(u0, v0, -b), F.at(u1, v0, -b), F.at(u1, v0, d), F.at(u0, v0, d)], SOFFIT)
  // the cornice goes round three sides, and up over the slopes
  const turn =
      (u: number, s: number, y?: number): Frame =>
      (q, h) =>
        F.at(u + s * q * (o / 0.135), v1 + h, y ?? d + q),
    slope: Bend = [
      { u: tip0[0], v: v1, n: [-r0[1], r0[0]] },
      { u: pu, v: pv, n: [0, 2 / (r0[0] - r1[0])] },
      { u: tip1[0], v: v1, n: [-r1[1] * -1, -r1[0]] },
    ]
  rim(m, [turn(u0, -1, -b - 0.075), turn(u0, -1), turn(u1, 1), turn(u1, 1, -b - 0.075)], fine)
  if (fine) {
    // the wall below is thicker than this block, and a strip of metal covers its top
    m.face(
      [
        F.at(u0 - 0.04, v0 + 0.012, -T - 0.006),
        F.at(u0 - 0.04, v0 + 0.012, -b),
        F.at(u1 + 0.04, v0 + 0.012, -b),
        F.at(u1 + 0.04, v0 + 0.012, -T - 0.006),
      ],
      LEAD,
    )
    m.face([F.at(tip0[0], v1, d + 0.135), F.at(tip1[0], v1, d + 0.135), F.at(tip1[0], v1 + 0.01, d), F.at(tip0[0], v1 + 0.01, d)], FILLET)
    m.face(
      [
        F.at(u0 - o, v1 - 0.056, -b - 0.075),
        F.at(u1 + o, v1 - 0.056, -b - 0.075),
        F.at(u1 + o, v1, -b - 0.075),
        F.at(u0 - o, v1, -b - 0.075),
      ].reverse(),
      FILLET,
    )
  }
  rim(
    m,
    slope.map(q => along(q, d + 0.002)),
    fine,
  )
  // a thin sheet of metal covers it
  const cover = slope.map((q, i): Bend[number] => (i === 1 ? q : { ...q, u: q.u + (i ? 0.014 : -0.014), v: q.v - 0.007 })),
    lid: V2[] = [
      [0.29, -0.01],
      [0.29, 0.016],
      [-0.325, 0.016],
      [-0.325, -0.05],
    ]
  run(
    m,
    cover.map(q => along(q)),
    fine ? lid : lid.slice(1, 3),
    LEAD,
  )
  if (fine)
    for (const e of [0, 2]) {
      const c = [
        [0.29, -0.01],
        [0.29, 0.016],
        [-0.325, 0.016],
        [-0.325, -0.01],
      ].map(q => along(cover[e])(q[0], q[1]))
      m.face(e ? c.reverse() : c, LEAD)
    }
}

// ---- the kneelers -----------------------------------------------------------------------------------------
/** The ends of the front carry a piece of the cornice, which turns back at both sides. */
function kneeler(m: Mesh, s: -1 | 1, fine: boolean) {
  const v = KNEELER,
    k = 0.15 / 0.135,
    [a, b] = s < 0 ? [0, 0.44] : [8.365, L], // where the wall below it ends
    [ka, kb] = s < 0 ? [0.1 / 0.135, k] : [k, 0.195 / 0.135],
    at =
      (u: number, by: number, d?: number): Frame =>
      (o, h) =>
        F.at(u + by * o, v + h, d ?? o * k),
    line = s < 0 ? [at(a, -ka, -T), at(a, -ka), at(b, kb), at(b, kb, 0)] : [at(a, -ka, 0), at(a, -ka), at(b, kb), at(b, kb, -T)],
    [x0, x1] = [a - ka * 0.135, b + kb * 0.135]
  rim(m, line, fine)
  m.face([F.at(x0, v, 0.15), F.at(x1, v, 0.15), F.at(x1, v, -T), F.at(x0, v, -T)], { ...ZINC, k: 0.95 })
  if (fine) m.face([F.at(x0, v - 0.056, -T), F.at(x1, v - 0.056, -T), F.at(x1, v, -T), F.at(x0, v, -T)].reverse(), FILLET)
}

// ---- the passage and the shop -------------------------------------------------------------------------------
/** Shop front as it was in 2014, read in the night photo at its depth. The right end is hidden in every photo. */
const PANES: V2[] = [
    [1.52, 3.63],
    [5.87, 7.86],
  ],
  DOOR: V2 = [3.755, 5.65],
  POSTS: V2[] = [
    [1.41, 1.52],
    [3.63, 3.755],
    [5.65, 5.87],
    [7.86, 8.06],
  ],
  SILL = 0.3,
  PANE = 2.43,
  LINTEL = 2.53,
  /** Where the rooms begin. */ ROOM = D + 0.17,
  /** The pavement right before the shops, which rises towards the middle: [u, height]. */ PAVED: V2[] = [
    [0, 0.031],
    [2.45, 0.055],
    [4.6, 0.067],
    [7.2, 0.054],
    [L, 0.048],
  ],
  paved = (u: number) => {
    const i = Math.max(
        1,
        PAVED.findIndex(q => q[0] >= u),
      ),
      [a, b] = [PAVED[i - 1], PAVED[i]]
    return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])
  }
/** Ceiling of the passage. */
function hallOf(out: Part) {
  const sky = (z: number, y0 = 0, y1 = D): V3[] => [
    [0, y0, z],
    [0, y1, z],
    [L, y1, z],
    [L, y0, z],
  ]
  out.m.face(sky(TOP), WHITE)
  out.hit.face(sky(TOP))
  // two hidden skins above it keep the sun from shining through the edge between ceiling and shops
  for (const e of [0.12, 0.32]) out.m.face(sky(TOP + e, 0.05, D + 0.4), WHITE)
}
/** Half of the arch across the passage at a party wall, the neighbour builds the other one. It springs from the wall of the
 *  shops, nearly without a pier before it, and is a half circle (photo DSC4119). At its other end a block of stone, up to `foot`, may carry it. */
function crossArch(m: Mesh, s: 0 | 1, y0: number, y1: number, spring: number, foot = spring) {
  const k = 0.17,
    f = s ? new Face([L - k, D, 0], [-1, 0, 0]) : new Face([k, 0, 0], [1, 0, 0]),
    // the wall over it ends at the inner side of the front: further out it would show in the last arch, whose pier is narrow
    [w0, w1] = s ? [0, D - UNDER] : [UNDER, D],
    [a, b] = s ? [D - y1, D - y0] : [y0, y1],
    l = lineOf({ u0: a, u1: b, spring }, 14), // as many pieces as the neighbours' halves have
    [x0, x1] = s ? [L - k, L] : [0, k],
    on = (q: V2) => f.at(q[0], q[1])
  let n = l.length // so many corners belong to the plaster
  if (foot > spring) {
    const i = l.findLastIndex(q => q[1] > foot),
      [p, q] = [l[i], l[i + 1]]
    l.splice(i + 1, 0, [p[0] + ((q[0] - p[0]) * (p[1] - foot)) / (p[1] - q[1]), foot])
    n = i + 2
    m.face([...l.slice(n - 1), [w1, spring] as V2, [w1, foot] as V2].map(on), { ...PIER, k: 0.82 })
  }
  m.face([[w0, spring] as V2, ...l.slice(0, n), [w1, foot] as V2, [w1, TOP] as V2, [w0, TOP] as V2].map(on), WHITE)
  for (let i = 0; i + 1 < l.length; i++)
    m.face([on(l[i]), f.at(...l[i], -k), f.at(...l[i + 1], -k), on(l[i + 1])], i < n - 1 ? WHITE : { ...PIER, k: 0.86 })
  m.face(
    [F.at(x0, spring, -y0), F.at(x1, spring, -y0), F.at(x1, spring, -UNDER), F.at(x0, spring, -UNDER)],
    foot > spring ? { ...PIER, k: 0.7 } : WHITE,
  )
  F.block(m, x0, -0.25, x1, spring, -D, -y1, WHITE)
}
function shopFront(out: Part) {
  const m = out.m,
    front = -D,
    wood = front - 0.08, // it stands back a little in the opening of the wall
    red = (k = 1, turn = false): Paint => ({ mat: 'paint', tint: RED, k, turn }),
    ends: V2 = [0.17, POSTS[3][1]],
    pane = (ring: V2[], d: number) =>
      out.clear.face(
        ring.map(q => F.at(q[0], q[1], d)),
        'plain',
      )
  sheet(
    m,
    [
      [0, -0.25],
      [ends[0], -0.25],
      [ends[0], LINTEL],
      [ends[1], LINTEL],
      [ends[1], -0.25],
      [L, -0.25],
      [L, TOP],
      [0, TOP],
    ],
    front,
    WHITE,
  )
  out.hit.face([F.at(0, -0.25, front), F.at(L, -0.25, front), F.at(L, TOP, front), F.at(0, TOP, front)])
  reveal(m, square(ends[0], -0.25, ends[1], LINTEL), 0.1 - front, WHITE, front)
  // posts and rails
  const r = random('front30')
  for (const [a, b] of POSTS) F.panel(m, a, 0.1, b, PANE, wood, red(r.range(0.94, 1.05)))
  F.block(m, ends[0], PANE, ends[1], LINTEL, wood - 0.001, wood + 0.012, red(1, true))
  F.block(m, POSTS[0][0], -0.2, ends[1], 0.1, wood - 0.1, front + 0.02, STEP)
  for (const [a, b] of PANES) {
    const hole = square(a, SILL, b, PANE),
      e = 0.022,
      small = square(a + e, SILL + e, b - e, PANE - e)
    F.panel(m, a, 0.1, b, SILL, wood - 0.004, red(0.95, true))
    reveal(m, hole, ROOM, red(0.85), wood)
    // a thin bead holds the glass
    m.face(
      hole.map(q => F.at(q[0], q[1], wood - 0.03)),
      red(1.04),
      [small.map(q => F.at(q[0], q[1], wood - 0.03))],
    )
    pane(small, wood - 0.034)
  }
  // the double door: two leaves with one big pane each
  const leaf = wood - 0.035,
    mid = (DOOR[0] + DOOR[1]) / 2
  reveal(m, square(DOOR[0], 0.1, DOOR[1], PANE), ROOM, red(0.8), wood)
  for (const [a, b] of [
    [DOOR[0], mid - 0.003],
    [mid + 0.003, DOOR[1]],
  ]) {
    const hole = square(a + 0.12, SILL, b - 0.12, 2.28)
    m.face(
      square(a, 0.108, b, PANE - 0.005).map(q => F.at(q[0], q[1], leaf)),
      red(r.range(0.96, 1.06)),
      [hole.map(q => F.at(q[0], q[1], leaf))],
    )
    reveal(m, hole, 0.045 - leaf, red(0.85), leaf)
    pane(hole, leaf - 0.025)
  }
  F.panel(m, DOOR[0], 0.1, DOOR[1], 0.11, leaf - 0.004, red(0.4))
  F.panel(m, mid - 0.01, 0.1, mid + 0.01, PANE, leaf - 0.004, red(0.4))
  for (const u of [mid - 0.063, mid + 0.075])
    tube(m, [F.at(u, 1.05, leaf), F.at(u, 1.065, leaf + 0.055), F.at(u, 1.405, leaf + 0.055), F.at(u, 1.42, leaf)], 0.011, 6, STEEL)
  // the door to the upper floors: a smooth sheet of grey metal with a plate of bells and a lock, and a light strip beside it
  F.panel(m, ends[0], -0.1, 1.33, PANE, wood, GREY)
  F.panel(m, 0.414, 0.05, 1.328, 2.41, wood + 0.002, { ...GREY, k: 0.35 })
  F.panel(m, 0.42, 0.056, 1.322, 2.404, wood + 0.004, { ...GREY, k: 1.03 })
  F.block(m, 0.8, 1.28, 0.92, 1.58, wood, wood + 0.014, STEEL)
  for (const v of [1.33, 1.43, 1.53]) F.panel(m, 0.851, v - 0.009, 0.869, v + 0.009, wood + 0.016, { ...GREY, k: 0.3 })
  F.panel(m, 0.8, 0.69, 0.92, 0.8, wood + 0.006, { ...GREY, k: 0.9 })
  F.panel(m, 0.854, 0.736, 0.866, 0.748, wood + 0.008, { ...GREY, k: 0.3 })
  F.block(m, 1.33, -0.1, 1.41, LINTEL, wood, front + 0.01, { mat: 'paint', tint: '#d5d2c9' })
  // who works on the upper floors: a flat box with small print on the wall under the cross arch
  const box0 = 0.02 - D
  F.block(m, -0.14, 1.07, 0.14, 1.83, box0, box0 + 0.024, { mat: 'paint', tint: '#8d8d88' })
  F.panel(m, -0.13, 1.08, 0.13, 1.25, box0 + 0.026, { mat: 'paint', tint: '#4a4340' })
  out.signs.push({
    text: 'AUFGANG 30\n \n3. STOCK\nATELIER\n \n2. STOCK\nKANZLEI\n \n1. STOCK\nSCHNEIDEREI',
    at: F.at(0, 1.535, box0 + 0.027),
    bearing: 180,
    w: 0.262,
    h: 0.57,
    kind: 'plate',
    fg: '#5d574e',
    bg: '#cfc7b4',
  })
  // iron grids over the light wells of the cellar
  for (const [a, b, w] of [
    [0.78, 1.12, 0.2],
    [1.85, 2.65, 0.27],
    [6.76, 7.9, 0.27],
  ]) {
    const y = D - 0.025,
      n = Math.round(w / 0.022),
      flat = (y0: number, y1: number, h: number, p: Paint) =>
        m.face(
          [
            [a, y0, paved(a) + h],
            [b, y0, paved(b) + h],
            [b, y1, paved(b) + h],
            [a, y1, paved(a) + h],
          ],
          p,
        )
    flat(y - w, y, 0.006, { mat: 'stone', tint: '#2a2927' })
    for (let i = 0; i <= n; i++) flat(y - w + (i * w) / n - 0.004, y - w + (i * w) / n + 0.004, 0.009, { mat: 'paint', tint: '#77746d' })
  }
}
/** Two rooms behind the glass: the survey has a party wall in the middle of the house, which the kit builds with the right half. */
function rooms(out: Part) {
  const [a, b, y] = [4.04, 4.18, 3.5], // faces and front end of the wall between them, which hide that one
    [c, z] = [4.4, 3.85], // further back it gets thicker, because the kit's wall has windows with deep frames
    fit: { bays: Bay[]; seed: number }[] = [
      {
        bays: [
          { u0: PANES[0][0], u1: PANES[0][1], kind: 'glass', v0: SILL },
          { u0: a - 0.2, u1: a - 0.12, kind: 'door' },
        ],
        seed: 30,
      },
      {
        bays: [
          { u0: b + 0.12, u1: 5.6, kind: 'door' },
          { u0: PANES[1][0], u1: PANES[1][1], kind: 'glass', v0: SILL },
        ],
        seed: 31,
      },
    ],
    high = 3
  for (const { bays, seed } of fit) {
    const shell = new Part()
    shop(shell, { L, D, top: TOP, goods: 'mode', seed, wall: WHITE, bays }, true)
    // only the furnished room is wanted, and its wall to the other room has to stand behind the door
    const { part, at } = shell.uses[0],
      m = part.m
    for (let i = 0; i < m.verts; i++) {
      const k = i * 3,
        left = Math.abs(m.pos[k] - a) < 0.002
      if (Math.abs(m.nor[i * 4]) < 120 || (!left && Math.abs(m.pos[k] - b) > 0.002)) continue
      if (m.pos[k + 1] < D + 0.2) m.pos[k + 1] = left ? y : z
      if (!left) m.pos[k] = c
    }
    out.put(part, at)
  }
  const gap = new Part(),
    g = gap.m
  g.face(
    [
      [a, y, 0],
      [b, y, 0],
      [b, y, high],
      [a, y, high],
    ],
    { mat: 'paint', tint: '#a5825a' },
  )
  g.paint({ mat: 'plaster', tint: '#d9d3c6' })
  g.face([
    [b, y, 0],
    [b, z, 0],
    [b, z, high],
    [b, y, high],
  ])
  g.face([
    [b, z, 0],
    [c, z, 0],
    [c, z, high],
    [b, z, high],
  ])
  g.face(
    [
      [a, D + 0.1, 0.01],
      [b, D + 0.1, 0.01],
      [b, y, 0.01],
      [a, y, 0.01],
    ],
    { mat: 'paint', tint: '#8d7356' },
  )
  g.face(
    [
      [a, y, high],
      [b, y, high],
      [b, D + 0.1, high],
      [a, D + 0.1, high],
    ],
    { mat: 'plaster', tint: '#dedbd3' },
  )
  out.put(shine(gap), [0, 0, 0.1])
  // hidden skins above and behind keep the sun from shining through the edges of the rooms
  const [x0, x1, y0, y1] = [PANES[0][0] - 0.12, PANES[1][1] + 0.12, D + 0.06, D + 3.6],
    skin: Paint = { mat: 'plaster', tint: '#8a857b' }
  for (const e of [0.2, 0.4])
    out.m.face(
      [
        [x0 - e, y1 + e, high + e],
        [x1 + e, y1 + e, high + e],
        [x1 + e, y0, high + e],
        [x0 - e, y0, high + e],
      ],
      skin,
    )
  out.m.face(
    [
      [x0 - 0.2, y1 + 0.2, 0],
      [x0 - 0.2, y1 + 0.2, high + 0.4],
      [x1 + 0.2, y1 + 0.2, high + 0.4],
      [x1 + 0.2, y1 + 0.2, 0],
    ],
    skin,
  )
}

// ---- the roof ------------------------------------------------------------------------------------------------
/** One saddle over both halves of the house, as on the aerial picture: its ridge runs straight back on the axis of the gable, 16.97 m
 *  high after the skyline in photo 6882. In the survey the right half is a building of its own with a ridge 1.4 m lower, which the
 *  kit builds. So the right slope is a lid over it, with a bend where that ridge would look through. */
const RIDGE: V2 = [4.5, 16.72],
  EAVE = 11.22,
  /** Where the front piece ends, and the house. */ Y: V2 = [3.56, 19.6],
  TILES = 0.13
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    [u, z] = RIDGE,
    [y0, y1] = Y,
    right: V2 = [8.88, 11.12],
    on = (x: number) => z + TILES - ((x - u) * (z - right[1])) / (right[0] - u),
    lines: [V3, V3][] = [
      [
        [u, y0, z + TILES],
        [u, y1, z + TILES],
      ],
      [
        [5.14, y0, on(5.14)],
        [5.9, y1, 15.74],
      ],
      [
        [8.92, y0, on(8.92)],
        [9.66, y1, 11.25],
      ],
    ]
  roof(
    out,
    {
      left: [
        [0, T, EAVE],
        [0, y0, EAVE],
      ],
      ridge: [
        [u, T, z],
        [u, y0, z],
      ],
      right: [
        [L, T, 10.55],
        [right[0], y0, right[1]],
      ],
      tile: TILE,
      back: WALL,
    },
    fine,
  )
  // beside the left shoulder one looks at the front end of the roof
  m.face(
    [
      [0, T + 0.004, EAVE - 0.1],
      [0.55, T + 0.004, EAVE - 0.1],
      [0.55, T + 0.004, EAVE + 0.79],
      [0, T + 0.004, EAVE + 0.12],
    ],
    WALL,
  )
  for (let i = 0; i < 2; i++) m.face([lines[i][0], lines[i + 1][0], lines[i + 1][1], lines[i][1]], TILE)
  m.face([[9.66, y1, 11.2], [4.25, y1, 11.2], [4.25, y1, 16.5], lines[0][1], lines[1][1]], WALL)
  if (!fine) return
  tube(
    m,
    [
      [u, y0, z + TILES + 0.015],
      [u, y1, z + TILES + 0.015],
    ],
    0.1,
    6,
    { ...(TILE as { mat: 'roof-tile'; tint: string }), k: 0.88 },
  )
  // four small windows in the right slope and a chimney on the left one
  const at = (x: number, y: number, h: number): V3 => {
      const t = (y - y0) / (y1 - y0),
        [b, e] = [lines[1], lines[2]].map(l => [l[0][0] + (l[1][0] - l[0][0]) * t, l[0][2] + (l[1][2] - l[0][2]) * t])
      return [x, y, b[1] + ((e[1] - b[1]) * (x - b[0])) / (e[0] - b[0]) + h]
    },
    lid = (x: number, y: number, w: number, l: number, h: number, p: Paint) =>
      m.face([at(x - w, y - l, h), at(x + w, y - l, h), at(x + w, y + l, h), at(x - w, y + l, h)], p)
  for (const y of [4.1, 7.9, 11.9, 15.35]) {
    lid(5.97, y, 0.22, 0.33, 0.06, ZINC)
    lid(5.97, y, 0.17, 0.27, 0.07, { mat: 'lacquer', tint: '#3c464d' })
  }
  box(m, [2.9, 9.4, 14.2], 0.75, 0.9, 3, 0, { mat: 'plaster', tint: '#b9b2a4' })
  box(m, [2.9, 9.4, 17.2], 0.85, 1, 0.1, 0, { mat: 'concrete', tint: '#8f8a80' }, true)
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m

  // ---- the passage and the shop
  const hall = new Part()
  hall.m.wear = 0.3 // white and clean
  if (!fine) passage(hall, { L, arches: ARCHES, t: UNDER, D, top: TOP, inner: WHITE }, false)
  else {
    hallOf(hall)
    innerSide(m, hall.m)
    // both have exactly the shape of the neighbours' halves, up to 10 cm off the photo: a step between the halves would show the sky
    crossArch(hall.m, 0, 0.62, 3.18, 2.286)
    crossArch(hall.m, 1, 0.62, 3.1, 2.13, 2.53)
  }
  out.put(hall, [0, 0, 0])
  const laden = new Part()
  if (fine) {
    shopFront(laden)
    rooms(laden)
  } else {
    const glass = PANES.map((q): Bay => ({ u0: q[0], u1: q[1], kind: 'glass', v0: SILL, v1: PANE }))
    shop(
      laden,
      {
        L,
        D,
        top: TOP,
        goods: 'mode',
        seed: 30,
        wall: WHITE,
        frame: RED,
        bays: [glass[0], { u0: DOOR[0], u1: DOOR[1], kind: 'door', v1: PANE }, glass[1]],
      },
      false,
    )
  }
  out.put(laden, [0, 0, 0])

  // ---- piers and arches
  const ends = [0, ...ARCHES.flatMap(a => [a.u0, a.u1]), L]
  for (let i = 0; i < ends.length; i += 2) pier(out, ends[i], ends[i + 1], fine)
  if (fine) {
    ARCHES.forEach((a, i) => archOf(m, a, `arch30${i}`))
    voussoirs(m)
  }

  // ---- the wall. The gable begins on the joint above the second row of windows
  const side = { side: 0.085, low: 0.087, top: 0.083 },
    rail = railOf(1.106, 11),
    first = windowIn({ w: 1.106, h: 2.19, ...side, sashes: 2, bars: [2, 7], rail, seed: 1 }, fine),
    second = windowIn({ w: 1.106, h: 2.12, ...side, sashes: 2, bars: [2, 7], rail, seed: 2 }, fine),
    third = windowIn({ w: 1.1, h: 1.857, ...side, sashes: 2, bars: [2, 6], rail, seed: 3 }, fine),
    last = windowIn({ w: 0.603, h: 0.764, side: 0.08, low: 0.083, top: 0.073, sashes: 1, bars: [2, 2], seed: 4 }, fine),
    axes = [1.812, 3.5425, 5.2715, 6.98],
    low: Spot[] = axes.flatMap((u): Spot[] => [
      { u, v: 4.693, win: first },
      { u, v: 7.997, win: second },
    ]),
    high: Spot[] = [
      { u: 3.53, v: 11.043, win: third },
      { u: 5.2465, v: 11.043, win: third },
      { u: 4.372, v: 14.163, win: last },
    ],
    joint = 31 * R,
    // the outline of the gable lies a little inside its cover
    edge = (s: -1 | 1): V2[] =>
      bend(s, fine)
        .slice(1)
        .map((q): V2 => [q.u - q.n[0] * 0.012, q.v - q.n[1] * 0.012]),
    foot = (s: -1 | 1): V2[] => {
      const u = s < 0 ? SHOULDER.u0 : SHOULDER.u1
      return [
        [s < 0 ? 0 : L, KNEELER - 0.03],
        [u, KNEELER - 0.03],
        [u, SHOULDER.v - 0.012],
      ]
    },
    sky: V2[] = [...foot(1), ...edge(1), ...[...foot(-1), ...edge(-1)].reverse()]
  front(
    out,
    fine
      ? openings([
          [L, joint],
          [0, joint],
        ])
      : frontRing(
          L,
          ARCHES,
          [
            [L, joint],
            [0, joint],
          ],
          false,
        ),
    WALL,
    low,
    fine,
  )
  front(out, [[0, joint], [L, joint], ...sky], GABLE, high, fine)
  back(m, [[0, 10], [L, 10], ...sky], T, GABLE)
  // its ends: the left one stands a hand's breadth before the front of No 29
  const flank = (u: number, v0: number, v1: number, to: -1 | 1) => {
    const q = [F.at(u, v0, -T), F.at(u, v0, 0), F.at(u, v1, 0), F.at(u, v1, -T)]
    m.face(to < 0 ? q : q.reverse(), WALL)
  }
  flank(0, SPRING, KNEELER - 0.03, -1)
  flank(L, 10, KNEELER - 0.03, 1)
  flank(SHOULDER.u0, KNEELER - 0.03, SHOULDER.v - 0.012, -1)
  flank(SHOULDER.u1, KNEELER - 0.03, SHOULDER.v - 0.012, 1)
  if (fine) {
    const holes = (l: Spot[]): Box[] =>
        l.map(s => [s.u + s.win.ring[0][0], s.v + s.win.ring[0][1], s.u + s.win.ring[2][0], s.v + s.win.ring[2][1]]),
      over = (ring: V2[]): V2[] => {
        // what the arches leave of the stones above them
        for (const a of ARCHES) {
          const x = ring.reduce((s, q) => s + q[0] / ring.length, 0) - mid(a),
            z = ring.reduce((s, q) => s + q[1] / ring.length, 0) - a.spring,
            l = Math.hypot(x, z),
            n: V2 = [x / l, z / l],
            p: V2 = [mid(a) + n[0] * (OUTER - 0.05), a.spring + n[1] * (OUTER - 0.05)]
          if (Math.abs(x) < 1.5) ring = cut(ring, p, [p[0] + n[1], p[1] - n[0]])
        }
        return ring
      },
      line = ([-1, 1] as const).map(s => bend(s, true)),
      uAt = (s: 0 | 1, v: number) => {
        const l = line[s],
          i = Math.max(
            1,
            l.findIndex(q => q.v >= v),
          ),
          [a, b] = [l[i - 1], l[i]]
        return a.u + ((b.u - a.u) * (v - a.v)) / (b.v - a.v)
      },
      inside = (ring: V2[], v0: number, v1: number): V2[] => {
        if (v0 < SHOULDER.v - R)
          return v0 > KNEELER - R ? cut(cut(ring, [SHOULDER.u0, 1], [SHOULDER.u0, 0]), [SHOULDER.u1, 0], [SHOULDER.u1, 1]) : ring
        const e = 0.06,
          v = Math.max(v0, SHOULDER.v + 0.01)
        return cut(cut(ring, [uAt(0, v1) + e, v1], [uAt(0, v) + e, v]), [uAt(1, v) - e, v], [uAt(1, v1) - e, v1])
      }
    stones(m, 9, 10, WALL, YELLOW, [], over)
    stones(m, 10, 14, WALL, YELLOW, holes(low))
    stones(m, 14, 31, WALL, MIXED, holes(low))
    stones(m, 31, 52, GABLE, PALER, holes(high), inside)
  }
  hollowEdge(m, -1, fine)
  hollowEdge(m, 1, fine)
  kneeler(m, -1, fine)
  kneeler(m, 1, fine)
  pediment(out, fine)
  if (fine) {
    // rain has left its marks under the pediment and under both kneelers
    out.stain('ledge', F, 2.62, 16.6, 6.1, HEAD.v0, 0.5)
    out.stain('ledge', F, 7.95, 10.2, L, KNEELER - 0.11, 0.45)
    out.stain('ledge', F, 0, 10.5, 0.62, KNEELER - 0.11, 0.35)
  }

  roofs(out, fine)

  // ---- the left half of the house behind; the right half is a building of its own in the survey
  const [y0, y1] = Y,
    [ru, rz] = RIDGE
  body(
    out,
    {
      id: 'prinzipalmarkt-30',
      foot: [
        [0.04, 3.4],
        [-0.49, 19.42],
        [-0.5, 19.8],
        [4.25, 19.57],
        [4.25, 19.39],
        [4.12, 3.4],
      ],
      walls: [
        [
          [0.04, 3.4, EAVE + 0.12],
          [-0.49, 19.42, 11.22],
          [-0.49, 19.42, -0.1],
          [0.04, 3.4, -0.1],
        ],
        [
          [-0.49, 19.42, 11.22],
          [-0.5, 19.8, 11.22],
          [-0.5, 19.8, -0.1],
          [-0.49, 19.42, -0.1],
        ],
        [
          [4.25, 19.57, 16.4],
          [4.25, 19.39, 16.4],
          [4.25, 19.39, -0.1],
          [4.25, 19.57, -0.1],
        ],
        // the party wall, only above the shop
        [
          [4.25, 19.39, 16.4],
          [4.12, 3.4, 16.2],
          [4.12, 3.4, 3.9],
          [4.25, 19.39, 3.9],
        ],
        [
          [4.25, 19.57, 2.72],
          [-0.5, 19.8, 2.72],
          [-0.5, 19.8, 11.1],
          [4.25, 19.57, 16.4],
        ],
      ],
      roofs: [
        [
          [ru, y0, rz],
          [ru, y1, rz],
          [-0.5, 19.8, 11.1],
          [0, y0, EAVE],
        ],
      ],
      near: [
        {
          top: 8,
          ring: [
            [-8.4, 28],
            [-6.4, 27.8],
            [-6.3, 28.4],
            [0.2, 27.9],
            [-0.5, 19.8],
          ],
        },
        {
          top: 19.6,
          ring: [
            [0, 3.6],
            [-9.3, 3.9],
            [-10, 20.3],
            [-0.5, 19.8],
          ],
        },
        {
          top: 15.4,
          ring: [
            [4.13, 3.5],
            [8.7, 3.5],
            [8.6, 19.4],
            [4.26, 19.4],
          ],
        },
      ],
      edit: {
        style: 'gable-arcade',
        ground: 4.4,
        storey: 3.2,
        surround: 'none',
        course: 'none',
        wall: { mat: 'dressed', tint: '#bdb49e' },
        roof: TILE,
        gutter: '#4d4a46',
        sides: { s: { rows: [] } },
      },
    },
    fine,
  )

  // ---- what hangs on the front
  out.on(F, lampOf(fine), -0.14, 3.46, -0.1)
  if (fine) word(m, 'UHLENKOTT', { u: 4.4, v: 3.62, h: 0.3, from: 0.015, d: 0.085, p: GILT, shade: { mat: 'plaster', tint: '#6f6456' } })
  else out.signs.push({ text: 'UHLENKOTT', at: F.at(4.4, 3.77, 0.05), bearing: 180, w: 4.6, h: 0.37, kind: 'letters', fg: '#c79d44' })
  houseNo(out, '31', 0.155, 3.23, 0.012, 0.16)
  if (fine) {
    // black boxes between the arches; each holds a lamp out into the street, which shines on the name
    for (const u of [2.203, 6.685]) {
      F.block(m, u - 0.047, 2.57, u + 0.047, 2.8, 0, 0.08, MATT)
      tube(m, [F.at(u, 2.63, 0.08), F.at(u, 2.63, 0.8)], 0.009, 4, MATT)
      box(m, F.at(u, 2.6, 0.83), 0.1, 0.09, 0.075, 0, MATT, true)
    }
    // the holder of a flag
    F.block(m, 8.165, 12.165, 8.235, 12.235, 0, 0.015, IRON)
    tube(m, [F.at(8.2, 12.2, 0.01), F.at(8.2, 12.25, 0.13)], 0.018, 6, IRON, true)
    // rain pipe in the corner to No 32: sheet metal, and near the ground cast iron
    const u = 8.66,
      d = 0.075
    tube(m, [F.at(u, 10.58, d), F.at(u, 4.2, d)], 0.05, 8, BROWN)
    lathe(
      m,
      F.at(u, 0, d),
      [
        [0.058, -0.2],
        [0.058, 4.12],
        [0.07, 4.125],
        [0.07, 4.22],
        [0.05, 4.225],
      ],
      8,
      BROWN,
    )
    for (const v of [5.9, 7.7, 9.5])
      lathe(
        m,
        F.at(u, v, d),
        [
          [0.05, 0],
          [0.062, 0.005],
          [0.062, 0.035],
          [0.05, 0.04],
        ],
        8,
        BROWN,
      )
    hopper(m, u, 10.6, BROWN)
    // boards across the passage: the shop's, black with cut corners and the name in gold, and one at the door to the upper floors.
    // Where the photos from the passage (DSC4119) and from the street (6882) see the same edge, there they hang
    const board = (
      x: number,
      y: number,
      w: number,
      h: number,
      z: number,
      c: number,
      rods: [number, number],
      text: { text: string; w: number; h: number; fg: string },
    ) => {
      const cut = (e: number): V2[] =>
          c
            ? [
                [-w / 2 + c, e],
                [w / 2 - c, e],
                [w / 2 - e, c],
                [w / 2 - e, h - c],
                [w / 2 - c, h - e],
                [-w / 2 + c, h - e],
                [-w / 2 + e, h - c],
                [-w / 2 + e, c],
              ]
            : [
                [-w / 2 + e, e],
                [w / 2 - e, e],
                [w / 2 - e, h - e],
                [-w / 2 + e, h - e],
              ],
        ring = cut(0),
        black: Paint = { mat: 'lacquer', tint: '#23251f' }
      for (const s of [-1, 1]) {
        const on = (l: V2[], d: number) => {
          const p = l.map((q): V3 => [x + s * d, y + q[0], z + q[1]])
          return s > 0 ? p : p.reverse()
        }
        m.face(on(ring, 0.026), black)
        // a fine raised line follows the edge
        if (c) m.face(on(cut(0.014), 0.029), { mat: 'lacquer', tint: '#4b4f43' }, [on(cut(0.02), 0.029)])
        tube(
          m,
          [
            [x, y + s * rods[0], z + h],
            [x, y + s * rods[0], TOP],
          ],
          rods[1],
          c ? 5 : 4,
          MATT,
        )
        out.signs.push({ ...text, at: [x + s * 0.03, y, z + h / 2], bearing: s > 0 ? 90 : 270, kind: 'letters' })
      }
      ring.forEach((q, i) => {
        const e = ring[(i + 1) % ring.length]
        m.face(
          [
            [x + 0.026, y + q[0], z + q[1]],
            [x - 0.026, y + q[0], z + q[1]],
            [x - 0.026, y + e[0], z + e[1]],
            [x + 0.026, y + e[0], z + e[1]],
          ],
          black,
        )
      })
    }
    board(4.57, 1.88, 1.2, 0.32, 2.52, 0.04, [0.477, 0.0145], { text: 'UHLENKOTT', w: 1.04, h: 0.21, fg: '#e2c455' })
    board(0.63, 1.82, 0.9, 0.396, 2.59, 0, [0.257, 0.026], { text: 'SCHNEIDEREI\nIM 1. STOCK', w: 0.72, h: 0.17, fg: '#c9cac6' })
  }
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 30/31',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882-9999.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_4521-5-2.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_6859.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2021_--_8937-9.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Altstadt-Prinzipalmarkt_DSC4119.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([225.71, 197.42], [228.89, 205.54], 60.64),
  build: ({ fine }) => build(fine),
})
