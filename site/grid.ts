// The same quiet survey references on the city map and in Play.
import { BLOCK } from '../pipeline/geo.ts'

export function gridLabel(g: CanvasRenderingContext2D, id: string, x: number, y: number, size = 11, align: CanvasTextAlign = 'right') {
  g.save()
  g.font = `500 ${size}px ui-monospace, 'SF Mono', Menlo, Consolas, monospace`
  g.textAlign = align
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.lineWidth = 3
  g.strokeStyle = 'rgb(255 255 255 / .9)'
  g.fillStyle = '#92989b'
  g.strokeText(id, Math.round(x), Math.round(y))
  g.fillText(id, Math.round(x), Math.round(y))
  g.restore()
}

/** At overview scale, print the common prefix once per square kilometre. */
export function blockLabels(
  g: CanvasRenderingContext2D,
  tiles: string[],
  px: number,
  X: (e: number) => number,
  Y: (n: number) => number,
  reserve?: (x: number, y: number, w: number, h: number) => boolean,
  portraits = false,
) {
  const w = BLOCK * px
  if (w < 17) return
  const { width, height } = g.canvas
  const scale = g.getTransform().a
  for (const tile of tiles) {
    const [e, n] = tile.split('_').map(Number)
    const x = X(e * 1000),
      y = Y(n * 1000 + 1000)
    if (x + 4 * w < 0 || y + 4 * w < 0 || x > width / scale || y > height / scale) continue
    const compact = w < (portraits ? 150 : 90)
    if (compact) {
      const centre = Math.max(30, Math.min(width / scale - 30, x + 2 * w))
      const baseline = Math.min(height / scale - 9, y + 4 * w - 9)
      if (
        centre - 26 >= x &&
        centre + 26 <= x + 4 * w &&
        baseline >= y + 8 &&
        (!portraits || !reserve || reserve(centre - 26, baseline - 6, 52, 12))
      )
        gridLabel(g, tile, centre, baseline, 10, 'center')
    }
    if (w < (portraits ? 41 : 25)) continue
    for (let i = 0; i < 16; i++) {
      const suffix = 'abcd'[i >> 2] + (1 + (i % 4))
      const right = x + ((i >> 2) + 1) * w,
        top = y + (3 - (i % 4)) * w
      const span = compact ? 14 : 75
      const rx = Math.min(width / scale, right) - 5
      if (rx - span < Math.max(0, right - w) || top + w < 15 || top > height / scale - 15) continue
      const y1 = Math.max(0, top) + 10,
        y2 = Math.min(height / scale, top + w) - 10
      const cy = [y1, y2, (y1 + y2) / 2].find(v => !reserve || reserve(rx - span, v - 6, span + 1, 12))
      if (cy !== undefined) gridLabel(g, compact ? suffix : tile + '_' + suffix, rx, cy, compact ? 10 : 11)
    }
  }
}
