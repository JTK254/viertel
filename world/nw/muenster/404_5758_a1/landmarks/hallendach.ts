// The roof of the lecture halls as the orthophoto shows it: grey sheeting, two boxes in frames of slabs, skylights in pairs, fans, pipes, and moss that creeps
// in from the eastern edge. Nobody can walk up there; it is seen from the map and from above. The picture ends one metre west of the middle. Beyond it a
// photo from a roof in the west shows the three fans on that side, the shape of their hoods, the domes, and that the sheeting lies a hand below the edge.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'

const skin = (tint: string): Paint => ({ mat: 'roof-flat', tint }),
  /** Tones are those of the orthophoto, set against the paving in front of the house. */ SHEET = skin('#8b8d88'),
  TOP = skin('#a3a4a0'),
  SLABS = skin('#60635f'),
  FIELD = skin('#7a7c77'),
  RIM: Paint = { mat: 'paint', tint: '#919a9e' },
  PALE = skin('#808676'),
  /** Moss, and how it fades out into the pale growth round it. */ MOSS = skin('#555f50'),
  THIN = skin('#626b5a'),
  THINNER = skin('#717a67'),
  DEEP = skin('#4d5649'),
  DIRT = skin('#5a5b54'),
  WET = skin('#767b78')

/** An outline with a frayed edge: a point about every 40 cm, in wide lobes and small teeth beside the drawn line. It always turns against the clock, so that it can be seen from above. */
const frayed = (ring: readonly V2[], seed: string, by: number): V2[] => {
  const r = random(seed),
    turns = ring.reduce((sum, [x, y], i) => sum + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * y, 0) > 0,
    way = turns ? ring : [...ring].reverse(),
    out: V2[] = []
  let lobe = 0,
    next = 0,
    left = 0
  way.forEach(([x, y], i) => {
    const [u, v] = way[(i + 1) % way.length],
      L = Math.hypot(u - x, v - y),
      n = Math.max(1, Math.round(L / 0.4))
    for (let k = 0; k < n; k++) {
      if (left-- <= 0) [lobe, next, left] = [next, r() - 0.5, 3]
      const d = (next + (lobe - next) * (left / 4)) * by * 1.6 + (r() - 0.5) * by * 0.35
      out.push([x + ((u - x) * k) / n + ((v - y) / L) * d, y + ((v - y) * k) / n - ((u - x) / L) * d])
    }
  })
  return out
}

/** The same outline, `d` metres farther out on every side. */
function grown(ring: readonly V2[], d: number): V2[] {
  const n = ring.length,
    out = Math.sign(ring.reduce((a, [x, y], i) => a + x * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * y, 0))
  return ring.map(([x, y], i) => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]],
      [u, v] = [b[0] - a[0], b[1] - a[1]],
      l = Math.hypot(u, v) || 1
    return [Math.min(21.4, x + (v / l) * d * out), Math.min(195.7, Math.max(143.05, y - (u / l) * d * out))]
  })
}
/** `at` takes a point of the block into the landmark, `z` is the height of the sheeting, `turn` the direction of the house. */
export function hallsRoof(out: Part, at: (x: number, y: number) => V2, z: number, turn: number) {
  const m = out.m,
    flat = (ring: readonly V2[], up: number, p: Paint) =>
      m.face(
        ring.map(([x, y]): V3 => {
          const [a, b] = at(x, y)
          return [a, b, z + up]
        }),
        p,
      ),
    rect = (x0: number, y0: number, x1: number, y1: number, h: number, p: Paint) => {
      const [a, b] = at((x0 + x1) / 2, (y0 + y1) / 2)
      box(m, [a, b, z], x1 - x0, y1 - y0, h, turn, p)
    }
  // ---- moss and dirt, thin layers one above the other
  // prettier-ignore
  for (const [seed, up, p, ring] of [
    ['a', 0.02, PALE, [[14, 194.4], [17.2, 194.1], [17.1, 191.8], [16.8, 189.4], [17.1, 187], [18, 184.9], [18.2, 181.6], [19, 180.6], [19.3, 184.2], [21, 186], [21.4, 195.7], [17.6, 195.8], [14.6, 195.2]]],
    ['b', 0.02, PALE, [[17.9, 170], [18, 172.4], [18.4, 175.6], [18.8, 177.6], [19.8, 177.4], [20.7, 173.8], [21, 166], [21, 159], [20, 156], [20, 150.8], [21.3, 149], [21.2, 143.2], [12.2, 143.2], [12.4, 144.3], [16.8, 144.2], [17.6, 145.4], [17.1, 148.4], [17.6, 151.4], [16.9, 152.4], [16.9, 154.6], [17.6, 157.6], [17.4, 163], [17.9, 165.6], [18.2, 168]]],
    ['c', 0.035, WET, [[13.2, 174.3], [15, 174], [16.8, 173.2], [17, 172.6], [15.6, 172], [14.6, 172.6], [13.4, 173.4]]],
    ['d', 0.056, MOSS, [[17.6, 188.3], [17.9, 186.6], [18.6, 185.4], [19.5, 184.9], [20.4, 185.2], [20.9, 186.4], [21.1, 188.2], [21.4, 191], [21.5, 195.8], [18.3, 195.6], [18.4, 194.6], [17.9, 193.4], [18.4, 192], [18.2, 190.2]]],
    ['e', 0.056, MOSS, [[18.1, 160.2], [17.9, 162.5], [18.1, 164.3], [19, 165.3], [20.5, 165.4], [21, 164], [20.6, 161], [20.2, 158.6], [19.7, 157], [19.5, 154], [18.9, 152.2], [17.5, 152.6], [17.2, 153.8], [17.9, 155.2], [18.4, 157.3], [18.5, 159]]],
    ['f', 0.056, MOSS, [[17.9, 148.6], [18.4, 150.1], [19.3, 150.6], [20.4, 150.2], [21.2, 150.4], [21.2, 143.6], [20.6, 143.8], [19.6, 144.8], [18.6, 146.2], [18, 147.2]]],
    ['g', 0.056, MOSS, [[18.6, 170.2], [18.5, 172.8], [19.4, 173.2], [20.4, 172], [20.6, 170], [20.4, 168.6], [19.4, 168]]],
    ['h', 0.05, DIRT, [[20.9, 170], [21.4, 170], [21.5, 186.5], [21.1, 186.5], [20.9, 180]]],
    ['i', 0.05, DIRT, [[20.6, 150.5], [21.2, 150.5], [21.3, 160.5], [20.6, 158], [20.9, 155], [20.7, 152.5]]],
    ['j', 0.07, DEEP, [[18.7, 188.4], [18.9, 186.6], [19.8, 185.8], [20.5, 186.8], [20.8, 190], [21.1, 194.6], [19.2, 194.4], [18.9, 192]]],
    ['k', 0.07, DEEP, [[18.7, 160.8], [18.6, 163.4], [19.6, 164.6], [20.4, 163.8], [20, 160.6], [19.4, 158.4], [18.9, 158.8]]],
    ['l', 0.07, DEEP, [[18.6, 148.4], [19.2, 149.6], [20.9, 149.4], [20.9, 145], [20, 145.4], [19, 147]]],
  ] as [string, number, Paint, V2[]][]) {
    const edge = frayed(ring, 'roof ' + seed, 0.32),
      r = random('flecks ' + seed)
    if (p === MOSS)
      for (const [d, z, q] of [[0.44, 0.032, THINNER], [0.2, 0.044, THIN]] as const) flat(frayed(grown(ring, d), `roof ${seed} ${d}`, 0.32), z, q) // prettier-ignore
    flat(edge, up, p)
    // it does not end at a line: cushions of a hand's breadth lie before it, fewer and smaller the farther out
    if (p === WET || p === DIRT) continue
    for (let i = 0; i < edge.length * (p === DEEP ? 3 : 2); i++) {
      const k = Math.floor(r() * edge.length),
        [x, y] = edge[k],
        [u, v] = edge[(k + 1) % edge.length],
        L = Math.hypot(u - x, v - y) || 1,
        d = -Math.log(1 - r() * 0.97) * 0.3 - 0.05,
        size = (0.05 + 0.17 * r()) * Math.exp(-d * 0.8),
        [a, b] = [x + (u - x) * r() + ((v - y) / L) * d, y + (v - y) * r() - ((u - x) / L) * d],
        t = r() * 6
      if (a > 21.2 || a < 0 || b < 143.1 || b > 195.6) continue
      flat(Array.from({ length: 6 }, (_, q): V2 => { const e = size * (0.65 + 0.7 * r()); return [a + Math.cos(t + q * 1.0472) * e * 1.2, b + Math.sin(t + q * 1.0472) * e] }), up + 0.004, p) // prettier-ignore
    }
  }
  // the sheets overlap every eleven metres
  for (const y of [151.9, 163.5, 174.7, 185]) flat([[-8.6, y - 0.03], [17, y - 0.03], [17, y + 0.03], [-8.6, y + 0.03]], 0.012, TOP) // prettier-ignore
  // ---- two boxes, a metre high, on frames of slabs
  for (const [x0, y0, x1, y1, a0, b0, a1, b1] of [[3.35, 174.1, 9.85, 181.05, 4.95, 175.35, 8.4, 179.35], [3.15, 151.15, 9.75, 159.7, 4.85, 152.65, 8.15, 158.05]]) {
    rect(x0, y0, x1, y1, 0.09, SLABS)
    rect(a0, b0, a1, b1, 1, RIM)
    rect(a0 + 0.06, b0 + 0.06, a1 - 0.06, b1 - 0.06, 1.02, TOP)
  } // prettier-ignore
  // ---- skylights of clouded glass, most of them in pairs on slabs
  for (const [x0, y0, x1, y1] of [[2.75, 182.9, 5.75, 185], [6.55, 182.95, 9.65, 185], [10.2, 182.9, 13.3, 185], [6.5, 185.4, 9.65, 187.45], [10.2, 185.4, 13.25, 187.4]]) rect(x0, y0, x1, y1, 0.06, FIELD) // prettier-ignore
  const dome = (tint: string): Part => {
    const p = new Part(),
      ring = (w: number, d: number, h: number): V3[] => [[-w, -d, h], [w, -d, h], [w, d, h], [-w, d, h]], // prettier-ignore
      steps = [ring(0.48, 0.59, 0.1), ring(0.45, 0.55, 0.2), ring(0.35, 0.43, 0.31), ring(0.19, 0.23, 0.38), ring(0.07, 0.08, 0.4)]
    box(p.m, [0, 0, 0], 1, 1.22, 0.1, 0, RIM)
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 4; k++)
        p.m.face([steps[i][k], steps[i][(k + 1) % 4], steps[i + 1][(k + 1) % 4], steps[i + 1][k]], { mat: 'paint', tint })
    p.m.face(steps[4], { mat: 'paint', tint })
    return p
  }
  const white = dome('#e2e5e6')
  for (const [x, y] of [[3.62, 184], [4.87, 184], [7.4, 184], [8.65, 184], [11.05, 183.95], [12.35, 183.9], [7.4, 186.4], [8.67, 186.4], [12.35, 186.35], [10.9, 188.25]]) out.put(white, [...at(x, y), z + 0.04], turn) // prettier-ignore
  // one of them has gone yellow
  out.put(dome('#c9bfa2'), [...at(3.62, 186.45), z + 0.02], turn)
  // ---- fans under dark mushroom hoods, and pipes
  const fan = new Part(),
    pipe = new Part()
  lathe(fan.m, [0, 0, 0], [[0.3, 0], [0.3, 0.14], [0.2, 0.16], [0.2, 0.34]], 12, { mat: 'paint', tint: '#333332' }) // prettier-ignore
  lathe(fan.m, [0, 0, 0], [[0.2, 0.33], [0.5, 0.33], [0.5, 0.41], [0.42, 0.52], [0.24, 0.6], [0, 0.63]], 14, { mat: 'metal', tint: '#6b6967' }) // prettier-ignore
  lathe(pipe.m, [0, 0, 0], [[0.3, 0], [0.16, 0.1], [0.16, 1.05], [0.21, 1.08], [0.21, 1.2], [0, 1.26]], 10, { mat: 'metal', tint: '#99a0a2' }) // prettier-ignore
  for (const y of [187.2, 169, 150.2]) for (const x of [14.25, -1.8]) out.put(fan, [...at(x, y), z])
  for (const [x, y] of [[11.15, 180.8], [5.05, 162.8]]) out.put(pipe, [...at(x, y), z]) // prettier-ignore
}
export { SHEET }
