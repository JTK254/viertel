// The long house behind the gable: its side towards the library, the stepped gable at the north end, the roofs, the wing at the back
// and the glazed courtyard. Ridges, eaves and the courtyard come from the official surface model (laser, 1 m, and image, 0.5 m).
import { Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'
import { about, type Rect, speckle } from './krameramtshaus-brick.ts'
import {
  anchor,
  at,
  brickArch,
  cornice,
  CORNICE,
  cross,
  DENTIL,
  faceOf,
  gutter,
  lights,
  LOW,
  P,
  pipe,
  plain,
  pull,
  rect,
  reveal,
  slab,
  STRING,
  teeth,
  twisted,
} from './krameramtshaus-parts.ts'
import { BURNT, FRONT } from './krameramtshaus-gable.ts'

export const LONG = 29.16,
  WEST = -9.13,
  RIDGE = -4.55,
  TOP = 16.9,
  EAVE = 10.25
/** Slope of the long roof. */
const K = (TOP - EAVE) / 4.55,
  EAST = faceOf([0, 0], [0, LONG]),
  /** Ridge of No. 6. */ R6 = -13.75,
  T6 = 16.95,
  /** The front wall is not square to the house: how far back it is at x. */ front = (x: number) =>
    (x * FRONT.at(0, 0)[1]) / FRONT.at(0, 0)[0]

/** Frames of the upper windows: greyer than the big slabs below. */
const WORN = { mat: 'stone', tint: '#a5947a' } as const

export function eastSide(out: Part, fine: boolean) {
  const m = out.m,
    f = EAST,
    AX = [2.1, 5.1, 8.1, 11.1, 14.1, 17.1],
    LONE = [22.2, 27.2],
    CELLAR = [2.5, 5.1, 8.1, 11.1, 14.1, 17.1],
    LOFT = 19.45,
    hall = lights({ w: 2.34, h: 3.13, n: 3, t: 1.2, bar: false, seed: 5 }, fine),
    room = cross({ w: 1.26, h: 1.8, t: 1.06, stone: WORN }, fine),
    base = 0.85
  if (fine) {
    slab(
      m,
      f,
      rect(0, LOW, LONG, base),
      CELLAR.map(u => rect(u - 0.36, 0.12, u + 0.36, 0.72)),
      0,
      P.rubble,
      null,
    )
    slab(
      m,
      f,
      rect(0, base, LONG, EAVE + 0.1),
      [
        ...[...AX, ...LONE].map(u => rect(u - 1.17, 2.82, u + 1.17, 5.95)),
        ...[...AX, ...LONE].map(u => rect(u - 0.63, 7.95, u + 0.63, 9.75)),
        rect(LOFT - 0.5, 7.95, LOFT + 0.5, 9.75),
      ],
      0,
      P.brick,
      null,
    )
    slab(
      m,
      f,
      rect(0.62, 2.6, 18.6, 6.36),
      AX.map(u => rect(u - 1.17, 2.82, u + 1.17, 5.95)),
      0.025,
      P.dressed,
    )
    for (const u of LONE) slab(m, f, rect(u - 1.42, 2.6, u + 1.42, 6.2), [rect(u - 1.17, 2.82, u + 1.17, 5.95)], 0.025, P.dressed)
  } else {
    slab(m, f, rect(0, LOW, LONG, base), [], 0, P.rubble, null)
    slab(m, f, rect(0, base, LONG, EAVE + 0.1), [], 0, plain(P.brick, false), null)
    slab(m, f, rect(0.62, 2.6, 18.6, 6.36), [], 0.06, P.dressed, null)
    f.panel(m, LOFT - 0.5, 7.95, LOFT + 0.5, 9.75, 0.06, P.dark)
    for (const u of LONE) slab(m, f, rect(u - 1.42, 2.6, u + 1.42, 6.2), [], 0.06, P.dressed, null)
  }
  for (const u of [...AX, ...LONE]) {
    out.on(f, hall, u, 2.82)
    out.on(f, room, u, 7.95)
  }
  cornice(
    m,
    f,
    0,
    LONG,
    6.36,
    fine
      ? CORNICE
      : [
          [0, 0],
          [0.15, 0.2],
          [0, 0.33],
        ],
    P.soot,
    { dentil: fine ? DENTIL : undefined },
  )
  if (!fine) {
    f.block(m, 0, LOW, 0.45, 9.5, 0, 0.02, P.stone)
    return
  }
  pull(
    m,
    f,
    STRING.map(q => [q[0] + 0.025, q[1] + 3.94] as V2),
    0,
    LONG,
    P.soot,
  )
  for (const u of [...AX, ...LONE]) f.block(m, u - 1.17, 3.95, u + 1.17, 4.08, -0.24, 0.03, P.stone)
  // the upper string is broken by the window frames only where a frame carries its own
  const cuts = [...AX, ...LONE].map(u => [u - 0.84, u + 0.84]),
    stops = [...cuts.slice(0, 6), [LOFT - 0.7, LOFT + 0.7], ...cuts.slice(6)]
  let from = 0
  for (const [a, b] of [...stops, [LONG, LONG]]) {
    if (a > from)
      pull(
        m,
        f,
        STRING.map(q => [q[0] * 0.8, q[1] + 8.94] as V2),
        from,
        a,
        P.oldDark,
      )
    from = b
  }
  const big = anchor(0.5, true),
    small = anchor(0.32, true)
  AX.forEach((u, i) => {
    brickArch(m, f, u, 6.69, 2.6, 0.42, 0.26, 50 + i)
    out.on(f, big, u + 1.5, 7.1, 0.02)
    if (i < 5) out.on(f, small, u + 1.5, 9.93, 0.01)
  })
  LONE.forEach((u, i) => {
    brickArch(m, f, u, 6.69, 2.5, 0.42, 0.26, 60 + i)
    for (const s of [-1, 1]) out.on(f, big, u + s * 1.45, 7.1, 0.02)
  })
  for (const u of CELLAR) {
    reveal(m, f, rect(u - 0.36, 0.12, u + 0.36, 0.72), -0.25, 0.02, P.stone)
    slab(m, f, rect(u - 0.54, -0.02, u + 0.54, 0.92), [rect(u - 0.36, 0.12, u + 0.36, 0.72)], 0.02, P.stone)
    f.panel(m, u - 0.36, 0.12, u + 0.36, 0.72, -0.24, P.dark)
    for (let i = 1; i < 5; i++)
      tube(m, [f.at(u - 0.36 + i * 0.144, 0.12, -0.08), f.at(u - 0.36 + i * 0.144, 0.72, -0.08)], 0.011, 4, P.iron)
    brickArch(m, f, u, 1.02, 1.05, 0.34, 0.24, 70 + Math.round(u))
  }
  f.block(m, 0.62, 1.3, 1.6, 1.88, 0, 0.03, P.bronze)
  // loading door under the crane
  slab(m, f, rect(LOFT - 0.7, 7.75, LOFT + 0.7, 9.95), [rect(LOFT - 0.5, 7.95, LOFT + 0.5, 9.75)], 0.025, P.stone)
  reveal(m, f, rect(LOFT - 0.5, 7.95, LOFT + 0.5, 9.75), -0.22, 0.02, P.stone)
  f.panel(m, LOFT - 0.5, 7.95, LOFT + 0.5, 9.75, -0.2, P.dark)
  for (const s of [-1, 1]) {
    const h = f.at(LOFT + s * 0.52, 0, 0.03),
      n: V3 = [f.t[0] * s * 0.5 + f.n[0] * 0.866, f.t[1] * s * 0.5 + f.n[1] * 0.866, 0],
      o = f.at(LOFT + s * 0.52 + s * 0.13, 0, 0.27)
    box(m, [(h[0] + o[0]) / 2 + n[0] * 0, (h[1] + o[1]) / 2, 7.93], 0.55, 0.05, 1.84, Math.atan2(n[1], n[0]), P.oak, true)
  }
  const all = [...AX, ...LONE],
    none: Rect[] = [
      [0.58, 2.55, 18.64, 6.7],
      ...LONE.map(u => about(u, 2.9, 2.55, 6.4)),
      [0, 6.34, LONG, 6.66],
      ...all.map(u => about(u, 1.96, 7.7, 10)),
      about(LOFT, 2.6, 7.7, 10.1),
      ...CELLAR.map(u => about(u, 1.12, 0, 0.95)),
      [0.58, 1.26, 1.64, 1.92],
    ]
  speckle(m, f, [[0.5, base, LONG - 0.5, EAVE - 0.4]], none, BURNT, 0.27, 303)
  // corners
  teeth(m, f, 0, 1, LOW + 1.2, 6.34, { seed: 41, past: 0.022 })
  teeth(m, f, 0, 1, 6.7, 9.95, { seed: 43, past: 0.022 })
  teeth(m, f, LONG, -1, LOW + 0.6, 6.34, { seed: 45, past: 0.022 })
  teeth(m, f, LONG, -1, 6.7, 11.5, { seed: 46, past: 0.022 })
  // eave: moulded board, gutter and downpipes
  pull(
    m,
    f,
    [
      [0, EAVE - 0.42],
      [0.06, EAVE - 0.36],
      [0.1, EAVE - 0.24],
      [0.2, EAVE - 0.17],
      [0.2, EAVE - 0.02],
      [0, EAVE],
    ],
    0.1,
    LONG - 0.05,
    P.oak,
  )
  gutter(m, [0.31, 0.12, EAVE - 0.16], [0.31, LONG - 0.02, EAVE - 0.16], true)
  for (const y of [0.2, LONG - 0.25]) {
    pipe(
      m,
      [
        [0.31, y, EAVE - 0.2],
        [0.24, y, EAVE - 0.4],
        [0.13, y, EAVE - 0.6],
        [0.13, y, 1.6],
      ],
      true,
    )
    tube(
      m,
      [
        [0.13, y, 1.6],
        [0.13, y, LOW + 1],
      ],
      0.056,
      8,
      { mat: 'paint', tint: '#4b2b28' },
    )
  }
}

/** Stepped brick gable with stone edges, as on No. 6 and at the north end. `steps` lists [half width, top] from the outside in. */
export function stepped(
  out: Part,
  f: Face,
  c: number,
  z0: number,
  steps: readonly V2[],
  holes: V2[][],
  brick: typeof P.brick | typeof P.brick6,
  thick: number,
  fine: boolean,
  seed: number,
) {
  const m = out.m,
    half: V2[] = [],
    W = steps[0][0]
  steps.forEach(([w, v], i) => {
    if (i) half.push([c + w, steps[i - 1][1]])
    half.push([c + w, v])
  })
  const ring: V2[] = [[c - W, z0], [c + W, z0], ...half, ...[...half].reverse().map(q => [2 * c - q[0], q[1]] as V2)]
  slab(m, f, ring, fine ? holes : [], 0, plain(brick, fine), null)
  m.face(
    [...ring].reverse().map(q => f.at(q[0], q[1], -thick)),
    brick,
  )
  ring.forEach((q, i) => {
    const r = ring[(i + 1) % ring.length]
    if (i) m.face([f.at(q[0], q[1], -thick), f.at(r[0], r[1], -thick), f.at(r[0], r[1], 0), f.at(q[0], q[1], 0)], P.stone)
  })
  const COPE = { mat: 'stone', tint: '#8b8371' } as const
  steps.forEach(([w, v], i) => {
    const inner = steps[i + 1]?.[0] ?? 0
    for (const s of inner ? [-1, 1] : [1]) {
      const [a, b] = inner ? (s > 0 ? [c + inner, c + w + 0.05] : [c - w - 0.05, c - inner]) : [c - w - 0.05, c + w + 0.05]
      // rounded coping stone
      const prof: V2[] = fine
        ? [
            [0, v - 0.24],
            [0.05, v - 0.22],
            [0.06, v - 0.08],
            [0.02, v + 0.02],
            [-thick * 0.3, v + 0.09],
            [-thick * 0.7, v + 0.09],
            [-thick - 0.02, v + 0.02],
            [-thick - 0.05, v - 0.08],
            [-thick, v - 0.2],
          ]
        : [
            [0, v - 0.24],
            [0.05, v - 0.2],
            [0.02, v + 0.06],
            [-thick - 0.02, v + 0.06],
            [-thick, v - 0.2],
          ]
      pull(m, f, prof, a, b, COPE)
      if (!fine) continue
      const low = i ? steps[i - 1][1] : z0
      for (const e of inner ? [s] : [-1, 1])
        teeth(m, f, c + e * w, e > 0 ? -1 : 1, low, v - 0.22, { a: 0.3, b: 0.46, seed: seed + i * 2 + (e > 0 ? 1 : 0), past: 0.022 })
    }
  })
}

export function northGable(out: Part, fine: boolean) {
  const b = at(123.83, 84.19),
    f = faceOf([0, LONG], b),
    W = Math.hypot(b[0], b[1] - LONG),
    c = W / 2,
    big = cross({ w: 1.26, h: 1.8, t: 1.06, stone: P.stone }, fine),
    AX = [c - 2.2, c + 2.2]
  slab(out.m, f, rect(0, LOW, W, 0.85), [], 0, P.rubble, null)
  stepped(
    out,
    f,
    c,
    0.85,
    [
      [c, 12.2],
      [3.45, 14.3],
      [2.3, 16.4],
      [1.15, 18.5],
    ],
    [...AX.flatMap(u => [rect(u - 0.63, 3.4, u + 0.63, 5.2), rect(u - 0.63, 7.95, u + 0.63, 9.75)]), rect(c - 0.63, 11.6, c + 0.63, 13.4)],
    P.brick,
    0.42,
    fine,
    80,
  )
  for (const u of AX) for (const v of [3.4, 7.95]) out.on(f, big, u, v)
  out.on(f, big, c, 11.6)
  cornice(
    out.m,
    f,
    0,
    W,
    6.36,
    fine
      ? CORNICE
      : [
          [0, 0],
          [0.15, 0.2],
          [0, 0.33],
        ],
    P.old,
    { dentil: fine ? DENTIL : undefined },
  )
  if (fine)
    speckle(
      out.m,
      f,
      [
        [0.5, 0.9, W - 0.5, 12],
        [c - 3, 12.2, c + 3, 14.1],
        [c - 1.85, 14.3, c + 1.85, 16.2],
        [c - 0.7, 16.4, c + 0.7, 18.2],
      ],
      [...AX.flatMap(u => [about(u, 1.96, 3.15, 5.45), about(u, 1.96, 7.7, 10)]), about(c, 1.96, 11.35, 13.65), [0, 6.34, W, 6.66]],
      BURNT,
      0.24,
      304,
    )
  // short return to the flat house behind
  const g = faceOf(b, at(123.58, 83.86))
  slab(out.m, g, rect(0, LOW, 0.41, 12), [], 0, P.brick, null)
}

/** Small shed dormer on a slope that falls towards +x or −x; `x` is its front, `z` the top of the front wall. */
function shed(out: Part, x: number, y: number, w: number, s: 1 | -1, plane: (x: number) => number, z: number, fine: boolean, lid = 0.42) {
  const m = out.m,
    foot = plane(x) - 0.05
  // the lid rises gently until it meets the slope
  let bx = x
  while (plane(bx) < z + lid * Math.abs(bx - x) && Math.abs(bx - x) < 6) bx -= s * 0.02
  const bz = plane(bx),
    y0 = y - w / 2,
    y1 = y + w / 2,
    g = s > 0 ? new Face([x, y0, 0], [1, 0, 0]) : new Face([x, y1, 0], [-1, 0, 0])
  g.panel(m, 0, foot, w, z, 0, { mat: 'wood', tint: '#54403a' })
  out.panes.add(
    g,
    0.14,
    foot + 0.22,
    w - 0.14,
    z - 0.12,
    0.03,
    { w: 1, h: 1, sill: 0, sashes: 2, transom: 0, bars: [2, 3], frame: '#4b2a26', fw: 0.07, deep: 0, arch: 0, room: 'office' },
    0.4,
  )
  const cheek = (q: number, flip: boolean) => {
    const r: V3[] = [
      [x, q, foot],
      [x, q, z],
      [bx, q, bz],
    ]
    m.face(flip ? r.reverse() : r, P.tile)
  }
  cheek(y0, s < 0)
  cheek(y1, s > 0)
  const o = 0.16,
    e = x + s * 0.22,
    ez = z - lid * 0.22 + 0.05,
    top: V3[] = [
      [e, y0 - o, ez],
      [e, y1 + o, ez],
      [bx - s * 0.1, y1 + o, bz + 0.09],
      [bx - s * 0.1, y0 - o, bz + 0.09],
    ]
  m.face(s > 0 ? top : [...top].reverse(), P.tile)
  if (fine) {
    m.face(
      (s > 0 ? [...top].reverse() : top).map(q => [q[0], q[1], q[2] - 0.07] as V3),
      P.oak,
    )
    box(m, [e - s * 0.02, y, ez - 0.08], 0.05, w + 2 * o, 0.1, 0, P.oak, true)
    for (const q of [y0 - o, y1 + o]) {
      const r: V3[] = [
        [e, q, ez - 0.07],
        [bx, q, bz + 0.02],
        [bx, q, bz + 0.09],
        [e, q, ez],
      ]
      m.face(q < y ? (s > 0 ? [...r].reverse() : r) : s > 0 ? r : [...r].reverse(), P.oak)
    }
  }
}

/** Crane dormer that leans out over the loading door. */
function crane(out: Part, y: number, fine: boolean) {
  const m = out.m,
    w = 1.36,
    x = 0.2,
    z0 = EAVE - 0.05,
    z1 = 12.35,
    zr = 13.75,
    back = (z: number) => -(z - EAVE) / K,
    y0 = y - w / 2,
    y1 = y + w / 2,
    g = new Face([x, y0, 0], [1, 0, 0]),
    DARK = P.dark
  slab(
    m,
    g,
    [
      [0, z0],
      [w, z0],
      [w, z1],
      [w / 2, zr - 0.12],
      [0, z1],
    ],
    fine ? [rect(0.26, z0 + 0.2, w - 0.26, z1 - 0.1)] : [],
    0,
    P.oak,
    null,
  )
  if (fine) {
    reveal(m, g, rect(0.26, z0 + 0.2, w - 0.26, z1 - 0.1), -0.3, 0, P.oak)
    g.panel(m, 0.26, z0 + 0.2, w - 0.26, z1 - 0.1, -0.29, DARK)
    slab(
      m,
      g,
      [
        [0.12, z1 + 0.06],
        [w - 0.12, z1 + 0.06],
        [w / 2, zr - 0.3],
      ],
      [],
      0.02,
      P.brick,
    )
    // beam with its wheel
    box(m, [x + 0.28, y, z1 - 0.06], 0.9, 0.12, 0.14, 0, P.oak, true)
    tube(
      m,
      [
        [x + 0.55, y, z1 - 0.06],
        [x + 0.55, y, z1 - 0.34],
      ],
      0.03,
      6,
      P.iron,
    )
  } else g.panel(m, 0.26, z0 + 0.2, w - 0.26, z1 - 0.1, 0.06, DARK)
  for (const [q, flip] of [
    [y0, false],
    [y1, true],
  ] as [number, boolean][]) {
    const r: V3[] = [
      [x, q, z0],
      [x, q, z1],
      [back(z1), q, z1],
      [0, q, z0],
    ]
    m.face(flip ? r : [...r].reverse(), P.brick)
  }
  // steep little roof
  const o = 0.24,
    e = x + 0.42,
    drop = (o * (zr - z1)) / (w / 2)
  for (const s of [-1, 1]) {
    const a: V3[] = [
      [e, y + s * (w / 2 + o), z1 - drop + 0.06],
      [e, y, zr + 0.06],
      [back(zr) - 0.1, y, zr + 0.06],
      [back(z1 - drop) - 0.1, y + s * (w / 2 + o), z1 - drop + 0.06],
    ]
    m.face(s < 0 ? a : [...a].reverse(), P.tile)
    if (fine) {
      m.face(
        (s < 0 ? [...a].reverse() : a).map(q => [q[0], q[1], q[2] - 0.07] as V3),
        P.oak,
      )
      const b: V3[] = [
        [e, a[0][1], a[0][2] - 0.1],
        [e, y, zr - 0.04],
        [e, y, zr + 0.07],
        [e, a[0][1], a[0][2] + 0.01],
      ]
      m.face(s < 0 ? b : [...b].reverse(), P.oak)
    }
  }
}

export function roofs(out: Part, fine: boolean) {
  const m = out.m,
    long = (x: number) => TOP - K * Math.abs(x - RIDGE),
    six = (x: number) => T6 - 1.5 * Math.abs(x - R6),
    N = LONG - 0.2,
    s0 = 0.22,
    // eave with a gentle kick over the wall
    kick = -0.6,
    ez = EAVE - 0.03
  m.face(
    [
      [kick, front(kick) + s0, long(kick)],
      [kick, N, long(kick)],
      [RIDGE, N, TOP],
      [RIDGE, front(RIDGE) + s0, TOP],
    ],
    P.tile,
  )
  m.face(
    [
      [0.3, s0, ez],
      [0.3, N, ez],
      [kick, N, long(kick)],
      [kick, front(kick) + s0, long(kick)],
    ],
    P.tile,
  )
  if (fine)
    m.face(
      [
        [0, s0, ez - 0.06],
        [0, N, ez - 0.06],
        [0.3, N, ez - 0.06],
        [0.3, s0, ez - 0.06],
      ],
      P.oak,
    )
  m.face(
    [
      [RIDGE, front(RIDGE) + s0, TOP],
      [RIDGE, N, TOP],
      [WEST - 0.12, N, long(WEST - 0.12)],
      [WEST - 0.12, front(WEST) + s0, long(WEST - 0.12)],
    ],
    P.tile,
  )
  tube(
    m,
    [
      [RIDGE, front(RIDGE), TOP],
      [RIDGE, N, TOP],
    ],
    0.11,
    fine ? 8 : 3,
    P.tile,
  )
  // west wall over the courtyard
  slab(m, faceOf([WEST, LONG - 0.4], [WEST, 6]), rect(0, 7, LONG - 6.4, EAVE + 0.05), [], 0, P.brick, null)
  if (fine) gutter(m, [WEST - 0.18, 6.4, EAVE - 0.24], [WEST - 0.18, 18.6, EAVE - 0.24], true)

  // ---- No. 6: ridge parallel to the long house, plain gable towards the courtyard
  const FA = faceOf(at(94, 59.54), at(102.28, 56.02)),
    y6 = (x: number) => FA.at(0, 0)[1] + ((x - FA.at(0, 0)[0]) * FA.t[1]) / FA.t[0] + 0.3,
    END = 6.3,
    e0 = at(102.28, 56.02),
    e1 = at(104.91, 60.3),
    vx = -9.19,
    side = faceOf(e0, e1),
    q0 = side.at(0.3, 10.42, 0.24),
    q1 = side.at(5.0, 10.42, 0.24)
  twisted(
    m,
    [
      [R6, y6(R6), T6],
      [R6, q1[1], T6],
    ],
    [q0, q1],
    fine ? 8 : 2,
    P.tile,
  )
  twisted(
    m,
    [
      [R6, q1[1], T6],
      [R6, END, T6],
    ],
    [
      [e1[0], q1[1], 10.42 + 0.3],
      [vx, END, long(vx)],
    ],
    fine ? 6 : 1,
    P.tile,
  )
  const b0 = at(94, 59.54),
    b1 = at(94.27, 59.92),
    b2 = at(97.55, 64.51),
    b3 = at(104.39, 74.09),
    k = (END - b2[1]) / (b3[1] - b2[1]),
    b4: V2 = [b2[0] + (b3[0] - b2[0]) * k, END],
    drop = (q: V2): V3 => [q[0], q[1], six(q[0])]
  m.face([[R6, y6(R6), T6], [R6, END, T6], drop(b4), drop(b2), drop(b1), [b0[0], b0[1] + 0.3, six(b0[0])]], P.tile)
  tube(
    m,
    [
      [R6, y6(R6), T6],
      [R6, END + 0.05, T6],
    ],
    0.11,
    fine ? 8 : 3,
    P.tile,
  )
  slab(
    m,
    faceOf([WEST, END], b4),
    [
      [0, 7.5],
      [-b4[0] + WEST, 7.5],
      [-b4[0] + WEST, six(b4[0])],
      [WEST - R6, T6],
      [0, long(vx)],
    ],
    [],
    0,
    P.brick6,
    null,
  )
  // little saddle that joins the two roofs across the valley
  const cy = 3.15,
    cz = 13.85,
    xa = RIDGE - (TOP - cz) / K + 0.25,
    xb = R6 + (T6 - cz) / 1.5 - 0.25,
    dz = cz - long(vx) + 0.12,
    half = dz / 1.3
  for (const s of [-1, 1]) {
    const r: V3[] = [
      [xa, cy, cz],
      [xb, cy, cz],
      [vx, cy + s * half, cz - dz],
    ]
    m.face(s < 0 ? [...r].reverse().map((_, i) => r[[1, 2, 0][i]]) : [r[0], r[2], r[1]].reverse().reverse(), P.tile)
  }

  // ---- wing at the back of the courtyard
  const w0 = at(109.6, 80.72),
    w1 = at(117.43, 88.73),
    wx = (y: number) => w0[0] + ((w1[0] - w0[0]) * (y - w0[1])) / (w1[1] - w0[1]),
    S = 18,
    RY = 24.6,
    RZ = 13.6,
    Z0 = 9.62,
    NY = 28.8,
    NZ = 7.95
  slab(m, faceOf([wx(S), S], [WEST, S]), rect(0, 7.5, WEST - wx(S), Z0 + 0.05), [], 0, P.brick, null)
  m.face(
    [
      [wx(S), S - 0.2, Z0 - 0.12],
      [WEST, S - 0.2, Z0 - 0.12],
      [WEST + 0.2, 19.2, Z0 + 0.72],
      [-6.6, RY, RZ],
      [wx(RY), RY, RZ],
    ],
    P.tile,
  )
  m.face(
    [
      [wx(RY), RY, RZ],
      [-6.6, RY, RZ],
      [WEST + 0.2, 26.9, RZ - 2.3 * 1.345],
      [WEST + 0.2, NY, NZ],
      [wx(NY), NY, NZ],
    ],
    P.tile,
  )
  tube(
    m,
    [
      [wx(RY), RY, RZ],
      [-6.8, RY, RZ],
    ],
    0.11,
    fine ? 8 : 3,
    P.tile,
  )
  slab(m, faceOf([WEST, NY], [wx(NY), NY]), rect(0, 5, WEST - wx(NY), NZ), [], 0, P.brick, null)

  // ---- courtyard under glass
  const G = 8.35,
    west = (y: number) =>
      y < b3[1] ? b2[0] + ((b3[0] - b2[0]) * (y - b2[1])) / (b3[1] - b2[1]) : b3[0] + ((w0[0] - b3[0]) * (y - b3[1])) / (w0[1] - b3[1])
  m.face(
    [
      [WEST, END, G],
      [WEST, S, G],
      [wx(S), S, G],
      [west(b3[1]), b3[1], G],
      [west(END), END, G],
    ],
    P.flat,
  )
  const [gx0, gx1, gy0, gy1] = [-16.8, -10.8, 7, 17.7]
  prism(
    m,
    [
      [gx0, gy0],
      [gx1, gy0],
      [gx1, gy1],
      [gx0, gy1],
    ],
    G - 0.05,
    G + 0.42,
    { mat: 'paint', tint: '#c9cdcc' },
    { mat: 'lacquer', tint: '#3f5358' },
  )
  if (fine) {
    const bar = { mat: 'paint', tint: '#dfe3e2' } as const
    for (let i = 0; i <= 7; i++) box(m, [gx0 + ((gx1 - gx0) * i) / 7, (gy0 + gy1) / 2, G + 0.42], 0.1, gy1 - gy0, 0.08, 0, bar)
    for (let i = 0; i <= 11; i++) box(m, [(gx0 + gx1) / 2, gy0 + ((gy1 - gy0) * i) / 11, G + 0.42], gx1 - gx0, 0.1, 0.07, 0, bar)
  }

  // ---- dormers and skylights
  crane(out, 19.45, fine)
  // five small ones in a row over the courtyard, as their dark cheeks show in the aerial picture
  for (const y of [9.6, 11.5, 13.4, 15.3, 17.2]) shed(out, -8.5, y, 1.1, -1, long, 12.75, fine, 0.75)
  shed(out, -10.35, -3.0, 1.25, 1, six, 13.05, fine)
  const sky = (x: number, y: number, k: number, z: number) => {
    // k: rise of the roof per metre of x
    const n: V3 = [-k / Math.hypot(1, k), 0, 1 / Math.hypot(1, k)],
      g = new Face([x, y, z], n),
      frame = { mat: 'metal', tint: '#74797b' } as const
    if (!fine) return g.panel(m, -0.28, -0.46, 0.28, 0.46, 0.08, { mat: 'lacquer', tint: '#5d6f78' })
    g.block(m, -0.32, -0.5, 0.32, 0.5, -0.02, 0.07, frame)
    g.panel(m, -0.25, -0.43, 0.25, 0.43, 0.078, { mat: 'lacquer', tint: '#5d6f78' })
  }
  // snow guard: two rails on little posts that keep the snow off the pavement
  const guard = (a: V3, b: V3, s: 1 | -1) => {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9),
      p = (t: number, up: number): V3 => [a[0] + (b[0] - a[0]) * t + s * up * 0.5, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + up]
    for (const up of [0.1, 0.22]) tube(m, [p(0, up), p(1, up)], 0.012, 4, P.zinc)
    for (let i = 0; i <= n; i++) tube(m, [p(i / n, -0.06), p(i / n, 0.24)], 0.012, 4, P.zinc)
  }
  sky(-1.25, 12.7, -K, long(-1.25))
  sky(-1.25, 23.2, -K, long(-1.25))
  if (fine) {
    for (const y of [6.1, 8.15, 18.9]) sky(-7.9, y, K, long(-7.9))
    // white box on the north slope of the back wing
    // its foot lies below the tiles at the lower edge
    box(m, [-12.18, 25.9, RZ - 1.85 * 1.345 - 0.08], 0.8, 1.1, 1.2, 0, { mat: 'paint', tint: '#c9ccca' })
    // in two pieces, left and right of the crane dormer
    for (const [a, b] of [
      [0.6, 18.55],
      [20.35, LONG - 0.6],
    ])
      guard([-0.45, a, 10.98], [-0.45, b, 10.98], 1)
    // the eave of No. 6 is not parallel to its ridge
    const e = side.at(0.5, 10.95, -0.08),
      g6 = side.at(4.7, 10.95, -0.08)
    guard(e, g6, 1)
    const g = new Face([-12.4, 21.6, Z0 + (21.6 - S) * 0.603], [0, -0.516, 0.857])
    g.block(m, -0.5, -0.6, 0.5, 0.6, -0.02, 0.08, { mat: 'metal', tint: '#c4c8c8' })
    g.panel(m, -0.42, -0.52, 0.42, 0.52, 0.088, { mat: 'lacquer', tint: '#7e919b' })
  }
}

/** What people bump into: plain blocks as high as the eaves; the steps have boxes of their own. */
export function solid(out: Part) {
  const h = out.hit,
    a = at(104.91, 60.3),
    ring = (p: [number, number][]) => p.map(q => at(q[0], q[1]))
  prism(h, [[0, 0], [0, LONG], at(123.83, 84.19), [WEST, 6], a], LOW, EAVE)
  prism(
    h,
    ring([
      [94, 59.54],
      [102.28, 56.02],
      [104.91, 60.3],
      [109.6, 66.4],
      [104.39, 74.09],
      [97.55, 64.51],
      [94.27, 59.92],
    ]),
    LOW,
    10.4,
  )
  prism(
    h,
    ring([
      [104.39, 74.09],
      [109.6, 66.4],
      [123.58, 83.86],
      [117.43, 88.73],
      [109.6, 80.72],
    ]),
    LOW,
    8.3,
  )
}
