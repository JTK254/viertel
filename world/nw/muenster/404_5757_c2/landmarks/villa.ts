// The villa at the car park of the cemetery. The survey gives its two halves different eaves, because it does not know the wide dormer.
// Everything is drawn in the axes of the front: s runs along it from the corner at the car park, d from the front into the house.
import { band, hole, holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick', tint: '#684439' },
  EDGE: Paint = { mat: 'brick', tint: '#583a31' },
  TILE: Paint = { mat: 'roof-tile', tint: '#8a4228' },
  WHITE: Paint = { mat: 'paint', tint: '#b9b7ae' },
  RED: Paint = { mat: 'paint', tint: '#511d1a' },
  WOOD: Paint = { mat: 'wood', tint: '#2e1f18' },
  STEP: Paint = { mat: 'concrete', tint: '#6f6a62' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#5e5c57' },
  G = 59.2, // ground in front of the house
  EAVE = 66.85,
  WALL = 67.2, // height of the roof over the wall
  RIDGE = 71.87,
  L = 17.97,
  W = 10.5,
  O: V2 = [116.29, 230.36],
  P: V2 = [106.37, 245.35],
  e: V2 = [(P[0] - O[0]) / L, (P[1] - O[1]) / L],
  n: V2 = [-e[1], e[0]] // into the house
const at = (s: number, d: number): V2 => [O[0] + e[0] * s + n[0] * d, O[1] + e[1] * s + n[1] * d],
  up = (s: number, d: number, z: number): V3 => [...at(s, d), z]

/** Round-arched porch: a deep opening with a dark door at its back. */
function porch(fine: boolean): Opening['part'] {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    ring = hole(f, 0, 0, 1.05, 2.8, 0.525)
  if (!fine) {
    p.m.face(
      ring.map((q): V3 => [q[0], q[1] - 0.03, q[2]]),
      WOOD,
    )
    return p
  }
  // the hole may run either way round: the reveal is drawn from both sides
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      q: V3[] = [a, b, [b[0], 0.5, b[2]], [a[0], 0.5, a[2]]]
    p.m.face(q, BRICK)
    p.m.face([...q].reverse(), BRICK)
  })
  f.panel(p.m, -0.55, 0, 0.55, 2.8, -0.49, WOOD)
  for (const u of [-0.42, 0.06])
    for (const [a, b] of [
      [0.2, 0.95],
      [1.1, 1.85],
    ])
      f.block(p.m, u, a, u + 0.36, b, -0.49, -0.45, { mat: 'wood', tint: '#3a281f' })
  band(p.m, f, 1.05, 2.8, 0.525, 0.3, 0.06, EDGE)
  return p
}
/** Flight of steps down to −y with two white handrails. */
function steps(rise: number): Part {
  const p = new Part(),
    k = 6,
    h = rise / k,
    t = 0.29
  for (let i = 0; i < k; i++) {
    const y = i ? -0.6 - (i - 0.5) * t : -0.3
    box(p.m, [0, y, -0.4], 1.7, i ? t : 0.6, 0.4 + rise - i * h, 0, STEP)
    box(p.hit, [0, y, -0.4], 1.7, i ? t : 0.6, 0.4 + rise - i * h)
  }
  const y1 = -0.6 - (k - 1) * t
  for (const x of [-0.8, 0.8]) {
    tube(
      p.m,
      [
        [x, -0.1, rise + 0.9],
        [x, -0.55, rise + 0.9],
        [x, y1, 1],
        [x, y1, 0],
      ],
      0.035,
      6,
      WHITE,
    )
    tube(
      p.m,
      [
        [x, -0.55, rise],
        [x, -0.55, rise + 0.9],
      ],
      0.03,
      5,
      WHITE,
    )
  }
  return p
}
function shutter(): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0])
  f.block(p.m, -0.27, -0.03, 0.27, 1.79, 0.02, 0.07, WHITE)
  for (const [a, b] of [
    [0.08, 0.86],
    [0.96, 1.36],
  ])
    f.block(p.m, -0.19, a, 0.19, b, 0.07, 0.085, WHITE)
  for (let i = 0; i < 4; i++) f.block(p.m, -0.19, 1.42 + i * 0.08, 0.19, 1.46 + i * 0.08, 0.07, 0.09, WHITE)
  return p
}

export default landmark({
  title: 'Villa at the car park of the central cemetery',
  sources: [
    'Mapillary, sequence by "ramap", 11 April 2020 (pictures 1743642319150915, 394350464994303, 3931127073644150): front, axes, shutters, doors, dormer',
    'Geobasis NRW: LoD2 (outline, ridge), surface heights nDOM50 of 2024 (eaves, both wide dormers, annexes), aerial picture',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      w = (W: number, h: number, o = {}) =>
        stoneWindow(
          {
            w: W,
            h,
            surround: 0,
            proud: 0.02,
            trim: WHITE,
            sashes: 2,
            transom: 0.7,
            bars: [1, 3],
            frame: '#e6e4dc',
            fw: 0.06,
            deep: 0.1,
            room: 'home',
            ...o,
          },
          fine,
        ),
      upper = w(1, 1.75),
      mid = w(0.88, 2.1),
      slim = w(0.42, 2.1, { sashes: 1, transom: 0 }),
      eye = w(0.42, 0.62, { sashes: 1, transom: 0, bars: [1, 1], arch: 0.21 }),
      small = w(0.55, 1.1, { sashes: 1, transom: 0 }),
      door = porch(fine),
      set = (part: Part, W: number, h: number, u: number, v: number, arch = 0): Opening => ({ u, v, part, ring: holeOf(W, h, arch) }),
      AXES = [2.76, 5, 7.2, 10.6, 12.8, 15]
    const list: Opening[] = [
      ...AXES.map(s => set(upper, 1, 1.75, s, G + 5.08)),
      set(door, 1.05, 2.8, 2.67, G + 1, 0.525),
      set(door, 1.05, 2.8, 14.95, G + 1, 0.525),
      set(eye, 0.42, 0.62, 16.75, G + 2.55, 0.21),
    ]
    for (const s of [6.05, 11.7])
      list.push(set(mid, 0.88, 2.1, s, G + 1.55), set(slim, 0.42, 2.1, s - 0.95, G + 1.55), set(slim, 0.42, 2.1, s + 0.95, G + 1.55))
    const ring = [at(0, 0), at(L, 0), at(L, W), at(0, W)]
    // the back is guessed: no free picture shows it
    const backs = [2.5, 6, 12, 15.5],
      sets: Opening[][] = [
        list,
        [set(small, 0.55, 1.1, 5, G + 5.3)],
        backs.flatMap(s => [set(upper, 1, 1.75, s, G + 5.08)]),
        [set(small, 0.55, 1.1, 5.4, G + 5.3), set(small, 0.55, 1.1, 7, G + 1.9)],
      ]
    ring.forEach((a, i) => wall(out, a, ring[(i + 1) % 4], G - 0.8, EAVE, BRICK, sets[i], fine))
    prism(out.hit, ring, G - 0.8, EAVE)
    if (fine) {
      const f = new Face(up(0, 0, 0), [-n[0], -n[1], 0]),
        flap = shutter()
      for (const s of AXES) for (const q of [-1, 1]) out.on(f, flap, s + q * 0.8, G + 5.06)
      for (const s of [2.67, 14.95]) out.on(f, steps(1), s, G)
      for (const s of [6.05, 11.7]) f.block(m, s - 1.35, G + 1.42, s + 1.35, G + 1.54, 0, 0.12, STEP)
      sweep(
        m,
        ring,
        [
          [0, -0.1],
          [0.05, -0.1],
          [0.05, 0.04],
          [0, 0.04],
        ],
        G + 4.95,
        EDGE,
        true,
      )
      sweep(
        m,
        ring,
        [
          [0.04, -1.6],
          [0.04, 0],
          [0, 0.03],
        ],
        G + 0.88,
        EDGE,
        true,
      )
      // rain pipes at both ends of the front
      for (const s of [0.18, L - 0.18]) tube(m, [up(s, -0.09, G), up(s, -0.09, EAVE - 0.5)], 0.05, 6, { mat: 'metal', tint: '#4b4540' })
    }
    // white boxed eaves
    sweep(
      m,
      ring,
      [
        [0, -0.5],
        [0.08, -0.5],
        [0.1, -0.12],
        [0.5, -0.06],
        [0.55, 0],
        [0.55, 0.05],
        [0, 0.05],
      ],
      EAVE,
      WHITE,
      true,
    )
    // hipped roof with a flatter foot
    const o = 0.6,
      foot: V3[] = [up(-o, -o, EAVE + 0.03), up(L + o, -o, EAVE + 0.03), up(L + o, W + o, EAVE + 0.03), up(-o, W + o, EAVE + 0.03)],
      knee: V3[] = [up(0, 0, WALL), up(L, 0, WALL), up(L, W, WALL), up(0, W, WALL)],
      [a, b] = [up(3.35, W / 2, RIDGE), up(L - 3.25, W / 2, RIDGE)]
    m.paint(TILE)
    for (let i = 0; i < 4; i++) m.face([foot[i], foot[(i + 1) % 4], knee[(i + 1) % 4], knee[i]])
    m.face([knee[0], knee[1], b, a])
    m.face([knee[1], knee[2], b])
    m.face([knee[2], knee[3], a, b])
    m.face([knee[3], knee[0], a])
    if (fine) tube(m, [a, b], 0.11, 6, TILE)

    // the wide dormers: front, tiled cheeks that lean on the roof, and a flatter roof running into the slope
    const rise = (RIDGE - WALL) / (W / 2)
    for (const back of [false, true]) {
      const q = (s: number, d: number, z: number): V3 => (back ? up(L - s, W - d, z) : up(s, d, z)),
        z0 = WALL + rise * 0.35,
        TOP = 69.05,
        f = new Face(q(0, 0.35, 0), back ? [n[0], n[1], 0] : [-n[0], -n[1], 0]),
        [l0, r0, l1, r1] = [q(4, -0.1, 68.92), q(13.5, -0.1, 68.92), q(4.9, 3.65, 70.5), q(12.6, 3.65, 70.5)],
        [lb, rb] = [q(3, 0.1, WALL + 0.12), q(14.4, 0.1, WALL + 0.12)]
      m.face([f.at(3.05, z0 - 0.1), f.at(14.35, z0 - 0.1), f.at(13.4, TOP), f.at(4.1, TOP)], RED)
      m.face([l0, r0, r1, l1], TILE)
      m.face([lb, l0, l1], TILE)
      m.face([r0, rb, r1], TILE)
      // the boards under the roof and inside the cheeks
      m.face([r0, l0, f.at(4.1, TOP - 0.02), f.at(13.4, TOP - 0.02)], WHITE)
      m.face([l0, lb, f.at(3.05, z0 - 0.1), f.at(4.1, TOP)], WHITE)
      m.face([rb, r0, f.at(13.4, TOP), f.at(14.35, z0 - 0.1)], WHITE)
      const lights: number[] = back ? [5.4, 8.7, 12] : [4.75, 5.72, 7.45, 8.45, 9.45, 11.2, 12.2]
      for (const s of lights) {
        out.panes.add(
          f,
          s - 0.43,
          z0 + 0.12,
          s + 0.43,
          TOP - 0.14,
          0.03,
          { w: 0.86, h: 1.2, sill: 0, sashes: 2, transom: 0, bars: [1, 3], frame: '#e6e4dc', fw: 0.08, deep: 0, arch: 0, room: 'home' },
          (s * 0.37) % 1,
        )
        if (fine) f.block(m, s - 0.47, z0 + 0.04, s + 0.47, z0 + 0.12, 0, 0.09, WHITE)
      }
    }
    // chimney; the surface heights have it at the back near the far end
    box(m, up(14.1, 6.2, 69.9), 0.6, 0.75, 2.95, Math.atan2(e[1], e[0]), BRICK)

    // annexes: lean-to on the side of the car park, flat roofs at the back
    const part = (s0: number, d0: number, s1: number, d1: number, h: number) => {
      const r = [at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)]
      prism(m, r, G - 0.8, G + h, BRICK, FLAT)
      prism(out.hit, r, G - 0.8, G + h)
      return r
    }
    part(-1.65, 6.4, 0, 10.4, 3.4)
    m.face([up(-1.95, 6.2, G + 3.4), up(0, 6.2, G + 4.5), up(0, 10.6, G + 4.5), up(-1.95, 10.6, G + 3.4)], TILE)
    m.face([up(-1.65, 6.4, G + 3.4), up(0, 6.4, G + 3.4), up(0, 6.4, G + 4.4)], BRICK)
    m.face([up(0, 10.4, G + 3.4), up(-1.65, 10.4, G + 3.4), up(0, 10.4, G + 4.4)], BRICK)
    const cope: V2[] = [
      [0, -0.1],
      [0.06, -0.1],
      [0.06, 0.12],
      [-0.3, 0.12],
      [-0.3, 0],
    ]
    sweep(m, part(8.9, W, 13.6, 15.9, 5), cope, G + 5, WHITE, true)
    sweep(m, part(13.6, W, L, 15.4, 3.6), cope, G + 3.6, WHITE, true)
    return out
  },
})
