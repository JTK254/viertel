// Marks that water, tyres and feet leave in exact places: under window sills, along walls and kerbs, on the road.
// A stain only darkens or lightens what lies below it, so it needs no material and no light of its own.
// How each kind looks is drawn in engine/wear.ts. Only the close version of a block has them.
import { mitres, type Face } from './shapes.ts'
import type { V2, V3 } from './mesh.ts'

export const STAINS = [
  /** Streaks where a window sill drips, mostly from its two ends. */ 'sill',
  /** Streaks along the whole underside of a ledge, a cornice or the eaves. */ 'ledge',
  /** Dirt and moss in a corner on the ground, strongest at its left edge: wall feet, kerbs. */ 'foot',
  /** A green, damp patch at the foot of a wall, for example at a downpipe. */ 'damp',
  /** One lane: two wheel tracks and the dark line of drips between them. */ 'lane',
  /** A thin line of tar: joints and mended cracks. */ 'seam',
  /** A round spot of oil. */ 'oil',
  /** Grass worn thin by feet, strongest at its left edge, where the path is. */ 'trodden',
] as const
export type StainKind = (typeof STAINS)[number]
/** A stain that belongs to a part and is placed with it. */
export type StainQuad = { kind: StainKind; p: [V3, V3, V3, V3]; w: number; h: number; strength: number }

/** Splits the wall below a ledge (height v, from 0 to `L`) into pieces for streaks of length `len` that stop above windows and doors. */
export function under(
  L: number,
  v: number,
  len: number,
  holes: readonly { u0: number; u1: number; v0: number; v1: number }[],
  put: (u0: number, v0: number, u1: number, v1: number) => void,
) {
  const near = holes.filter(h => h.v0 < v && h.v1 > v - len - 0.16),
    cuts = [0, L, ...near.flatMap(h => [h.u0 - 0.14, h.u1 + 0.14])].filter(u => u >= 0 && u <= L).sort((a, b) => a - b)
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]],
      over = near.filter(h => h.u0 - 0.14 < (a + b) / 2 && h.u1 + 0.14 > (a + b) / 2),
      low = Math.max(v - len, ...over.map(h => h.v1 + 0.16))
    if (b - a > 0.05 && v - low > 0.14) put(a, low, b, v)
  }
}

export class Stains {
  verts = 0
  private pos: number[] = []
  private at: number[] = []
  private uv: number[] = []
  private idx: number[] = []
  /** a runs across and b along the stain, both 0 to 1; u and v are the same in metres and carry the pattern. */
  private vert(p: V3, a: number, b: number, strength: number, kind: StainKind, u: number, v: number) {
    this.pos.push(p[0], p[2], -p[1])
    this.at.push(a * 255, b * 255, Math.max(0, Math.min(1, strength)) * 255, STAINS.indexOf(kind))
    this.uv.push(u, v)
    return this.verts++
  }
  /** Four corners counter-clockwise from outside, the first at the bottom left. `w` and `h` are its size in metres. */
  quad(kind: StainKind, p: readonly [V3, V3, V3, V3], w: number, h: number, strength = 1) {
    if (strength < 0.03) return
    const f = this.verts,
      u = (f * 3.71) % 83, // another piece of the pattern every time
      v = (f * 1.37) % 61
    this.vert(p[0], 0, 0, strength, kind, u, v)
    this.vert(p[1], 1, 0, strength, kind, u + w, v)
    this.vert(p[2], 1, 1, strength, kind, u + w, v + h)
    this.vert(p[3], 0, 1, strength, kind, u, v + h)
    this.idx.push(f, f + 1, f + 2, f, f + 2, f + 3)
  }
  /** On a wall, from u0, v0 up to u1, v1 and `d` in front of it. */
  on(f: Face, kind: StainKind, u0: number, v0: number, u1: number, v1: number, strength = 1, d = 0.008) {
    if (u1 - u0 < 0.05 || v1 - v0 < 0.05) return
    this.quad(kind, [f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1, v1, d), f.at(u0, v1, d)], u1 - u0, v1 - v0, strength)
  }
  /** Along a path on the ground, from `left` to `right` of it in metres (left is negative). `z` gives the height, `fade` whether it fades out at its beginning and end. */
  strip(
    kind: StainKind,
    path: readonly V2[],
    left: number,
    right: number,
    z: (x: number, y: number) => number,
    strength = 1,
    fade: readonly [boolean, boolean] = [true, true],
  ) {
    if (path.length < 2 || strength < 0.03) return
    const off = mitres(path, false),
      n = path.length,
      shift = (this.verts * 2.93) % 71
    let len = shift,
      last = -1
    for (let i = 0; i < n; i++) {
      const q = path[i],
        o = off[i]
      if (i) len += Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1])
      const b = i === 0 && fade[0] ? 0 : i === n - 1 && fade[1] ? 1 : 0.5,
        put = (d: number, a: number) => {
          const x = q[0] + o[0] * d,
            y = q[1] + o[1] * d
          return this.vert([x, y, z(x, y)], a, b, strength, kind, kind === 'lane' ? d - (left + right) / 2 : d + shift, len)
        },
        l = put(left, 0)
      put(right, 1)
      if (last >= 0) this.idx.push(last, last + 1, l + 1, last, l + 1, l)
      last = l
    }
  }
  pack() {
    return {
      pos: new Float32Array(this.pos),
      at: Uint8Array.from(this.at, Math.round),
      uv: new Float32Array(this.uv),
      idx: new Uint32Array(this.idx),
    }
  }
}
export type PackedStains = ReturnType<Stains['pack']>
