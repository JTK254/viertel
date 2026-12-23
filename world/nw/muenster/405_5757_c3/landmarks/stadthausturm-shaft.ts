// The shaft of the Stadthausturm: open gateway at the foot, bay window with copper roof, clock, three storeys of columns above.
import { opening } from '../../../../../kit/building.ts'
import { mould, relief, volute } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { mix } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random } from '../../../../../kit/shapes.ts'
import { streaked } from './stadthausturm-spire.ts'
import {
  AGED,
  blocks,
  cornice,
  crossWindow,
  DARK,
  disc,
  EAST,
  FAR,
  halfColumn,
  HX,
  HY,
  JOINT,
  ledge,
  NORTH,
  PALE,
  patches,
  type Rect,
  SOOT,
  SOUTH,
  SQUARE,
  stone,
  teeth,
  TRIM,
  WEST,
  Z,
} from './stadthausturm-stone.ts'

/** Gateways: left and right jamb, springing, rise of the flat arch; the walls round the hall inside are as thick as DEEP. */
const GATE_W = { u0: 1.9, u1: 4.88 },
  GATE_S = { u0: 2.06, u1: 5.0 },
  SPRING = 3.32,
  RISE = 0.28,
  DEEP = 0.95,
  CEILING = 3.95,
  W = HX * 2,
  D = HY * 2
const PLASTER: Paint = { mat: 'plaster', tint: '#cfc2a8' },
  COPPER: Paint = { mat: 'plain', tint: '#7fb3a2' },
  GILT: Paint = { mat: 'plain', tint: '#f3ecd2' }

const clamp = (x: number) => Math.max(0, Math.min(1, x))
/** How sooty the stones are: black above and at the corners, pale where they were renewed around the gate and the clock. */
const sootWest = (u: number, v: number) => {
    if (v < 4.6) return u < 0.7 || u > W - 0.6 ? 0.3 : 0.06
    if (v > 12.4 && v < 15.6 && u > 1.7 && u < 5) return 0.2
    if (v > 18) return 0.1
    return v < 6 ? 0.3 : v < 9.5 ? 0.72 : 0.93
  },
  sootSouth = (u: number, v: number) => {
    if (v > 18) return 0.1
    if (u < 0.75) return v < 4.5 ? 0.3 : 0.78
    const edge = u < 3.2 ? 8.6 + u * 2.3 : u < 4.6 ? 16 : 16.4 - (u - 4.6) * 1.1
    return clamp((v - edge) / 1.2 + 0.3) * 0.88 * (v > edge - 0.4 ? 1 : 0) + 0.05
  },
  sootSide = (u: number, v: number) => (v < 5 ? 0.25 : v > 18 ? 0.12 : 0.72),
  sootRow = (u: number, v: number) => (v > 22.1 ? 0.1 : v < 20.2 ? 0.95 : 0.74)

/** Wall behind the blocks: joint colour, with the real openings. */
function backing(m: Mesh, f: Face, L: number, z0: number, z1: number, holes: V2[][], p: Paint = JOINT) {
  const ring = (q: readonly V2[]) => q.map(([u, v]) => f.at(u, v, -0.02))
  m.face(
    ring([
      [0, z0],
      [L, z0],
      [L, z1],
      [0, z1],
    ]),
    p,
    holes.map(ring),
  )
}
const around = (u: number, v: number, w: number, h: number): Rect => [u - w / 2 - 0.13, v - 0.12, u + w / 2 + 0.13, v + h + 0.13]
const cut = (u: number, v: number, w: number, h: number): V2[] => opening(u - w / 2, v, u + w / 2, v + h, 0) as V2[]

/** Gateway with a flat arch of long wedge stones; `ribs` adds the raised ribs of the south side. */
function gate(out: Part, f: Face, g: { u0: number; u1: number }, ribs: boolean): Rect[] {
  const m = out.m,
    rnd = random('gate' + ribs),
    mid = (g.u0 + g.u1) / 2,
    half = (g.u1 - g.u0) / 2,
    arch = (u: number) => SPRING + RISE * (1 - ((u - mid) / half) ** 2),
    top = 4.72,
    n = 11,
    lean = 0.42
  for (let i = 0; i < n; i++) {
    const a = g.u0 + ((g.u1 - g.u0) * i) / n,
      b = g.u0 + ((g.u1 - g.u0) * (i + 1)) / n,
      up = (u: number) => u + ((u - mid) / half) * lean,
      s = 0.006
    m.face([f.at(a + s, arch(a), 0), f.at(b - s, arch(b), 0), f.at(up(b) - s, top, 0), f.at(up(a) + s, top, 0)], {
      mat: 'plain',
      tint: '#a89a7f',
      k: rnd.range(0.92, 1.06),
    })
    // underside of the arch
    m.face([f.at(a, arch(a), 0), f.at(a, arch(a), -DEEP), f.at(b, arch(b), -DEEP), f.at(b, arch(b), 0)], TRIM)
  }
  for (const s of [-1, 1]) {
    const e = mid + s * half,
      q: V3[] = [f.at(e, SPRING, 0), f.at(e + s * lean, top, 0), f.at(e + s * lean, SPRING, 0)]
    m.face(s > 0 ? [q[0], q[2], q[1]] : q, PALE)
    // jambs
    const j: V3[] = [f.at(e, -0.5, 0), f.at(e, -0.5, -DEEP), f.at(e, SPRING, -DEEP), f.at(e, SPRING, 0)]
    m.face(s > 0 ? j.reverse() : j, { mat: 'dressed', tint: '#8d8068' })
  }
  if (ribs)
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.5) / 8,
        u = g.u0 + 0.08 + (g.u1 - g.u0 - 0.16) * t,
        x = u + ((u - mid) / half) * 0.3,
        z0 = arch(u) + 0.03,
        w = 0.055,
        P = (c: number, z: number, d: number) => f.at(c, z, d)
      m.paint(stone('#91836a'))
      m.face([P(u - w, z0, 0.13), P(u + w, z0, 0.13), P(x + w, 5.02, 0.05), P(x - w, 5.02, 0.05)])
      m.face([P(u - w, z0, 0), P(u - w, z0, 0.13), P(x - w, 5.02, 0.05), P(x - w, 5.02, 0)])
      m.face([P(u + w, z0, 0.13), P(u + w, z0, 0), P(x + w, 5.02, 0), P(x + w, 5.02, 0.05)])
      m.face([P(x - w, 5.02, 0.05), P(x + w, 5.02, 0.05), P(x + w, 5.02, 0), P(x - w, 5.02, 0)])
      m.face([P(u - w, z0, 0), P(u + w, z0, 0), P(u + w, z0, 0.13), P(u - w, z0, 0.13)])
    }
  return [
    [g.u0, -0.5, g.u1, SPRING],
    [g.u0 - lean, SPRING, g.u1 + lean, top],
  ]
}
/** The hall behind the two gateways, with steps up to the tower door. */
function hall(out: Part) {
  const m = out.m,
    x = HX - DEEP,
    y = HY - DEEP,
    P: Paint = { mat: 'dressed', tint: '#756956' },
    side = (f: Face, L: number, g?: { u0: number; u1: number }) => {
      const b: V2[] = [
        [0, -0.4],
        [L, -0.4],
        [L, CEILING],
        [0, CEILING],
      ]
      m.face(
        b.map(q => f.at(q[0], q[1])),
        P,
        g ? [(opening(g.u0, -0.3, g.u1, SPRING + RISE, RISE) as V2[]).map(q => f.at(q[0], q[1]))] : [],
      )
    }
  // seen from inside: west, south, east, north
  side(new Face([x, -y, 0], [0, 1, 0]), 2 * x, { u0: x + HX - GATE_W.u1, u1: x + HX - GATE_W.u0 })
  side(new Face([x, y, 0], [-1, 0, 0]), 2 * y, { u0: y + HY - GATE_S.u1, u1: y + HY - GATE_S.u0 })
  side(new Face([-x, y, 0], [0, -1, 0]), 2 * x)
  const n = new Face([-x, -y, 0], [1, 0, 0])
  side(n, 2 * y)
  m.face(
    [
      [-x, y, CEILING],
      [x, y, CEILING],
      [x, -y, CEILING],
      [-x, -y, CEILING],
    ],
    { mat: 'plaster', tint: '#7d7362' },
  )
  // steps along the north wall and the door above them
  const c = 0.55
  for (let i = 0; i < 4; i++) {
    const w = 1.5 - i * 0.3
    for (const t of [m, out.hit])
      box(t, [-x + w / 2, c, -0.3], w, 1.7, 0.3 + (i + 1) * 0.165, 0, t === m ? { mat: 'plain', tint: '#7b705d' } : undefined)
  }
  const d = y + c
  n.block(m, d - 0.68, 0.66, d + 0.68, 3.1, 0, 0.08, TRIM)
  n.panel(m, d - 0.52, 0.66, d + 0.52, 2.94, 0.085, { mat: 'wood', tint: '#4b3a29' })
  n.panel(m, d - 0.4, 1.5, d + 0.4, 2.8, 0.09, { mat: 'glow', tint: '#7d653e' })
}

/** The bay window over the west gate. Origin: middle of its foot on the wall, z = 0 at the pavement. */
function bay(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    h = 2.12,
    out = 0.76,
    z = { foot: 5.32, sill: 6.55, mid: 7.76, head: 8.98, eave: 9.42, roof: 12.5 },
    ring: V2[] = [
      [-h, 0],
      [-h, -out],
      [h, -out],
      [h, 0],
    ],
    front = new Face([-h, -out, 0], [0, -1, 0])
  // roof: a steep copper hood
  const e = h + 0.12,
    o = out + 0.12,
    t = 1.12
  m.paint(COPPER)
  if (!fine) m.face([f.at(-e, z.eave, o), f.at(e, z.eave, o), f.at(t, z.roof, 0.04), f.at(-t, z.roof, 0.04)])
  else {
    // sheets of copper with rain marks; one rusty run down the middle
    const r = random('hood'),
      cols = 30,
      rows = 9,
      run = Array.from({ length: cols + 1 }, () => [r() ** 1.6, r.range(0.3, 1)]),
      top = f.at(0, z.roof, 0.04),
      low = f.at(0, z.eave, o),
      l = Math.hypot(low[1] - top[1], z.roof - z.eave),
      n: V3 = [0, -(z.roof - z.eave) / l, (top[1] - low[1]) / l]
    streaked(
      m,
      rows,
      cols,
      (i, k) => {
        const v = i / rows,
          x = (2 * k) / cols - 1,
          u = x * (e + (t - e) * v)
        return { p: f.at(u, z.eave + (z.roof - z.eave) * v, o + (0.04 - o) * v), n, u, v: v * l }
      },
      (i, k) => {
        const v = i / rows,
          [a, b] = run[k],
          c = mix('#86bcaa', '#4c7c70', Math.min(1, a * Math.max(0, 1 - (1 - v) / b) + 0.25 * v)),
          x = Math.abs(k - cols / 2)
        return x < 2 ? mix(c, '#a59a5e', (0.55 - 0.2 * x) * (1 - Math.abs(v - 0.45))) : c
      },
    )
    m.paint(COPPER)
  }
  m.face([f.at(-e, z.eave, 0), f.at(-e, z.eave, o), f.at(-t, z.roof, 0.04), f.at(-t, z.roof, 0)])
  m.face([f.at(e, z.eave, o), f.at(e, z.eave, 0), f.at(t, z.roof, 0), f.at(t, z.roof, 0.04)])
  if (!fine) {
    front.panel(m, 0, z.foot, 2 * h, z.eave, 0, FAR.mixed)
    for (const s of [-1, 1]) new Face([s * h, s < 0 ? 0 : -out, 0], [s, 0, 0]).panel(m, 0, z.foot, out, z.eave, 0, FAR.mixed)
    m.face([f.at(-h, z.foot, 0), f.at(h, z.foot, 0), f.at(h, z.foot, out), f.at(-h, z.foot, out)], FAR.dark)
    return p
  }
  for (let i = -4; i <= 4; i++) {
    // standing seams
    const a = (i / 4.6) * e,
      b = (i / 4.6) * t,
      w = 0.018
    m.face([f.at(a - w, z.eave, o + 0.03), f.at(a + w, z.eave, o + 0.03), f.at(b + w, z.roof, 0.07), f.at(b - w, z.roof, 0.07)], {
      mat: 'plain',
      tint: '#5f9384',
    })
  }
  m.face([f.at(-e, z.eave, 0), f.at(e, z.eave, 0), f.at(e, z.eave, o), f.at(-e, z.eave, o)], AGED)
  // body
  const w = 0.54,
    gap = 0.17,
    n = 4,
    from = h - (n * w + (n - 1) * gap) / 2,
    holes: V2[][] = []
  const look = {
    w,
    h: 1,
    sill: 0,
    sashes: 1,
    transom: 0,
    bars: [1, 1] as [number, number],
    fw: 0.055,
    deep: 0.16,
    arch: 0,
    room: 'office' as const,
    frame: '#e8e5db',
  }
  for (let i = 0; i < n; i++)
    for (const [a, b] of [
      [z.sill + 0.1, z.mid - 0.07],
      [z.mid + 0.09, z.head],
    ]) {
      const u = from + i * (w + gap),
        q: V2[] = [
          [u, a],
          [u + w, a],
          [u + w, b],
          [u, b],
        ]
      holes.push(q)
      p.panes.add(front, u, a, u + w, b, -0.13, { ...look, h: b - a }, 0.17 * i + a / 9)
      q.forEach((c, k) => {
        const d = q[(k + 1) % 4]
        m.face([front.at(c[0], c[1]), front.at(d[0], d[1]), front.at(d[0], d[1], -0.14), front.at(c[0], c[1], -0.14)], TRIM)
      })
    }
  const BODY = stone('#94825f'),
    under = (u: number) => z.foot + 0.3 * (1 - ((u - h) / (h - 0.75)) ** 2 > 0 ? 1 - ((u - h) / (h - 0.75)) ** 2 : 0),
    low: V2[] = Array.from({ length: 13 }, (_, i): V2 => [(2 * h * i) / 12, under((2 * h * i) / 12)])
  m.face([...low.map(q => front.at(q[0], q[1])), front.at(2 * h, z.eave - 0.1), front.at(0, z.eave - 0.1)], BODY, [
    ...holes.map(q => q.map(c => front.at(c[0], c[1]))),
  ])
  for (let i = 0; i + 1 < low.length; i++)
    m.face(
      [
        front.at(low[i][0], low[i][1], -out),
        front.at(low[i + 1][0], low[i + 1][1], -out),
        front.at(low[i + 1][0], low[i + 1][1]),
        front.at(low[i][0], low[i][1]),
      ],
      AGED,
    )
  for (const s of [-1, 1]) new Face([s * h, s < 0 ? 0 : -out, 0], [s, 0, 0]).panel(m, 0, z.foot, out, z.eave - 0.1, 0, BODY)
  // courses
  const run = (prof: V2[], at: number, c = TRIM) => ledge(m, ring, prof, at, c)
  // thick roll along the lower edge, it follows the flat arch
  mould(
    m,
    front,
    [[-0.09, z.foot], ...low, [2 * h + 0.09, z.foot]],
    [
      [-0.05, -0.05],
      [0.06, -0.05],
      [0.13, 0.0],
      [0.14, 0.06],
      [0.09, 0.12],
      [0.06, 0.12],
      [0.05, 0.18],
      [0, 0.19],
    ],
    SOOT,
  )
  for (const s of [-1, 1])
    new Face([s * h, s < 0 ? 0 : -out, 0], [s, 0, 0]).block(m, 0, z.foot - 0.05, out, z.foot + 0.14, -0.02, 0.1, SOOT)
  run(
    [
      [0, -0.08],
      [0.09, 0],
      [0.09, 0.05],
      [0, 0.07],
    ],
    z.sill,
  )
  run(
    [
      [0, -0.04],
      [0.06, 0],
      [0.06, 0.04],
      [0, 0.06],
    ],
    z.mid,
  )
  run(
    [
      [0, -0.3],
      [0.04, -0.28],
      [0.04, -0.14],
      [0.12, -0.04],
      [0.12, 0],
    ],
    z.eave,
  )
  // strips with sunk panels, arabesques left plain
  const strip = (F: Face, u: number, half: number, a: number, b: number) => {
    F.block(m, u - half, a, u + half, b, 0, 0.05, stone('#988a70'))
    // carved leaves, seen as a string of small pointed bosses
    const c = half * 0.72,
      n = Math.max(2, Math.round((b - a - 0.1) / 0.15)),
      e = (b - a - 0.1) / n
    for (let i = 0; i < n; i++) {
      const v = a + 0.05 + (i + 0.5) * e,
        q: V3[] = [F.at(u - c, v, 0.052), F.at(u, v - e * 0.46, 0.052), F.at(u + c, v, 0.052), F.at(u, v + e * 0.46, 0.052)],
        tip = F.at(u, v - 0.01, 0.095)
      m.paint(i % 2 ? TRIM : stone('#8f7d5b'))
      for (let k = 0; k < 4; k++) m.face([q[k], q[(k + 1) % 4], tip])
    }
  }
  const rows: V2[] = [
    [z.foot + 0.42, z.sill - 0.09],
    [z.sill + 0.08, z.mid - 0.05],
    [z.mid + 0.07, z.eave - 0.32],
  ]
  for (const [a, b] of rows) {
    for (let i = 0; i <= n; i++) {
      const u = from - gap / 2 + i * (w + gap)
      if (a < z.sill - 0.2) {
        strip(front, u, 0.075, a, b)
        continue
      }
      // slender turned columns between the windows
      const t = b - a
      front.block(m, u - 0.075, a, u + 0.075, b, 0, 0.03, BODY)
      lathe(
        m,
        [u - h, -out - 0.045, a],
        [
          [0.068, 0],
          [0.068, 0.06],
          [0.045, 0.1],
          [0.052, t * 0.36],
          [0.068, t * 0.39],
          [0.05, t * 0.43],
          [0.038, t - 0.16],
          [0.05, t - 0.13],
          [0.045, t - 0.1],
          [0.075, t - 0.02],
          [0.075, t],
        ],
        8,
        stone('#a8946e'),
        Math.PI * 0.95,
        Math.PI * 2.05,
      )
    }
    for (const u of [0.13, 0.6]) for (const v of [u, 2 * h - u]) strip(front, v, u < 0.3 ? 0.1 : 0.07, a, b)
    for (const s of [-1, 1]) {
      const F = new Face([s * h, s < 0 ? 0 : -out, 0], [s, 0, 0])
      strip(F, 0.12, 0.08, a, b)
      strip(F, out - 0.12, 0.08, a, b)
    }
  }
  for (let i = 0; i < n; i++)
    for (const s of [-0.13, 0.13]) {
      const u = from + w / 2 + i * (w + gap) + s
      disc(m, front, u, 6.05, 0.115, 0, 0.04, TRIM, 14)
      disc(m, front, u, 6.05, 0.08, 0.04, 0.045, SOOT, 12)
      disc(m, front, u, 6.05, 0.05, 0.04, 0.07, TRIM, 10)
    }
  teeth(m, front, 0.04, 2 * h - 0.04, z.eave - 0.24, 0.04, 0.085, TRIM, 0.17, 0.1)
  // four stout brackets carry it: a scroll at the top, a smaller one at the foot
  for (const u of [-1.84, -1.32, 1.32, 1.84]) {
    const c = 0.13,
      pr: V2[] = [
        [0, 4.56],
        [0.13, 4.56],
        [0.2, 4.66],
        [0.2, 4.8],
        [0.27, 4.93],
        [0.42, 5.02],
        [0.58, 5.04],
        [0.66, 5.14],
        [0.66, z.foot + 0.04],
        [0, z.foot + 0.04],
      ]
    m.paint(AGED)
    for (let i = 0; i + 1 < pr.length; i++)
      m.face([
        f.at(u - c, pr[i][1], pr[i][0]),
        f.at(u + c, pr[i][1], pr[i][0]),
        f.at(u + c, pr[i + 1][1], pr[i + 1][0]),
        f.at(u - c, pr[i + 1][1], pr[i + 1][0]),
      ])
    m.face(pr.map(q => f.at(u + c, q[1], q[0])))
    m.face(pr.map(q => f.at(u - c, q[1], q[0])).reverse())
    m.paint(TRIM)
    volute(m, f.at(u, 5.15, 0.55), [1, 0, 0], 0.15, 2 * c + 0.03)
    volute(m, f.at(u, 4.64, 0.14), [1, 0, 0], 0.1, 2 * c + 0.03)
    // rib down the front
    m.paint(TRIM)
    for (let i = 1; i < 5; i++)
      m.face([
        f.at(u - 0.04, pr[i][1], pr[i][0] + 0.025),
        f.at(u + 0.04, pr[i][1], pr[i][0] + 0.025),
        f.at(u + 0.04, pr[i + 1][1], pr[i + 1][0] + 0.025),
        f.at(u - 0.04, pr[i + 1][1], pr[i + 1][0] + 0.025),
      ])
  }
  return p
}

/** Dial with raised Roman numerals straight on the stone. Origin: its middle. */
function dial(r: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0])
  if (!fine) {
    disc(m, f, 0, 0, r, 0, 0.14, stone('#a69d80'), 12)
    return p
  }
  // a thin blue-green ring and a pale band under the numerals; in the middle the wall itself shows
  const round = (k: number, d: number) =>
      Array.from({ length: 48 }, (_, i): V3 => f.at(Math.cos((i / 48) * 6.28319) * k, Math.sin((i / 48) * 6.28319) * k, d)),
    ringOf = (a: number, b: number, d: number, p: Paint) => {
      const A = round(a, d),
        B = round(b, d),
        edge = round(a, 0)
      m.face(A, p, [B])
      A.forEach((q, i) => m.face([edge[i], edge[(i + 1) % 48], A[(i + 1) % 48], q]))
    }
  ringOf(r, r * 0.935, 0.05, { mat: 'plain', tint: '#93a79c' })
  ringOf(r * 0.935, r * 0.6, 0.03, stone('#aba27d'))
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.28319
    disc(m, f, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 0.018, 0, 0.03, GILT, 6)
  }
  const bar = (a: V2, b: V2, w: number, at: number) => {
    // drawn upright, then turned round the dial so that every foot points to the middle
    const c = Math.cos(at),
      s = Math.sin(at),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n: V2 = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w],
      q = (x: number, y: number) => f.at(x * c + y * s, y * c - x * s, 0.09)
    m.face([q(a[0] - n[0], a[1] - n[1]), q(b[0] - n[0], b[1] - n[1]), q(b[0] + n[0], b[1] + n[1]), q(a[0] + n[0], a[1] + n[1])], GILT)
  }
  const r0 = r * 0.63,
    r1 = r * 0.9
  'XII I II III IIII V VI VII VIII IX X XI'.split(' ').forEach((s, i) => {
    const at = (i / 12) * Math.PI * 2,
      wide = [...s].map(c => (c === 'I' ? 0.066 : 0.145)),
      sum = wide.reduce((a, b) => a + b, 0)
    let x = -sum / 2
    ;[...s].forEach((c, k) => {
      const w = wide[k],
        a = x + 0.012,
        b = x + w - 0.012,
        mid = x + w / 2
      if (c === 'I') bar([mid, r0], [mid, r1], 0.024, at)
      if (c === 'V') {
        bar([mid, r0], [a, r1], 0.022, at)
        bar([mid, r0], [b, r1], 0.022, at)
      }
      if (c === 'X') {
        bar([a, r0], [b, r1], 0.022, at)
        bar([b, r0], [a, r1], 0.022, at)
      }
      x += w
    })
  })
  bar([0, -0.14], [0, r * 0.5], 0.035, 5.35)
  bar([0, -0.18], [0, r * 0.8], 0.026, 0.95)
  disc(m, f, 0, 0, 0.06, 0.065, 0.11, GILT, 10)
  return p
}

/** Corner bracket under the lowest columns: a leafy hollow with a moulded plate. The masks between the leaves are left out. */
function bracket(m: Mesh, x: number, y: number, fine: boolean) {
  const l = 0.92,
    path: V2[] = [
      [x - Math.sign(x) * l, y],
      [x, y],
      [x, y - Math.sign(y) * l],
    ]
  if (x * y > 0) path.reverse()
  ledge(
    m,
    path,
    fine
      ? [
          [0, -0.78],
          [0.06, -0.74],
          [0.12, -0.62],
          [0.25, -0.48],
          [0.31, -0.32],
          [0.3, -0.26],
          [0.36, -0.22],
          [0.38, -0.14],
          [0.45, -0.08],
          [0.45, 0],
          [0, 0.03],
        ]
      : [
          [0, -0.78],
          [0.36, -0.22],
          [0.42, 0],
          [0, 0.02],
        ],
    Z.corbel,
    fine ? AGED : FAR.dark,
  )
  if (!fine) return
  for (const F of [new Face([0, y, 0], [0, Math.sign(y), 0]), new Face([x, 0, 0], [Math.sign(x), 0, 0])]) {
    const c = F.uv([x, y, 0])[0],
      s = -Math.sign(c)
    // carved mass under the plate: a leaning field of leaves and knots that meets its neighbour at the corner
    const foot: V2 = [Z.corbel - 0.82, 0.05],
      head: V2 = [Z.corbel - 0.2, 0.4],
      len = Math.hypot(head[0] - foot[0], head[1] - foot[1]),
      up = (head[0] - foot[0]) / len,
      lean = (head[1] - foot[1]) / len,
      n: V3 = [F.n[0] * up, F.n[1] * up, -lean],
      G = new Face(F.at(0, foot[0], foot[1]), n, F.t),
      w = l + 0.42
    relief(m, G, c + s * (w / 2 - 0.42), len / 2, w, len, {
      depth: 0.17,
      seed: x * y > 0 ? 11 : 23,
      lumps: 44,
      cols: 22,
      rows: 12,
      p: stone('#8d7b5a'),
      mask: (X, Y) => {
        // beyond the corner only as far as the mass leans out at this height
        const past = 0.42 - ((s * X + 1) * w) / 2,
          room = foot[1] + ((Y + 1) / 2) * (head[1] - foot[1])
        return past > room + 0.02 ? 0 : Math.min(1, (1.02 - s * X) * 4, 0.35 + (Y + 1) * 2)
      },
    })
  }
}
/** Flower between two groups of grooves in the frieze. Origin: its middle on the wall. */
function rosette(): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    n = 16
  p.m.paint(TRIM)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832,
      b = ((i + 1) / n) * 6.2832,
      r = (k: number) => (k % 2 ? 0.045 : 0.085)
    p.m.face([
      f.at(0, 0, 0.05),
      f.at(Math.cos(a) * r(i), Math.sin(a) * r(i), 0.012),
      f.at(Math.cos(b) * r(i + 1), Math.sin(b) * r(i + 1), 0.012),
    ])
  }
  for (const u of [-0.17, -0.225, -0.28]) f.block(p.m, u - 0.016, -0.1, u + 0.016, 0.1, 0, 0.02, TRIM)
  return p
}

export function shaft(out: Part, fine: boolean) {
  const m = out.m,
    winA = crossWindow(1.2, 1.9, 2, fine, 0.5, 3),
    winB = crossWindow(1.18, 1.88, 2, fine, 0.49, 5),
    winS = crossWindow(1.86, 1.87, 3, fine, 0.5, 7),
    cols = ['#776a55', '#645847', '#84765f'].map(c => halfColumn(3.05, fine, 0.17, 0.06, stone(c)))
  const A: V2[] = [
      [2.5, 16.4],
      [4.5, 16.4],
    ],
    B: V2[] = [
      [1.6, 20.26],
      [3.54, 20.26],
      [5.48, 20.26],
    ]
  if (fine) {
    // ---- walls block by block
    const slits: Rect[] = [
        [3.16, 5.67, 4.05, 7.9],
        [3.16, 10.93, 4.05, 11.98],
      ],
      slitCut = slits.map(([a, b, c, d]): V2[] => [
        [a, b],
        [c, b],
        [c, d],
        [a, d],
      ]),
      arch = (g: { u0: number; u1: number }) => opening(g.u0, -0.45, g.u1, SPRING + RISE, RISE) as V2[],
      keepB = B.map(([u, v]) => around(u, v, 1.18, 1.88))
    backing(m, WEST, W, -0.6, Z.two, [arch(GATE_W), ...A.map(([u, v]) => cut(u, v, 1.2, 1.9)), ...B.map(([u, v]) => cut(u, v, 1.18, 1.88))])
    backing(m, SOUTH, D, -0.6, Z.two, [arch(GATE_S), ...slitCut, cut(3.59, 16.35, 1.86, 1.87), ...B.map(([u, v]) => cut(u, v, 1.18, 1.88))])
    backing(m, NORTH, D, -0.6, Z.two, [slitCut[1], cut(3.51, 16.35, 1.86, 1.87), ...B.map(([u, v]) => cut(u, v, 1.18, 1.88))])
    backing(m, EAST, W, -0.6, 15.5, [])
    m.face([EAST.at(0, 15.5), EAST.at(W, 15.5), EAST.at(W, Z.two), EAST.at(0, Z.two)], PLASTER, [
      [EAST.at(2.85, 19.36), EAST.at(3.8, 19.36), EAST.at(3.8, 21.5), EAST.at(2.85, 21.5)],
    ])
    EAST.block(m, 2.7, 19.36, 2.85, 21.65, -0.15, 0.03, PALE)
    EAST.block(m, 3.8, 19.36, 3.95, 21.65, -0.15, 0.03, PALE)
    EAST.block(m, 2.85, 21.5, 3.8, 21.65, -0.15, 0.03, PALE)
    EAST.panel(m, 2.85, 19.36, 3.8, 21.5, -0.14, { mat: 'paint', tint: '#6f837c' })
    const gw = gate(out, WEST, GATE_W, false),
      gs = gate(out, SOUTH, GATE_S, true),
      base = 1.4
    for (const [f, L, keep, tone, name] of [
      [WEST, W, [...gw, ...A.map(([u, v]) => around(u, v, 1.2, 1.9))], sootWest, 'west'],
      [SOUTH, D, [...gs, ...slits, around(3.59, 16.35, 1.86, 1.87)], sootSouth, 'south'],
      [NORTH, D, [slits[1], around(3.51, 16.35, 1.86, 1.87)], sootSide, 'north'],
    ] as const) {
      blocks(m, f, [0, f === WEST ? 4.72 : base, L, 18.5], [...keep], tone, name)
      blocks(m, f, [0, 19.1, L, 22.5], keepB, sootRow, name + 'B', { course: 0.34 })
    }
    blocks(m, EAST, [0, base, W, 15.5], [], sootSide, 'east')
    // rough stones at the foot, and up both sides of the west gate
    blocks(m, WEST, [0, base, W, 4.72], gw, (u, v) => (u < 0.9 || u > 6.1 ? 0.42 : 0.24) + (v > 3.4 ? 0.12 : 0), 'piers', {
      long: 0.66,
      boss: 0.055,
    })
    for (const [f, L, keep] of [
      [WEST, W, gw],
      [SOUTH, D, gs],
      [NORTH, D, []],
      [EAST, W, []],
    ] as [Face, number, Rect[]][])
      blocks(m, f, [0, -0.6, L, base], keep, () => 0.14, 'foot' + f.n[0] + f.n[1], { course: 0.4, long: 0.72, boss: 0.1 })
    hall(out)
    // two bronze plates beside the south gate, left without words
    for (const [a, b, c, d] of [
      [0.98, 1.56, 1.64, 1.96],
      [5.78, 1.6, 6.14, 1.9],
    ])
      SOUTH.block(m, a, b, c, d, -0.02, 0.035, { mat: 'metal', tint: '#3d382f' })
    // slit windows: deep, plain, iron rail in the tall one
    for (const [f, list] of [
      [SOUTH, slits],
      [NORTH, [slits[1]]],
    ] as [Face, Rect[]][])
      for (const [a, b, c, d] of list) {
        m.paint(PALE)
        for (const [p, q] of [
          [
            [a, b],
            [c, b],
          ],
          [
            [c, b],
            [c, d],
          ],
          [
            [c, d],
            [a, d],
          ],
          [
            [a, d],
            [a, b],
          ],
        ] as [V2, V2][])
          m.face([f.at(p[0], p[1], 0), f.at(q[0], q[1], 0), f.at(q[0], q[1], -0.42), f.at(p[0], p[1], -0.42)])
        out.panes.add(
          f,
          a,
          b,
          c,
          d,
          -0.4,
          {
            w: c - a,
            h: d - b,
            sill: 0,
            sashes: 1,
            transom: 0,
            bars: [1, 1],
            fw: 0.06,
            deep: 0.4,
            arch: 0,
            room: 'dark',
            frame: '#d9d5c8',
          },
          b / 13,
        )
        if (d - b > 1.5) {
          for (const v of [b + 0.12, b + 0.85]) f.block(m, a, v, c, v + 0.03, -0.08, -0.05, DARK)
          for (let i = 1; i < 7; i++)
            f.block(m, a + ((c - a) * i) / 7 - 0.008, b + 0.12, a + ((c - a) * i) / 7 + 0.008, b + 0.85, -0.075, -0.055, DARK)
        }
      }
  } else {
    // far away: four walls in the colours they have on average
    for (const [f, L, g, tone] of [
      [WEST, W, GATE_W, sootWest],
      [SOUTH, D, GATE_S, sootSouth],
      [NORTH, D, null, sootSide],
      [EAST, W, null, null],
    ] as [Face, number, { u0: number; u1: number } | null, ((u: number, v: number) => number) | null][]) {
      if (tone) {
        patches(m, f, [0, -0.6, L, 18.6], tone, 'far' + f.n[0] + f.n[1])
        f.panel(m, 0, 18.6, L, Z.two, 0, FAR.mixed)
      } else {
        f.panel(m, 0, -0.6, L, 15.5, 0, FAR.mixed)
        f.panel(m, 0, 15.5, L, Z.two, 0, PLASTER)
        f.panel(m, 2.85, 19.36, 3.8, 21.5, 0.13, { mat: 'paint', tint: '#6f837c' })
      }
      if (g) f.panel(m, g.u0, -0.5, g.u1, SPRING + 0.15, 0.14, DARK)
    }
  }
  // ---- windows, clock, bay
  for (const [u, v] of A) out.on(WEST, winA, u, v)
  out.on(SOUTH, winS, 3.59, 16.35)
  out.on(NORTH, winS, 3.51, 16.35)
  for (const f of [WEST, SOUTH, NORTH]) for (const [u, v] of B) out.on(f, winB, u, v)
  out.on(SOUTH, dial(0.97, fine), 3.59, 13.32)
  out.on(WEST, bay(fine), 3.53, 0)
  // ---- columns: pairs at the corners of both upper storeys, single ones between the windows of the upper
  for (const f of [WEST, SOUTH, NORTH, EAST]) {
    const L = f.n[0] ? D : W
    for (const [z, list] of [
      [Z.corbel, [0.12, 0.6, L - 0.6, L - 0.12]],
      [Z.one + 0.2, f === EAST ? [0.12, 0.6, L - 0.6, L - 0.12] : [0.12, 0.6, L / 2 - 0.98, L / 2 + 0.98, L - 0.6, L - 0.12]],
    ] as [number, number[]][])
      list.forEach((u, i) => out.on(f, cols[(i * 2 + Math.round(z) + (f.n[0] ? 1 : 0)) % 3], u, z))
  }
  for (const x of [-HX, HX]) for (const y of [-HY, HY]) bracket(m, x, y, fine)
  // ---- the two big cornices
  const one: V2[] = fine
      ? [
          [0, -0.62],
          [0.24, -0.62],
          [0.24, -0.5],
          [0.26, -0.5],
          [0.26, -0.37],
          [0.28, -0.37],
          [0.28, -0.24],
          [0.33, -0.18],
          [0.4, -0.08],
          [0.42, 0],
          [0.4, 0.03],
          [0, 0.24],
        ]
      : [
          [0, -0.62],
          [0.27, -0.62],
          [0.42, 0],
          [0, 0.24],
        ],
    two: V2[] = fine
      ? [
          [0, -0.64],
          [0.2, -0.64],
          [0.2, -0.54],
          [0.23, -0.54],
          [0.23, -0.44],
          [0.27, -0.42],
          [0.21, -0.4],
          [0.21, -0.18],
          [0.24, -0.15],
          [0.24, -0.08],
          [0.36, -0.05],
          [0.38, 0.02],
          [0.36, 0.05],
          [0, 0.14],
        ]
      : [
          [0, -0.64],
          [0.23, -0.64],
          [0.38, 0],
          [0, 0.14],
        ]
  for (const [prof, z] of [
    [one, Z.one],
    [two, Z.two],
  ] as [V2[], number][])
    if (fine) cornice(m, SQUARE, prof, z, true)
    else ledge(m, SQUARE, prof, z, FAR.mixed, true)
  if (fine) {
    const ros = rosette()
    for (const f of [WEST, SOUTH, NORTH, EAST]) {
      const L = f.n[0] ? D : W
      teeth(m, f, -0.2, L + 0.2, Z.two - 0.14, 0.24, 0.31, TRIM, 0.13, 0.065)
      if (f !== EAST) for (let i = 0; i < 15; i++) out.on(f, ros, 0.12 + ((L - 0.1) * i) / 14, Z.two - 0.29, 0.21)
    }
  }
  // ---- what you bump into: the walls round the open hall, then one block
  const h = out.hit,
    solid = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
      box(h, [(x0 + x1) / 2, (y0 + y1) / 2, z0], x1 - x0, y1 - y0, z1 - z0, 0, undefined, true)
  solid(-HX, -HX + DEEP, -HY, HY, -0.6, CEILING)
  solid(-HX, HX, HY - DEEP, HY, -0.6, CEILING)
  solid(-HX, GATE_W.u0 - HX, -HY, -HY + DEEP, -0.6, CEILING)
  solid(GATE_W.u1 - HX, HX, -HY, -HY + DEEP, -0.6, CEILING)
  solid(HX - DEEP, HX, -HY, GATE_S.u0 - HY, -0.6, CEILING)
  solid(HX - DEEP, HX, GATE_S.u1 - HY, HY, -0.6, CEILING)
  solid(-HX, HX, -HY, HY, SPRING + RISE, Z.two)
  solid(-2.1, 2.2, -HY - 0.8, -HY, 5.3, 9.4)
}
