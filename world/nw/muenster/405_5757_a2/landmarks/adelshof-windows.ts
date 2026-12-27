// The white joinery of the Adelshof, from the two street elevations by RoxFuchs.
// As at the Schloss, the meeting stile and the transom stand in front of the glass.
// The window shader draws the thin muntins. The lower lights are four panes tall.
import { front, stoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { tube } from '../../../../../kit/shapes.ts'

const SAND: Paint = { mat: 'stone', tint: '#d9c49c' },
  JOINT: Paint = { mat: 'stone', tint: '#978367' },
  FRAME = '#efece5',
  WHITE: Paint = { mat: 'paint', tint: FRAME },
  ZINC: Paint = { mat: 'metal', tint: '#70685f' }

/** Origin at the middle of the sill. The cellar grilles are fixed in the reveal. */
export function casement(w: number, h: number, fine: boolean, cellar = false) {
  const f = front(),
    e = cellar ? 0.125 : 0.205,
    x = w / 2,
    deep = cellar ? 0.265 : 0.195,
    transom = h > 2 ? 0.676 : 0
  const pane = stoneWindow(
    {
      w,
      h,
      trim: SAND,
      sill: 0,
      surround: 0,
      frame: FRAME,
      fw: cellar ? 0.056 : 0.064,
      deep,
      bars: cellar ? [1, 2] : [2, transom ? 4 : 3],
      sashes: 2,
      transom,
      room: cellar ? 'dark' : 'office',
    },
    fine,
  )
  if (!fine) {
    const out = new Part()
    f.panel(out.m, -x - e, -e, x + e, h + e, 0, SAND)
    return out.put(pane, [0, -0.035, 0])
  }
  const m = pane.m,
    d = cellar ? 0.018 : 0.034
  f.block(m, -x - e, -e, x + e, 0, -0.018, d, { mat: 'stone', tint: '#cfba95' })
  f.block(m, -x - e, h, x + e, h + e, -0.018, d, SAND)
  for (const s of [-1, 1]) {
    const a = s * x + (s < 0 ? -e : 0)
    f.block(m, a, 0, a + e, h, -0.014, d - 0.008, JOINT)
    const n = cellar ? 2 : 4
    for (let i = 0; i < n; i++)
      f.block(m, a, (i * h) / n + 0.003, a + e, ((i + 1) * h) / n - 0.003, d - 0.009, d, {
        mat: 'stone',
        tint: i % 2 ? '#decaa3' : '#d7c19a',
      })
  }
  // The white drip at the bottom of the sash slopes over the stone sill.
  f.block(m, -x, 0, x, 0.052, -deep, -0.075, WHITE)
  f.block(m, -x, 0.004, x, 0.027, -0.083, -0.06, ZINC)
  for (const s of [-1, 1]) {
    const u = s * (x - 0.027)
    f.block(m, u - 0.027, 0.05, u + 0.027, h, -deep, -deep + 0.035, WHITE)
  }
  f.block(m, -x + 0.054, h - 0.056, x - 0.054, h, -deep, -deep + 0.036, WHITE)
  f.block(m, -0.042, 0.052, 0.042, h - 0.056, -deep, -deep + 0.044, WHITE)
  if (transom) {
    const y = h * transom
    f.block(m, -x, y - 0.054, x, y + 0.054, -deep, -deep + 0.059, WHITE)
    f.block(m, -x, y + 0.025, x, y + 0.044, -deep + 0.059, -deep + 0.072, WHITE)
  }
  if (cellar) {
    for (const z of [0.04, h - 0.04]) f.block(m, -x, z - 0.023, x, z + 0.023, -0.082, -0.034, WHITE)
    for (let i = -3; i <= 3; i++) {
      const u = (i * (x - 0.05)) / 3
      tube(m, [f.at(u, 0.061, -0.053), f.at(u, h - 0.061, -0.053)], 0.017, 8, WHITE)
    }
    for (const side of [-1, 1])
      for (const y of [0.04, h - 0.04])
        f.block(m, side * (x - 0.052) - 0.013, y - 0.013, side * (x - 0.052) + 0.013, y + 0.013, -0.034, -0.025, ZINC)
  }
  pane.stain('sill', f, -x - e - 0.065, -e - (cellar ? 0.31 : 0.63), x + e + 0.065, -e, 0.62, 0.016)
  return pane
}
