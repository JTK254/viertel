// A car ready to be drawn: packed geometry, and for each of its corners how much of the daylight the car keeps from itself. Because of that
// seats, wheel housings, the underside and the gaps behind a grille are dark by themselves, in the sun as in the shade.
import { LINING } from './carbody.ts'
import { carModel, type CarKind, type CarModel, type CarShape } from './cars.ts'
import { LAYER, rgb } from './materials.ts'
import type { Packed } from './mesh.ts'
import { shutLines } from './shutlines.ts'

export type CarPart = {
  body: Packed
  /** Four bytes per corner of the body. The first: 0 open to the street and the sky, 255 as dark as it gets. The second: 255 on the lining, which
   *  takes no sun. It lies two centimetres under the skin; a shadow map cannot tell them apart, and the sun would seep in along the edge of the
   *  roof and down the pillars in stripes. Wheels that turn have something else there, see engine/rims.ts. The last two: how high dust from the
   *  road climbs there, and how much of it sticks, see `dusty`. */
  shade: Uint8Array
  /** Four more, which say what is a line on the skin, see `shutLines`. */
  seam: Uint8Array
  glass: Packed
}
export type CarPack = {
  kind: CarKind
  /** By detail. */ levels: CarPart[]
  /** What throws the shadow, from details 0 and 1. Of what only some of these cars have it holds the first trim and the first rim: without
   *  any rim the sun would shine through the wheels. */
  cast: { pos: Float32Array; idx: Uint32Array }[]
  /** The car somebody drives: detail 3 without wheels and steering wheel, which have to turn, and with lamps to light. */
  drive: CarPart & { lamps?: Record<keyof NonNullable<CarModel['lamps']>, Packed>; wheels: CarModel['wheels'] }
  plates: CarModel['plates']
}
export function packCar(kind: CarKind): CarPack {
  const models = ([0, 1, 2, 3] as const).map(d => carModel(kind, d)),
    one = carModel(kind, 3, false),
    packs = [...models, one].map(m => ({ body: mended(m.body.pack()), glass: mended(m.glass.pack()) })),
    { W, L, base, nose } = one.shape,
    dark = shades(packs[2].body, packs[2].glass, W / 2 - 0.06, [base / 2 + nose - L, base / 2 + nose]),
    parts = packs.map(p => ({ ...p, shade: dusty(p.body, dark(p.body), one.shape), seam: shutLines(p.body) })),
    { lamps, wheels, plates } = one
  return {
    kind,
    levels: parts.slice(0, 4),
    cast: [casterOf(packs[0].body), casterOf(packs[1].body)],
    drive: {
      ...parts[4],
      ...(lamps && { lamps: { brake: lamps.brake.pack(), reverse: lamps.reverse.pack(), head: lamps.head.pack() } }),
      wheels,
    },
    plates,
  }
}
/** Everything in it that can be handed from a worker to the page without a copy. */
export const buffersOf = (p: CarPack): Transferable[] => {
  const arrays = [...p.levels, p.drive].flatMap(o => [o.shade, o.seam, ...Object.values(o.body), ...Object.values(o.glass)])
  return [...arrays, ...[...p.cast, ...Object.values(p.drive.lamps ?? {})].flatMap(o => Object.values(o))].map(a => a.buffer)
}

/** Where faces fold back onto each other, a corner can end up without any normal. No shader can work with that, and all of the triangle would turn
 *  black. So the corner takes the normal of the largest face it belongs to. */
function mended(p: Packed) {
  const { pos, nor, idx } = p,
    largest = new Map<number, number>()
  for (let t = 0; t < idx.length; t += 3) {
    const bare = [idx[t], idx[t + 1], idx[t + 2]].filter(i => largest.has(i) || !(nor[i * 4] || nor[i * 4 + 1] || nor[i * 4 + 2]))
    if (!bare.length) continue
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3],
      [ux, uy, uz, vx, vy, vz] = [b, c].flatMap(q => [pos[q] - pos[a], pos[q + 1] - pos[a + 1], pos[q + 2] - pos[a + 2]]),
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx],
      size = Math.hypot(...n)
    for (const i of bare) {
      if (size <= (largest.get(i) ?? 0)) continue
      largest.set(i, size)
      n.forEach((v, k) => (nor[i * 4 + k] = Math.round((v / size) * 127)))
    }
  }
  return p
}
function casterOf(p: Packed) {
  // a wheel without any rim would let the sun through, so one design stays
  const has = (i: number) => p.nor[i * 4 + 3] < 1 || p.nor[i * 4 + 3] === 1 || p.nor[i * 4 + 3] === 3,
    to = new Map<number, number>(),
    idx: number[] = []
  for (let i = 0; i < p.idx.length; i += 3) {
    if (![0, 1, 2].every(k => has(p.idx[i + k]))) continue
    for (let k = 0; k < 3; k++) {
      let j = to.get(p.idx[i + k])
      if (j === undefined) to.set(p.idx[i + k], (j = to.size))
      idx.push(j)
    }
  }
  // a trace smaller than the car, so that its shadow never falls on its own skin
  const pos = new Float32Array(to.size * 3)
  for (const [i, j] of to) for (let k = 0; k < 3; k++) pos[j * 3 + k] = p.pos[i * 3 + k] * [0.985, 0.985, 0.994][k]
  return { pos, idx: Uint32Array.from(idx) }
}

/** Metres that the byte for the height of the dust reaches to; more than that means all over, as on wheels. */
export const DUSTY = 1.5
/** How much sticks to a wheel. Front brakes do most of the work and wear off onto the rims beside them. */
export const wheelDust = (rim: boolean, front: boolean) => (rim ? (front ? 0.8 : 0.45) : 0.32)
/** Notes for every corner how high the dust of the road climbs there and how much of it sticks, and whether it belongs to the lining. The wheels
 *  throw it against the sills behind them, and the air that whirls behind a car carries it up its tail. Nothing of it gets into the cabin. */
function dusty({ pos, nor, col }: Packed, shade: Uint8Array, { W, L, H, R, base, nose, clear, cab }: CarShape) {
  const lining = rgb(LINING.tint),
    [front, rear] = [base / 2 + nose, base / 2 + nose - L],
    hump = (d: number, wide: number) => Math.exp(-((d / wide) ** 2)),
    step = (a: number, b: number, v: number) => {
      const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
      return t * t * (3 - 2 * t)
    },
    tail = cab[3] - rear > 0.35 ? 0.82 : 1.04 + (H - 1.46) * 0.35
  for (let i = 0; i < pos.length / 3; i++) {
    const [x, y, z] = pos.subarray(i * 3, i * 3 + 3),
      [nx, , nz] = [0, 1, 2].map(k => nor[i * 4 + k] / 127),
      axle = Math.abs(z) > base / 4 ? Math.sign(z) * (base / 2) : 0,
      side = Math.abs(x)
    let [high, much] = [0, 0]
    if (axle && Math.hypot(y - R, z - axle) < R + 0.004 && side > W / 2 - 0.3)
      [high, much] = [DUSTY, wheelDust(col[i * 4 + 3] === LAYER.lacquer, axle > 0)]
    else if (
      (nx * Math.sign(x) > 0.15 && side > W / 2 - 0.24) ||
      (nz < -0.25 && z < rear + 0.3) ||
      (nz > 0.25 && z > front - 0.42) ||
      (nor[i * 4 + 1] > 90 && y > clear + 0.3 && (z > cab[0] - 0.1 || z < cab[3] + 0.1 || y > H - 0.08))
    ) {
      const flank = 0.5 + clear - 0.17 + 0.3 * hump(z - (base / 2 - R - 0.14), 0.3) + 0.2 * hump(z - (-base / 2 - R - 0.12), 0.24)
      // only at the very ends: the edges of the doors face forwards and backwards too
      high =
        flank +
        (tail - flank) * step(0.15, 0.75, -nz) * step(-rear - 0.9, -rear - 0.5, -z) +
        (0.42 + clear - 0.17 - flank) * step(0.15, 0.75, nz) * step(front - 0.9, front - 0.5, z)
      much = 1
    }
    if (lining.every((v, k) => col[i * 4 + k] === v)) shade[i * 4 + 1] = 255
    shade[i * 4 + 2] = Math.min(255, Math.round((high / DUSTY) * 255))
    shade[i * 4 + 3] = Math.round(much * 255)
  }
  return shade
}

/** Edge of the little cubes the car is made of here, metres, and how much light a cube full of window lets through. */
const Q = 0.06,
  PANE_LETS = 0.7
/** Fills the space in and around a car with light and answers how dark it is on a mesh that takes the same place.
 *  `side`, `ends`: outline of the car on the ground, which lies dark there. */
function shades(body: Packed, glass: Packed, side: number, ends: [number, number]): (p: Packed) => Uint8Array {
  const lo = [1e9, 0, 1e9],
    hi = [-1e9, 0, -1e9]
  for (let i = 0; i < body.pos.length; i++) {
    lo[i % 3] = Math.min(lo[i % 3], body.pos[i])
    hi[i % 3] = Math.max(hi[i % 3], body.pos[i])
  }
  lo[1] = 2 * Q // the ground lies below the first layer
  const [w, h, d] = lo.map((v, k) => Math.ceil((hi[k] - v) / Q) + 5),
    n = w * h * d,
    /** Surface in a cube, as multiples of one side of it. */ full = new Float32Array(n),
    pane = new Float32Array(n),
    at = (x: number, y: number, z: number) => z * w * h + y * w + x,
    fill = (p: Packed, to: Float32Array) => {
      const { pos, idx } = p
      for (let t = 0; t < idx.length; t += 3) {
        const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3],
          u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]],
          v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]],
          area = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2,
          long = Math.max(Math.hypot(u[0], u[1], u[2]), Math.hypot(v[0], v[1], v[2]), Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])),
          s = Math.max(1, Math.ceil(long / (Q * 0.6))),
          part = area / (s * s) / (Q * Q)
        for (let i = 0; i < s; i++)
          for (let j = 0; j < 2 * (s - i) - 1; j++) {
            // middles of the s² small triangles it falls into
            const up = j % 2 ? 2 / 3 : 1 / 3,
              f = (i + up) / s,
              g = ((j >> 1) + up) / s,
              x = Math.floor((pos[a] + u[0] * f + v[0] * g - lo[0]) / Q) + 2,
              y = Math.floor((pos[a + 1] + u[1] * f + v[1] * g - lo[1]) / Q) + 2,
              z = Math.floor((pos[a + 2] + u[2] * f + v[2] * g - lo[2]) / Q) + 2
            if (y >= 0) to[at(x, y, z)] += part
          }
      }
    }
  fill(body, full)
  fill(glass, pane)
  const lets = full.map((v, i) => Math.exp(-3 * v) * (pane[i] > 0.2 ? PANE_LETS : 1)),
    /** Share of the ground's light that is left under and beside the car. */
    ground = new Float32Array(w * d),
    edge = (s: number, near: number) => 0.5 + (0.5 * s) / Math.hypot(s, s > 0 ? near : 0.9)
  for (let z = 0; z < d; z++)
    for (let x = 0; x < w; x++) {
      const px = lo[0] + (x - 1.5) * Q,
        pz = lo[2] + (z - 1.5) * Q,
        over = (a: number, b: number) => Math.max(0, edge(a, 0.17) + edge(b, 0.17) - 1)
      ground[z * w + x] = 1 - 0.95 * over(side - px, side + px) * over(ends[1] - pz, pz - ends[0])
    }
  // Light runs through the cubes in the 26 directions to their neighbours, one sweep each. What arrives is kept as its amount and the
  // direction it mostly comes from.
  const sum = new Float32Array(n * 4),
    run = new Float32Array(n)
  for (let dz = -1; dz < 2; dz++)
    for (let dy = -1; dy < 2; dy++)
      for (let dx = -1; dx < 2; dx++) {
        if (!dx && !dy && !dz) continue
        const l = Math.hypot(dx, dy, dz)
        for (let kz = 0; kz < d; kz++) {
          const z = dz > 0 ? d - 1 - kz : kz,
            fz = z + dz
          for (let ky = 0; ky < h; ky++) {
            const y = dy > 0 ? h - 1 - ky : ky,
              fy = y + dy
            for (let kx = 0; kx < w; kx++) {
              const x = dx > 0 ? w - 1 - kx : kx,
                fx = x + dx,
                i = at(x, y, z)
              let v = 1
              if (fy < 0) v = fx < 0 || fx >= w || fz < 0 || fz >= d ? 1 : ground[fz * w + fx]
              else if (fx >= 0 && fx < w && fz >= 0 && fz < d && fy < h) {
                const j = at(fx, fy, fz)
                v = run[j] * lets[j]
              }
              run[i] = v
              sum[i * 4] += v
              sum[i * 4 + 1] += (v * dx) / l
              sum[i * 4 + 2] += (v * dy) / l
              sum[i * 4 + 3] += (v * dz) / l
            }
          }
        }
      }
  return ({ pos, nor }) => {
    const verts = pos.length / 3,
      out = new Uint8Array(verts * 4),
      seen = [0, 0, 0, 0]
    for (let i = 0; i < verts; i++) {
      const nx = nor[i * 4] / 127,
        ny = nor[i * 4 + 1] / 127,
        nz = nor[i * 4 + 2] / 127,
        // a cube and a half in front of the surface, clear of the cubes it lies in itself
        x = (pos[i * 3] - lo[0]) / Q + 1.5 + nx * 1.5,
        y = Math.max(0, (pos[i * 3 + 1] - lo[1]) / Q + 1.5 + ny * 1.5),
        z = (pos[i * 3 + 2] - lo[2]) / Q + 1.5 + nz * 1.5,
        ix = Math.max(0, Math.min(w - 2, Math.floor(x))),
        iy = Math.max(0, Math.min(h - 2, Math.floor(y))),
        iz = Math.max(0, Math.min(d - 2, Math.floor(z)))
      seen.fill(0)
      for (let c = 0; c < 8; c++) {
        const bx = c & 1,
          by = (c >> 1) & 1,
          bz = c >> 2,
          k = Math.abs(1 - bx - x + ix) * Math.abs(1 - by - y + iy) * Math.abs(1 - bz - z + iz),
          j = at(ix + bx, iy + by, iz + bz) * 4
        for (let q = 0; q < 4; q++) seen[q] += sum[j + q] * k
      }
      const open = (seen[0] + 2 * (seen[1] * nx + seen[2] * ny + seen[3] * nz)) / 26
      // the light that is thrown to and fro inside keeps the darkest corner from being black
      out[i * 4] = 255 * Math.min(0.9, Math.max(0, 1.06 - 1.12 * open))
    }
    return out
  }
}
