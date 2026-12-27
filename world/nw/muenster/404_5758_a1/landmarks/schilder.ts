// The signs of Hittorfstraße and Rottendorffweg, as they stood in February 2026: "Fahrradstraße" with cars and motorcycles let in, priority for those
// who ride along it, "give way" for those who come out of Rottendorffweg, "stop" at the end, and a dark notice at the lawn of Hittorfstraße 62. The
// names of the streets are white here, not blue.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  WHITE = paint('#dcdedb'),
  BLACK = paint('#1b1d1e'),
  BLUE = paint('#17396e'),
  RED = paint('#5a141a'),
  BACK: Paint = { mat: 'metal', tint: '#969b9c' },
  /** The back of a plate that hangs in a frame. */ REAR = paint('#2c3033')
/** A flat shape that faces south, `d` before the pole. */
const flat = (m: Mesh, ring: readonly V2[], d: number, p: Paint) =>
  m.face(
    ring.map(([x, z]): V3 => [x, -d, z]),
    p,
  )
const oblong = (x0: number, z0: number, x1: number, z1: number): V2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]
const round = (x: number, z: number, r: number, n = 26) =>
  Array.from({ length: n }, (_, i): V2 => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r])
/** A stroke from a to b. */
function stroke(m: Mesh, a: V2, b: V2, w: number, d: number, p: Paint) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V2 = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5]
  flat(m, [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], d, p) // prettier-ignore
}
const wheel = (m: Mesh, x: number, z: number, r: number, w: number, d: number, p: Paint) => {
  const ring = round(x, z, r, 12)
  ring.forEach((q, i) => stroke(m, q, ring[(i + 1) % 12], w, d, p))
}
/** A plate with a black line just inside its edge. */
function plate(m: Mesh, x: number, z: number, w: number, h: number) {
  box(m, [x, -0.045, z], w, 0.012, h, 0, WHITE, true)
  flat(m, oblong(x - w / 2 + 0.012, z + 0.012, x + w / 2 - 0.012, z + h - 0.012), 0.055, BLACK)
  flat(m, oblong(x - w / 2 + 0.024, z + 0.024, x + w / 2 - 0.024, z + h - 0.024), 0.059, WHITE)
  // dark behind, with a pale rim
  m.face(
    oblong(x - w / 2 + 0.015, z + 0.015, x + w / 2 - 0.015, z + h - 0.015)
      .reverse()
      .map(([a, b]): V3 => [a, -0.0315, b]),
    REAR,
  )
}
const pole = (p: Part, h: number, r = 0.03, band = false) => {
  tube(p.m, [[0, 0, -0.25], [0, 0, h]], r, 8, BACK, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 2.4)
  if (!band) return
  // red and white at the height of a cyclist's eyes
  tube(p.m, [[0, 0, 1.1], [0, 0, 1.24]], r + 0.003, 8, WHITE) // prettier-ignore
  tube(p.m, [[0, 0, 1.24], [0, 0, 1.38]], r + 0.003, 8, RED) // prettier-ignore
}
/** The white bicycle on its blue disc with the word below it; `k` is its size beside the large sign. */
function disc(p: Part, z: number, k: number) {
  const m = p.m,
    q = ([x, y]: V2): V2 => [x * k, z + y * k]
  flat(m, round(0, z, 0.215 * k), 0.063, BLUE)
  for (const x of [-0.1, 0.1]) wheel(m, x * k, z - 0.035 * k, 0.058 * k, 0.012 * k, 0.067, WHITE)
  for (const [a, b] of [[[-0.1, -0.035], [-0.055, 0.045]], [[-0.055, 0.045], [0.06, 0.045]], [[0.06, 0.045], [-0.005, -0.035]], [[-0.005, -0.035], [-0.055, 0.045]], [[0.1, -0.035], [0.055, 0.075]], [[0.055, 0.075], [0.085, 0.08]], [[-0.07, 0.07], [-0.035, 0.07]], [[-0.055, 0.045], [-0.052, 0.07]]] as [V2, V2][]) stroke(m, q(a), q(b), 0.012 * k, 0.067, WHITE) // prettier-ignore
  p.signs.push({
    text: 'Fahrradstraße',
    at: [0, -0.068, z - 0.32 * k],
    bearing: 180,
    w: 0.52 * k,
    h: 0.085 * k,
    kind: 'letters',
    fg: '#1b1d1e',
  })
}
/** Motorcycles and cars may use it too: a plate `w` wide whose lower edge lies at `z`. */
function guests(p: Part, z: number, k: number) {
  const m = p.m,
    q = (l: V2[]) => l.map(([x, y]): V2 => [x * k, z + y * k]),
    [bx, bz] = [-0.12, 0.24]
  plate(m, 0, z, 0.56 * k, 0.35 * k)
  for (const x of [-0.045, 0.045]) wheel(m, (bx + x) * k, z + bz * k, 0.02 * k, 0.012 * k, 0.063, BLACK)
  flat(m, q([[bx - 0.05, bz + 0.012], [bx + 0.03, bz + 0.004], [bx + 0.055, bz + 0.05], [bx + 0.02, bz + 0.035], [bx - 0.06, bz + 0.032]]), 0.063, BLACK) // prettier-ignore
  flat(m, q([[bx - 0.02, bz + 0.03], [bx + 0.012, bz + 0.03], [bx + 0.004, bz + 0.085], [bx - 0.018, bz + 0.085]]), 0.063, BLACK) // prettier-ignore
  stroke(m, q([[-0.23, 0.19]])[0], q([[0.01, 0.19]])[0], 0.008 * k, 0.063, BLACK)
  flat(m, q([[-0.19, 0.06], [-0.05, 0.06], [-0.05, 0.105], [-0.075, 0.115], [-0.09, 0.16], [-0.15, 0.16], [-0.165, 0.115], [-0.19, 0.105]]), 0.063, BLACK) // prettier-ignore
  flat(m, q([[-0.147, 0.117], [-0.093, 0.117], [-0.1, 0.148], [-0.14, 0.148]]), 0.067, WHITE) // prettier-ignore
  for (const x of [-0.172, -0.068]) flat(m, round(x * k, z + 0.088 * k, 0.009 * k, 8), 0.067, WHITE)
  p.signs.push({
    text: 'frei',
    at: [0.13 * k, -0.068, z + 0.17 * k],
    bearing: 180,
    w: 0.2 * k,
    h: 0.12 * k,
    kind: 'letters',
    fg: '#1b1d1e',
  })
}
export function cycleStreet(): Part {
  const p = new Part()
  pole(p, 3.3)
  plate(p.m, 0, 2.53, 0.7, 0.8)
  disc(p, 3, 1.17)
  guests(p, 2.12, 1.13)
  return p
}
/** The narrow one for those who come down from Einsteinstraße; three plates, the lowest with a few lines of small print. */
export function cycleStreetNorth(): Part {
  const p = new Part()
  pole(p, 4.16, 0.038, true)
  plate(p.m, 0, 3.42, 0.42, 0.63)
  disc(p, 3.8, 0.78)
  guests(p, 3.08, 0.75)
  smallPrint(p, 2.44)
  return p
}
/** A tall narrow plate from `z` up. The photos show only its back, so there are lines for the words. */
function smallPrint(p: Part, z: number) {
  plate(p.m, 0, z, 0.42, 0.63)
  for (const [i, w] of [0.26, 0.3, 0.22, 0.28, 0.18].entries())
    flat(p.m, oblong(-0.15, z + 0.48 - i * 0.075, -0.15 + w, z + 0.505 - i * 0.075), 0.063, paint('#5d6163'))
}
/** The large one that hangs on the lamp post before no. 65, for the same people. */
export function cycleStreetLamp(): Part {
  const p = new Part()
  plate(p.m, 0, 2.68, 0.89, 1.13)
  disc(p, 3.35, 1.55)
  return p
}
/** The same on the lamp before no. 55, almost square, with the cars let in on a plate of its own. */
export function cycleStreetSouth(): Part {
  const p = new Part()
  plate(p.m, 0, 3.52, 0.94, 0.86)
  disc(p, 4.02, 1.3)
  guests(p, 3.03, 1.32)
  return p
}
/** A triangle of side `s` around x 0, z `z`, pointing up (1) or down (-1), with a red rim. */
function triangle(m: Mesh, z: number, s: number, up: 1 | -1) {
  const ring = (k: number): V2[] => {
    const R = (s / Math.sqrt(3)) * k,
      q: V2[] = [[-R * 0.866, -R * 0.5], [R * 0.866, -R * 0.5], [0, R]] // prettier-ignore
    return (up > 0 ? q : q.map(([x, y]): V2 => [-x, -y])).map(([x, y]): V2 => [x, z + y])
  }
  m.face(
    [...ring(1)].reverse().map(([x, y]): V3 => [x, -0.036, y]),
    BACK,
  )
  flat(m, ring(1), 0.045, WHITE)
  flat(m, ring(0.96), 0.049, RED)
  flat(m, ring(0.66), 0.053, WHITE)
}
/** Whoever follows the cycle street goes first at the next corner. */
export function priority(): Part {
  const p = new Part(),
    z = 3.34
  pole(p, 3.86, 0.038, true)
  smallPrint(p, 2.44)
  triangle(p.m, z, 0.9, 1)
  flat(p.m, [[-0.035, z - 0.165], [0.035, z - 0.165], [0.035, z + 0.05], [0.075, z + 0.05], [0, z + 0.19], [-0.075, z + 0.05], [-0.035, z + 0.05]], 0.057, BLACK) // prettier-ignore
  flat(p.m, oblong(-0.14, z - 0.075, 0.14, z - 0.045), 0.057, BLACK)
  return p
}
/** Give way, over the names of the streets as on the real post: it lengthens the post of the kit (2.95 m), and the small print of the name hangs under
 *  the board that runs west. */
export function giveWay(): Part {
  const p = new Part()
  tube(p.m, [[0, 0, 2.9], [0, 0, 4.06]], 0.03, 8, BACK, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 2.4)
  triangle(p.m, 3.87, 0.63, -1)
  return p
}
export function whoWasIt(): Part {
  const p = new Part()
  box(p.m, [-0.34, 0, 2.38], 0.56, 0.012, 0.19, 0, WHITE, true)
  for (const y of [-0.0075, 0.0075])
    for (const [i, w] of [0.42, 0.34, 0.44, 0.4, 0.22].entries()) {
      const r: V3[] = oblong(-0.58, 2.53 - i * 0.03, -0.58 + w, 2.541 - i * 0.03).map(([x, z]): V3 => [x, y, z])
      p.m.face(y < 0 ? r : r.reverse(), BLACK)
    }
  return p
}
/** White plates with the names of streets, black letters on both sides: [text, bearing in which it reaches from the pole, height, or 0.5 to sit in its
 *  middle, length]. Drawn as the compass lies, not turned with the pole. `mast`: they have a pole of their own, so high. */
export function names(list: [text: string, bearing: number, z: number, from?: number, long?: number][], mast = 0): Part {
  const p = new Part()
  if (mast) pole(p, mast, 0.038)
  for (const [text, bearing, z, from = 0.03, w = 0.12 + text.length * 0.046] of list) {
    const a = (bearing * Math.PI) / 180,
      k = from === 0.5 ? 0 : w / 2 + from,
      [x, y] = [Math.sin(a) * k, Math.cos(a) * k]
    box(p.m, [x, y, z], w, 0.012, 0.15, Math.PI / 2 - a, WHITE, true)
    for (const s of [90, 270]) {
      const b = ((bearing + s) * Math.PI) / 180
      p.signs.push({
        text,
        at: [x + Math.sin(b) * 0.0085, y + Math.cos(b) * 0.0085, z + 0.075],
        bearing: (bearing + s) % 360,
        w: w - 0.05,
        h: 0.1,
        kind: 'letters',
        fg: '#1b1d1e',
      })
    }
  }
  return p
}
/** The kit puts up blue boards with the names of the streets by itself, one post at each of two corners here, and a block cannot take them away. In
 *  Münster names are black on white: so every blue board gets a white box round it. Their places come from the kit; should it move them or learn
 *  white ones, these have to go. [text, x, y, height above the sea, bearing it faces, length] */
const BOARDS: Record<'south' | 'north', [string, number, number, number, number, number][]> = {
  south: [
    ['Rottendorffweg', 85.401, 17.454, 64.909, 5.5, 1.55],
    ['Hittorfstraße', 86.3045, 18.127, 64.659, 97.7, 1.45],
  ],
  north: [
    ['Hittorfstraße', 76.3286, 123.1086, 64.835, 75.4, 1.45],
    ['Einsteinstraße', 76.907, 124.08, 64.585, 162.7, 1.55],
  ],
}
export function overBlue(out: Part, at: (x: number, y: number) => V2, base: number, where: 'south' | 'north') {
  for (const [text, x, y, z, bearing, w] of BOARDS[where]) {
    const [X, Y] = at(x, y),
      Z = z - base
    box(out.m, [X, Y, Z - 0.125], w + 0.03, 0.034, 0.25, (-bearing * Math.PI) / 180, WHITE, true)
    for (const s of [0, 180]) {
      const b = ((bearing + s) * Math.PI) / 180
      out.signs.push({
        text,
        at: [X + Math.sin(b) * 0.019, Y + Math.cos(b) * 0.019, Z],
        bearing: (bearing + s) % 360,
        w: w * 0.86,
        h: 0.17,
        kind: 'letters',
        fg: '#1b1d1e',
      })
    }
  }
}
export function stop(): Part {
  const p = new Part(),
    z = 2.4,
    eight = (r: number) =>
      Array.from({ length: 8 }, (_, i): V2 => [Math.cos(((i + 0.5) * Math.PI) / 4) * r, z + Math.sin(((i + 0.5) * Math.PI) / 4) * r])
  tube(p.m, [[0, 0, -0.25], [0, 0, 3.32]], 0.035, 8, { mat: 'metal', tint: '#5b4f47' }, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 2.4)
  p.m.face(
    [...eight(0.487)].reverse().map(([x, y]): V3 => [x, -0.036, y]),
    BACK,
  )
  flat(p.m, eight(0.487), 0.045, WHITE)
  // under the crowns, so it takes a lighter red than the signs in the sun
  flat(p.m, eight(0.428), 0.049, paint('#9c2229'))
  p.signs.push({ text: 'STOP', at: [0, -0.053, z], bearing: 180, w: 0.72, h: 0.3, kind: 'letters', fg: '#ecedea' })
  return p
}
/** The plate with a red rim that tells the fire brigade where to look for a hydrant, on a thin post. Its figures cannot be read in the photo, so they are only marks. */
export function hydrant(): Part {
  const p = new Part(),
    z = 1.62,
    INK = paint('#2b2c2d')
  tube(p.m, [[0, 0, -0.3], [0, 0, 2]], 0.024, 8, { mat: 'paint', tint: '#a9aaa8' }, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 2)
  p.m.face([...oblong(-0.15, z - 0.12, 0.15, z + 0.12)].reverse().map(([x, y]): V3 => [x, -0.028, y]), BACK) // prettier-ignore
  flat(p.m, oblong(-0.15, z - 0.12, 0.15, z + 0.12), 0.032, paint('#a3392f'))
  flat(p.m, oblong(-0.13, z - 0.1, 0.13, z + 0.1), 0.036, WHITE)
  for (const [x, y, w, h] of [[-0.085, 0.04, 0.03, 0.04], [0, 0.045, 0.035, 0.03], [0.085, 0.04, 0.03, 0.04], [-0.06, -0.055, 0.02, 0.07], [-0.02, -0.055, 0.02, 0.07], [0.02, -0.055, 0.02, 0.07], [0.06, -0.055, 0.02, 0.07]]) flat(p.m, oblong(x - w / 2, z + y - h / 2, x + w / 2, z + y + h / 2), 0.04, INK) // prettier-ignore
  return p
}
/** A grey post with a box, dark in front and of light metal at the sides, and a smaller yellow one behind it. Seen in three street pictures; what it is for they do not tell. */
export function boxes(): Part {
  const p = new Part(),
    SIDE: Paint = { mat: 'paint', tint: '#9b9ea0' }
  tube(p.m, [[0, 0, -0.3], [0, 0, 1.75]], 0.052, 10, { mat: 'paint', tint: '#7d8285' }, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.4, 0.4, 2.9)
  box(p.m, [0, 0, 1.7], 0.34, 0.16, 1.23, 0, SIDE, true)
  flat(p.m, oblong(-0.162, 1.71, 0.162, 2.92), 0.084, paint('#1b1c1e'))
  box(p.m, [0.06, 0.13, 1.13], 0.15, 0.15, 0.55, 0, paint('#a57c30'), true)
  return p
}
/** No stopping, with the hours on a plate below. */
export function noStopping(): Part {
  const p = new Part(),
    z = 3.2,
    r = 0.21
  pole(p, 3.44)
  p.m.face(
    [...round(0, z, r)].reverse().map(([x, y]): V3 => [x, -0.036, y]),
    BACK,
  )
  flat(p.m, round(0, z, r), 0.045, RED)
  flat(p.m, round(0, z, r * 0.8), 0.049, BLUE)
  for (const s of [1, -1]) stroke(p.m, [-s * r * 0.62, z - r * 0.62], [s * r * 0.62, z + r * 0.62], 0.045, 0.053, RED)
  plate(p.m, 0, 2.54, 0.42, 0.4)
  for (const [i, w] of [0.28, 0.24, 0.3].entries())
    flat(p.m, oblong(-w / 2, 2.82 - i * 0.09, w / 2, 2.86 - i * 0.09), 0.063, paint('#3c4042'))
  return p
}
/** Dead end, on the lamp where Rottendorffweg bends to the south, with a plate that is too far off to read. */
export function deadEnd(): Part {
  const p = new Part(),
    m = p.m,
    z = 3.3
  box(m, [0, -0.08, z], 0.62, 0.014, 0.62, 0, WHITE, true)
  flat(m, oblong(-0.295, z + 0.015, 0.295, z + 0.605), 0.091, BLUE)
  flat(m, oblong(-0.045, z + 0.07, 0.045, z + 0.42), 0.095, WHITE)
  flat(m, oblong(-0.17, z + 0.42, 0.17, z + 0.53), 0.095, WHITE)
  flat(m, oblong(-0.15, z + 0.435, 0.15, z + 0.515), 0.099, RED)
  box(m, [0, -0.08, z - 0.43], 0.62, 0.014, 0.4, 0, WHITE, true)
  for (const [i, w] of [0.44, 0.36, 0.4].entries())
    flat(m, oblong(-w / 2, z - 0.15 - i * 0.1, w / 2, z - 0.11 - i * 0.1), 0.091, paint('#3c4042'))
  return p
}
/** The street lamp of this quarter: a steel pole with a dark foot, a cup of frosted glass under a flat hat. Seven solved photos and the shadows in the
 *  aerial photo give 4.8 to 5.5 m; it stands at 5.05. The hat is 63 cm wide in four of them. The footpath of Einsteinstraße has slimmer ones: a
 *  narrow cup of clear glass on a long dark collar, the hat 53 cm. */
export function lantern(fine: boolean, slim = false): Part {
  const p = new Part(),
    n = fine ? 10 : 4,
    round = fine ? 16 : 6,
    FOOT = paint('#3a3b3a'),
    STEEL = paint('#8f9695'),
    HAT = paint('#5c5e5a')
  lathe(p.m, [0, 0, -0.2], [[0.078, 0], [0.078, 0.5]], n, FOOT) // prettier-ignore
  lathe(p.m, [0, 0, 0.3], [[0.072, 0], [0.068, 1.6], [0.052, 1.75], [0.039, 4.26]], n, STEEL) // prettier-ignore
  if (slim) {
    lathe(p.m, [0, 0, 4.5], [[0.039, 0], [0.047, 0.005], [0.047, 0.14], [0, 0.145]], n, FOOT) // prettier-ignore
    if (fine) {
      const cup: V2[] = [[0.045, 0], [0.062, 0.1], [0.1, 0.33]] // prettier-ignore
      lathe(p.clear, [0, 0, 4.64], cup, 14, 'plain') // prettier-ignore
      lathe(p.m, [0, 0, 4.64], [[0.016, 0], [0.016, 0.2], [0, 0.205]], 6, { mat: 'glow', tint: '#d6d6cc', k: 0.8 }) // prettier-ignore
      for (let i = 0; i < 4; i++) tube(p.m, [0, 1].map((k): V3 => [Math.cos(i * 1.571) * (0.047 + k * 0.054), Math.sin(i * 1.571) * (0.047 + k * 0.054), 4.64 + k * 0.33]), 0.0035, 4, paint('#a9aeac')) // prettier-ignore
    } else lathe(p.m, [0, 0, 4.64], [[0.045, 0], [0.1, 0.33]], 4, { mat: 'glow', tint: '#8d9184', k: 0.5 }) // prettier-ignore
    lathe(p.m, [0, 0, 4.96], [[0, 0.004], [0.258, 0], [0.265, 0.012], [0.25, 0.032], [0.15, 0.068], [0, 0.082]], round, HAT) // prettier-ignore
  } else {
    lathe(p.m, [0, 0, 4.54], [[0.039, 0], [0.09, 0.028], [0.098, 0.07]], n, paint('#39443c')) // prettier-ignore
    lathe(p.m, [0, 0, 4.61], [[0.098, 0], [0.122, 0.06], [0.135, 0.16], [0.147, 0.35]], fine ? 14 : 5, { mat: 'glow', tint: '#c4c6bd', k: 0.6 }) // prettier-ignore
    lathe(p.m, [0, 0, 4.95], [[0.147, 0], [0.308, 0.012], [0.316, 0.026], [0.3, 0.044], [0.15, 0.078], [0, 0.09]], round, HAT) // prettier-ignore
  }
  box(p.hit, [0, 0, 0], 0.4, 0.4, 2.6)
  return p
}
/** The lamps round Hittorfstraße 62: a flat oval head of pale plastic with a dark band, beside the top of a steel pole. Three in the yard carry two.
 *  Head and height from the shadows in the aerial photo, the look from two street pictures. */
export function yardLamp(fine: boolean, two = false): Part {
  const p = new Part(),
    n = fine ? 16 : 6,
    DIM = paint('#3b3e3c')
  lathe(p.m, [0, 0, -0.2], [[0.06, 0], [0.06, 1.3], [0.045, 1.4], [0.042, 4.3]], fine ? 9 : 4, paint('#8f9695')) // prettier-ignore
  for (const s of two ? [-0.3, 0.3] : [0.3]) {
    lathe(p.m, [s, 0, 3.97], [[0, 0], [0.14, 0.02], [0.235, 0.085], [0.262, 0.14]], n, { mat: 'glow', tint: '#bfbcae', k: 0.5 }) // prettier-ignore
    lathe(p.m, [s, 0, 3.97], [[0.262, 0.14], [0.268, 0.145], [0.268, 0.19], [0.262, 0.195]], n, DIM) // prettier-ignore
    lathe(p.m, [s, 0, 3.97], [[0.262, 0.195], [0.225, 0.27], [0.12, 0.325], [0, 0.34]], n, paint('#b9b6ab')) // prettier-ignore
  }
  box(p.m, [0, 0, 4.07], 0.13, 0.1, 0.16, 0, DIM, true)
  box(p.hit, [0, 0, 0], 0.4, 0.4, 2.6)
  return p
}
/** A white board on a lamp, with the rules of the yard in small print. */
export function rules(): Part {
  const p = new Part()
  plate(p.m, 0, 1.68, 0.68, 0.82)
  for (const [i, w] of [0.5, 0.36, 0.46, 0.42, 0.3, 0.44].entries())
    flat(p.m, oblong(-0.26, 2.34 - i * 0.1, -0.26 + w, 2.37 - i * 0.1), 0.063, paint('#5d6163'))
  return p
}
/** A short post with a white and a red band, a little out of plumb. */
export function shortPost(): Part {
  const p = new Part(),
    at = (z: number): V3 => [z * 0.09, z * 0.03, z],
    bit = (a: number, b: number, tint: string, last = false) => tube(p.m, [at(a), at(b)], 0.055, 9, paint(tint), last)
  bit(-0.2, 0.55, '#8f8d88')
  bit(0.55, 0.64, '#a5282c')
  bit(0.64, 0.73, '#d9dad6')
  bit(0.73, 0.83, '#8f8d88', true)
  box(p.hit, [0.03, 0, 0], 0.4, 0.4, 1.05)
  return p
}
/** A gully in the kerb, half a metre wide: an arched dark mouth in an iron frame, facing south, and behind it an iron plate in the pavement (street picture of
 *  2016 at the corner of Rottendorffweg). Its place is the edge of the kerb, its height the top of the stones; so much over that lies the plate. */
export function gully(plate = 0.029): Part {
  const p = new Part(),
    m = p.m,
    FRAME: Paint = { mat: 'concrete', tint: '#56534c' },
    HALF = 0.25,
    LOW = -0.17,
    FRONT = -0.043
  // the mouth, from left to right: upright sides, and between them a flat arch
  const arch: V2[] = Array.from({ length: 11 }, (_, i) => {
    const s = i / 5 - 1
    return [s * 0.208, -0.06 + 0.031 * (1 - Math.abs(s) ** 2.6)]
  })
  m.paint(FRAME)
  for (const s of [-1, 1]) {
    const [u0, u1] = s < 0 ? [-HALF, -0.208] : [0.208, HALF]
    m.face([[u0, FRONT, LOW], [u1, FRONT, LOW], [u1, FRONT, 0.005], [u0, FRONT, 0.005]]) // prettier-ignore
    m.face([[s * HALF, s < 0 ? 0 : FRONT, LOW], [s * HALF, s < 0 ? FRONT : 0, LOW], [s * HALF, s < 0 ? FRONT : 0, 0.005], [s * HALF, s < 0 ? 0 : FRONT, 0.005]]) // prettier-ignore
  }
  for (let i = 0; i + 1 < arch.length; i++) {
    const [[u0, z0], [u1, z1]] = [arch[i], arch[i + 1]]
    m.face([[u0, FRONT, z0], [u1, FRONT, z1], [u1, FRONT, 0.005], [u0, FRONT, 0.005]]) // prettier-ignore
    m.face([[u0, FRONT, z0], [u0, -0.029, z0], [u1, -0.029, z1], [u1, FRONT, z1]], paint('#23211e')) // prettier-ignore
  }
  m.face([[-0.212, -0.029, LOW], [0.212, -0.029, LOW], [0.212, -0.029, -0.02], [-0.212, -0.029, -0.02]], paint('#0d0c0b')) // prettier-ignore
  m.paint({ mat: 'concrete', tint: '#6d6a63' })
  m.face([[-HALF, FRONT, 0.005], [HALF, FRONT, 0.005], [HALF, FRONT + 0.009, 0.0135], [-HALF, FRONT + 0.009, 0.0135]]) // prettier-ignore
  m.face([[-HALF, FRONT + 0.009, 0.0135], [HALF, FRONT + 0.009, 0.0135], [HALF, 0.152, 0.0135], [-HALF, 0.152, 0.0135]]) // prettier-ignore
  // the plate: a rim, rows of studs worn bright by feet, and dirt between them
  const [W, D0, D1, TOP] = [0.235, 0.156, 0.62, plate],
    middle = (D0 + D1) / 2
  box(m, [0, middle, -0.03], W * 2, D1 - D0, TOP + 0.03, 0, paint('#3b3733'))
  m.face([[-W + 0.025, D0 + 0.025, TOP + 0.0015], [W - 0.025, D0 + 0.025, TOP + 0.0015], [W - 0.025, D1 - 0.025, TOP + 0.0015], [-W + 0.025, D1 - 0.025, TOP + 0.0015]], { mat: 'soil', tint: '#332d26' }) // prettier-ignore
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 7; j++) {
      const [u, v] = [(i - 3) * 0.058, middle + (j - 3) * 0.057]
      m.face([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, q]): V3 => [u + s * 0.015, v + q * 0.015, TOP + 0.004]), paint((i * 3 + j * 5) % 7 ? '#565049' : '#665f56')) // prettier-ignore
    }
  return p
}
/** The cabinet by the hedge at the corner: dark in 2022, with a pale lid and a foot of concrete. */
export function cabinet(): Part {
  const p = new Part(),
    m = p.m
  box(m, [0, 0, -0.2], 1, 0.4, 0.47, 0, { mat: 'concrete', tint: '#8a8674' })
  box(m, [0, 0, 0.27], 0.98, 0.36, 0.92, 0, paint('#3d4a46'))
  box(m, [0, 0, 1.19], 1.04, 0.46, 0.05, 0, paint('#8b9392'), true)
  flat(m, oblong(-0.008, 0.3, 0.008, 1.16), 0.184, BLACK)
  flat(m, oblong(0.06, 0.7, 0.1, 0.84), 0.184, BLACK)
  box(p.hit, [0, 0, 0], 1.04, 0.46, 1.24)
  return p
}
/** The pale one between pavement and fir, turned towards the crossing; one door. What is sprayed on it is left out. */
export function paleCabinet(): Part {
  const p = new Part(),
    m = p.m,
    body = paint('#a6a8a3')
  box(m, [0, 0, -0.2], 0.72, 0.34, 0.27, 0, { mat: 'concrete', tint: '#7f7c70' })
  box(m, [0, 0, 0.07], 0.7, 0.32, 1.12, 0, body)
  box(m, [0, 0, 1.19], 0.74, 0.36, 0.045, 0, paint('#b1b3ae'), true)
  for (const x of [-0.325, 0.325]) flat(m, oblong(x - 0.003, 0.11, x + 0.003, 1.16), 0.164, paint('#6f716c'))
  for (const z of [0.11, 1.16]) flat(m, oblong(-0.325, z - 0.003, 0.325, z + 0.003), 0.164, paint('#6f716c'))
  flat(m, oblong(-0.305, 0.72, -0.27, 0.79), 0.164, BLACK)
  box(p.hit, [0, 0, 0], 0.74, 0.36, 1.24)
  return p
}
/** The yellow boards for those who drive west, two metres from the lamp: three on one thick post, most of their width over the verge. Every size is read off
 *  a street picture of February 2026 whose camera is solved; the top edge agrees with the height model. */
export function directions(): Part {
  const p = new Part(),
    m = p.m,
    [X, W, D] = [-0.516, 1.87, 0.112],
    [YELLOW, FIELD, INK, STEEL] = [paint('#a87a14'), paint('#1f5f9e'), '#15181a', { mat: 'metal', tint: '#7e8486' } as Paint],
    /** An oblong with round corners. */
    soft = (x0: number, z0: number, x1: number, z1: number, r: number) =>
      [[x1 - r, z0 + r, -90], [x1 - r, z1 - r, 0], [x0 + r, z1 - r, 90], [x0 + r, z0 + r, 180]].flatMap(([x, z, a]) =>
        [0, 30, 60, 90].map((b): V2 => [x + Math.cos(((a + b) * Math.PI) / 180) * r, z + Math.sin(((a + b) * Math.PI) / 180) * r]),
      ) // prettier-ignore
  /** One board from `z` up; what is drawn on it counts from its lower left corner. */
  const board = (z: number, h: number) => {
    const ring = soft(X, z, X + W, z + h, 0.06),
      shift = (r: readonly V2[]) => r.map(([x, y]): V2 => [X + x, z + y])
    flat(m, ring, D, WHITE)
    flat(m, soft(X + 0.03, z + 0.03, X + W - 0.03, z + h - 0.03, 0.045), D + 0.004, BLACK)
    flat(m, soft(X + 0.058, z + 0.058, X + W - 0.058, z + h - 0.058, 0.03), D + 0.008, YELLOW)
    m.face([...ring].reverse().map(([x, y]): V3 => [x, 0.012 - D, y]), BACK) // prettier-ignore
    ring.forEach(([x, y], i) => {
      const [u, v] = ring[(i + 1) % ring.length]
      m.face([[x, -D, y], [x, 0.012 - D, y], [u, 0.012 - D, v], [u, -D, v]], BACK) // prettier-ignore
    })
    for (const v of [0.22, 0.78]) {
      box(m, [X + W / 2, -0.092, z + v * h - 0.02], W - 0.16, 0.016, 0.04, 0, STEEL, true)
      tube(m, [[0, 0, z + v * h - 0.02], [0, 0, z + v * h + 0.02]], 0.089, 12, STEEL) // prettier-ignore
    }
    return {
      field: (x0: number, z0: number, x1: number, z1: number) => flat(m, shift(soft(x0, z0, x1, z1, 0.025)), D + 0.012, FIELD),
      /** The number of a road in its frame. */
      road(text: string, x0: number, z0: number, x1: number, z1: number, on: Paint, fg: string) {
        flat(m, shift(soft(x0, z0, x1, z1, 0.03)), D + 0.016, fg === INK ? BLACK : WHITE)
        flat(m, shift(soft(x0 + 0.011, z0 + 0.011, x1 - 0.011, z1 - 0.011, 0.02)), D + 0.02, on)
        this.say(text, (x0 + x1) / 2, (z0 + z1) / 2, 0.055 * text.length, (z1 - z0) * 0.62, fg)
      },
      /** Two lanes under a bridge: the sign of a motorway. */
      motorway(x: number, z0: number, z1: number) {
        const [c, k] = [(z0 + z1) / 2, (z1 - z0) / 2],
          bit = (r: V2[], d: number, q: Paint) => flat(m, shift(r.map(([a, b]): V2 => [x + a, c + b * k])), D + d, q)
        bit([[-0.056, -1], [-0.012, -1], [-0.005, 1], [-0.022, 1]], 0.016, WHITE) // prettier-ignore
        bit([[0.012, -1], [0.056, -1], [0.022, 1], [0.005, 1]], 0.016, WHITE) // prettier-ignore
        bit([[-0.075, -0.02], [0.075, -0.02], [0.075, 0.54], [-0.075, 0.54]], 0.02, FIELD) // prettier-ignore
        bit([[-0.075, -0.18], [-0.06, 0.1], [0.06, 0.1], [0.075, -0.18], [0.075, 0.44], [-0.075, 0.44]], 0.024, WHITE) // prettier-ignore
      },
      /** An arrow with its tip at x, z that points to 90 (left), 0 (up) or -90 (right). */
      arrow(x: number, z: number, turn: number, long: number) {
        const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)],
          half: V2[] = [[0.106, -0.106], [0.078, -0.134], [0.02, -0.077], [0.02, -long]] // prettier-ignore
        flat(m, shift([[0, 0], ...half.map(([a, b]): V2 => [-a, b]), ...half.reverse()].map(([a, b]): V2 => [x + a * c - b * s, z + a * s + b * c])), D + 0.012, BLACK) // prettier-ignore
      },
      say: (text: string, x: number, y: number, w: number, cap: number, fg: string) =>
        p.signs.push({ text, at: [X + x, -D - 0.026, z + y], bearing: 180, w: w / 0.92, h: cap / 0.684, kind: 'letters', fg }),
    }
  }
  const PALE = '#e4e6e3',
    top = board(4.32, 0.51),
    mid = board(3.425, 0.83),
    low = board(2.91, 0.44)
  top.arrow(0.246, 0.358, 0, 0.206)
  top.say('Coesfeld', 0.733, 0.336, 0.6, 0.109, INK)
  top.say('MS-Roxel', 0.754, 0.168, 0.662, 0.109, INK)
  mid.arrow(0.151, 0.412, 90, 0.206)
  mid.field(0.437, 0.283, 1.784, 0.704)
  mid.road('1', 0.492, 0.532, 0.738, 0.671, FIELD, PALE)
  mid.motorway(0.898, 0.525, 0.686)
  mid.say('Dortmund', 1.403, 0.594, 0.677, 0.109, PALE)
  mid.road('43', 0.492, 0.323, 0.738, 0.452, FIELD, PALE)
  mid.motorway(0.898, 0.305, 0.473)
  mid.road('54', 0.431, 0.1, 0.667, 0.234, YELLOW, INK)
  mid.say('Hamm', 0.957, 0.16, 0.443, 0.109, INK)
  low.field(0.234, 0.115, 1.421, 0.328)
  low.road('1', 0.279, 0.152, 0.519, 0.285, FIELD, PALE)
  low.motorway(0.683, 0.14, 0.3)
  low.say('Bremen', 1.108, 0.2125, 0.534, 0.109, PALE)
  low.arrow(1.709, 0.21, -90, 0.215)
  tube(m, [[0, 0, -0.2], [0, 0, 4.8]], 0.084, 14, paint('#6b6f6f'), true) // prettier-ignore
  // stickers on the side towards the pavement, old ones without a word on them
  for (const [z, a, w, h, tint] of [
    [1.25, -8, 0.05, 0.07, '#4a6b45'],
    [1.44, 14, 0.06, 0.05, '#b9bab4'],
    [1.66, -20, 0.05, 0.05, '#a3a59f'],
    [1.78, 6, 0.07, 0.05, '#c3c4be'],
    [1.93, -12, 0.05, 0.08, '#8e6f63'],
    [2.16, 10, 0.06, 0.06, '#b4b5af'],
    [2.32, -4, 0.05, 0.05, '#6f7f8c'],
    [2.47, 18, 0.06, 0.05, '#bfc0ba'],
  ] as [number, number, number, number, string][])
    // prettier-ignore
    for (const k of [-1, 0, 1]) {
      const [a0, a1] = [k - 0.5, k + 0.5].map(q => (a * Math.PI) / 180 + (q * w) / 3 / 0.084),
        at = (b: number, y: number): V3 => [Math.sin(b) * 0.0855, -Math.cos(b) * 0.0855, z + y]
      m.face([at(a0, 0), at(a1, 0), at(a1, h), at(a0, h)], paint(tint))
    }
  box(p.hit, [0, 0, 0], 0.2, 0.2, 2.6)
  return p
}
/** Wide blue-green board of the university on two posts. What it says cannot be read on any photo, so there are only lines. */
export function info(): Part {
  const p = new Part(),
    m = p.m
  tube(m, [[0, 0.045, -0.3], [0, 0.045, 1.96]], 0.03, 8, paint('#7d8284'), true) // prettier-ignore
  box(m, [0, -0.006, 1.41], 0.7, 0.024, 0.52, 0, paint('#8a9496'), true)
  flat(m, oblong(-0.338, 1.422, 0.338, 1.918), 0.022, paint('#2c5562'))
  for (const [i, w] of [0.36, 0.24, 0.5, 0.42, 0.56, 0.3, 0.5].entries())
    flat(m, oblong(-w / 2.3, 1.845 - i * 0.058, w / 2.3, 1.863 - i * 0.058), 0.026, paint('#a8b9bd'))
  box(p.hit, [0, 0.03, 0], 0.7, 0.1, 1.98)
  return p
}
/** Dark notice on a pole that leans, a white one below it. */
export function notice(): Part {
  const p = new Part(),
    m = p.m
  box(m, [0, 0.03, -0.3], 0.07, 0.07, 2.3, 0, paint('#3a3430'))
  box(m, [0, -0.02, 1.56], 0.72, 0.02, 0.5, 0, WHITE, true)
  flat(m, oblong(-0.345, 1.575, 0.345, 2.045), 0.034, paint('#23262d'))
  p.signs.push({ text: 'Privatgelände', at: [0, -0.039, 1.95], bearing: 180, w: 0.42, h: 0.075, kind: 'letters', fg: '#d5d8da' })
  for (const [i, w] of [0.54, 0.5, 0.56, 0.38].entries())
    flat(m, oblong(-0.27, 1.83 - i * 0.055, -0.27 + w, 1.845 - i * 0.055), 0.038, paint('#a9adb0'))
  box(m, [-0.02, -0.02, 1.06], 0.36, 0.016, 0.45, 0, WHITE, true)
  for (const [i, w] of [0.2, 0.24, 0.17].entries())
    flat(m, oblong(-0.1, 1.38 - i * 0.05, -0.1 + w, 1.395 - i * 0.05), 0.032, paint('#8f3a36'))
  box(p.hit, [0, 0, 0], 0.4, 0.12, 2.1)
  return p
}
