// The false cypresses and yews behind the wall of the cemetery. The kit's evergreens carry flat fans like a beech or needles like fern; in reality these let their
// twigs hang in strings, layer over layer, with the dark of the crown between them (street picture 1867822960808167 of Mapillary, September 2025). Places, heights
// and widths come from the laser model.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { lathe, random, type Random } from '../../../../../kit/shapes.ts'
import { unit } from './tanne.ts'

const leaf = (tint: string): Paint => ({ mat: 'foliage', tint }),
  CYPRESS = ['#9bae7f', '#8b9b71', '#acbe8f', '#7a8c65', '#bdcc9b'].map(leaf),
  YEW = ['#4f623c', '#5a6d43', '#455634', '#65784a'].map(leaf),
  BARK: Paint = { mat: 'bark', tint: '#5a4a3e' },
  TURN = 6.2832
/** How far a crown reaches, against its widest, at a height given as a share of the whole and in metres. */
type Shape = (t: number, z: number) => number
const COLUMN: Shape = t => Math.min(1, 0.7 + 1.5 * t) * Math.max(0, 1 - t ** 3.4) ** 0.7,
  // behind the wall it keeps clear of the bricks; over the wall it leans out
  DOME: Shape = (t, z) => (z < 2.1 ? 0.42 : Math.min(1, 0.42 + (z - 2.1) * 1.25)) * Math.max(0, 1 - t ** 5) ** 0.55
/** No crown is round: here it swells, there it falls back. */
const swell = (a: number, z: number, own: number) =>
  1 + 0.13 * Math.sin(3 * a + z * 0.6 + own) + 0.08 * Math.sin(5 * a - z * 1.1 + own * 2) + 0.07 * Math.sin(z * 1.9 + own)

/** A closed body round `at`: the mass of a crown. */
function mass(
  m: Mesh,
  [x, y]: V2,
  high: number,
  wide: number,
  shape: Shape,
  own: number,
  sides: number,
  rings: number,
  paint: Paint,
  low: number,
) {
  m.paint(paint)
  const f = m.verts
  for (let i = 0; i <= rings; i++)
    for (let k = 0; k <= sides; k++) {
      const z = low + ((high - low) * i) / rings,
        a = ((k % sides) / sides) * TURN,
        R = i === rings ? 0 : wide * shape(z / high, z) * swell(a, z, own),
        n = unit([Math.cos(a), Math.sin(a), 0.3])
      m.vert(x + Math.cos(a) * R, y + Math.sin(a) * R, z, n[0], n[1], n[2], (k / sides) * TURN * wide, z)
    }
  for (let i = 0; i < rings; i++)
    for (let k = 0; k < sides; k++) {
      const a = f + i * (sides + 1) + k
      m.tri(a, a + 1, a + sides + 2)
      if (i + 1 < rings) m.tri(a, a + sides + 2, a + sides + 1)
    }
}
/** One string of twigs: it leaves the dark of the crown, bends over and hangs. `a` is where it looks, `z` where it bends, `rho` how far from the trunk. */
function string(m: Mesh, r: Random, [x, y]: V2, a: number, z: number, rho: number, half: number, l: number, light: number) {
  const o = [Math.cos(a), Math.sin(a)],
    s = [-o[1], o[0]],
    own = [r() * 3, r() * 3],
    put = (d: number, side: number, h: number, up: number, k: number) => {
      const n = unit([o[0], o[1], up])
      return m.vert(
        x + o[0] * d + s[0] * side,
        y + o[1] * d + s[1] * side,
        h,
        n[0],
        n[1],
        n[2],
        own[0] + side * 1.6,
        own[1] + h * 0.8,
        // brighter than this and the lightest tint would run over its byte and come out pink
        Math.min(1.18, k * light),
      )
    },
    out = r.range(0.04, 0.2),
    // each hangs turned a little about its own line, so that no two catch the light alike and the outline of the tree is ragged
    t = r.range(-0.8, 0.8),
    [c, d] = [Math.cos(t) * half, Math.sin(t) * half],
    side = r.range(-0.06, 0.06),
    lit = r.chance(0.5) ? 1.12 : 0.72,
    top = put(rho * 0.74, -side, z + r.range(-0.02, 0.1), 0.9, 0.42),
    left = put(rho + out * 0.5 - d, -c, z - l * 0.34, 0.4, lit),
    right = put(rho + out * 0.5 + d, c, z - l * 0.34, 0.4, 1.84 - lit),
    tip = put(rho + out, side, z - l, 0.15, 1.05)
  m.tri(top, left, tip)
  m.tri(top, tip, right)
}
/** A false cypress, its foot in the origin: a few plumes side by side. `street` is the bearing (radians, counter-clockwise from x) from which people see it: behind it
 *  hangs less. */
export function cypress(seed: string, high: number, wide: number, fine: boolean, street: number): Part {
  const p = new Part(),
    r = random(seed),
    own = r() * 6,
    turn = r() * TURN,
    /** Where a plume stands, how high and how wide it is. */
    plumes: [at: V2, high: number, wide: number][] = [[[0, 0], high, wide * 0.72]]
  for (let i = 0; i < 4; i++)
    plumes.push([
      [Math.cos(turn + i * 1.6) * wide * 0.45, Math.sin(turn + i * 1.6) * wide * 0.45],
      high * r.range(0.62, 0.9),
      wide * r.range(0.46, 0.58),
    ])
  if (!fine) {
    for (const [at, h, w] of plumes.slice(0, 3)) mass(p.m, at, h, w, COLUMN, own, 6, 5, { mat: 'foliage', tint: '#5d6e45', k: 0.75 }, 0.8)
    return p
  }
  for (const [at, h, w] of plumes) mass(p.m, at, h - 0.2, w * 0.8, COLUMN, own, 7, 7, { mat: 'foliage', tint: '#3d4b2f', k: 0.5 }, 0.9)
  lathe(p.m, [0, 0, -0.3], [[0.3, 0], [0.22, 1.6]], 7, BARK) // prettier-ignore
  lathe(p.hit, [0, 0, -0.3], [[0.3, 0], [0.24, 2.4]], 6, BARK) // prettier-ignore
  for (const [at, h, w] of plumes)
    for (let z = h + 0.1; z > 1.4; z -= 0.43) {
      const t = Math.min(0.985, z / h),
        R = Math.max(0.09, w * COLUMN(t, z)),
        l = 0.4 + 0.65 * Math.min(1, (1 - t) * 3),
        n = Math.max(4, Math.round((TURN * R) / 0.135)),
        off = r()
      for (let k = 0; k < n; k++) {
        const a = ((k + off + r.range(-0.4, 0.4)) / n) * TURN,
          rho = R * swell(a, z, own) * r.range(0.86, 1.12),
          [x, y] = [at[0] + Math.cos(a) * rho, at[1] + Math.sin(a) * rho]
        // none inside a neighbouring plume, and fewer where nobody looks
        if (plumes.some(([q, hh, ww]) => q !== at && z < hh && Math.hypot(x - q[0], y - q[1]) < 0.82 * ww * COLUMN(z / hh, z))) continue
        if (Math.cos(a - street) < -0.3 && r.chance(0.8)) continue
        // whole boughs lie in the shade of others
        const shade = 0.78 + 0.22 * Math.sin(a * 4 + z * 1.7 + own) * Math.sin(z * 2.6 - a * 2)
        p.m.paint(r.pick(CYPRESS))
        string(p.m, r, at, a, z + r.range(-0.2, 0.2), rho, r.range(0.05, 0.1), l * r.range(0.55, 1.25), shade * r.range(0.8, 1.2))
      }
    }
  return p
}
/** A yew: a leafy skin, out of which fine shoots point up and out. */
export function yew(seed: string, high: number, wide: number, fine: boolean, street: number): Part {
  const p = new Part(),
    r = random(seed),
    own = r() * 6
  mass(
    p.m,
    [0, 0],
    high,
    wide * 0.97,
    DOME,
    own,
    fine ? 14 : 8,
    fine ? 12 : 4,
    { mat: 'foliage', tint: '#43562f', k: fine ? 0.8 : 0.75 },
    0.3,
  )
  if (!fine) return p
  lathe(p.hit, [0, 0, -0.3], [[0.3, 0], [0.24, 2.4]], 6, BARK) // prettier-ignore
  for (let z = high; z > 2; z -= 0.22) {
    const t = Math.min(0.97, z / high),
      R = Math.max(0.12, wide * DOME(t, z)),
      n = Math.max(5, Math.round((TURN * R) / 0.17))
    for (let k = 0; k < n; k++) {
      const a = ((k + r()) / n) * TURN
      if (Math.cos(a - street) < -0.3 && r.chance(0.6)) continue
      const o = [Math.cos(a), Math.sin(a)],
        s = [-o[1], o[0]],
        rho = R * swell(a, z, own),
        l = r.range(0.16, 0.42),
        half = r.range(0.025, 0.05),
        lean = r.range(0.08, 0.3),
        side = r.range(-0.16, 0.16),
        u = r() * 3,
        put = (d: number, x: number, h: number, up: number, q: number) => {
          const nn = unit([o[0], o[1], up])
          return p.m.vert(o[0] * d + s[0] * x, o[1] * d + s[1] * x, z + h, nn[0], nn[1], nn[2], u + x * 2, u + h, q * (0.8 + 0.25 * t))
        }
      p.m.paint(r.pick(YEW))
      const foot = put(rho * 0.95, 0, -0.06, 0.3, 0.6),
        left = put(rho * 0.97 + lean * 0.4, side * 0.4 - half, l * 0.4, 0.5, 0.95),
        right = put(rho * 0.97 + lean * 0.4, side * 0.4 + half, l * 0.4, 0.5, 0.95),
        tip = put(rho * 0.97 + lean, side, l, 0.7, 1.25)
      p.m.tri(foot, right, tip)
      p.m.tri(foot, tip, left)
    }
  }
  return p
}
