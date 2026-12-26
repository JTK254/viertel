// Light that does not come straight from the sun: how much of the sky each spot sees, and what walls, roofs, ground and leaves throw back.
//
// The air of a block is filled with a grid of points, and each one looks in 64 directions through the columns of the block and its
// neighbours (kit/columns.ts). What it sees is kept as an average brightness and a main direction for red, green and blue.
// The game runs this in the background while you play (engine/light.ts); there is nothing to prepare and nothing to download.
//
// Following every single view would take seconds. Instead, one direction at a time, lines sweep over the whole block from far to near and
// remember what stands tall enough to be seen from where they are. All points on a line then find what they look at in that short list.
// Leaves and whatever hangs in the air (upper floors over an arcade, eaves) are a haze that thins out the light: `Haze`.
//
// Everything here is in map axes: x east, y north, z up, metres from the block's south-west corner.
import { COLS, OVER, PATCHES, STEP, type Columns } from './columns.ts'
import { SPECIES } from './species.ts'

/** Points per block side, layers, and the height of layer k above the land: h[0] + h[1] k + h[2] k². Close to the ground they lie close together. */
export type Grid = { side: number; layers: number; h: readonly [number, number, number] }
export const NEAR: Grid = { side: 100, layers: 12, h: [0.5, 1.05, 0.19] }
export const FAR: Grid = { side: 25, layers: 8, h: [1, 2, 0.6] }
/** Layers follow the land, smoothed over ten metres: this many heights per block side. */
export const BASES = 25
/** The brightest average that fits into a byte. */
export const BRIGHT = 2
export type Sun = {
  /** Towards the sun, length 1. */ dir: readonly number[]
  /** What a surface facing it receives. */ light: readonly number[]
}
/** The sky in a fixed set of directions, the second half opposite to the first. */
export type Sky = { n: number; dir: Float32Array; light: Float32Array; /** What level open ground receives. */ up: number[] }

/** Evenly spread directions in opposite pairs. */
export function directions(n: number): Float32Array {
  const d = new Float32Array(n * 3),
    h = n / 2
  for (let i = 0; i < h; i++) {
    const z = 1 - (i + 0.5) / h,
      r = Math.sqrt(1 - z * z),
      a = i * 2.39996323 + 0.4
    d.set([Math.cos(a) * r, Math.sin(a) * r, z], i * 3)
    d.set([-Math.cos(a) * r, -Math.sin(a) * r, -z], (i + h) * 3)
  }
  return d
}
/** Averages a sky over the solid angle around each direction. `look` gives the light from any direction above the horizon. */
export function skyOf(n: number, look: (x: number, y: number, z: number) => readonly number[]): Sky {
  const dir = directions(n),
    light = new Float32Array(n * 3),
    count = new Float32Array(n),
    up = [0, 0, 0],
    M = 4096
  for (let i = 0; i < M; i++) {
    const z = 1 - (i + 0.5) / M,
      r = Math.sqrt(1 - z * z),
      a = i * 2.39996323,
      x = Math.cos(a) * r,
      y = Math.sin(a) * r,
      l = look(x, y, z)
    let best = 0,
      bd = -2
    for (let k = 0; k < n / 2; k++) {
      const q = x * dir[k * 3] + y * dir[k * 3 + 1] + z * dir[k * 3 + 2]
      if (q > bd) {
        bd = q
        best = k
      }
    }
    count[best]++
    for (let c = 0; c < 3; c++) {
      light[best * 3 + c] += l[c]
      up[c] += (l[c] * z * 2 * Math.PI) / M
    }
  }
  for (let k = 0; k < n / 2; k++) for (let c = 0; c < 3; c++) light[k * 3 + c] /= count[k] || 1
  return { n, dir, light, up }
}

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2),
  /** How strongly leaves thin out the light, per metre: less than their number says, because real crowns have gaps. And their colour. */ LEAF = 0.12,
  LEAF_COLOUR = [0.13, 0.2, 0.055],
  /** The same for things that hang in the air. */ HANGING = 2.2,
  /** Open land beyond everything that is known. */ OPEN_LAND = [0.13, 0.13, 0.1],
  /** Cells of the wide level: five metres, over the block and its eight neighbours. */ WIDE = 5,
  /** Points of the first, rough round, which gives the second bounce: layers above the ground. */ ROUGH = [0.7, 2.8, 5.9, 10, 15.1, 21.2]

/** The world as light sees it: one level of cells for the block with a rim around it, and a wide one for everything farther away. */
type Level = {
  /** Edge of one cell, cells per side, where the first one begins, and its number in the common arrays. */ c: number
  W: number
  off: number
  id: number
}
/** Haze has the points of the finished grid, plus the rim. */
type Haze = {
  gap: number
  M: number
  off: number
  h: Float32Array
  /** 0 to 63, as in the table of what a direction lets through. */ thick: Uint8Array
  /** Its colour: leaves, the walls of what hangs there, or some of both. */ tint: Float32Array
  /** Inside something solid, where every view ends. */ shut: Uint8Array
  glow: Float32Array
  /** Share of the sun that gets here through leaves. */ sun: Float32Array
  any: boolean
}
export type Around = {
  /** The block and its neighbours, row by row from the south-west: nine in all, the block itself is number 4. Missing ones are open land. */
  columns: (Columns | null | undefined)[]
  /** Trees of the same nine as in BlockOut.inst.trees. */ trees: (ArrayLike<number> | null | undefined)[]
}
export type Points = {
  gap: number
  from: number
  side: number
  h: ArrayLike<number>
  /** Layers follow the smoothed land instead of the ground itself. */ smooth: boolean
}

/** Puts houses that lean over a border into the block they lean into. */
export function joined(columns: Around['columns']): Around['columns'] {
  const out = columns.slice()
  columns.forEach((from, n) => {
    if (!from) return
    for (let q = 0; q < from.over.length; q += 4) {
      const x = from.over[q] - OVER,
        y = from.over[q + 1] - OVER,
        bx = (n % 3) + Math.floor(x / COLS),
        by = Math.floor(n / 3) + Math.floor(y / COLS),
        m = by * 3 + bx
      if (bx < 0 || by < 0 || bx > 2 || by > 2 || !columns[m]) continue
      let to = out[m]!
      if (to === columns[m]) to = out[m] = { ...to, lo: to.lo.slice(), top: to.top.slice(), roof: to.roof.slice(), wall: to.wall.slice() }
      const u = x - Math.floor(x / COLS) * COLS,
        v = y - Math.floor(y / COLS) * COLS,
        k = v * COLS + u
      if (to.top[k] >= from.over[q + 3]) continue
      to.lo[k] = to.top[k] > to.ground[k] ? Math.min(to.lo[k], from.over[q + 2]) : from.over[q + 2]
      to.top[k] = from.over[q + 3]
      const patch = (x: number, y: number) =>
          (Math.floor((Math.min(COLS - 1, Math.max(0, y)) * PATCHES) / COLS) * PATCHES +
            Math.floor((Math.min(COLS - 1, Math.max(0, x)) * PATCHES) / COLS)) *
          3,
        a = patch(x, y),
        b = patch(u, v)
      for (let c = 0; c < 3; c++) {
        to.roof[b + c] = from.roof[a + c]
        to.wall[b + c] = from.wall[a + c]
      }
    }
  })
  return out
}
export function airOf(around: Around, first: Sky, sun: Sun, q: Grid) {
  const o: Around = { columns: joined(around.columns), trees: around.trees },
    fine = q.side > 50,
    c = fine ? 1 : WIDE,
    rim = fine ? 30 : 100,
    main: Level = { c, W: (COLS + 2 * rim) / c, off: -rim, id: 0 },
    wide: Level = { c: WIDE, W: (3 * COLS) / WIDE, off: -COLS, id: main.W ** 2 },
    levels = [main, wide],
    N = main.W ** 2 + wide.W ** 2,
    own = o.columns[4]!,
    home = (own.ground[0] + own.ground[COLS * COLS - 1]) * 0.5 * STEP,
    f = (k = 1) => new Float32Array(N * k),
    ground = f(),
    /** Top of what stands on the ground, or the ground itself. */ top = f(),
    /** What hangs above it, from … to. */ hangLo = f().fill(1e9),
    hangHi = f().fill(-1e9),
    leafLo = f().fill(1e9),
    leafHi = f().fill(-1e9),
    floor = f(3),
    roof = f(3),
    wall = f(3),
    /** The sun is blocked up to this height. */ shade = f().fill(-1e9),
    fromTop = f(3),
    /** Walls: number in the list of walls, or -1; the way they face; the cell in front of them. */ edge = new Int32Array(N).fill(-1),
    face: number[] = [],
    front: number[] = []
  const [sx, sy, sz] = sun.dir,
    flat = Math.hypot(sx, sy),
    clampCell = (l: Level, v: number) => Math.min(l.W - 1, Math.max(0, Math.floor((v - l.off) / l.c)))

  // ---- what stands where
  for (const l of levels)
    for (let bj = 0; bj < 3; bj++)
      for (let bi = 0; bi < 3; bi++) {
        const b = o.columns[bj * 3 + bi],
          x0 = (bi - 1) * COLS,
          y0 = (bj - 1) * COLS,
          [i0, i1, j0, j1] = [x0, x0 + COLS, y0, y0 + COLS].map(v => Math.min(l.W, Math.max(0, (v - l.off) / l.c)))
        for (let j = j0; j < j1; j++)
          for (let i = i0; i < i1; i++) {
            const k = l.id + j * l.W + i,
              x = i * l.c + l.off - x0,
              y = j * l.c + l.off - y0
            if (!b) {
              ground[k] = top[k] = home
              for (let v = 0; v < 3; v++) floor[k * 3 + v] = roof[k * 3 + v] = wall[k * 3 + v] = OPEN_LAND[v]
              continue
            }
            let g = 0,
              t = 0,
              solid = 0,
              hang = 0,
              lo = 0,
              hi = 0,
              r = 0,
              gr = 0,
              bl = 0
            for (let v = 0; v < l.c; v++)
              for (let u = 0; u < l.c; u++) {
                const s = (y + v) * COLS + x + u
                g += b.ground[s]
                r += LINEAR[b.floor[s * 3]]
                gr += LINEAR[b.floor[s * 3 + 1]]
                bl += LINEAR[b.floor[s * 3 + 2]]
                if (b.top[s] <= b.ground[s]) continue
                if (b.lo[s] * STEP > b.ground[s] * STEP + 1.5) {
                  hang++
                  lo += b.lo[s]
                  hi += b.top[s]
                } else {
                  solid++
                  t += b.top[s]
                }
              }
            const a = l.c * l.c,
              p = (Math.floor(((y + (l.c >> 1)) * PATCHES) / COLS) * PATCHES + Math.floor(((x + (l.c >> 1)) * PATCHES) / COLS)) * 3
            ground[k] = (g / a) * STEP
            top[k] = solid * 2 > a ? (t / solid) * STEP : ground[k]
            if (hang * 2 > a) {
              hangLo[k] = (lo / hang) * STEP
              hangHi[k] = (hi / hang) * STEP
            }
            floor[k * 3] = r / a
            floor[k * 3 + 1] = gr / a
            floor[k * 3 + 2] = bl / a
            for (let v = 0; v < 3; v++) {
              roof[k * 3 + v] = LINEAR[b.roof[p + v]]
              wall[k * 3 + v] = LINEAR[b.wall[p + v]]
            }
          }
      }
  for (const l of levels)
    for (let n = 0; n < 9; n++) {
      const t = o.trees[n]
      if (!t) continue
      const x0 = ((n % 3) - 1) * COLS - l.off,
        y0 = (Math.floor(n / 3) - 1) * COLS - l.off
      for (let i = 0; i < t.length; i += 7) {
        const x = (t[i] + x0) / l.c,
          y = (t[i + 1] + y0) / l.c,
          z = t[i + 2],
          h = t[i + 3],
          r = Math.max(t[i + 4] / l.c, 0.6),
          kind = SPECIES[t[i + 5]],
          bole = kind === 'shrub' || kind === 'yew' || kind === 'conifer' ? 0.05 : 0.18,
          mid = z + h * (bole + (1 - bole) * 0.42)
        for (let v = Math.max(0, Math.ceil(y - r - 0.5)); v <= Math.min(l.W - 1, Math.floor(y + r - 0.5)); v++)
          for (let u = Math.max(0, Math.ceil(x - r - 0.5)); u <= Math.min(l.W - 1, Math.floor(x + r - 0.5)); u++) {
            const d = ((u + 0.5 - x) ** 2 + (v + 0.5 - y) ** 2) / (r * r)
            if (d >= 1) continue
            const w = Math.sqrt(1 - d),
              k = l.id + v * l.W + u
            leafHi[k] = Math.max(leafHi[k], mid + (z + h - mid) * w)
            leafLo[k] = Math.min(leafLo[k], mid - (mid - z - h * bole) * w)
          }
      }
    }
  // farther away, trees and hanging things are as good as solid
  for (let k = wide.id; k < N; k++) {
    if (leafHi[k] > top[k] + 1) {
      top[k] = leafHi[k] - (leafHi[k] - Math.max(leafLo[k], top[k])) * 0.2
      for (let v = 0; v < 3; v++) roof[k * 3 + v] = wall[k * 3 + v] = LEAF_COLOUR[v] * 0.8
    } else if (hangHi[k] > top[k]) top[k] = hangHi[k]
  }
  let highest = -1e9
  for (let k = 0; k < N; k++) highest = Math.max(highest, top[k])
  // walls: solid cells with something lower beside them
  for (const l of levels)
    for (let j = 1; j < l.W - 1; j++)
      for (let i = 1; i < l.W - 1; i++) {
        const k = l.id + j * l.W + i,
          t = top[k]
        if (t < ground[k] + 0.3) continue
        const drop = (o: number) => Math.min(8, Math.max(0, t - top[k + o])),
          e = drop(1),
          w = drop(-1),
          n = drop(l.W),
          s = drop(-l.W)
        if (e + w + n + s < 0.3) continue
        let x = e - w + 0.5 * (drop(1 + l.W) + drop(1 - l.W) - drop(-1 + l.W) - drop(-1 - l.W)),
          y = n - s + 0.5 * (drop(1 + l.W) + drop(-1 + l.W) - drop(1 - l.W) - drop(-1 - l.W))
        const q = Math.hypot(x, y)
        x = q > 0.1 ? x / q : 0
        y = q > 0.1 ? y / q : 0
        edge[k] = face.length / 2
        face.push(x, y)
        // step out until nothing solid is in the way
        let a = k
        for (let r = 1; r < 3 && top[a] > ground[a] + 0.3; r++)
          a = l.id + Math.min(l.W - 1, Math.max(0, Math.round(j + y * r))) * l.W + Math.min(l.W - 1, Math.max(0, Math.round(i + x * r)))
        front.push(a)
      }

  // ---- the land under the grid, smoothed over ten metres and reaching one point beyond the block on every side
  const land = new Float32Array((BASES + 2) ** 2),
    ten = COLS / BASES
  for (let j = 0; j < BASES + 2; j++)
    for (let i = 0; i < BASES + 2; i++) {
      const u = ((i - 1) * ten - wide.off) / WIDE,
        v = ((j - 1) * ten - wide.off) / WIDE
      let s = 0
      for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) s += ground[wide.id + (v + b) * wide.W + u + a]
      land[j * (BASES + 2) + i] = s / 4
    }
  const landAt = (x: number, y: number) => {
    const u = Math.min(BASES + 0.999, Math.max(0, x / ten + 0.5)),
      v = Math.min(BASES + 0.999, Math.max(0, y / ten + 0.5)),
      i = Math.floor(u),
      j = Math.floor(v),
      f = u - i,
      g = v - j,
      k = j * (BASES + 2) + i
    return (land[k] * (1 - f) + land[k + 1] * f) * (1 - g) + (land[k + BASES + 2] * (1 - f) + land[k + BASES + 3] * f) * g
  }

  // ---- leaves and hanging things
  const heights = Float32Array.from({ length: q.layers }, (_, k) => q.h[0] + q.h[1] * k + q.h[2] * k * k),
    K = q.layers,
    haze: Haze = (() => {
      const gap = COLS / q.side,
        M = Math.round((COLS + 2 * rim) / gap),
        sum = new Float32Array(M * M * K),
        /** The part of it that hangs, and the colour of that. */ held = new Float32Array(M * M * K),
        tone = new Float32Array(M * M * 3),
        weight = new Float32Array(M * M),
        count = new Float32Array(M * M),
        z: Haze = {
          gap,
          M,
          off: -rim,
          h: heights,
          thick: new Uint8Array(M * M * K),
          tint: new Float32Array(M * M * K * 3),
          shut: new Uint8Array(M * M * K),
          glow: new Float32Array(M * M * K * 3),
          sun: new Float32Array(M * M * K).fill(1),
          any: false,
        }
      for (let j = 0; j < main.W; j++)
        for (let i = 0; i < main.W; i++) {
          const k = j * main.W + i,
            at = Math.min(M - 1, Math.floor(((j + 0.5) * c) / gap)) * M + Math.min(M - 1, Math.floor(((i + 0.5) * c) / gap))
          count[at]++
          if (leafHi[k] < -1e8 && hangHi[k] < -1e8 && top[k] <= ground[k]) continue
          const b = landAt((i + 0.5) * c - rim, (j + 0.5) * c - rim)
          for (let n = 0; n < K; n++) {
            const lo = b + (n ? (heights[n - 1] + heights[n]) / 2 : heights[0] - 0.5),
              hi = b + (n < K - 1 ? (heights[n + 1] + heights[n]) / 2 : heights[n] + 3),
              part = (a: number, b: number) => Math.max(0, Math.min(hi, b) - Math.max(lo, a)) / (hi - lo)
            const hangs = (HANGING / LEAF) * part(hangLo[k], hangHi[k])
            sum[at * K + n] += part(leafLo[k], leafHi[k]) + hangs
            if (hangs) {
              held[at * K + n] += hangs
              weight[at] += hangs
              for (let v = 0; v < 3; v++) tone[at * 3 + v] += hangs * wall[k * 3 + v]
            }
            if (top[k] > b + heights[n]) z.shut[at * K + n]++
          }
        }
      for (let p = 0; p < M * M; p++)
        for (let n = 0; n < K; n++) {
          const v = sum[p * K + n] / count[p]
          z.shut[p * K + n] = +(z.shut[p * K + n] * 2 > count[p])
          z.thick[p * K + n] = v ? Math.min(63, Math.max(1, Math.round(v * 16))) : 0
          if (!v) continue
          z.any = true
          const share = held[p * K + n] / sum[p * K + n]
          for (let c = 0; c < 3; c++)
            z.tint[(p * K + n) * 3 + c] = LEAF_COLOUR[c] * (1 - share) + (share ? (tone[p * 3 + c] / weight[p]) * 0.7 * share : 0)
        }
      return z
    })(),
    /** Number of the layer nearest to a height above the land, in half metres. */ layerFor = Uint8Array.from({ length: 200 }, (_, i) => {
      let n = 0
      while (n < K - 1 && (heights[n] + heights[n + 1]) / 2 < i / 2) n++
      return n
    }),
    layerAt = (h: number) => layerFor[Math.min(199, Math.max(0, (h * 2) | 0))],
    cellOf = (x: number, y: number) =>
      Math.min(haze.M - 1, Math.max(0, Math.floor((y - haze.off) / haze.gap))) * haze.M +
      Math.min(haze.M - 1, Math.max(0, Math.floor((x - haze.off) / haze.gap)))

  /** For lines in one direction: which axis they follow, how far they shift sideways, and how much way one step is. */
  const lines = (dx: number, dy: number, W: number, c: number) => {
    const l = Math.max(1e-4, Math.hypot(dx, dy)),
      ux = dx / l,
      uy = dy / l,
      major = Math.abs(ux) >= Math.abs(uy),
      a = major ? ux : uy,
      b = major ? uy : ux,
      e = a >= 0 ? 1 : -1,
      side = Int32Array.from({ length: W + 1 }, (_, n) => Math.round((b / Math.abs(a || 1)) * n))
    return { ux, uy, major, e, way: c / Math.max(0.5, Math.abs(a)), side }
  }
  const through = new Float32Array(haze.M * haze.M * K).fill(1),
    added = new Float32Array(haze.M * haze.M * K * 3),
    pass = new Float32Array(64)
  /** Fills `through` and `added` for one direction: how much of the light behind the haze gets here, and what the haze adds. */
  function drift(dx: number, dy: number, dz: number, colour: boolean) {
    const { M, thick, shut, glow } = haze,
      l = lines(dx, dy, M, haze.gap),
      rise = (dz / Math.max(1e-4, Math.hypot(dx, dy))) * l.way,
      long = Math.hypot(l.way, rise)
    // steep views leave their cell at the top or bottom: then the way through one layer counts
    for (let i = 0; i < 64; i++) pass[i] = Math.exp((-LEAF * long * i) / 16)
    const k0 = new Int32Array(K),
      part = new Float32Array(K)
    for (let k = 0; k < K; k++) {
      const h = heights[k] + rise
      let n = 0
      while (n < K && heights[n] <= h) n++
      k0[k] = n - 1 // -1: below the lowest layer, K - 1: above the highest
      part[k] = n > 0 && n < K ? (h - heights[n - 1]) / (heights[n] - heights[n - 1]) : 0
    }
    const steps = Math.max(1, Math.min(6, Math.ceil(Math.abs(rise) / 5)))
    for (let n = M - 1; n >= 0; n--) {
      const X = l.e > 0 ? n : M - 1 - n,
        shift = l.side[n + 1] - l.side[n]
      for (let Y = 0; Y < M; Y++) {
        const at = (l.major ? Y * M + X : X * M + Y) * K,
          Y1 = Y + shift,
          inside = n + 1 < M && Y1 >= 0 && Y1 < M,
          next = inside ? (l.major ? Y1 * M + X + l.e : (X + l.e) * M + Y1) * K : 0
        for (let k = 0; k < K; k++) {
          const p = at + k
          if (shut[p]) {
            through[p] = 1
            added[p * 3] = added[p * 3 + 1] = added[p * 3 + 2] = 0
            continue
          }
          let T = 1,
            r = 0,
            g = 0,
            b = 0,
            m = thick[p]
          const a = k0[k]
          if (a >= 0 && a < K - 1) {
            if (inside) {
              const f = part[k],
                u = next + a,
                v = u + 1
              T = through[u] * (1 - f) + through[v] * f
              if (colour) {
                r = added[u * 3] * (1 - f) + added[v * 3] * f
                g = added[u * 3 + 1] * (1 - f) + added[v * 3 + 1] * f
                b = added[u * 3 + 2] * (1 - f) + added[v * 3 + 2] * f
              }
              m = (m + (f > 0.5 ? thick[v] : thick[u])) >> 1
            }
          }
          if (steps > 1 || a !== k) {
            // average over the layers in between
            const to = Math.max(0, Math.min(K - 1, a)),
              s = to >= k ? 1 : -1
            let sum = thick[p],
              c = 1
            for (let j = k + s; j !== to + s && j >= 0 && j < K; j += s) {
              sum += thick[at + j]
              c++
            }
            // the part of the way that lies within the known layers
            const h = Math.min(1, Math.abs((s > 0 ? heights[K - 1] : 0) - heights[k]) / Math.max(0.01, Math.abs(rise)))
            m = ((sum / c) * h + 0.5) | 0
          }
          if (m) {
            const y = pass[m],
              w = 1 - y
            T *= y
            if (colour) {
              r = r * y + glow[p * 3] * w
              g = g * y + glow[p * 3 + 1] * w
              b = b * y + glow[p * 3 + 2] * w
            }
          }
          through[p] = T
          if (colour) {
            added[p * 3] = r
            added[p * 3 + 1] = g
            added[p * 3 + 2] = b
          }
        }
      }
    }
  }

  // ---- the sun
  for (const l of levels) {
    const { W, id } = l,
      s = lines(sx, sy, W, l.c),
      fall = (sz / flat) * s.way
    for (let n = W - 2; n >= 0; n--) {
      const X = s.e > 0 ? n : W - 1 - n,
        shift = s.side[n + 1] - s.side[n]
      for (let Y = 0; Y < W; Y++) {
        const Y1 = Y + shift
        if (Y1 < 0 || Y1 >= W) continue
        const k = id + (s.major ? Y * W + X : X * W + Y),
          a = id + (s.major ? Y1 * W + X + s.e : (X + s.e) * W + Y1)
        shade[k] = Math.max(shade[a] - fall, top[a] > ground[a] + 0.01 ? top[a] - fall / 2 : -1e9)
      }
    }
  }
  if (haze.any) {
    drift(sx, sy, sz, false)
    haze.sun.set(through)
  }

  // ---- what every surface sends back, once it is known how much it gets
  const rough: Points = { gap: fine ? 5 : 10, from: -rim, side: (COLS + 2 * rim) / (fine ? 5 : 10), h: ROUGH, smooth: false }
  let again: Float32Array | null = null
  const wallGlow = new Float32Array((face.length / 2) * K * 3),
    /** Mean light around a spot, or on a surface that faces (x, y, z), over π. */ near = (
      px: number,
      py: number,
      h: number,
      v: number,
      x: number,
      y: number,
      z: number,
    ) => {
      if (!again) return ((sky0[v] * 0.5) / Math.PI) * (z > 0.5 ? 1 : 0.8)
      const S = rough.side,
        i = Math.min(S - 1, Math.max(0, Math.floor((px - rough.from) / rough.gap))),
        j = Math.min(S - 1, Math.max(0, Math.floor((py - rough.from) / rough.gap))),
        k = h < 1.75 ? 0 : h < 4.3 ? 1 : h < 8 ? 2 : h < 12.5 ? 3 : h < 18 ? 4 : 5,
        q = ((k * S + j) * S + i) * 12 + v * 4
      return Math.max(0.15 * again[q], again[q] + 2 * (again[q + 1] * x + again[q + 2] * y + again[q + 3] * z))
    },
    sky0 = first.up
  function glow() {
    for (const l of levels)
      for (let j = 0; j < l.W; j++)
        for (let i = 0; i < l.W; i++) {
          const k = l.id + j * l.W + i,
            x = (i + 0.5) * l.c + l.off,
            y = (j + 0.5) * l.c + l.off,
            g = ground[k],
            t = top[k],
            solid = t > g + 0.01,
            from = solid ? roof : floor,
            cell = l === main ? cellOf(x, y) * K : -1,
            leaves = cell < 0 ? 1 : haze.sun[cell + layerAt(t - landAt(x, y))],
            lit = t > shade[k] - 0.05 ? (sz * leaves) / Math.PI : 0
          for (let v = 0; v < 3; v++)
            fromTop[k * 3 + v] = from[k * 3 + v] * (sun.light[v] * lit + near(x, y, t - g + (solid ? 1 : 0), v, 0, 0, 1))
          const e = edge[k]
          if (e < 0) continue
          const nx = face[e * 2],
            ny = face[e * 2 + 1],
            a = front[e] - l.id,
            ax = ((a % l.W) + 0.5) * l.c + l.off,
            ay = (Math.floor(a / l.W) + 0.5) * l.c + l.off,
            to = Math.max(0, nx * sx + ny * sy) / Math.PI,
            b = landAt(x, y),
            c0 = l === main ? cellOf(ax, ay) * K : -1
          for (let n = 0; n < K; n++) {
            const z = b + heights[n],
              s = to && z > shade[a + l.id] ? to * (c0 < 0 ? 1 : haze.sun[c0 + n]) : 0
            for (let v = 0; v < 3; v++)
              wallGlow[(e * K + n) * 3 + v] = wall[k * 3 + v] * (sun.light[v] * s + near(ax, ay, Math.max(0, z - g), v, nx, ny, 0))
          }
        }
    if (haze.any)
      for (let j = 0; j < haze.M; j++)
        for (let i = 0; i < haze.M; i++) {
          const x = (i + 0.5) * haze.gap + haze.off,
            y = (j + 0.5) * haze.gap + haze.off,
            k = clampCell(main, y) * main.W + clampCell(main, x),
            b = landAt(x, y)
          for (let n = 0; n < K; n++) {
            const p = (j * haze.M + i) * K + n
            if (!haze.thick[p]) continue
            const s = b + heights[n] > shade[k] ? (haze.sun[p] * 0.6) / Math.PI : 0
            for (let v = 0; v < 3; v++)
              haze.glow[p * 3 + v] = haze.tint[p * 3 + v] * (sun.light[v] * s + near(x, y, heights[n], v, 0, 0, 0))
          }
        }
  }

  const inside = (x: number, y: number, z: number) => {
    const i = Math.floor((x - main.off) / c),
      j = Math.floor((y - main.off) / c)
    if (i < 0 || j < 0 || i >= main.W || j >= main.W) return true
    const k = j * main.W + i
    return z < top[k] || z < ground[k] || (z > hangLo[k] && z < hangHi[k])
  }
  const spot = [0, 0, 0]
  /** Points in a wall or a house look out from the nearest spot in the open. Returns false deep inside. */
  function free(x: number, y: number, z: number, reach: number) {
    spot[0] = x
    spot[1] = y
    spot[2] = z
    if (!inside(x, y, z)) return true
    for (let r = c; r <= reach; r += c * 0.7)
      for (let a = 0; a < 12; a++) {
        const u = x + Math.cos(a * 0.5236) * r,
          v = y + Math.sin(a * 0.5236) * r
        if (inside(u, v, z)) continue
        spot[0] = u
        spot[1] = v
        return true
      }
    const k = clampCell(main, y) * main.W + clampCell(main, x)
    if (top[k] + 0.3 - z > reach || top[k] < z) return false
    spot[2] = top[k] + 0.3
    return true
  }

  /** Looks around from every point: average brightness, then its lean towards east, north and up, for red, green and blue. */
  function look(p: Points, sky: Sky): Float32Array {
    const { side, gap } = p,
      L = p.h.length,
      out = new Float32Array(side * side * L * 12),
      W = main.W,
      // the points in each cell, lowest first
      head = new Int32Array(W * W).fill(-1),
      next = new Int32Array(side * side * L),
      zs = new Float32Array(side * side * L),
      air = new Int32Array(side * side * L)
    for (let k = L - 1; k >= 0; k--)
      for (let j = 0; j < side; j++)
        for (let i = 0; i < side; i++) {
          const x = p.from + (i + 0.5) * gap,
            y = p.from + (j + 0.5) * gap,
            base = p.smooth ? landAt(x, y) : ground[clampCell(main, y) * W + clampCell(main, x)]
          if (!free(x, y, base + p.h[k], Math.max(gap * 1.6, k ? (p.h[k] - p.h[k - 1]) * 1.3 : 0))) continue
          const n = (k * side + j) * side + i,
            q = clampCell(main, spot[1]) * W + clampCell(main, spot[0])
          zs[n] = spot[2]
          air[n] = cellOf(spot[0], spot[1]) * K + layerAt(spot[2] - landAt(spot[0], spot[1]))
          // relocated points may come out of order
          let a = -1,
            b = head[q]
          while (b >= 0 && zs[b] < spot[2]) {
            a = b
            b = next[b]
          }
          next[n] = b
          if (a < 0) head[q] = n
          else next[a] = n
        }
    const key = new Float32Array(1200),
      who = new Int32Array(1200),
      door = new Float32Array(1200),
      land0 = OPEN_LAND.map((c, i) => (c * (sun.light[i] * sz + sky.up[i])) / Math.PI)
    for (let d = 0; d < sky.n; d++) {
      const dx = sky.dir[d * 3],
        dy = sky.dir[d * 3 + 1],
        dz = sky.dir[d * 3 + 2],
        s = dz / Math.max(1e-4, Math.hypot(dx, dy)),
        l = lines(dx, dy, W, c),
        o = lines(dx, dy, wide.W, WIDE),
        half = l.way / 2,
        far = Math.abs(s) < 1.1,
        end = dz > 0 ? [sky.light[d * 3], sky.light[d * 3 + 1], sky.light[d * 3 + 2]] : land0
      if (haze.any) drift(dx, dy, dz, true)
      const most = Math.max(l.side[W - 1], 0),
        least = Math.min(l.side[W - 1], 0)
      for (let b = -most; b < W - least; b++) {
        let n1 = W - 1
        while (n1 >= 0 && (b + l.side[n1] < 0 || b + l.side[n1] >= W)) n1--
        let sp = 0
        if (far && n1 >= 0) {
          // beyond the rim: the wide level, from its edge inwards
          const X = l.e > 0 ? n1 : W - 1 - n1,
            Y = b + l.side[n1],
            a0 = ((X + 0.5) * c + main.off - wide.off) / WIDE,
            b0 = ((Y + 0.5) * c + main.off - wide.off) / WIDE,
            sa = l.major ? l.ux : l.uy,
            sb = l.major ? l.uy : l.ux,
            start = n1 * l.way + half
          let m = 0
          for (;;) {
            const w = (half + (m + 0.5) * o.way) / WIDE,
              u = a0 + sa * w,
              v = b0 + sb * w
            if (u < 0 || v < 0 || u >= wide.W || v >= wide.W) break
            m++
          }
          for (m--; m >= 0; m--) {
            const w = (half + (m + 0.5) * o.way) / WIDE,
              u = Math.floor(a0 + sa * w),
              v = Math.floor(b0 + sb * w),
              k = wide.id + (l.major ? v * wide.W + u : u * wide.W + v),
              at = start + m * o.way,
              y = top[k] - s * (s >= 0 ? at : at + o.way)
            while (sp && key[sp - 1] <= y) sp--
            key[sp] = y
            who[sp] = k
            door[sp++] = at
          }
        }
        for (let n = n1; n >= 0; n--) {
          const Y = b + l.side[n]
          if (Y < 0 || Y >= W) break
          const X = l.e > 0 ? n : W - 1 - n,
            k = l.major ? Y * W + X : X * W + Y,
            at = n * l.way
          if (head[k] >= 0) {
            let j = sp - 1
            for (let e = head[k]; e >= 0; e = next[e]) {
              const z = zs[e],
                y = z - s * at
              // the nearest thing that reaches into the view: keys grow with distance
              if (j > 24 && key[j - 16] <= y) {
                let a = 0,
                  c = j - 16 // key[c] <= y
                while (a < c) {
                  const m = (a + c) >> 1
                  if (key[m] <= y) c = m
                  else a = m + 1
                }
                j = a - 1
              } else while (j >= 0 && key[j] <= y) j--
              let r: number, g: number, bl: number
              if (j < 0) {
                r = end[0]
                g = end[1]
                bl = end[2]
              } else {
                const q = who[j],
                  h = z + s * (door[j] - at),
                  w = edge[q]
                if (w >= 0 && h < top[q] - 0.05) {
                  const m = (w * K + layerAt(h - ground[q])) * 3
                  r = wallGlow[m]
                  g = wallGlow[m + 1]
                  bl = wallGlow[m + 2]
                } else {
                  r = fromTop[q * 3]
                  g = fromTop[q * 3 + 1]
                  bl = fromTop[q * 3 + 2]
                }
              }
              if (haze.any) {
                const p = air[e],
                  t = through[p]
                r = r * t + added[p * 3]
                g = g * t + added[p * 3 + 1]
                bl = bl * t + added[p * 3 + 2]
              }
              const v = e * 12
              out[v] += r
              out[v + 1] += r * dx
              out[v + 2] += r * dy
              out[v + 3] += r * dz
              out[v + 4] += g
              out[v + 5] += g * dx
              out[v + 6] += g * dy
              out[v + 7] += g * dz
              out[v + 8] += bl
              out[v + 9] += bl * dx
              out[v + 10] += bl * dy
              out[v + 11] += bl * dz
            }
          }
          const door0 = at - half,
            y = top[k] - s * (s >= 0 ? door0 : at + half)
          while (sp && key[sp - 1] <= y) sp--
          key[sp] = y
          who[sp] = k
          door[sp++] = door0
        }
      }
    }
    for (let v = 0; v < out.length; v++) out[v] /= sky.n
    return out
  }
  glow()
  again = look(rough, first)
  glow()

  return {
    look,
    /** What is known about one spot, for tests: ground, top, share of the sun on it. */
    spot: (x: number, y: number) => {
      const k = clampCell(main, y) * main.W + clampCell(main, x)
      return { ground: ground[k], top: top[k], lit: top[k] > shade[k] - 0.05 ? haze.sun[cellOf(x, y) * K] : 0 }
    },
    /** The land under the grid, without the rim. */
    base(): Float32Array {
      const o = new Float32Array(BASES * BASES)
      for (let j = 0; j < BASES; j++) for (let i = 0; i < BASES; i++) o[j * BASES + i] = land[(j + 1) * (BASES + 2) + i + 1]
      return o
    },
    /** The whole grid in bytes: first all layers of red, then green, then blue; four bytes a point. */
    grid(sky: Sky): Uint8Array {
      return bytes(look({ gap: COLS / q.side, from: 0, side: q.side, h: heights, smooth: true }, sky))
    },
  }
}
/** Brightness as a square root, because dark differences count more; the lean as a share of it. */
function bytes(v: Float32Array): Uint8Array {
  const N = v.length / 12,
    out = new Uint8Array(v.length)
  for (let p = 0; p < N; p++)
    for (let c = 0; c < 3; c++) {
      const i = p * 12 + c * 4,
        m = v[i],
        at = (c * N + p) * 4,
        w = m > 1e-6 ? 127.5 / m : 0
      out[at] = Math.min(255, Math.sqrt(m / BRIGHT) * 255 + 0.5)
      out[at + 1] = 128 + v[i + 1] * w
      out[at + 2] = 128 + v[i + 2] * w
      out[at + 3] = 128 + v[i + 3] * w
    }
  return out
}
/** Light above open land, in the same twelve numbers. */
export function openAir(sky: Sky, sun: Sun): Float32Array {
  const out = new Float32Array(12)
  for (let i = 0; i < sky.n; i++)
    for (let c = 0; c < 3; c++) {
      const up = sky.dir[i * 3 + 2] > 0,
        v = (up ? sky.light[i * 3 + c] : (OPEN_LAND[c] * (sun.light[c] * sun.dir[2] + sky.up[c])) / Math.PI) / sky.n
      out[c * 4] += v
      for (let a = 0; a < 3; a++) out[c * 4 + 1 + a] += v * sky.dir[i * 3 + a]
    }
  for (let c = 0; c < 3; c++) for (let a = 1; a < 4; a++) out[c * 4 + a] /= out[c * 4]
  return out
}
/** Light that a surface facing (x, y, z) receives, over π: the shader in engine/light.ts does the same. */
export function onSurface(v: ArrayLike<number>, x: number, y: number, z: number): number[] {
  return [0, 4, 8].map(c => {
    const m = v[c],
      l = Math.hypot(v[c + 1], v[c + 2], v[c + 3]) / (m || 1),
      q = l > 1e-5 ? 0.5 + (0.5 * (v[c + 1] * x + v[c + 2] * y + v[c + 3] * z)) / (l * m) : 0.5,
      p = 1 + 2 * l,
      a = (1 - l) / (1 + l)
    return m * (a + (1 - a) * (p + 1) * q ** p)
  })
}
