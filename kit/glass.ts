// Windows. Each one is a single quad; frame, sashes, glazing bars, curtains and the room behind are drawn by the
// window shader (engine/glass.ts) from the numbers stored here. That is what keeps a street with 2,000 windows cheap.
import type { V3 } from './mesh.ts'
import { Face } from './shapes.ts'
import { rgb } from './materials.ts'
import type { WindowLook } from './types.ts'

const ROOMS = ['home', 'office', 'shop', 'hall', 'dark'] as const
export class Panes {
  pos: number[] = []
  nor: number[] = []
  uv: number[] = []
  dim: number[] = []
  spec: number[] = []
  frame: number[] = []
  idx: number[] = []
  count = 0
  /** Window filling u0…u1 × v0…v1 of a wall, `d` in front of it (negative = set back). */
  add(f: Face, u0: number, v0: number, u1: number, v1: number, d: number, w: WindowLook, seed: number, lift = 0) {
    const i = this.pos.length / 3,
      W = u1 - u0,
      H = v1 - v0,
      c = rgb(w.frame),
      n = f.n
    for (const [u, v] of [
      [0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ]) {
      const p: V3 = f.at(u0 + u, v0 + v, d)
      this.pos.push(p[0], p[1], p[2])
      this.nor.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127), 0)
      this.uv.push(u, v)
      this.dim.push(W, H, w.arch, w.transom)
      this.spec.push(
        w.sashes,
        w.bars[0] | (w.bars[1] << 4),
        ROOMS.indexOf(w.room) | (Math.min(15, lift) << 4),
        Math.floor(seed * 256) & 255,
      )
      this.frame.push(c[0], c[1], c[2], Math.min(255, Math.round(w.fw * 1000)))
    }
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
    this.count++
  }
  /** Copies the windows of another set, moved and turned like Mesh.append. */
  append(o: Panes, at: V3, turn: number) {
    const f = this.pos.length / 3,
      c = Math.cos(turn),
      s = Math.sin(turn)
    for (let i = 0; i < o.pos.length; i += 3)
      this.pos.push(at[0] + o.pos[i] * c - o.pos[i + 1] * s, at[1] + o.pos[i] * s + o.pos[i + 1] * c, at[2] + o.pos[i + 2])
    for (let i = 0; i < o.nor.length; i += 4)
      this.nor.push(Math.round(o.nor[i] * c - o.nor[i + 1] * s), Math.round(o.nor[i] * s + o.nor[i + 1] * c), o.nor[i + 2], 0)
    for (const k of ['uv', 'dim', 'frame'] as const) for (const v of o[k]) this[k].push(v)
    for (let i = 0; i < o.spec.length; i += 4) {
      const e = f * 7 + (i >> 4) * 13
      this.spec.push(o.spec[i], o.spec[i + 1], o.spec[i + 2], (o.spec[i + 3] + e) & 255)
    } // every copy gets its own curtains and room
    for (const v of o.idx) this.idx.push(f + v)
    this.count += o.count
  }
  pack() {
    const n = this.pos.length / 3,
      pos = new Float32Array(n * 3),
      nor = new Int8Array(n * 4)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = this.pos[i * 3]
      pos[i * 3 + 1] = this.pos[i * 3 + 2]
      pos[i * 3 + 2] = -this.pos[i * 3 + 1]
      nor[i * 4] = this.nor[i * 4]
      nor[i * 4 + 1] = this.nor[i * 4 + 2]
      nor[i * 4 + 2] = -this.nor[i * 4 + 1]
    }
    return {
      pos,
      nor,
      uv: new Float32Array(this.uv),
      dim: new Float32Array(this.dim),
      spec: new Uint8Array(this.spec),
      frame: new Uint8Array(this.frame),
      idx: new Uint32Array(this.idx),
    }
  }
}
export type PackedPanes = ReturnType<Panes['pack']>
