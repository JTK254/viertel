// Draws the leaf cards for kit/trees.ts: one leafy twig per species in a 4 × 4 atlas (public/tex/leaves.webp).
//   node pipeline/leaves.ts
import sharp from 'sharp'
import { random } from '../kit/shapes.ts'
import { SPECIES } from '../kit/species.ts'

const T = 512,
  r = random('leaves'),
  n = (v: number) => v.toFixed(3)
type Shape = { path: string; len: number; rib?: boolean }
const lobes = (pts: [number, number][]) =>
  'M0,0 ' + [...pts, ...[...pts].reverse().map(([x, y]) => [-x, y] as [number, number])].map(([x, y]) => `L${x},${y}`).join(' ') + ' Z'
const SHAPE: Record<string, Shape> = {
  heart: {
    path: 'M0,0 C.18,-.1 .5,.02 .46,.36 C.43,.62 .16,.82 0,1 C-.16,.82 -.43,.62 -.46,.36 C-.5,.02 -.18,-.1 0,0Z',
    len: 1,
    rib: true,
  },
  ovate: { path: 'M0,0 C.2,.05 .34,.24 .32,.46 C.3,.72 .1,.9 0,1 C-.1,.9 -.3,.72 -.32,.46 C-.34,.24 -.2,.05 0,0Z', len: 1, rib: true },
  maple: {
    path: lobes([
      [0.07, 0.06],
      [0.42, 0.02],
      [0.34, 0.18],
      [0.62, 0.36],
      [0.42, 0.42],
      [0.46, 0.62],
      [0.2, 0.56],
      [0.16, 0.78],
      [0, 1],
    ]),
    len: 1.15,
    rib: true,
  },
  plane: {
    path: lobes([
      [0.08, 0.04],
      [0.5, 0.1],
      [0.4, 0.24],
      [0.66, 0.5],
      [0.36, 0.5],
      [0.3, 0.74],
      [0.14, 0.72],
      [0, 0.98],
    ]),
    len: 1.3,
    rib: true,
  },
  oak: {
    path: 'M0,0 C.07,.06 .1,.1 .12,.16 C.24,.14 .24,.28 .14,.32 C.3,.34 .32,.48 .18,.5 C.34,.54 .32,.7 .2,.72 C.26,.86 .1,.98 0,1 C-.1,.98 -.26,.86 -.2,.72 C-.32,.7 -.34,.54 -.18,.5 C-.32,.48 -.3,.34 -.14,.32 C-.24,.28 -.24,.14 -.12,.16 C-.1,.1 -.07,.06 0,0Z',
    len: 1.1,
    rib: true,
  },
  chestnut: {
    path: [-100, -64, -31, 0, 31, 64, 100]
      .map((a, i) => {
        const L = [0.55, 0.8, 0.95, 1, 0.95, 0.8, 0.55][i],
          c = Math.cos((a * Math.PI) / 180),
          s = Math.sin((a * Math.PI) / 180),
          p = (x: number, y: number) => `${n((x * c + y * s) * 1)},${n(0.12 - x * s + y * c)}`
        return `M${p(0, 0)} C${p(0.05 * L, 0.2 * L)} ${p(0.2 * L, 0.55 * L)} ${p(0.13 * L, 0.78 * L)} L${p(0, L)} L${p(-0.13 * L, 0.78 * L)} C${p(-0.2 * L, 0.55 * L)} ${p(-0.05 * L, 0.2 * L)} ${p(0, 0)}Z`
      })
      .join(' '),
    len: 1.5,
  },
  birch: { path: 'M0,0 C.12,.02 .4,.18 .38,.32 C.3,.6 .08,.84 0,1 C-.08,.84 -.3,.6 -.38,.32 C-.4,.18 -.12,.02 0,0Z', len: 0.62, rib: true },
  willow: { path: 'M0,0 C.09,.18 .11,.5 0,1 C-.11,.5 -.09,.18 0,0Z', len: 1.05, rib: true },
}
/** A clump of leaves seen from outside: `n` leaves of `size` pixels in a tile that is 1–2 m across. */
const KIND: Record<string, { s: string; n: number; size: number; droop?: boolean }> = {
  lime: { s: 'heart', n: 620, size: 35 },
  maple: { s: 'maple', n: 520, size: 37 },
  plane: { s: 'plane', n: 470, size: 37 },
  oak: { s: 'oak', n: 640, size: 34 },
  chestnut: { s: 'chestnut', n: 230, size: 44 },
  birch: { s: 'birch', n: 640, size: 36 },
  willow: { s: 'willow', n: 620, size: 48, droop: true },
  small: { s: 'ovate', n: 620, size: 33 },
  poplar: { s: 'birch', n: 560, size: 46 },
  beech: { s: 'ovate', n: 740, size: 31 },
  shrub: { s: 'ovate', n: 620, size: 32 },
}
const leaf = (sh: Shape, x: number, y: number, a: number, s: number, z: number) => {
  const l = 9 + z * 58 + r.range(-6, 6),
    h = r.range(74, 98),
    sat = r.range(24, 40),
    k = s * sh.len
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(a)}) scale(${n(k * r.range(0.86, 1.05))},${n(-k)})"><path d="${sh.path}" fill="hsl(${n(h)},${n(sat)}%,${n(l)}%)"/><path d="${sh.path}" fill="url(#g)"/>${sh.rib ? `<path d="M0,0 L0,.94" stroke="hsl(${n(h)},${n(sat * 0.7)}%,${n(l + 13)}%)" stroke-width=".028" fill="none"/>` : ''}</g>`
}
function tile(kind: string): string {
  if (kind === 'conifer' || kind === 'yew') {
    // flat sprays of needles
    let o = ''
    const twig = (x: number, y: number, a: number, L: number, z: number) => {
      const c = Math.sin((a * Math.PI) / 180),
        s = -Math.cos((a * Math.PI) / 180),
        N = Math.floor(L / (kind === 'yew' ? 4.2 : 3.4))
      o += `<path d="M${n(x)},${n(y)} l${n(c * L)},${n(s * L)}" stroke="hsl(40,22%,${n(26 + z * 10)}%)" stroke-width="${n(4 - z * 2)}"/>`
      for (let i = 0; i < N; i++) {
        const t = i / N,
          px = x + c * L * t,
          py = y + s * L * t
        for (const e of [-1, 1]) {
          const b = ((a + e * (kind === 'yew' ? 68 : 48) + r.range(-9, 9)) * Math.PI) / 180,
            l = (kind === 'yew' ? 24 : 26) * (1 - t * 0.45) * r.range(0.8, 1.1)
          o += `<path d="M${n(px)},${n(py)} l${n(Math.sin(b) * l)},${n(-Math.cos(b) * l)}" stroke="hsl(${n(r.range(88, 118))},${n(r.range(20, 32))}%,${n(26 + z * 26 + r.range(-5, 5))}%)" stroke-width="${kind === 'yew' ? 4.4 : 3}" stroke-linecap="round"/>`
        }
      }
    }
    for (let p = 0; p < 2; p++)
      for (let i = 0; i < 15; i++) {
        const t = i / 15,
          y = T - 20 - t * (T - 110),
          e = i % 2 ? 1 : -1
        twig(T / 2 + r.range(-6, 6), y, e * (62 - t * 32) + r.range(-8, 8), (1 - t * 0.72) * 235 * r.range(0.8, 1), p)
      }
    twig(T / 2, T - 8, 0, T - 46, 1)
    return o
  }
  if (kind === 'palm') {
    let o = ''
    for (let p = 0; p < 2; p++)
      for (let i = 0; i < 54; i++) {
        const t = i / 54,
          y = T - 10 - t * (T - 40),
          e = i % 2 ? 1 : -1,
          L = Math.sin(Math.PI * (0.12 + t * 0.85)) * 235,
          a = e * (70 - t * 40) + r.range(-4, 4),
          b = (a * Math.PI) / 180
        o += `<path d="M${T / 2},${n(y)} q${n(Math.sin(b) * L * 0.5)},${n(-Math.cos(b) * L * 0.7)} ${n(Math.sin(b) * L)},${n(-Math.cos(b) * L * 0.55)} q${n(-Math.sin(b) * L * 0.55)},${n(-Math.cos(b) * L * 0.05 + 9)} ${n(-Math.sin(b) * L)},${n(Math.cos(b) * L * 0.55 + 10)}Z" fill="hsl(${n(r.range(86, 104))},${n(r.range(26, 40))}%,${n(30 + p * 14 + r.range(-6, 8))}%)"/>`
      }
    return o + `<path d="M${T / 2},${T} L${T / 2},30" stroke="hsl(80,30%,50%)" stroke-width="7"/>`
  }
  // leaves thin out towards the rim along soft noise, so neighbouring cards melt into each other; deep gaps stay dark
  const k = KIND[kind],
    sh = SHAPE[k.s]
  let o = ''
  const C = T / 2,
    G = Array.from({ length: 100 }, () => r()),
    H2 = Array.from({ length: 256 }, () => r())
  const field = (g: number[], n: number, x: number, y: number) => {
    const u = (x / T) * (n - 1.001),
      v = (y / T) * (n - 1.001),
      i = Math.floor(u),
      j = Math.floor(v),
      f = (t: number) => t * t * (3 - 2 * t),
      a = f(u - i),
      b = f(v - j),
      q = (p: number, w: number) => g[w * n + p]
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b
  }
  for (let i = 0; i < 9; i++) {
    let a = r() * 6.283,
      x = C + r.range(-40, 40),
      y = C + r.range(-40, 40),
      d = `M${n(x)},${n(y)}`
    for (let q = 0; q < 6; q++) {
      a += r.range(-0.35, 0.35)
      x += Math.cos(a) * 34
      y += Math.sin(a) * 34
      d += ` L${n(x)},${n(y)}`
    }
    o += `<path d="${d}" stroke="hsl(35,18%,22%)" stroke-width="2.4" fill="none"/>`
  }
  const list: { x: number; y: number; z: number; out: number }[] = []
  for (let guard = 0; list.length < k.n * 1.15 && guard < 60000; guard++) {
    const x = r.range(16, T - 16),
      y = r.range(16, T - 16),
      d = Math.hypot(x - C, y - C) / (T / 2 - 10),
      f = field(G, 10, x, y) * 0.55 + field(H2, 16, x, y) * 0.45
    if (d > 1 || f < 0.22 + d ** 1.6 * 0.42) continue
    list.push({
      x,
      y,
      z: Math.max(0, Math.min(1, (f - 0.3) * 1.5 * 0.6 + r() * 0.55 - 0.05)),
      out: (Math.atan2(x - C, C - y) * 180) / Math.PI,
    })
  }
  list.sort((a, b) => a.z - b.z)
  for (const l of list) {
    const s = k.size * 0.84 * r.range(0.65, 1.15),
      m = s * 0.6
    if (l.x < m || l.x > T - m || l.y < m || l.y > T - m) continue
    o += leaf(sh, l.x, l.y, k.droop ? 180 + r.range(-26, 26) : r.chance(0.5) ? 180 + r.range(-80, 80) : l.out + r.range(-70, 70), s, l.z)
  }
  return o
}
const kinds = SPECIES as readonly string[],
  svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${T * 4}" height="${T * 4}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".5" stop-color="#000" stop-opacity=".04"/><stop offset=".52" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient></defs>${kinds.map((k, i) => `<svg x="${(i % 4) * T}" y="${Math.floor(i / 4) * T}" width="${T}" height="${T}">${tile(k)}</svg>`).join('')}</svg>`
const W = T * 4,
  { data } = await sharp(Buffer.from(svg), { unlimited: true } as any)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
// spread leaf colour into the empty parts so small mip levels do not get dark rims
const soft = await sharp(Buffer.from(svg), { unlimited: true } as any)
  .ensureAlpha()
  .blur(14)
  .raw()
  .toBuffer()
for (let i = 0; i < W * W; i++) {
  const a = data[i * 4 + 3] / 255,
    s = soft[i * 4 + 3]
  for (let c = 0; c < 3; c++) {
    const b = s > 2 ? soft[i * 4 + c] : [96, 112, 72][c]
    data[i * 4 + c] = Math.round(data[i * 4 + c] * a + b * (1 - a))
  }
}
await sharp(data, { raw: { width: W, height: W, channels: 4 } })
  .webp({ quality: 82, alphaQuality: 90, exact: true } as any)
  .toFile('public/tex/leaves.webp')
let cover = kinds.map((_, k) => {
  let s = 0
  for (let y = 0; y < T; y += 2)
    for (let x = 0; x < T; x += 2) s += data[((Math.floor(k / 4) * T + y) * W + (k % 4) * T + x) * 4 + 3] > 127 ? 1 : 0
  return `${kinds[k]} ${((s * 400) / (T * T)).toFixed(0)}%`
})
console.log(cover.join(', '))
