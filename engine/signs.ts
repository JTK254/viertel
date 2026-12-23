// Paints every sign of a block into one picture and builds the panels that show it.
import type { Sign } from '../kit/types.ts'
export type SignSheet = { image: ImageBitmap; pos: Float32Array; uv: Float32Array; nor: Float32Array; idx: Uint32Array }
const FACE = '"Archivo", "Helvetica Neue", Arial, sans-serif'
export async function paintSigns(list: Sign[], fine: boolean): Promise<SignSheet> {
  const S = fine ? 2048 : 512,
    px = fine ? 150 : 36,
    items = list
      .map(s => ({
        s,
        w: Math.max(8, Math.min(S - 4, Math.ceil(s.w * (s.kind === 'number' ? px * 1.6 : px)))),
        h: Math.max(6, Math.ceil(s.h * (s.kind === 'number' ? px * 1.6 : px))),
        x: 0,
        y: 0,
      }))
      .sort((a, b) => b.h - a.h)
  let x = 0,
    y = 0,
    row = 0
  for (const i of items) {
    if (x + i.w + 2 > S) {
      x = 0
      y += row + 2
      row = 0
    }
    i.x = x
    i.y = y
    x += i.w + 2
    row = Math.max(row, i.h)
  }
  const H = Math.min(4096, 2 ** Math.ceil(Math.log2(Math.max(64, y + row)))),
    c = new OffscreenCanvas(S, H),
    g = c.getContext('2d')!
  g.textBaseline = 'middle'
  const pos: number[] = [],
    uv: number[] = [],
    nor: number[] = [],
    idx: number[] = []
  for (const { s, w, h, x, y } of items) {
    if (y + h > H) continue
    const [fg, bg] =
      s.kind === 'street'
        ? [s.fg ?? '#ffffff', s.bg ?? '#1d3f7a']
        : s.kind === 'number'
          ? [s.fg ?? '#ffffff', s.bg ?? '#1d3f7a']
          : [s.fg ?? '#2a2a28', s.bg ?? '#ece7da']
    if (s.kind !== 'letters') {
      g.fillStyle = bg
      g.fillRect(x, y, w, h)
    }
    if (s.kind === 'street' || s.kind === 'number' || s.kind === 'board') {
      g.strokeStyle = fg
      g.lineWidth = Math.max(1, h * 0.035)
      g.strokeRect(x + h * 0.06, y + h * 0.06, w - h * 0.12, h - h * 0.12)
    }
    const lines = s.text.split('\n'),
      size = (h * (s.kind === 'letters' ? 0.95 : s.kind === 'shop' ? 0.72 : 0.6)) / lines.length
    g.fillStyle = fg
    g.textAlign = 'center'
    lines.forEach((t, i) => {
      g.font = `${s.kind === 'shop' ? 600 : 500} ${size}px ${FACE}`
      g.fillText(t, x + w / 2, y + (h * (i + 0.5)) / lines.length + size * 0.04, w * 0.92)
    })
    const b = (s.bearing * Math.PI) / 180,
      n = [Math.sin(b), 0, -Math.cos(b)],
      r = [Math.cos(b) * -1, 0, Math.sin(b) * -1],
      o = pos.length / 3,
      P = [s.at[0], s.at[2], -s.at[1]]
    for (const [u, v] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ]) {
      pos.push(P[0] - r[0] * u * s.w * -1, P[1] + v * s.h, P[2] - r[2] * u * s.w * -1)
      nor.push(n[0], n[1], n[2])
      uv.push((x + (u + 0.5) * w) / S, 1 - (y + (0.5 - v) * h) / H)
    }
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3)
  }
  return {
    image: await createImageBitmap(c, { imageOrientation: 'flipY' }),
    pos: new Float32Array(pos),
    uv: new Float32Array(uv),
    nor: new Float32Array(nor),
    idx: new Uint32Array(idx),
  }
}
