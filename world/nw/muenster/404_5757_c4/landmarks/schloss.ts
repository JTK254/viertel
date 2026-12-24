// Fürstbischöfliches Schloss, today the main building of the University of Münster (Johann Conrad Schlaun, 1767–1787).
// Seen from the city: x runs from the south wing (−) to the north wing (+), the front looks to −y, the garden is at +y.
// The ground plan follows the official survey to about 5 cm. Heights come from the laser survey and from photos whose cameras were worked
// out, details from photos. NOTES.md says what is measured and what is a guess.
import {
  balustrade,
  band,
  banded,
  clock,
  dormer,
  figure,
  front,
  GOLD,
  hole,
  holeOf,
  IRON,
  ironBalcony,
  mould,
  STONE,
  stoneWindow,
  vase,
  volute,
  wall,
  type Opening,
  type StoneWindow,
} from '../../../../../kit/classical.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import { add, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
// Colours are set in the game's daylight beside a photo from the axis, so that sunlit brick, slate, copper and foot come out like there.
const BRICK: Paint = { mat: 'brick', tint: '#7f3a24' },
  ASHLAR: Paint = { mat: 'dressed', tint: '#c1ae8b' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#343438' },
  /** The foot of the walls is a rougher, browner sandstone. It is what lets the palace stand on the ground. */
  PLINTH: Paint = { mat: 'rustic', tint: '#8a6641' },
  /** The back of the joints between the courses: 5 cm deep and black with soot. */
  JOINT: Paint = { mat: 'stone', tint: '#40372a' }
const COPPER: Paint = { mat: 'copper', tint: '#5b7f6c' },
  /** The wide aprons of the middle are far paler than all other copper; from the garden they are the brightest thing on the roof. */
  MINT: Paint = { mat: 'copper', tint: '#86bfa9' },
  /** Copper that faces the weather: the shaft of the tower and the gutters are nearly black-green. */
  OLD_COPPER: Paint = { mat: 'copper', tint: '#466155' },
  GUTTER: Paint = { mat: 'paint', tint: '#37413d' },
  /** Fresh white paint on wood. `paint` would show rust. */
  WHITE: Paint = { mat: 'lacquer', tint: '#e6e5de' }
const arc = (x: number, y: number, r: number, a0: number, a1: number, n = 5): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [x + Math.cos(a) * r, y + Math.sin(a) * r]
  })
const mirror = (p: V2[]): V2[] => p.map(q => [-q[0], q[1]] as V2).reverse()

/** Outline of the northern half, from the middle pavilion along the court, round the head pavilion and back through the garden side. */
const HALF: V2[] = [
  [11.5, 3.24],
  [19.95, 3.24],
  [19.95, 3.14],
  [26.4, 3.14],
  [26.4, 3.24],
  [35.4, 3.24],
  [35.4, -1.78],
  [35.3, -1.78],
  [35.3, -5.81],
  [35.4, -5.81],
  [35.4, -10.88],
  ...arc(35.03, -11.56, 0.68, 90, 180),
  [34.35, -14.46],
  [34.25, -14.46],
  [34.25, -18.42],
  [34.35, -18.42],
  ...arc(35.03, -21.46, 0.68, 180, 270),
  [38.53, -22.14],
  [38.53, -22.24],
  [46.68, -22.24],
  [46.68, -22.14],
  ...arc(50.2, -21.46, 0.68, 270, 360),
  [51.52, -18.6],
  [51.62, -18.6],
  [51.62, -14.5],
  [51.52, -14.5],
  [51.18, -11.9],
  [51, -11.45],
  [50.75, -11.2],
  [50.4, -11.08],
  [47.64, -11.08],
  [47.64, 17.1],
  ...arc(46.15, 17.1, 1.75, 0, 90, 7),
  [46.15, 18.75],
  [40.46, 18.75],
  [40.46, 18.85],
  [36.03, 18.85],
  [36.03, 18.75],
  ...arc(29.6, 18.74, 1.55, 0, 90, 7),
  [29.6, 20.19],
  [23.7, 20.19],
  [23.7, 20.29],
  [17.75, 20.29],
  [17.75, 20.19],
  [11.5, 20.19],
]
/** The same without small steps, for the roof. */
const ROOF: V2[] = [
  [10, 3.24],
  [35.4, 3.24],
  [35.4, -10.88],
  [34.35, -10.88],
  [34.35, -22.14],
  [50.95, -22.14],
  [51.5, -18.6],
  [51.5, -14.5],
  [50.95, -11.08],
  [47.64, -11.08],
  [47.64, 17.1],
  ...arc(46.05, 17.15, 1.6, 0, 90, 3),
  ...arc(29.6, 18.7, 1.5, 0, 90, 3),
  [10, 20.2],
]

/** How far the lower roof has moved in at height z: it leaves the gutter flat, like the brim of a hat, and then stands up steeply. */
const CURVE: V2[] = [
  [0.46, 14.84],
  [0.12, 15.04],
  [-0.24, 15.38],
  [-0.54, 15.9],
  [-0.75, 16.6],
  [-0.9, 17.5],
  [-1, 18.6],
]
const inset = (z: number) => {
  for (let i = 0; i + 1 < CURVE.length; i++)
    if (z <= CURVE[i + 1][1]) {
      const [a, b] = [CURVE[i], CURVE[i + 1]]
      return a[0] + ((b[0] - a[0]) * Math.max(0, z - a[1])) / (b[1] - a[1])
    }
  return -1
}
/** Middle of the stone front of a head pavilion, and of the gable above it. */
const GABLE = 42.605
/** The break between the steep and the flat roof, and the ridge. */
const BREAK = 18.95,
  RIDGE = 23.27

type Hole = Opening
const rect = holeOf
const ellipse = (f: Face, u: number, v: number, w: number, h: number, d = 0, n = 22): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 6.28319
    return f.at(u + (Math.cos(a) * w) / 2, v + (Math.sin(a) * h) / 2, d)
  })

/** A field sunk `d` into a wall. From the street you see it by the shadow along its top and one side. */
function sunk(w: number, h: number, d: number, side: Paint, back: Paint, round = 0): Part {
  const q = new Part(),
    a = hole(front(), 0, 0, w, h, round),
    b = hole(new Face([0, d, 0], [0, -1, 0]), 0, 0, w, h, round)
  q.m.paint(side)
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length
    q.m.face([a[i], a[j], b[j], b[i]])
  }
  // the plate at the back is larger than the hole: otherwise a gap as thin as a hair along the edge lets daylight through
  q.m.face(hole(new Face([0, d, 0], [0, -1, 0]), 0, -0.1, w + 0.2, h + 0.2, round), back)
  return q
}

/** A window of the palace: two leaves, each two panes wide. The white post and cross bar are 20 cm thick and stand in front of the glass, which
 *  is what one sees of these windows from afar. `closed`: a French window whose lowest metre is a white panel. */
function casement(o: StoneWindow & { w: number; h: number; closed?: number }, fine: boolean): Part {
  const deep = 0.22,
    { w, h } = o,
    p = stoneWindow({ fw: 0.1, frame: '#f4f3ee', deep, room: 'dark', ...o }, fine),
    f = front(),
    e = o.surround ?? 0.2
  if (!fine) {
    // from afar a window is a white and dark field in a stone frame; without the frame the wall jumps when the near model takes over
    const q = new Part()
    f.panel(q.m, -w / 2 - e, o.sill === 0 && !o.closed ? -e : 0, w / 2 + e, h + e, 0.03, STONE)
    return q.put(p, [0, -0.04, 0])
  }
  const foot = o.closed ?? 0.1
  f.block(p.m, -w / 2, 0, w / 2, foot, -deep, 0.04 - deep, WHITE)
  f.block(p.m, -0.1, foot, 0.1, h - 0.01, -deep, 0.05 - deep, WHITE)
  if (o.transom) f.block(p.m, -w / 2, o.transom * h - 0.1, w / 2, o.transom * h + 0.1, -deep, 0.07 - deep, WHITE)
  if (o.closed) for (const s of [-1, 1]) f.block(p.m, s * 0.36 - 0.22, 0.18, s * 0.36 + 0.22, foot - 0.14, 0.04 - deep, 0.055 - deep, WHITE)
  // the frame runs round the foot as well; there is no sill that stands out
  if (o.sill === 0 && !o.closed && e) f.block(p.m, -w / 2 - e, -e, w / 2 + e, 0, 0, 0.06, STONE)
  return p
}

type Gaube = {
  w: number
  h: number
  /** Width of the frame. */ e: number
  trim: Paint
  /** Bottom and top of the front, seen from the window's foot. */ low: number
  top: number
  /** How far the steep roof lies behind the front at height v. */ back: (v: number) => number
  /** The break of the roof: how far behind the front, and how high. */ edge: V2
  transom?: number
  bars: [number, number]
}
/** Dormer of a steep roof. Origin: middle of the window's foot, on the plane of its front. The white moulding at the break of the roof comes
 *  forward round its head, and the slates of the upper roof run on over it. */
function gaube(o: Gaube, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    { w, h, e, trim, low, top, back } = o,
    [y, z] = o.edge,
    W = w / 2 + e
  p.put(
    stoneWindow(
      { w, h, surround: 0, sill: 0, deep: 0.14, fw: 0.075, frame: '#f4f3ee', transom: o.transom ?? 0, bars: o.bars, room: 'dark', trim },
      fine,
    ),
    [0, 0, 0],
  )
  m.face([f.at(-W, low), f.at(W, low), f.at(W, top), f.at(-W, top)], trim, fine ? [hole(f, 0, 0, w, h)] : [])
  const n = fine ? 4 : 1
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map(k => low + ((top + 0.3 - low) * k) / n),
        q = [f.at(s * W, a), f.at(s * W, a, -back(a)), f.at(s * W, b, -back(b)), f.at(s * W, b)]
      m.face(s > 0 ? q : q.reverse(), SLATE)
    }
  // the moulding climbs towards the roof; the cheeks climb behind it, or the sky would show through
  for (const s of [-1, 1]) {
    const q = [f.at(s * W, top + 0.3), f.at(s * W, top + 0.3, -y - 0.1), f.at(s * W, z - 0.24, -y - 0.1)]
    m.face(s > 0 ? q : q.reverse(), SLATE)
  }
  if (fine) {
    f.block(m, -W - 0.07, low - 0.06, W + 0.07, low + 0.08, 0, 0.12, trim)
    f.block(m, -0.085, 0, 0.085, h, -0.14, -0.1, WHITE)
  }
  const line: V3[] = fine
    ? [
        [-W, y, z - 0.46],
        [-W, 0, top],
        [W, 0, top],
        [W, y, z - 0.46],
      ]
    : [
        [-W, 0, top],
        [W, 0, top],
      ]
  sweep(m, line, fine ? CROWN : [CROWN[0], CROWN[4]], 0, WHITE, false, false)
  const x = W + 0.25
  m.face(
    [
      [-x, -0.25, top + 0.36],
      [x, -0.25, top + 0.36],
      [x, y + 0.07, z + 0.06],
      [-x, y + 0.07, z + 0.06],
    ],
    SLATE,
  )
  return p
}
/** The white moulding at the break of the roof: [out, up]. */
const CROWN: V2[] = [
  [0, 0],
  [0.09, 0.04],
  [0.11, 0.14],
  [0.2, 0.22],
  [0.24, 0.36],
  [-0.06, 0.4],
]

/** Courses of stone with dark joints between `z0` and `z1`, over a wall `L` long. They stop at the frames of the windows at `at`. */
function courses(
  m: Mesh,
  f: Face,
  L: number,
  at: number[],
  z0: number,
  z1: number,
  n: number,
  frame: { half: number; z0: number; z1: number },
) {
  const s = (z1 - z0) / n
  for (let i = 0; i < n; i++) {
    const [a, b] = [z0 + i * s, z0 + (i + 1) * s],
      cut = b > frame.z0 + 0.06 && a < frame.z1 - 0.06 ? [...at].sort((p, q) => p - q) : [],
      ends = [0, ...cut.flatMap(u => [u - frame.half, u + frame.half]), L]
    for (let k = 0; k < ends.length; k += 2) {
      if (ends[k + 1] - ends[k] < 0.05) continue
      f.panel(m, ends[k], a, ends[k + 1], b, 0.012, JOINT)
      f.block(m, ends[k], a + 0.028, ends[k + 1], b - 0.028, 0, 0.075, STONE)
    }
  }
}

// ---- Carving. Every piece is put together from shapes that have a name: an egg, a limb, a scroll, a shield, a string of fruit. From the court
// they read as what they are; random lumps read as melted wax. The originals are of the 18th century.
/** Smooth egg with radii r, for heads, bellies, fruit and clouds. `tilt` turns it in the plane of the wall. */
function egg(m: Mesh, c: V3, r: V3, tilt = 0, n = 7) {
  const [k, s] = [Math.cos(tilt), Math.sin(tilt)],
    turn = (x: number, y: number, z: number): V3 => [x * k - z * s, y, x * s + z * k]
  m.sheet(n - 1, n + 1, (i, j) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (n - 2),
      a = ((j % n) / n) * 6.28319,
      q: V3 = [Math.cos(t) * Math.cos(a), Math.cos(t) * Math.sin(a), Math.sin(t)],
      p = turn(q[0] * r[0], q[1] * r[1], q[2] * r[2]),
      o = unit([q[0] / r[0], q[1] / r[1], q[2] / r[2]])
    return { p: add(c, p), n: turn(o[0], o[1], o[2]), u: a * r[0], v: t * r[2] }
  })
}
/** A scroll that lies on the wall: from its outer end at angle `from` it winds in round u, v. */
function curl(m: Mesh, f: Face, u: number, v: number, r: number, from: number, turns: number, w: number, d = 0.1) {
  const n = r > 0.21 ? 14 : 10
  tube(
    m,
    Array.from({ length: n }, (_, i): V3 => {
      const t = i / (n - 1),
        a = from + t * turns * 6.28319,
        k = r * (1 - 0.8 * t)
      return f.at(u + Math.cos(a) * k, v + Math.sin(a) * k, d + 0.06 * t)
    }),
    i => w * (0.55 + 0.45 * Math.sin((i / (n - 1)) * 3.1)),
    5,
  )
}
/** A string of leaves and fruit along a line on the wall; it is thickest in the middle unless `even`. */
function swag(m: Mesh, f: Face, line: V2[], r: number, seed: number, step = 0.8, d = 0.08) {
  const q = random(seed),
    L = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1])),
    all = L.reduce((a, b) => a + b, 0),
    n = Math.max(2, Math.round(all / (r * step)))
  for (let i = 0; i <= n; i++) {
    let s = (all * i) / n,
      k = 0
    while (k < L.length - 1 && s > L[k]) s -= L[k++]
    const t = Math.min(1, s / L[k]),
      [a, b] = [line[k], line[k + 1]],
      size = r * (0.62 + 0.38 * Math.sin((i / n) * Math.PI)) * (0.8 + q() * 0.4),
      off = (q() - 0.5) * r * 0.7
    egg(
      m,
      f.at(a[0] + (b[0] - a[0]) * t + off, a[1] + (b[1] - a[1]) * t + off * 0.6, d),
      [size, size * 0.8, size * (0.6 + q() * 0.5)],
      q() * 3,
      5,
    )
  }
}
/** Pointed leaf that grows from u, v in direction `a` along the wall and lifts its tip `up` off it. With `droop`
 *  it is a blunt leaf of a capital whose tip falls over. */
function leaf(m: Mesh, f: Face, u: number, v: number, a: number, l: number, w: number, d = 0.03, up = 0.3 * l, droop = 0) {
  const [c, s] = [Math.cos(a), Math.sin(a)],
    along = add(add([0, 0, 0], f.t, c), f.b, s),
    across = add(add([0, 0, 0], f.b, c), f.t, -s)
  m.sheet(
    5,
    3,
    (i, j) => {
      const t = i / 4,
        k = l * (t - (droop || 0.12) * t ** 3),
        h = (j - 1) * (w / 2) * (droop ? 1 - 0.55 * t ** 3 : Math.sin(Math.PI * Math.min(1, 0.18 + 0.82 * t)) ** 0.7)
      return {
        p: f.at(u + c * k - s * h, v + s * k + c * h, d + up * t * t - Math.abs(j - 1) * w * 0.16),
        n: unit(add(add(f.n, along, -1.4 * t * (up / l)), across, (j - 1) * 0.7)),
        u: h,
        v: k,
      }
    },
    true,
  )
}
/** Soot and lichen sit where rain does not reach: in the hollows close to the wall and on undersides. Darkens everything carved on `f` since
 *  vertex `from`; whatever stands `deep` off the wall stays clean. Without it carving is one pale lump as soon as you step back. */
function soot(m: Mesh, from: number, f: Face, deep: number) {
  for (let i = from; i < m.verts; i++) {
    const out = [0, 1, 2].reduce((q, k) => q + (m.pos[i * 3 + k] - f.o[k]) * f.n[k], 0),
      k = (0.72 + 0.28 * Math.max(0, Math.min(1, out / deep))) * (1 - 0.14 * Math.max(0, -m.nor[i * 4 + 2] / 127))
    for (let c = 0; c < 3; c++) m.col[i * 4 + c] *= k
  }
}
/** Slates that look to the garden are only ever seen against the light, and then the sky shines on them: beside the photos they came out four
 *  times too black. The light of the engine has no such shine for slate, so their tint is lighter, the steeper the slope the more. */
function sheen(m: Mesh) {
  const probe = new Part().m
  probe.paint(SLATE).vert(0, 0, 0, 0, 0, 1, 0, 0)
  for (let i = 0; i < m.verts; i++) {
    if ([0, 1, 2, 3].some(c => m.col[i * 4 + c] !== probe.col[c])) continue
    const k = Math.max(0, m.nor[i * 4 + 1] / 127) ** 1.5
    for (let c = 0; c < 3; c++) m.col[i * 4 + c] *= 1 + [0.8, 0.86, 0.98][c] * k
  }
}
/** Bulging shield or cartouche with a thick rolled edge: `w` × `h`, pointed at the foot, on the wall at u, v. */
function shield(m: Mesh, f: Face, u: number, v: number, w: number, h: number, d: number, edge: number) {
  const n = 16,
    out = (a: number): V2 => {
      const [c, s] = [Math.cos(a), Math.sin(a)]
      return [(c * w * (s < 0 ? 1 - 0.32 * s * s : 1 + 0.06 * Math.sin(a * 4))) / 2, (s * h) / 2]
    },
    at = (k: number, a: number): V3 => {
      const [x, y] = out(a)
      return f.at(u + x * k, v + y * k, d * (0.35 + 0.65 * (1 - k * k)))
    }
  m.sheet(4, n + 1, (i, j) => {
    const k = 1 - i / 3,
      a = ((j % n) / n) * 6.28319,
      [x, y] = out(a)
    return { p: at(k, a), n: unit(add(add(f.n, f.t, (x * k * 2.4 * d) / (w * w)), f.b, (y * k * 2.4 * d) / (h * h))), u: x * k, v: y * k }
  })
  tube(
    m,
    Array.from({ length: n + 1 }, (_, j) => at(1.02, ((j % n) / n) * 6.28319)),
    edge,
    5,
  )
}
/** Quarters and small signs on a shield: `d` is how far its middle stands out. What the real ones show is left open. */
function quarters(m: Mesh, f: Face, u: number, v: number, w: number, h: number, d: number) {
  for (const [a, b] of [
    [w, 0],
    [0, h],
  ])
    tube(
      m,
      [-0.4, -0.2, 0, 0.2, 0.4].map(t => f.at(u + a * t, v + b * t, d * (1 - 1.1 * t * t) + 0.01)),
      0.022 * w,
      4,
    )
  for (const s of [-1, 1]) {
    // bars in two quarters, a small beast in the two others; which arms they were is left open
    for (const q of [0.12, 0.22, 0.32])
      tube(
        m,
        [0.08, 0.2, 0.32].map(t => f.at(u + s * w * t, v + s * h * q, d * (1 - 1.1 * (t * t + q * q)) + 0.012)),
        0.026 * w,
        4,
      )
    const at = (x: number, y: number): V3 => f.at(u + s * w * x, v - s * h * y, d * (1 - 1.1 * (x * x + y * y)))
    egg(m, at(0.2, 0.2), [w * 0.09, d * 0.14, h * 0.05], s * 0.5, 6)
    egg(m, at(0.27, 0.27), [w * 0.045, d * 0.14, h * 0.045], 0, 5)
    for (const [x, y] of [
      [0.14, 0.12],
      [0.22, 0.12],
    ])
      egg(m, at(x, y), [w * 0.02, d * 0.1, h * 0.05], 0, 4)
  }
}
/** Head with hair, looking out of the wall; `r` is half its width. `small`: for heads high up on a wall, half the triangles. */
function head(m: Mesh, f: Face, u: number, v: number, r: number, d: number, tilt = 0, small = false) {
  const n = small ? 6 : 8
  egg(m, f.at(u, v, d), [r, r * 1.05, r * 1.3], tilt, n)
  egg(m, f.at(u, v + r * 0.42, d - r * 0.32), [r * 1.24, r, r * 1.22], tilt, n)
  egg(m, f.at(u, v - r * 0.08, d + r * 1.02), [r * 0.17, r * 0.22, r * 0.34], tilt, 4)
  if (small) return
  for (const s of [-1, 1]) {
    egg(m, f.at(u + s * r * 1.05, v - r * 0.35, d - r * 0.25), [r * 0.34, r * 0.4, r * 0.7], tilt + s * 0.25, 6)
    egg(m, f.at(u + s * r * 0.42, v + r * 0.32, d + r * 0.86), [r * 0.3, r * 0.14, r * 0.1], tilt, 4)
  }
}
/** Naked child, the favourite of the 18th century: seated or standing, facing −y, `h` tall. */
function putto(h: number, o: { sit?: boolean; arms?: [V3, V3]; wings?: boolean }): Part {
  const part = new Part(),
    m = part.m,
    k = h / (o.sit ? 0.8 : 1),
    P = (x: number, y: number, z: number): V3 => [x * k, y * k, z * k],
    hip = o.sit ? 0.16 : 0.42
  m.paint(STONE)
  egg(m, P(0, 0, hip + 0.1), [0.135 * k, 0.125 * k, 0.15 * k], 0, 8)
  egg(m, P(0, 0.01, hip + 0.25), [0.125 * k, 0.1 * k, 0.13 * k], 0, 8)
  head(m, front(), 0, (hip + 0.47) * k, 0.082 * k, -0.02 * k)
  for (const s of [-1, 1]) {
    const leg = o.sit
      ? [P(s * 0.07, 0, hip), P(s * 0.13, -0.22, hip + 0.04), P(s * 0.12, -0.24, hip - 0.24), P(s * 0.13, -0.32, hip - 0.27)]
      : [P(s * 0.07, 0, hip + 0.02), P(s * 0.1, -0.05, 0.22), P(s * 0.08, 0.02, 0.03), P(s * 0.1, -0.09, 0.02)]
    tube(m, leg, i => k * [0.082, 0.062, 0.042, 0.034][i], 6, undefined, true)
    const hand = o.arms?.[s < 0 ? 0 : 1] ?? [s * 0.2, -0.12, 0.12],
      a = P(s * 0.12, 0, hip + 0.33),
      b = P(hand[0], hand[1], hip + hand[2]),
      mid: V3 = [(a[0] + b[0]) / 2 + s * 0.05 * k, (a[1] + b[1]) / 2 + 0.02 * k, (a[2] + b[2]) / 2 - 0.03 * k]
    tube(m, [a, mid, b], i => k * [0.05, 0.043, 0.032][i], 6, undefined, true)
    if (o.wings)
      for (const back of [0, 1])
        m.sheet(
          4,
          3,
          (i, j) => {
            const t = i / 3
            return {
              p: P(
                s * (0.05 + 0.3 * t),
                0.1 + 0.05 * Math.sin(t * 3) + back * 0.02,
                hip + 0.33 + 0.2 * Math.sin(t * 2) - j * (0.13 - 0.05 * t),
              ),
              n: [0, back ? 1 : -1, 0],
              u: t,
              v: j,
            }
          },
          s > 0 === !!back,
        )
  }
  return part
}

/** Child that stands on the attic: it holds a bundle or an instrument before its chest, a cloth hangs from its hip. */
function child(h: number, turn: 1 | -1): Part {
  const p = putto(h, {
      arms: [
        [-0.06, -0.2, 0.16 + (turn > 0 ? 0.14 : 0)],
        [0.07, -0.2, 0.16 + (turn > 0 ? 0 : 0.14)],
      ],
    }),
    m = p.m,
    from = m.verts
  m.paint(STONE)
  egg(m, [0.02 * turn * h, -0.22 * h, 0.66 * h], [0.11 * h, 0.07 * h, 0.2 * h], turn * 0.5, 7)
  // the cloth goes round the hip and falls to the ground behind one leg; it also makes the figure stand firmly
  tube(
    m,
    [
      [-0.14 * turn * h, -0.06 * h, 0.5 * h],
      [0.02 * h, -0.14 * h, 0.44 * h],
      [0.16 * turn * h, -0.04 * h, 0.46 * h],
      [0.17 * turn * h, 0.06 * h, 0.24 * h],
      [0.14 * turn * h, 0.07 * h, 0],
    ],
    i => h * [0.05, 0.06, 0.075, 0.08, 0.1][i],
    7,
    undefined,
    true,
  )
  soot(m, from, new Face([0, 0.2 * h, 0], [0, -1, 0]), 0.2 * h)
  return p
}
/** Crown of a prince: a band of pearls, leaves on it, arches that meet under a ball. `w` wide, its foot at u, v. */
function crown(m: Mesh, f: Face, u: number, v: number, w: number, d: number) {
  const n = 9,
    r = w / 2,
    P = (a: number, k: number, z: number): V3 => f.at(u + Math.cos(a) * r * k, v + z * w, d + Math.sin(a) * r * k * 0.8)
  for (const [z, t] of [
    [0.05, 0.07],
    [0.2, 0.05],
  ])
    tube(
      m,
      Array.from({ length: n }, (_, i) => P((i / (n - 1)) * Math.PI, 1, z)),
      t * w,
      5,
    )
  for (let i = 0; i < 5; i++) {
    const a = ((i + 0.5) / 5) * Math.PI
    egg(m, P(a, 1.06, 0.34), [0.09 * w, 0.06 * w, 0.13 * w], 0, 5)
    tube(m, [P(a, 1.05, 0.3), P(a, 0.98, 0.55), P(a, 0.5, 0.74), P(a, 0.1, 0.72)], 0.04 * w, 4)
  }
  egg(m, f.at(u, v + 0.84 * w, d), [0.1 * w, 0.1 * w, 0.11 * w], 0, 6)
}
/** Shell of leaves between two scrolls, the ornament over most of the windows. */
function crest(m: Mesh, f: Face, u: number, v: number, w: number, d = 0.05) {
  const k = w / 2,
    from = m.verts
  for (let i = -2; i <= 2; i++) leaf(m, f, u + i * 0.09 * k, v - 0.05 * k, Math.PI / 2 - i * 0.5, 0.56 * k, 0.28 * k, d, 0.14 * k)
  egg(m, f.at(u, v + 0.02 * k, d + 0.05 * k), [0.13 * k, 0.12 * k, 0.12 * k], 0, 6)
  for (const s of [-1, 1]) {
    curl(m, f, u + s * 0.42 * k, v + 0.1 * k, 0.24 * k, s > 0 ? Math.PI : 0, -s * 1.1, 0.07 * k, d)
    leaf(m, f, u + s * 0.55 * k, v + 0.04 * k, s > 0 ? 0.25 : Math.PI - 0.25, 0.48 * k, 0.24 * k, d, 0.1 * k)
    leaf(m, f, u + s * 0.5 * k, v - 0.06 * k, s > 0 ? -0.35 : Math.PI + 0.35, 0.42 * k, 0.2 * k, d, 0.06 * k)
  }
  soot(m, from, f, d + 0.12 * k)
}
/** Clouds and other soft masses that swell out of a wall. `rows` is the outline from the foot up: height, reach to the left, reach to the
 *  right. The columns of the grid follow it, so the edge is a smooth line, and it dips behind the wall instead of standing on it.
 *  `domes` are the single puffs: x, height, radius, how far they stand out. */
function billow(
  m: Mesh,
  f: Face,
  rows: [number, number, number][],
  domes: [number, number, number, number][],
  o: {
    cols: number
    rows: number
    base: (x: number, z: number) => number
    bend?: (x: number) => number
    sink?: number
    small?: number
    seed?: number
  },
) {
  const { cols, rows: R, base } = o,
    q = random(o.seed ?? 7),
    // small puffs between the named ones; without them the mass looks like dough
    all = [
      ...domes,
      ...Array.from({ length: o.small ?? 0 }, (): [number, number, number, number] => {
        const r = rows[Math.floor(q() * rows.length)]
        return [(q() * 2 - 1) * Math.max(r[1], r[2]), r[0] + (q() - 0.5) * 0.7, 0.2 + q() * 0.24, 0.24 + q() * 0.3]
      }),
    ],
    [z0, z1] = [rows[0][0], rows[rows.length - 1][0]],
    sink = o.sink ?? 0.06,
    reach = (z: number, k: 1 | 2) => {
      const i = Math.min(
          rows.length - 2,
          Math.max(
            0,
            rows.findIndex((r, q) => q > 0 && z <= r[0]),
          ) - 1,
        ),
        [a, b] = [rows[Math.max(0, i)], rows[Math.max(0, i) + 1]]
      return a[k] + (b[k] - a[k]) * Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0])))
    },
    puff = (x: number, z: number) =>
      all.reduce((q, [u, v, r, h]) => Math.max(q, h * Math.sqrt(Math.max(0, 1 - ((x - u) ** 2 + (z - v) ** 2) / (r * r)))), 0),
    P = (t: number, s: number): { p: V3; k: number } => {
      const z = z0 + (z1 - z0) * s,
        // the outline is scalloped a little, as clouds are; the edge turns down over the last hand's width
        half = reach(z, t < 0 ? 1 : 2) + (domes.length ? 0.09 * Math.abs(Math.sin(z * 4.7 + (t < 0 ? 0 : 1.2))) : 0),
        x = t * half,
        e = Math.min(1, ((1 - Math.abs(t)) * half) / 0.24, (z - z0) * 4, (z1 - z) * 4),
        q = puff(x, z),
        d = (sink + base(x, z) + q) * Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)) - sink
      return { p: f.at(x, z, d - (o.bend?.(x) ?? 0)), k: domes.length ? 0.76 + 0.24 * Math.min(1, q / 0.28) : 1 }
    },
    first = m.verts,
    h = 0.012
  for (let j = 0; j <= R; j++)
    for (let i = 0; i <= cols; i++) {
      const t = (2 * i) / cols - 1,
        s = j / R,
        q = P(t, s),
        a = add(P(Math.min(1, t + h), s).p, P(Math.max(-1, t - h), s).p, -1),
        b = add(P(t, Math.min(1, s + h)).p, P(t, Math.max(0, s - h)).p, -1),
        n = unit([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]])
      m.vert(q.p[0], q.p[1], q.p[2], n[0], n[1], n[2], q.p[0], q.p[2], q.k)
    }
  for (let j = 0; j < R; j++)
    for (let i = 0; i < cols; i++) {
      const a = first + j * (cols + 1) + i,
        b = a + cols + 1
      m.tri(a, a + 1, b + 1)
      m.tri(a, b + 1, b)
    }
}
/** Mask over a window of the ground floor: a head under a shell, a collar of leaves, scrolls to both sides. Origin: its middle, on the wall. */
function mask(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front()
  if (!fine) {
    f.block(m, -0.22, -0.45, 0.22, 0.45, 0, 0.16, STONE)
    return p
  }
  m.paint(STONE)
  head(m, f, 0, 0.04, 0.155, 0.2)
  egg(m, f.at(0, 0.3, 0.14), [0.19, 0.13, 0.12], 0, 7)
  for (let i = -1; i <= 1; i++) leaf(m, f, i * 0.09, 0.3, Math.PI / 2 - i * 0.3, 0.3, 0.17, 0.14, 0.1)
  // beard and collar
  for (let i = -1; i <= 1; i++) leaf(m, f, i * 0.06, -0.1, -Math.PI / 2 + i * 0.2, 0.42, 0.16, 0.2, 0.02)
  for (const s of [-1, 1]) {
    curl(m, f, s * 0.27, 0.2, 0.13, s > 0 ? Math.PI : 0, -s * 1.3, 0.05, 0.08)
    curl(m, f, s * 0.23, -0.26, 0.12, s > 0 ? Math.PI : 0, s * 1.2, 0.045, 0.06)
    leaf(m, f, s * 0.34, 0.12, s > 0 ? -0.2 : Math.PI + 0.2, 0.4, 0.13, 0.03, 0.03)
  }
  soot(m, 0, f, 0.22)
  return p
}
/** Composite capital on a flat pilaster `w` wide that stands `d` off the wall: two rows of leaves, big scrolls at the corners, a flower between
 *  them, a slab. Origin: middle of its foot, on the wall. */
function capital(w: number, d: number, h: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    g = new Face([0, -d, 0], f.n)
  if (!fine) {
    f.block(m, -w * 0.58, h * 0.5, w * 0.58, h, 0, d + 0.12, STONE)
    return p
  }
  m.paint(STONE)
  f.block(m, -w * 0.47, 0, w * 0.47, h - 0.1, 0, d - 0.01)
  f.block(m, -w * 0.54, -0.07, w * 0.54, 0.01, 0, d + 0.05)
  const n = w > 0.7 ? 3 : 2,
    s = w / n
  for (let k = 0; k < n; k++) leaf(m, g, (k - (n - 1) / 2) * s, 0, Math.PI / 2, h * 0.5, s * 0.86, 0.04, 0.2, 0.42)
  for (let k = 0; k <= n; k++) leaf(m, g, (k - n / 2) * s * 0.92, h * 0.12, Math.PI / 2, h * 0.86, s * 0.8, 0.02, 0.22, 0.38)
  for (const q of [-1, 1]) {
    const u = q * (w * 0.5 + 0.02)
    volute(m, g.at(u, h - 0.31, 0.09), g.n, 0.19, 0.24)
    curl(m, g, u, h - 0.31, 0.18, q > 0 ? Math.PI * 0.7 : Math.PI * 0.3, -q * 1.4, 0.04, 0.22)
  }
  egg(m, g.at(0, h - 0.18, 0.12), [0.1, 0.1, 0.13], 0, 6)
  for (const q of [-1, 0, 1]) leaf(m, g, q * 0.04, h - 0.3, Math.PI / 2 - q * 0.8, 0.26, 0.13, 0.06, 0.1)
  soot(m, 0, g, 0.14)
  f.block(m, -w * 0.62, h - 0.12, w * 0.62, h, 0, d + 0.2, STONE)
  return p
}
/** The same round a column of radius `r`; only the three sides one can see have scrolls. Origin: middle of its foot. */
function roundCapital(r: number, h: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m
  if (!fine) return p
  lathe(
    m,
    [0, 0, 0],
    [
      [r * 1.1, -0.07],
      [r * 1.1, 0.01],
      [r * 0.98, 0.02],
      [r * 1.02, h * 0.55],
      [r * 1.25, h - 0.1],
    ],
    16,
    STONE,
  )
  const n = 8
  for (let k = 0; k < n; k++) {
    const side = (a: number) => new Face([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(a), Math.sin(a), 0]),
      a = (k / n) * 6.28319
    leaf(m, side(a), 0, 0, Math.PI / 2, h * 0.5, r * 0.66, 0.04, 0.2, 0.42)
    leaf(m, side(a + 0.3927), 0, h * 0.12, Math.PI / 2, h * 0.86, r * 0.64, 0.02, 0.22, 0.38)
  }
  for (const a of [Math.PI, -Math.PI / 2, 0]) {
    const f = new Face([Math.cos(a) * (r + 0.08), Math.sin(a) * (r + 0.08), 0], [Math.cos(a), Math.sin(a), 0]),
      from = m.verts
    for (const q of [-1, 1]) {
      volute(m, f.at(q * 0.5, h - 0.31, 0.06), f.n, 0.2, 0.24)
      curl(m, f, q * 0.5, h - 0.31, 0.19, q > 0 ? Math.PI * 0.7 : Math.PI * 0.3, -q * 1.4, 0.04, 0.19)
    }
    egg(m, f.at(0, h - 0.17, 0.1), [0.11, 0.1, 0.14], 0, 6)
    for (const q of [-1, 0, 1]) leaf(m, f, q * 0.05, h - 0.3, Math.PI / 2 - q * 0.8, 0.28, 0.14, 0.04, 0.1)
    soot(m, from, f, 0.12)
  }
  box(m, [0, 0, h - 0.12], 1.3, 1.3, 0.12, 0, STONE, true)
  return p
}
/** Slim vase with garlands and a tall bouquet that stands on the corners of the attic, `h` high. */
function urn(h: number, fine: boolean, seed = 1): Part {
  const p = new Part(),
    m = p.m,
    k = h / 2.4,
    profile: V2[] = [
      [0.3, 0],
      [0.3, 0.08],
      [0.19, 0.15],
      [0.15, 0.32],
      [0.2, 0.42],
      [0.34, 0.6],
      [0.42, 0.85],
      [0.41, 1.05],
      [0.33, 1.2],
      [0.35, 1.3],
      [0.46, 1.38],
      [0.45, 1.45],
      [0, 1.46],
    ]
  lathe(
    m,
    [0, 0, 0],
    (fine ? profile : [profile[0], profile[3], profile[6], profile[10]]).map(q => [q[0] * k, q[1] * k] as V2),
    fine ? 14 : 5,
    STONE,
  )
  if (!fine) {
    lathe(
      m,
      [0, 0, 1.4 * k],
      [
        [0.45 * k, 0],
        [0.4 * k, 0.5 * k],
        [0.05 * k, k],
      ],
      5,
      STONE,
    )
    return p
  }
  const r = random(seed)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.28319,
      f = new Face([Math.cos(a) * 0.38 * k, Math.sin(a) * 0.38 * k, 0], [Math.cos(a), Math.sin(a), 0])
    egg(m, f.at(0, 1.12 * k, 0.02), [0.09 * k, 0.08 * k, 0.1 * k], 0, 5)
    swag(
      m,
      f,
      [
        [-0.18 * k, 1.08 * k],
        [0, 0.86 * k],
        [0.18 * k, 1.08 * k],
      ],
      0.07 * k,
      i + seed,
      1.1,
      0.05,
    )
  }
  // the bouquet: three rings of leaves with fruit and flowers between them, drawn in to a point
  for (const [n, z, R, l] of [
    [8, 1.42, 0.3, 0.42],
    [7, 1.7, 0.26, 0.42],
    [5, 1.98, 0.14, 0.42],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28319 + z * 3,
        f = new Face([Math.cos(a) * R * k, Math.sin(a) * R * k, 0], [Math.cos(a), Math.sin(a), 0])
      leaf(m, f, 0, z * k, Math.PI / 2 + (r() - 0.5) * 0.7, l * k, 0.24 * k, 0.02, 0.16 * k)
      egg(m, f.at(0.1 * k, (z + 0.16 + r() * 0.08) * k, 0.03), [0.12 * k, 0.11 * k, 0.11 * k], 0, 5)
    }
  egg(m, [0, 0, 2 * k], [0.22 * k, 0.22 * k, 0.36 * k], 0, 7)
  return p
}
/** Two lanterns on one iron arm beside a door: square glass that widens upwards. Origin: on the wall, at the foot of the glass. */
function lanterns(fine: boolean): Part {
  const p = new Part()
  if (!fine) return p
  tube(
    p.m,
    [
      [-0.24, -0.26, -0.06],
      [0, -0.26, -0.14],
      [0.24, -0.26, -0.06],
    ],
    0.024,
    5,
    IRON,
  )
  tube(
    p.m,
    [
      [0, 0, -0.14],
      [0, -0.26, -0.14],
    ],
    0.026,
    5,
    IRON,
  )
  for (const s of [-1, 1]) {
    const at = (x: number, y: number, z: number): V3 => [s * 0.24 + x, -0.26 + y, z],
      r = (z: number) => 0.095 + 0.12 * z
    lathe(
      p.m,
      at(0, 0, -0.06),
      [
        [0.04, 0],
        [0.13, 0.06],
        [0.1, 0.08],
      ],
      4,
      IRON,
      Math.PI / 4,
      Math.PI * 2.25,
    )
    lathe(
      p.m,
      at(0, 0, 0),
      [
        [r(0) * 1.3, 0],
        [r(0.6) * 1.3, 0.6],
      ],
      4,
      { mat: 'lacquer', tint: '#c3c2ba' },
      Math.PI / 4,
      Math.PI * 2.25,
    )
    // iron bars at the four edges and in the middle of every side, a wide flat roof
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ])
      tube(p.m, [at(x * r(0) * 0.94, y * r(0) * 0.94, 0), at(x * r(0.6) * 0.94, y * r(0.6) * 0.94, 0.6)], x && y ? 0.016 : 0.009, 4, IRON)
    lathe(
      p.m,
      at(0, 0, 0.6),
      [
        [0.18, 0],
        [0.29, 0.02],
        [0.16, 0.09],
        [0, 0.13],
      ],
      4,
      IRON,
      Math.PI / 4,
      Math.PI * 2.25,
    )
  }
  return p
}
/** Three heads among leaves that carry a balcony. Origin: middle of the slab's underside, on the wall. */
function bracket(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front()
  if (!fine) return p
  m.paint(STONE)
  for (const [u, v, r, t] of [
    [0, -0.27, 0.125, 0],
    [-0.46, -0.3, 0.115, 0.25],
    [0.46, -0.3, 0.115, -0.25],
  ]) {
    head(m, f, u, v, r, 0.2, t)
    // hair in locks round the face, a collar of leaves under the chin
    for (const a of [0.9, 1.57, 2.24]) leaf(m, f, u, v + r * 0.5, a, r * 1.9, r * 1.1, 0.16, 0.08)
    for (const a of [-0.9, -1.57, -2.24]) leaf(m, f, u, v - r * 0.75, a, r * 1.8, r * 1.2, 0.14, 0.02)
  }
  for (const s of [-1, 1]) {
    curl(m, f, s * 0.72, -0.2, 0.17, s > 0 ? Math.PI / 2 : Math.PI / 2, -s * 1.2, 0.05, 0.08)
    swag(
      m,
      f,
      [
        [s * 0.72, -0.42],
        [s * 0.42, -0.66],
        [0, -0.88],
      ],
      0.13,
      s + 5,
      0.95,
      0.1,
    )
  }
  egg(m, f.at(0, -0.62, 0.14), [0.13, 0.12, 0.2], 0, 7)
  soot(m, 0, f, 0.2)
  return p
}

/** Round or oval window in a carved frame; `rich` is the one in the middle. Origin: its centre. */
function roundWindow(w: number, h: number, fine: boolean, rich = false): Part {
  const p = new Part(),
    f = front(),
    m = p.m,
    look = {
      w,
      h,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [2, 4] as [number, number],
      frame: '#f4f3ee',
      fw: 0.07,
      deep: 0.25,
      arch: 0,
      room: 'dark' as const,
    },
    g = new Face([-w / 2, 0, -h / 2], [0, -1, 0])
  if (!fine) {
    // a pane is square at the foot; a flat frame in front of it hides the corners, so the window is round from afar too
    p.panes.add(g, 0, 0, w, h, 0.06, look, 0.5)
    const k = rich ? 1 : 0.72,
      [a, b] = [ellipse(f, 0, 0, w, h, 0.1, 12), ellipse(f, 0, 0, w + k, h + k, 0.1, 12)]
    m.paint(STONE)
    for (let i = 0; i < 12; i++) m.face([b[i], b[(i + 1) % 12], a[(i + 1) % 12], a[i]])
    return p
  }
  p.panes.add(g, 0, 0, w, h, -0.25, look, 0.4)
  const ring = (k: number, d: number) => ellipse(f, 0, 0, w + 2 * k, h + 2 * k, d, rich ? 36 : 24),
    tier = (A: V3[], B: V3[], q: Paint) => {
      m.paint(q)
      for (let i = 0; i < A.length; i++) {
        const j = (i + 1) % A.length
        m.face([A[i], A[j], B[j], B[i]])
      }
    },
    /** Steps of the frame from the opening outwards: how far out, how far off the wall. */
    steps: V2[] = rich
      ? [
          [0, 0.1],
          [0.1, 0.1],
          [0.12, 0.17],
          [0.2, 0.2],
          [0.26, 0.17],
          [0.28, 0.12],
          [0.42, 0.12],
          [0.44, 0.2],
          [0.52, 0.2],
          [0.54, 0],
        ]
      : [
          [0, 0.1],
          [0.12, 0.1],
          [0.14, 0.16],
          [0.22, 0.18],
          [0.3, 0.14],
          [0.32, 0],
        ]
  tier(ring(0, 0.1), ring(0, -0.25), STONE)
  tier(ring(0, -0.19), ring(-0.07, -0.19), WHITE)
  f.block(m, -0.07, -h / 2 + 0.03, 0.07, h / 2 - 0.03, -0.24, -0.17, WHITE)
  for (let i = 0; i + 1 < steps.length; i++) tier(ring(...steps[i + 1]), ring(...steps[i]), STONE)
  const from = m.verts
  m.paint(STONE)
  if (!rich) {
    // a head with leaves over the window, a shell below
    const z = h / 2 + 0.42
    head(m, f, 0, z, 0.17, 0.26, 0, true)
    for (let i = -3; i <= 3; i++) leaf(m, f, i * 0.05, z + 0.12, Math.PI / 2 - i * 0.42, 0.34, 0.17, 0.16, 0.12)
    for (const s of [-1, 1]) {
      curl(m, f, s * 0.36, z + 0.02, 0.2, s > 0 ? Math.PI : 0, -s * 1.2, 0.06, 0.16)
      leaf(m, f, s * 0.3, z - 0.1, s > 0 ? -0.5 : Math.PI + 0.5, 0.5, 0.2, 0.17, 0.08)
      leaf(m, f, s * 0.52, z - 0.32, s > 0 ? -0.95 : Math.PI + 0.95, 0.45, 0.18, 0.17, 0.05)
    }
    crest(m, f, 0, -h / 2 - 0.38, 0.95, 0.16)
    soot(m, from, new Face(f.at(0, 0, 0.1), f.n), 0.2)
    return p
  }
  const on = (a: number, r: number): V2 => [Math.cos(a) * (w / 2 + r), Math.sin(a) * (h / 2 + r)]
  // a lion's head at the upper left with a cloth that falls from it down the side and ends in a roll, flowers over the middle, a vase that
  // hangs upside down among leaves on the right
  billow(
    m,
    new Face([-1.4, 0, 0], f.n),
    [
      [-0.55, 0.1, 0.02],
      [-0.4, 0.16, 0.14],
      [0, 0.16, 0.14],
      [0.6, 0.1, 0.2],
      [1.05, 0.06, 0.34],
      [1.4, 0.02, 0.5],
    ],
    [],
    { cols: 14, rows: 8, base: (x, z) => 0.18 + 0.06 * Math.sin(x * 34 + z * 2) },
  )
  tube(m, [f.at(-1.42, -0.72, 0.12), f.at(-1.3, -0.4, 0.14)], 0.13, 8, undefined, true)
  egg(m, f.at(-0.72, 1.56, 0.3), [0.34, 0.26, 0.3], 0.2, 9)
  head(m, f, -0.76, 1.52, 0.17, 0.5, 0.15)
  for (let i = 0; i < 11; i++) leaf(m, f, -0.74, 1.54, 0.35 + i * 0.571, 0.52, 0.24, 0.42, -0.16)
  for (let i = 0; i < 9; i++) {
    const [u, v] = on(1.75 + i * 0.17, 0.32)
    leaf(m, f, u, v, 1.75 + i * 0.17 + Math.PI / 2, 0.55, 0.34, 0.2, 0.08)
  }
  for (const [a, r, k] of [
    [1.5, 0.42, 0.17],
    [1.36, 0.6, 0.15],
    [1.22, 0.38, 0.16],
    [1.05, 0.5, 0.14],
    [0.9, 0.36, 0.13],
    [0.78, 0.58, 0.15],
  ]) {
    const [u, v] = on(a, r)
    egg(m, f.at(u, v, 0.26), [k, k * 0.8, k], a, 6)
    for (let q = 0; q < 4; q++) leaf(m, f, u, v, a + q * 1.57 + 0.4, 0.34, 0.18, 0.18, 0.1)
  }
  tube(
    m,
    [
      [1.24, 1.05],
      [1.34, 0.75],
      [1.3, 0.45],
      [1.28, 0.3],
      [1.28, 0.05],
      [1.28, -0.02],
    ].map(q => f.at(q[0], q[1], 0.24)),
    i => [0.12, 0.23, 0.2, 0.1, 0.08, 0.16][i],
    9,
    undefined,
    true,
  )
  swag(
    m,
    f,
    [
      [1.18, 1.1],
      [1.02, 1.32],
      [0.62, 1.5],
    ],
    0.14,
    17,
    0.75,
    0.2,
  )
  soot(m, from, new Face(f.at(0, 0, 0.08), f.n), 0.24)
  return p
}
/** The carving between the round window and the window of the first floor: a hood broken in the middle, in the gap a shield under a child that
 *  leans on it, strings of flowers down both sides of the lower window. Origin: middle of the wall, z as on the building. */
function cartouche(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    arm: V2[] = [
      [1.86, 10.42],
      [1.55, 10.46],
      [1.25, 10.6],
      [1, 10.84],
      [0.82, 11.14],
      [0.74, 11.42],
    ]
  if (!fine) {
    m.paint(STONE)
    for (const s of [-1, 1]) {
      const [a, b] = [s > 0 ? arm[5] : ([-1.86, 10.42] as V2), s > 0 ? arm[0] : ([-0.74, 11.42] as V2)]
      mould(
        m,
        f,
        [a, b],
        [
          [0, 0],
          [0.25, 0.2],
          [0, 0.36],
        ],
      )
    }
    egg(m, f.at(0, 11, 0.1), [0.5, 0.25, 0.75], 0, 5)
    return p
  }
  for (const s of [-1, 1]) {
    const l = s > 0 ? [...arm].reverse() : arm.map(q => [-q[0], q[1]] as V2)
    mould(
      m,
      f,
      l,
      [
        [0, 0],
        [0.09, 0.03],
        [0.1, 0.11],
        [0.2, 0.18],
        [0.27, 0.24],
        [0.28, 0.35],
        [0, 0.4],
      ],
      STONE,
    )
    const end = [
      [0, 0],
      [0.1, 0.11],
      [0.28, 0.35],
      [0, 0.4],
    ].map(q => f.at(s * 1.86, 10.42 + q[1], q[0]))
    m.face(s > 0 ? end.reverse() : end)
  }
  const from = m.verts
  m.paint(STONE)
  shield(m, f, 0, 10.72, 1, 1.05, 0.22, 0.075)
  for (const s of [-1, 1]) {
    curl(m, f, s * 0.68, 11.28, 0.24, s > 0 ? Math.PI * 1.2 : -Math.PI * 0.2, -s * 1.4, 0.085, 0.16)
    curl(m, f, s * 0.52, 10.3, 0.17, s > 0 ? Math.PI : 0, s * 1.2, 0.055, 0.12)
    leaf(m, f, s * 0.45, 10.95, s > 0 ? 0.9 : Math.PI - 0.9, 0.5, 0.24, 0.12, 0.12)
    leaf(m, f, s * 0.5, 10.6, s > 0 ? 0.1 : Math.PI - 0.1, 0.42, 0.22, 0.08, 0.1)
    // a wing behind the child
    for (let i = 0; i < 4; i++)
      leaf(m, f, s * 0.18, 11.45, s > 0 ? 0.75 - i * 0.28 : Math.PI - 0.75 + i * 0.28, 0.72 - i * 0.07, 0.2, 0.12, 0.05)
    swag(
      m,
      f,
      [
        [s * 1.34, 10.35],
        [s * 1.4, 9.7],
        [s * 1.36, 9],
        [s * 1.4, 8.35],
      ],
      0.12,
      25 + s,
      0.95,
      0.08,
    )
    for (let i = 0; i < 6; i++) leaf(m, f, s * 1.38, 10.25 - i * 0.33, -Math.PI / 2 + (i % 2 ? 0.7 : -0.7), 0.36, 0.17, 0.05, 0.1)
    curl(m, f, s * 1.36, 10.35, 0.13, s > 0 ? Math.PI : 0, -s * 1.2, 0.045, 0.1)
  }
  for (let i = -2; i <= 2; i++) leaf(m, f, i * 0.06, 10.22, -Math.PI / 2 + i * 0.45, 0.34, 0.17, 0.12, 0.08)
  soot(m, from, f, 0.24)
  p.put(
    putto(1.15, {
      sit: true,
      arms: [
        [-0.34, -0.1, 0.12],
        [0.34, -0.14, 0.06],
      ],
    }),
    [0.02, -0.26, 10.98],
    0.2,
  )
  return p
}

function palace({ fine }: Context): Part {
  const out = new Part(),
    m = out.m,
    /** Top of the walls, under the cornice. */
    top = 14.15
  // ---- the parts everything is made of. Panes counted in photos: two in every leaf; four below the cross bar and two above on the ground
  // floor, five and three on the first floor, four in all on the second.
  const brickG = casement({ w: 1.43, h: 2.64, surround: 0.24, sill: 0, transom: 0.67, bars: [2, 4] }, fine),
    stoneG = casement({ w: 1.43, h: 2.64, surround: 0.28, sill: 0, transom: 0.67, bars: [2, 4], proud: 0.085 }, fine),
    brickM = casement({ w: 1.45, h: 3.38, arch: 0.24, surround: 0.24, transom: 0.62, bars: [2, 5], apron: 0.86 }, fine),
    stoneM = casement({ w: 1.45, h: 4.11, arch: 0.24, surround: 0.25, sill: 0, transom: 0.698, bars: [2, 8], closed: 1.076 }, fine),
    brickZ = casement({ w: 1.43, h: 1.6, surround: 0.2, sill: 0, transom: 0, bars: [2, 4] }, fine),
    stoneZ = casement({ w: 1.43, h: 1.6, surround: 0.24, sill: 0, transom: 0, bars: [2, 4] }, fine),
    brickField = sunk(1.43, 0.97, 0.07, BRICK, BRICK),
    stoneField = sunk(1.43, 0.97, 0.07, STONE, ASHLAR)
  if (fine) {
    const f = front()
    brickM.m.paint(STONE)
    // a small face among leaves sits on every keystone
    for (const [q, v] of [
      [brickM.m, 3.5],
      [stoneM.m, 4.24],
    ] as [Mesh, number][]) {
      q.paint(STONE)
      const from = q.verts
      for (const [a, l] of [
        [1.57, 0.34],
        [0.95, 0.3],
        [2.19, 0.3],
        [0.1, 0.36],
        [3.04, 0.36],
        [-0.5, 0.3],
        [3.64, 0.3],
        [-1.57, 0.32],
      ])
        leaf(q, f, 0, v, a, l, 0.17, 0.06, 0.05)
      soot(q, from, f, 0.12)
    }
    head(brickM.m, f, 0, 3.5, 0.12, 0.17, 0, true)
    stoneM.m.paint(STONE)
    head(stoneM.m, f, 0, 4.24, 0.13, 0.18, 0, true)
    for (const s of [-1, 1])
      swag(
        stoneM.m,
        f,
        [
          [s * 0.2, 4.36],
          [s * 0.55, 4.3],
          [s * 0.84, 4.08],
        ],
        0.085,
        3 + s,
        1.05,
        0.09,
      )
    stoneZ.m.paint(STONE)
    crest(stoneZ.m, f, 0, 1.72, 0.95, 0.09)
  }
  const D = gaube(
      {
        w: 1.06,
        h: 1.78,
        e: 0.27,
        trim: STONE,
        low: -0.2,
        top: 2.05,
        back: v => Math.max(0, 0.05 - inset(15.9 + v)),
        edge: [1.05, BREAK - 15.9],
        transom: 0.7,
        bars: [2, 4],
      },
      fine,
    ),
    balcony = ironBalcony(1.95, 0.4, 0.88, fine),
    heads = bracket(fine),
    rail = new Part()
  if (fine) {
    const y = -0.09
    for (const z of [0.06, 0.55, 0.62])
      tube(
        rail.m,
        [
          [-0.7, y, z],
          [0.7, y, z],
        ],
        0.014,
        4,
        IRON,
      )
    for (let i = 0; i < 11; i++)
      tube(
        rail.m,
        [
          [-0.65 + i * 0.13, y, 0.06],
          [-0.65 + i * 0.13, y, 0.6],
        ],
        0.009,
        3,
        IRON,
      )
  }
  /** Side entrance of a head pavilion on the court: a glazed door over a flight of six steps, with lanterns. */
  const entry = casement({ w: 1.43, h: 3.48, surround: 0.28, sill: 0, transom: 0.72, bars: [2, 7], closed: 0.72, proud: 0.085 }, fine)
  if (fine) {
    const f = front()
    for (let i = 0; i < 6; i++) f.block(entry.m, -1.25, -1, 1.25, -i * 0.167, 0, 0.95 + i * 0.31, { mat: 'dressed', tint: '#a99c83' })
    for (const s of [-1, 1]) {
      tube(
        entry.m,
        [f.at(s * 1.15, -0.95, 2.5), f.at(s * 1.15, 0, 2.5), f.at(s * 1.15, 0.92, 0.9), f.at(s * 1.15, 0.92, 0.06)],
        0.022,
        5,
        IRON,
      )
      entry.put(lanterns(fine), f.at(s * 1.32, 2.15, 0.06))
    }
  }
  const axis = (u: number, stone = false, door = false): Hole[] => [
    door ? { u, v: 1, part: entry, ring: rect(1.43, 3.48) } : { u, v: 1.84, part: stone ? stoneG : brickG, ring: rect(1.43, 2.64) },
    stone ? { u, v: 5.95, part: stoneM, ring: rect(1.45, 4.11, 0.24) } : { u, v: 6.68, part: brickM, ring: rect(1.45, 3.38, 0.24) },
    { u, v: 12.02, part: stone ? stoneZ : brickZ, ring: rect(1.43, 1.6) },
    ...(fine ? [{ u, v: 10.72, part: stone ? stoneField : brickField, ring: rect(1.43, 0.97) }] : []),
  ]
  const chimney = new Part()
  box(chimney.m, [0, 0, 0], 1.25, 1.75, 2.5, 0, { mat: 'plaster', tint: '#cfc5a8' })
  box(chimney.m, [0, 0, 2.5], 1.45, 1.95, 0.14, 0, STONE, true)
  if (fine) {
    for (const s of [-1, 1]) box(chimney.m, [0, s * 0.7, 2.64], 1, 0.08, 0.28, 0, GUTTER)
    box(chimney.m, [0, 0, 2.92], 1.35, 1.85, 0.08, 0, COPPER, true)
  }
  // small three-cornered openings that let air under the roof: a white frame round a dark hole, slates on both cheeks
  const vent = new Part(),
    gablet = (w: number, h: number, y: number): V3[] => [
      [-w, y, 0],
      [w, y, 0],
      [0, y, h],
    ]
  vent.m.face(gablet(0.44, 0.52, 0), fine ? WHITE : SLATE)
  if (fine)
    vent.m.face(
      gablet(0.27, 0.31, -0.02).map(q => [q[0], q[1], q[2] + 0.08] as V3),
      { mat: 'plain', tint: '#1b1a19' },
    )
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * 0.5, -0.07, -0.02],
      [0, 1.1, 0.6],
      [0, -0.07, 0.6],
    ]
    vent.m.face(s > 0 ? q : q.reverse(), SLATE)
  }

  // ---- wings: the same plan mirrored
  for (const side of [1, -1] as const) {
    /** One stretch of wall; `axes` are distances from its first corner, `iron` the ones with a balcony, `roof` the ones with a dormer above. */
    const run = (
      a: V2,
      b: V2,
      axes: number[],
      o: { stone?: boolean; iron?: number[]; roof?: number[]; rail?: boolean; door?: boolean } = {},
    ) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        at = (u: number) => (side > 0 ? u : L - u),
        [p, q]: V2[] =
          side > 0
            ? [a, b]
            : [
                [-b[0], b[1]],
                [-a[0], a[1]],
              ],
        f = wall(
          out,
          p,
          q,
          0,
          top,
          o.stone ? ASHLAR : BRICK,
          axes.flatMap(u => axis(at(u), o.stone, o.door)),
          fine,
        )
      if (o.stone) {
        m.paint(ASHLAR)
        m.face([f.at(0, 0, -0.14), f.at(0, 0), f.at(0, top), f.at(0, top, -0.14)])
        m.face([f.at(L, 0), f.at(L, 0, -0.14), f.at(L, top, -0.14), f.at(L, top)])
        if (fine) {
          for (const u of [0.3, L - 0.3]) f.block(m, u - 0.3, 5.8, u + 0.3, top, 0, 0.06, ASHLAR)
          courses(m, f, L, axes.map(at), 1, 5.2, 11, { half: 0.995, z0: o.door ? 1 : 1.56, z1: 4.76 })
        }
      }
      if (fine)
        for (const u of axes) {
          // the cellar windows are small and lie in the foot of the wall
          f.panel(m, at(u) - 0.52, 0.24, at(u) + 0.52, 0.72, 0.172, JOINT)
          f.panel(m, at(u) - 0.49, 0.24, at(u) + 0.49, 0.69, 0.178, { mat: 'stone', tint: '#8f6f48' })
          if (o.rail) out.on(f, rail, at(u), 12.02)
        }
      if (o.door) {
        const u = at(axes[0])
        out.hit.face([f.at(u - 1.25, 0, 2.8), f.at(u + 1.25, 0, 2.8), f.at(u + 1.25, 1, 0.95), f.at(u - 1.25, 1, 0.95)])
        out.hit.face([f.at(u - 1.25, 1, 0.95), f.at(u + 1.25, 1, 0.95), f.at(u + 1.25, 1, 0), f.at(u - 1.25, 1, 0)])
      }
      for (const u of o.iron ?? []) {
        out.on(f, balcony, at(u), 5.94, 0.06)
        if (fine) out.on(f, heads, at(u), 5.72, 0.08)
      }
      for (const u of o.roof ?? []) out.on(f, D, at(u), 15.9, 0.05)
      return f
    }
    const x = (v: number) => side * v,
      X = (k: number, from: number) => 21.685 + 2.97 * (k - 4) - from,
      bend = (pts: V2[]) => {
        const q = side > 0 ? pts : mirror(pts)
        for (let i = 0; i + 1 < q.length; i++) wall(out, q[i], q[i + 1], 0, top, BRICK, [], fine)
      },
      /** Round corner on the garden side: a field of brick between two strips of dressed stone. `stone` says for every piece of the curve
       *  which it is; the strips have the same courses as the stone parts of the walls. */
      round = (pts: V2[], stone: boolean[]) => {
        const q = side > 0 ? pts : mirror(pts),
          is = side > 0 ? stone : [...stone].reverse()
        for (let i = 0; i + 1 < q.length; i++) {
          wall(out, q[i], q[i + 1], 0, top, is[i] ? ASHLAR : BRICK, [], fine)
          if (!fine || !is[i]) continue
          // neighbours of the same kind are drawn as one strip, so that the courses run round without a gap
          if (i && is[i - 1]) continue
          let k = i + 1
          while (k < is.length && is[k]) k++
          const l = q.slice(i, k + 1),
            strip = (profile: V2[], p: Paint, caps: boolean) => sweep(m, l, profile, 0, p, false, caps),
            s = 4.2 / 11
          strip(
            [
              [0.012, 1],
              [0.012, 5.2],
            ],
            JOINT,
            false,
          )
          for (let j = 0; j < 11; j++)
            strip(
              [
                [0, 1.028 + j * s],
                [0.075, 1.028 + j * s],
                [0.075, 0.972 + (j + 1) * s],
                [0, 0.972 + (j + 1) * s],
              ],
              STONE,
              true,
            )
          strip(
            [
              [0, 5.8],
              [0.06, 5.8],
              [0.06, top],
            ],
            ASHLAR,
            true,
          )
        }
      }
    run(
      [11.5, 3.24],
      [19.95, 3.24],
      [1, 2, 3].map(k => X(k, 11.5)),
      { roof: [X(2, 11.5), X(3, 11.5)] },
    )
    run([19.95, 3.14], [26.4, 3.14], [X(4, 19.95), X(5, 19.95)], {
      stone: true,
      iron: [X(4, 19.95), X(5, 19.95)],
      roof: [X(4, 19.95), X(5, 19.95)],
    })
    run(
      [26.4, 3.24],
      [35.4, 3.24],
      [6, 7, 8].map(k => X(k, 26.4)),
      { roof: [X(6, 26.4), X(7, 26.4)] },
    )
    // the court side of a head pavilion: three axes, a step, five axes. One frame of the five is half hidden by the step in the photo from
    // the court, which is why one counts seven at first. Only four of them have a dormer
    const inner = run([35.4, 3.24], [35.4, -1.78], [1.54, 4.04], { roof: [1.54] })
    // it runs on behind the wall of the wing. If it ended in the corner, the sun would shine past its end and draw a bright line there
    inner.panel(m, side > 0 ? -1.2 : 5.02, 0, side > 0 ? 0 : 6.22, top, 0, BRICK)
    run([35.3, -1.78], [35.3, -5.81], [2.015], { stone: true, iron: [2.015], roof: [2.015], door: true })
    run([35.4, -5.81], [35.4, -10.88], [1.42, 4.04], { roof: [4.04] })
    bend([[35.4, -10.88], ...arc(35.03, -11.56, 0.68, 90, 180)])
    run([34.35, -11.56], [34.35, -14.46], [1.85], { rail: true })
    run([34.25, -14.46], [34.25, -18.42], [1.98], { stone: true, iron: [1.98], roof: [1.98], rail: true })
    run([34.35, -18.42], [34.35, -21.46], [1.65], { rail: true })
    bend(arc(35.03, -21.46, 0.68, 180, 270))
    // front of the head pavilion
    run([35.03, -22.14], [38.53, -22.14], [2], { roof: [2], rail: true })
    const F = run([38.53, -22.24], [46.68, -22.24], [2.075, 6.075], { stone: true, iron: [2.075, 6.075], rail: true })
    run([46.68, -22.14], [50.2, -22.14], [1.52], { roof: [1.52], rail: true })
    bend(arc(50.2, -21.46, 0.68, 270, 360))
    if (fine) {
      // brick shows in one wide field behind the carving and in two slots beside the corner strips
      F.panel(m, 3.39, 7.04, 4.76, 13.98, 0.012, BRICK)
      for (const s of [-1, 1]) F.panel(m, 4.075 + s * 3.27 - 0.065, 7.04, 4.075 + s * 3.27 + 0.065, 13.98, 0.012, BRICK)
      trophy(m, new Face(F.at(4.075, 0), F.n))
    }
    gable(side * GABLE, F.o[1])
    bend([
      [50.88, -21.46],
      [51.52, -18.6],
    ])
    run([51.62, -18.6], [51.62, -14.5], [2.05], { stone: true, iron: [2.05], roof: [2.05] })
    bend([
      [51.52, -14.5],
      [51.18, -11.9],
      [51, -11.45],
      [50.75, -11.2],
      [50.4, -11.08],
      [47.64, -11.08],
    ])
    run(
      [47.64, -11.08],
      [47.64, 17.1],
      Array.from({ length: 9 }, (_, i) => 2.2 + i * 2.97),
      { roof: [1, 3, 5, 7].map(i => 2.2 + i * 2.97) },
    )
    round([[47.6, 17.1], ...arc(46.15, 17.1, 1.75, 0, 90, 7), [46.15, 18.7]], [true, true, false, false, false, true, true, true, true])
    run([46.15, 18.75], [40.46, 18.75], [1.45, 4.25], { roof: [4.25] })
    run([40.46, 18.85], [36.03, 18.85], [2.215], { stone: true, iron: [2.215], roof: [2.215] })
    run([36.03, 18.75], [31.15, 18.75], [1.35, 3.6], { roof: [1.35, 3.6] })
    round([...arc(29.6, 18.74, 1.55, 0, 90, 7), [29.6, 20.1]], [true, true, true, false, false, true, true, true])
    run([29.6, 20.19], [23.7, 20.19], [1.47, 4.43], { roof: [4.43] })
    run([23.7, 20.29], [17.75, 20.29], [1.49, 4.46], { stone: true, iron: [1.49, 4.46], roof: [1.49, 4.46] })
    run([17.75, 20.19], [11.5, 20.19], [1.6, 4.57], { roof: [1.6] })

    // mouldings all the way round, then the roof
    const P = side > 0 ? HALF : mirror(HALF),
      R = side > 0 ? ROOF : mirror(ROOF),
      /** The gable of the head pavilion stands on the cornice: gutter and brim stop on both sides of it. */
      gap = (path: V2[]) => {
        const [a, b] = [side * GABLE - 3.8, side * GABLE + 3.8],
          i = path.findIndex((p, k) => p[1] < -22 && p[0] < a && (path[k + 1]?.[0] ?? 0) > b),
          y = path[i][1]
        return [
          [...path.slice(0, i + 1), [a, y]],
          [[b, y], ...path.slice(i + 1)],
        ] as V2[][]
      }
    if (fine) {
      // A second skin 60 cm inside. The walls are as thin as paper, and the shadow map is too coarse to notice a wall right behind a ledge:
      // on the shaded side the sun shone through and drew a bright line along the foot and the string course
      sweep(m, P, SKIN, 0, JOINT, false, false)
      sweep(
        m,
        P,
        [
          [0.16, 0],
          [0.14, 0.86],
          [0.08, 0.98],
          [-0.06, 1],
        ],
        0,
        PLINTH,
      )
      sweep(
        m,
        P,
        [
          [-0.06, 5.18],
          [0.07, 5.22],
          [0.1, 5.34],
          [0.04, 5.4],
          [0.04, 5.54],
          [0.14, 5.62],
          [0.2, 5.68],
          [0.2, 5.8],
          [-0.06, 5.86],
        ],
        0,
        STONE,
      )
      sweep(
        m,
        P,
        [
          [-0.06, 14.02],
          [0.06, 14.06],
          [0.06, 14.2],
          [0.14, 14.27],
          [0.14, 14.4],
          [0.3, 14.52],
          [0.44, 14.6],
          [0.48, 14.76],
          [-0.5, 14.95],
        ],
        0,
        STONE,
      )
      for (const l of gap(P))
        sweep(
          m,
          l,
          [
            [0.44, 14.72],
            [0.57, 14.74],
            [0.62, 14.86],
            [0.54, 14.87],
            [0.42, 14.84],
          ],
          0,
          OLD_COPPER,
        )
    } else {
      sweep(
        m,
        R,
        [
          [0.14, 0],
          [0.1, 1],
        ],
        0,
        PLINTH,
      )
      sweep(
        m,
        R,
        [
          [0, 14.05],
          [0.44, 14.6],
          [0.5, 14.86],
        ],
        0,
        STONE,
      )
    }
    const curve = fine ? CURVE : CURVE.filter((_, i) => i % 2 === 0)
    sweep(m, R, curve.slice(fine ? 2 : 1), 0, SLATE, false, false)
    for (const l of gap(R)) sweep(m, l, curve.slice(0, fine ? 3 : 2), 0, SLATE, false, false)
    sweep(
      m,
      R,
      (fine ? CROWN : [CROWN[0], CROWN[4], CROWN[5]]).map(v => [v[0] - 1, v[1]] as V2),
      BREAK - 0.46,
      WHITE,
      false,
      false,
    )
    const T = RIDGE,
      /** The upper slates start on top of the white moulding, a hand inside its edge, so that no sky shows between the two. */
      e = BREAK - 0.09,
      q = (l: V3[]) => {
        const p = l.map(v => [x(v[0]), v[1], v[2]] as V3)
        if (side < 0) p.reverse()
        // three corners at a time: the ridge of a head pavilion is not quite parallel to its eaves
        for (let i = 1; i + 1 < p.length; i++) m.face([p[0], p[i], p[i + 1]], SLATE)
      }
    q([
      [8, 11.7, T],
      [8, 4.08, e],
      [36.24, 4.08, e],
      [41.5, 11.7, T],
    ])
    q([
      [28.7, 11.7, T],
      [28.7, 19.36, e],
      [8, 19.36, e],
      [8, 11.7, T],
    ])
    q([
      [28.7, 17.88, e],
      [28.7, 19.36, e],
      [28.7, 11.7, T],
    ])
    q([
      [28.7, 11.7, T],
      [41.5, 11.7, T],
      [46.8, 17.88, e],
      [28.7, 17.88, e],
    ])
    {
      const l = (
        [
          [8, 4.1],
          [36.6, 4.1],
          [36.6, -12],
          [46.8, -12],
          [46.8, 17.6],
          [30.3, 17.8],
          [29.2, 19.2],
          [8, 19.25],
        ] as V2[]
      ).map(v => [x(v[0]), v[1], e - 0.03] as V3)
      m.face(side > 0 ? l : l.reverse(), SLATE)
    }
    // From the main roof one ridge runs forward over the wing. Over the front of the head pavilion it meets a short level ridge that lies
    // across, 2.75 m long and 5.5 m behind the wall: the surface model has it, and so have the photos taken from the court.
    const G: V3 = [41.35, -16.65, T],
      H: V3 = [44.1, -16.65, T],
      J: V3 = [41.5, 11.7, T],
      C: V3 = [41.75, -6, T]
    q([J, [36.24, 4.08, e], [36.24, -11.72, e], C])
    q([C, [36.24, -11.72, e], [35.19, -11.72, e]])
    q([C, [35.19, -11.72, e], [35.19, -21.3, e], G])
    q([G, [35.19, -21.3, e], [50.11, -21.3, e], H])
    q([H, [50.11, -21.3, e], [50.66, -18.6, e], [50.66, -14.5, e], [50.11, -11.92, e]])
    q([H, [50.11, -11.92, e], [46.8, -11.92, e], G])
    q([G, [46.8, -11.92, e], [46.8, 17.88, e], J])
    for (const [u, v] of [
      [17.2, 13.55],
      [30, 13.55],
      [43, 10.9],
      [43, -11.2],
    ])
      out.put(chimney, [x(u), v, 21.5])
    // counted and placed after the photos from the axis and from the court
    for (const [u, v, turn] of [
      [15.7, 5.5, 0],
      [22.9, 5.5, 0],
      [30.4, 5.5, 0],
      [36.25, -17.7, (-side * Math.PI) / 2],
      [37.15, -7.3, (-side * Math.PI) / 2],
      [37.15, 1.2, (-side * Math.PI) / 2],
      [40.1, 16.75, Math.PI],
      [33.6, 16.75, Math.PI],
    ])
      out.put(vent, [x(u), v, e + 0.8], turn)
    if (fine)
      for (const [u, v] of [
        [11.95, 3.08],
        [35.22, 3.06],
        [47.8, -10.9],
        [11.95, 20.35],
      ]) {
        tube(
          m,
          [
            [x(u), v, 0],
            [x(u), v, 14.4],
          ],
          0.06,
          7,
          GUTTER,
        )
        for (const z of [2, 6.2, 10.4])
          lathe(
            m,
            [x(u), v, z],
            [
              [0.085, 0],
              [0.085, 0.1],
            ],
            7,
            GUTTER,
          )
      }
    for (const s of [-1, 1])
      if (fine)
        for (const u of [14, 20, 26, 32])
          tube(
            m,
            [
              [x(u), s < 0 ? 4.5 : 19, e + 0.3],
              [x(u + 5.5), s < 0 ? 4.5 : 19, e + 0.3],
            ],
            0.02,
            4,
            IRON,
          ) // snow rails
  }

  /** The carving between the two middle axes of a head pavilion: crown and shield, a second shield that hangs askew, a cloth, a cord with a
   *  tassel. Measured from one straight-on photo; which arms they carry is left out. */
  function trophy(m: Mesh, f: Face) {
    m.paint(STONE)
    crown(m, f, 0, 13.62, 0.62, 0.1)
    shield(m, f, 0, 12.92, 0.98, 1.4, 0.3, 0.065)
    quarters(m, f, 0, 12.92, 0.98, 1.4, 0.3)
    for (const s of [-1, 1]) {
      curl(m, f, s * 0.5, 13.45, 0.2, s > 0 ? Math.PI : 0, -s * 1.3, 0.06)
      curl(m, f, s * 0.47, 12.4, 0.19, s > 0 ? Math.PI : 0, s * 1.2, 0.055)
      swag(
        m,
        f,
        [
          [s * 0.62, 13.15],
          [s * 0.6, 12.6],
        ],
        0.09,
        40 + s,
      )
    }
    swag(
      m,
      f,
      [
        [-0.35, 12.18],
        [0, 12.05],
        [0.35, 12.18],
      ],
      0.11,
      44,
    )
    crown(m, f, -0.05, 11.42, 0.6, 0.12)
    const t = 0.22,
      A: Face = new Face(f.at(0.02, 10.75), f.n, unit(add(add([0, 0, 0], f.t, Math.cos(t)), f.b, Math.sin(t))))
    shield(m, A, 0, 0, 0.98, 1.32, 0.34, 0.06)
    quarters(m, A, 0, 0, 0.98, 1.32, 0.34)
    curl(m, f, -0.5, 11.15, 0.18, 0, 1.2, 0.055)
    curl(m, f, 0.52, 11.25, 0.18, Math.PI, -1.2, 0.055)
    swag(
      m,
      f,
      [
        [-0.55, 10.85],
        [-0.5, 10.2],
        [-0.28, 9.95],
      ],
      0.1,
      47,
    )
    swag(
      m,
      f,
      [
        [0.52, 10.4],
        [0.36, 9.9],
        [0.42, 9.2],
      ],
      0.1,
      48,
    )
    // cloth with deep folds
    m.sheet(6, 9, (i, j) => {
      const v = i / 5,
        a = j / 8 - 0.5,
        w = 0.42 + 0.46 * v,
        d = 0.14 + 0.07 * Math.sin(j * 1.9) * (1 - 0.3 * v),
        k = 0.42 * Math.cos(j * 1.9)
      return { p: f.at(a * w - 0.08 + 0.1 * v, 8.85 + 1.3 * v - 0.16 * Math.cos(a * 7), d), n: unit(add(f.n, f.t, -k)), u: a, v }
    })
    tube(m, [f.at(-0.05, 8.95, 0.12), f.at(0.06, 8.5, 0.12), f.at(-0.02, 8.1, 0.1), f.at(0, 7.65, 0.09)], 0.035, 5)
    for (const s of [-1, 1]) curl(m, f, s * 0.13, 8.55, 0.12, s > 0 ? Math.PI : 0, s, 0.035, 0.08)
    egg(m, f.at(0, 7.62, 0.1), [0.075, 0.075, 0.08], 0, 6)
    egg(m, f.at(0, 7.38, 0.1), [0.085, 0.08, 0.2], 0, 7)
  }

  /** The stone gable over the two middle axes of a head pavilion. It stands on the cornice in the plane of the stone wall below, swings in from
   *  a wide foot and carries a cornice that rises in a curve to a pedestal. Outline read from two photos taken straight on. */
  function gable(cx: number, y: number) {
    const p = new Part(),
      g = p.m,
      f = front(),
      right: V2[] = [
        [3.84, 14.76],
        [3.86, 15.08],
        [4.05, 15.57],
        [3.9, 15.78],
        [3.64, 16.09],
        [3.48, 16.45],
        [3.41, 16.95],
        [3.39, 17.5],
        [3.39, 18.68],
      ],
      /** Underside of the cornice, from the corner to the middle. */
      rise: V2[] = [
        [3.74, 18.66],
        [3, 18.68],
        [2.4, 18.74],
        [1.83, 18.87],
        [1.22, 19.07],
        [0.68, 19.33],
        [0.42, 19.52],
        [0, 19.54],
      ],
      line: V2[] = [...rise.map(v => [-v[0], v[1]] as V2), ...rise.slice(0, -1).reverse()],
      ring: V2[] = [...right, ...rise.slice(1), ...[...right, ...rise.slice(1, -1)].map(v => [-v[0], v[1]] as V2).reverse()],
      niche = (g: Face) => hole(g, 0, 15.62, 1.39, 3, 0.25)
    const W = casement({ w: 1.45, h: 1.78, surround: 0.22, sill: 0, transom: 0, bars: [2, 4] }, fine)
    g.face(
      ring.map(v => f.at(v[0], v[1])),
      ASHLAR,
      fine ? [...[-2, 2].map(u => hole(f, u, 16.03, 1.45, 1.78)), niche(f)] : [],
    )
    for (const u of [-2, 2]) p.on(f, W, u, 16.03)
    // the sides run back into the roof; where they swing out rain has dressed them with copper
    const sides = fine ? right : [right[0], right[2], right[5], right[8]]
    for (let i = 0; i + 1 < sides.length; i++) {
      const [a, b] = [sides[i], sides[i + 1]]
      g.paint(a[1] > 15.3 && a[1] < 16.8 ? COPPER : ASHLAR)
      g.face([f.at(a[0], a[1], 0), f.at(a[0], a[1], -2.4), f.at(b[0], b[1], -2.4), f.at(b[0], b[1], 0)])
      g.face([f.at(-b[0], b[1], 0), f.at(-b[0], b[1], -2.4), f.at(-a[0], a[1], -2.4), f.at(-a[0], a[1], 0)])
    }
    // a strip of copper leads the rain from its foot over the cornice
    sweep(
      g,
      [
        [-3.82, 0],
        [3.82, 0],
      ],
      [
        [0.47, 14.72],
        [0.52, 14.79],
        [0, 14.96],
      ],
      0,
      COPPER,
    )
    const CORNICE: V2[] = fine
      ? [
          [-2.2, 0],
          [0, 0],
          [0.07, 0.04],
          [0.08, 0.13],
          [0.25, 0.23],
          [0.35, 0.3],
          [0.38, 0.45],
          [-2.4, 0.52],
        ]
      : [
          [0, 0],
          [0.38, 0.45],
          [-2.4, 0.52],
        ]
    mould(g, f, line, CORNICE, STONE)
    g.face(CORNICE.map(v => f.at(3.74, 18.66 + v[1], v[0])).reverse(), STONE)
    g.face(
      CORNICE.map(v => f.at(-3.74, 18.66 + v[1], v[0])),
      STONE,
    )
    if (!fine) {
      f.panel(g, -0.69, 15.62, 0.69, 18.6, 0.03, BRICK)
      g.paint(STONE)
      egg(g, f.at(0, 17.2, 0.1), [0.5, 0.14, 0.9], 0, 5)
    } else {
      p.on(f, sunk(1.39, 3, 0.1, STONE, BRICK, 0.25), 0, 15.62)
      // a thin moulding under the cornice that breaks off at the niche
      for (const s of [-1, 1]) {
        const l = rise.slice(1, 6).map(v => [s * Math.min(3.39, v[0] + 0.05), v[1] - 0.3] as V2)
        mould(
          g,
          f,
          s > 0 ? l.reverse() : l,
          [
            [0, 0],
            [0.08, 0.05],
            [0.08, 0.11],
            [0, 0.15],
          ],
          STONE,
        )
        // edge strips that follow the outline
        for (let i = 3; i + 1 < right.length; i++) {
          const [a, b] = [right[i], right[i + 1]],
            q = [
              f.at(s * (a[0] - 0.42), a[1], 0.05),
              f.at(s * a[0], a[1], 0.05),
              f.at(s * b[0], b[1], 0.05),
              f.at(s * (b[0] - 0.42), b[1], 0.05),
            ]
          g.face(s > 0 ? q : q.reverse(), ASHLAR)
        }
        // wreaths, leaves and fruit lie on the slopes
        const from = g.verts
        g.paint(STONE)
        tube(
          g,
          Array.from({ length: 11 }, (_, i) => f.at(s * 0.98 + Math.cos(i * 0.628) * 0.23, 20.1 + Math.sin(i * 0.628) * 0.23, 0.16)),
          0.1,
          6,
        )
        for (let i = 0; i < 7; i++) leaf(g, f, s * 0.98, 20.08, 0.2 + i * 0.44, 0.52, 0.24, 0.1, 0.05)
        swag(
          g,
          f,
          [
            [s * 1.25, 19.78],
            [s * 1.7, 19.53],
            [s * 2.45, 19.3],
          ],
          0.2,
          60 + s,
          0.66,
          0.2,
        )
        for (const [u, v, a] of [
          [1.45, 19.75, 0.9],
          [1.75, 19.62, 0.5],
          [2.1, 19.46, 0.7],
          [2.45, 19.34, 0.2],
        ])
          leaf(g, f, s * u, v, s > 0 ? a : Math.PI - a, 0.42, 0.2, 0.2, 0.06)
        soot(g, from, new Face(f.at(0, 0, -0.15), f.n), 0.45)
      }
      const from = g.verts
      g.paint(STONE)
      // a bearded head under a hat of leaves, between two scrolls that run round it
      head(g, f, 0, 19.27, 0.23, 0.4)
      egg(g, f.at(0, 18.98, 0.42), [0.16, 0.14, 0.2], 0, 6)
      for (let i = -3; i <= 3; i++) leaf(g, f, i * 0.05, 19.47, Math.PI / 2 - i * 0.42, 0.34, 0.17, 0.36, 0.1)
      for (let i = -3; i <= 3; i++) leaf(g, f, i * 0.07, 18.86, -Math.PI / 2 + i * 0.4, 0.42, 0.2, 0.2, 0.1)
      for (const s of [-1, 1]) {
        curl(g, f, s * 0.4, 19.12, 0.34, s > 0 ? Math.PI * 0.55 : Math.PI * 0.45, -s * 1.35, 0.075, 0.22)
        curl(g, f, s * 0.44, 18.72, 0.18, s > 0 ? Math.PI : 0, s * 1.1, 0.05, 0.14)
      }
      crown(g, f, -0.02, 18.02, 0.62, 0.05)
      shield(g, f, 0.04, 17.3, 1.08, 1.3, 0.2, 0.08)
      quarters(g, f, 0.04, 17.3, 1.08, 1.3, 0.2)
      for (const [u, v, a, l] of [
        [-0.5, 17.55, 2.5, 0.42],
        [-0.55, 17.25, 3, 0.4],
        [-0.45, 17.8, 2, 0.36],
        [0.55, 17.2, 0.2, 0.36],
        [0.5, 16.85, -0.5, 0.4],
        [0.42, 16.5, -0.7, 0.42],
      ])
        leaf(g, f, u, v, a, l, 0.2, 0.05, 0.14)
      swag(
        g,
        f,
        [
          [0.6, 17],
          [0.62, 16.6],
          [0.42, 16.2],
        ],
        0.1,
        70,
        0.8,
        0.08,
      )
      // the lute the child plays, its neck to the upper right
      egg(g, f.at(-0.02, 16.62, 0.42), [0.26, 0.12, 0.19], 0.75, 8)
      tube(g, [f.at(0.1, 16.75, 0.44), f.at(0.95, 17.68, 0.28), f.at(1.04, 17.7, 0.2)], i => [0.05, 0.045, 0.06][i], 6, undefined, true)
      // books at its feet
      box(g, [0.3, -0.3, 15.36], 0.82, 0.56, 0.14, 0.12, STONE)
      box(g, [0.24, -0.28, 15.5], 0.66, 0.5, 0.13, -0.14, STONE)
      soot(g, from, f, 0.3)
      p.put(
        putto(1.3, {
          sit: true,
          arms: [
            [0.1, -0.22, 0.2],
            [0.3, -0.16, 0.36],
          ],
        }),
        [-0.3, -0.26, 15.72],
        0.25,
      )
      // A cloth lies under all this. It spills over the cornice, draws together and ends in the crown of the carving below.
      const lerp = (t: V2[], z: number) => {
          for (let i = 0; i + 1 < t.length; i++)
            if (z <= t[i + 1][0]) return t[i][1] + ((t[i + 1][1] - t[i][1]) * (z - t[i][0])) / (t[i + 1][0] - t[i][0])
          return t[t.length - 1][1]
        },
        half: V2[] = [
          [13.95, 0.15],
          [14.3, 0.2],
          [14.6, 0.36],
          [14.8, 0.66],
          [15.05, 1.02],
          [15.5, 0.8],
        ],
        out: V2[] = [
          [13.95, 0.12],
          [14.25, 0.2],
          [14.42, 0.36],
          [14.58, 0.54],
          [14.8, 0.62],
          [15.05, 0.56],
          [15.3, 0.44],
          [15.5, 0.2],
        ],
        first = g.verts
      g.sheet(12, 17, (i, j) => {
        const z = 13.96 + (1.54 * i) / 11,
          a = j / 8 - 1,
          b = j * 1.75,
          open = Math.min(1, (z - 13.9) * 1.1)
        return {
          p: f.at(a * lerp(half, z), z - (z > 14.7 ? 0.2 * a * a : 0), lerp(out, z) + 0.075 * Math.sin(b) * open - 0.1 * a * a),
          n: unit(add(add(f.n, f.t, -0.75 * Math.cos(b) + a * 0.4), f.b, z > 14.7 ? 0.5 : -0.25)),
          u: a,
          v: z,
        }
      })
      for (let i = first; i < g.verts; i++) {
        const k = 0.87 + 0.13 * Math.sin(((i - first) % 17) * 1.75)
        for (let c = 0; c < 3; c++) g.col[i * 4 + c] *= k
      }
      for (const s of [-1, 1]) {
        curl(g, f, s * 0.98, 15.08, 0.16, s > 0 ? Math.PI : 0, -s * 1.1, 0.055, 0.5)
        leaf(g, f, s * 0.5, 15.12, s > 0 ? 0.35 : Math.PI - 0.35, 0.75, 0.3, 0.5, 0.05)
        leaf(g, f, s * 0.12, 14.2, s > 0 ? 0.9 : Math.PI - 0.9, 0.42, 0.2, 0.2, 0.25)
      }
    }
    // pedestal, bowl, and what lies on it: an open book, a closed one across it
    f.block(g, -0.4, 19.9, 0.4, 20.34, -1, 0.22, STONE)
    lathe(
      g,
      [0, 0.15, 20.34],
      fine
        ? [
            [0.3, 0],
            [0.3, 0.07],
            [0.17, 0.16],
            [0.15, 0.32],
            [0.22, 0.44],
            [0.2, 0.52],
            [0.26, 0.62],
            [0.38, 0.76],
            [0.55, 0.88],
            [0.55, 0.93],
            [0, 0.94],
          ]
        : [
            [0.28, 0],
            [0.15, 0.32],
            [0.53, 0.96],
          ],
      fine ? 14 : 5,
      STONE,
    )
    if (fine) {
      // thin open books that stick out over the rim, rolled sheets and an instrument thrown on top of them
      for (const [u, z, w, d, turn] of [
        [-0.34, 21.13, 0.86, 0.62, 0.16],
        [0.36, 21.14, 0.9, 0.6, -0.22],
        [0.05, 21.22, 0.95, 0.52, 0.5],
        [-0.12, 21.29, 0.62, 0.44, -0.35],
      ])
        box(g, [u, 0.12, z], w, d, 0.075, turn, STONE, true)
      tube(g, [f.at(-0.62, 21.36, 0.12), f.at(0.12, 21.5, 0.05)], 0.055, 7, STONE, true)
      tube(g, [f.at(-0.3, 21.4, -0.2), f.at(0.72, 21.38, 0.02)], 0.05, 7, STONE, true)
      g.paint(STONE)
      egg(g, f.at(-0.24, 21.46, 0.02), [0.24, 0.1, 0.16], 0.25, 7)
      egg(g, f.at(0.16, 21.44, 0.1), [0.17, 0.09, 0.13], -0.3, 6)
    } else box(g, [0, 0.12, 21.2], 1.8, 0.66, 0.3, 0, STONE, true)
    out.put(p, [cx, y, 0])
  }
  pavilion(out, fine)
  gates(out, fine)
  sheen(m)
  // ---- solid bodies
  for (const q of [HALF, mirror(HALF)]) prism(out.hit, q, -0.5, 21)
  // on the garden side the solid wall stands where it is drawn, or one walks through the door and falls off the landing
  const back: V2[] = [
    [11.66, 22.4],
    [10.95, 23.04],
    [7.32, 23.04],
    [1.75, 23.42],
  ]
  prism(out.hit, [...mirror(FRONT), ...FRONT, ...back, ...mirror(back)], -0.5, 24)
  return out
}

/** Profile of the hidden second skin behind the walls. */
const SKIN: V2[] = [
  [-0.6, 0.3],
  [-0.6, 14],
]
/** Wall line of the middle pavilion, centre to north corner: it swells out towards the city. */
const FRONT: V2[] = [
  [1.67, 0.07],
  [3.28, 0.32],
  [5.73, 1.23],
  [7.44, 2.43],
  [9.74, 2.39],
  [11.6, 2.48],
]
/** Line of the entablature, in front of the columns. */
const ENTABLATURE: V2[] = [
  [1.75, -0.7],
  [2.98, -0.52],
  [6.36, 0.74],
  [7.6, 1.44],
  [7.75, 1.86],
  [9.6, 1.84],
  [10.9, 1.6],
  [11.45, 1.85],
  [11.98, 2.35],
  [11.98, 22.6],
  [11.5, 23.15],
  [7.7, 23.4],
  [7.7, 23.75],
  [1.6, 24.1],
]
const lineY = (x: number) => {
  const a = Math.abs(x)
  if (a < 1.75) return -0.7
  for (let i = 0; i + 1 < 4; i++) {
    const [p, q] = [ENTABLATURE[i], ENTABLATURE[i + 1]]
    if (a <= q[0]) return p[1] + ((q[1] - p[1]) * (a - p[0])) / (q[0] - p[0])
  }
  return 1.6
}

/** The two doors of the middle: white, two leaves with narrow glazed panels, a solid lintel, a low fan of upright panes under the arch, and a
 *  carved group above it. On the garden side lights stand beside the leaves, on the city side plain panels. Origin: middle of the sill. */
function entrance(garden: boolean, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    [w, h, rise] = [3.15, 3.85, 0.62],
    deep = fine ? 0.34 : -0.03,
    glass = (u0: number, v0: number, u1: number, v1: number, bars: [number, number], arch = 0, d = 0.07) =>
      p.panes.add(
        new Face([u0, 0, v0], f.n),
        0,
        0,
        u1 - u0,
        v1 - v0,
        d - deep,
        { w: u1 - u0, h: v1 - v0, sill: 0, sashes: 1, transom: 0, bars, frame: '#f4f3ee', fw: 0.045, deep, arch, room: 'dark' },
        0.4,
      )
  m.face(
    hole(f, 0, 0, w, h, rise).map(q => add(q, f.n, -deep)),
    WHITE,
  )
  glass(-1.46, 3.1, 1.46, 3.78, [12, 2], 0.56, 0.02)
  const LEAF: [number, number, number, number] = [0.22, 0.36, 0.86, 2.4]
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [LEAF[0], LEAF[2]] : [-LEAF[2], -LEAF[0]]
    glass(a, LEAF[1], b, LEAF[3], [3, garden ? 5 : 6])
    if (garden) glass(s > 0 ? 1.23 : -1.45, LEAF[1], s > 0 ? 1.45 : -1.23, LEAF[3], [1, 5])
  }
  if (!fine) {
    band(m, f, w, h, rise, 0.22, 0.12, STONE)
    egg(m, f.at(0, 4.6, 0.1), [1.2, 0.2, 0.42], 0, 5)
    return p
  }
  // the reveal, the sill and the frame round the arch
  const ring = hole(f, 0, 0, w, h, rise)
  m.paint(STONE)
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]]
    m.face([a, b, add(b, f.n, -deep), add(a, f.n, -deep)])
  }
  band(m, f, w, h, rise, 0.2, 0.09, STONE)
  band(m, f, w, h, rise, 0.07, 0.14, STONE, 0, 0.13)
  // woodwork: posts, lintel and leaves, each a little in front of the other
  const wood = (u0: number, v0: number, u1: number, v1: number, d: number) => f.block(m, u0, v0, u1, v1, -deep, d - deep, WHITE)
  wood(-w / 2, 2.66, w / 2, 3.08, 0.1)
  wood(-w / 2, 3.02, w / 2, 3.1, 0.15)
  for (const s of [-1, 1]) {
    wood(s * 1.12 - 0.05, 0, s * 1.12 + 0.05, 2.7, 0.13)
    wood(s * 1.54 - 0.05, 0, s * 1.54 + 0.05, 3.2, 0.08)
    // rails and stiles of a leaf round its glass
    const x = (v: number) => s * v,
      bar = (a: number, v0: number, b: number, v1: number, d: number) => wood(Math.min(x(a), x(b)), v0, Math.max(x(a), x(b)), v1, d)
    bar(0.01, 0.02, LEAF[0], 2.62, 0.1)
    bar(LEAF[2], 0.02, 1.06, 2.62, 0.1)
    bar(LEAF[0], 0.02, LEAF[2], LEAF[1], 0.1)
    bar(LEAF[0], LEAF[3], LEAF[2], 2.62, 0.1)
    bar(0.3, 0.1, 0.78, 0.29, 0.12)
    if (!garden) bar(1.24, 0.3, 1.44, 2.4, 0.04)
    tube(m, [f.at(s * 0.11, 0.85, 0.16 - deep), f.at(s * 0.11, 1.35, 0.16 - deep)], 0.022, 6, { mat: 'metal', tint: '#6d5a3c' }, true)
    // two lanterns on each pier beside the door
    p.put(lanterns(fine), f.at(s * 2.36, 2.62, 0.62))
  }
  // the carved group: a mass of cloth and fruit, two figures that lie on it, a head in the middle, leaves that hang down beside the arch
  const from = m.verts
  m.paint(STONE)
  billow(
    m,
    f,
    [
      [3.98, 1.15, 1.25],
      [4.2, 1.4, 1.45],
      [4.45, 1.2, 1.15],
      [4.7, 0.8, 0.85],
      [4.95, 0.6, 0.75],
      [5.12, 0.45, 0.5],
    ],
    [
      [-1.1, 4.2, 0.26, 0.2],
      [-0.75, 4.38, 0.34, 0.26],
      [-0.35, 4.3, 0.3, 0.24],
      [-0.4, 4.75, 0.34, 0.24],
      [0, 4.4, 0.34, 0.3],
      [0.45, 4.35, 0.34, 0.28],
      [0.9, 4.25, 0.34, 0.24],
      [0.4, 4.8, 0.36, 0.22],
      [1.2, 4.15, 0.24, 0.18],
    ],
    { cols: 34, rows: 14, base: (x, z) => 0.08 + 0.04 * Math.sin(x * 21 + z * 9) },
  )
  head(m, f, 0.02, 4.84, 0.15, 0.36)
  for (let i = -1; i <= 1; i++) leaf(m, f, 0.02 + i * 0.05, 4.68, -Math.PI / 2 + i * 0.35, 0.36, 0.17, 0.3, 0.08)
  // two children lie on the arch, back to back, heads up, feet towards the piers
  for (const s of [-1, 1]) {
    const P = (x: number, z: number, d: number) => f.at(s * x, z, d)
    egg(m, P(0.44, 4.5, 0.36), [0.2, 0.14, 0.15], -s * 0.6, 8)
    egg(m, P(0.66, 4.33, 0.36), [0.17, 0.14, 0.15], -s * 0.3, 8)
    head(m, f, s * 0.36, 4.75, 0.09, 0.4, s * 0.3, true)
    tube(
      m,
      [P(0.68, 4.36, 0.4), P(0.94, 4.42, 0.44), P(1.14, 4.18, 0.34), P(1.22, 4.14, 0.36)],
      i => [0.105, 0.085, 0.055, 0.045][i],
      7,
      undefined,
      true,
    )
    tube(
      m,
      [P(0.66, 4.28, 0.36), P(0.92, 4.24, 0.38), P(1.2, 4.0, 0.28), P(1.28, 3.97, 0.3)],
      i => [0.1, 0.08, 0.052, 0.045][i],
      7,
      undefined,
      true,
    )
    tube(m, [P(0.4, 4.6, 0.46), P(0.6, 4.62, 0.54), P(0.78, 4.52, 0.5)], i => [0.06, 0.05, 0.04][i], 6, undefined, true)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      leaf(m, f, s * 0.2, 4.84 - i * 0.03, s > 0 ? 0.6 - i * 0.24 : Math.PI - 0.6 + i * 0.24, 0.8 - i * 0.1, 0.2, 0.14, 0.06)
    for (let i = 0; i < 6; i++)
      leaf(m, f, s * (0.35 + i * 0.2), 4.24 - i * 0.03, s > 0 ? -1.2 + i * 0.2 : Math.PI + 1.2 - i * 0.2, 0.42, 0.2, 0.2, 0.12)
    const side: V2[] = [
      [s * 1.3, 4.06],
      [s * 1.56, 3.75],
      [s * 1.68, 3.35],
    ]
    swag(m, f, side, 0.13, 80 + s, 0.95, 0.14)
    for (const [i, q] of side.entries())
      for (const k of [-0.5, 0.6]) leaf(m, f, q[0], q[1], -Math.PI / 2 + s * (0.5 - i * 0.2) + k, 0.36, 0.17, 0.12, 0.1)
    curl(m, f, s * 1.62, 4.62, 0.26, s > 0 ? -1.2 : Math.PI + 1.2, s * 1.2, 0.07, 0.06)
  }
  soot(m, from, f, 0.3)
  return p
}

function pavilion(out: Part, fine: boolean) {
  const m = out.m
  const pane = (w: number, n: number): StoneWindow & { w: number; h: number } => ({
      w,
      h: 3.4,
      surround: 0.16,
      sill: 0,
      transom: 0.75,
      bars: [n, 6],
    }),
    french = [casement(pane(1.6, 3), fine), casement(pane(1.4, 2), fine)],
    // a shell over the arch of every window of the first floor
    arched = (w: number, h: number, transom: number, rows: number, closed?: number) => {
      const p = casement(
        { w, h, arch: 0.28, surround: 0.24, proud: 0.09, sill: 0, transom, bars: [w > 1.5 ? 3 : 2, rows], ...(closed ? { closed } : {}) },
        fine,
      )
      if (fine) crest(p.m.paint(STONE), front(), 0, h + 0.3, 1.35, 0.14)
      return p
    },
    main = (w: number) => arched(w, 4.01, 0.68, 7, 0.78),
    // on the garden the side windows of the first floor stand on a stone parapet instead of a white panel
    parapet = (w: number) => arched(w, 3.23, 0.603, 5),
    upper = casement({ w: 1.6, h: 2.14, surround: 0.24, proud: 0.1, sill: 0, transom: 0, bars: [3, 6] }, fine),
    eye = roundWindow(1.9, 1.9, fine, true),
    oval = roundWindow(1.37, 1.68, fine),
    face = mask(fine)
  if (fine) {
    // the carvings hang over the upper edge of the frame and under its foot
    upper.m.paint(STONE)
    crest(upper.m, front(), 0, 2.36, 1.5, 0.13)
    crest(upper.m, front(), 0, -0.3, 1.25, 0.13)
  }
  const door = [false, true].map(garden => entrance(garden, fine))
  const three = (u: number, w: number, top: 'eye' | 'upper' | 'oval', way = false, garden = false): Hole[] => [
    way
      ? { u, v: 0.47, part: door[garden ? 1 : 0], ring: rect(3.15, 3.85, 0.62) }
      : { u, v: 0.95, part: french[w > 1.5 ? 0 : 1], ring: rect(w > 1.5 ? 1.6 : 1.4, 3.4) },
    garden && !way ? { u, v: 6.73, part: parapet(w), ring: rect(w, 3.23, 0.28) } : { u, v: 5.95, part: main(w), ring: rect(w, 4.01, 0.28) },
    top === 'upper'
      ? { u, v: 12, part: upper, ring: rect(1.6, 2.14) }
      : {
          u,
          v: 12.88,
          part: top === 'eye' ? eye : oval,
          ring: (f: Face, a: number, b: number) => ellipse(f, a, b, top === 'eye' ? 1.9 : 1.37, top === 'eye' ? 1.9 : 1.68),
        },
  ]
  /** A stretch of wall. All of it is stone; brick shows only in the fields round the windows, between u0 and u1. */
  const bay = (
    a: V2,
    b: V2,
    list: Hole[],
    brick?: { u: number; w: number; top: 'upper' | 'oval'; from: number; to: number; garden: boolean },
  ) => {
    const f = wall(
      out,
      a,
      b,
      0,
      5.5,
      ASHLAR,
      list.filter(h => h.v < 5),
      fine,
    )
    wall(
      out,
      a,
      b,
      5.5,
      14.8,
      ASHLAR,
      list.filter(h => h.v > 5),
      fine,
    )
    if (!brick) return f
    const { u, w, top, from, to, garden } = brick,
      // a field with a window in it: the panel runs round the opening
      field = (half: number, z0: number, z1: number, skip: Hole) => {
        const [l, r] = [Math.max(from, u - half), Math.min(to, u + half)]
        m.face(
          [f.at(l, z0, 0.012), f.at(r, z0, 0.012), f.at(r, z1, 0.012), f.at(l, z1, 0.012)],
          BRICK,
          fine ? [skip.ring(f, skip.u, skip.v).map(q => add(q, f.n, 0.012))] : [],
        )
        if (!fine) return
        // it lies in a shallow frame of stone
        for (const [a0, b0, a1, b1] of [
          [l - 0.05, z0, l, z1],
          [r, z0, r + 0.05, z1],
          [l - 0.05, z1, r + 0.05, z1 + 0.05],
          [l - 0.05, z0 - 0.05, r + 0.05, z0],
        ])
          f.block(m, a0, b0, a1, b1, 0, 0.045, ASHLAR)
      }
    field(w / 2 + 0.33, 0.93, 4.86, list[0])
    field(w / 2 + (garden ? 0.36 : 0.32), garden ? 6.7 : 5.9, 10.5, list[1])
    field(top === 'oval' ? 9 : 1.16, 11.46, 14.5, list[2])
    if (fine) {
      // the band between the storeys
      f.block(m, from, 10.62, to, 11.36, 0, 0.05, ASHLAR)
      mould(
        m,
        f,
        [
          [from, 10.86],
          [to, 10.86],
        ],
        [
          [0.05, -0.04],
          [0.09, 0],
          [0.17, 0.07],
          [0.18, 0.16],
          [0.05, 0.2],
        ],
        STONE,
      )
    }
    out.on(f, face, u, 4.95, 0.03)
    return f
  }
  const apron = (f: Face, u: number, w: number) => {
    f.block(m, u - w / 2 - 0.24, 5.77, u + w / 2 + 0.24, 6.5, 0, 0.07, STONE)
    f.block(m, u - w / 2 - 0.05, 5.92, u + w / 2 + 0.05, 6.38, 0.07, 0.095, STONE)
    f.block(m, u - w / 2 - 0.32, 6.5, u + w / 2 + 0.32, 6.62, 0, 0.16, STONE)
  }
  const rust = (f: Face, L: number, w: number, at = L / 2) => {
    if (fine) courses(m, f, L, w ? [at] : [], 0.95, 5.28, 12, { half: w / 2 + 0.36, z0: 0.95, z1: 4.9 })
  }

  // city side: five bays between columns
  const SHAFT = 7.85,
    CAP = 1.1,
    /** Shaft of the kit with its plain end hidden in a capital of our own. */
    order = (w: number, d: number) => {
      const p = new Part()
      if (fine) {
        const f = front()
        f.block(p.m, -w * 0.6, 0, w * 0.6, 0.19, 0, d + 0.1, STONE)
        f.block(p.m, -w * 0.56, 0.19, w * 0.56, 0.32, 0, d + 0.06, STONE)
        f.block(p.m, -w / 2, 0.32, w / 2, SHAFT - CAP, 0, d, ASHLAR)
      } else front().block(p.m, -w / 2, 0, w / 2, SHAFT, 0, d, STONE)
      return p.put(capital(w, d, CAP, fine), [0, 0, SHAFT - CAP])
    },
    col = new Part(),
    pier = new Part()
  if (fine) {
    const r = 0.47
    box(col.m, [0, 0, 0], r * 2.6, r * 2.6, 0.15, 0, STONE)
    lathe(
      col.m,
      [0, 0, 0],
      [
        [0.62, 0.15],
        [0.64, 0.21],
        [0.61, 0.26],
        [0.53, 0.29],
        [0.52, 0.34],
        [0.555, 0.38],
        [0.535, 0.42],
        [r, 0.45],
        [r, SHAFT * 0.33],
        [r * 0.97, SHAFT * 0.52],
        [r * 0.92, SHAFT * 0.72],
        [r * 0.86, SHAFT - CAP],
      ],
      20,
      STONE,
    )
    col.put(roundCapital(r * 0.86, CAP, fine), [0, 0, SHAFT - CAP])
  } else
    lathe(
      col.m,
      [0, 0, 0],
      [
        [0.47, 0],
        [0.42, SHAFT - CAP],
        [0.62, SHAFT],
      ],
      7,
      STONE,
    )
  if (fine) {
    box(pier.m, [0, 0.1, 0], 1.34, 0.98, 0.95, 0, PLINTH)
    for (let i = 0; i < 12; i++) box(pier.m, [0, 0.1, 0.978 + i * 0.361], 1.22, 0.86, 0.305, 0, STONE, true)
    box(pier.m, [0, 0.12, 0.95], 1.09, 0.76, 4.4, 0, JOINT)
    box(pier.m, [0, 0.1, 5.28], 1.4, 1.05, 0.44, 0, STONE, true)
    box(pier.m, [0, 0.12, 5.72], 1.2, 0.86, 0.13, 0, STONE)
    box(pier.m, [0, 0.12, 5.85], 1.1, 0.78, 0.86, 0, STONE)
    box(pier.m, [0, 0.1, 6.71], 1.26, 0.92, 0.14, 0, STONE, true)
  } else box(pier.m, [0, 0.1, 0], 1.25, 0.95, 6.85, 0, STONE)
  pier.put(col, [0, 0, 6.85])
  const flat = order(0.92, 0.3),
    slim = order(0.52, 0.14)
  const centre = bay([-1.67, 0.07], [1.67, 0.07], three(1.67, 2.05, 'eye', true))
  out.on(centre, cartouche(fine), 1.67, 0)
  const iron = [ironBalcony(3.1, 0.55, 0.88, fine), ironBalcony(2.35, 0.5, 0.88, fine), ironBalcony(2, 0.45, 0.88, fine)]
  out.on(centre, iron[0], 1.67, 5.84)
  for (const side of [1, -1] as const) {
    const W = (a: V2, b: V2): [V2, V2] =>
      side > 0
        ? [a, b]
        : [
            [-b[0], b[1]],
            [-a[0], a[1]],
          ]
    for (const [i, w, top, k] of [
      [1, 1.7, 'upper', 1],
      [3, 1.45, 'oval', 2],
    ] as const) {
      const [a, b] = W(FRONT[i], FRONT[i + 1]),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = bay(a, b, three(L / 2, w, top), { u: L / 2, w: w > 1.5 ? 1.6 : 1.4, top, from: 0.24, to: L - 0.24, garden: false })
      rust(f, L, w > 1.5 ? 1.6 : 1.4)
      out.on(f, iron[k], L / 2, 5.84)
      if (fine) for (const u of [0.1, L - 0.1]) f.block(m, u - 0.1, 5.76, u + 0.1, 14.7, 0, 0.08, ASHLAR)
    }
    for (const i of [0, 2, 4]) {
      const [a, b] = W(FRONT[i], FRONT[i + 1])
      rust(bay(a, b, []), Math.hypot(b[0] - a[0], b[1] - a[1]), 0)
    }
    out.put(pier, [side * 2.36, -0.25, 0], side * 0.152)
    out.put(pier, [side * 6.8, 1.36, 0], side * 0.517)
    if (fine) {
      const base = new Part()
      for (let i = 0; i < 12; i++) box(base.m, [0, -0.15, 0.978 + i * 0.361], 1.2, 0.34, 0.305, 0, STONE, true)
      box(base.m, [0, -0.15, 0], 1.3, 0.47, 0.95, 0, PLINTH)
      box(base.m, [0, -0.12, 0.95], 1.09, 0.26, 4.4, 0, JOINT)
      box(base.m, [0, -0.15, 5.28], 1.34, 0.5, 0.44, 0, STONE, true)
      box(base.m, [0, -0.14, 5.72], 1.1, 0.36, 1.13, 0, STONE)
      base.put(flat, [0, 0, 6.85])
      out.put(base, [side * 10.25, 2.12, 0], -side * 0.19)
    } else out.put(flat, [side * 10.25, 2.12, 6.85])
    out.put(slim, [side * 11.35, 2.44, 6.85])
    for (const [x, y, t] of [
      [1.5, 0.07, 0],
      [3.42, 0.4, 0.36],
      [5.6, 1.18, 0.36],
      [7.62, 2.42, 0],
    ])
      if (fine) out.put(slim, [side * x, y, 6.85], side * t)
    // side walls and garden side
    {
      const [a, b] = W([11.6, 2.48], [11.66, 22.4])
      wall(out, a, b, 0, 16.7, ASHLAR, [], fine)
    }
    const g = W([11.66, 22.4], [10.95, 23.04]),
      corner = wall(out, g[0], g[1], 0, 14.8, ASHLAR, [], fine),
      D = Math.hypot(0.71, 0.64)
    // The corner is cut off. A slot of brick runs up it between two plain strips.
    corner.panel(m, side > 0 ? D - 0.3 : 0.08, 6.5, side > 0 ? D - 0.08 : 0.3, 14.6, 0.012, BRICK)
    if (fine) corner.block(m, side > 0 ? 0 : 0.34, 5.77, side > 0 ? D - 0.34 : D, 14.7, 0, 0.1, ASHLAR)
    const [a, b] = W([10.95, 23.04], [7.32, 23.04]),
      L0 = 3.63,
      u0 = side > 0 ? 2.3 : L0 - 2.3,
      f = bay(a, b, three(u0, 1.45, 'oval', false, true), {
        u: u0,
        w: 1.4,
        top: 'oval',
        from: side > 0 ? 1.06 : 0.14,
        to: side > 0 ? L0 - 0.14 : L0 - 1.06,
        garden: true,
      })
    rust(f, L0, 1.4, u0)
    const [c, d] = W([7.32, 23.04], [1.75, 23.42]),
      L1 = Math.hypot(5.57, 0.38),
      u1 = side > 0 ? 2.72 : L1 - 2.72,
      h = bay(c, d, three(u1, 1.7, 'upper', false, true), {
        u: u1,
        w: 1.6,
        top: 'upper',
        from: side > 0 ? 1.5 : 1.68,
        to: side > 0 ? 3.9 : 4.08,
        garden: true,
      })
    rust(h, L1, 1.6, u1)
    if (fine) {
      apron(f, u0, 1.45)
      apron(h, u1, 1.7)
      // a plain strip at the corner; it has no capital
      const [p, q] = side > 0 ? [0.08, 0.92] : [L0 - 0.92, L0 - 0.08]
      f.block(m, p, 5.77, q, 14.7, 0, 0.12, ASHLAR)
      f.block(m, p - 0.06, 6.7, q + 0.06, 6.95, 0, 0.18, STONE)
    }
    // Pilasters stand in pairs beside the windows: a broad one towards the end of the bay, a slim one set back next to it.
    for (const [x, y, part] of [
      [6.88, 23.07, flat],
      [6.12, 23.12, slim],
      [2.42, 23.38, flat],
      [3.18, 23.32, slim],
    ] as const) {
      out.put(part, [side * x, y, 6.85], Math.PI)
      if (!fine) continue
      const q = new Part(),
        w = part === flat ? 1.08 : 0.6,
        t = part === flat ? 0.34 : 0.17
      box(q.m, [0, -t / 2 + 0.05, 0.95], w - 0.11, t - 0.08, 4.4, 0, JOINT)
      for (let i = 0; i < 12; i++) box(q.m, [0, -t / 2 + 0.02, 0.978 + i * 0.361], w, t, 0.305, 0, STONE, true)
      box(q.m, [0, -t / 2, 0], w + 0.1, t + 0.13, 0.95, 0, PLINTH)
      box(q.m, [0, -t / 2, 5.72], w - 0.02, t + 0.06, 0.95, 0, ASHLAR)
      box(q.m, [0, -t / 2, 6.67], w + 0.08, t + 0.14, 0.18, 0, STONE, true)
      out.put(q, [side * x, y, 0], Math.PI)
    }
  }
  const back = bay([1.75, 23.42], [-1.75, 23.42], three(1.75, 2.05, 'eye', true, true))
  out.on(back, ironBalcony(2.5, 0.5, 0.88, fine), 1.75, 5.84)
  out.on(back, cartouche(fine), 1.75, 0)
  if (fine) {
    const p: V2[] = [
      [11.7, 22.4],
      [11, 23.04],
      [7.3, 23.06],
      [1.75, 23.44],
      [-1.75, 23.44],
      [-7.3, 23.06],
      [-11, 23.04],
      [-11.7, 22.4],
    ]
    sweep(
      m,
      p,
      [
        [0, 5.26],
        [0.1, 5.31],
        [0.12, 5.42],
        [0.05, 5.47],
        [0.05, 5.56],
        [0.3, 5.63],
        [0.32, 5.72],
        [0, 5.77],
      ],
      0,
      STONE,
    )
    sweep(m, p, SKIN, 0, JOINT, false, false)
    // the foot of the wall stops at the door
    for (const q of [
      [...p.slice(0, 4), [1.6, 23.44] as V2],
      [[-1.6, 23.44] as V2, ...p.slice(4)],
    ])
      sweep(
        m,
        q,
        [
          [0.16, 0],
          [0.14, 0.88],
          [0, 0.95],
        ],
        0,
        PLINTH,
      )
  }
  if (fine) {
    const p = [...mirror(FRONT), ...FRONT]
    sweep(
      m,
      p,
      [
        [0, 5.26],
        [0.1, 5.31],
        [0.12, 5.42],
        [0.05, 5.47],
        [0.05, 5.56],
        [0.28, 5.63],
        [0.3, 5.72],
        [0, 5.77],
      ],
      0,
      STONE,
    )
    for (const q of [
      [...mirror(FRONT), [-1.6, 0.07] as V2],
      [[1.6, 0.07] as V2, ...FRONT],
    ])
      sweep(
        m,
        q,
        [
          [0.16, 0],
          [0.14, 0.88],
          [0, 0.95],
        ],
        0,
        PLINTH,
      )
  }

  // entablature with the founder's inscription
  const line: V2[] = [...mirror(ENTABLATURE), ...ENTABLATURE.slice(0)],
    z = 14.7
  m.face(
    [...line].reverse().map(q => [q[0], q[1], z] as V3),
    STONE,
  )
  sweep(
    m,
    line,
    fine
      ? [
          [0, 0],
          [0, 0.2],
          [0.04, 0.22],
          [0.04, 0.4],
          [0.1, 0.45],
          [0.1, 0.5],
          [0.02, 0.52],
          [0.02, 1.22],
          [0.08, 1.25],
          [0.08, 1.42],
          [0.3, 1.47],
          [0.32, 1.58],
          [0.58, 1.66],
          [0.6, 1.82],
          [0.7, 1.92],
          [-1.4, 1.99],
        ]
      : [
          [0, 0],
          [0.02, 1.22],
          [0.6, 1.66],
          [0.7, 1.92],
          [-1.4, 1.99],
        ],
    z,
    STONE,
    true,
  )
  // sheet metal leads the rain from the foot of the pediments and the attic over the edge: lead in the middle, copper beside it
  if (fine) {
    const strip = (path: V2[], up: number, p: Paint) =>
        sweep(
          m,
          path,
          [
            [0.7, 16.59],
            [0.73, 16.66],
            [0, up],
          ],
          0,
          p,
        ),
      middle = [-7.5, -6.36, -4.6, -2.98, -1.75, 1.75, 2.98, 4.6, 6.36, 7.5].map(x => [x, lineY(x)] as V2)
    strip(middle, 16.98, { mat: 'metal', tint: '#4d565c' })
    strip(
      [
        [7.6, 23.75],
        [1.6, 24.1],
        [-1.6, 24.1],
        [-7.6, 23.75],
      ],
      16.95,
      COPPER,
    )
    strip(
      [
        [7.75, 1.86],
        [9.6, 1.84],
        [10.9, 1.6],
        [11.45, 1.85],
        [11.98, 2.35],
        [11.98, 6],
      ],
      16.8,
      COPPER,
    )
    strip(
      [
        [-11.98, 6],
        [-11.98, 2.35],
        [-11.45, 1.85],
        [-10.9, 1.6],
        [-9.6, 1.84],
        [-7.75, 1.86],
      ],
      16.8,
      COPPER,
    )
  }
  if (fine)
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i],
        b = line[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (L < 0.5 || Math.abs(a[0]) + Math.abs(b[0]) > 23) continue
      const f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
        n = Math.floor(L / 0.26)
      for (let k = 0; k < n; k++) f.block(m, (k + 0.28) * (L / n), z + 1.28, (k + 0.72) * (L / n), z + 1.42, 0.08, 0.2, STONE)
    }
  // Gilded letters on the frieze, cut as in the photos; the arms hang between C·E·P·M and PRINC. The frieze bends, so the longer words are two signs.
  for (const [text, x, w] of [
    ['MAXIMILIANO', -9.3, 3],
    ['FRIDERICO', -5.8, 2.5],
    ['AR·EL·', -3.45, 1.35],
    ['C·E·P·M', -1.62, 1.6],
    ['PRINC·', 1.65, 1.6],
    ['OPT·', 3.1, 1.1],
    ['P·P·ORDD·', 4.95, 2.1],
    ['MON', 6.55, 1.05],
    ['MDCCLXVII', 9.4, 2.9],
  ] as const) {
    const side = Math.abs(x) > 7.7,
      // the frieze over the outer bays steps forward by a hand at its outer end
      [p, q] = side ? (x < 0 ? [1.58, 1.84] : [1.84, 1.58]) : [lineY(x - w / 2), lineY(x + w / 2)],
      a = Math.atan2(q - p, w)
    out.signs.push({
      kind: 'letters',
      text,
      fg: '#c2a052',
      bg: '#c9b994',
      at: [x + Math.sin(a) * 0.07, (side ? (p + q) / 2 : Math.min(lineY(x), (p + q) / 2)) - Math.cos(a) * 0.07, z + 0.87],
      bearing: 180 - (a * 180) / Math.PI,
      w: w * 1.08,
      h: 0.42,
    })
  }

  // pediment, bent with the wall
  const peak = 20.6,
    foot = 16.72,
    half = 7.9,
    up = (x: number) => foot + (peak - foot) * (1 - Math.abs(x) / half),
    xs = [-7.9, -6.36, -4.6, -2.98, -1.75, 0, 1.75, 2.98, 4.6, 6.36, 7.9]
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]],
      [p, q] = [lineY(a) + 0.05, lineY(b) + 0.05]
    m.face(
      [
        [a, p, foot],
        [b, q, foot],
        [b, q, up(b)],
        [a, p, up(a)],
      ] as V3[],
      ASHLAR,
    )
  }
  sweep(
    m,
    xs.map(x => [x, lineY(x) + 0.05, up(x)] as V3),
    fine
      ? [
          [0, -0.42],
          [0.1, -0.36],
          [0.1, -0.2],
          [0.32, -0.12],
          [0.34, 0],
          [0.6, 0.1],
          [0.66, 0.34],
          [-1.2, 0.5],
        ]
      : [
          [0, -0.4],
          [0.6, 0.1],
          [0.66, 0.34],
          [-1.2, 0.5],
        ],
    0,
    STONE,
  )
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const a = s * (1.6 * i),
        b = s * (1.6 * (i + 1)),
        q: V3[] = [
          [a, lineY(a) - 0.8, up(a) + 0.48],
          [b, lineY(b) - 0.8, up(b) + 0.48],
          [b, 4, up(b) + 0.5],
          [a, 4, up(a) + 0.5],
        ]
      m.face(s > 0 ? q : q.reverse(), GUTTER)
    }
  /** Small blocks under a slanting cornice, from A to B along the wall. */
  const teeth = (A: V3, B: V3) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]),
      H = Math.hypot(B[0] - A[0], B[1] - A[1]),
      f = new Face(A, [(B[1] - A[1]) / H, -(B[0] - A[0]) / H, 0], [(B[0] - A[0]) / L, (B[1] - A[1]) / L, (B[2] - A[2]) / L]),
      n = Math.max(1, Math.round(L / 0.27))
    for (let k = 0; k < n; k++) f.block(m, (k + 0.28) * (L / n), -0.36, (k + 0.76) * (L / n), -0.2, 0.1, 0.25, STONE)
  }
  if (!fine) {
    // the arms as one heap with the outline of the near ones and a few large clouds, so that little changes when those take over
    const f = new Face([0, -0.72, 0], [0, -1, 0]),
      from = m.verts
    m.paint(STONE)
    billow(
      m,
      f,
      [
        [15.4, 0.25, 0.25],
        [16.2, 0.6, 0.55],
        [16.8, 1.3, 1.05],
        [17.5, 2, 1.45],
        [18.3, 3, 1.8],
        [19.1, 3.85, 2.7],
        [19.4, 3.7, 3.15],
        [20.1, 2.7, 2.3],
        [21, 2.1, 1.4],
        [21.7, 0.9, 0.8],
      ],
      [
        [-3, 19.35, 0.8, 0.4],
        [-2.1, 20.3, 0.8, 0.6],
        [-1.1, 21.1, 0.75, 0.7],
        [0.9, 20.9, 0.75, 0.6],
        [2, 19.8, 0.8, 0.5],
        [-2.2, 18.1, 0.7, 0.4],
        [1.6, 18.5, 0.6, 0.35],
        [-0.3, 18.9, 1, 0.45],
        [-1.2, 17.3, 0.55, 0.4],
        [0.5, 17.1, 0.6, 0.45],
      ],
      { cols: 14, rows: 14, base: (_, z) => (z < 17 ? 0.72 : 0.5) },
    )
    // the wings of the angel above them, four feathers each
    for (const s of [-1, 1]) {
      const wing = [
        [0.3, 22.5],
        [1.4, 21.8],
        [1.3, 22.35],
        [1.88, 22.4],
        [1.45, 22.88],
        [2.05, 23.22],
        [1.4, 23.47],
        [1.89, 24.06],
        [0.2, 23.3],
      ].map(([u, v]) => f.at(s * u, v, 0.4 - u * 0.2))
      m.face(s > 0 ? wing : wing.reverse())
    }
    soot(m, from, f, 0.8)
    m.paint(BRICK)
  }
  for (const s of [-1, 1]) {
    // brick shows at both ends of the pediment in a field with a frame of stone
    const at = (x: number, z: number, d = 0): V3 => [s * x, lineY(x) + 0.035 - d, z],
      ring: V2[] = [
        [1.76, 17.2],
        [2.98, 17.2],
        [4.9, 17.2],
        [2.98, 18.2],
        [2.65, 18.36],
        [1.76, 18.36],
      ]
    for (const q of [
      [ring[0], ring[1], ring[3], ring[4], ring[5]],
      [ring[1], ring[2], ring[3]],
    ]) {
      const l = q.map(v => at(v[0], v[1]))
      m.face(s > 0 ? l : l.reverse(), BRICK)
    }
    if (fine)
      tube(
        m,
        ring.slice(0, 5).map(v => at(v[0], v[1], 0.01)),
        0.045,
        4,
        STONE,
      )
  }
  if (fine) {
    for (let i = 0; i + 1 < xs.length; i++)
      if (Math.max(Math.abs(xs[i]), Math.abs(xs[i + 1])) < 7.95 && Math.min(Math.abs(xs[i]), Math.abs(xs[i + 1])) > 1.7)
        teeth([xs[i], lineY(xs[i]) + 0.05, up(xs[i])], [xs[i + 1], lineY(xs[i + 1]) + 0.05, up(xs[i + 1])])
    // The arms of the founder break out of the pediment: a bank of clouds that swells over both slopes, on it a shield that hangs a little
    // askew, scrolls, children, a helmet and a crown, and a last cloud that drips over the inscription. Read from one sharp photo; the
    // signs on the shield are invented.
    const f = new Face([0, -0.72, 0], [0, -1, 0]),
      bend = (u: number) => (Math.abs(u) < 1.6 ? 0 : (lineY(u) + 0.7) * 0.96)
    m.paint(STONE)
    billow(
      m,
      f,
      [
        [16.35, 0.45, 0.45],
        [16.7, 1.25, 1],
        [17.1, 1.5, 1.2],
        [17.45, 1.95, 1.45],
        [17.8, 2.75, 1.75],
        [18.3, 3, 1.8],
        [18.7, 3.4, 1.95],
        [19.05, 3.85, 2.6],
        [19.35, 3.75, 3.15],
        [19.6, 3.4, 3.1],
        [20.05, 2.75, 2.35],
        [20.4, 2.45, 1.95],
        [20.75, 2.2, 1.6],
        [21.1, 2, 1.3],
        [21.4, 1.6, 1.05],
        [21.7, 0.8, 0.8],
      ],
      [
        [-3.45, 19.2, 0.46, 0.4],
        [-2.95, 19.6, 0.44, 0.5],
        [-2.5, 20, 0.42, 0.55],
        [-2.9, 18.8, 0.4, 0.36],
        [-2.05, 20.5, 0.46, 0.6],
        [-2.65, 18.2, 0.36, 0.34],
        [-1.6, 20.95, 0.46, 0.66],
        [-0.95, 21.2, 0.44, 0.7],
        [-0.3, 21.3, 0.44, 0.72],
        [0.35, 21.2, 0.42, 0.7],
        [0.85, 20.95, 0.42, 0.62],
        [1.35, 20.5, 0.42, 0.58],
        [1.8, 20.1, 0.42, 0.54],
        [2.25, 19.75, 0.42, 0.52],
        [2.75, 19.4, 0.44, 0.46],
        [2.1, 19.2, 0.38, 0.4],
        [1.6, 18.7, 0.36, 0.36],
        [-2.4, 17.85, 0.4, 0.42],
        [-1.9, 17.65, 0.4, 0.46],
        [-1.45, 17.35, 0.36, 0.42],
        [-1.9, 18.6, 0.4, 0.32],
        [-1, 17, 0.38, 0.44],
        [-0.45, 16.85, 0.4, 0.5],
        [0.2, 16.75, 0.4, 0.5],
        [0.75, 16.95, 0.38, 0.46],
        [1.4, 18.2, 0.38, 0.34],
        [1.3, 17.6, 0.34, 0.3],
        [-0.6, 17.6, 0.4, 0.3],
        [0.35, 17.9, 0.4, 0.3],
      ],
      {
        cols: 80,
        rows: 64,
        base: (x, z) => 0.22 + 0.34 * Math.max(0, Math.min(1, (z - up(x) + 1) * 1.5)),
        bend,
        sink: 0.12,
        small: 90,
        seed: 4,
      },
    )
    const from = m.verts
    // the shield, and the scrolls that hold it
    {
      const t = 0.2,
        A = new Face(f.at(-0.32, 18.85), f.n, unit(add(add([0, 0, 0], f.t, Math.cos(t)), f.b, -Math.sin(t))))
      shield(m, A, 0, 0, 1.5, 1.8, 0.95, 0.09)
      quarters(m, A, 0, 0, 1.5, 1.8, 0.95)
      curl(m, f, -1.25, 19.7, 0.32, 0, 1.4, 0.11, 0.72)
      curl(m, f, 0.78, 19.75, 0.3, Math.PI, -1.4, 0.11, 0.72)
      curl(m, f, 0.95, 17.4, 0.42, Math.PI * 0.8, -1.5, 0.12, 0.62)
      curl(m, f, -1.05, 17.75, 0.3, Math.PI * 0.2, 1.4, 0.1, 0.62)
      for (const [u, v, a] of [
        [0.95, 19.2, -0.4],
        [1.05, 18.7, -0.8],
        [0.95, 18.2, -1.2],
        [-1.25, 19.2, 3.6],
        [-1.3, 18.5, 4],
      ])
        leaf(m, f, u, v, a, 0.75, 0.36, 0.6, 0.2)
      // a face under the crown
      head(m, f, 0.05, 20.55, 0.24, 0.86)
    }
    // a banner hangs in folds beside the shield
    billow(
      m,
      new Face([1.12, -0.72, 0], f.n),
      [
        [17.7, 0.3, 0.36],
        [18.3, 0.42, 0.46],
        [18.9, 0.44, 0.4],
        [19.3, 0.3, 0.34],
      ],
      [],
      { cols: 18, rows: 7, base: (x, z) => 0.78 + 0.1 * Math.sin(x * 19 + z * 1.4) },
    )
    soot(m, from, f, 0.8)
    crown(m, f, -0.2, 19.92, 0.95, 0.62)
    // helmet with its crest
    egg(m, f.at(-1.25, 20.45, 0.62), [0.36, 0.34, 0.4], 0.35, 9)
    egg(m, f.at(-1.38, 20.78, 0.55), [0.5, 0.14, 0.18], 0.5, 7)
    for (const [x, z, h, turn, arms] of [
      [
        -1.95,
        18.2,
        1.95,
        -0.35,
        [
          [-0.16, -0.16, 0.16],
          [0.36, -0.12, 0.3],
        ],
      ],
      [
        -0.4,
        16.98,
        1.7,
        0,
        [
          [-0.26, -0.14, 0.1],
          [0.2, -0.2, 0.34],
        ],
      ],
      [
        1.12,
        19.15,
        1.85,
        0.4,
        [
          [-0.34, -0.14, 0.24],
          [0.2, -0.2, 0.06],
        ],
      ],
    ] as [number, number, number, number, [V3, V3]][])
      out.put(putto(h, { sit: true, arms }), [x, -1.68 + Math.max(0, lineY(x) + 0.7), z], turn)
    // a last cloud hangs over the cornice and the inscription
    billow(
      m,
      f,
      [
        [15.3, 0.22, 0.22],
        [15.7, 0.36, 0.4],
        [16.05, 0.55, 0.5],
        [16.35, 0.8, 0.75],
        [16.75, 0.95, 0.9],
      ],
      [
        [-0.45, 16.5, 0.34, 0.2],
        [0.1, 16.55, 0.36, 0.24],
        [0.55, 16.45, 0.32, 0.2],
        [-0.15, 16.12, 0.3, 0.2],
        [0.25, 16.05, 0.28, 0.18],
        [0, 15.72, 0.26, 0.16],
      ],
      { cols: 18, rows: 16, base: (_, z) => (z > 16.2 ? 0.72 : 0.12 + 0.6 * Math.max(0, (z - 15.75) / 0.45)) },
    )
    // below it a shell from which leaves and fruit hang down to the round window
    m.paint(STONE)
    for (let i = -3; i <= 3; i++) leaf(m, f, i * 0.07, 15.42, -Math.PI / 2 + i * 0.42, 0.62, 0.26, 0.16, 0.12)
    egg(m, f.at(0, 15.42, 0.16), [0.26, 0.16, 0.14], 0, 7)
    swag(
      m,
      f,
      [
        [0, 15.2],
        [0.03, 14.8],
        [0, 14.45],
      ],
      0.17,
      93,
      0.7,
      0.12,
    )
    {
      // two trumpets, one level, one raised
      for (const l of [
        [
          [-0.3, -1.6, 23.5],
          [-1.5, -1.75, 23.52],
          [-1.82, -1.8, 23.53],
        ],
        [
          [0.35, -1.6, 22.7],
          [1.2, -1.75, 23.45],
          [1.42, -1.8, 23.65],
        ],
      ] as V3[][])
        tube(m, l, i => [0.03, 0.045, 0.19][i], 9, GOLD)
    }
  }
  out.put(figure({ h: 2.6, seed: 5, arms: 'wide', wings: !fine }, fine), [0, -1.2, 21.1])
  if (fine) {
    // the wings hang down in two rows of long feathers; cloth lies in a heap round its knees
    const f = new Face([0, -1.02, 0], [0, -1, 0]),
      from = m.verts
    m.paint(STONE)
    for (const s of [-1, 1])
      for (const [n, l, w, d] of [
        [8, 1.9, 0.36, 0],
        [6, 1.2, 0.34, 0.07],
      ])
        for (let i = 0; i < n; i++) {
          const a = 0.5 - i * (1.75 / n)
          leaf(m, f, s * (0.22 + 0.05 * i), 23.15 - i * 0.04, s > 0 ? a : Math.PI - a, l * (1 - 0.05 * i), w, d + 0.01 * i, 0.1)
        }
    billow(
      m,
      new Face([0, -1.1, 0], [0, -1, 0]),
      [
        [21, 1.15, 1.2],
        [21.35, 1.1, 1.25],
        [21.7, 0.85, 1],
        [22.05, 0.7, 0.72],
        [22.35, 0.42, 0.5],
      ],
      [
        [-0.75, 21.4, 0.42, 0.3],
        [-0.45, 21.85, 0.4, 0.3],
        [0.05, 21.5, 0.4, 0.4],
        [0.45, 21.95, 0.36, 0.34],
        [0.8, 21.45, 0.42, 0.34],
        [0, 22.1, 0.32, 0.26],
      ],
      { cols: 26, rows: 16, base: (x, z) => 0.3 + 0.06 * Math.sin(x * 9 + z * 11), small: 10, seed: 3 },
    )
    soot(m, from, f, 0.5)
  }

  // attic: brick fields under two stone bands that cross each other like a plait, with a rose in every loop
  const attic: V2[] = [
      [2.6, 0.2],
      [6.7, 1.75],
      [7.4, 2.25],
      [10.3, 2.3],
      [11.1, 2.3],
      [11.72, 2.9],
      [11.72, 6.2],
    ],
    loop = new Part()
  if (fine) {
    // one loop, 1 m wide: origin in its middle; it joins the next one at u = ±0.5
    const f = front(),
      n = 9
    loop.m.paint(STONE)
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        const at = (k: number, w: number, d: number) => {
            const t = k / n,
              u = t - 0.5,
              v = s * 0.6 * Math.sin(t * Math.PI) ** 0.8,
              a = Math.atan2(s * 0.6 * Math.PI * Math.cos(t * Math.PI), 1)
            return f.at(u - Math.sin(a) * w, v + Math.cos(a) * w, d)
          },
          D = 0.09
        loop.m.face([at(i, -0.07, D), at(i + 1, -0.07, D), at(i + 1, 0.07, D), at(i, 0.07, D)])
        loop.m.face([at(i, 0.07, D), at(i + 1, 0.07, D), at(i + 1, 0.07, 0), at(i, 0.07, 0)])
        loop.m.face([at(i, -0.07, 0), at(i + 1, -0.07, 0), at(i + 1, -0.07, D), at(i, -0.07, D)])
      }
    egg(loop.m, f.at(0, 0, 0.08), [0.09, 0.07, 0.09], 0, 5)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.28319
      egg(loop.m, f.at(Math.cos(a) * 0.17, Math.sin(a) * 0.2, 0.03), [0.095, 0.05, 0.1], a, 4)
    }
  }
  for (const side of [1, -1] as const) {
    const p = side > 0 ? attic : mirror(attic)
    for (let i = 0; i + 1 < p.length; i++) {
      const L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]),
        f = wall(out, p[i], p[i + 1], 16.68, 19.5, fine && L >= 0.9 ? BRICK : STONE, [], fine)
      if (!fine && L > 2) f.panel(m, 0.3, 17.5, L - 0.3, 18.9, 0.04, { mat: 'plain', tint: '#a08065' })
      if (!fine || L < 0.9) continue
      f.block(m, 0, 16.68, L, 17.38, -0.1, 0.1, STONE)
      f.block(m, 0, 19.02, L, 19.5, -0.1, 0.1, STONE)
      const n = Math.round(L / 1.02)
      for (let k = 0; k < n; k++) out.on(f, loop, L / 2 + k - (n - 1) / 2, 18.2)
    }
    sweep(
      m,
      p,
      [
        [0.1, 19.34],
        [0.2, 19.42],
        [0.26, 19.56],
        [0.26, 19.66],
      ],
      0,
      STONE,
    )
    sweep(
      m,
      p,
      [
        [0.28, 19.66],
        [-0.55, 19.74],
      ],
      0,
      COPPER,
      false,
      false,
    )
    // flat posts divide the attic; what stands on it has a small base of its own, a little further back
    for (const [x, y, w, t] of [
      [6.95, 2.06, 0.95, 0.5],
      [11.05, 2.48, 1.5, 0],
    ]) {
      box(m, [side * x, y, 16.68], w, 0.62, 2.76, side * t, STONE)
    }
    for (const [x, y, t] of [
      [6.95, 2.18, 0.5],
      [10.5, 2.55, 0],
      [11.4, 2.7, 0],
    ])
      box(m, [side * x, y, 19.66], 0.66, 0.6, 0.46, side * t, STONE)
    // a soldier with a spear on the southern side, children everywhere else, flower vases at the corners
    if (side < 0) {
      const guard = figure({ h: 1.95, seed: 20 + side, plinth: 0.12 }, fine)
      if (fine)
        tube(
          guard.m,
          [
            [-0.42, -0.3, 0.1],
            [-0.42, -0.3, 2.5],
          ],
          0.025,
          5,
          GOLD,
        )
      out.put(guard, [side * 10.45, 2.55, 20.12])
    } else out.put(fine ? child(1.75, 1) : figure({ h: 1.8, seed: 22 }, fine), [10.5, 2.55, 20.12])
    out.put(fine ? child(1.75, side) : figure({ h: 1.8, seed: 33 }, fine), [side * 6.95, 2.18, 20.12], side * 0.4)
    out.put(urn(2.45, fine, 3 + side), [side * 11.4, 2.7, 20.1])
    // garden side: children with instruments and vases on tall bases that stand in the copper
    for (const [x, y] of [
      [6.8, 22.5],
      [11, 22.3],
    ]) {
      box(m, [side * x, y, 17], 0.62, 0.62, 0.95, 0, STONE)
      if (fine) box(m, [side * x, y, 17.86], 0.72, 0.72, 0.1, 0, STONE, true)
    }
    out.put(urn(2.4, fine, 12 + side), [side * 11, 22.3, 17.96])
    if (fine) out.put(child(1.75, side > 0 ? -1 : 1), [side * 6.8, 22.5, 17.96], Math.PI)
  }

  // garden pediment
  const gy = 23.75,
    gp = 7.4,
    rise = 3.3,
    gf = new Face([0, gy, 0], [0, 1, 0])
  m.face([gf.at(-gp, 16.72), gf.at(gp, 16.72), gf.at(0, 16.72 + rise)], ASHLAR)
  sweep(
    m,
    [
      [gp + 0.3, gy, 16.57],
      [0, gy, 16.72 + rise],
      [-gp - 0.3, gy, 16.57],
    ] as V3[],
    [
      [0, -0.42],
      [0.1, -0.36],
      [0.1, -0.2],
      [0.32, -0.12],
      [0.34, 0],
      [0.56, 0.1],
      [0.6, 0.32],
      [-1.2, 0.44],
    ],
    0,
    STONE,
  )
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * (gp + 0.4), gy, 16.97],
      [0, gy, 17.17 + rise],
      [0, 18, 17.17 + rise],
      [s * (gp + 0.4), 18, 16.97],
    ]
    m.face(s < 0 ? q.reverse() : q, GUTTER)
  }
  for (const q of [1, -1]) {
    const l: V3[] = [gf.at(q * 1.6, 17.25, 0.02), gf.at(q * 4.3, 17.25, 0.02), gf.at(q * 2.75, 18.12, 0.02), gf.at(q * 1.6, 18.12, 0.02)]
    m.face(q > 0 ? l : l.reverse(), BRICK)
    if (fine)
      tube(
        m,
        [l[0], l[1], l[2], l[3]].map(v => add(v, [0, 1, 0], 0.01)),
        0.045,
        4,
        STONE,
      )
  }
  if (fine) {
    teeth([gp + 0.1, gy, 16.68], [0.1, gy, 16.68 + rise])
    teeth([-0.1, gy, 16.68 + rise], [-gp - 0.1, gy, 16.68])
    // a clock among clouds, children on both sides of it
    m.paint(STONE)
    billow(
      m,
      gf,
      [
        [16.72, 1.3, 1.3],
        [16.95, 1.65, 1.65],
        [17.3, 1.55, 1.55],
        [17.55, 2, 2],
        [17.8, 2.75, 2.75],
        [18.15, 2.4, 2.4],
        [18.45, 1.7, 1.7],
        [18.9, 1.15, 1.15],
        [19.3, 0.5, 0.5],
      ],
      [
        [-2.3, 17.95, 0.42, 0.3],
        [2.3, 17.95, 0.42, 0.3],
        [-1.7, 17.75, 0.45, 0.34],
        [1.7, 17.75, 0.45, 0.34],
        [-1.2, 17.05, 0.4, 0.34],
        [1.2, 17.05, 0.4, 0.34],
        [-0.55, 17, 0.45, 0.4],
        [0.15, 16.95, 0.45, 0.42],
        [0.75, 17.05, 0.4, 0.36],
        [-1.35, 18.4, 0.4, 0.26],
        [1.35, 18.4, 0.4, 0.26],
        [-0.75, 18.85, 0.36, 0.28],
        [0.75, 18.85, 0.36, 0.28],
        [0, 19.05, 0.36, 0.3],
      ],
      { cols: 48, rows: 26, base: () => 0.12, small: 26, seed: 9 },
    )
    tube(
      m,
      Array.from({ length: 21 }, (_, i) => gf.at(Math.cos((i / 20) * 6.28319) * 0.64, 18.02 + Math.sin((i / 20) * 6.28319) * 0.64, 0.38)),
      0.08,
      6,
      STONE,
    )
    // the disc behind the dial
    m.face(
      Array.from({ length: 20 }, (_, i) => gf.at(Math.cos((i / 20) * 6.28319) * 0.63, 18.02 + Math.sin((i / 20) * 6.28319) * 0.63, 0.39)),
      STONE,
    )
    out.put(clock(0.58, true), [0, gy + 0.4, 18.02], Math.PI)
    for (const s of [-1, 1])
      out.put(
        putto(1.2, {
          sit: true,
          arms: [
            [-0.26, -0.12, 0.3],
            [0.26, -0.12, 0.3],
          ],
        }),
        [s * 1.5, 24.1, 17.95],
        Math.PI - s * 0.35,
      )
    // on the peak a copper base with a scroll on each side, on it a tall vase that two children hold
    box(m, [0, 23.35, 20.1], 1.7, 0.9, 0.35, 0, COPPER)
    box(m, [0, 23.35, 20.45], 1.1, 0.8, 0.42, 0, COPPER)
    box(m, [0, 23.35, 20.87], 1.25, 0.95, 0.08, 0, COPPER)
    for (const q of [1, -1]) volute(m, [q * 1, 23.4, 20.35], [0, 1, 0], 0.26, 0.6)
    out.put(urn(2.7, fine, 61), [0, 23.3, 20.95])
    for (const q of [1, -1])
      out.put(
        putto(1.15, {
          arms: [
            [-0.2, 0.05, 0.42],
            [0.2, 0.05, 0.42],
          ],
        }),
        [q * 0.36, 23.55, 20.95],
        Math.PI - q * 0.5,
      )
  }
  // Wide aprons of pale copper lie between the cornice and the steep roof, on the flanks and beside the garden pediment. They run on behind
  // its ends, or one could look into the attic there.
  for (const s of [1, -1]) {
    const l: V2[] = [
      [11.6, 6],
      [11.6, 22.3],
      [11.1, 22.85],
      [6.2, 23.05],
    ]
    sweep(
      m,
      s > 0 ? l : l.map(q => [-q[0], q[1]] as V2).reverse(),
      fine
        ? [
            [0.68, 16.6],
            [0.7, 16.68],
            [0.45, 16.84],
            [0.05, 17.1],
            [-0.35, 17.45],
            [-0.6, 17.85],
            [-0.85, 18.25],
          ]
        : [
            [0.68, 16.6],
            [-0.35, 17.45],
            [-0.85, 18.25],
          ],
      0,
      MINT,
      false,
      false,
    )
    if (fine)
      // standing seams
      for (let i = 0; i < 16; i++) {
        const y = 7 + i * 1.0
        if (y > 22) break
        tube(
          m,
          [
            [s * 12.05, y, 16.86],
            [s * 11.65, y, 17.12],
            [s * 11.25, y, 17.47],
            [s * 11, y, 17.87],
          ],
          0.018,
          3,
          MINT,
        )
      }
  }

  // steep roof, pale cornice, low pyramid
  const lo = 17.4,
    hi = 23.05,
    steps = 5,
    at = (t: number): [number, number, number] => {
      const k = 1 - (1 - t) ** 1.7
      return [11.15 - 1.4 * k, 2.55 + 1.05 * k, 22.5 - 2 * k]
    },
    rings = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps,
        [x, y0, y1] = at(t),
        h = lo + (hi - lo) * t
      return [
        [-x, y0, h],
        [x, y0, h],
        [x, y1, h],
        [-x, y1, h],
      ] as V3[]
    })
  for (let i = 0; i < steps; i++)
    for (let k = 0; k < 4; k++) m.face([rings[i][k], rings[i][(k + 1) % 4], rings[i + 1][(k + 1) % 4], rings[i + 1][k]], SLATE)
  const K: V2[] = [
    [-9.75, 3.6],
    [9.75, 3.6],
    [9.75, 20.5],
    [-9.75, 20.5],
  ]
  sweep(
    m,
    K,
    [
      [0, -0.12],
      [0.12, -0.04],
      [0.16, 0.2],
      [0.24, 0.3],
      [-0.3, 0.36],
    ],
    hi,
    WHITE,
    true,
  )
  const T: V2[] = [
    [-1.7, 10.55],
    [1.7, 10.55],
    [1.7, 13.95],
    [-1.7, 13.95],
  ]
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4
    m.face(
      [
        [K[k][0], K[k][1], hi + 0.33],
        [K[j][0], K[j][1], hi + 0.33],
        [T[j][0], T[j][1], 27.5],
        [T[k][0], T[k][1], 27.5],
      ],
      SLATE,
    )
  }
  if (fine) {
    const r = K.map(q => [q[0] * 0.985, 12.05 + (q[1] - 12.05) * 0.985, hi + 0.72] as V3)
    tube(m, [...r, r[0]], 0.022, 4, IRON)
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 9; i++) {
        const a = r[k],
          b = r[(k + 1) % 4],
          t = i / 9
        tube(
          m,
          [
            [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, hi + 0.34],
            [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, hi + 0.72],
          ],
          0.014,
          3,
          IRON,
        )
      }
  }
  /** How far the steep roof lies behind y at height z. */
  const roof = (z: number, y: number) => at(Math.max(0, Math.min(1, (z - lo) / (hi - lo))))[1] - y,
    big = gaube(
      {
        w: 1.3,
        h: 1.4,
        e: 0.3,
        trim: WHITE,
        low: -0.22,
        top: 1.56,
        back: v => Math.max(0, roof(21.12 + v, 2.75)),
        edge: [0.86, hi + 0.36 - 21.12],
        bars: [2, 4],
      },
      fine,
    ),
    lucarne = dormer({ w: 1.1, h: 1.3, e: 0.2, back: v => 0.25 + v * 0.3, slate: SLATE, trim: WHITE, bars: [2, 4] }, fine)
  for (const s of [-1, 1]) {
    out.put(big, [s * 4.6, 2.75, 21.12])
    out.put(lucarne, [s * 10.45, 11.75, 20.8], (s * Math.PI) / 2)
  }
  out.put(dormer({ w: 1.55, h: 0.8, e: 0.24, back: v => 0.1 + v * 1.75, slate: SLATE, trim: WHITE, bars: [3, 2] }, fine), [0, 5.1, 24.15])
  // the roof of this little dormer runs back to the tower as a flat ridge between two slated cheeks
  {
    const back = 10.7,
      ridge = 27.3,
      foot = (y: number) => hi + 0.33 + (y - 3.6) * 0.593
    for (const s of [-1, 1]) {
      const q: V3[] = [
        [s * 1.05, 5.1, foot(5.1) - 0.1],
        [s * 1.05, back, foot(back) - 0.1],
        [s * 1.05, back, ridge],
        [s * 1.05, 5.1, 25.32],
      ]
      m.face(s > 0 ? q : q.reverse(), SLATE)
    }
    m.face(
      [
        [-1.12, 4.95, 25.32],
        [1.12, 4.95, 25.32],
        [1.12, back, ridge],
        [-1.12, back, ridge],
      ],
      SLATE,
    )
  }
  tower(out, fine)

  // steps and ramps in front of the door; all three steps run a little way into the wall, or one looks into a slot at the sill
  const low: Paint = { mat: 'dressed', tint: '#a99c83' }
  for (let i = 0; i < 3; i++) {
    const [y0, y1] = [-4.55 + i * 0.54, 0.15]
    box(m, [0, (y0 + y1) / 2, 0], 6.4 - i * 0.1, y1 - y0, 0.155 * (i + 1), 0, low)
  }
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * 3.1, -3.35, 0.465],
      [s * 9.2, -2.2, 0.02],
      [s * 9.2, -0.5, 0.02],
      [s * 3.1, -0.9, 0.465],
    ]
    m.face(s > 0 ? q : q.reverse(), low)
    const e: V3[] = [
      [s * 3.1, -3.35, 0],
      [s * 9.2, -2.2, 0],
      [s * 9.2, -2.2, 0.03],
      [s * 3.1, -3.35, 0.47],
    ]
    m.face(s > 0 ? e : e.reverse(), low)
    if (!fine) continue
    for (const h of [0.5, 0.95])
      tube(
        m,
        [
          [s * 3.2, -3.3, 0.465 + h],
          [s * 9.1, -2.18, 0.03 + h],
        ],
        0.022,
        6,
        IRON,
      )
    for (let i = 0; i < 6; i++) {
      const t = i / 5
      tube(
        m,
        [
          [s * (3.2 + 5.9 * t), -3.3 + 1.12 * t, 0.4 - 0.4 * t],
          [s * (3.2 + 5.9 * t), -3.3 + 1.12 * t, 1.415 - 0.435 * t],
        ],
        0.02,
        6,
        IRON,
      )
    }
  }
  for (let i = 0; i < 3; i++) box(m, [0, 24.6 - i * 0.35, 0], 5.6 - i * 0.3, 2.4 - i * 0.7, 0.155 * (i + 1), 0, low)
  {
    const H = out.hit
    H.face([
      [-9.2, -2.3, 0],
      [9.2, -2.3, 0],
      [3.2, -2.3, 0.46],
      [-3.2, -2.3, 0.46],
    ])
    H.face([
      [-3.2, -3.9, 0],
      [3.2, -3.9, 0],
      [3.2, -3, 0.46],
      [-3.2, -3, 0.46],
    ])
    H.face([
      [-3.2, -3, 0.46],
      [3.2, -3, 0.46],
      [3.2, 0.3, 0.46],
      [-3.2, 0.3, 0.46],
    ])
    for (const s of [-1, 1]) {
      const q: V3[] = [
        [s * 3.2, -3, 0.46],
        [s * 9.2, -2.2, 0],
        [s * 9.2, 0, 0],
        [s * 3.2, 0, 0.46],
      ]
      H.face(s > 0 ? q : q.reverse())
      // the corner between steps and ramp, or whoever comes from the side gets stuck there
      const c: V3[] = [
        [s * 3.2, -3.9, 0],
        [s * 9.2, -2.2, 0],
        [s * 3.2, -3, 0.46],
      ]
      H.face(s > 0 ? c : c.reverse())
    }
    // the garden steps, with a slope on three sides
    H.face([
      [2.6, 26, 0],
      [-2.6, 26, 0],
      [-2.6, 24.9, 0.46],
      [2.6, 24.9, 0.46],
    ])
    H.face([
      [2.6, 24.9, 0.46],
      [-2.6, 24.9, 0.46],
      [-2.6, 23, 0.46],
      [2.6, 23, 0.46],
    ])
    for (const s of [-1, 1])
      for (const q of [
        [
          [s * 2.6, 24.9, 0.46],
          [s * 2.6, 23, 0.46],
          [s * 3.4, 23, 0],
          [s * 3.4, 24.9, 0],
        ],
        [
          [s * 2.6, 24.9, 0.46],
          [s * 3.4, 24.9, 0],
          [s * 3.3, 25.7, 0],
        ],
        [
          [s * 2.6, 24.9, 0.46],
          [s * 3.3, 25.7, 0],
          [s * 2.6, 26, 0],
        ],
      ] as V3[][])
        H.face(s > 0 ? q : q.reverse())
  }
}

/** Bell tower: clocks, four open arches, bells, copper dome, gold angel. */
function tower(out: Part, fine: boolean) {
  const t = new Part(),
    m = t.m,
    n = fine ? 24 : 10
  lathe(
    m,
    [0, 0, 26.2],
    [
      [2.4, -0.3],
      [2.02, -0.02],
      [1.8, 0.28],
      [1.7, 0.62],
      [1.67, 1.1],
    ],
    fine ? 24 : 10,
    SLATE,
  )
  // only the city side has a clock; it sits in front of the drum on a slated block of its own, under a copper hood
  box(m, [0, -0.85, 25.6], 1.62, 1.74, 1.62, 0, SLATE)
  if (fine) {
    const f = new Face([0, -1.72, 27.22], [0, -1, 0]),
      R = 0.83,
      rim = 14
    m.paint(COPPER)
    for (let i = 0; i < rim; i++) {
      const a = -0.35 + (3.84 * i) / rim,
        b = -0.35 + (3.84 * (i + 1)) / rim,
        P = (q: number, r: number, d: number) => f.at(Math.cos(q) * r, Math.sin(q) * r, d)
      m.face([P(a, 0.74, 0.1), P(a, R, 0.1), P(b, R, 0.1), P(b, 0.74, 0.1)])
      m.face([P(a, R, 0.1), P(a, R, -0.22), P(b, R, -0.22), P(b, R, 0.1)])
      m.face([P(b, 0.74, 0.1), P(b, 0.74, 0), P(a, 0.74, 0), P(a, 0.74, 0.1)])
    }
  }
  // the dials are dark; only the ring, the numerals and the hands are gilded
  const dial = clock(0.7, false)
  if (fine) {
    const f = front(),
      d = dial.m,
      spoke = (a: number, r0: number, r1: number, w0: number, w1: number, p: Paint, z: number) => {
        const P = (r: number, w: number) => f.at(Math.sin(a) * r + Math.cos(a) * w, Math.cos(a) * r - Math.sin(a) * w, z)
        d.face([P(r0, -w0), P(r0, w0), P(r1, w1), P(r1, -w1)], p)
      },
      disc = (r: number, z: number, p: Paint) =>
        d.face(
          Array.from({ length: 28 }, (_, k): V3 => f.at(Math.cos((k / 28) * 6.2832) * r, Math.sin((k / 28) * 6.2832) * r, z)),
          p,
        )
    disc(0.73, 0.04, GOLD)
    disc(0.69, 0.07, { mat: 'plain', tint: '#2b211d' })
    disc(0.44, 0.1, GOLD)
    disc(0.42, 0.13, { mat: 'plain', tint: '#191a1b' })
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 6.2832
      for (const s of k % 3 ? [-0.045, 0.045] : [-0.07, 0, 0.07]) spoke(a + s, 0.47, 0.65, 0.014, 0.018, GOLD, 0.1)
    }
    spoke(5.3, -0.12, 0.37, 0.04, 0.018, GOLD, 0.16)
    spoke(-0.62, -0.14, 0.56, 0.035, 0.015, GOLD, 0.175)
  }
  t.put(dial, [0, -1.73, 27.22])
  // the copper ring under the arches is cut by the clock
  lathe(
    m,
    [0, 0, 27.24],
    [
      [1.6, 0],
      [1.6, 0.42],
      [0, 0.44],
    ],
    n,
    COPPER,
  )
  const ring: V2[] = [
    [1.7, 0],
    [1.93, 0.06],
    [1.95, 0.2],
    [1.87, 0.3],
    [1.82, 0.42],
    [1.5, 0.42],
  ]
  {
    const a = -Math.PI / 2 + 0.455,
      b = (Math.PI * 3) / 2 - 0.455,
      end = (q: number) => ring.map(([r, z]): V3 => [Math.cos(q) * r, Math.sin(q) * r, 27.24 + z])
    lathe(m, [0, 0, 27.24], ring, fine ? 26 : 8, COPPER, a, b)
    m.face(end(a), COPPER)
    m.face(end(b).reverse(), COPPER)
  }
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2,
      w = 0.34
    lathe(
      m,
      [0, 0, 27.65],
      [
        [1.79, 0],
        [1.79, 4.25],
      ],
      fine ? 6 : 2,
      OLD_COPPER,
      a - w,
      a + w,
    )
    lathe(
      m,
      [0, 0, 27.65],
      [
        [1.45, 4.25],
        [1.45, 0],
      ],
      fine ? 4 : 2,
      OLD_COPPER,
      a - w,
      a + w,
    )
    for (const s of [-1, 1]) {
      const b = a + s * w,
        q: V3[] = [
          [Math.cos(b) * 1.12, Math.sin(b) * 1.45, 27.65],
          [Math.cos(b) * 1.42, Math.sin(b) * 1.79, 27.65],
          [Math.cos(b) * 1.42, Math.sin(b) * 1.79, 31.9],
          [Math.cos(b) * 1.12, Math.sin(b) * 1.45, 31.9],
        ]
      m.face(s > 0 ? q.reverse() : q)
    }
    if (fine)
      for (const s of [-0.7, 0.7]) {
        const b = a + s * w
        lathe(
          m,
          [Math.cos(b) * 1.77, Math.sin(b) * 1.77, 27.65],
          [
            [0.15, 0],
            [0.15, 0.25],
            [0.11, 0.3],
            [0.1, 3.7],
            [0.15, 3.8],
            [0.17, 4.05],
            [0.17, 4.25],
          ],
          8,
          OLD_COPPER,
        )
      }
    if (!fine) continue
    const c = (k * Math.PI) / 2,
      h: V3[] = []
    for (let i = 0; i <= 6; i++) {
      const q = -0.78 + (1.56 * i) / 6
      h.push([Math.cos(c) * 1.62 - Math.sin(c) * q, Math.sin(c) * 1.62 + Math.cos(c) * q, 0])
    }
    for (const z of [27.95, 28.2, 28.45])
      tube(
        m,
        h.map(q => [q[0], q[1], z] as V3),
        0.025,
        5,
        COPPER,
      )
    for (let i = 1; i < 6; i++)
      tube(
        m,
        [
          [h[i][0], h[i][1], 27.65],
          [h[i][0], h[i][1], 28.45],
        ],
        0.018,
        4,
        COPPER,
      )
    for (let i = 0; i < 6; i++) {
      const top = (j: number) => 31.35 + 0.45 * Math.sin((j / 6) * Math.PI)
      m.face(
        [
          [h[i][0], h[i][1], top(i)],
          [h[i + 1][0], h[i + 1][1], top(i + 1)],
          [h[i + 1][0], h[i + 1][1], 31.9],
          [h[i][0], h[i][1], 31.9],
        ],
        COPPER,
      )
      m.face(
        [
          [h[i][0] * 0.97, h[i][1] * 0.97, 31.9],
          [h[i + 1][0] * 0.97, h[i + 1][1] * 0.97, 31.9],
          [h[i + 1][0] * 0.97, h[i + 1][1] * 0.97, top(i + 1)],
          [h[i][0] * 0.97, h[i][1] * 0.97, top(i)],
        ],
        COPPER,
      )
    }
  }
  if (fine) {
    for (const [x, y, z, r] of [
      [0, 0, 30.5, 0.42],
      [0.35, 0.2, 29.7, 0.3],
      [-0.35, -0.2, 29.7, 0.3],
      [0.1, -0.4, 29.05, 0.24],
      [-0.15, 0.4, 29.05, 0.24],
    ])
      lathe(
        m,
        [x, y, z],
        [
          [r, 0],
          [r * 0.88, r * 0.2],
          [r * 0.62, r * 0.7],
          [r * 0.55, r * 1.2],
          [r * 0.3, r * 1.5],
          [0.03, r * 1.55],
          [0.03, r * 2],
        ],
        12,
        { mat: 'metal', tint: '#3f4a42' },
      )
    for (const z of [29.6, 30.4, 31.3]) {
      box(m, [0, 0, z], 2.1, 0.08, 0.08, 0.3, IRON)
      box(m, [0, 0, z], 0.08, 2.1, 0.08, 0.3, IRON)
    }
  } else
    lathe(
      m,
      [0, 0, 27.65],
      [
        [1, 0],
        [1, 4.25],
      ],
      8,
      IRON,
    )
  lathe(
    m,
    [0, 0, 31.9],
    [
      [1.78, 0],
      [1.82, 0.16],
      [2.02, 0.3],
      [2.16, 0.42],
      [2.18, 0.56],
      [1.75, 0.7],
      [1.45, 0.88],
      [1.33, 1.04],
      [1.3, 1.1],
      [1.5, 1.16],
      [1.55, 1.22],
      [1.5, 1.3],
      [1.36, 1.34],
      [1.33, 1.61],
      [1.2, 2.02],
      [0.96, 2.38],
      [0.66, 2.68],
      [0.34, 2.87],
      [0.26, 3.01],
      [0.24, 3.4],
      [0.36, 3.49],
      [0.34, 3.61],
      [0.12, 3.76],
      [0.09, 3.94],
    ],
    n,
    COPPER,
  )
  m.face(
    Array.from({ length: n }, (_, i): V3 => [Math.cos(-(i / n) * 6.28319) * 1.78, Math.sin(-(i / n) * 6.28319) * 1.78, 31.9]),
    COPPER,
  )
  if (fine)
    for (let k = 0; k < 4; k++) {
      // a tiny window under the dome on each side
      const f = new Face(
        [Math.sin((k * Math.PI) / 2) * 1.3, -Math.cos((k * Math.PI) / 2) * 1.3, 32.76],
        [Math.sin((k * Math.PI) / 2), -Math.cos((k * Math.PI) / 2), 0],
      )
      f.block(m, -0.3, 0, 0.3, 0.27, 0, 0.13, WHITE)
      for (const s of [-1, 1]) f.panel(m, s * 0.13 - 0.09, 0.05, s * 0.13 + 0.09, 0.22, 0.145, { mat: 'plain', tint: '#2b211d' })
    }
  if (fine)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 6.28319
      tube(
        m,
        (
          [
            [1.38, 33.26],
            [1.35, 33.51],
            [1.22, 33.92],
            [0.98, 34.28],
            [0.68, 34.58],
            [0.36, 34.77],
          ] as V2[]
        ).map(q => [Math.cos(a) * q[0], Math.sin(a) * q[0], q[1]] as V3),
        0.035,
        5,
        COPPER,
      )
    }
  lathe(
    m,
    [0, 0, 35.74],
    [
      [0.05, 0],
      [0.2, 0.06],
      [0.29, 0.2],
      [0.31, 0.32],
      [0.29, 0.44],
      [0.2, 0.57],
      [0.04, 0.63],
    ],
    fine ? 16 : 6,
    GOLD,
  )
  const angel = figure({ h: 2.75, seed: 9, p: GOLD, arms: 'up', wings: true }, fine)
  t.put(angel, [0, 0, 36.34])
  if (fine) {
    const w: V3[] = Array.from({ length: 13 }, (_, i) => [
      0.52 + Math.cos((i / 12) * 6.283) * 0.24,
      -0.28,
      39.59 + Math.sin((i / 12) * 6.283) * 0.24,
    ])
    tube(m, w, 0.04, 5, GOLD)
  }
  // the laser survey and two photos agree that everything above the roof stands 1.1 m higher than the parts above were first drawn
  out.put(t, [0, 12.25, 1.1])
}

/** The low gatehouse on the north side and the open gate wall on the south side. */
function gates(out: Part, fine: boolean) {
  const m = out.m,
    y = -21.6,
    ring: V2[] = [
      [50.6, y],
      [58.5, y],
      [58.5, -6.35],
      [50.6, -6.35],
    ],
    arch = (cx: number, w: number, h: number) => (f: Face) => {
      const n = 12,
        o: V3[] = [f.at(cx - w / 2, 0), f.at(cx + w / 2, 0)]
      for (let i = 0; i <= n; i++) {
        const a = (Math.PI * i) / n
        o.push(f.at(cx + (Math.cos(a) * w) / 2, h - w / 2 + (Math.sin(a) * w) / 2))
      }
      return o
    }
  const f = front(0, 0),
    N = new Face([0, y, 0], [0, -1, 0])
  m.face([N.at(50.6, 0), N.at(58.5, 0), N.at(58.5, 5), N.at(50.6, 5)], ASHLAR, fine ? [arch(55.3, 3.4, 3.75)(N)] : [])
  // from afar the gate is a white field on the wall
  if (!fine) m.face(arch(55.3, 3.4, 3.75)(new Face([0, y - 0.06, 0], [0, -1, 0])), WHITE)
  void f
  for (const [a, b] of [
    [ring[1], ring[2]],
    [ring[2], ring[3]],
  ] as const)
    wall(out, a, b, 0, 5, BRICK, [], fine)
  m.face(
    ring.map(q => [q[0], q[1], 5.02] as V3),
    'roof-flat',
  )
  const south = (d: number) => new Face([0, d, 0], [0, d < -21 ? -1 : 1, 0]),
    S0 = south(-21.7),
    S1 = south(-20.8)
  m.face([S0.at(-59.6, 0), S0.at(-50.8, 0), S0.at(-50.8, 5), S0.at(-59.6, 5)], ASHLAR, [arch(-55.5, 3.3, 3.9)(S0)])
  m.face([S1.at(50.8, 0), S1.at(59.6, 0), S1.at(59.6, 5), S1.at(50.8, 5)], ASHLAR, [arch(55.5, 3.3, 3.9)(S1)])
  m.face(
    [
      [-59.6, -20.8, 0],
      [-59.6, -21.7, 0],
      [-59.6, -21.7, 5],
      [-59.6, -20.8, 5],
    ],
    ASHLAR,
  )
  m.face(
    [
      [-59.6, -21.7, 5],
      [-50.8, -21.7, 5],
      [-50.8, -20.8, 5],
      [-59.6, -20.8, 5],
    ],
    ASHLAR,
  )
  {
    const o = arch(-55.5, 3.3, 3.9)(S0)
    m.paint(ASHLAR)
    for (let i = 1; i < o.length; i++) {
      const a = o[i],
        b = o[(i + 1) % o.length]
      m.face([a, b, [b[0], -20.8, b[2]], [a[0], -20.8, a[2]]])
    }
  }
  for (const [line, solid, from, to] of [
    [
      [
        [50.6, y],
        [58.5, y],
        [58.5, -6.35],
      ],
      false,
      [53.6, y],
      [57, y],
    ],
    [
      [
        [-59.6, -20.8],
        [-59.6, -21.7],
        [-50.8, -21.7],
      ],
      true,
      [-57.15, -21.7],
      [-53.85, -21.7],
    ],
  ] as [V2[], boolean, V2, V2][]) {
    sweep(
      m,
      line,
      [
        [0, 4.55],
        [0.08, 4.6],
        [0.08, 4.8],
        [0.26, 4.92],
        [0.3, 5.08],
        [-0.3, 5.12],
      ],
      0,
      STONE,
    )
    // the foot of the wall stops on both sides of the arch, so that the way through is free
    if (fine)
      for (const foot of [
        [...line.filter(q => q[0] < from[0]), from],
        [to, ...line.filter(q => q[0] > to[0])],
      ])
        sweep(
          m,
          foot,
          [
            [0, 0],
            [0.06, 0],
            [0.06, 0.5],
            [0, 0.56],
          ],
          0,
          STONE,
        )
    // only near by: from afar the balusters are left out, and a handrail alone would float
    if (fine)
      balustrade(
        out,
        solid
          ? [
              [-59.4, -21.3],
              [-51, -21.3],
            ]
          : line.map(q => [q[0] - 0.18, q[1] + 0.18] as V2),
        5.1,
        { h: 0.95 },
      )
  }
  if (!fine) return
  for (const [cx, w, h, Y] of [
    [55.3, 3.4, 3.75, y],
    [-55.5, 3.3, 3.9, -21.7],
  ]) {
    const g = new Face([cx, Y, 0], [0, -1, 0]),
      n = 12,
      P = (a: number, r: number, d: number) => g.at(Math.cos(a) * r, h - w / 2 + Math.sin(a) * r, d)
    m.paint(STONE)
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * i) / n,
        b = (Math.PI * (i + 1)) / n,
        r0 = w / 2,
        r1 = r0 + 0.42
      m.face([P(a, r0, 0.1), P(a, r1, 0.1), P(b, r1, 0.1), P(b, r0, 0.1)])
      m.face([P(a, r1, 0.1), P(a, r1, 0), P(b, r1, 0), P(b, r1, 0.1)])
      m.face([P(b, r0, 0.1), P(b, r0, 0), P(a, r0, 0), P(a, r0, 0.1)])
    }
    for (const s of [-1, 1])
      banded(
        m,
        new Face([cx + s * (w / 2 + 0.5), Y, 0], [0, -1, 0]),
        s > 0 ? -0.5 : -0.36,
        0.56,
        s > 0 ? 0.36 : 0.5,
        h - w / 2,
        0.42,
        0.08,
        STONE,
      )
    // the wall of the north gate is shorter on its right: there the corner stones end with it
    for (const x of [cx - 3.45, Math.min(cx + 3.45, 58.05)])
      banded(m, new Face([x, Y, 0], [0, -1, 0]), -0.45, 0.56, 0.45, 4.55, 0.44, 0.07, STONE)
  }
  {
    const g = new Face([55.3, y + 0.3, 0], [0, -1, 0]),
      o = arch(0, 3.4, 3.75)(g)
    m.face(o, WHITE)
    m.paint(ASHLAR)
    const a = arch(55.3, 3.4, 3.75)(N)
    for (let i = 1; i < a.length; i++) {
      const p = a[i],
        q = a[(i + 1) % a.length]
      m.face([p, q, [q[0], y + 0.3, q[2]], [p[0], y + 0.3, p[2]]])
    }
    for (let i = 0; i < 17; i++) {
      const u = -1.6 + i * 0.2,
        h = 2.05 + Math.sqrt(Math.max(0, 1.7 ** 2 - u * u)) - 0.06
      g.block(m, u - 0.012, 0.05, u + 0.012, h, 0, 0.025, { mat: 'lacquer', tint: '#c9c8c0' })
    }
    g.block(m, -1.68, 2.0, 1.68, 2.12, 0, 0.05, WHITE)
  }
  {
    const w = 3.3
    for (let i = 0; i <= 20; i++) {
      const u = -1.6 + i * 0.16,
        h = 3.9 - w / 2 + Math.sqrt(Math.max(0, (w / 2) ** 2 - u * u))
      tube(
        m,
        [
          [-55.5 + u, -21.25, 0.05],
          [-55.5 + u, -21.25, h - 0.04],
        ],
        0.013,
        4,
        IRON,
      )
    }
    for (const z of [0.25, 1.3, 2.25])
      tube(
        m,
        [
          [-57.12, -21.25, z],
          [-53.88, -21.25, z],
        ],
        0.02,
        5,
        IRON,
      )
  }
  for (const [x, z] of [
    [58.3, 6.05],
    [50.9, 6.05],
    [-59.4, 6.05],
    [-51.2, 6.05],
  ])
    out.put(vase(1.1, STONE, fine, 6), [x, y + 0.2, z])
}
export default landmark({
  title: 'Schloss Münster',
  at: [227.09, 146.39],
  bearing: 93.82,
  z: 60.36,
  sources: [
    'Geobasis NRW: LoD2 ground plan DENW49AL00009MyN and surface model',
    'https://commons.wikimedia.org/wiki/Category:Schloss_(Münster)',
    'https://commons.wikimedia.org/wiki/File:Schloss_M%C3%BCnster1.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_F%C3%BCrstbisch%C3%B6fliches_Schloss_--_2024_--_2339.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_F%C3%BCrstbisch%C3%B6fliches_Schloss_--_2016_--_3866.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_F%C3%BCrstbisch%C3%B6fliches_Schloss,_Eingang_--_2024_--_2381.jpg',
    'https://commons.wikimedia.org/wiki/File:F%C3%BCrstbisch%C3%B6fliches_Schloss_S%C3%BCdfl%C3%BCgel_IMG_3037.jpg',
    'https://commons.wikimedia.org/wiki/File:Bishop_Palace_in_Muenster_07.jpg',
    'https://de.wikipedia.org/wiki/Schloss_Münster',
  ],
  build: c => {
    const p = palace(c),
      H = p.hit
    prism(
      H,
      [
        [50.6, -21.6],
        [58.5, -21.6],
        [58.5, -6.35],
        [50.6, -6.35],
      ],
      -0.5,
      5,
    )
    for (const [a, b] of [
      [-59.6, -57.15],
      [-53.85, -50.8],
    ])
      prism(
        H,
        [
          [a, -21.7],
          [b, -21.7],
          [b, -20.8],
          [a, -20.8],
        ],
        -0.5,
        5,
      )
    prism(
      H,
      [
        [-57.15, -21.3],
        [-53.85, -21.3],
        [-53.85, -21.2],
        [-57.15, -21.2],
      ],
      -0.5,
      3.5,
    )
    return p
  },
})
