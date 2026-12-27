// The surveyed blocks as a small model seen from above at an angle: white where nobody has looked, in their own colours where somebody has built.
import type { Level } from './levels.ts'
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
const GREY = [0, 1, 0.57, 0.28, 0.09, 0],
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
    side = m.km * 1000
  // The target palette overlays the existing map at the same scale.
  const scale = Math.min(1, 4000 / side)
  const bounds = m.houses.map(h => {
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity
    for (let i = 4; i < h.length; i += 2) {
      const x = Number(h[i]) / 10,
        y = side - Number(h[i + 1]) / 10
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
    }
    const pad = h[1] * 0.08 + 1
    return { x0: x0 - pad, x1: x1 + pad, y0: y0 - pad, y1: y1 + pad }
  })
  function paint(canvas: HTMLCanvasElement, id?: string, palette?: Level) {
    const grade = (level: number) => palette ?? level
    const [e, n] = id ? blockOrigin(id) : m.origin
    const x = e - m.origin[0],
      y = id ? side - (n - m.origin[1]) - BLOCK : 0
    const houses = id
      ? m.houses.filter((_, i) => {
          const box = bounds[i]
          return box.x0 <= x + BLOCK && box.x1 >= x && box.y0 <= y + BLOCK && box.y1 >= y
        })
      : m.houses
    const g = canvas.getContext('2d')!
    canvas.width = canvas.height = Math.round((id ? BLOCK : side) * scale)
    g.scale(canvas.width / (id ? BLOCK : side), canvas.height / (id ? BLOCK : side))
    g.translate(-x, -y)
    b.surveyed.forEach((t, i) => {
      const [e, n] = t.split('_').map(Number)
      g.drawImage(tiles[i], e * 1000 - m.origin[0], side - (n * 1000 - m.origin[1]) - 1000, 1000, 1000)
    })
    for (const key of id ? [id] : Object.keys(b.blocks)) {
      const l = grade(b.blocks[key].level),
        [e, n] = blockOrigin(key),
        at = [e - m.origin[0], side - (n - m.origin[1]) - BLOCK, BLOCK, BLOCK] as const
      if (!WHITE[l] && !GREY[l]) continue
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
      for (let i = 4; i < h.length; i += 2)
        g[i > 4 ? 'lineTo' : 'moveTo']((h[i] as number) / 10 + dx, side - (h[i + 1] as number) / 10 + dy)
      g.closePath()
    }
    for (const h of houses) {
      g.fillStyle = grade(h[0]) >= 5 ? 'rgb(45 32 28 / .26)' : 'rgb(29 31 32 / .17)'
      outline(h, h[1] * 0.055, h[1] * -0.014)
      g.fill()
    }
    for (const h of houses) {
      const [current, high, tint, plaster] = h,
        l = grade(current),
        up = high * 0.08
      let roof = l === 1 ? '#ffffff' : tint === 'flat' ? '#a7a49b' : tint || '#a85a3f',
        wall = l === 1 ? '#c9cbc8' : plaster || '#c9b596'
      if (l === 2) {
        roof = mix(roof, '#f1e7d9')
        wall = mix(wall, '#e4e0d8')
      } else if (l === 3) roof = mix(shade(roof, 1.08), '#cfad96')
      else if (l === 4) roof = shade(roof, 1.12)
      else if (l === 5) roof = shade(roof, 0.96)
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
      g.strokeStyle = l >= 5 ? '#391e1775' : l === 1 ? 'rgb(29 31 32 / .32)' : 'rgb(29 31 32 / .4)'
      g.lineWidth = 0.6
      g.stroke()
    }
  }
  paint(canvas)
  return (id: string, layer: HTMLCanvasElement, level: Level) => {
    if (layer.dataset.goal === String(level)) return
    paint(layer, id, level)
    layer.dataset.goal = String(level)
  }
}
