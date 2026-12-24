// The surveyed blocks as a small model seen from above at an angle: white where nobody has looked, in their own colours where somebody has built.
import type { Board, Model } from '../tools/board.ts'
import { BLOCK, blockOrigin } from '../pipeline/geo.ts'

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  hex = (c: number[]) =>
    '#' +
    c
      .map(v =>
        Math.max(0, Math.min(255, Math.round(v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join(''),
  shade = (h: string, f: number) => hex(rgb(h).map(v => v * f)),
  mix = (a: string, b: string) => hex(rgb(a).map((v, i) => (v + rgb(b)[i]) / 2))
/** How much colour and how much white lie over the ground of a block, by level. */
const GREY = [0, 1, 0.55, 0.15, 0, 0],
  WHITE = [0, 0.62, 0.35, 0.08, 0, 0]
const picture = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = () => no(new Error(`${src} did not load`))
    i.src = src
  })

export async function drawModel(canvas: HTMLCanvasElement, b: Board, base: string) {
  const data = `${base}data/${b.city}/`,
    [m, ...tiles] = await Promise.all([
      fetch(`${data}model.json`).then(r => {
        if (!r.ok) throw new Error(`${r.status}`)
        return r.json() as Promise<Model>
      }),
      ...b.surveyed.map(t => picture(`${data}map/${t}.webp`)),
    ]),
    side = m.km * 1000,
    // One pixel per metre is enough here, and more than 4,000 a side is too much for a phone.
    q = Math.min(1, 4000 / side),
    g = canvas.getContext('2d')!
  canvas.width = canvas.height = Math.round(side * q)
  g.scale(q, q)
  b.surveyed.forEach((t, i) => {
    const [e, n] = t.split('_').map(Number)
    g.drawImage(tiles[i], e * 1000 - m.origin[0], side - (n * 1000 - m.origin[1]) - 1000, 1000, 1000)
  })
  for (const id in b.blocks) {
    const l = b.blocks[id].level,
      [e, n] = blockOrigin(id),
      at = [e - m.origin[0], side - (n - m.origin[1]) - BLOCK, BLOCK, BLOCK] as const
    if (!WHITE[l]) continue
    g.globalCompositeOperation = 'saturation'
    g.globalAlpha = GREY[l]
    g.fillStyle = '#808080'
    g.fillRect(...at)
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = WHITE[l]
    g.fillStyle = '#fff'
    g.fillRect(...at)
  }
  g.globalAlpha = 1
  const outline = (h: (typeof m.houses)[number], dx: number, dy: number) => {
    g.beginPath()
    for (let i = 4; i < h.length; i += 2) g[i > 4 ? 'lineTo' : 'moveTo']((h[i] as number) / 10 + dx, side - (h[i + 1] as number) / 10 + dy)
    g.closePath()
  }
  g.fillStyle = 'rgb(29 31 32 / .17)'
  for (const h of m.houses) {
    outline(h, h[1] * 0.055, h[1] * -0.014)
    g.fill()
  }
  for (const h of m.houses) {
    const [l, high, tint, plaster] = h,
      up = high * 0.08
    let roof = l === 1 ? '#ffffff' : tint === 'flat' ? '#a7a49b' : tint || '#a85a3f',
      wall = l === 1 ? '#c9cbc8' : plaster || '#c9b596'
    if (l === 2) {
      roof = mix(roof, '#f1ece2')
      wall = mix(wall, '#e4e0d8')
    } else if (l > 2) roof = shade(roof, 1.15)
    for (let i = 4; i < h.length; i += 2) {
      const j = i + 2 < h.length ? i + 2 : 4,
        [x1, y1, x2, y2] = [h[i], h[i + 1], h[j], h[j + 1]].map(v => (v as number) / 10)
      g.fillStyle = shade(wall, Math.abs(x2 - x1) > Math.abs(y2 - y1) ? 0.92 : 0.74)
      g.beginPath()
      g.moveTo(x1, side - y1)
      g.lineTo(x2, side - y2)
      g.lineTo(x2, side - y2 - up)
      g.lineTo(x1, side - y1 - up)
      g.fill()
    }
    outline(h, 0, -up)
    g.fillStyle = roof
    g.fill()
    g.strokeStyle = l === 1 ? 'rgb(29 31 32 / .32)' : 'rgb(29 31 32 / .4)'
    g.lineWidth = 0.6
    g.stroke()
  }
}
