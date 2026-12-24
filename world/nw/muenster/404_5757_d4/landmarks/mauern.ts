// The four brick walls that swing round the corners of the square, from the gate houses and the palace to the lanes outside.
//
// A wall is a row of bays: a sunk field between two rows of upright bricks, then a pier between two narrow grooves. Coping and foot
// are pale stone and step forward over every pier. All of it follows a line from the survey, given in metres of the block.
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, mitres, random, sweep } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick', tint: '#945443' },
  SUNK: Paint = { mat: 'brick', tint: '#8c4e3f' },
  UPRIGHT: Paint = { mat: 'brick', tint: '#8d4b3a', turn: true },
  GROOVE: Paint = { mat: 'brick', tint: '#6f3e33' }
const pale = (k: number): Paint => ({ mat: 'stone', tint: '#d3cdbd', k }),
  /** The foot towards the square is splashed by every shower. */ SPLASHED: Paint = { mat: 'stone', tint: '#a29a8a' }

/** The block's origin of this program, and the height above the sea that counts as zero. */
const AT: V2 = [75, 140],
  ZERO = 59
/** Heights above the cobbles in front: foot stone on the square and on the lawn behind, the sunk field, underside and top of the coping. */
const H = { foot: 0.12, back: 0.26, low: 0.29, high: 0.75, cope: 0.96, top: 1.12 },
  /** So deep everything reaches into the ground: behind the south-western wall it falls away. */ DEEP = -0.75,
  HALF = 0.2,
  BAY = 2.95,
  PIER = 0.5,
  GAP = 0.075

type Run = { bend: boolean; p: readonly (readonly [x: number, y: number, ground: number])[] }
/** Each wall runs so that the square lies on its left. The runs of one wall meet in a sharp corner; `bend` marks the curved ones. */
const WALLS: readonly { free: readonly [start: boolean, end: boolean]; runs: readonly Run[] }[] = [
  {
    // north-west, beside the palace
    free: [true, true],
    runs: [
      {
        bend: false,
        p: [
          [40.03, 231.12, 60],
          [39.42, 221.22, 60.08],
        ],
      },
      {
        bend: true,
        p: [
          [39.42, 221.22, 60.08],
          [36.76, 221.22, 60.1],
          [32.49, 220.44, 60.1],
          [27.87, 218.39, 60.12],
          [24.07, 215.39, 60.14],
          [21.33, 211.92, 60.14],
          [19.2, 207.17, 60.18],
          [18.41, 202.53, 60.22],
        ],
      },
      {
        bend: false,
        p: [
          [18.41, 202.53, 60.22],
          [4.14, 203.55, 60.32],
        ],
      },
    ],
  },
  {
    // south-west
    free: [true, true],
    runs: [
      {
        bend: false,
        p: [
          [0.59, 86.52, 60.32],
          [10.81, 85.98, 60.18],
        ],
      },
      {
        bend: true,
        p: [
          [10.81, 85.98, 60.18],
          [10.71, 84.15, 60.17],
          [11.18, 79.76, 60.08],
          [13.12, 74.65, 59.92],
          [17.46, 69.33, 59.8],
          [21.78, 66.53, 59.78],
          [26.95, 64.93, 59.82],
          [29.16, 64.7, 59.88],
        ],
      },
      {
        bend: false,
        p: [
          [29.16, 64.7, 59.88],
          [28.63, 56.02, 59.68],
        ],
      },
    ],
  },
  {
    // south-east, from the gate house. Here the survey drew the side towards the square, so the middle lies a little further out
    free: [true, false],
    runs: [
      {
        bend: false,
        p: [
          [116.13, 51.2, 59.03],
          [116.7, 58.56, 59.08],
        ],
      },
      {
        bend: true,
        p: [
          [116.7, 58.56, 59.08],
          [119.75, 58.51, 59.07],
          [122.52, 58.87, 59.07],
          [127.55, 60.71, 59.06],
          [131.42, 63.54, 59.06],
          [134.56, 67.41, 59.06],
          [136.6, 72.25, 59.06],
          [137.1, 74.95, 59.07],
          [137.2, 77.06, 59.1],
        ],
      },
    ],
  },
  {
    // north-east, to the other gate house
    free: [false, true],
    runs: [
      {
        bend: true,
        p: [
          [145.2, 193.96, 59.11],
          [145.05, 197.83, 59.09],
          [143.63, 202.83, 59.1],
          [140.52, 207.77, 59.1],
          [136.16, 211.53, 59.12],
          [130.27, 214.03, 59.11],
          [126.9, 214.55, 59.12],
        ],
      },
      {
        bend: false,
        p: [
          [126.9, 214.55, 59.12],
          [127.65, 224.6, 59.12],
        ],
      },
    ],
  },
]

/** Points between the surveyed ones, so that the curve has no corners. */
function smooth({ bend, p }: Run, steps: number): V3[] {
  if (!bend) return p.map(q => [q[0], q[1], q[2]])
  const out: V3[] = []
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]
    for (let k = 0; k < steps; k++) {
      const t = k / steps,
        f = (j: 0 | 1 | 2) =>
          0.5 *
          (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)
      out.push([f(0), f(1), f(2)])
    }
  }
  const z = p[p.length - 1]
  out.push([z[0], z[1], z[2]])
  return out
}

/** A line one can ask for the place `s` metres along it and `d` to its right. */
function course(pts: V3[]) {
  const run = [0],
    off = mitres(
      pts.map(q => [q[0], q[1]] as V2),
      false,
    )
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const at = (s: number, d: number, up = 0): V3 => {
    const i = Math.min(
        pts.length - 2,
        Math.max(
          0,
          run.findLastIndex(v => v <= s + 1e-6),
        ),
      ),
      L = run[i + 1] - run[i],
      t = (s - run[i]) / L,
      [a, b] = [pts[i], pts[i + 1]],
      n: V2 = t < 1e-4 ? off[i] : t > 1 - 1e-4 ? off[i + 1] : [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]
    return [a[0] + (b[0] - a[0]) * t + n[0] * d, a[1] + (b[1] - a[1]) * t + n[1] * d, a[2] + (b[2] - a[2]) * t + up]
  }
  return {
    at,
    length: run[run.length - 1],
    /** A joint a few centimetres beside a bend moves into it. */
    joint: (s: number) => run.find(v => Math.abs(v - s) < 0.06) ?? s,
    /** The places from s0 to s1 where a moulding needs a cross-section: both ends and every bend between them. */
    cuts: (s0: number, s1: number) => [s0, ...run.filter(v => v > s0 + 1e-4 && v < s1 - 1e-4), s1],
  }
}
type Course = ReturnType<typeof course>

/** Coping from one side over the top to the other, `f` further out. */
const coping = (f: number): V2[] => {
  const right: V2[] = [
    [HALF - 0.02, H.cope],
    [HALF + 0.045 + f, H.cope + 0.005],
    [HALF + 0.045 + f, H.cope + 0.06],
    [HALF + 0.075 + f, H.cope + 0.075],
    [HALF + 0.085 + f, H.cope + 0.11],
    [HALF + 0.075 + f, H.cope + 0.14],
    [HALF + 0.04 + f, H.cope + 0.155],
    [0, H.top + 0.02],
  ]
  return [
    ...right,
    ...right
      .slice(0, -1)
      .map(([d, v]): V2 => [-d, v])
      .reverse(),
  ]
}

/**
 * A moulding from s0 to s1. Its cross-sections come from the wall as a whole and not from this piece alone, so two stones that meet
 * end on the same mitre, and no gap opens between them where the wall bends.
 */
function mould(m: Mesh, c: Course, s0: number, s1: number, profile: readonly V2[], p: Paint, caps = false) {
  m.paint(p)
  const rows = c.cuts(s0, s1).map(s => profile.map(([d, v]) => c.at(s, d, v)))
  for (let i = 0; i + 1 < rows.length; i++)
    for (let k = 0; k + 1 < profile.length; k++) m.face([rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1]])
  if (!caps) return
  m.face(rows[0])
  m.face([...rows[rows.length - 1]].reverse())
}

/** One bay seen from one side: `side` -1 is the square, 1 the lawn behind. s0 and s1 are the middles of its piers. */
function bay(m: Mesh, c: Course, s0: number, s1: number, side: 1 | -1) {
  const face = (a: number, b: number, d: number) => {
      const [p, q] = side > 0 ? [c.at(a, d), c.at(b, d)] : [c.at(b, -d), c.at(a, -d)],
        L = Math.hypot(q[0] - p[0], q[1] - p[1]),
        l = Math.hypot(L, q[2] - p[2])
      return {
        f: new Face(p, [(q[1] - p[1]) / L, -(q[0] - p[0]) / L, 0], [(q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l]),
        L: l,
      }
    },
    half = PIER / 2,
    from = DEEP,
    /** Pier faces lie a finger in front of the field, the grooves well behind it. */ OUT = HALF + 0.025,
    IN = HALF - 0.05
  for (const [a, b] of [
    [s0, s0 + half],
    [s1 - half, s1],
  ]) {
    const { f, L } = face(a, b, OUT)
    f.panel(m, 0, from, L, H.cope + 0.01, 0, BRICK)
    // the flank towards the groove
    const right = (a === s0) === side > 0,
      u = right ? L : 0,
      q = [f.at(u, from, 0), f.at(u, from, -0.08), f.at(u, H.cope, -0.08), f.at(u, H.cope, 0)]
    m.face(right ? q : q.reverse(), BRICK)
  }
  for (const [a, b] of [
    [s0 + half, s0 + half + GAP],
    [s1 - half - GAP, s1 - half],
  ]) {
    const { f, L } = face(a, b, IN)
    f.panel(m, -0.004, from, L + 0.004, H.cope + 0.01, 0, GROOVE)
  }
  const { f, L } = face(s0 + half + GAP, s1 - half - GAP, HALF),
    e = Math.min(0.3, L * 0.17)
  f.panel(m, 0, from, L, H.low, 0, UPRIGHT)
  f.panel(m, 0, H.high, L, H.cope + 0.01, 0, UPRIGHT)
  f.panel(m, 0, H.low, e, H.high, 0, BRICK)
  f.panel(m, L - e, H.low, L, H.high, 0, BRICK)
  f.panel(m, e, H.low, L - e, H.high, -0.05, SUNK)
  m.paint(BRICK)
  const r: V2[] = [
    [e, H.low],
    [L - e, H.low],
    [L - e, H.high],
    [e, H.high],
  ]
  r.forEach((p, i) => {
    const q = r[(i + 1) % 4]
    m.face([f.at(p[0], p[1], 0), f.at(q[0], q[1], 0), f.at(q[0], q[1], -0.05), f.at(p[0], p[1], -0.05)])
  })
  for (const u of [0, L]) {
    const q = [f.at(u, from, 0), f.at(u, from, -0.05), f.at(u, H.cope, -0.05), f.at(u, H.cope, 0)]
    m.face(u ? q : q.reverse(), BRICK)
  }
}

function build({ fine }: Context): Part {
  const out = new Part(),
    m = out.m,
    r = random('mauern')
  for (const { runs, free } of WALLS) {
    const parts = runs.map(run => smooth(run, fine ? 4 : 1).map(([x, y, z]): V3 => [x - AT[0], y - AT[1], z - ZERO])),
      pts = parts.flatMap((p, i) => (i ? p.slice(1) : p)),
      c = course(pts)
    sweep(
      out.hit,
      pts,
      [
        [HALF + 0.05, DEEP],
        [HALF + 0.05, H.top],
        [-HALF - 0.05, H.top],
        [-HALF - 0.05, DEEP],
      ],
      0,
    )
    if (!fine) {
      for (const s of [1, -1]) {
        const line: V2[] = [
          [s * HALF, DEEP],
          [s * HALF, H.cope],
        ]
        sweep(m, pts, s > 0 ? line : line.reverse(), 0, BRICK, false, false)
      }
      sweep(
        m,
        pts,
        [
          [HALF, H.cope],
          [HALF + 0.08, H.cope + 0.07],
          [HALF + 0.05, H.top],
          [-HALF - 0.05, H.top],
          [-HALF - 0.08, H.cope + 0.07],
          [-HALF, H.cope],
        ],
        0,
        pale(1),
      )
      continue
    }
    // The bricks are only two sheets, and a shadow starts a finger's breadth behind the sheet that throws it, so the sun would shine through onto
    // every ledge on the other side. A core along the middle stops it.
    for (const s of [1, -1]) {
      const line: V2[] = [
        [s * 0.01, DEEP],
        [s * 0.01, H.cope],
      ]
      mould(m, c, 0, c.length, s > 0 ? line : line.reverse(), GROOVE)
    }
    // foot stones, on both sides
    for (const [s, h] of [
      [-1, H.foot],
      [1, H.back],
    ]) {
      const line: V2[] = [
        [s * (HALF + 0.075), DEEP],
        [s * (HALF + 0.075), h - 0.02],
        [s * (HALF + 0.055), h],
        [s * (HALF - 0.06), h + 0.02],
      ]
      mould(m, c, 0, c.length, s > 0 ? line : line.reverse(), s > 0 ? pale(0.95) : SPLASHED, true)
    }
    // the middles of all piers: evenly between two corners, and one pier on every corner
    const piers = [0],
      corners = [0]
    for (const p of parts) {
      const from = piers[piers.length - 1],
        L = course(p).length,
        n = Math.max(1, Math.round(L / BAY))
      for (let i = 1; i <= n; i++) piers.push(from + (L * i) / n)
      corners.push(piers.length - 1)
    }
    // coping: one stone lies on every pier and steps forward with it, three between two piers
    // half the length of the stone on a pier: round a sharp corner it has to be longer than the wall is thick
    const over = (i: number) => (corners.includes(i) ? 0.42 : PIER / 2 + 0.04),
      stone = (a: number, b: number, f: number) => mould(m, c, c.joint(a), c.joint(b), coping(f), pale(r.range(0.92, 1.03)), f > 0)
    piers.forEach((s0, i) => {
      stone(Math.max(0, s0 - over(i)), Math.min(c.length, s0 + over(i)), 0.03)
      if (i === piers.length - 1) return
      const s1 = piers[i + 1],
        l = s1 - s0 - over(i) - over(i + 1)
      for (const side of [1, -1] as const) bay(m, c, s0, s1, side)
      const cuts = [0, 1 / 3 + r.range(-0.05, 0.05), 2 / 3 + r.range(-0.05, 0.05), 1].map(t => s0 + over(i) + l * t)
      for (let k = 0; k < 3; k++) stone(cuts[k], cuts[k + 1], 0)
    })
    // open ends
    free.forEach((yes, i) => {
      if (!yes) return
      const e = i ? c.length : 0,
        [a, b] = [c.at(e, HALF + 0.025), c.at(e, -HALF - 0.025)],
        q: V3[] = [
          [a[0], a[1], a[2] + DEEP],
          [b[0], b[1], b[2] + DEEP],
          [b[0], b[1], b[2] + H.cope],
          [a[0], a[1], a[2] + H.cope],
        ]
      m.face(i ? q : q.reverse(), BRICK)
    })
  }
  return out
}

export default landmark({
  title: 'Walls round the Schlossplatz',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_A_IMG_3070.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_C_IMG_3071.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_06_N%C3%B6rdliches_Wachthaus_B_IMG_3058.jpg',
    'official survey and aerial picture of Land NRW (lines and width)',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: ZERO,
  build,
})
