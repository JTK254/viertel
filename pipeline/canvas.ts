// A texture one paints on in space: every texel knows which spot of the figure it covers, so that a seam or a neckline is a rule about
// centimetres on the body and crosses the borders of the picture without a break.
import fs from 'node:fs'
import sharp from 'sharp'
import type { Figure, Part } from './figure.ts'

/** Rows from the top, 8 bits a channel, RGB or RGBA. */
export type Picture = { w: number; h: number; ch: number; data: Uint8Array }
/** Reads a TGA without compression, the only kind the Rocketbox library uses. */
export function readTga(file: string): Picture {
  const b = fs.readFileSync(file),
    w = b.readUInt16LE(12),
    h = b.readUInt16LE(14),
    ch = b[16] / 8,
    down = b[17] & 32,
    data = new Uint8Array(w * h * ch)
  if (b[2] !== 2 || ch < 3) throw new Error(`${file}: only TGA of type 2 with 24 or 32 bits`)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const s = 18 + b[0] + ((down ? y : h - 1 - y) * w + x) * ch,
        d = (y * w + x) * ch
      data[d] = b[s + 2]
      data[d + 1] = b[s + 1]
      data[d + 2] = b[s]
      if (ch > 3) data[d + 3] = b[s + 3]
    }
  return { w, h, ch, data }
}
/** One spot: where it is on the figure and in the picture, what the library painted there (0 to 255), and what we make of it. `high` is
 *  relief in centimetres, `rough` 0 to 1, `keep` how much of the library's own relief stays. */
export type Spot = {
  x: number
  y: number
  z: number
  nx: number
  ny: number
  nz: number
  u: number
  v: number
  i: number
  rgb: [number, number, number]
  high: number
  rough: number
  keep: number
}
export type Sheet = { size: number; colour: Buffer; relief: Buffer }

/** Goes over everything of `part` that lies in the texture and lets `rule` paint it. `raw` and `rawN` must be `size` wide. */
export async function paint(f: Figure, part: Part, raw: Picture, rawN: Picture, rule: (s: Spot) => void): Promise<Sheet> {
  const S = raw.w,
    N = S * S,
    P = new Float32Array(N * 3),
    Q = new Float32Array(N * 3),
    depth = new Float32Array(N).fill(-1e9),
    T = f.tri[part]
  for (let k = 0; k < T.length; k += 3) {
    const t = [T[k], T[k + 1], T[k + 2]],
      X = t.map(i => f.uv[i * 2] * S - 0.5),
      Y = t.map(i => (1 - f.uv[i * 2 + 1]) * S - 0.5),
      area = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0])
    if (Math.abs(area) < 1e-6) continue
    // a texel counts as covered even if the triangle only touches it
    const far = (0.8 * Math.max(...[0, 1, 2].map(c => Math.hypot(X[(c + 1) % 3] - X[c], Y[(c + 1) % 3] - Y[c])))) / Math.abs(area)
    for (let y = Math.max(0, Math.floor(Math.min(...Y)) - 1); y <= Math.min(S - 1, Math.max(...Y) + 1); y++)
      for (let x = Math.max(0, Math.floor(Math.min(...X)) - 1); x <= Math.min(S - 1, Math.max(...X) + 1); x++) {
        const b = ((x - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (y - Y[0])) / area,
          c = ((X[1] - X[0]) * (y - Y[0]) - (x - X[0]) * (Y[1] - Y[0])) / area,
          a = 1 - b - c,
          inside = Math.min(a, b, c),
          o = y * S + x
        if (inside < -far || inside <= depth[o]) continue
        depth[o] = Math.min(inside, 0)
        for (let d = 0; d < 3; d++) {
          P[o * 3 + d] = a * f.pos[t[0] * 3 + d] + b * f.pos[t[1] * 3 + d] + c * f.pos[t[2] * 3 + d]
          Q[o * 3 + d] = a * f.nor[t[0] * 3 + d] + b * f.nor[t[1] * 3 + d] + c * f.nor[t[2] * 3 + d]
        }
      }
  }
  const rgb = Buffer.alloc(N * 3),
    H = new Float32Array(N),
    R = new Float32Array(N),
    K = new Float32Array(N),
    s: Spot = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 1, u: 0, v: 0, i: 0, rgb: [0, 0, 0], high: 0, rough: 0.7, keep: 1 }
  for (let o = 0; o < N; o++) {
    if (depth[o] < -1e8) continue
    ;[s.x, s.y, s.z] = [P[o * 3], P[o * 3 + 1], P[o * 3 + 2]]
    const l = Math.hypot(Q[o * 3], Q[o * 3 + 1], Q[o * 3 + 2]) || 1
    ;[s.nx, s.ny, s.nz] = [Q[o * 3] / l, Q[o * 3 + 1] / l, Q[o * 3 + 2] / l]
    s.u = ((o % S) + 0.5) / S
    s.v = 1 - (Math.floor(o / S) + 0.5) / S
    s.i = o
    for (let d = 0; d < 3; d++) s.rgb[d] = raw.data[o * raw.ch + d]
    s.high = 0
    s.rough = 0.7
    s.keep = 1
    rule(s)
    for (let d = 0; d < 3; d++) rgb[o * 3 + d] = Math.min(255, Math.max(0, s.rgb[d]))
    H[o] = s.high
    R[o] = s.rough
    K[o] = s.keep
  }
  const from = nearest(S, o => depth[o] > -1e8),
    relief = Buffer.alloc(N * 3),
    at = (x: number, y: number) => from[Math.min(S - 1, Math.max(0, y)) * S + Math.min(S - 1, Math.max(0, x))]
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const o = y * S + x,
        c = from[o]
      if (c !== o) continue
      const step = (dx: number, dy: number) => {
          const a = at(x - dx, y - dy),
            b = at(x + dx, y + dy),
            cm = Math.hypot(P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2])
          // across a border of the picture there is no slope to speak of
          return cm > 1e-4 && cm < 1 ? Math.min(1.5, Math.max(-1.5, (H[b] - H[a]) / Math.max(cm, 0.03))) : 0
        },
        n = [0, 1, 2].map(d => rawN.data[o * rawN.ch + d] / 127.5 - 1),
        z = Math.max(0.3, n[2]),
        gx = (K[o] * n[0]) / z - step(1, 0),
        gy = (K[o] * n[1]) / z + step(0, 1),
        l = Math.hypot(gx, gy, 1)
      relief[o * 3] = Math.round(127.5 + (127.5 * gx) / l)
      relief[o * 3 + 1] = Math.round(127.5 + (127.5 * gy) / l)
      relief[o * 3 + 2] = Math.round(255 * R[o])
    }
  // colour runs on beyond the borders, so that smaller versions of the picture do not catch the background
  for (let o = 0; o < N; o++)
    if (from[o] !== o)
      for (let d = 0; d < 3; d++) {
        rgb[o * 3 + d] = rgb[from[o] * 3 + d]
        relief[o * 3 + d] = relief[from[o] * 3 + d]
      }
  return { size: S, colour: rgb, relief }
}
/** For every texel the nearest one that is painted. */
function nearest(S: number, on: (o: number) => boolean): Int32Array {
  const id = new Int32Array(S * S).fill(-1),
    look = (x: number, y: number, dx: number, dy: number) => {
      const a = x + dx,
        b = y + dy
      if (a < 0 || b < 0 || a >= S || b >= S) return
      const o = y * S + x,
        n = id[b * S + a]
      if (n < 0) return
      const far = (i: number) => (x - (i % S)) ** 2 + (y - Math.floor(i / S)) ** 2
      if (id[o] < 0 || far(n) < far(id[o])) id[o] = n
    }
  for (let o = 0; o < S * S; o++) if (on(o)) id[o] = o
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1], [1, -1]]) look(x, y, dx, dy) // prettier-ignore
    for (let x = S - 1; x >= 0; x--) look(x, y, 1, 0)
  }
  for (let y = S - 1; y >= 0; y--) {
    for (let x = S - 1; x >= 0; x--) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) look(x, y, dx, dy) // prettier-ignore
    for (let x = 0; x < S; x++) look(x, y, -1, 0)
  }
  return id
}
/** Writes a picture made of `ch` channels at the size the game loads. */
export const save = (data: Uint8Array, from: number, ch: 3 | 4, to: number, file: string, quality: number) =>
  sharp(data, { raw: { width: from, height: from, channels: ch } })
    .resize(to, to, { kernel: 'mitchell' })
    .webp({ quality, smartSubsample: true, effort: 6 })
    .toFile(file)

/** The same row of random numbers every time. */
export const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
/** How bright a colour looks. */
export const lum = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b
/** Smooth noise between 0 and 1 without any repetition one could see. */
export function noise(x: number, y = 0, z = 0): number {
  const X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z),
    s = (t: number) => t * t * (3 - 2 * t),
    [a, b, c] = [s(x - X), s(y - Y), s(z - Z)],
    h = (i: number, j: number, k: number) => {
      let n = Math.imul(X + i, 374761393) ^ Math.imul(Y + j, 668265263) ^ Math.imul(Z + k, 1274126177)
      n = Math.imul(n ^ (n >>> 13), 1103515245)
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295
    },
    l = (p: number, q: number, t: number) => p + (q - p) * t
  return l(
    l(l(h(0, 0, 0), h(1, 0, 0), a), l(h(0, 1, 0), h(1, 1, 0), a), b),
    l(l(h(0, 0, 1), h(1, 0, 1), a), l(h(0, 1, 1), h(1, 1, 1), a), b),
    c,
  )
}
