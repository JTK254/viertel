// The two houses around the little square. The south gables of no. 47 are absent from LoD2;
// the three separate ridges can be read in the orthophoto. The valley posts divide the bays 3 / 4 / 3.
import { band, dormer, front, hole, holeOf, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { roofs } from './roofs.ts'
import { terrace } from './terrace.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'

const oak: Paint = { mat: 'paint', tint: '#382b26' },
  iron: Paint = { mat: 'paint', tint: '#2c3030' },
  brass: Paint = { mat: 'metal', tint: '#ce9d55' },
  tile: Paint = { mat: 'roof-tile', tint: '#aa5737' },
  red: Paint = { mat: 'brick-fine', tint: '#804536' },
  brown: Paint = { mat: 'brick-fine', tint: '#69544c' },
  stone: Paint = { mat: 'stone', tint: '#c0a885' },
  blocks: Paint = { mat: 'dressed', tint: '#b39a81' },
  plinth: Paint = { mat: 'dressed', tint: '#60554d' },
  cream: Paint = { mat: 'paint', tint: '#e2dfd3' },
  green: Paint = { mat: 'paint', tint: '#35534b' },
  ruby: Paint = { mat: 'paint', tint: '#903238' }

function opening(u: number, v: number, w: number, h: number, part: Part, arch = 0): Opening {
  return { u, v, part, ring: holeOf(w, h, arch) }
}
function planter(w: number, seed: number) {
  const out = new Part(),
    m = out.m,
    r = random(seed)
  box(m, [0, -0.17, -0.18], w, 0.31, 0.16, 0, iron, true)
  box(m, [0, -0.18, -0.045], w + 0.04, 0.33, 0.045, 0, green)
  for (const s of [-1, 1]) box(m, [s * w * 0.34, -0.13, -0.23], 0.05, 0.26, 0.08, 0, iron, true)
  for (let i = 0; i < 6; i++) {
    const x = ((i - 2.5) * w) / 6,
      h = r.range(0.13, 0.29)
    lathe(
      m,
      [x, -r.range(0.13, 0.23), -0.04],
      [
        [0.085, 0],
        [0.13, h * 0.6],
        [0.065, h],
        [0, h + 0.025],
      ],
      5,
      { mat: 'foliage', tint: r.pick(['#4e612b', '#354a27', '#657236']) },
    )
    if (seed === 2 || i % 3 === 0)
      lathe(
        m,
        [x + 0.04, -0.26, h * 0.67],
        [
          [0.03, 0],
          [0.057, 0.055],
          [0.05, 0.078],
          [0, 0.074],
        ],
        5,
        { mat: 'plain', tint: r.pick(['#d0b596', '#99342f', '#b14448']) },
      )
  }
  return out
}
function door(arched: boolean, fine: boolean) {
  const p = new Part(),
    m = p.m,
    f = front(),
    w = arched ? 1.62 : 1.28,
    h = arched ? 3.14 : 2.08,
    a = arched ? 0.81 : 0.15,
    paint: Paint = { mat: 'paint', tint: arched ? '#602326' : '#362820' }
  if (!fine) {
    m.face(hole(new Face([0, -0.03, 0], [0, -1, 0]), 0, 0, w, h, a), paint)
    return p
  }
  // The door leaves sit behind the wall plane. The fanlight and the sunk panels are separately glazed.
  const g = new Face([0, 0.31, 0], [0, -1, 0])
  m.face(hole(g, 0, 0, w, h, a), paint)
  band(m, f, w, h, a, 0.14, 0.075, stone, -0.31)
  band(m, f, w + 0.24, h + 0.12, a + 0.12, 0.045, 0.112, stone)
  f.block(m, -w / 2, -0.12, w / 2, 0.006, -0.34, 0.12, plinth)
  if (arched) {
    m.face(hole(new Face([0, 0.28, 0], [0, -1, 0]), 0, 2.3, 1.43, 0.74, 0.71), iron)
    for (let i = -2; i <= 2; i++)
      tube(m, [f.at(0, 2.31, -0.26), f.at(0.71 * Math.sin(i * 0.55), 2.31 + 0.71 * Math.cos(i * 0.55), -0.26)], 0.019, 5, brass)
  }
  for (const s of [-1, 1]) {
    const x = s * w * 0.247,
      b = w * 0.18
    for (const z of [0.18, 0.87, 1.4]) {
      const hh = z === 0.18 ? 0.55 : 0.42
      f.block(m, x - b, z, x + b, z + hh, -0.31, -0.285, z === 0.18 ? oak : iron)
      band(m, new Face(f.at(x, z), f.n), 2 * b, hh, 0, 0.033, -0.253, paint, -0.31)
      f.block(m, x - b - 0.03, z - 0.035, x + b + 0.03, z, -0.31, -0.25, paint)
    }
    tube(
      m,
      [f.at(s * 0.09, 0.86, -0.28), f.at(s * 0.09, 0.86, -0.19), f.at(s * 0.09, 1.14, -0.19), f.at(s * 0.09, 1.14, -0.28)],
      0.018,
      6,
      brass,
    )
  }
  f.block(m, -0.028, 0.01, 0.028, arched ? 2.3 : 1.9, -0.31, -0.24, oak)
  return p
}
function pipe(out: Part, f: Face, u: number, top: number, colour: Paint) {
  const m = out.m
  tube(m, [f.at(u, -0.28, 0.13), f.at(u, top - 0.24, 0.13), f.at(u, top, 0.26)], 0.061, 8, colour)
  for (let h = 0.34; h < top; h += 2.32) {
    f.block(m, u - 0.035, h - 0.03, u + 0.035, h + 0.03, 0, 0.125, iron)
    lathe(
      m,
      f.at(u, h, 0.13),
      [
        [0.064, -0.033],
        [0.075, -0.022],
        [0.075, 0.022],
        [0.064, 0.033],
      ],
      8,
      iron,
    )
  }
  out.stain('damp', f, u - 0.32, 0.01, u + 0.34, 1.3, 1.2)
}
function lantern() {
  const p = new Part(),
    m = p.m
  box(m, [0, -0.12, -0.1], 0.045, 0.24, 0.055, 0, iron, true)
  lathe(
    m,
    [0, -0.24, -0.2],
    [
      [0, 0],
      [0.045, 0.04],
      [0.102, 0.1],
      [0.16, 0.41],
      [0.192, 0.43],
      [0.06, 0.53],
      [0, 0.56],
    ],
    4,
    iron,
  )
  lathe(
    m,
    [0, -0.24, -0.2],
    [
      [0.113, 0.13],
      [0.166, 0.4],
    ],
    4,
    { mat: 'paint', tint: '#d7b681' },
  )
  for (let i = 0; i < 4; i++) {
    const dx = Math.cos((i * Math.PI) / 2),
      dy = Math.sin((i * Math.PI) / 2)
    tube(
      m,
      [
        [dx * 0.11, dy * 0.11 - 0.24, -0.1],
        [dx * 0.17, dy * 0.17 - 0.24, 0.22],
      ],
      0.014,
      5,
      iron,
    )
  }
  return p
}
// No. 47. The gable peaks and eaves below are ratios from the winter view, scaled to the surveyed frontage.
function small(fine: boolean) {
  const out = new Part(),
    m = out.m,
    A: V2 = [107.34, 207.08],
    B: V2 = [122.26, 206.84],
    C: V2 = [122.91, 223.65],
    D: V2 = [106.7, 225.73],
    L = Math.hypot(B[0] - A[0], B[1] - A[1]),
    sill = 3.08,
    eave = 8.53,
    f = new Face([...A, 0], [-0.24 / L, -14.92 / L, 0]),
    j = new Face(f.at(0, 0, 0.16), f.n),
    low = stoneWindow({ w: 0.62, h: 0.95, trim: stone, fw: 0.038, surround: 0, bars: [2, 3], transom: 0, deep: 0.18, room: 'shop' }, fine),
    mid = stoneWindow(
      { w: 0.93, h: 1.32, trim: oak, surround: 0.07, sill: 0, fw: 0.062, bars: [2, 5], transom: 0, deep: 0.12, frame: '#f5f4ed' },
      fine,
    ),
    upper = stoneWindow(
      { w: 0.93, h: 1.02, trim: oak, surround: 0.067, sill: 0, fw: 0.055, bars: [2, 4], transom: 0, deep: 0.11, frame: '#f5f4ed' },
      fine,
    ),
    paired = stoneWindow(
      {
        w: 0.6,
        h: 1.36,
        trim: oak,
        surround: 0.067,
        sill: 0,
        sashes: 1,
        frame: '#f5f4ed',
        fw: 0.06,
        bars: [2, 2],
        transom: 0.49,
        deep: 0.13,
      },
      fine,
    ),
    single = stoneWindow({ w: 0.56, h: 0.82, trim: oak, surround: 0.052, sill: 0, sashes: 1, bars: [2, 2], transom: 0, deep: 0.09 }, fine),
    pots = planter(0.83, 2),
    lamp = lantern(),
    base: Opening[] = [opening(5.97, 0.045, 1.28, 2.08, door(false, fine), 0.15)],
    list: Opening[] = []
  prism(out.hit, [A, B, C, D], -0.6, 8)
  const axes = [1.67, 2.65, 3.63, 5.75, 7.02, 8.29, 9.56, 11.71, 12.58, 13.45]
  for (const x of [1.68, 3.56, 11.27, 12.58, 13.89]) {
    base.push(opening(x, 0.96, 0.62, 0.95, low))
    if (fine) {
      out.on(f, pots, x, 0.92, 0.065)
      f.block(m, x - 0.48, 1.96, x + 0.48, 2.22, 0, 0.055, plinth)
      for (let i = -2; i <= 2; i++) f.block(m, x + i * 0.118 - 0.008, 0.94, x + i * 0.118 + 0.008, 1.93, -0.05, -0.03, iron)
    }
  }
  for (const x of [7.98, 9.38]) base.push(opening(x, 0.87, 0.93, 1.32, mid))
  wall(out, A, B, -0.45, sill, blocks, base, fine)
  for (const [a, b] of [
    [0, 5.19],
    [6.75, L],
  ])
    f.block(m, a, -0.31, b, 0.78, 0, 0.025, plinth)
  for (const x of axes) {
    const narrow = x > 10 || x < 4
    list.push(opening(x, 4.12, narrow ? 0.6 : 0.93, narrow ? 1.36 : 1.32, narrow ? paired : mid))
    list.push(opening(x, narrow ? 6.63 : 6.58, narrow ? 0.6 : 0.93, narrow ? 1.36 : 1.02, narrow ? paired : upper))
  }
  m.face([j.at(0, sill), j.at(L, sill), j.at(L, eave), j.at(0, eave)], red, fine ? list.map(o => o.ring(j, o.u, o.v)) : [])
  for (const o of list) out.on(j, o.part, o.u, o.v)
  const post = (x: number, b: number, t: number, w = 0.136) => j.block(m, x - w / 2, b, x + w / 2, t, 0, 0.065, oak)
  const rail = (a: number, b: number, z: number, h = 0.137) => j.block(m, a, z - h / 2, b, z + h / 2, 0.003, 0.077, oak)
  const breaks = [0, 4.98, 10.34, L],
    tops = [12.72, 13.81, 12.92]
  for (let i = 0; i < 3; i++) {
    const a = breaks[i],
      b = breaks[i + 1],
      x = (a + b) / 2,
      z = tops[i],
      crest: V2[] = [
        [a, eave],
        [x, z],
        [b, eave],
      ],
      openings = (i === 2 ? [-0.71, 0, 0.71] : [-0.34, 0.34]).map(dx => opening(x + dx, 9.44, 0.56, 0.82, single))
    m.face(crest.map(q => j.at(...q)).reverse(), red, fine ? openings.map(o => o.ring(j, o.u, o.v)) : [])
    for (const o of openings) out.on(j, o.part, o.u, o.v)
    for (const [l, r] of [
      [a, x],
      [x, b],
    ]) {
      const h = l === a ? eave : z,
        k = r === b ? eave : z
      m.face([j.at(l, h, 0.19), j.at(r, k, 0.19), j.at(r, k, -8.58), j.at(l, h, -8.58)], tile)
    }
    // Return the ridges to the transverse rear roof, closing the valley ends.
    m.face(
      crest.map(q => j.at(...q, -8.58)),
      brown,
    )
    mould(
      m,
      j,
      crest,
      [
        [0, -0.12],
        [0.19, -0.12],
        [0.19, 0.06],
        [-0.05, 0.06],
      ],
      cream,
    )
    const cap = z - 0.96,
      span = ((b - a) * 0.48) / (z - eave)
    m.face([j.at(x - span, cap, 0.023), j.at(x + span, cap, 0.023), j.at(x, z - 0.03, 0.023)], iron)
    if (!fine) continue
    for (const h of [9.34, 10.34, cap]) {
      const v = ((b - a) * 0.5 * (z - h)) / (z - eave)
      rail(x - v, x + v, h)
    }
    for (const dx of i === 2 ? [-1.065, -0.355, 0.355, 1.065] : [-1.05, 0, 1.05])
      post(x + dx, eave, Math.min(cap, z - (Math.abs(dx) * (z - eave) * 2) / (b - a)))
    tube(m, [j.at(x, z + 0.035, 0.2), j.at(x, z + 0.035, -8.52)], 0.074, 7, tile)
    out.on(j, pots, x, 9.41, 0.07)
  }
  for (const end of [0, L])
    m.face(
      end
        ? [j.at(end, sill), f.at(end, sill), f.at(end, eave), j.at(end, eave)]
        : [f.at(end, sill), j.at(end, sill), j.at(end, eave), f.at(end, eave)],
      oak,
    )
  m.face([f.at(0, sill), f.at(L, sill), j.at(L, sill), j.at(0, sill)], oak)
  rail(0, L, sill + 0.07, 0.18)
  rail(0, L, eave - 0.035, 0.17)
  if (fine) {
    for (const x of [0.065, 1.16, 2.16, 3.14, 4.12, 4.98, 6.385, 7.655, 8.925, 10.34, 11.265, 12.145, 13.015, 13.885, L - 0.07])
      post(x, sill, eave)
    for (const h of [4.01, 5.55, 6.49, 7.71]) rail(4.98, 10.34, h)
    for (const h of [4.01, 5.55, 6.52]) {
      rail(0, 4.98, h)
      rail(10.34, L, h)
    }
    for (const x of [4.98, 10.34]) {
      pipe(out, j, x, eave, green)
      lathe(
        m,
        j.at(x, eave - 0.31, 0.14),
        [
          [0.07, 0],
          [0.145, 0.2],
          [0.145, 0.27],
          [0.18, 0.31],
        ],
        8,
        green,
      )
    }
    for (const x of [2.65, 7.02, 8.29, 12.58]) for (const h of [4.03, 6.53]) out.on(j, pots, x, h, 0.072)
    for (const x of [4.89, 6.98, L - 0.18]) out.on(f, lamp, x, 1.94, 0.04)
    f.block(m, 4.94, 2.71, 10.34, 3.14, -0.05, 0.48, oak)
    out.signs.push({ kind: 'letters', text: 'Haus am Platz', at: j.at(7.66, 3.56, 0.11), w: 2.55, h: 0.28, bearing: 180.91, fg: '#d4b37a' })
  }
  // The lane runs back past the frame to a lower brick wing.
  for (const [a, b] of [
    [B, C],
    [D, A],
  ] as const) {
    const right = a === B,
      len = Math.hypot(a[0] - b[0], a[1] - b[1]),
      u = (x: number) => (right ? x : len - x)
    const windows: Opening[] = []
    for (const x of [1.32, 2.53, 3.74, 9.35, 10.85, 12.35, 13.85, 15.35]) windows.push(opening(u(x), 1.04, 0.62, 0.95, low))
    for (const x of [5.43, 6.63, 9.35, 10.85, 12.35, 13.85, 15.35]) windows.push(opening(u(x), 4.12, 0.93, 1.32, mid))
    for (const x of [5.43, 6.63]) windows.push(opening(u(x), 6.63, 0.93, 1.02, upper))
    const side = wall(
      out,
      a,
      b,
      sill,
      eave,
      red,
      windows.filter(o => o.v > sill),
      fine,
    )
    const cut = u(8.45)
    const c: V2 = [a[0] + ((b[0] - a[0]) * cut) / len, a[1] + ((b[1] - a[1]) * cut) / len]
    wall(
      out,
      a,
      c,
      -0.55,
      sill,
      right ? blocks : brown,
      windows.filter(o => o.v < sill && o.u < cut),
      fine,
    )
    wall(
      out,
      c,
      b,
      -0.55,
      sill,
      right ? brown : blocks,
      windows.filter(o => o.v < sill && o.u > cut).map(o => ({ ...o, u: o.u - cut })),
      fine,
    )
    side.block(m, Math.min(u(0), cut), -0.31, Math.max(u(0), cut), 0.78, 0, 0.025, plinth)
    if (fine) {
      for (const z of [3.16, 3.91, 5.55, 6.52, 8.44])
        side.block(m, Math.min(u(0), u(8.45)), z - 0.057, Math.max(u(0), u(8.45)), z + 0.057, 0, 0.06, oak)
      for (let i = 0; i <= 7; i++) {
        const x = u(i * 1.205)
        side.block(m, x - 0.064, sill, x + 0.064, eave, 0, 0.063, oak)
      }
      pipe(out, side, u(8.43), eave, iron)
    }
  }
  const back: V2 = [109.04, 223.45]
  wall(out, C, back, -0.6, eave, brown, [], fine)
  wall(out, back, [108.95, 225.82], -0.6, eave, brown, [], fine)
  wall(out, [108.95, 225.82], D, -0.6, eave, brown, [], fine)
  const E: V2 = [107.04, 215.46],
    F: V2 = [122.59, 215.27]
  const roof = (p: V2, z: number): V3 => [...p, z]
  m.face([roof(E, eave), roof(F, eave), roof(F, 11.12), roof(E, 11.12)], red)
  m.face([roof(E, 11.12), roof(F, 11.12), roof(C, eave), roof(back, eave), roof([108.95, 225.82], eave), roof(D, eave)], tile)
  m.face([roof(F, eave), roof(C, eave), roof(F, 11.12)], red)
  m.face([roof(D, eave), roof(E, eave), roof(E, 11.12)], red)
  for (const x of [5.68, 9.68]) box(m, f.at(x, 8.7, -6.8), 0.6, 0.65, 4.0, 0, brown)
  return out
}

// The cross-windows of no. 45 have a central stone mullion and folding lower shutters.
// Their four triangular colour fields face south as well as over the square.
function shutter() {
  const p = new Part(),
    m = p.m,
    f = front()
  f.block(m, -0.34, 0, 0.34, 0.92, 0, 0.058, cream)
  for (const s of [-1, 1]) {
    const pts = [f.at(0.335 * s, 0.013, 0.064), f.at(0.335 * s, 0.907, 0.064), f.at(0, 0.46, 0.064)]
    m.face(s > 0 ? pts : pts.reverse(), ruby)
  }
  for (const z of [0.12, 0.81]) f.block(m, -0.34, z, 0.34, z + 0.028, 0.062, 0.079, iron)
  return p
}
function tie() {
  const p = new Part(),
    m = p.m,
    f = front()
  tube(m, [f.at(0, 0, 0.034), f.at(0, 0.56, 0.034)], 0.025, 6, brass, true)
  for (const s of [-1, 1]) {
    const arc = Array.from({ length: 11 }, (_, i) => f.at(s * 0.124 * (1 - Math.cos(i * 0.5)), 0.55 + 0.124 * Math.sin(i * 0.5), 0.034))
    tube(m, arc, 0.023, 6, brass, true)
  }
  return p
}
function large(fine: boolean) {
  const out = new Part(),
    m = out.m,
    A: V2 = [87.46, 190.86],
    B: V2 = [107.09, 188.87],
    C: V2 = [108.16, 199.88],
    D: V2 = [88.17, 200.45],
    E = 11.45,
    T = 19.03,
    L = Math.hypot(C[0] - B[0], C[1] - B[1]),
    X = L / 2,
    win = (w: number, h: number, arch = 0) =>
      stoneWindow(
        {
          w,
          h,
          arch,
          surround: 0.125,
          proud: 0.05,
          trim: stone,
          fw: 0.058,
          frame: '#dfdbcc',
          sashes: arch ? 3 : 2,
          transom: arch ? 0.37 : 0,
          bars: [1, 1],
          deep: 0.18,
          room: arch ? 'shop' : 'home',
        },
        fine,
      ),
    floor = win(2.07, 1.94, 0.58),
    first = win(1.38, 2.38),
    second = win(1.29, 1.19),
    third = win(1.19, 0.9),
    top = win(0.54, 0.84),
    pots = planter(1.19, 1),
    long = planter(1.8, 2),
    lamp = lantern(),
    leaf = shutter(),
    anchor = tie(),
    E1 = [2.92, X, 2 * X - 2.92],
    E2 = [X - 1.42, X + 1.42],
    S1 = Array.from({ length: 8 }, (_, i) => 1.54 + i * 2.39),
    list: Opening[] = [opening(X, 0.27, 1.62, 3.14, door(true, fine), 0.81)],
    street: Opening[] = []
  prism(out.hit, [A, B, C, D], -0.6, 12)
  for (const x of [2.67, L - 2.67]) list.push(opening(x, 1.03, 2.07, 1.94, floor, 0.58))
  for (const x of [2.42, 5.44, 9.24, 13.07, 15.77, 18.43]) street.push(opening(x, 1, 2.07, 1.94, floor, 0.58))
  for (const [axes, holes] of [
    [E1, list],
    [S1, street],
  ] as const)
    for (const x of axes) {
      holes.push(opening(x, 4.52, 1.38, 2.38, first), opening(x, 8.48, 1.29, 1.19, second))
    }
  const f = wall(out, B, C, -0.55, E, brown, list, fine),
    s = wall(out, A, B, -0.55, E, brown, street, fine),
    rear = wall(
      out,
      C,
      D,
      -0.6,
      E,
      brown,
      [4.3, 6.6, 8.9, 11.2, 13.5].map(x => opening(x, 9.65, 1.29, 1.19, second)),
      fine,
    )
  wall(out, D, A, -0.6, E, brown, [], fine)
  const gable: V2[] = [
    [0, E],
    [0, 12.28],
    [1.32, 12.28],
    [X - 1, 17.41],
    [X + 1, 17.41],
    [L - 1.32, 12.28],
    [L, 12.28],
    [L, E],
  ]
  const openings: Opening[] = []
  for (const x of E2) openings.push(opening(x, 11.62, 1.19, 0.9, third))
  for (const x of [X - 0.69, X + 0.69]) openings.push(opening(x, 14.55, 0.54, 0.84, top))
  m.face(gable.map(q => f.at(...q)).reverse(), brown, fine ? openings.map(q => q.ring(f, q.u, q.v)) : [])
  for (const q of openings) out.on(f, q.part, q.u, q.v)
  const r1: V3 = [87.81, 195.65, T],
    r2: V3 = [107.63, 194.38, T]
  m.face([[...A, E], [...B, E], r2, r1], tile)
  m.face([f.at(0, E, -0.38), f.at(L, E, -0.38), f.at(X, T, -0.38)], brown)
  m.face([r1, r2, [...C, E], [...D, E]], tile)
  m.face([[...D, E], [...A, E], r1], brown)
  // The roof is hidden behind the chimney and the shoulders of the parapet.
  const profile: V2[] = [
    [0, E],
    [0, 12.33],
    [1.17, 12.33],
    [X - 1.04, 17.44],
    [X - 1.04, 19.35],
    [X + 1.04, 19.35],
    [X + 1.04, 17.44],
    [L - 1.17, 12.33],
    [L, 12.33],
    [L, E],
  ]
  mould(
    m,
    f,
    profile,
    [
      [0.075, -0.13],
      [0.075, 0.055],
      [-0.34, 0.055],
      [-0.34, -0.13],
    ],
    stone,
  )
  m.face(
    profile.map(q => f.at(...q, -0.31)),
    brown,
  )
  f.block(m, X - 1, 17.36, X + 1, 19.34, -0.42, 0.015, blocks)
  f.block(m, X - 1.11, 19.28, X + 1.11, 19.44, -0.48, 0.13, stone)
  if (!fine) return out
  f.block(m, 0, -0.28, X - 1.02, 1.01, 0, 0.035, blocks)
  f.block(m, X + 1.02, -0.28, L, 1.01, 0, 0.035, blocks)
  f.block(m, X - 1.04, 0.02, X + 1.04, 0.345, -0.38, 0.35, plinth)
  f.block(out.hit, X - 1.04, 0.02, X + 1.04, 0.345, -0.38, 0.35)
  s.block(m, 0, -0.41, 19.73, 0.98, 0, 0.035, blocks)
  for (const [face, axes] of [
    [f, E1],
    [s, S1],
  ] as const) {
    for (const x of axes) {
      for (const z of [4.52, 8.48]) {
        face.block(m, x - 0.061, z, x + 0.061, z + (z === 4.52 ? 2.38 : 1.19), -0.19, 0.063, stone)
        out.on(face, pots, x, z - 0.02, 0.13)
      }
      face.block(m, x - 0.69, 5.51, x + 0.69, 5.64, -0.18, 0.06, stone)
      for (const sign of [-1, 1]) out.on(face, leaf, x + sign * 1.14, 4.56, 0.092)
    }
  }
  for (const x of E2) {
    f.block(m, x - 0.057, 11.62, x + 0.057, 12.52, -0.18, 0.062, stone)
    out.on(f, pots, x, 11.58, 0.14)
  }
  for (const [a, b, z] of [
    [2.34, L - 2.34, 13.79],
    [X - 1.2, X + 1.2, 17.42],
  ])
    f.block(m, a, z, b, z + 0.085, -0.04, 0.15, plinth)
  for (const [y, xs] of [
    [7.19, [1.78, 4.18, 6.86, L - 1.78]],
    [9.78, [1.78, X, L - 1.78]],
    [12.68, [2.78, X, L - 2.78]],
    [15.73, E2],
    [17.55, [X]],
  ] as const)
    for (const x of xs) out.on(f, anchor, x, y, 0.025)
  for (const x of [2.67, L - 2.67]) out.on(f, long, x, 1.04, 0.09)
  for (const x of [0.79, X - 1.37, X + 1.37, L - 0.79]) out.on(f, lamp, x, 2.56)
  for (const x of [X - 1.47, X + 1.47]) {
    f.block(m, x - 0.31, 1.36, x + 0.31, 2.08, 0, 0.09, oak)
    f.panel(m, x - 0.25, 1.42, x + 0.25, 2.02, 0.105, cream)
    for (let i = 0; i < 6; i++) f.panel(m, x - 0.15, 1.55 + i * 0.055, x + 0.15, 1.56 + i * 0.055, 0.11, plinth)
  }
  for (const x of [0.33, L - 0.33])
    for (let i = 0; i < 6; i++) f.block(m, x - 0.316, 9.96 + i * 0.38, x + 0.316, 10.335 + i * 0.38, 0, 0.034, stone)
  // The long south elevation has another row of anchor irons, immediately above the shutters.
  for (let i = 0; i < 7; i++) out.on(s, anchor, S1[i] + 1.195, 7.19, 0.025)
  for (const x of [X - 0.68, X + 0.68]) f.block(m, x - 0.012, 17.66, x + 0.012, 19.24, 0.018, 0.036, plinth)
  tube(m, [f.at(X, 19.39, -0.18), f.at(X, 20.68, -0.18)], 0.017, 5, iron)
  tube(m, [s.at(17.39, 13.07, -1.14), s.at(17.39, 16.9, -1.14)], 0.015, 5, iron)
  tube(m, [s.at(16.95, 15.77, -1.14), s.at(17.83, 15.77, -1.14)], 0.012, 5, iron)
  for (const x of [1.01, 7.38, 11.18, 17.12]) out.on(s, lamp, x, 2.63)
  for (const x of [0.32, 19.47]) pipe(out, s, x, E, iron)
  tube(m, [s.at(0, E, 0.1), s.at(19.73, E, 0.1)], 0.108, 8, iron)
  pipe(out, rear, 0.48, E, iron)
  tube(m, [r1, r2], 0.14, 8, tile)
  const d = dormer({ w: 1.03, h: 1.3, slate: tile, e: 0.13, trim: oak, bars: [1, 2], back: z => 0.26 + z * 0.68 }, fine)
  for (const x of [3.23, 6.35, 9.47, 12.59, 15.71]) out.on(s, d, x, 12.44, -0.59)

  out.signs.push({ kind: 'letters', text: 'Gasthaus', at: f.at(X, 3.96, 0.089), w: 2.08, h: 0.38, bearing: 95.55, fg: '#dcb970' })
  return out
}

// Only the plain stone base and the basin. The post-war bronze is omitted.
function fountain(fine: boolean) {
  const p = new Part(),
    m = p.m,
    foot: Paint = { mat: 'dressed', tint: '#766652' },
    lip: Paint = { mat: 'stone', tint: '#948369' }
  box(m, [0, 0.12, -0.09], 0.99, 0.84, 1.99, 0, foot)
  box(m, [0, 0.12, 1.88], 1.025, 0.87, 0.088, 0, plinth)
  lathe(
    m,
    [0, -0.55, 0],
    [
      [0.49, -0.09],
      [0.56, 0.05],
      [0.715, 0.29],
      [0.77, 0.57],
      [0.77, 0.72],
      [0.68, 0.72],
      [0.64, 0.55],
      [0, 0.55],
    ],
    fine ? 12 : 6,
    lip,
  )
  if (fine) {
    lathe(
      m,
      [0, -0.55, 0],
      [
        [0.644, 0.565],
        [0, 0.565],
      ],
      12,
      { mat: 'metal', tint: '#40504b' },
    )
    tube(
      m,
      [
        [0, -0.28, 1.18],
        [0, -0.5, 1.18],
        [0, -0.58, 1.12],
      ],
      0.037,
      7,
      green,
      true,
    )
  }
  box(p.hit, [0, 0.12, -0.15], 0.99, 0.84, 2.1)
  lathe(
    p.hit,
    [0, -0.55, 0],
    [
      [0.68, 0],
      [0.75, 0.72],
      [0, 0.72],
    ],
    10,
  )
  return p
}

export default landmark({
  title: 'Spiekerhof 45 und 47',
  sources: [
    'Geobasis NRW, LoD2 and DOP, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Münster,_Spiekerhof,_Kiepenkerl_--_2019_--_3735.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster_20210304_152959.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster_(Germany)_2026-04.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Kiepenkerl_--_2018_--_3646.jpg',
  ],
  at: [114, 192],
  bearing: 180,
  z: 54.58,
  build({ fine }) {
    return new Part()
      .put(roofs(fine), [-114, -192, -54.58])
      .put(terrace(fine), [-114, -192, -54.58])
      .put(fountain(fine), [0, -0.4, 0.344])
      .put(small(fine), [-114, -192, 0])
      .put(large(fine), [-114, -192, 0.065])
  },
})
