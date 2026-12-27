// Tools for the carved work of Prinzipalmarkt 13: flat shapes, raised lines, scrolls, strapwork, mouldings that run round corners.
// Everything is drawn on the front as a sheet of paper (F: u to the right, v up, d out to the street), in the metres read off the photos.
// What sits ten metres up is cheap on purpose: from the street one sees its light and shade, not its underside.
import { cross, dot, type Mesh, type Paint, sub, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { type Face, lathe, mitres, sweep } from '../../../../../kit/shapes.ts'
import { F } from './markt-parts.ts'

// ---- colours and places all files of the house share -------------------------------------------------------
/** Measured against the white plaster of the front in four photos; the stone is darker than that of No 12 beside it. */
export const WHITE: Paint = { mat: 'plaster', tint: '#dcd9d2' },
  STONE: Paint = { mat: 'stone', tint: '#a68f6a' }, // corner stones, window frames, scrolls of the gable
  ASHLAR: Paint = { mat: 'dressed', tint: '#a9936f', uv: 1.3 }, // the first floor, courses of 35 cm
  RING: Paint = { mat: 'plain', tint: '#ab9c80' }, // smooth and paler: arches of the arcade
  SHAFT: Paint = { mat: 'plain', tint: '#ab9977' },
  FOOT: Paint = { mat: 'plain', tint: '#8c7e66' }, // no joints: the foot is one block
  SLAB: Paint = { mat: 'plain', tint: '#aaa392' }, // long pale slabs of the shop front and of the last pier, almost without joints
  ORIEL: Paint = { mat: 'stone', tint: '#b59465' }, // cleaned not long ago: lighter and more golden, as in photo 0229
  LEAD: Paint = { mat: 'metal', tint: '#8f9498' }, // sheets on every cornice
  SHADE: Paint = { mat: 'stone', tint: '#5b4f40' }, // between small teeth
  IRON: Paint = { mat: 'paint', tint: '#26282a' },
  GOLD: Paint = { mat: 'metal', tint: '#c9a047' },
  BRONZE: Paint = { mat: 'metal', tint: '#8f7748' }, // the ball on the gable: gilding that has gone dull
  PIPE: Paint = { mat: 'metal', tint: '#46382f' },
  TILES: Paint = { mat: 'roof-tile', tint: '#90441f' }, // darker than measured: the sun of the game stands square on this slope and bleaches it
  SLATE: Paint = { mat: 'roof-slate', tint: '#474a50' },
  WING: Paint = { mat: 'plaster', tint: '#b9af9f' }, // the plain wing: a warm grey against the white front house
  WINGFRAME: Paint = { mat: 'plaster', tint: '#cbc3b5' }, // its window frames, lighter than the wall since 2022
  SASH = '#e6e4dd'
/** Length of the front; the survey is 5 cm shorter than the real house the measures were read from. */
export const L = 10.52
/** The long side: it starts at the corner and turns by this angle. Both pieces of the survey lie within a hand's breadth of the straight line. */
export const TURN = Math.atan2(24, -0.2)
/** A point of the long side (s along it, d out of it) in the coordinates of the front. */
export const south = (s: number, d: number, z: number): V3 => [
  L + s * Math.cos(TURN) + d * Math.sin(TURN),
  s * Math.sin(TURN) - d * Math.cos(TURN),
  z,
]
export const plan = (s: number, d = 0): V2 => [L + s * Math.cos(TURN) + d * Math.sin(TURN), s * Math.sin(TURN) - d * Math.cos(TURN)]
/** Heights both fronts share: lower edge and top of the strings, from the arcade up. */
export const LOW = 4.65, // under the first string
  BAND = 4.97, // on it: the white band
  FIRST = 5.8, // sill of the first floor
  LINTEL = 8.56, // under the architrave
  SECOND = 9.3, // on the main cornice
  THIRD = 12.8 // foot of the gable
/** The oriel: its two edges along the side, and how far it stands out. */
export const ORIEL_AT = { s0: 0.74, s1: 3.31, d: 0.5, strip: 0.33, step: 0.06 }

/** Draws what was painted not long ago: every photo shows the plaster clean, while the engine gives an old wall patches and streaks. */
export function fresh(m: Mesh, draw: () => void, wear = 0.3) {
  const before = m.wear
  m.wear = wear
  draw()
  m.wear = before
}
/** The same paint, darker or lighter: hollows and freshly cut stones. */
export const tone = (p: Paint, k: number): Paint => (typeof p === 'object' ? { ...p, k: (p.k ?? 1) * k } : { mat: p, k })
const area = (r: readonly V2[]) => r.reduce((s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - a[1] * r[(i + 1) % r.length][0], 0)
/** Flat shape on the front, whichever way round it was written down. */
export function flat(m: Mesh, ring: readonly V2[], d: number, p?: Paint, holes: readonly (readonly V2[])[] = []) {
  m.face(
    (area(ring) < 0 ? [...ring].reverse() : ring).map(q => F.at(q[0], q[1], d)),
    p,
    holes.map(h => h.map(q => F.at(q[0], q[1], d))),
  )
}
/** Face that has to look towards `out`, also when its outline goes in and out. */
export function toward(m: Mesh, q: V3[], out: V3, p?: Paint) {
  let k = 0
  for (let i = 1; i + 1 < q.length; i++) k += dot(cross(sub(q[i], q[0]), sub(q[i + 1], q[0])), out)
  m.face(k < 0 ? [...q].reverse() : q, p)
}
/** Bar before a wall without its hidden sides: an upright one shows its flanks, a lying one its upper and lower side. */
export function bar(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number, p?: Paint) {
  if (p) m.paint(p)
  f.panel(m, u0, v0, u1, v1, d1)
  if (v1 - v0 > u1 - u0) {
    m.face([f.at(u0, v0, d0), f.at(u0, v0, d1), f.at(u0, v1, d1), f.at(u0, v1, d0)])
    m.face([f.at(u1, v0, d1), f.at(u1, v0, d0), f.at(u1, v1, d0), f.at(u1, v1, d1)])
  } else {
    m.face([f.at(u0, v0, d0), f.at(u1, v0, d0), f.at(u1, v0, d1), f.at(u0, v0, d1)])
    m.face([f.at(u0, v1, d1), f.at(u1, v1, d1), f.at(u1, v1, d0), f.at(u0, v1, d0)])
  }
}
/** Part of a circle, from angle a0 to a1 in degrees. */
export const bow = (u: number, v: number, r: number, a0: number, a1: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [u + Math.cos(a) * r, v + Math.sin(a) * r]
  })
/** Adds a part a second time, mirrored at the upright line u = mid: the left half of a gable makes the right one. */
export function mirrored(to: Mesh, from: Mesh, mid: number) {
  const first = to.verts
  for (let i = 0; i < from.verts; i++) {
    const k = to.vert(2 * mid - from.pos[i * 3], from.pos[i * 3 + 1], from.pos[i * 3 + 2], 0, 0, 0, -from.uv[i * 2], from.uv[i * 2 + 1])
    to.uv.set([-from.uv[i * 2], from.uv[i * 2 + 1]], k * 2)
    to.nor.set([-from.nor[i * 4], from.nor[i * 4 + 1], from.nor[i * 4 + 2], from.nor[i * 4 + 3]], k * 4)
    to.col.set(from.col.subarray(i * 4, i * 4 + 4), k * 4)
  }
  for (let i = 0; i < from.inds; i += 3) to.tri(first + from.idx[i], first + from.idx[i + 2], first + from.idx[i + 1])
}

// ---- raised lines --------------------------------------------------------------------------------------
/** Raised line, rounded: the rolled-up straps of a scroll. `h` is how far its middle stands out. */
export function ridge(m: Mesh, line: readonly V2[], w: number | ((k: number) => number), h: number, p: Paint, d = 0) {
  const o = mitres(line, false), // to the right of the way
    W = typeof w === 'number' ? () => w : w
  m.paint(p).sheet(line.length, 3, (i, c) => {
    const k = (c - 1) * (W(i / (line.length - 1)) / 2),
      q = F.at(line[i][0] + o[i][0] * k, line[i][1] + o[i][1] * k, d + (c === 1 ? h : 0)),
      s = (c - 1) * 0.8,
      l = Math.hypot(...o[i]) || 1
    return { p: q, n: [(o[i][0] / l) * s, c === 1 ? -1 : -0.6, (o[i][1] / l) * s], u: q[0], v: q[2] }
  })
}
/** The line of a scroll from its rim to its eye. `a0` is the angle it starts at in degrees, `turn` how far it winds (minus: clockwise). */
export const spiral = (u: number, v: number, r: number, a0: number, turn: number, n: number, end = 0.28): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => {
    const k = i / n,
      a = ((a0 + turn * k) * Math.PI) / 180,
      R = r * (1 - (1 - end) * k)
    return [u + Math.cos(a) * R, v + Math.sin(a) * R]
  })
/** Knob in front of the wall: the eye of a scroll, a fruit, a stud. Its light is that of a round thing, though it has few corners. */
export function knob(m: Mesh, u: number, v: number, r: number, d: number, h: number, p?: Paint, n = 7, flatTo: V2 = [1, 1]) {
  if (p) m.paint(p)
  const put = (i: number, k: number, e: number, out: number) => {
      const a = (i / n) * Math.PI * 2,
        [x, y] = [Math.cos(a), Math.sin(a)],
        q = F.at(u + x * r * k * flatTo[0], v + y * r * k * flatTo[1], d + e),
        s = Math.sqrt(1 - out * out)
      return m.vert(q[0], q[1], q[2], x * s, -out, y * s, q[0], q[2])
    },
    first = m.verts
  for (let i = 0; i < n; i++) put(i, 1, 0, 0.35)
  const c = put(0, 0, h, 1)
  for (let i = 0; i < n; i++) m.tri(first + i, first + ((i + 1) % n), c)
}
/** Cut stone with four slopes, like the ones on the blocks of the gable. */
export function pyramid(m: Mesh, u0: number, v0: number, u1: number, v1: number, d: number, h: number, p?: Paint) {
  if (p) m.paint(p)
  const [w, k] = [(u1 - u0) / 2, (v1 - v0) / 2],
    e = Math.min(w, k),
    // a long one ends in a ridge instead of a point
    [a, b]: V2[] =
      k > w
        ? [
            [(u0 + u1) / 2, v0 + e],
            [(u0 + u1) / 2, v1 - e],
          ]
        : [
            [u0 + e, (v0 + v1) / 2],
            [u1 - e, (v0 + v1) / 2],
          ],
    c = [F.at(u0, v0, d), F.at(u1, v0, d), F.at(u1, v1, d), F.at(u0, v1, d)],
    [t, s] = [F.at(...a, d + h), F.at(...b, d + h)]
  if (k > w) {
    m.face([c[0], c[1], t])
    m.face([c[1], c[2], s, t])
    m.face([c[2], c[3], s])
    m.face([c[3], c[0], t, s])
  } else {
    m.face([c[0], c[1], s, t])
    m.face([c[1], c[2], s])
    m.face([c[2], c[3], t, s])
    m.face([c[3], c[0], t])
  }
}
/** Sunk panel: its rim stands before the ground. */
export function frameOf(m: Mesh, u0: number, v0: number, u1: number, v1: number, w: number, d0: number, d1: number, p: Paint) {
  m.paint(p)
  const a: V2[] = [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ],
    b: V2[] = [
      [u0 + w, v0 + w],
      [u1 - w, v0 + w],
      [u1 - w, v1 - w],
      [u0 + w, v1 - w],
    ]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    m.face([F.at(...a[i], d1), F.at(...a[j], d1), F.at(...b[j], d1), F.at(...b[i], d1)])
    m.face([F.at(...b[i], d1), F.at(...b[j], d1), F.at(...b[j], d0), F.at(...b[i], d0)])
  }
}

// ---- mouldings -----------------------------------------------------------------------------------------
/** A moulding along a path in plan, with ends that look outwards. The outside lies to the right of the way. */
export function run(
  m: Mesh,
  path: readonly V2[],
  profile: readonly V2[],
  z: number,
  p: Paint,
  ends: readonly [boolean, boolean] = [true, true],
) {
  sweep(m, path, profile, z, p, false, false)
  const n = path.length - 1
  for (const e of [0, 1] as const) {
    if (!ends[e] || profile.length < 3) continue
    const [a, b] = e ? [path[n - 1], path[n]] : [path[0], path[1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      o: V2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l],
      c = e ? b : a
    toward(
      m,
      profile.map((q): V3 => [c[0] + o[0] * q[0], c[1] + o[1] * q[0], z + q[1]]),
      [((e ? 1 : -1) * (b[0] - a[0])) / l, ((e ? 1 : -1) * (b[1] - a[1])) / l, 0],
      p,
    )
  }
}
/** Teeth under a cornice, along a path in plan: front and underside of each, which is all one sees from below. */
export function teeth(
  m: Mesh,
  path: readonly V2[],
  o: { step: number; w: number; d0: number; d1: number; v0: number; v1: number; sides?: boolean },
  p: Paint,
) {
  m.paint(p)
  const { d0, d1, v0, v1, w } = o
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = Math.floor((l + 0.02) / o.step),
      at = (s: number, d: number, z: number): V3 => [a[0] + t[0] * s + t[1] * d, a[1] + t[1] * s - t[0] * d, z]
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) * l) / n - w / 2
      m.face([at(s, d1, v0), at(s + w, d1, v0), at(s + w, d1, v1), at(s, d1, v1)])
      m.face([at(s, d0, v0), at(s + w, d0, v0), at(s + w, d1, v0), at(s, d1, v0)])
      if (!o.sides) continue
      m.face([at(s, d0, v0), at(s, d1, v0), at(s, d1, v1), at(s, d0, v1)])
      m.face([at(s + w, d1, v0), at(s + w, d0, v0), at(s + w, d0, v1), at(s + w, d1, v1)])
    }
  }
}
/** Dark gaps between teeth too small to be modelled one by one. */
export function gaps(m: Mesh, path: readonly V2[], o: { step: number; w: number; d: number; v0: number; v1: number }, p: Paint) {
  m.paint(p)
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = Math.round(l / o.step),
      at = (s: number, z: number): V3 => [a[0] + t[0] * s + t[1] * o.d, a[1] + t[1] * s - t[0] * o.d, z]
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) * l) / n - o.w / 2
      m.face([at(s, o.v0), at(s + o.w, o.v0), at(s + o.w, o.v1), at(s, o.v1)])
    }
  }
}

// ---- stones of an arch ---------------------------------------------------------------------------------
/** A pointed arch: its feet, the height it springs from, its apex. */
export type Bow = { u0: number; u1: number; spring: number; apex: number }
/** Point of an arch drawn `out` metres outside its line: k runs from 0 at the left foot over 0.5 at the apex to 1 at the right foot. */
export function onBow(b: Bow, k: number, out = 0): V2 {
  const hw = (b.u1 - b.u0) / 2,
    rise = b.apex - b.spring,
    R = (hw * hw + rise * rise) / (2 * hw),
    side = k <= 0.5 ? -1 : 1,
    full = Math.asin(rise / R),
    // the outer line meets its other half a little later
    top = Math.acos((R - hw) / (R + out)),
    a = (k <= 0.5 ? k * 2 : (1 - k) * 2) * (out ? top : full),
    c = side < 0 ? b.u0 + R : b.u1 - R
  return [c + side * (R + out) * Math.cos(a), b.spring + (R + out) * Math.sin(a)]
}
/** The stones of such an arch: face `lip` before the wall, underside through the wall of thickness `t`. `lo` and `hi` bound the ring where two arches meet, `wide` gives every stone its own width. */
export function bowStones(
  m: Mesh,
  b: Bow,
  o: {
    w: number
    t: number
    lip: number
    n: number
    steps?: number
    p: Paint
    under?: Paint
    tones: () => number
    lo?: number
    hi?: number
    wide?: (i: number) => number
  },
) {
  const { w, t, lip, n, p } = o,
    side = (q: V2): V2 => [Math.min(o.hi ?? 1e9, Math.max(o.lo ?? -1e9, q[0])), q[1]]
  for (let i = 0; i < n; i++) {
    const cut = i < n / 2 ? 0 : 1,
      steps = o.steps ?? 2,
      e = o.wide?.(i) ?? w,
      k = tone(p, o.tones())
    for (let j = 0; j < steps; j++) {
      const [k0, k1] = [(i + j / steps) / n, (i + (j + 1) / steps) / n],
        at = (k: number, out: number): V2 => {
          // the two halves are drawn from their own side, so that the stone at the top ends in the middle
          const q = onBow(b, cut ? Math.max(k, 0.5 + 1e-6) : Math.min(k, 0.5), out)
          return out ? side(q) : q
        },
        [a, c, g, h] = [at(k0, 0), at(k1, 0), at(k1, e), at(k0, e)]
      m.face([F.at(...a, lip), F.at(...c, lip), F.at(...g, lip), F.at(...h, lip)], k)
      if (lip > 0.01) m.face([F.at(...h, lip), F.at(...g, lip), F.at(...g, 0), F.at(...h, 0)])
      m.face([F.at(...a, lip), F.at(...a, -t), F.at(...c, -t), F.at(...c, lip)], tone(o.under ?? p, o.tones()))
    }
  }
}

// ---- small things ----------------------------------------------------------------------------------------
/** Stone ball with a seam round its middle. */
export const ball = (m: Mesh, at: V3, r: number, p: Paint, sides = 9) =>
  lathe(
    m,
    at,
    [
      [0.001, -r],
      [r * 0.6, -r * 0.8],
      [r * 0.95, -r * 0.3],
      [r, 0],
      [r * 0.95, r * 0.3],
      [r * 0.6, r * 0.8],
      [0.001, r],
    ],
    sides,
    p,
  )
/** Flat iron band along a line, seen from both sides. `at` places a point of the line in space, `side` is the direction it is looked at from. */
export function ribbon2(m: Mesh, line: readonly V2[], w: number, at: (q: V2) => V3, p: Paint) {
  m.paint(p)
  const o = mitres(line, false)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      q = [
        at([a[0] + (o[i][0] * w) / 2, a[1] + (o[i][1] * w) / 2]),
        at([b[0] + (o[i + 1][0] * w) / 2, b[1] + (o[i + 1][1] * w) / 2]),
        at([b[0] - (o[i + 1][0] * w) / 2, b[1] - (o[i + 1][1] * w) / 2]),
        at([a[0] - (o[i][0] * w) / 2, a[1] - (o[i][1] * w) / 2]),
      ]
    m.face(q)
    m.face([...q].reverse())
  }
}
