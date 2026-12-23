// Windows. Each one is a single quad; frame, sashes, glazing bars, curtains and the room behind are drawn by the
// window shader (engine/glass.ts) from the numbers stored here. That is what keeps a street with 2,000 windows cheap.
import type { V3 } from './mesh.ts'
import { Face } from './shapes.ts'
import { rgb } from './materials.ts'
import type { WindowLook } from './types.ts'

const ROOMS = ['home', 'office', 'shop', 'hall', 'dark'] as const
export class Panes {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; dim: number[] = []; spec: number[] = []; frame: number[] = []; idx: number[] = []
  count = 0
  /** Window filling u0…u1 × v0…v1 of a wall, `d` in front of it (negative = set back). */
  add(f: Face, u0: number, v0: number, u1: number, v1: number, d: number, w: WindowLook, seed: number, lift = 0) {
    const i = this.pos.length / 3, W = u1 - u0, H = v1 - v0, c = rgb(w.frame), n = f.n
    for (const [u, v] of [[0, 0], [W, 0], [W, H], [0, H]]) {
      const p: V3 = f.at(u0 + u, v0 + v, d); this.pos.push(p[0], p[1], p[2]); this.nor.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127), 0)
      this.uv.push(u, v); this.dim.push(W, H, w.arch, w.transom)
      this.spec.push(w.sashes, w.bars[0] | (w.bars[1] << 4), ROOMS.indexOf(w.room) | (Math.min(15, lift) << 4), Math.floor(seed * 256) & 255); this.frame.push(c[0], c[1], c[2], Math.min(255, Math.round(w.fw * 1000)))
    }
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); this.count++
  }
  pack() {
    const n = this.pos.length / 3, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4)
    for (let i = 0; i < n; i++) { pos[i * 3] = this.pos[i * 3]; pos[i * 3 + 1] = this.pos[i * 3 + 2]; pos[i * 3 + 2] = -this.pos[i * 3 + 1]; nor[i * 4] = this.nor[i * 4]; nor[i * 4 + 1] = this.nor[i * 4 + 2]; nor[i * 4 + 2] = -this.nor[i * 4 + 1] }
    return { pos, nor, uv: new Float32Array(this.uv), dim: new Float32Array(this.dim), spec: new Uint8Array(this.spec), frame: new Uint8Array(this.frame), idx: new Uint32Array(this.idx) }
  }
}
export type PackedPanes = ReturnType<Panes['pack']>
