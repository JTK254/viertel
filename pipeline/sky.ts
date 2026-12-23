// Turns a Poly Haven "puresky" HDR into one small WebP the game can use as backdrop, light and reflection.
//   node pipeline/sky.ts .data/raw/sky/sky_4k.hdr
// Encoding: v = (c / (1 + c)) ^ (1/2.2), so brightness far above white survives in 8 bits.
import fs from 'node:fs'
import sharp from 'sharp'
const buf = fs.readFileSync(process.argv[2] ?? '.data/raw/sky/sky_4k.hdr')
let p = 0
const line = () => {
  let e = p
  while (buf[e] !== 10) e++
  const s = buf.toString('latin1', p, e)
  p = e + 1
  return s
}
while (line() !== '');
const [, H, , W] = line().split(' ').map(Number)
const rgb = new Float32Array(W * H * 3),
  row = new Uint8Array(W * 4)
for (let y = 0; y < H; y++) {
  p += 4
  for (let c = 0; c < 4; c++)
    for (let x = 0; x < W;) {
      let n = buf[p++]
      if (n > 128) {
        n -= 128
        const v = buf[p++]
        while (n--) row[x++ * 4 + c] = v
      } else while (n--) row[x++ * 4 + c] = buf[p++]
    }
  for (let x = 0; x < W; x++) {
    const f = row[x * 4 + 3] ? 2 ** (row[x * 4 + 3] - 136) : 0
    for (let c = 0; c < 3; c++) rgb[(y * W + x) * 3 + c] = row[x * 4 + c] * f
  }
}
const lum = (i: number) => rgb[i * 3] * 0.2126 + rgb[i * 3 + 1] * 0.7152 + rgb[i * 3 + 2] * 0.0722
let best = 0
for (let i = 0; i < W * H; i++) if (lum(i) > lum(best)) best = i
const sx = best % W,
  sy = Math.floor(best / W),
  elevation = 90 - ((sy + 0.5) / H) * 180
const sun = [0, 0, 0],
  sky = [0, 0, 0],
  dir = (x: number, y: number) => {
    const a = ((x + 0.5) / W) * Math.PI * 2,
      e = Math.PI / 2 - ((y + 0.5) / H) * Math.PI
    return [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)]
  },
  sd = dir(sx, sy)
for (let y = 0; y < H / 2; y++) {
  const e = Math.PI / 2 - ((y + 0.5) / H) * Math.PI,
    dw = (Math.PI / H) * ((2 * Math.PI) / W) * Math.cos(e)
  for (let x = 0; x < W; x++) {
    const d = dir(x, y),
      near = d[0] * sd[0] + d[1] * sd[1] + d[2] * sd[2] > Math.cos((2.5 * Math.PI) / 180)
    for (let c = 0; c < 3; c++) {
      const v = rgb[(y * W + x) * 3 + c]
      if (near && v > 4) sun[c] += (v - 1.5) * dw
      else sky[c] += v * dw * Math.sin(e)
    }
  }
}
// backdrop: upper half plus a sliver below the horizon, sun rotated to the middle column
const HH = Math.round(H * 0.53),
  out = Buffer.alloc(W * HH * 3),
  mean = lum2(sky) / Math.PI,
  k = 0.5 / mean
function lum2(c: number[]) {
  return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722
}
for (let y = 0; y < HH; y++)
  for (let x = 0; x < W; x++) {
    const s = y * W + ((x + sx + W / 2) % W)
    for (let c = 0; c < 3; c++) {
      const v = Math.min(60, rgb[s * 3 + c] * k)
      out[(y * W + x) * 3 + c] = Math.round((v / (1 + v)) ** (1 / 2.2) * 255)
    }
  }
fs.mkdirSync('public/sky', { recursive: true })
await sharp(out, { raw: { width: W, height: HH, channels: 3 } })
  .webp({ quality: 88, smartSubsample: true })
  .toFile('public/sky/day.webp')
await sharp(out, { raw: { width: W, height: HH, channels: 3 } })
  .resize(1024)
  .webp({ quality: 80 })
  .toFile('public/sky/day-small.webp')
// the same sky as light: averages of 24 × 8 squares, sun left out, each pixel capped like in engine/sky.ts
const dome = new Float64Array(24 * 8 * 4)
for (let y = 0; y < H / 2; y++) {
  const e = Math.PI / 2 - ((y + 0.5) / H) * Math.PI
  for (let x = 0; x < W; x++) {
    const s = y * W + ((x + sx + W / 2) % W),
      q = (Math.min(7, Math.floor((e / Math.PI) * 16)) * 24 + Math.floor((x / W) * 24)) * 4
    for (let c = 0; c < 3; c++) dome[q + c] += Math.min(3.5, rgb[s * 3 + c] * k) * Math.cos(e)
    dome[q + 3] += Math.cos(e)
  }
}
const info = {
  cover: HH / H,
  elevation: +elevation.toFixed(2),
  sun: sun.map(v => +(v * k).toFixed(3)),
  sky: sky.map(v => +(v * k).toFixed(3)),
  dome: Array.from({ length: 24 * 8 * 3 }, (_, i) => +(dome[Math.floor(i / 3) * 4 + (i % 3)] / dome[Math.floor(i / 3) * 4 + 3]).toFixed(3)),
}
fs.writeFileSync('public/sky/day.json', JSON.stringify(info))
console.log(W, H, info, (fs.statSync('public/sky/day.webp').size / 1024).toFixed(0) + 'kB')
