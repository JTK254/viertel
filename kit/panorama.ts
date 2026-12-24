// The town as one spot sees it: a small picture all the way round and one of the road from above, for things that mirror their
// surroundings, such as cars.
//
// Both are drawn from the same columns the light travels through (kit/columns.ts). For every direction one line walks away from the viewer
// and paints whatever sticks out above the things in front of it. Walls get windows, trees are put in afterwards.
//
// Everything here is in map axes: x east, y north, z up, metres from the south-west corner of the nine blocks around the viewer.
import { COLS, PATCHES, STEP } from './columns.ts'
import { SPECIES } from './species.ts'
import type { Around, Sun } from './light.ts'

/** The picture begins at the horizon and ends this high above it (radians). */
export const UP = 1.4
/** Sky has the alpha 0. Everything else has at least this, and more the closer it stands: see `code`. */
export const SOLID = 0.35
/** How distance is written into alpha, so that a mirror can work out what another spot nearby would see. */
export const HALF = 15
const code = (d: number) => Math.round(255 * (SOLID + (1 - SOLID) / (1 + d / HALF)))
/** The brightest thing in the pictures; colours are stored as square roots. */
export const GLARE = 2
export type View = {
  /** The viewer. */ x: number
  y: number
  z: number
  around: Around
  sun: Sun
  /** What level open ground gets from the sky. */ sky: readonly number[]
}
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2),
  /** How far one can see. */ FAR = 240,
  LEAF = [0.055, 0.085, 0.026],
  BARK = [0.08, 0.065, 0.05],
  hash = (a: number, b: number) => {
    let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
  },
  /** The same, but it changes gently from one whole number to the next. */
  drift = (a: number, b: number) => {
    const [i, j] = [Math.floor(a), Math.floor(b)],
      [u, v] = [a - i, b - j],
      x = hash(i, j) * (1 - u) + hash(i + 1, j) * u
    return x + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u - x) * v
  }

/** For every square metre of nine blocks how much sun it gets: 0 not known yet, 1 none, 255 all of it. Kept from picture to picture. */
const suns = new WeakMap<Around, Uint8Array>()

/** Gets everything ready for one viewer. Both pictures can be painted piece by piece. */
export function surroundings(v: View) {
  let spot = 0
  const { columns, trees } = v.around,
    [sx, sy, sz] = v.sun.dir,
    flat = Math.hypot(sx, sy),
    steep = sz / flat,
    [ex, ey] = [sx / flat, sy / flat],
    colour = [0, 0, 0],
    /** The block at a place. `spot` says which of its square metres that is: a pair of both would be made forty thousand times per picture. */
    cell = (x: number, y: number) => {
      const i = Math.floor(x / COLS),
        j = Math.floor(y / COLS)
      spot = (Math.floor(y) - j * COLS) * COLS + Math.floor(x) - i * COLS
      return i >= 0 && j >= 0 && i < 3 && j < 3 ? columns[j * 3 + i] : null
    },
    top = (x: number, y: number) => {
      const c = cell(x, y)
      return c ? c.top[spot] * STEP : v.z
    },
    /** The sun reaches a place only above this height. */
    shade = (x: number, y: number) => {
      let z = -1e9
      for (let s = 1.6; s < 70; s += 1.2 + s * 0.03) z = Math.max(z, top(x + ex * s, y + ey * s) - s * steep)
      return z
    },
    write = (out: Uint8Array, o: number, k: number, a: number) => {
      for (let c = 0; c < 3; c++) out[o + c] = Math.min(255, Math.sqrt((colour[c] * k) / GLARE) * 255)
      out[o + 3] = a
    },
    /** Trees near by, from the viewer: position, direction, distance, crown as a flattened ball. */
    near: { x: number; y: number; a: number; d: number; r: number; mid: number; half: number; seed: number }[] = []
  trees.forEach((t, n) => {
    if (!t) return
    for (let i = 0; i < t.length; i += 7) {
      const x = t[i] + (n % 3) * COLS - v.x,
        y = t[i + 1] + Math.floor(n / 3) * COLS - v.y,
        d = Math.hypot(x, y)
      if (d > 110 || d < 0.6) continue
      const kind = SPECIES[t[i + 5]],
        bole = kind === 'shrub' || kind === 'yew' || kind === 'conifer' ? 0.05 : 0.22,
        half = (t[i + 3] * (1 - bole)) / 2
      near.push({ x, y, a: Math.atan2(x, y), d, r: t[i + 4], mid: t[i + 2] - v.z + t[i + 3] - half, half, seed: t[i + 6] })
    }
  })
  near.sort((a, b) => a.d - b.d)
  /** The last wall, so that its many small steps read as one plane: which way it faces, how far away it is and how far its plane. */
  let nx = 0,
    ny = 0,
    was = 0,
    plane = 0
  /** Paints the picture's columns `from` to `to` (without the last one): `w` × `h` texels of four bytes, the horizon in the first row,
   *  north in the first column, then east. */
  function panorama(out: Uint8Array, w: number, h: number, from = 0, to = w) {
    const slope = Float32Array.from({ length: h }, (_, r) => Math.tan(((r + 0.5) / h) * UP)),
      /** Distance of what is painted, row by row. */ depth = new Float32Array(h)
    for (let i = from; i < to; i++) {
      const a = ((i + 0.5) / w) * Math.PI * 2,
        dx = Math.sin(a),
        dy = Math.cos(a),
        put = (r: number, d: number, k: number) => {
          write(out, (r * w + i) * 4, k, code(d))
          depth[r] = d
        }
      depth.fill(1e9)
      let row = 0,
        // whoever stands under an arcade or half inside a wall looks out of it first
        free = top(v.x, v.y) - v.z <= 0.6,
        /** Height and distance of what stands out highest so far. */ tall = 0,
        off = 1
      for (let d = 0.8, step = 0.7; d < FAR && row < h; d += step = Math.max(0.7, d * 0.018)) {
        const x = v.x + dx * d,
          y = v.y + dy * d,
          b = cell(x, y),
          s = spot
        if (!b) continue
        const t = b.top[s] * STEP - v.z
        if (!free) {
          if (t > 0.6) continue
          free = true
        }
        if (t <= slope[row] * d) continue
        tall = t
        off = d
        const g = b.ground[s] * STEP - v.z
        let gx = 0,
          gy = 0
        for (let k = -2; k <= 2; k++) {
          gx += Math.max(-8, Math.min(8, top(x - 2, y + k) - top(x + 2, y + k)))
          gy += Math.max(-8, Math.min(8, top(x + k, y - 2) - top(x + k, y + 2)))
        }
        const before = top(x - dx * step, y - dy * step) - v.z,
          // a steep roof rises like a wall too, but not from the street and never as steeply
          wall = t - g > 0.3 && t - before > step * 1.3 && (before < g + 1.5 || Math.hypot(gx, gy) > 32),
          p = (Math.floor(((y % COLS) * PATCHES) / COLS) * PATCHES + Math.floor(((x % COLS) * PATCHES) / COLS)) * 3,
          skin = t - g < 0.3 ? b.floor : wall ? b.wall : b.roof,
          q = t - g < 0.3 ? s * 3 : p
        if (wall) {
          const l = Math.hypot(gx, gy) || 1,
            keep = Math.abs(d - was) < 2.5 ? 0.75 : 0
          nx = nx * keep + (gx / l) * (1 - keep)
          ny = ny * keep + (gy / l) * (1 - keep)
          was = d
          const m = Math.hypot(nx, ny) || 1,
            facing = (nx * dx + ny * dy) / m
          plane = facing * d * (1 - keep) + plane * keep
          // the columns are a metre wide; without this every window in a mirror would jump to and fro by that much
          const even = facing < -0.12 ? Math.max(d - 1.2, Math.min(d + 1.2, plane / facing)) : d,
            sunny = Math.max(0, (nx * sx + ny * sy) / m),
            dark = sunny > 0.02 ? shade(x + (nx / m) * 1.5, y + (ny / m) * 1.5) - v.z : 1e9,
            u = (Math.abs(nx) > Math.abs(ny) ? y : x) / 2.4,
            aside = Math.abs(u - Math.floor(u) - 0.5),
            pane = aside < 0.24 && aside > 0.03, // two sashes and the bar between them
            plain = Math.max(0, 1 - d / 90) // windows melt into the wall with distance
          for (; row < h; row++) {
            const z = slope[row] * d
            if (z > t) break
            const lit = z > dark ? sunny : 0,
              floor = (z - g - 0.8) / 3.1,
              hole = pane && t - z > 0.5 && floor > 0 && floor % 1 < 0.58,
              look = hole ? 0.55 + 0.4 * hash(Math.floor(u), Math.floor(floor)) : 1.12,
              high = 0.62 + 0.38 * Math.min(1, Math.max(0, (z - g) / 12))
            for (let c = 0; c < 3; c++)
              colour[c] = (LINEAR[skin[q + c]] * (v.sun.light[c] * lit + (v.sky[c] * 0.42 + v.sun.light[c] * 0.09) * high)) / Math.PI
            put(row, even, 1 + (look - 1) * plain)
            depth[row] = d
          }
        } else {
          const l = Math.hypot(gx / 20, gy / 20, 1),
            sunny = Math.max(0, ((gx / 20) * sx + (gy / 20) * sy + sz) / l),
            lit = t + v.z > shade(x, y) ? sunny : 0
          for (let c = 0; c < 3; c++) colour[c] = (LINEAR[skin[q + c]] * (v.sun.light[c] * lit + v.sky[c] * 0.8)) / Math.PI
          for (; row < h && slope[row] * d <= t; row++) put(row, d, 1)
        }
      }
      for (const t of near) {
        let e = a - t.a
        e -= Math.round(e / (2 * Math.PI)) * 2 * Math.PI
        const side = Math.sin(e) * t.d
        if (Math.cos(e) <= 0 || Math.abs(side) > t.r) continue
        const d = Math.max(1, Math.cos(e) * t.d - t.r * 0.35),
          width = Math.sqrt(1 - (side / t.r) ** 2),
          half = t.half * width,
          r0 = Math.max(0, Math.floor((Math.atan((t.mid - half) / d) / UP) * h)),
          r1 = Math.min(h - 1, Math.ceil((Math.atan((t.mid + half) / d) / UP) * h)),
          // the side towards the sun is brighter
          turned = 0.5 - 0.5 * (dx * ex + dy * ey) * width + (side / t.r) * 0.5 * (dy * ex - dx * ey)
        for (let r = r0; r <= r1; r++) {
          if (depth[r] < d) continue
          const z = (slope[r] * d - t.mid) / t.half,
            ragged = drift(i / 3.5, r / 3.5 + t.seed) * 0.65 + hash(i, r + t.seed) * 0.2
          if (z * z + (side / t.r) ** 2 > 1.05 - ragged * 0.5 || ragged > 0.74) continue
          const lit = Math.max(0, Math.min(1, 0.25 + 0.45 * z + 0.6 * turned)) * (0.45 + ragged)
          for (let c = 0; c < 3; c++) colour[c] = (LEAF[c] * (v.sun.light[c] * lit + v.sky[c] * (0.5 + 0.25 * z))) / Math.PI
          put(r, d, 1.5)
        }
        if (t.d < 45 && Math.abs(side) < 0.1 + t.half * 0.015) {
          for (let c = 0; c < 3; c++) colour[c] = (BARK[c] * (v.sun.light[c] * 0.2 + v.sky[c] * 0.6)) / Math.PI
          for (let r = 0; r < r0 + 1; r++) if (depth[r] > t.d) put(r, t.d, 1)
        }
      }
      // the sky: no colour of its own, only the one of what lies below it, so that edges do not get a dark rim
      for (let r = 0; r < h; r++) {
        if (depth[r] < 1e9) continue
        const o = (r * w + i) * 4
        for (let c = 0; c < 3; c++) out[o + c] = r ? out[o - w * 4 + c] : 90
        out[o + 3] = 0
      }
      // the texel a roof line runs through is only covered in part, or the line would climb in steps
      const at = (Math.atan(tall / off) / UP) * h,
        r = at > row ? row : row - 1
      if (r >= 0 && r < h && (depth[r] === 1e9 || depth[r] === Math.fround(off)))
        out[(r * w + i) * 4 + 3] = 255 * SOLID * Math.max(0, Math.min(1, at - r))
    }
  }
  /** Paints rows `from` to `to` of the ground seen from above: `n` × `n` texels of one square metre, the south-west corner first, the
   *  viewer's metre right of and above the middle. Alpha is 0 where a house stands or nothing is known, 128 in the shade, 255 in the sun. */
  function road(out: Uint8Array, n: number, from = 0, to = n) {
    let lit = suns.get(v.around)
    if (!lit) suns.set(v.around, (lit = new Uint8Array((3 * COLS) ** 2)))
    /** Share of the sunlight that reaches the open ground at x, y. */
    const sunAt = (x: number, y: number, ground: number) => {
      if (ground <= shade(x, y) - 0.2) return 0
      let share = 1
      for (const t of near) {
        // a crown's shadow lies as far away as the crown is high, stretched by the low sun
        const px = x - v.x - t.x + (ex * (t.mid + 1)) / steep,
          py = y - v.y - t.y + (ey * (t.mid + 1)) / steep,
          along = (px * ex + py * ey) / (t.r + (t.half * 0.5) / steep),
          across = (px * ey - py * ex) / t.r
        if (along * along + across * across < 0.75 + 0.4 * hash(Math.floor(x), Math.floor(y))) share *= 0.2
      }
      return share
    }
    for (let j = from; j < to; j++)
      for (let i = 0; i < n; i++) {
        const x = Math.floor(v.x) + i - n / 2 + 0.5,
          y = Math.floor(v.y) + j - n / 2 + 0.5,
          b = cell(x, y),
          s = spot,
          o = (j * n + i) * 4,
          bare = !!b && b.top[s] <= b.ground[s]
        if (!b || (!bare && (b.lo[s] - b.ground[s]) * STEP < 1.5)) {
          out[o + 3] = 0
          continue
        }
        const q = Math.floor(y) * 3 * COLS + Math.floor(x)
        if (!lit[q]) lit[q] = 1 + 254 * (bare ? sunAt(x, y, b.ground[s] * STEP) : 0)
        const share = (lit[q] - 1) / 254
        for (let k = 0; k < 3; k++) colour[k] = (LINEAR[b.floor[s * 3 + k]] * (v.sun.light[k] * sz * share + v.sky[k] * 0.8)) / Math.PI
        write(out, o, 1, 128 + 127 * share)
      }
  }
  return { panorama, road }
}
