import { stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { axes, grid, hips, ring, ridge, windows, type Span } from './fassade.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#6c504e' },
  FIN: Paint = { mat: 'stone', tint: '#a39482' },
  SOFFIT: Paint = { mat: 'plaster', tint: '#d3ccbc' },
  TILE: Paint = { mat: 'roof-tile', tint: '#574740' },
  ZINC: Paint = { mat: 'metal', tint: '#8b8f8e' },
  WHITE: Paint = { mat: 'paint', tint: '#e4e4de' },
  STEP: Paint = { mat: 'concrete', tint: '#8f897f' }

// Counter-clockwise from the corner at Krummer Timpen. Survey points, with the lobby and two kinks of half a metre left out.
const A: V2 = [134.81, 29.7],
  Q: V2 = [147.6, 34.2],
  M: V2 = [176.81, 47.07],
  K: V2 = [175.49, 61.23],
  J: V2 = [189.65, 62.45],
  I: V2 = [191.75, 39.03],
  outline: V2[] = [A, [139.4, 16.4], [140.1, 14.85], [154.1, 19.95], [161.65, 24.51], [171.53, 28.78], [180.01, 32.83], I, J, K, M, Q],
  R1: V3 = [143.83, 25.14, 16.55],
  R2: V3 = [184.1, 43.4, 16.55],
  R3: V3 = [183.22, 54.75, 16.55],
  on = (t: number): V3 => [R1[0] + (R2[0] - R1[0]) * t, R1[1] + (R2[1] - R1[1]) * t, 16.55],
  tops: V3[] = [R1, R1, R1, on(0.17), on(0.36), on(0.6), on(0.8), R2, R3, R3, R2, on(0.15)],
  TOP = 11.6
const BAY = 1.63,
  /** Window heights, measured on the long front: a half-sunk floor and three full ones. */ FLOORS: V2[] = [
    [0.2, 1.32],
    [2.92, 4.66],
    [6.12, 7.98],
    [9.42, 11.12],
  ]

/** Half an oval in front of the chord of the lobby, from its east end round to the west. */
function oval(a: number, b: number, n: number): V2[] {
  const c: V2 = [142.9, 32.85],
    e: V2 = [0.9435, 0.332]
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n,
      x = a * Math.cos(t),
      y = b * Math.sin(t)
    return [c[0] + e[0] * x - e[1] * y, c[1] + e[1] * x + e[0] * y]
  })
}

export default landmark({
  title: 'Bispinghof 9–14, former state insurance office',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OF8',
    'https://commons.wikimedia.org/wiki/File:Bispinghof9-14_EhemLandesversicherungsanstalt_A_IMG_9786.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_ehemalige_Landesversicherungsanstalt,_Bispinghof_9_--_2020_--_8352.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 55.35,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = windows(fine, {
        sashes: 1,
        bars: [1, 1],
        transom: 0,
        surround: 0,
        sill: 0,
        fw: 0.06,
        deep: 0.14,
        frame: '#dfe3e1',
        trim: FIN,
        room: 'office',
      })
    prism(out.hit, outline, -1.2, TOP)

    /** Stone fins from the ground to the eave, a window and a brick panel between each two. */
    const frame = (a: V2, b: V2, from: number, n: number, pitch = BAY, floors = FLOORS) => {
      const list = grid(axes(n, from + pitch / 2, from + pitch * (n - 0.5), pitch - 0.26), floors).map(s => win(s)),
        f = wall(out, a, b, -1.2, TOP, BRICK, list, fine)
      for (let i = 0; i <= n; i++) f.block(m, from + i * pitch - 0.075, floors[0][1] + 0.05, from + i * pitch + 0.075, TOP, 0, 0.13, FIN)
      f.block(m, from - 0.07, floors[3][1], from + n * pitch + 0.07, TOP, 0, 0.07, FIN)
      if (fine)
        for (const [v0, v1] of floors) {
          f.block(m, from, v0 - 0.1, from + n * pitch, v0, 0, 0.09, FIN)
          if (v1 < 10) f.block(m, from, v1, from + n * pitch, v1 + 0.09, 0, 0.05, FIN)
        }
      return f
    }
    // The long front towards the lawn. Seen from outside it runs from the wing on the left to the stairwell on the right.
    frame(M, Q, 31.92 - 19 * BAY, 19)
    // Stairwell: four bays of tall panes at half levels, then bare brick to the corner.
    const big: Opening[] = []
    for (let i = 0; i < 4; i++)
      for (const [v0, v1] of [
        [0.9, 3.62],
        [4, 7.5],
        [8.05, 11.12],
      ])
        big.push(win([i * BAY + 0.13, (i + 1) * BAY - 0.1, v0, v1], { transom: 0.24 }))
    const stairs = wall(out, Q, A, -1.2, TOP, BRICK, big, fine)
    for (let i = 0; i <= 4; i++) stairs.block(m, Math.max(0, i * BAY - 0.075), -0.4, i * BAY + 0.075, TOP, 0, 0.13, FIN)
    for (const v of [3.62, 7.5, 11.12]) stairs.block(m, 0, v, 4 * BAY, v < 11 ? v + (v > 7 ? 0.55 : 0.38) : TOP, 0, 0.07, FIN)
    // Both short ends look alike: six bays between brick piers.
    const end: V2[] = [
      [0.35, 1.38],
      [2.92, 4.9],
      [6.08, 8.2],
      [9.42, 11.25],
    ]
    frame(A, outline[1], 1.9, 6, 1.7, end)
    frame(J, K, 1.95, 6, 1.7, end)
    frame(K, M, 14.22 - 5 * BAY - 0.35, 5)
    // The garden sides are not in any photo: the same rhythm, without the fins.
    wall(out, outline[1], outline[2], -1.2, TOP, BRICK, [], fine)
    for (const [i, n] of [
      [2, 6],
      [3, 4],
      [4, 5],
      [5, 4],
      [6, 6],
      [7, 11],
    ]) {
      const a = outline[i],
        b = outline[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        list = grid(axes(n, L / n / 2, L - L / n / 2, 1.36), FLOORS).map(s => win(s))
      const f = wall(out, a, b, -1.2, TOP, BRICK, list, fine)
      if (fine) for (const [v0] of FLOORS) f.block(m, 0.3, v0 - 0.09, L - 0.3, v0, 0, 0.05, FIN)
    }

    // Broad pale eave below a shallow tiled roof.
    sweep(
      m,
      outline,
      [
        [0, 0],
        [0.92, 0.04],
        [0.92, 0.3],
        [0, 0.32],
      ],
      TOP - 0.02,
      SOFFIT,
      true,
    )
    if (fine)
      sweep(
        m,
        outline,
        [
          [0.9, 0],
          [1.03, 0],
          [1.03, 0.12],
          [0.9, 0.12],
        ],
        TOP + 0.19,
        ZINC,
        true,
      )
    const eave = ring(outline, 0.96, TOP + 0.3)
    hips(m, eave, tops, TILE)
    ridge(m, [R1, R2, R3], TILE)
    if (fine)
      for (const [i, r] of [
        [0, R1],
        [1, R1],
        [8, R3],
        [9, R3],
        [7, R2],
      ] as const)
        ridge(m, [eave[i], r], TILE, 0.08)
    // Two dormers for the lifts, and roof lights in rows.
    const turn = Math.atan2(R2[1] - R1[1], R2[0] - R1[0])
    for (const [x, y, w] of [
      [151, 30.2, 2.2],
      [154.2, 26.6, 4.6],
    ]) {
      box(m, [x, y, 13.6], w, 2.3, 1.95, turn, { mat: 'metal', tint: '#4c5052' })
      box(m, [x, y, 15.5], w + 0.5, 2.8, 0.14, turn, ZINC, true)
    }
    if (fine) {
      const light = new Part()
      box(light.m, [0, 0, -0.1], 0.8, 1.2, 0.2, 0, { mat: 'metal', tint: '#3f474d' })
      for (const t of [0.42, 0.47, 0.52, 0.57, 0.62, 0.67, 0.73]) {
        const [x, y] = on(t)
        out.put(light, [x + 0.42 * 3.1, y - 0.91 * 3.1, 14.95], turn)
      }
      tube(
        m,
        [
          [141.4, 27.6, 14.5],
          [141.4, 27.6, 16.6],
        ],
        0.16,
        9,
        ZINC,
        true,
      )
    }

    // Glazed lobby with a rounded canopy, five steps above the forecourt.
    const FLOOR = 0.78,
      glass = oval(4.75, 3.25, 6)
    prism(m, oval(5.55, 4.15, fine ? 20 : 6), 3.24, 3.52, SOFFIT)
    m.face(
      oval(5.55, 4.15, fine ? 20 : 6)
        .reverse()
        .map((p): V3 => [p[0], p[1], 3.24]),
      SOFFIT,
    )
    prism(out.hit, glass, -1, 3.5)
    for (let i = 0; i < 6; i++) {
      const a = glass[i],
        b = glass[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
        door = i === 2 || i === 3
      out.on(
        f,
        stoneWindow(
          {
            w: L - 0.12,
            h: 2.42,
            sashes: 2,
            bars: [1, 1],
            transom: 0,
            surround: 0,
            sill: 0,
            deep: 0.02,
            fw: door ? 0.1 : 0.06,
            frame: '#eceae4',
            trim: WHITE,
            room: 'hall',
          },
          fine,
        ),
        L / 2,
        FLOOR,
        0.03,
      )
      f.panel(m, 0, FLOOR - 0.1, L, 3.26, 0, WHITE)
      if (fine) {
        tube(m, [f.at(0, FLOOR, 0.42), f.at(0, 3.26, 0.42)], 0.07, 8, FIN)
        if (door)
          for (const s of [-0.1, 0.1]) f.block(m, L / 2 + s - 0.018, FLOOR + 0.75, L / 2 + s + 0.018, FLOOR + 1.45, 0.06, 0.12, ZINC)
      }
    }
    // The laser saw this staircase as a mound in the ground: as wide as here, or the paving would swallow the lower steps.
    for (let i = 0; i < 5; i++) {
      const p = oval(7.2 + (4 - i) * 0.5, 5.92 + (4 - i) * 0.5, fine ? 18 : 6),
        z = FLOOR - 0.03 - (4 - i) * 0.15
      if (fine || i === 4) prism(m, p, -0.6, z, STEP)
      prism(out.hit, p, -0.6, z)
    }
    if (fine)
      for (const t of [0.36, 0.66]) {
        const at = (k: number): V2 => {
            const q = oval(7.2 + k * 2, 5.92 + k * 2, 50)
            return q[Math.round(t * 50)]
          },
          [a, b] = [at(-0.05), at(1.05)]
        tube(
          m,
          [
            [a[0], a[1], 0.7],
            [a[0], a[1], 1.65],
            [b[0], b[1], 0.95],
            [b[0], b[1], -0.1],
          ],
          0.024,
          7,
          WHITE,
          true,
        )
      }
    return out
  },
})
