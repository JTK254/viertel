// What Lena wears and how she looks: colours, seams and roughness, written as rules in centimetres on the body.
import sharp from 'sharp'
import { dice, lum, noise, paint, readTga, save, type Picture, type Spot } from './canvas.ts'
import { bell, clamp, mix, ss, type Figure, type V3 } from './figure.ts'
import { along, HAIR, HEM, LANES, LAST, ROOT, SHEET, SHOE, THICK, type Rims } from './lena.ts'

type C = [number, number, number]
/** Colours as they are, not as they look in the sun: that brightens a good deal. The top is darkest at its hem. */
const TOP: [C, C] = [
    [30, 92, 98],
    [46, 118, 118],
  ],
  TEAL: C = [44, 128, 126],
  PANEL: C = [20, 52, 64],
  CORAL: C = [198, 76, 60],
  TIGHTS: C = [31, 36, 50],
  DARK: C = [20, 23, 33],
  FOAM: C = [196, 199, 196],
  SKIN: C = [198, 147, 112]
const blend = (s: Spot, c: C, k: number) => {
    for (let d = 0; d < 3; d++) s.rgb[d] = mix(s.rgb[d], c[d], k)
  },
  shade = (s: Spot, k: number) => {
    for (let d = 0; d < 3; d++) s.rgb[d] *= k
  },
  set = (s: Spot, c: C) => {
    ;[s.rgb[0], s.rgb[1], s.rgb[2]] = c
  }
/** A line of a given width, soft at its rims. */
const line = (d: number, width: number, soft = 0.05) => 1 - ss(width / 2 - soft, width / 2 + soft, Math.abs(d))
/** Two pieces of cloth sewn flat: a fine groove with a row of stitches on either side. */
function seam(s: Spot, d: number, run: number) {
  const g = line(d, 0.1, 0.08),
    st = line(Math.abs(d) - 0.24, 0.07, 0.05) * ss(0.25, 0.4, Math.abs(((((run / 0.32) % 1) + 1) % 1) - 0.5) * 2)
  s.high += 0.035 * line(d, 0.75, 0.2) - 0.05 * g + 0.018 * st
  shade(s, 1 - 0.3 * g + 0.12 * st)
}

// ---- top ------------------------------------------------------------------------------------------------------------------------------
/** How far a spot is from a line of points, on either side of the body. */
function near(s: Spot, l: V3[]): number {
  const x = Math.abs(s.x)
  let best = 1e9
  for (let i = 0; i + 1 < l.length; i++) {
    const a = l[i],
      b = l[i + 1],
      d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      t = clamp(((x - a[0]) * d[0] + (s.y - a[1]) * d[1] + (s.z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1))
    best = Math.min(best, (a[0] + d[0] * t - x) ** 2 + (a[1] + d[1] * t - s.y) ** 2 + (a[2] + d[2] * t - s.z) ** 2)
  }
  return Math.sqrt(best)
}
/** Rows of small holes that let the air through: 1 in the middle of one, `step` centimetres apart. */
const holes = (x: number, y: number, step: number, wide = 0.3) => {
  const row = Math.floor(y / step),
    f = (v: number) => (((v % 1) + 1) % 1) - 0.5
  return ss(wide, wide * 0.4, Math.hypot(f(x / step + (row & 1) * 0.5), f(y / step)))
}
/** Light cloth hangs in soft folds: from the bust and the shoulder blades down to the waist, and around the hem. In centimetres. */
function drape(s: Spot) {
  const a = Math.atan2(s.x, s.z + 2.5),
    w = noise(s.x * 0.16 + 7, s.y * 0.11, s.z * 0.16) * 5,
    front = ss(-2, 3, s.z),
    waist = bell((s.y - 109) / 9),
    // slanting in from both sides
    slant = Math.sin(s.y * 1.05 + Math.abs(s.x) * (front ? 0.75 : -0.5) + w * 1.5) * bell((Math.abs(s.x) - 7.5) / 4.5),
    long = Math.sin(a * 8.5 + w * 0.8 + s.y * 0.05) * ss(112, 98, s.y)
  return 0.12 * waist * slant + 0.13 * long + 0.05 * Math.sin(s.y * 0.8 + w * 2.2 + 1.7 * a) * bell((s.y - 118) / 7) * (1 - 0.6 * front)
}
/** The running top, `rim` centimetres from its nearest edge. `fold` is 1 on smooth cloth, darker in folds. */
function top(s: Spot, fold: number, rim: number, yoke = 9) {
  // darker panels of mesh run down the sides from under the arm, wider towards the hip
  const p = Math.abs(s.z + 2.6 - 0.6 * ss(112, 96, s.y)) - mix(2.3, 5.2, ss(124, 95, s.y)) - 0.9 * ss(122, 130, s.y),
    side = Math.abs(s.x) > 7 && s.y < 129 ? p : 9,
    panel = 1 - ss(-0.04, 0.04, side),
    up = ss(98, 134, s.y)
  set(s, [mix(TOP[0][0], TOP[1][0], up), mix(TOP[0][1], TOP[1][1], up), mix(TOP[0][2], TOP[1][2], up)])
  blend(s, PANEL, panel)
  seam(s, side, s.y)
  seam(s, yoke, s.x)
  shade(s, 0.95 + 0.1 * noise(s.x * 7, s.y * 7, s.z * 7))
  s.rough = 0.78
  // mesh in the panels, and between the shoulder blades a field of holes that thins out downwards
  const back = s.z < -4 && Math.abs(s.x) < 9 ? ss(112, 128, s.y) * ss(9, 7.5, Math.abs(s.x)) * ss(0.6, 1.1, yoke) * ss(0.55, 0.3, s.ny) : 0,
    hole = Math.max(panel * holes(s.z, s.y, 0.7, 0.34), back > 0.02 ? holes(s.x, s.y, 0.95, 0.08 + 0.24 * back) : 0)
  shade(s, 1 - 0.38 * hole)
  s.high -= 0.03 * hole
  s.high += drape(s) * ss(0.8, 3, rim)
  // bound edges around neck and arms
  if (rim < 1.3) {
    blend(s, PANEL, 1 - ss(0.72, 0.78, rim))
    s.high += 0.07 * ss(0, 0.2, rim) * (1 - ss(0.6, 0.8, rim))
    shade(s, 1 - 0.3 * line(rim - 0.78, 0.12, 0.08))
  }
  shade(s, fold)
}

// ---- legs -----------------------------------------------------------------------------------------------------------------------------
const angle = (s: Spot) => {
  const cx = mix(10.6, 11.9, ss(60, 20, s.y)) - 3.4 * ss(50, 90, s.y),
    cz = mix(-1.5, -4.6, ss(80, 30, s.y)),
    a = (Math.atan2(Math.abs(s.x) - cx, s.z - cz) * 180) / Math.PI
  return { a: a < -110 ? a + 360 : a, r: Math.hypot(Math.abs(s.x) - cx, s.z - cz) }
}
function tights(s: Spot) {
  if (s.y < HEM - 0.05) return ankle(s)
  const { a, r } = angle(s),
    cm = (at: number) => (((a - at) * Math.PI) / 180) * r,
    // the stripe starts at the side of the hip and swings back towards the calf
    d = cm(92 + 26 * ss(70, 24, s.y)),
    inner = cm(a > 200 ? 290 : -70)
  set(s, TIGHTS)
  shade(s, 0.95 + 0.1 * noise(s.x * 7, s.y * 7, s.z * 7))
  s.rough = 0.66
  // rows of holes behind the knee, where it gets warm
  const mesh = clamp(1 - ss(-0.6, 0.6, Math.abs(cm(182)) - 3.4 * bell((s.y - 47) / 9))) * holes(cm(182), s.y, 0.62, 0.32)
  shade(s, 1 - 0.45 * mesh)
  s.high -= 0.03 * mesh
  seam(s, d - 1.25, s.y)
  seam(s, d + 1.25, s.y)
  if (a > 200 || a < -40) seam(s, inner, s.y)
  const stripe = line(d, 0.75, 0.05)
  blend(s, TEAL, stripe)
  s.high += 0.02 * stripe
  s.rough = mix(s.rough, 0.55, stripe)
  // fine folds where the leg bends: behind the knee, in the groin, above the ankle
  const back = clamp(Math.cos(((a - 180) * Math.PI) / 180)),
    front = clamp(Math.cos(((a - 5) * Math.PI) / 180)),
    w = noise(s.x * 0.5, s.y * 0.35, s.z * 0.5) * 4
  s.high += 0.05 * back * bell((s.y - 50) / 4.5) * Math.sin(s.y * 2.1 + w * 1.6)
  s.high += 0.045 * front * bell((s.y - 88.5) / 3.6) * Math.sin((s.y - Math.abs(s.x) * 0.55) * 1.7 + w)
  s.high += 0.04 * bell((s.y - 18.5) / 3) * Math.sin(s.y * 2.3 + w * 1.4)
  // the lower hem
  const h = s.y - HEM
  s.high += 0.06 * ss(0, 0.15, h) * (1 - ss(1.2, 1.4, h))
  shade(s, 1 - 0.25 * line(h - 1.3, 0.12, 0.08))
  // a small patch that throws light back
  const g = line(s.y - 27, 4.6, 0.06) * line(cm(150), 0.5, 0.05)
  blend(s, [150, 156, 160], g)
  s.rough = mix(s.rough, 0.3, g)
}
/** Skin above a short sock. */
function ankle(s: Spot) {
  set(s, SKIN)
  shade(s, 0.96 + 0.05 * noise(s.x * 1.3, s.y * 1.3, s.z * 1.3) - 0.22 * ss(HEM - 0.8, HEM - 0.1, s.y))
  s.rough = 0.55
  const up = 11.3 - s.y,
    k = ss(-0.04, 0.04, up)
  if (!k) return
  const { a, r } = angle(s),
    rib = Math.sin((((a * Math.PI) / 180) * r * 2 * Math.PI) / 0.32)
  blend(s, FOAM, k)
  blend(s, CORAL, line(up - 0.75, 0.42, 0.04))
  s.rough = 0.9
  s.high += k * (0.1 + 0.015 * rib)
  shade(s, 1 - 0.05 * k * (1 - rib) - 0.3 * ss(1.6, 3.2, up))
}

// ---- shoes ----------------------------------------------------------------------------------------------------------------------------
function shoe(s: Spot) {
  const p: V3 = [Math.abs(s.x), s.y, s.z],
    a = along(p),
    c = (p[0] - SHOE.heel[0]) * Math.cos(SHOE.turn) - (p[2] - SHOE.heel[1]) * Math.sin(SHOE.turn),
    t = a / SHOE.long,
    [, , under, foam, high, open] = LAST(t),
    q = clamp((s.y - foam) / (high - foam)),
    [u0, , u1] = SHEET.shoe,
    j = Math.abs((s.u - u0) / (u1 - u0) - 0.5) * 2 // 0 under the middle, 1 at the top
  if (s.y < foam + 0.03 && s.ny < 0.8) {
    // foam and the rubber below it
    const h = (s.y - under) / Math.max(0.3, foam - under)
    set(s, FOAM)
    shade(s, 0.93 + 0.08 * h + 0.03 * noise(a * 6, s.y * 6, c * 6))
    s.rough = 0.62
    const wave = s.y - under - (foam - under) * (0.52 + 0.1 * Math.sin(t * 7 + 0.6))
    s.high -= 0.09 * line(wave, 0.16, 0.12)
    shade(s, 1 - 0.22 * line(wave, 0.14, 0.1))
    const rubber = 1 - ss(-0.03, 0.03, s.y - under - 0.42)
    blend(s, DARK, rubber)
    if (s.ny < -0.7) s.high -= 0.12 * line(((((a + Math.abs(c) * 0.5) / 1.5) % 1) - 0.5) * 1.5, 0.3, 0.1)
    s.rough = mix(s.rough, 0.85, rubber)
    shade(s, 1 - 0.3 * ss(foam - 0.12, foam, s.y))
    return
  }
  // knit, a shade lighter towards the toe, with fine holes
  set(s, CORAL)
  blend(s, [204, 108, 72], 0.55 * ss(0.45, 1, t))
  const hx = a / 0.52,
    hy = (j * 14) / 0.5,
    hole = ss(0.3, 0.12, Math.hypot(((((hx + (Math.floor(hy) % 2) * 0.5) % 1) + 1) % 1) - 0.5, (hy % 1) - 0.5)) * (open > 0.5 ? 0 : 1)
  shade(s, 1 - 0.2 * hole)
  s.high -= 0.03 * hole
  s.rough = 0.8
  const patch = (d: number, col: C, rough = 0.6) => {
    const k = ss(-0.03, 0.03, d)
    blend(s, col, k)
    s.high = mix(s.high, 0.07, k) * 1
    s.rough = mix(s.rough, rough, k)
    shade(s, 1 - 0.28 * line(d + 0.06, 0.12, 0.08) - 0.1 * line(d - 0.28, 0.08, 0.05))
  }
  const deep: C = [158, 48, 42]
  // toe cap, rand, heel counter
  patch((t - 0.885 - 0.1 * q + 0.03 * Math.abs(c / 4)) * 27, deep)
  patch((0.2 - q - 0.06 * Math.sin(t * 6)) * 4, deep)
  if (s.y > foam) patch((0.235 - t - 0.13 * q * q) * 27 * 0.8, PANEL)
  // tongue and the band that holds the laces
  if (t > 0.3 && t < 0.72 && j > 0.6) {
    const flank = 2.15 - Math.abs(c) - 1.4 * ss(0.56, 0.68, t)
    patch(Math.min(flank, (0.665 - t) * 27), PANEL)
    const gap = 0.95 - Math.abs(c) - 0.95 * ss(0.5, 0.62, t),
      k = ss(-0.04, 0.04, gap)
    blend(s, TEAL, k)
    s.high = mix(s.high, -0.12, k)
    shade(s, 1 - 0.35 * line(gap, 0.3, 0.14))
    for (let n = 0; n < 5; n++) {
      const at = 10.6 + n * 1.42,
        l = line(a - at - (n % 2 ? 0.16 : -0.16) * c, 0.62, 0.05) * line(c, 3.4 - 0.18 * n, 0.12)
      blend(s, FOAM, l)
      s.high = mix(s.high, 0.16 + 0.02 * Math.sin((c - a) * 14), l)
      shade(s, 1 - 0.35 * line(Math.abs(a - at - (n % 2 ? 0.16 : -0.16) * c) - 0.42, 0.16, 0.1) * line(c, 3.4, 0.2) * (1 - l))
    }
  }
  // padded rim and the dark inside
  const rim = j > 0.8 && open > 0.35 ? 1 : 0
  if (rim) {
    const k = ss(0.8, 0.83, j)
    blend(s, PANEL, k)
    s.rough = mix(s.rough, 0.9, k)
    if (j > 0.94) blend(s, DARK, ss(0.94, 0.97, j) * 0.9)
  }
}

// ---- skin and hair --------------------------------------------------------------------------------------------------------------------
const HAIRS: [number, C][] = [
  [0, [24, 15, 11]],
  [0.35, [58, 37, 25]],
  [0.65, [92, 61, 41]],
  [1, [136, 97, 65]],
]
const hair = (t: number): C => {
  t = clamp(t)
  let i = 0
  while (i < HAIRS.length - 2 && t > HAIRS[i + 1][0]) i++
  const [a, p] = HAIRS[i],
    [b, q] = HAIRS[i + 1],
    k = (t - a) / (b - a)
  return [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)]
}
/** Hair combed back into the elastic: every strand lies in a plane through the line from the face to there. How bright it is, from 0 to 1, how
 *  much a single hair stands out (about −0.5 to 0.5), and its relief. */
function combed(s: Spot) {
  const [x, y] = [s.x, s.y - ROOT[1]],
    r = Math.hypot(x, y),
    a = Math.atan2(x, y) + 0.09 * (noise(s.x * 0.16, s.y * 0.16, s.z * 0.12) - 0.5),
    // `many` strands in steps around the head, each going on for `long` centimetres
    n = (many: number, long: number) => noise(Math.cos(a) * many + 60, Math.sin(a) * many + 60, s.z / long + many) - 0.5,
    lock = n(16, 9),
    fine = n(48, 6),
    thin = n(110, 2.5) * ss(1.5, 5, r)
  return {
    t: 0.33 + 0.12 * n(4.5, 9) + 0.17 * lock + 0.22 * fine + 0.26 * thin,
    hair: fine + thin,
    high: 0.028 * lock + 0.03 * fine + 0.012 * thin,
  }
}
/** The ponytail seen all around, unrolled: hundreds of strands from the elastic (top) to the tip, in locks. Left and right edge meet. */
async function bundle(w: number, h: number): Promise<Buffer> {
  const rnd = dice(11),
    lines = Array.from({ length: 1300 }, (_, n) => {
      const x = rnd() * w,
        a = (x / w) * 2 * Math.PI,
        // neighbours drift together, that makes the locks
        drift = (l: number) =>
          w * 0.035 * (Math.sin(3 * a + 5 * l) + 0.8 * Math.sin(7 * a - 4 * l + 2) + 0.5 * Math.sin(13 * a + 3 * l + 1)),
        lock = 0.5 + 0.5 * Math.sin(7 * a - 4 * 0.4 + 2),
        k = n / 1300,
        c = hair(mix(0.16, 0.36, k) + 0.12 * lock * k + 0.2 * (rnd() - 0.5) * k).map(Math.round),
        [y0, y1] = [-9, h + 9],
        p = [0, 0.33, 0.66, 1].map(t => [x + drift(mix(y0, y1, t) / h), mix(y0, y1, t)])
      return [-w, 0, w].map(o => `<path d="M${p[0][0] + o},${p[0][1]} C${p[1][0] + o},${p[1][1]} ${p[2][0] + o},${p[2][1]} ${p[3][0] + o},${p[3][1]}" stroke="rgb(${c})" stroke-width="${mix(5, 0.8, Math.sqrt(k)).toFixed(1)}" stroke-opacity="${k < 0.3 ? 1 : 0.7}" fill="none" stroke-linecap="round"/>`).join('') // prettier-ignore
    })
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="rgb(${hair(0.1)})"/>${lines.join('')}</svg>`)) // prettier-ignore
    .removeAlpha()
    .raw()
    .toBuffer()
}
/** Is this what the library painted as skin (and not as cloth)? */
const fleshy = (r: number, b: number) => ss(16, 40, r - b)

async function blurred(p: Picture, r: number): Promise<Uint8Array> {
  return sharp(p.data, { raw: { width: p.w, height: p.h, channels: p.ch as 3 } })
    .toColourspace('b-w')
    .blur(r)
    .raw()
    .toBuffer()
}

export async function dye(f: Figure, rims: Rims, raw: string, out: string) {
  const name = (n: string) => `${raw}f013_${n}.tga`,
    body = readTga(name('body_color')),
    soft = await blurred(body, 28),
    file = (n: string) => `${out}f013_${n}.webp`,
    inside = (s: Spot, r: readonly number[]) => s.u > r[0] - 0.006 && s.v > r[1] - 0.006 && s.u < r[2] + 0.006 && s.v < r[3] + 0.006,
    // the edge of the cloth throws a small shadow on the skin
    contact = (s: Spot, l: V3[]) => shade(s, 1 - 0.34 * ss(0.9, 0, near(s, l)))
  const b = await paint(f, 'body', body, readTga(name('body_normal')), s => {
    const [r, g, bl] = s.rgb,
      l = lum(r, g, bl)
    if (inside(s, SHEET.leg)) {
      s.keep = 0
      return tights(s)
    }
    if (inside(s, SHEET.shoe)) {
      s.keep = 0
      return shoe(s)
    }
    if (inside(s, SHEET.collar)) {
      s.keep = 0
      const d = (s.u - SHEET.collar[0]) / (SHEET.collar[2] - SHEET.collar[0])
      top(s, 1, d > 0.94 ? 0.3 : Math.min(near(s, rims.neck), near(s, rims.arm)), near(s, rims.yoke))
      if (d > 0.985) shade(s, 0.6)
      return
    }
    if (s.v < 0.15) {
      s.rough = 0.35
      return
    }
    // the arms' pieces of the picture reach in between front and back of the shirt
    const arm = Math.abs(s.u - 0.5) > 0.081 && s.v > (Math.abs(s.u - 0.5) < 0.095 ? 0.505 : 0.47) && s.v < 0.745,
      hand = (s.u < 0.18 || s.u > 0.82) && s.v > 0.745,
      chest = s.u > 0.424 && s.u < 0.576 && s.v > 0.46 && s.v < 0.7 && fleshy(r, bl) > 0.5
    if (!arm && !hand && !chest) {
      // nothing of the library's own seam around the neck may show
      const k = ss(0.7, 2.2, s.y > 126 ? near(s, rims.old) : 9)
      top(
        s,
        clamp(1 + 0.95 * k * (l / Math.max(30, soft[s.i]) - 1), 0.62, 1.16),
        s.y > 126 ? Math.min(near(s, rims.arm), near(s, rims.neck)) : 9,
      )
      s.keep = 0.95 * k
      if (s.v < 0.26) hem(s, (s.v - 0.2165) * 126)
      if (s.v > 0.95) hem(s, (0.99 - s.v) * 126)
      return
    }
    blend(s, SKIN, 1 - fleshy(r, bl))
    // the library painted a light hem along the armhole
    if (s.y > 126 && !chest) blend(s, SKIN, ss(1.9, 0.7, near(s, rims.arm)))
    if (s.y > 126) contact(s, chest ? rims.neck : rims.arm)
    s.rough = 0.56
    s.keep = 0.8
  })
  await save(b.colour, b.size, 3, 1024, file('body'), 88)
  await save(b.relief, b.size, 3, 512, file('body_n'), 90)

  const head = readTga(name('head_color')),
    where = await hairy(head),
    [t0, , t1] = HAIR.tail,
    W = 560,
    locksOf = await bundle(W, W)
  const h = await paint(f, 'head', head, readTga(name('head_normal')), s => {
    if (s.u > t0 - 0.006 && s.v < HAIR.tail[3] + 0.006) {
      const a = (s.u - t0) / (t1 - t0),
        d = (HAIR.tail[3] - s.v) / (HAIR.tail[3] - HAIR.tail[1]),
        o = (Math.min(W - 1, Math.floor(clamp(d) * W)) * W + Math.floor((a - Math.floor(a)) * W)) * 3
      set(s, [locksOf[o], locksOf[o + 1], locksOf[o + 2]])
      shade(s, mix(0.8, 1.12, d))
      const t = clamp(lum(...s.rgb) / 110)
      s.high = 0.014 * t
      s.rough = 0.74 - 0.12 * t
      s.keep = 0
      return
    }
    if (s.u > HAIR.band[0] - 0.006 && s.v < HAIR.band[3] + 0.006) {
      set(s, CORAL)
      s.rough = 0.85
      s.keep = 0
      return
    }
    if (s.v < 0.375 && s.u < 0.2) {
      s.rough = 0.35
      return
    }
    if (s.v < 0.14 && s.u < 0.33) return eye(s)
    skin(s, where[s.i] / 255)
    if (s.y < 148) contact(s, rims.neck)
  })
  await save(h.colour, h.size, 3, 1024, file('head'), 90)
  await save(h.relief, h.size, 3, 512, file('head_n'), 90)
  await locks(readTga(name('opacity_color')), file('opacity'))
}
/** Double stitching above the lower edge. */
function hem(s: Spot, up: number) {
  s.high += 0.05 * (1 - ss(1.5, 1.7, up))
  shade(s, 1 - 0.28 * line(up - 1.6, 0.12, 0.08) - 0.12 * line(up - 1.25, 0.08, 0.05))
}
/** Brows, eyes, nostrils and mouth are dark without being hair. */
const face = (u: number, v: number) => ss(1.12, 0.9, Math.hypot((u - 0.5) / 0.125, (v - 0.67) / 0.115))
/** Where the library painted hair, 0 to 255, with a wide soft edge. */
const hairy = async (p: Picture) => {
  const on = new Uint8Array(p.w * p.h).map((_, i) => {
    const [r, g, b] = p.data.subarray(i * p.ch, i * p.ch + 3)
    return 255 * (1 - ss(38, 112, lum(r, g, b))) * (1 - face(((i % p.w) + 0.5) / p.w, 1 - (Math.floor(i / p.w) + 0.5) / p.h))
  })
  return blurred({ w: p.w, h: p.h, ch: 1, data: on }, p.w / 120)
}
function skin(s: Spot, edge: number) {
  const dark = 1 - ss(70, 150, lum(...s.rgb)),
    brow = face(s.u, s.v) * ss(0.735, 0.742, s.v) * dark
  s.rough = 0.5
  s.keep = 0.8
  // the library's parting is covered; at the hairline single hairs begin sooner than others
  const k = Math.max(edge, ss(167.4, 168.9, s.y), ss(153.3, 154.3, s.y - 0.066 * s.x * s.x) * ss(-9.2, -10.2, s.z))
  if (k > 0.05) {
    const c = combed(s),
      is = ss(0.4, 0.62, k + 0.62 * c.hair)
    blend(s, hair(c.t - 0.16 * ss(1.4, 0, s.y - 153.6)), is)
    s.high = c.high * is
    s.rough = mix(0.5, 0.7, is)
    s.keep = mix(s.keep, 0.08, is)
  }
  if (brow > 0.01) blend(s, [54, 35, 25], 0.8 * brow)
  // a little colour in cheeks and nose
  const blush = bell(Math.hypot(Math.abs(s.x) - 4.7, s.y - 157.6, s.z - 2.9) / 2.1) + 0.5 * bell(Math.hypot(s.x, s.y - 158, s.z - 7) / 1.1)
  blend(s, [224, 120, 100], 0.2 * blush)
}
function eye(s: Spot) {
  // measured from the pupil, in centimetres
  const x = (s.u - 0.2632) * 25.6,
    y = (s.v - 0.0685) * 25.6,
    r = Math.hypot(x, y),
    a = Math.atan2(y, x)
  set(s, [222, 214, 207])
  blend(s, [206, 160, 146], 0.5 * ss(0.8, 1.4, r))
  shade(s, 1 - 0.34 * ss(0.05, 0.7, y))
  const iris = 1 - ss(0.5, 0.55, r),
    ray = noise(a * 9 + 40, r * 5, 3)
  blend(s, [74 + 40 * ray, 50 + 30 * ray, 30 + 14 * ray], iris)
  blend(s, [128, 86, 44], 0.4 * iris * ray * (1 - ss(0.2, 0.4, r)))
  blend(s, [38, 28, 22], iris * ss(0.42, 0.53, r) * 0.85)
  blend(s, [8, 7, 7], 1 - ss(0.19, 0.225, r))
  blend(s, [255, 255, 255], 0.9 * (1 - ss(0.05, 0.1, Math.hypot(x + 0.17, y - 0.2))))
  s.rough = 0.12
  s.keep = 0
}
/** Lashes as they were, and next to them locks of loose hair: thick ones for the ponytail and thin ones that got out of it. */
async function locks(raw: Picture, file: string) {
  const S = 1024,
    [u0, v0, u1, v1] = HAIR.strand,
    H = (v1 - v0) * S,
    y0 = (1 - v1) * S,
    rnd = dice(7)
  let svg = ''
  LANES.forEach(([from, to], n) => {
    const thin = n >= THICK,
      W = (to - from) * (u1 - u0) * S,
      x0 = (u0 + from * (u1 - u0)) * S,
      tips = Array.from({ length: thin ? 3 : 6 }, (_, i, l = thin ? 3 : 6) => [
        0.5 + ((i + 0.5) / l - 0.5) * 0.8 + 0.06 * (rnd() - 0.5),
        mix(0.7, 1, rnd()),
      ])
    for (let k = 0; k < (thin ? 11 : 210); k++) {
      const x = mix(0.1, 0.9, rnd()),
        [tip, end] = tips.reduce((b, t) => (Math.abs(t[0] - x) + 0.1 * rnd() < Math.abs(b[0] - x) ? t : b)),
        a = x0 + W * x,
        b = x0 + W * mix(x, tip, mix(0.45, 1, rnd())),
        m = mix(a, b, 0.4) + (rnd() - 0.5) * W * 0.12,
        len = H * end * mix(0.72, 0.98, rnd()),
        c = hair(thin ? mix(0.55, 0.95, rnd()) : mix(0.22, 0.42, k / 210) + 0.18 * (rnd() - 0.5)).map(Math.round),
        w = thin ? mix(0.8, 1.3, rnd()) : mix(4.5, 1.2, Math.sqrt(k / 210))
      svg += `<path d="M${a - w},${y0} C${a - w},${y0 + len * 0.35} ${m - w},${y0 + len * 0.6} ${b},${y0 + len} C${m + w},${y0 + len * 0.6} ${a + w},${y0 + len * 0.35} ${a + w},${y0}Z" fill="rgb(${c})"/>`
    }
  })
  const all = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${svg}</svg>`))
      .raw()
      .toBuffer(),
    lash = await sharp(raw.data, { raw: { width: raw.w, height: raw.h, channels: 4 } })
      .resize(S, S)
      .raw()
      .toBuffer(),
    data = Buffer.alloc(S * S * 4)
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const o = (y * S + x) * 4,
        own = x < 0.245 * S && y > 0.86 * S,
        a = own ? lash[o + 3] : all[o + 3]
      data[o + 3] = a
      // no light fringe: where nothing is drawn the colour is that of the hair
      const c = own ? [30, 20, 15] : a > 8 ? [all[o], all[o + 1], all[o + 2]] : hair(0.3)
      for (let d = 0; d < 3; d++) data[o + d] = c[d]
    }
  await save(data, S, 4, 512, file, 88)
}
