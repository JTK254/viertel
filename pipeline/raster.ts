// 1 m rasters (terrain DGM1, surface DOM1) stitched into one flat array; bilinear lookup in UTM metres.
import fs from 'node:fs'
import { fromArrayBuffer } from 'geotiff'

export class Raster {
  private e0: number
  private n0: number
  private w: number
  private h: number
  private d: Float32Array
  constructor(tiles: string[]) {
    const e = tiles.map(t => +t.split('_')[0]),
      n = tiles.map(t => +t.split('_')[1])
    this.e0 = Math.min(...e) * 1000
    this.n0 = Math.min(...n) * 1000
    this.w = (Math.max(...e) + 1) * 1000 - this.e0
    this.h = (Math.max(...n) + 1) * 1000 - this.n0
    this.d = new Float32Array(this.w * this.h).fill(NaN)
  }
  async add(file: string) {
    const b = fs.readFileSync(file)
    const im = await (await fromArrayBuffer(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer)).getImage()
    const [ox, oy] = im.getOrigin(),
      px = im.getResolution()[0],
      W = im.getWidth(),
      H = im.getHeight(),
      src = (await im.readRasters())[0] as Float32Array
    if (px !== 1) throw new Error(`${file}: expected 1 m pixels, got ${px}`)
    const c0 = Math.round(ox) - this.e0,
      top = Math.round(oy) - this.n0 // row 0 of the image is the northernmost
    for (let r = 0; r < H; r++)
      for (let c = 0; c < W; c++) {
        const v = src[r * W + c]
        if (v > -100 && v < 3000) this.d[(top - 1 - r) * this.w + c0 + c] = v
      }
  }
  /** Value of the 1 m cell with south-west corner (e, n); NaN outside. */
  cell(e: number, n: number): number {
    const c = e - this.e0,
      r = n - this.n0
    return c < 0 || r < 0 || c >= this.w || r >= this.h ? NaN : this.d[r * this.w + c]
  }
  at(E: number, N: number): number {
    const x = E - 0.5,
      y = N - 0.5,
      x0 = Math.floor(x),
      y0 = Math.floor(y),
      fx = x - x0,
      fy = y - y0
    let a = this.cell(x0, y0),
      b = this.cell(x0 + 1, y0),
      c = this.cell(x0, y0 + 1),
      d = this.cell(x0 + 1, y0 + 1)
    if (a !== a || b !== b || c !== c || d !== d) {
      // an edge: average whatever exists
      const ok = [a, b, c, d].filter(v => v === v)
      if (!ok.length) return NaN
      const m = ok.reduce((p, q) => p + q, 0) / ok.length
      if (a !== a) a = m
      if (b !== b) b = m
      if (c !== c) c = m
      if (d !== d) d = m
    }
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
  }
}
