// The square that the aerial picture (look.ts) and the game from above (shot.ts --top) have in common, so the two can be compared spot by spot.
import { BLOCK, blockOrigin } from '../pipeline/geo.ts'

export const PX = 1400
/** Lower left corner on the survey grid, side in metres, the block's own corner, and a file name. */
export type Frame = { e: number; n: number; size: number; x: number; y: number; name: string }
/** The whole block with 8 m around it, or, with close = "x,y,r", the square of r metres around a spot in it. */
export function frameOf(block: string, close?: string): Frame {
  const [E, N] = blockOrigin(block),
    [x, y, r = 25] = (close ?? '125,125,133').split(',').map(Number)
  if (![x, y, r].every(Number.isFinite) || r < 5 || r > 200)
    throw new Error(`--close wants x,y,r in metres, for example 125,140,30, not "${close}"`)
  return { e: E + x - r, n: N + y - r, size: r * 2, x: E, y: N, name: close ? `${block}-${Math.round(x)}-${Math.round(y)}` : block }
}
/** Distance between two grid lines; every second one carries its number. */
export const stepOf = (f: Frame) => (f.size > 150 ? 25 : f.size > 60 ? 10 : 5)
/** Metre grid of the block as an SVG to lay over a picture of this frame. */
export function gridOf(f: Frame): Buffer {
  const S = PX / f.size,
    d = stepOf(f),
    x0 = f.e - f.x,
    y0 = f.n - f.y,
    lines: string[] = [],
    text: string[] = []
  const go = (from: number, draw: (m: number, v: number, w: number) => void) => {
    for (let m = Math.ceil(from / d) * d; m <= from + f.size; m += d)
      if (m >= 0 && m <= BLOCK) draw(m, (m - from) * S, m % (d * 2) ? 0.5 : 1.1)
  }
  const a = (v: number, from: number) => Math.max(0, Math.min(PX, (v - from) * S)),
    left = a(0, x0),
    right = a(BLOCK, x0),
    bottom = PX - a(0, y0),
    top = PX - a(BLOCK, y0)
  go(x0, (m, v, w) => {
    lines.push(`<path d="M${v} ${top}V${bottom}" stroke-width="${w}"/>`)
    if (w > 1) text.push(`<text x="${v}" y="${PX - 8}" text-anchor="middle">${m}</text>`)
  })
  go(y0, (m, v, w) => {
    lines.push(`<path d="M${left} ${PX - v}H${right}" stroke-width="${w}"/>`)
    if (w > 1) text.push(`<text x="6" y="${PX - v + 5}">${m}</text>`)
  })
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${PX}" height="${PX}"><g stroke="#ff3b30" opacity=".55">${lines.join('')}</g><g font-family="sans-serif" font-size="17" font-weight="700" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${text.join('')}</g></svg>`,
  )
}
