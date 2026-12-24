// Jan's hair. The library lays a few flat cards on his head; here he gets short locks that lie the way hair grows: outwards from the crown,
// down at the back and the sides, forwards on top and up at the forehead. The short hair painted on his head shows between them.
import sharp from 'sharp'
import * as THREE from 'three'
import { dice, lum, save, type Picture } from './canvas.ts'
import { at, bind, clamp, mix, nearest, ss, tidy, type Figure } from './figure.ts'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  /** Where the hair turns, a little off the middle. */
  CROWN = V(0.9, 180.4, -3.4),
  /** The picture holds different locks in columns and rows. */
  COLS = 4,
  ROWS = 2
/** `head` is the picture of his head, `soft` the same without its details: on the forehead hair begins where it gets dark. */
export function crop(f: Figure, head: Picture, soft: Picture): Figure {
  const T = f.tri.head,
    scalp: number[] = [],
    size: number[] = []
  for (let k = 0; k < T.length; k += 3) {
    const [a, b, c] = [at(f, T[k]), at(f, T[k + 1]), at(f, T[k + 2])]
    if (Math.min(a.y, b.y, c.y) < 168 || f.uv[T[k] * 2 + 1] < 0.4) continue
    scalp.push(T[k], T[k + 1], T[k + 2])
    size.push((size.at(-1) ?? 0) + b.sub(a).cross(c.sub(a)).length() / 2)
  }
  f.tri.opacity = []
  const rnd = dice(5),
    roots: THREE.Vector3[] = []
  for (let tries = 0; tries < 12000; tries++) {
    const x = rnd() * size.at(-1)!,
      k = size.findIndex(s => s >= x) * 3,
      r = Math.sqrt(rnd()),
      g = [1 - r, r * rnd(), 0]
    g[2] = 1 - g[0] - g[1]
    const mean = (l: number[], n: number, i: number) => g.reduce((s, w, c) => s + w * l[scalp[k + c] * n + i], 0),
      p = V(mean(f.pos, 3, 0), mean(f.pos, 3, 1), mean(f.pos, 3, 2)),
      light = (q: Picture) => {
        const o = (Math.floor((1 - mean(f.uv, 2, 1)) * q.h) * q.w + Math.floor(mean(f.uv, 2, 0) * q.w)) * q.ch
        return lum(q.data[o], q.data[o + 1], q.data[o + 2])
      },
      turn = Math.atan2(p.x - CROWN.x, p.z - CROWN.z),
      // no hairdresser cuts a level line
      top = ss(171.5, 176.5, p.y + 0.9 * Math.sin(3 * turn + 1) + 0.6 * Math.sin(8 * turn)),
      // light spots of the painted hair would shine through
      bare = ss(58, 85, light(head))
    if ((p.z > 3 && light(soft) > 84) || top < 0.05) continue
    if (roots.some(q => q.distanceTo(p) < mix(mix(1.15, 0.78, ss(0.05, 0.4, top)), mix(0.85, 0.46, ss(0.02, 0.2, top)), bare))) continue
    roots.push(p)
    lock(p, top, bare)
  }
  return tidy(f)

  function lock(p: THREE.Vector3, top: number, bare: number) {
    const { n } = nearest(f, scalp, p),
      front = ss(5, 9.5, p.z),
      way = p.clone().sub(CROWN)
    way.addScaledVector(n, -way.dot(n)).normalize()
    way.x -= 0.4 * top
    way.lerp(V(-0.4, 1, 0.02), 0.85 * front)
    way.addScaledVector(n, -way.dot(n) * (1 - front)).normalize()
    way.applyAxisAngle(n, (rnd() - 0.5) * 0.9)
    const long = mix(1.3, mix(2.4, 3.2, ss(-2, 8, p.z)), top) * mix(0.8, 1.15, rnd()),
      up = mix(0.12, 0.8, top) * mix(0.6, 1.3, rnd()),
      half = mix(0.6, 0.85, rnd()),
      roll = (rnd() - 0.5) * 1.1,
      shine = (rnd() - 0.5) * 0.5,
      // thin ones where the long hair ends
      pic = Math.floor(rnd() * COLS) + (top + bare < 0.2 + 0.5 * rnd() ? COLS : 0),
      steps = [0, 0.35, 0.7, 1],
      first = f.pos.length / 3
    for (const s of steps) {
      const free = p.clone().addScaledVector(way, s * long),
        on = nearest(f, scalp, free),
        q = on.p
          .clone()
          .lerp(free, 0.75 * front)
          .addScaledVector(on.n, -0.12 + up * Math.sin(1.45 * s) + 0.1),
        side = way.clone().cross(on.n).normalize().applyAxisAngle(way, roll)
      for (const e of [-1, 1]) {
        const c = q.clone().addScaledVector(side, e * half),
          m = on.n
            .clone()
            .addScaledVector(side, e * 0.4)
            .addScaledVector(way, shine)
            .normalize()
        f.pos.push(c.x, c.y, c.z)
        f.nor.push(m.x, m.y, m.z)
        f.uv.push(((pic % COLS) + 0.5 + e * 0.47) / COLS, 1 - (Math.floor(pic / COLS) + mix(0.02, 0.98, s)) / ROWS)
        bind(f, [['Head', 1]])
      }
    }
    for (let k = 0; k + 1 < steps.length; k++) {
      const a = first + k * 2
      f.tri.opacity.push(a, a + 1, a + 3, a, a + 3, a + 2)
    }
  }
}
const HAIRS: [number, number, number][] = [
    [24, 15, 9],
    [58, 37, 23],
    [96, 64, 40],
    [132, 92, 60],
  ],
  hair = (t: number) => {
    const x = clamp(t) * (HAIRS.length - 1.001),
      i = Math.floor(x)
    return HAIRS[i].map((c, d) => mix(c, HAIRS[i + 1][d], x - i))
  }
/** Locks, root at the top: strands that start side by side and end in a few tips. Those of the second row lie where the long hair ends, with
 *  nothing above them: they are thin, and pointed at the root as well. */
export async function locks(file: string) {
  const S = 1024,
    W = S / COLS,
    H = S / ROWS,
    rnd = dice(3)
  let svg = ''
  for (let n = 0; n < COLS * ROWS; n++) {
    const thin = n >= COLS,
      x0 = (n % COLS) * W,
      y0 = Math.floor(n / COLS) * H,
      N = 3 + (n % 3),
      tips = Array.from({ length: N }, (_, i) => 0.5 + ((i + 0.5) / N - 0.5) * 0.78 + (rnd() - 0.5) * 0.07),
      ends = tips.map((_, i) => (i === n % N ? 0.97 : mix(0.5, 0.9, rnd()))),
      count = thin ? 24 : 170
    for (let k = 0; k < count; k++) {
      const x = mix(0.08, 0.92, rnd()),
        t = tips.reduce((b, v, i) => (Math.abs(v - x) + 0.08 * rnd() < Math.abs(tips[b] - x) ? i : b), 0),
        a = x0 + W * x,
        b = x0 + W * mix(x, tips[t], mix(0.6, 1, rnd())),
        y = y0 + H * ends[t] * mix(0.72, 1, rnd()),
        top = thin ? y0 + H * mix(0.02, 0.35, rnd()) : y0,
        w = (thin ? 4 : mix(6.5, 1.8, k / count)) * mix(0.7, 1.2, rnd()),
        r = thin ? 0 : w,
        c = hair(mix(0.16, 0.62, k / count) + 0.24 * (rnd() - 0.5)).map(Math.round),
        m = mix(a, b, 0.5) + W * 0.05 * (rnd() - 0.5)
      svg += `<path d="M${a - r},${top} C${a - w},${mix(top, y, 0.4)} ${m - w},${mix(top, y, 0.7)} ${b},${y} C${m + w},${mix(top, y, 0.7)} ${a + w},${mix(top, y, 0.4)} ${a + r},${top}Z" fill="rgb(${c})"/>`
    }
  }
  const all = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${svg}</svg>`))
      .raw()
      .toBuffer(),
    data = Buffer.alloc(S * S * 4)
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const o = (y * S + x) * 4,
        a = all[o + 3],
        // dark at the root, where little light gets in
        k = y < H ? mix(0.5, 1.12, ss(0, 0.75, y / H)) : 1.45,
        c = a > 8 ? [all[o], all[o + 1], all[o + 2]] : hair(0.35)
      for (let d = 0; d < 3; d++) data[o + d] = Math.min(255, c[d] * k)
      data[o + 3] = a
    }
  await save(data, S, 4, 512, file, 88)
}
/** A finished picture of ours, as it is or without its details. */
export async function open(file: string, blur = 0): Promise<Picture> {
  const p = sharp(file).removeAlpha(),
    { data, info } = await (blur ? p.blur(blur) : p).raw().toBuffer({ resolveWithObject: true })
  return { w: info.width, h: info.height, ch: info.channels, data }
}
