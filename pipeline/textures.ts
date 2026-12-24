// Builds the GPU texture layers for kit/materials.ts.
//   node pipeline/textures.ts [name …]
// Per material: <name>.a.ktx2 (colour relative to the material's average) and <name>.n.ktx2 (normal xy, roughness, occlusion),
// each in a full and a small version so the game can start before the big ones arrive.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { spawn } from 'node:child_process'
import sharp from 'sharp'
import { encodeToKTX2 } from 'ktx2-encoder'
import { COURSES, MATERIALS, SETTS, type MatDef, type MatName } from '../kit/materials.ts'

const root = path.resolve(import.meta.dirname, '..'),
  raw = path.join(root, '.data/raw/textures'),
  out = path.join(root, 'public/tex')
const names = process.argv.slice(2) as MatName[]
if (!names.length) {
  // fan out over the cores, one process per slice
  const all = Object.keys(MATERIALS),
    n = Math.max(2, os.cpus().length - 2)
  await Promise.all(
    Array.from({ length: n }, (_, i) => all.filter((_, k) => k % n === i))
      .filter(s => s.length)
      .map(
        s =>
          new Promise<void>((ok, no) =>
            spawn(process.execPath, [import.meta.filename, ...s], { stdio: 'inherit' }).on('exit', c =>
              c ? no(new Error(`textures: ${s} failed`)) : ok(),
            ),
          ),
      ),
  )
  process.exit(0)
}

const N = 1024
/** `ao` may hold something else the engine wants to know about a place: the setts keep their height there, 0 the joint, 1 the highest stone. */
type Maps = { rgb: Float32Array; h?: Float32Array; nor?: Float32Array; rough: Float32Array; ao: Float32Array }
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  enc = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
const px = async (f: string, ch: 1 | 3) => {
  const b = await sharp(f)
    .resize(N, N, { fit: 'fill' })
    .toColourspace(ch === 1 ? 'b-w' : 'srgb')
    .removeAlpha()
    .raw()
    .toBuffer()
  return b
}

async function photo(src: string): Promise<Maps> {
  const d = await px(`${raw}/${src}_diff.jpg`, 3),
    n = await px(`${raw}/${src}_nor.jpg`, 3),
    hasArm = fs.existsSync(`${raw}/${src}_arm.jpg`),
    a = hasArm ? await px(`${raw}/${src}_arm.jpg`, 3) : null
  const rgb = new Float32Array(N * N * 3),
    nor = new Float32Array(N * N * 2),
    rough = new Float32Array(N * N),
    ao = new Float32Array(N * N)
  for (let i = 0; i < N * N; i++) {
    for (let k = 0; k < 3; k++) rgb[i * 3 + k] = lin(d[i * 3 + k] / 255)
    nor[i * 2] = n[i * 3] / 127.5 - 1
    nor[i * 2 + 1] = n[i * 3 + 1] / 127.5 - 1
    ao[i] = a ? a[i * 3] / 255 : 1
    rough[i] = a ? a[i * 3 + 1] / 255 : 0.9
  }
  return { rgb, nor, rough, ao }
}
// ---- drawn materials ----------------------------------------------------------------------------
const hash = (x: number, y: number, s = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
  return v - Math.floor(v)
}
function noise(x: number, y: number, p: number, s = 0): number {
  // tiles with period p
  const x0 = Math.floor(x),
    y0 = Math.floor(y),
    f = x - x0,
    g = y - y0,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g),
    w = (a: number) => ((a % p) + p) % p
  return (
    (hash(w(x0), w(y0), s) * (1 - u) + hash(w(x0 + 1), w(y0), s) * u) * (1 - v) +
    (hash(w(x0), w(y0 + 1), s) * (1 - u) + hash(w(x0 + 1), w(y0 + 1), s) * u) * v
  )
}
const fbm = (u: number, v: number, p: number, s = 0) =>
  noise(u * p, v * p, p, s) * 0.5 +
  noise(u * p * 2, v * p * 2, p * 2, s + 1) * 0.27 +
  noise(u * p * 4, v * p * 4, p * 4, s + 2) * 0.15 +
  noise(u * p * 8, v * p * 8, p * 8, s + 3) * 0.08
/** The grain of granite: a number for the crystal that lies here, `p` of them along an edge. */
function crystals(u: number, v: number, p: number, s = 0): number {
  const x = u * p,
    y = v * p,
    x0 = Math.floor(x),
    y0 = Math.floor(y),
    w = (a: number) => ((a % p) + p) % p
  let best = 1e9,
    id = 0
  for (let j = y0 - 1; j <= y0 + 1; j++)
    for (let i = x0 - 1; i <= x0 + 1; i++) {
      const d = (i + hash(w(i), w(j), s + 1) - x) ** 2 + (j + hash(w(i), w(j), s + 2) - y) ** 2
      if (d < best) [best, id] = [d, hash(w(i), w(j), s)]
    }
  return id
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  smooth = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
type Px = { c: [number, number, number]; h: number; r: number; ao: number }
function draw(f: (u: number, v: number) => Px): Maps {
  const m: Maps = {
    rgb: new Float32Array(N * N * 3),
    h: new Float32Array(N * N),
    rough: new Float32Array(N * N),
    ao: new Float32Array(N * N),
  }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x,
        p = f((x + 0.5) / N, 1 - (y + 0.5) / N)
      m.rgb.set(p.c, i * 3)
      m.h![i] = p.h
      m.rough[i] = p.r
      m.ao[i] = p.ao
    }
  return m
}
const grey = (v: number, w = 0): [number, number, number] => [v * (1 + w), v, v * (1 - w)]
/** Leaves or blades strewn over a square, later ones over earlier ones. Everything in metres; `z` runs from 0 for the lowest to 1 for the uppermost. */
type Pile = {
  many: number
  /** Half the length. */ long: (z: number, q: number) => number
  /** Half the width at a place between the stalk (-1) and the tip (1). */ wide: (l: number, at: number) => number
  /** What shows between them. */ floor: { c: [number, number, number]; ao: number }
  /** `side`: how far from the middle rib, 0 to 1. `at`: from the stalk (-1) to the tip (1). */ leaf: (
    z: number,
    id: number,
    side: number,
    at: number,
  ) => Omit<Px, 'h'>
  /** From the floor to the uppermost. */ high: number
  /** How steeply they lie. */ tilt: number
  /** Which way they point at a place of the square, in radians; every way if left out. */ turn?: (
    u: number,
    v: number,
    q: number,
  ) => number
}
let SIZE = 1 // edge of the material being drawn, in metres
function pile(p: Pile): Maps {
  const m = draw(() => ({ ...p.floor, h: 0, r: 0.95 })),
    k = N / SIZE
  for (let i = 0; i < p.many; i++) {
    const z = i / p.many,
      q = (n: number) => hash(i % 997, Math.floor(i / 997), n),
      x = q(1) * N,
      y = q(2) * N,
      a = p.turn ? p.turn(x / N, y / N, q(3)) : q(3) * 6.2832,
      c = Math.cos(a),
      s = Math.sin(a),
      l = p.long(z, q(4)) * k,
      id = q(5),
      lean = (q(6) - 0.5) * p.tilt,
      roll = (q(7) - 0.5) * p.tilt * 2,
      r = Math.ceil(l + 1)
    for (let j = -r; j <= r; j++)
      for (let o = -r; o <= r; o++) {
        const u = (o * c + j * s) / l,
          v = j * c - o * s
        if (Math.abs(u) > 1) continue
        const w = Math.max(0, p.wide(l / k, u) * k)
        if (Math.abs(v) > w) continue
        const e = ((Math.floor(y + j) + N) % N) * N + ((Math.floor(x + o) + N) % N),
          look = p.leaf(z, id, Math.abs(v) / (w || 1), u)
        m.rgb.set(look.c, e * 3)
        m.h![e] = p.high * z + (lean * u * l + roll * v) / k
        m.rough[e] = look.r
        m.ao[e] = look.ao
      }
  }
  return m
}
const GEN: Record<string, () => Maps> = {
  // Hohlfalzziegel: 8 × 5 interlocking clay tiles
  pantile: () =>
    draw((u, v) => {
      const row = Math.floor(v * 5),
        fy = v * 5 - row,
        col = Math.floor(u * 8),
        fx = u * 8 - col,
        id = hash(col, row, 3)
      const roll = Math.exp(-(((fx - 0.86) / 0.115) ** 2)),
        pan = -0.42 * Math.sin(Math.min(1, fx / 0.74) * Math.PI),
        lap = (1 - fy) * 0.55 // each row lies on the one below, so its lower edge stands proud
      const edge = smooth(0.0, 0.035, fy),
        side = smooth(0, 0.03, fx) * smooth(1, 0.985, fx),
        g = fbm(u, v, 32, 5)
      const wear = fbm(u + id, v, 6, 9),
        c = (0.78 + id * 0.34) * (0.86 + g * 0.28) * (0.55 + 0.45 * edge) * (wear > 0.62 ? 0.86 : 1)
      return {
        c: [c * (1 + (id - 0.5) * 0.1), c, c * (1 - (id - 0.5) * 0.12)],
        h: (roll * 0.9 + pan + lap + g * 0.05) * 0.02 * (edge * 0.8 + 0.2),
        r: 0.78 + g * 0.14,
        ao: clamp(0.45 + 0.55 * edge) * (0.75 + 0.25 * side) * (1 + pan * 0.35),
      }
    }),
  // 30 cm concrete pavement slabs, 6 × 6
  slabs: () =>
    draw((u, v) => {
      const cx = Math.floor(u * 6),
        cy = Math.floor(v * 6),
        fx = u * 6 - cx,
        fy = v * 6 - cy,
        id = hash(cx, cy, 11),
        d = Math.min(fx, 1 - fx, fy, 1 - fy) * 0.3,
        j = smooth(0.0015, 0.0055, d)
      const g = fbm(u, v, 64, 2),
        stain = fbm(u, v, 5, 8),
        speck = hash(Math.floor(u * N), Math.floor(v * N), 4),
        c = (0.82 + id * 0.26) * (0.84 + g * 0.26 + (speck - 0.5) * 0.12) * (stain > 0.58 ? 0.9 : 1) * (0.42 + 0.58 * j)
      return {
        c: grey(c, 0.012 * (id - 0.5)),
        h: j * 0.004 + g * 0.0012 + ((fx - 0.5) * (id - 0.5) + (fy - 0.5) * (hash(cy, cx, 2) - 0.5)) * 0.006,
        r: 0.86 + g * 0.1,
        ao: 0.5 + 0.5 * j,
      }
    }),
  // red clinker 20 × 10 cm in stretcher bond, 8 × 16
  clinker: () =>
    draw((u, v) => {
      const row = Math.floor(v * 16),
        fy = v * 16 - row,
        uu = u * 8 + (row % 2) * 0.5,
        col = Math.floor(uu) % 8,
        fx = uu - Math.floor(uu),
        id = hash(col, row, 21),
        d = Math.min(Math.min(fx, 1 - fx) * 0.2, Math.min(fy, 1 - fy) * 0.1),
        j = smooth(0.001, 0.0045, d)
      const g = fbm(u, v, 48, 6),
        c = (0.72 + id * 0.5) * (0.84 + g * 0.3),
        dirt = 0.5
      return {
        c: [(c * j + dirt * (1 - j)) * (1 + (id - 0.5) * 0.12), c * j + dirt * 1.5 * (1 - j), c * j + dirt * 1.7 * (1 - j)],
        h: j * 0.004 + g * 0.001 + (fx - 0.5) * (id - 0.5) * 0.003,
        r: 0.74 + g * 0.16,
        ao: 0.5 + 0.5 * j,
      }
    }),
  // dressed sandstone: courses of 45 cm, blocks of 60 to 120 cm, joints of 4 mm
  dressed: () =>
    draw((u, v) => {
      const row = Math.floor(v * 6),
        fy = v * 6 - row,
        [shift, second, third] = COURSES[row],
        cuts = [0, second, third],
        uu = (u + shift) % 1
      let col = 2
      for (let i = 0; i < 3; i++) if (uu >= cuts[i]) col = i
      const a = cuts[col],
        b = col < 2 ? cuts[col + 1] : 1,
        id = hash(row, col, 17),
        d = Math.min(uu - a, b - uu, fy / 6, (1 - fy) / 6) * 2.7,
        j = smooth(0.001, 0.006, d),
        bev = smooth(0, 0.03, d)
      const g = fbm(u, v, 40, 3),
        vein = fbm(u + id, v * 3, 7, 12),
        run = fbm(u * 1, v * 0.2, 18, 15),
        pit = hash(Math.floor((u * N) / 2), Math.floor((v * N) / 2), 8) > 0.985 ? 0.84 : 1,
        c = (0.84 + id * 0.22) * (0.86 + g * 0.22) * (0.9 + vein * 0.18) * (run > 0.56 ? 0.93 : 1) * pit * (0.62 + 0.38 * j)
      return {
        c: [c * (1.01 + (id - 0.5) * 0.05), c, c * (0.99 - (id - 0.5) * 0.09)],
        h: j * 0.003 + bev * 0.0015 + g * 0.0016 + vein * 0.0008,
        r: 0.84 + g * 0.12,
        ao: 0.62 + 0.38 * j,
      }
    }),
  // hewn granite setts: rows of 17 cm, stones of 13 to 25 cm, four sides that are never quite square, a flat top and a short worn rim. They carry
  // no colour of their own, the engine gives every single stone its shade. `ao` is their height, for the relief close to the eye. No stone comes
  // nearer than 4 mm to the next row: the engine lays the rows in another order, and a stone on the line would shine through as a hair
  setts: () =>
    draw((u, up) => {
      const v = 1 - up, // the engine counts the rows from the first line of the picture
        row = Math.floor(v * SETTS.rows),
        cut = (k: number) => k + SETTS.cuts[row * SETTS.stones + (((k % SETTS.stones) + SETTS.stones) % SETTS.stones)],
        s = u * SETTS.stones
      let k = Math.floor(s + 0.5)
      if (s < cut(k)) k--
      const a = cut(k),
        b = cut(k + 1),
        id = (n: number) => hash(((k % SETTS.stones) + SETTS.stones) % SETTS.stones, row, 80 + n),
        W = SIZE / SETTS.stones,
        H = SIZE / SETTS.rows,
        // where on the stone, in metres from its middle
        x = (s - (a + b) / 2) * W,
        y = (v * SETTS.rows - row - 0.5) * H,
        half = ((b - a) * W) / 2
      // how far inside each of the four sides, and from there how far inside the stone with its rounded corners
      const side = (n: number, reach: number, along: number, slant: number) =>
          reach - 0.0035 * id(n) ** 2 + (id(n + 1) - 0.5) * slant * along,
        dx = Math.min(x + side(1, half - 0.0045, y, 0.16), side(3, half - 0.0045, y, 0.16) - x),
        dy = Math.min(y + side(5, H / 2 - 0.0055, x, 0.06), side(7, H / 2 - 0.0055, x, 0.06) - y),
        round = 0.008 + 0.024 * id(9),
        d =
          round -
          Math.hypot(Math.max(round - dx, 0), Math.max(round - dy, 0)) +
          Math.max(0, Math.min(dx, dy) - round) +
          (noise(u * 30, v * 30, 30, 71) - 0.5) * 0.006 +
          (noise(u * 90, v * 90, 90, 73) - 0.5) * 0.003
      const on = smooth(-0.001, 0.0022, d),
        rim = 1 - (1 - clamp(d / 0.011)) ** 2,
        grain = crystals(u, v, 430, 27),
        fine = crystals(u, v, 760, 29),
        hollow = noise(u * 26, v * 26, 26, 75) - 0.5,
        pits = smooth(0.66, 0.76, fbm(u, v, 60, 21)),
        lean = (((id(10) - 0.5) * x) / half + (id(11) - 0.5) * (y / H) * 2) * 0.09
      const top = 0.44 + 0.4 * rim + hollow * 0.07 + (grain - 0.5) * 0.02 - pits * 0.05 + lean,
        sand = 0.12 + 0.12 * fbm(u, v, 80, 75) + 0.04 * grain
      // pale feldspar, clear quartz, here and there black mica, and stains where water stands
      const speck = 0.74 + 0.5 * grain + (grain > 0.9 ? 0.22 : grain < 0.1 ? -0.26 : 0),
        c = speck * (0.76 + 0.48 * fine) * (0.78 + 0.5 * fbm(u + id(1), v, 20, 13)) * (0.6 + 0.4 * rim) * (1 - 0.3 * pits),
        warm = (noise(u * 24, v * 24, 24, 47) - 0.5) * 0.18 + (fine - 0.5) * 0.1,
        // joints are full of old sand, and here and there of moss
        moss = smooth(0.52, 0.66, fbm(u, v, 9, 44)),
        j = 0.12 + 0.14 * fine
      const mix = (p: number, q: number) => p + (q - p) * on
      return {
        c: [mix(j * (1.1 - 0.2 * moss), c * (1 + warm)), mix(j * (0.97 + 0.15 * moss), c), mix(j * (0.78 - 0.36 * moss), c * (1 - warm))],
        h: clamp(mix(sand, top)) * 0.03,
        r: mix(0.97, 0.62 + 0.22 * grain),
        ao: clamp(mix(sand, top)),
      }
    }),
  // nothing but an even surface; the tint does the work
  smooth: () => draw(() => ({ c: [1, 1, 1], h: 0, r: 1, ao: 1 })),
  // painted iron and painted boards: brush marks along the piece, drops that ran before they dried. No rust: that comes with `wear`, see engine/wear.ts
  coat: () =>
    draw((u, v) => {
      const hair = fbm(u, v * 0.06, 128, 91) * 0.6 + fbm(u, v * 0.03, 48, 95) * 0.4,
        skin = fbm(u, v, 40, 97),
        c = 0.965 + (hair - 0.5) * 0.09 + (skin - 0.5) * 0.05
      return { c: grey(c), h: hair * 0.0011 + skin * 0.0007, r: 0.5 + (hair - 0.5) * 0.22 + (skin - 0.5) * 0.14, ao: 1 }
    }),
  // clipped hedge: small leaves in several storeys, the uppermost wins, and between them one looks into the dark
  leaves: () =>
    pile({
      many: 26000,
      long: (z, q) => 0.0105 + 0.0045 * q,
      wide: (l, at) => l * 0.52 * Math.sqrt(Math.max(0, 1 - at * at)) * (1 - 0.25 * at),
      floor: { c: [0.07, 0.08, 0.05], ao: 0.12 },
      leaf: (z, id, side) => {
        const c = (0.16 + 0.95 * z ** 1.7) * (0.8 + 0.4 * id) * (side < 0.09 ? 0.86 : 1),
          young = id > 0.9 ? 0.25 : 0
        return { c: [c * (0.93 + 0.22 * id + young), c * (1 + young * 0.5), c * (0.8 + 0.3 * id)], r: 0.62 - 0.12 * z, ao: 0.22 + 0.78 * z }
      },
      high: 0.02,
      tilt: 0.7,
    }),
  // a mown lawn from above: short blades that the mower has combed one way, a little more or less from place to place, light at the tip. It grows
  // in tufts, some lush, some dry
  lawn: () => {
    const m = pile({
      many: 120000,
      long: (z, q) => 0.012 + 0.014 * q,
      wide: (l, at) => 0.0022 * Math.sqrt(Math.max(0, 1 - Math.max(0, at) ** 2)),
      floor: { c: [0.24, 0.22, 0.12], ao: 0.3 },
      turn: (u, v, q) =>
        6.2832 * (0.2 + (fbm(u, v, 6, 61) - 0.5) * 0.7 + (q - 0.5) * 0.42 + (q * 41 - Math.floor(q * 41) < 0.12 ? q * 7 : 0)),
      leaf: (z, id, side, at) => {
        const straw = id > 0.95,
          c = (0.42 + 0.5 * z) * (0.82 + 0.36 * ((id * 7.3) % 1)) * (side < 0.2 ? 0.93 : 1) * (0.86 + 0.34 * smooth(-0.6, 1, at))
        return {
          c: straw ? [c * 1.6, c * 1.2, c * 1.1] : [c * (0.88 + 0.24 * id), c, c * (0.86 + 0.26 * ((id * 3.7) % 1))],
          r: 0.85,
          ao: 0.5 + 0.5 * z,
        }
      },
      high: 0.012,
      tilt: 0.35,
    })
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = y * N + x,
          u = x / N,
          v = y / N,
          tuft = fbm(u, v, 14, 33) * 0.6 + fbm(u, v, 34, 37) * 0.4,
          k = 0.72 + 0.28 * smooth(0.28, 0.6, tuft),
          dry = smooth(0.55, 0.75, fbm(u, v, 11, 39)) * 0.5
        m.rgb[i * 3] *= k * (1 + 0.5 * dry)
        m.rgb[i * 3 + 1] *= k * (1 + 0.2 * dry)
        m.rgb[i * 3 + 2] *= k * (1 + 0.1 * dry)
        m.ao[i] *= 0.6 + 0.4 * k
        m.h![i] += 0.008 * tuft
      }
    return m
  },
  // standing-seam sheet, seams every 50 cm
  seam: () =>
    draw((u, v) => {
      const f = (u * 4) % 1,
        d = Math.min(f, 1 - f) * 0.5,
        s = 1 - smooth(0.008, 0.02, d),
        g = fbm(u, v, 8, 4),
        streak = fbm(u * 1, v * 0.25, 16, 7),
        c = 0.86 + g * 0.2 + streak * 0.12
      return {
        c: [c * 0.98, c, c * (1 + (g - 0.5) * 0.1)],
        h: s * 0.02 + g * 0.001,
        r: 0.5 + g * 0.3,
        ao: 1 - 0.35 * smooth(0.05, 0.012, d) * (1 - s),
      }
    }),
}
function normals(h: Float32Array, size: number): Float32Array {
  const o = new Float32Array(N * N * 2),
    s = N / size / 2,
    at = (x: number, y: number) => h[((y + N) % N) * N + ((x + N) % N)]
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * s,
        dy = (at(x, y - 1) - at(x, y + 1)) * s,
        l = 1 / Math.hypot(dx, dy, 1)
      o[(y * N + x) * 2] = -dx * l
      o[(y * N + x) * 2 + 1] = -dy * l
    }
  return o
}
/** Removes large blotches so the repeat does not show, keeping fine structure. */
function flatten(rgb: Float32Array, k: number) {
  const G = 6,
    low = new Float32Array(G * G * 3),
    cnt = N / G
  for (let gy = 0; gy < G; gy++)
    for (let gx = 0; gx < G; gx++) {
      let n = 0
      const s = [0, 0, 0]
      for (let y = Math.floor(gy * cnt); y < (gy + 1) * cnt; y += 3)
        for (let x = Math.floor(gx * cnt); x < (gx + 1) * cnt; x += 3) {
          const i = (y * N + x) * 3
          s[0] += rgb[i]
          s[1] += rgb[i + 1]
          s[2] += rgb[i + 2]
          n++
        }
      for (let c = 0; c < 3; c++) low[(gy * G + gx) * 3 + c] = s[c] / n
    }
  const mean = [0, 1, 2].map(c => {
    let s = 0
    for (let i = 0; i < G * G; i++) s += low[i * 3 + c]
    return s / (G * G)
  })
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const fx = x / cnt - 0.5,
        fy = y / cnt - 0.5,
        x0 = Math.floor(fx),
        y0 = Math.floor(fy),
        u = fx - x0,
        v = fy - y0,
        w = (a: number) => (a + G) % G,
        i = (y * N + x) * 3
      for (let c = 0; c < 3; c++) {
        const g = (a: number, b: number) => low[(w(b) * G + w(a)) * 3 + c],
          l = (g(x0, y0) * (1 - u) + g(x0 + 1, y0) * u) * (1 - v) + (g(x0, y0 + 1) * (1 - u) + g(x0 + 1, y0 + 1) * u) * v
        rgb[i + c] = rgb[i + c] / (l / mean[c]) ** k
      }
    }
  return mean
}
async function ktx(rgba: Uint8Array, size: number, file: string, colour: boolean) {
  const img =
    size === N
      ? Buffer.from(rgba)
      : await sharp(Buffer.from(rgba), { raw: { width: N, height: N, channels: 4 } })
          .resize(size, size, { kernel: 'cubic' })
          .raw()
          .toBuffer()
  const k = await encodeToKTX2(new Uint8Array(img), {
    isUASTC: !colour,
    isKTX2File: true,
    generateMipmap: true,
    isPerceptual: colour,
    isSetKTX2SRGBTransferFunc: colour,
    qualityLevel: 210,
    compressionLevel: 2,
    needSupercompression: true,
    enableRDO: !colour,
    rdoQualityLevel: 1.6,
    uastcLDRQualityLevel: 1,
    imageDecoder: async (b: Uint8Array) => ({ width: size, height: size, data: b }),
  } as any)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, k)
  return k.byteLength
}
for (const name of names) {
  const d = MATERIALS[name] as MatDef
  if (!d) throw new Error(`no material "${name}" in kit/materials.ts`)
  SIZE = d.size
  const m = d.gen ? GEN[d.gen]() : await photo(d.src!),
    nor = m.nor ?? normals(m.h!, d.size),
    mean = flatten(m.rgb, d.gen ? 0 : 0.8),
    bump = d.bump ?? 1
  const a = new Uint8Array(N * N * 4),
    n = new Uint8Array(N * N * 4)
  for (let i = 0; i < N * N; i++) {
    for (let c = 0; c < 3; c++) a[i * 4 + c] = Math.round(enc(clamp((m.rgb[i * 3 + c] / mean[c]) * 0.4)) * 255)
    a[i * 4 + 3] = 255
    n[i * 4] = Math.round((clamp(nor[i * 2] * bump, -1, 1) * 0.5 + 0.5) * 255)
    n[i * 4 + 1] = Math.round((clamp(nor[i * 2 + 1] * bump, -1, 1) * 0.5 + 0.5) * 255)
    n[i * 4 + 2] = Math.round(clamp(m.rough[i] * (d.rough ?? 1)) * 255)
    n[i * 4 + 3] = Math.round(clamp(m.ao[i]) * 255)
  }
  const s = await Promise.all([
    ktx(a, 1024, `${out}/full/${name}.a.ktx2`, true),
    ktx(n, 512, `${out}/full/${name}.n.ktx2`, false),
    ktx(a, 256, `${out}/low/${name}.a.ktx2`, true),
    ktx(n, 128, `${out}/low/${name}.n.ktx2`, false),
  ])
  console.log(`${name} ${s.map(b => (b / 1024).toFixed(0) + 'k').join(' ')}`)
}
