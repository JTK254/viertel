// What stands on the forecourt of the maths complex and is made more than once: benches, table tennis tables, the blackboard, the signs of the university,
// light columns, the mesh fence beside the tower. Sizes and colours are read from the photo of April 2025 and two pictures of February 2026 whose cameras are
// solved, places from the aerial picture. Everything faces south; vorplatz.ts turns it and puts it on the ground.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  /** Closed sides of the benches: dark steel. */ SIDE = paint('#20272a'),
  /** Planks of the yard, oiled brown. */ PLANK: Paint = { mat: 'wood', tint: '#4b3323' },
  /** Beams at the edge of the lower yard, grey from the weather. */ BEAM: Paint = { mat: 'wood', tint: '#5d5846' },
  /** The tables: concrete that is washed by every rain. */ PALE: Paint = { mat: 'concrete', tint: '#c2c1ba' },
  STEEL = paint('#565b5d'),
  TRAY = paint('#7d8282'),
  WHITE = paint('#a9acae'),
  /** Dark plates of the university. */ NIGHT = paint('#161c1f'),
  LINE = paint('#8f9394'),
  BLUE = paint('#17396e'),
  SIGN = paint('#b4b7b6'),
  WIRE = paint('#474b4c')

/** The bumper of a car climbs what only reaches to the knee. Four upright faces round the top of such a thing, up to `HOLD` over the ground, stop it,
 *  and a foot still comes down between them, on the thing itself. Any lower and a heavy car climbs over; a hand inside the outline, so that nobody who lands
 *  beside the thing is held up by them. */
const HOLD = 0.7,
  IN = 0.1
export function edge(out: Part, x: number, y: number, z: number, w: number, d: number, turn: number, h: number) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)],
    [a, b] = [Math.max(w / 2 - IN, 0.02), Math.max(d / 2 - IN, 0.02)],
    at = (u: number, v: number): V2 => [x + u * a * c - v * b * s, y + u * a * s + v * b * c]
  prism(out.hit, [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], z, z + Math.max(0.1, HOLD - h), undefined, false)
}
/** A body whose outline is drawn in y and z, against the clock when seen from the east, and that reaches from x0 to x1. */
function across(m: Mesh, x0: number, x1: number, ring: readonly V2[], p: Paint) {
  const a = ring.map(([y, z]): V3 => [x0, y, z]),
    b = ring.map(([y, z]): V3 => [x1, y, z])
  m.paint(p)
  m.face(b)
  m.face([...a].reverse())
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length
    m.face([a[i], a[j], b[j], b[i]])
  }
}

/** Bench of the yard: planks let in between two closed sides of steel, `deep` from front to back. With a back of three thin planks it is for looking south. */
export function bench(w: number, back: boolean, deep = 0.46): Part {
  const p = new Part(),
    m = p.m,
    H = 0.47,
    n = Math.round(deep / 0.153)
  for (const s of [-1, 1]) box(m, [s * (w / 2 - 0.04), 0, -0.12], 0.08, deep, H + 0.12, 0, SIDE)
  for (let i = 0; i < n; i++) box(m, [0, ((i + 0.5) / n - 0.5) * (deep - 0.01), H - 0.055], w - 0.16, (deep - 0.01) / n - 0.012, 0.05, 0, PLANK, true) // prettier-ignore
  box(m, [0, 0, H - 0.1], w - 0.16, deep * 0.6, 0.045, 0, SIDE, true)
  box(p.hit, [0, 0, 0], w, deep, H)
  if (!back) {
    edge(p, 0, 0, H, w, deep, 0, H)
    return p
  }
  // two flat steels behind the seat carry the planks; the whole back leans away
  const lean = (z: number) => 0.2 + (z - 0.4) * 0.38
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.17)
    across(m, x - 0.025, x + 0.025, [[lean(0.3), 0.3], [lean(0.3) + 0.045, 0.3], [lean(0.8) + 0.045, 0.8], [lean(0.8), 0.8]], SIDE) // prettier-ignore
  }
  for (const z of [0.505, 0.605, 0.705]) across(m, 0.09 - w / 2, w / 2 - 0.09, [[lean(z) - 0.034, z], [lean(z), z - 0.012], [lean(z + 0.088), z + 0.076], [lean(z + 0.088) - 0.034, z + 0.088]], PLANK) // prettier-ignore
  box(p.hit, [0, 0.29, 0], w, 0.12, 0.8)
  return p
}
/** Bench at the edge of the lower yard: frames of dark steel whose rear posts stand on the concrete, and a heavy beam to lean on. */
export function beamBench(w: number): Part {
  const p = new Part(),
    m = p.m
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.03)
    box(m, [x, 0.27, -0.1], 0.06, 0.14, 0.94, 0, SIDE)
    box(m, [x, -0.2, -0.1], 0.06, 0.1, 0.5, 0, SIDE)
    box(m, [x, 0.03, 0.34], 0.06, 0.36, 0.06, 0, SIDE, true)
  }
  box(m, [0, 0.15, 0.62], w + 0.02, 0.1, 0.21, 0, BEAM, true)
  for (const y of [-0.18, -0.025, 0.13]) box(m, [0, y, 0.4], w - 0.02, 0.14, 0.06, 0, BEAM, true)
  box(p.hit, [0, -0.02, 0], w, 0.46, 0.46)
  box(p.hit, [0, 0.22, 0], w, 0.24, 0.84)
  return p
}
/** Table tennis in concrete, legs like a ring that narrows towards the ground, and a net of slotted steel: it stays out all winter. */
export function table(): Part {
  const p = new Part(),
    m = p.m
  box(m, [0, 0, 0.67], 2.74, 1.525, 0.09, 0, PALE, true)
  for (const x of [-0.98, 0.98]) {
    const [a, b] = [x - 0.08, x + 0.08]
    across(m, a, b, [[-0.3, -0.12], [0.3, -0.12], [0.34, 0.17], [-0.34, 0.17]], PALE) // prettier-ignore
    for (const s of [1, -1]) {
      const ring: V2[] = [[0.21, 0.16], [0.34, 0.16], [0.48, 0.68], [0.36, 0.68]] // prettier-ignore
      across(m, a, b, s > 0 ? ring : ring.map(([y, z]): V2 => [-y, z]).reverse(), PALE)
    }
  }
  box(m, [0, 0, 0.75], 0.014, 1.64, 0.055, 0, STEEL)
  box(m, [0, 0, 0.88], 0.014, 1.64, 0.03, 0, STEEL, true)
  for (const y of [-0.77, 0, 0.77]) box(m, [0, y, 0.79], 0.014, 0.1, 0.1, 0, STEEL)
  box(p.hit, [0, 0, 0], 2.74, 1.525, 0.77)
  return p
}

const write = (p: Part, text: string, at: V3, w: number, h: number, fg = '#dfe3e4', bearing = 180) =>
  p.signs.push({ text, at, bearing, w: w / 0.92, h: h / 0.95, kind: 'letters', fg })

/** The blackboard of the faculty, under a little gabled roof. Chalk goes on and off, so it is only a haze of lines here. */
export function board(): Part {
  const p = new Part(),
    m = p.m
  for (const x of [-1.14, 0.08, 1.31]) box(m, [x, 0.035, -0.2], 0.085, 0.06, 2.3, 0, STEEL)
  box(m, [0, 0, 0.9], 2.9, 0.05, 1.23, 0, STEEL, true)
  // dark at the top where nobody reaches, grey at the bottom where the sponge runs out
  const tones = ['#46514f', '#434e4b', '#3e4a46', '#394540', '#35413b', '#313d37', '#2e3a33', '#2a3530']
  tones.forEach((tint, i) => {
    const [a, b] = [0.97 + (i * 1.13) / 8, 0.97 + ((i + 1) * 1.13) / 8]
    m.face([[-1.42, -0.03, a], [1.42, -0.03, a], [1.42, -0.03, b], [-1.42, -0.03, b]], paint(tint)) // prettier-ignore
  })
  box(m, [0, -0.075, 0.9], 2.92, 0.1, 0.065, 0, TRAY, true)
  box(m, [-0.35, -0.08, 0.965], 0.3, 0.05, 0.035, 0, WHITE)
  for (const [t, x, z, w, h] of [
    ['∫ f dμ  =  lim ∫ fₙ dμ', 0.32, 1.95, 1.15, 0.075],
    ['dim V = rg φ + dim ker φ', 0.15, 1.68, 1.05, 0.07],
    ['φ(ab) = φ(a) φ(b)', 0.2, 1.5, 0.8, 0.07],
    ['⇒  φ injektiv  ⇔  ker φ = 0', 0.35, 1.33, 1.2, 0.07],
    ['z.z.:  aₙ → a', -0.98, 1.8, 0.5, 0.065],
    ['∑ xᵏ/k!', 1.08, 1.86, 0.42, 0.13],
    ['= eˣ', 1.12, 1.66, 0.28, 0.12],
    ['x ∈ ℝ', 1.12, 1.44, 0.3, 0.09],
  ] as const)
    write(p, t, [x, -0.036, z], w, h, '#687570')
  // the roof reaches a hand further on both sides
  const [e, f, y0, y1, y2] = [-1.57, 1.78, -0.19, 0.01, 0.2],
    ROOF = paint('#8a8e8d'),
    UNDER = paint('#2b2e2e')
  for (const [up, P] of [
    [0.022, ROOF],
    [0, UNDER],
  ] as const) {
    const a: V3[] = [[e, y0, 2.13 + up], [f, y0, 2.13 + up], [f, y1, 2.2 + up], [e, y1, 2.2 + up]], // prettier-ignore
      b: V3[] = [[e, y1, 2.2 + up], [f, y1, 2.2 + up], [f, y2, 2.13 + up], [e, y2, 2.13 + up]] // prettier-ignore
    for (const q of [a, b]) m.face(up ? q : [...q].reverse(), P)
  }
  m.face([[e, y0, 2.13], [f, y0, 2.13], [f, y0, 2.152], [e, y0, 2.152]], TRAY) // prettier-ignore
  box(p.hit, [0, 0, 0.6], 2.95, 0.14, 1.55)
  return p
}
/** Stele at the path to the IT centre, 68 cm wide, the same on both sides: name, house number, who works here, a plan of the three buildings. */
export function stele(): Part {
  const p = new Part(),
    m = p.m,
    H = 2.53,
    // the layout was read off a picture that made it 2.73 m high
    K = H / 2.73
  box(m, [0, 0, -0.1], 0.68, 0.1, H + 0.1, 0, NIGHT)
  box(p.hit, [0, 0, 0], 0.68, 0.16, H)
  for (const s of [1, -1]) {
    const d = s * -0.056,
      b = s > 0 ? 180 : 0,
      say = (t: string, u: number, z: number, w: number, h: number) => write(p, t, [u * s, d, z * K], w, h, undefined, b),
      bar = (u: number, z: number, w: number, h: number) => box(m, [u * s, s * -0.0515, z * K - h / 2], w, 0.004, h, 0, LINE, true),
      frame = (u: number, z: number, w: number, h: number) => {
        for (const k of [-1, 1]) {
          bar(u, z + (k * h) / 2, w + 0.01, 0.01)
          bar(u + (k * w) / 2, z, 0.01, h)
        }
      }
    say('Universität', 0.162, 2.578, 0.212, 0.046)
    say('Münster', 0.138, 2.53, 0.16, 0.046)
    say('Einsteinstraße', 0.172, 2.29, 0.203, 0.038)
    say('60', 0.203, 2.192, 0.16, 0.145)
    say('CIT', -0.149, 1.91, 0.12, 0.1)
    say('Service und Beratung', -0.054, 1.84, 0.305, 0.044)
    for (const z of [1.648, 1.666]) bar(0.229, z, 0.114, 0.007)
    frame(0.177, 1.563, 0.138, 0.082)
    bar(0.194, 1.5, 0.01, 0.045)
    frame(0.232, 1.456, 0.132, 0.043)
    frame(0.22, 1.367, 0.058, 0.062)
    bar(0.22, 1.367, 0.014, 0.014)
    bar(0.145, 1.367, 0.016, 0.022)
    for (const [u, w] of [[-0.012, 0.068], [0.085, 0.077], [0.222, 0.154]]) bar(u, 1.287, w, 0.01) // prettier-ignore
  }
  return p
}
/** The plate on the concrete wall, 1.78 m wide. What students stick on it is left out. */
export function plate(): Part {
  const p = new Part()
  box(p.m, [0, 0, 0], 1.78, 0.035, 0.52, 0, NIGHT, true)
  const say = (t: string, u: number, z: number, w: number, h: number) => write(p, t, [u, -0.024, 0.26 + z], w, h)
  say('Universität', -0.56, 0.118, 0.15, 0.036)
  say('Münster', -0.58, 0.08, 0.11, 0.036)
  say('CIT', -0.772, -0.083, 0.105, 0.085)
  say('Service und Beratung', -0.565, -0.108, 0.27, 0.04)
  say('Einsteinstraße', 0.518, -0.135, 0.2, 0.036)
  say('60', 0.727, -0.1, 0.167, 0.145)
  return p
}
/** Light column: a thin post, and on it four dark arms round one axis, each with a white end. Three sight lines agree on its place and turn: from the
 *  south-east one looks straight at one arm, from the sides the arms cover each other. `old`: the one beside the display case hangs a little lower, on a post with a dark
 *  sleeve and stickers (three street pictures of February 2026). */
export function column(old = false): Part {
  const p = new Part(),
    m = p.m,
    DARK = paint('#25282a'),
    [Z0, H, R, T] = old ? [1.63, 1.24, 0.14, 0.12] : [1.76, 1.3, 0.14, 0.12]
  tube(m, [[0, 0, old ? 1.17 : -0.2], [0, 0, Z0 + 0.04]], 0.041, 8, old ? STEEL : paint('#3b3f41')) // prettier-ignore
  if (old) {
    lathe(m, [0, 0, -0.2], [[0.058, 0], [0.058, 0.78], [0.044, 0.785], [0.044, 1.365], [0.041, 1.37]], 10, paint('#34373a')) // prettier-ignore
    for (const [z, y, h] of [[1.23, -0.042, 0.06], [1.36, -0.042, 0.05], [1.47, -0.042, 0.07]]) box(m, [0, y, z], 0.045, 0.004, h, 0, WHITE, true) // prettier-ignore
    box(m, [0.042, 0, 1.3], 0.004, 0.045, 0.06, 0, WHITE, true)
  }
  box(m, [0, 0, Z0], 2 * R, T, H, 0, DARK, true)
  box(m, [0, 0, Z0], T, 2 * R, H, 0, DARK, true)
  for (const s of [-1, 1]) {
    box(m, [s * R, 0, Z0 - 0.002], 0.012, T + 0.004, H + 0.004, 0, WHITE, true)
    box(m, [0, s * R, Z0 - 0.002], T + 0.004, 0.012, H + 0.004, 0, WHITE, true)
  }
  box(p.hit, [0, 0, 0], 0.12, 0.12, Z0)
  box(p.hit, [0, 0, Z0], 0.28, 0.28, H)
  return p
}

/** Sign 241: cyclists on the left, a woman with a child on the right of a white line. `R` is the radius, `z` the middle. */
export function shared(m: Mesh, z: number, R: number, blue: Paint = BLUE) {
  const k = R / 0.3,
    flat = (ring: readonly V2[], d: number, p: Paint) =>
      m.face(
        ring.map(([x, y]): V3 => [x * k, -d, z + y * k]),
        p,
      ),
    round = (x: number, y: number, r: number, n = 14) =>
      Array.from({ length: n }, (_, i): V2 => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r]),
    line = (a: V2, b: V2, w: number) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n: V2 = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5]
      flat([[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], 0.058, SIGN) // prettier-ignore
    },
    ring = (x: number, y: number, r: number) => {
      const q = round(x, y, r, 12)
      q.forEach((a, i) => line(a, q[(i + 1) % 12], 0.013))
    }
  flat(round(0, 0, 0.3, 30), 0.05, SIGN)
  flat(round(0, 0, 0.3, 30).reverse(), 0.044, STEEL)
  flat(round(0, 0, 0.279, 30), 0.054, blue)
  line([0.012, -0.262], [0.012, 0.262], 0.013)
  // the bicycle fills the left half
  const bike = (x: number, y: number): V2 => [-0.137 + (x + 0.134) * 1.24, -0.02 + (y - 0.01) * 1.24]
  for (const x of [-0.198, -0.07]) ring(...bike(x, -0.03), 0.061)
  for (const [a, b] of [[[-0.198, -0.03], [-0.165, 0.045]], [[-0.165, 0.045], [-0.1, 0.045]], [[-0.1, 0.045], [-0.135, -0.03]], [[-0.135, -0.03], [-0.165, 0.045]], [[-0.198, -0.03], [-0.135, -0.03]], [[-0.07, -0.03], [-0.108, 0.075]], [[-0.108, 0.075], [-0.085, 0.082]], [[-0.182, 0.055], [-0.15, 0.055]]] as [V2, V2][]) line(bike(...a), bike(...b), 0.013) // prettier-ignore
  // the woman in a skirt, the child at her hand
  flat(round(0.103, 0.107, 0.018), 0.058, SIGN)
  flat([[0.085, 0.084], [0.064, -0.045], [0.142, -0.045], [0.123, 0.084]], 0.058, SIGN) // prettier-ignore
  for (const x of [0.089, 0.115]) line([x, -0.045], [x, -0.12], 0.014)
  line([0.12, 0.076], [0.155, 0.006], 0.011)
  flat(round(0.182, 0.018, 0.015), 0.058, SIGN)
  flat([[0.171, 0.002], [0.161, -0.066], [0.205, -0.066], [0.195, 0.002]], 0.058, SIGN) // prettier-ignore
  for (const x of [0.174, 0.193]) line([x, -0.066], [x, -0.122], 0.011)
}

/** Fence of steel wire between posts from a to b, `h` high, thin enough to look through. */
export function mesh(out: Part, a: V3, b: V3, h: number, posts: readonly number[]) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
    [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    at = (s: number, z: number): V3 => [a[0] + ux * s, a[1] + uy * s, a[2] + ((b[2] - a[2]) * s) / L + z],
    strip = (s0: number, z0: number, s1: number, z1: number) => {
      const q = [at(s0, z0), at(s1, z0), at(s1, z1), at(s0, z1)]
      out.m.face(q, WIRE)
      out.m.face([...q].reverse(), WIRE)
    }
  for (const s of posts) box(out.m, at(s, -0.3), 0.06, 0.05, h + 0.32, turn, STEEL)
  for (let s = 0.05; s < L; s += 0.1) strip(s - 0.0025, 0.05, s + 0.0025, h)
  for (let z = 0.05; z < h; z += 0.2) strip(0, z - 0.0025, L, z + 0.0025)
  box(out.m, at(L / 2, h - 0.02), L, 0.03, 0.03, turn, STEEL, true)
  const m = at(L / 2, -0.1)
  box(out.hit, m, L, 0.08, h + 0.1, turn)
}
