// Entrance of Hittorfstraße 10: steps between two sloping side walls, the white door over them, the white arches over door and
// windows, and the two gate posts. The house itself stays the kit's, but the kit puts every door at street level.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face } from '../../../../../kit/shapes.ts'

const PLASTER: Paint = { mat: 'plaster', tint: '#c9bd97' },
  WHITE: Paint = { mat: 'plaster', tint: '#c9c7bd' },
  STEP: Paint = { mat: 'concrete', tint: '#5f5b54' },
  CAP: Paint = { mat: 'stone', tint: '#6d5d4a' },
  LEAF: Paint = { mat: 'paint', tint: '#cfcdc5' },
  SILL = 1.3,
  W = 1.9,
  THICK = 0.55

export default landmark({
  title: 'Entrance of Hittorfstraße 10',
  sources: [
    'Wikimedia Commons, "Hittorfstraße 10 Wohnhaus A IMG 0615" and "B IMG 0614" (RoxFuchs, CC BY-SA 4.0)',
    'aerial picture, Geobasis NRW (dl-de/zero-2-0)',
  ],
  at: [209.57, 232.25],
  bearing: 237.9,
  z: 62.07,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      f = new Face([0, 0, 0], [0, -1, 0]),
      n = 8,
      run = 0.27
    for (let i = 0; i < n; i++) {
      const h = SILL - (i * SILL) / n
      box(m, [0, -(i + 0.5) * run, -0.5], W, run, h + 0.5, 0, STEP)
      box(P.hit, [0, -(i + 0.5) * run, -0.5], W, run, h + 0.5)
    }
    // side walls: sloping stone cap, level over the last half metre
    const end = -n * run
    for (const s of [-1, 1]) {
      const x0 = s > 0 ? W / 2 : -W / 2 - THICK,
        x1 = x0 + THICK,
        line: [number, number][] = [
          [0, 2.2],
          [end + 0.6, 1.5],
          [end, 1.5],
        ]
      for (let i = 0; i < 2; i++) {
        const [ya, za] = line[i],
          [yb, zb] = line[i + 1],
          side = (x: number, lo: [number, number], hi: [number, number]): V3[] => [
            [x, ya, lo[0]],
            [x, yb, lo[1]],
            [x, yb, hi[1]],
            [x, ya, hi[0]],
          ]
        m.face(side(x0, [-0.5, -0.5], [za, zb]), PLASTER)
        m.face(side(x1, [-0.5, -0.5], [za, zb]).reverse(), PLASTER)
        m.face(side(x0 - 0.06, [za, zb], [za + 0.12, zb + 0.12]), CAP)
        m.face(side(x1 + 0.06, [za, zb], [za + 0.12, zb + 0.12]).reverse(), CAP)
        m.face(
          [
            [x0 - 0.06, yb, zb + 0.12],
            [x1 + 0.06, yb, zb + 0.12],
            [x1 + 0.06, ya, za + 0.12],
            [x0 - 0.06, ya, za + 0.12],
          ],
          CAP,
        )
        box(P.hit, [(x0 + x1) / 2, (ya + yb) / 2, -0.5], THICK, Math.abs(ya - yb), Math.max(za, zb) + 0.6)
      }
      m.face(
        [
          [x0, end, -0.5],
          [x1, end, -0.5],
          [x1, end, 1.5],
          [x0, end, 1.5],
        ],
        PLASTER,
      )
      box(m, [(x0 + x1) / 2, end - 0.03, 1.5], THICK + 0.12, 0.06, 0.12, 0, CAP)
      // gate post at the pavement
      box(m, [s, -4.07, -0.5], 0.42, 0.42, 1.65, 0, PLASTER)
      box(m, [s, -4.07, 1.15], 0.54, 0.54, 0.12, 0, CAP)
      box(P.hit, [s, -4.07, -0.5], 0.42, 0.42, 1.75)
    }
    // white field with a round top, laid on the wall
    const arch = (u: number, w: number, z0: number, spring: number, rise: number) => {
      const q: V3[] = [f.at(u - w / 2, z0, 0.05), f.at(u + w / 2, z0, 0.05)],
        k = fine ? 14 : 6
      for (let i = 0; i <= k; i++) {
        const a = (i * Math.PI) / k
        q.push(f.at(u + (Math.cos(a) * w) / 2, spring + Math.sin(a) * rise, 0.05))
      }
      m.face(q, WHITE)
    }
    arch(0, 1.75, SILL, 4.5, 0.8)
    for (const u of [-4.8, -2.7, 2.75, 4.9]) arch(u, 1.4, 4.5, 4.52, 0.75)
    // door with a barred pane and a light over it
    f.block(m, -0.58, SILL, 0.58, SILL + 2.35, 0.05, 0.1, LEAF)
    const pane = (z0: number, z1: number, w: number, bars: [number, number]) =>
      P.panes.add(
        f,
        -w / 2,
        z0,
        w / 2,
        z1,
        0.11,
        { w, h: z1 - z0, sill: 0, sashes: 1, transom: 0, bars, frame: '#cfcdc5', fw: 0.05, deep: 0, arch: 0, room: 'hall' },
        0.5,
      )
    pane(SILL + 0.8, SILL + 2.15, 0.85, [3, 4])
    pane(SILL + 2.42, SILL + 3.12, 1.16, [4, 2])
    return P
  },
})
