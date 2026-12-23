// What one sees through the big panes on the ground floor: plain rooms with floor, walls, ceiling, lamps and a little furniture,
// real ones behind clear glass. All rooms are boxes along the axes of the building.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'

export type Side = 'S' | 'E' | 'N' | 'W'
type Look = { wall: string; floor: string; ceil: string }
export const FOYER: Look = { wall: '#b9b4a6', floor: '#77736b', ceil: '#bdbab1' },
  INN: Look = { wall: '#8d7a63', floor: '#5f4d3b', ceil: '#a49c8c' },
  SHOP: Look = { wall: '#bcb8ad', floor: '#837c70', ceil: '#b5b2aa' },
  DESKS: Look = { wall: '#aeb1ab', floor: '#5e6266', ceil: '#b9bab5' }
/** Things in a room get less light than those in the street. */
const K = 0.55,
  WOOD: Paint = { mat: 'wood', tint: '#7d5b3b', k: K },
  PALE: Paint = { mat: 'plaster', tint: '#cfcbc0', k: K },
  BLACK: Paint = { mat: 'paint', tint: '#2b2e31' },
  STEEL: Paint = { mat: 'metal', tint: '#8c9194', k: K }

/** The inside of a box-shaped room; `open` names the sides that are glass. It gets darker away from the windows. */
export function room(p: Part, [x0, y0, x1, y1]: readonly number[], open: string, z0: number, z1: number, look: Look) {
  const m = p.m,
    ring: V2[] = [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    gap = (q: V3) =>
      Math.min(
        open.includes('S') ? q[1] - y0 : 99,
        open.includes('E') ? x1 - q[0] : 99,
        open.includes('N') ? y1 - q[1] : 99,
        open.includes('W') ? q[0] - x0 : 99,
      ),
    shade = (q: V3) => 0.16 + 0.5 / (1 + Math.max(0, gap(q)) * 0.4),
    paint = (tint: string): Paint => ({ mat: 'plaster', tint }),
    at = (z: number) => ring.map((q): V3 => [q[0], q[1], z])
  m.face(at(z0), paint(look.floor), [], shade)
  m.face(at(z1).reverse(), paint(look.ceil), [], shade)
  // a second, hidden skin a hand further out keeps the sun from shining through the edges
  const g = (s: Side, v: number) => (open.includes(s) ? 0 : v),
    skin: V2[] = [
      [x0 - g('W', 0.1), y0 - g('S', 0.1)],
      [x1 + g('E', 0.1), y0 - g('S', 0.1)],
      [x1 + g('E', 0.1), y1 + g('N', 0.1)],
      [x0 - g('W', 0.1), y1 + g('N', 0.1)],
    ]
  m.face(skin.map((q): V3 => [q[0], q[1], z1 + 0.08]), paint(look.ceil)) // prettier-ignore
  m.paint(paint(look.wall))
  ;(['S', 'E', 'N', 'W'] as const).forEach((s, i) => {
    if (open.includes(s)) return
    const [a, b] = [ring[i], ring[(i + 1) % 4]],
      k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3))
    for (let j = 0; j < k; j++) {
      const [q, r] = [j / k, (j + 1) / k].map((t): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
      const quad: V3[] = [[r[0], r[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [r[0], r[1], z1]] // prettier-ignore
      m.face(quad, undefined, [], shade)
    }
    const [c, d] = [skin[i], skin[(i + 1) % 4]]
    m.face([[c[0], c[1], z0 - 0.1], [d[0], d[1], z0 - 0.1], [d[0], d[1], z1 + 0.08], [c[0], c[1], z1 + 0.08]]) // prettier-ignore
  })
}

/** Round table with two chairs. */
function table(cloth: boolean): Part {
  const p = new Part()
  lathe(p.m, [0, 0, 0], [[0.24, 0], [0.03, 0.03], [0.03, 0.71]], 8, BLACK) // prettier-ignore
  lathe(p.m, [0, 0, 0.71], [[0, 0], [0.4, 0.01], [0.4, 0.04], [0, 0.04]], 12, cloth ? PALE : WOOD) // prettier-ignore
  for (const s of [-1, 1]) chair(p, s * 0.74, 0, s)
  return p
}
function chair(p: Part, x: number, y: number, s: number, paint = WOOD) {
  box(p.m, [x, y, 0.42], 0.42, 0.42, 0.04, 0, paint, true)
  box(p.m, [x + s * 0.2, y, 0.46], 0.04, 0.42, 0.42, 0, paint, true)
  for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) box(p.m, [x + a, y + b, 0], 0.03, 0.03, 0.42, 0, BLACK)
}
/** Desk with a screen and a chair behind it. */
function desk(): Part {
  const p = new Part()
  box(p.m, [0, 0, 0.7], 1.6, 0.8, 0.04, 0, PALE, true)
  for (const x of [-0.75, 0.75]) box(p.m, [x, 0, 0], 0.05, 0.7, 0.7, 0, STEEL)
  box(p.m, [0.1, 0.1, 0.86], 0.55, 0.04, 0.34, 0, BLACK, true)
  box(p.m, [0.1, 0.14, 0.74], 0.06, 0.06, 0.14, 0, BLACK)
  box(p.m, [-0.45, -0.1, 0.74], 0.24, 0.3, 0.07, 0, { mat: 'plain', tint: '#a34f3a' })
  box(p.m, [0.1, 0.75, 0.45], 0.48, 0.46, 0.06, 0, BLACK, true)
  box(p.m, [0.1, 0.98, 0.5], 0.46, 0.05, 0.55, 0, BLACK, true)
  lathe(p.m, [0.1, 0.75, 0], [[0.26, 0], [0.03, 0.05], [0.03, 0.45]], 8, BLACK) // prettier-ignore
  return p
}
/** Low stand with folded goods, or a board of leaflets: coloured blocks in rows. */
function stand(w: number, h: number, seed: string): Part {
  const p = new Part(),
    r = random(seed),
    rows = Math.max(1, Math.round(h / 0.42)),
    tints = ['#8f897c', '#5b6872', '#7e4a39', '#aba594', '#4f5a4c', '#8f7547', '#3a3f45', '#6b6470']
  box(p.m, [0, 0.2, 0], w, 0.04, h, 0, WOOD)
  for (const x of [-w / 2, w / 2]) box(p.m, [x, 0, 0], 0.04, 0.42, h, 0, WOOD)
  for (let j = 0; j < rows; j++) {
    const z = 0.06 + (j * h) / rows
    box(p.m, [0, 0, z - 0.03], w, 0.42, 0.03, 0, WOOD, true)
    for (let u = -w / 2 + 0.06; u < w / 2 - 0.22;) {
      const b = 0.14 + r() * 0.26
      if (r() > 0.18)
        box(p.m, [u + b / 2, -0.02, z], Math.min(b, w / 2 - 0.04 - u) - 0.03, 0.3, (h / rows) * (0.35 + r() * 0.45), 0, { mat: 'plain', tint: r.pick(tints), k: 0.45 }) // prettier-ignore
      u += b
    }
  }
  return p
}
/** Potted plant with upright leaves. */
function plant(): Part {
  const p = new Part(),
    r = random('plant')
  lathe(p.m, [0, 0, 0], [[0.17, 0], [0.23, 0.42], [0.19, 0.42], [0.19, 0.38], [0, 0.38]], 12, { mat: 'plain', tint: '#d8d5cc' }) // prettier-ignore
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      h = 0.7 + r() * 0.7,
      s = 0.18 + r() * 0.34,
      [c, q] = [Math.cos(a), Math.sin(a)],
      leaf: V3[] = [
        [c * 0.05, q * 0.05, 0.4],
        [c * s * 0.6 - q * 0.06, q * s * 0.6 + c * 0.06, 0.4 + h * 0.65],
        [c * s * 1.3, q * s * 1.3, 0.4 + h],
        [c * s * 0.6 + q * 0.06, q * s * 0.6 - c * 0.06, 0.4 + h * 0.65],
      ]
    p.m.face(leaf, { mat: 'plain', tint: i % 3 ? '#4f6b3a' : '#5f7d45' })
    p.m.face([...leaf].reverse())
  }
  return p
}
function bench(): Part {
  const p = new Part()
  box(p.m, [0, 0, 0.4], 1.8, 0.45, 0.06, 0, WOOD, true)
  for (const x of [-0.7, 0.7]) box(p.m, [x, 0, 0], 0.05, 0.4, 0.4, 0, STEEL)
  return p
}
/** Lamp on a cable for the restaurant; it hangs from z = 0 down. */
function lamp(): Part {
  const p = new Part()
  lathe(p.m, [0, 0, -1.1], [[0.19, 0], [0.15, 0.14], [0.012, 0.19], [0.012, 1.1]], 10, BLACK) // prettier-ignore
  lathe(p.m, [0, 0, -1.12], [[0, 0], [0.14, 0.04]], 10, { mat: 'glow', tint: '#e9c690' }) // prettier-ignore
  return p
}
const stock = new Map<string, Part>()
const get = (key: string, make: () => Part): Part => {
  if (!stock.has(key)) stock.set(key, make())
  return stock.get(key)!
}

/** Puts furniture into a room. `face` is the side one mainly looks in from; `kind` says what goes on there. */
export function furnish(
  p: Part,
  r: readonly number[],
  face: Side,
  z0: number,
  z1: number,
  kind: 'foyer' | 'inn' | 'shop' | 'desks',
  seed: number,
) {
  const turn = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 }[face],
    along = face === 'S' || face === 'N',
    [w, d] = along ? [r[2] - r[0], r[3] - r[1]] : [r[3] - r[1], r[2] - r[0]],
    [cx, cy] = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2],
    [c, s] = [Math.cos(turn), Math.sin(turn)],
    /** a: along the front from the middle, b: metres behind the glass */
    put = (q: Part, a: number, b: number, z = z0, t = 0) => {
      const y = b - d / 2
      p.put(q, [cx + a * c - y * s, cy + a * s + y * c, z], turn + t)
    },
    rnd = random('room' + seed)
  if (kind === 'inn') {
    for (let a = -w / 2 + 1.5; a < w / 2 - 1.2; a += 2.5)
      for (const [b, o] of [
        [1.1, 0],
        [3, 0.8],
      ]) {
        if (rnd() < 0.12) continue
        put(get('table1', () => table(true)), a + o, b, z0, rnd() * 0.5) // prettier-ignore
        if (b < 2) put(get('lamp', lamp), a + o, b + 0.9, z1)
      }
    // two bars along the back, each with its shelf of bottles
    const bar = get('bar', () => {
      const q = new Part()
      box(q.m, [0, 0, 0], 7, 0.6, 1.08, 0, { mat: 'wood', tint: '#4d3a2b', k: K })
      box(q.m, [0, 0, 1.08], 7.2, 0.72, 0.05, 0, BLACK, true)
      return q
    })
    for (const a of [-w / 4, w / 4]) {
      put(bar, a, d - 1.5)
      for (const o of [-1.4, 1.4]) put(get('bottles', () => stand(2.6, 1.9, 'bar')), a + o, d - 0.3) // prettier-ignore
    }
  } else if (kind === 'desks') {
    for (let a = -w / 2 + 1.3; a < w / 2 - 1; a += 2.7) put(get('desk', desk), a, 2.1, z0, rnd() < 0.5 ? 0 : Math.PI)
    for (let a = -w / 2 + 1.5; a < w / 2 - 1; a += 2.9)
      put(
        get('files', () => stand(2, 1.9, 'files')),
        a,
        d - 0.3,
      )
  } else if (kind === 'shop') {
    for (let a = -w / 2 + 1.1; a < w / 2 - 0.9; a += 1.9) {
      put(
        get('low' + (seed % 2), () => stand(1.5, 0.85, 'low' + (seed % 2))),
        a,
        1.3,
      )
      if (rnd() < 0.7)
        put(
          get('high' + (seed % 3), () => stand(1.8, 2.1, 'high' + (seed % 3))),
          a,
          d - 0.3,
        )
    }
    put(get('desk', desk), w / 2 - 1.4, d / 2 + 0.6, z0, 0.4)
  } else {
    for (let a = -w / 2 + 2.4; a < w / 2 - 1.5; a += 4.6) {
      put(get('bench', bench), a, 1.4)
      if (rnd() < 0.7) put(get('plant', plant), a + 1.6, 1.3, z0, rnd() * 6)
      if (rnd() < 0.6 && d < 6)
        put(
          get('leaflets', () => stand(1.4, 1.7, 'leaflets')),
          a + 0.6,
          d - 0.35,
        )
    }
  }
  // round lamps in the ceiling, two rows; the restaurant has its own
  if (kind === 'inn') return
  const spot = get('spot', () => {
    const q = new Part()
    lathe(q.m, [0, 0, -0.05], [[0, 0], [0.17, 0], [0.19, 0.05]], 12, { mat: 'glow', tint: '#b8b19c' }) // prettier-ignore
    return q
  })
  for (let a = -w / 2 + 1.2; a < w / 2 - 0.6; a += 2.4) for (const b of [1.3, 3.7]) if (b < d - 0.6) put(spot, a, b, z1)
}
