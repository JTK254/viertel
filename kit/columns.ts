// What light meets on its way through a block, boiled down to one column per square metre: the ground, the solid thing standing or hanging
// above it, and their colours. kit/light.ts sends its rays through these columns instead of through a million triangles.
import type { Panes } from './glass.ts'
import type { Mesh } from './mesh.ts'

/** Columns per block side, one metre each. */
export const COLS = 250
/** Roof and wall colours are averages over squares of 2.5 m, this many per block side. */
export const PATCHES = 100
/** Houses stand in one block but lean over its border, some by 50 m. They are followed this far. */
export const OVER = 60
/** Heights are whole steps of 5 cm above sea level, so 16 bits reach 3,276 m. */
export const STEP = 0.05
export type Columns = {
  ground: Uint16Array
  /** The solid part: from here … */ lo: Uint16Array
  /** … up to here. Both equal the ground where nothing stands. */ top: Uint16Array
  /** Colours as in the mesh, three bytes each. */ floor: Uint8Array
  roof: Uint8Array
  wall: Uint8Array
  /** Solid columns beyond the border, four numbers each: x and y plus OVER, from, up to. */ over: Uint16Array
}
/** Anything lower counts as ground: kerbs, steps, flower beds. */
const LOW = 0.35
/** Anything thinner lets the light by: signs, lamp arms, balcony slabs. */
const THIN = 0.3
const GLASS = [66, 69, 72]
/** Lines run a hair beside the middle of their column: exactly on the seam of two triangles they would meet both. */
const HAIR = [0.50137, 0.50071]

export function columnsOf(m: Mesh, panes: Panes, ground: (x: number, y: number) => number): Columns {
  const N = COLS * COLS,
    W = COLS + 2 * OVER,
    g = new Float32Array(W * W),
    floorZ = new Float32Array(W * W).fill(-1e9),
    floor = new Uint8Array(N * 3),
    head = new Int32Array(W * W).fill(-1)
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) g[j * W + i] = ground(i + 0.5 - OVER, j + 0.5 - OVER)
  // every surface that a vertical line through the middle of a column crosses, as a chain per column
  let cap = 1 << 16,
    count = 0,
    next = new Int32Array(cap),
    at = new Float32Array(cap),
    skin = new Uint32Array(cap) // colour, and in the highest byte 1 when it faces up
  const wallSum = new Float32Array(PATCHES * PATCHES * 4),
    k25 = PATCHES / COLS,
    splat = (x: number, y: number, r: number, gr: number, b: number, w: number) => {
      const i = Math.floor(x * k25),
        j = Math.floor(y * k25)
      if (i < 0 || j < 0 || i >= PATCHES || j >= PATCHES) return
      const k = (j * PATCHES + i) * 4
      wallSum[k] += r * w
      wallSum[k + 1] += gr * w
      wallSum[k + 2] += b * w
      wallSum[k + 3] += w
    }
  const { pos: P, idx: I, col: C } = m
  for (let q = 0; q < m.inds; q += 3) {
    const a = I[q],
      b = I[q + 1],
      c = I[q + 2],
      ax = P[a * 3],
      ay = P[a * 3 + 1],
      az = P[a * 3 + 2],
      ux = P[b * 3] - ax,
      uy = P[b * 3 + 1] - ay,
      uz = P[b * 3 + 2] - az,
      vx = P[c * 3] - ax,
      vy = P[c * 3 + 1] - ay,
      vz = P[c * 3 + 2] - az,
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      len = Math.sqrt(nx * nx + ny * ny + nz * nz)
    if (len < 1e-7) continue
    if (Math.abs(nz) < 0.25 * len) {
      const area = len / 2,
        n = Math.min(200, Math.ceil(area / 3))
      for (let s = 0; s < n; s++) {
        let u = n > 1 ? (0.5 + s * 0.7548777) % 1 : 1 / 3,
          v = n > 1 ? (0.5 + s * 0.5698403) % 1 : 1 / 3
        if (u + v > 1) {
          u = 1 - u
          v = 1 - v
        }
        splat(
          ax + ux * u + vx * v - (nx / len) * 0.4,
          ay + uy * u + vy * v - (ny / len) * 0.4,
          C[a * 4],
          C[a * 4 + 1],
          C[a * 4 + 2],
          area / n,
        )
      }
      continue
    }
    const x0 = Math.max(-OVER, Math.ceil(ax + Math.min(0, ux, vx) - 0.5)),
      x1 = Math.min(COLS + OVER - 1, Math.floor(ax + Math.max(0, ux, vx) - 0.5))
    if (x1 < x0) continue
    const y0 = Math.max(-OVER, Math.ceil(ay + Math.min(0, uy, vy) - 0.5)),
      y1 = Math.min(COLS + OVER - 1, Math.floor(ay + Math.max(0, uy, vy) - 0.5)),
      up = nz > 0
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const px = i + HAIR[0] - ax,
          py = j + HAIR[1] - ay,
          u = (px * vy - py * vx) / nz,
          v = (ux * py - uy * px) / nz
        if (u < 0 || v < 0 || u + v > 1) continue
        const z = az + uz * u + vz * v,
          k = (j + OVER) * W + i + OVER
        if (z < g[k] + LOW) {
          if (up && z >= floorZ[k] && i >= 0 && j >= 0 && i < COLS && j < COLS) {
            const f = (j * COLS + i) * 3
            floorZ[k] = z
            floor[f] = C[a * 4]
            floor[f + 1] = C[a * 4 + 1]
            floor[f + 2] = C[a * 4 + 2]
          }
          continue
        }
        if (count === cap) {
          cap *= 2
          const grow = <T extends Int32Array | Float32Array | Uint32Array>(o: T): T => {
            const n = new (o.constructor as any)(cap)
            n.set(o)
            return n
          }
          next = grow(next)
          at = grow(at)
          skin = grow(skin)
        }
        next[count] = head[k]
        at[count] = z
        skin[count] = C[a * 4] | (C[a * 4 + 1] << 8) | (C[a * 4 + 2] << 16) | (up ? 1 << 24 : 0)
        head[k] = count++
      }
  }
  // from the sky down: a surface that faces up opens something solid, one that faces down closes it. Houses have no floor, they reach the ground
  const out: Columns = {
      ground: new Uint16Array(N),
      lo: new Uint16Array(N),
      top: new Uint16Array(N),
      floor,
      roof: new Uint8Array(PATCHES * PATCHES * 3),
      wall: new Uint8Array(PATCHES * PATCHES * 3),
      over: new Uint16Array(0),
    },
    over: number[] = [],
    roofSum = new Float32Array(PATCHES * PATCHES * 4),
    chain: number[] = []
  for (let k = 0; k < W * W; k++) {
    const i = (k % W) - OVER,
      j = Math.floor(k / W) - OVER,
      own = i >= 0 && j >= 0 && i < COLS && j < COLS,
      o = j * COLS + i
    if (own) out.ground[o] = out.lo[o] = out.top[o] = Math.round(Math.max(0, g[k]) / STEP)
    if (head[k] < 0) continue
    chain.length = 0
    for (let e = head[k]; e >= 0; e = next[e]) {
      let i = chain.length
      chain.push(e)
      while (i > 0 && at[chain[i - 1]] < at[e]) {
        chain[i] = chain[i - 1]
        i--
      }
      chain[i] = e
    }
    let depth = 0,
      from = -1,
      best = 0,
      lo = 0,
      top = 0,
      colour = 0
    const close = (z: number) => {
      const thick = at[from] - z
      if (thick > THIN && thick > best) {
        best = thick
        lo = z
        top = at[from]
        colour = skin[from]
      }
    }
    for (const e of chain)
      if (skin[e] >>> 24) {
        if (!depth++) from = e
      } else if (depth && !--depth) close(at[e])
    if (depth) close(g[k])
    if (!best) continue
    if (!own) {
      over.push(i + OVER, j + OVER, Math.round(lo / STEP), Math.round(top / STEP))
      continue
    }
    out.lo[o] = Math.round(lo / STEP)
    out.top[o] = Math.round(top / STEP)
    const s = (Math.floor(j * k25) * PATCHES + Math.floor(i * k25)) * 4
    roofSum[s] += colour & 255
    roofSum[s + 1] += (colour >> 8) & 255
    roofSum[s + 2] += (colour >> 16) & 255
    roofSum[s + 3]++
  }
  fillHalls(out)
  // windows are dark holes in the wall
  for (let i = 0, n = panes.pos.length; i < n; i += 12) {
    const w = panes.dim[(i / 3) * 4] * panes.dim[(i / 3) * 4 + 1],
      n4 = (i / 3) * 4
    splat(
      (panes.pos[i] + panes.pos[i + 6]) / 2 - (panes.nor[n4] / 127) * 0.4,
      (panes.pos[i + 1] + panes.pos[i + 7]) / 2 - (panes.nor[n4 + 1] / 127) * 0.4,
      GLASS[0],
      GLASS[1],
      GLASS[2],
      w,
    )
  }
  out.over = Uint16Array.from(over)
  average(wallSum, out.wall, [168, 158, 144])
  average(roofSum, out.roof, [110, 102, 96])
  return out
}
/** Large landmarks are empty shells: a roof high up, walls around, nothing in between. To the light that looks like a huge dark arcade, and
 *  points of the grid in there would darken the wall outside. So a high room that is closed nearly all around becomes solid. */
function fillHalls({ ground, lo, top }: Columns) {
  const HIGH = 7, // metres; arcades and passages are lower
    OPEN = 0.05, // share of its outline: a portal may stand open
    seen = new Uint8Array(COLS * COLS),
    empty = (k: number) => (lo[k] - ground[k]) * STEP > 1.5
  for (let k = 0; k < seen.length; k++) {
    if (seen[k] || !empty(k)) continue
    const room = [k]
    let open = 0,
      shut = 0,
      high = 0
    seen[k] = 1
    for (let i = 0; i < room.length; i++) {
      const at = room[i],
        x = at % COLS
      high += (lo[at] - ground[at]) * STEP
      for (const [step, inside] of [
        [1, x < COLS - 1],
        [-1, x > 0],
        [COLS, at < COLS * (COLS - 1)],
        [-COLS, at >= COLS],
      ] as const) {
        const next = at + step
        if (!inside) continue
        if (!empty(next)) top[next] > ground[next] ? shut++ : open++
        else if (!seen[next]) {
          seen[next] = 1
          room.push(next)
        }
      }
    }
    if (high / room.length > HIGH && open < OPEN * (open + shut)) for (const at of room) lo[at] = ground[at]
  }
}
/** Turns sums into colours; squares without one take it from their neighbours. */
function average(sum: Float32Array, out: Uint8Array, otherwise: number[]) {
  const P = PATCHES
  let have = Uint8Array.from({ length: P * P }, (_, i) => +(sum[i * 4 + 3] > 0))
  for (let i = 0; i < P * P; i++) for (let c = 0; c < 3; c++) out[i * 3 + c] = have[i] ? sum[i * 4 + c] / sum[i * 4 + 3] : otherwise[c]
  for (let round = 0; round < 3; round++) {
    const now = have.slice()
    for (let j = 0; j < P; j++)
      for (let i = 0; i < P; i++) {
        const k = j * P + i
        if (have[k]) continue
        let n = 0,
          r = 0,
          g = 0,
          b = 0
        for (let v = Math.max(0, j - 1); v <= Math.min(P - 1, j + 1); v++)
          for (let u = Math.max(0, i - 1); u <= Math.min(P - 1, i + 1); u++) {
            const q = v * P + u
            if (!have[q]) continue
            n++
            r += out[q * 3]
            g += out[q * 3 + 1]
            b += out[q * 3 + 2]
          }
        if (!n) continue
        out[k * 3] = r / n
        out[k * 3 + 1] = g / n
        out[k * 3 + 2] = b / n
        now[k] = 1
      }
    have = now
  }
}
