// The Hüfferstiftung of 1901-1903. The survey knows its outline but gives it one tilted roof; here are its real wings.
// Written in block metres, z = 0 at 61.2 m above sea level, then moved to the origin. Heights: official surface model (1 m grid).
import { balustrade, hole, mould, stoneWindow, wall, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { roof, sheet, span, type Side } from './dach.ts'

const AT: [number, number] = [88, 92],
  BRICK: Paint = { mat: 'brick-fine', tint: '#71342b' },
  STONE: Paint = { mat: 'stone', tint: '#91886f' },
  RUBBLE: Paint = { mat: 'ashlar', tint: '#7f7764' },
  TILE: Paint = { mat: 'roof-tile', tint: '#7f4635' },
  OLD: Paint = { mat: 'roof-tile', tint: '#6d5447' },
  WHITE: Paint = { mat: 'paint', tint: '#d8d5cb' },
  LEAD: Paint = { mat: 'metal', tint: '#50565a' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#7b776d' },
  DOOR: Paint = { mat: 'wood', tint: '#6d4427' },
  FOOT = -1.6

type Row = { z: number; h: number; arch?: boolean }
type Axis = { u: number; w: number; n?: number }

export default landmark({
  title: 'Hüfferstiftung',
  sources: [
    'https://commons.wikimedia.org/wiki/File:H%C3%BCfferstra%C3%9Fe_27_H%C3%BCfferstiftung_A_IMG_3080.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterHuefferstiftung.jpg',
    'https://commons.wikimedia.org/wiki/File:Zierkirschen_H%C3%BCfferstift_M%C3%BCnster.JPG',
    'Mapillary, Robert-Koch-Straße and Hüfferstraße, February 2026 (Morina)',
    'Geobasis NRW: building model, aerial picture, surface model (dl-de/zero-2-0)',
  ],
  at: AT,
  bearing: 180,
  z: 61.2,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      store = new Map<string, Part>()
    const win = (w: number, h: number, n: number, arch = 0, o: Partial<StoneWindow> = {}): Part => {
      const k = [w, h, n, arch, JSON.stringify(o)].join()
      let p = store.get(k)
      if (!p)
        store.set(
          k,
          (p = stoneWindow(
            {
              w,
              h,
              arch,
              sashes: n,
              transom: 0.52,
              bars: [2, 3],
              frame: '#978f7c',
              fw: 0.06,
              deep: 0.26,
              surround: 0.2,
              proud: 0.05,
              trim: STONE,
              room: 'office',
              ...o,
            },
            fine,
          )),
        )
      return p
    }
    const open = (u: number, v: number, w: number, h: number, n: number, arch = 0, o?: Partial<StoneWindow>): Opening => ({
      u,
      v,
      part: win(w, h, n, arch, o),
      ring: (f: Face, a: number, b: number) => hole(f, a, b, w, h, arch),
    })
    /** Brick front from a to b: stone foot up to `base`, brick up to the eave, the same axes on every floor. */
    const facade = (a: V2, b: V2, base: number, top: number, rows: Row[], axes: Axis[] | number, w = 1.6, n = 2) => {
      const L = span(a, b),
        list = typeof axes === 'number' ? Array.from({ length: axes }, (_, i): Axis => ({ u: (L * (i + 0.5)) / axes, w, n })) : axes,
        // a window that would sit across the top of the stone foot moves up onto the brick
        clear = rows.map(r => (r.z < base && r.z + r.h > base ? { ...r, z: base + 0.15 } : r)),
        all = clear.flatMap(r => list.map(x => open(x.u, r.z, x.w, r.h, x.n ?? n, r.arch ? x.w / 2 : 0))),
        cutAt = base
      const low = all.filter(o => o.v < cutAt),
        high = all.filter(o => o.v >= cutAt)
      wall(P, a, b, FOOT, cutAt, RUBBLE, low, fine)
      const f = wall(P, a, b, cutAt, top, BRICK, high, fine)
      if (fine) f.block(m, 0, cutAt - 0.12, L, cutAt + 0.06, 0, 0.1, STONE)
      return f
    }
    /** Corner stones, long and short in turn, on both walls that meet. */
    const quoins = (f: Face, u: number, dir: 1 | -1, z0: number, z1: number) => {
      if (!fine) return f.block(m, Math.min(u, u + dir * 0.6), z0, Math.max(u, u + dir * 0.6), z1, 0, 0.05, STONE)
      for (let z = z0, i = 0; z < z1 - 0.1; z += 0.42, i++) {
        const w = i % 2 ? 0.45 : 0.78
        f.block(m, Math.min(u, u + dir * w), z + 0.01, Math.max(u, u + dir * w), Math.min(z1, z + 0.41), 0, 0.05, STONE)
      }
    }
    /** Curved gable standing in front of a roof. `line` runs from its left foot over the top to the right foot. */
    const gable = (f: Face, line: V2[], z0: number, thick: number, holes: Opening[]) => {
      const n = line.length,
        ring: V2[] = [[line[0][0], z0], [line[n - 1][0], z0], ...line.slice().reverse()]
      m.face(
        ring.map(q => f.at(q[0], q[1])),
        BRICK,
        fine ? holes.map(h => h.ring(f, h.u, h.v)) : [],
      )
      m.face(ring.map(q => f.at(q[0], q[1], -thick)).reverse(), BRICK)
      for (const h of holes) P.on(f, h.part, h.u, h.v)
      mould(
        m,
        f,
        line,
        [
          [0, -0.34],
          [0.1, -0.34],
          [0.1, 0.06],
          [-thick, 0.06],
          [-thick, 0],
        ],
        STONE,
      )
      f.block(m, line[0][0], z0 - 0.25, line[n - 1][0], z0 + 0.02, -thick, 0.1, STONE)
      if (!fine) return
      // toothed inner edge of the stone coping
      for (let i = 0; i + 1 < n; i++) {
        const [a, b] = [line[i], line[i + 1]],
          L = span(a, b)
        for (let s = 0.3; s < L; s += 0.62) {
          const [u, v] = [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L],
            c = (line[0][0] + line[n - 1][0]) / 2,
            q = u < c ? 1 : -1
          if (Math.abs(u - c) > 1) f.block(m, Math.min(u, u + q * 0.75), v - 0.5, Math.max(u, u + q * 0.75), v - 0.2, 0, 0.085, STONE)
        }
      }
    }
    /** The same wall a little further out, so that a gable stands before the eaves. */
    const before = (f: Face) => new Face(f.at(0, 0, 0.47), f.n)
    /** Broad white dormer with a segment top. */
    const lucarne = (f: Face, u: number, z: number, w: number, d: number, back: number) => {
      const h = 1.7,
        k = w / 2,
        arc = Array.from({ length: fine ? 9 : 4 }, (_, i, all = fine ? 9 : 4): V2 => {
          const t = -1 + (2 * i) / (all - 1)
          return [u + t * (k + 0.12), z + h + 0.5 * (1 - t * t)]
        }),
        g = f
      m.face(
        [
          g.at(u - k, z, d),
          g.at(u + k, z, d),
          ...arc
            .slice()
            .reverse()
            .map(q => g.at(q[0], q[1], d)),
        ],
        WHITE,
      )
      for (let i = 0; i + 1 < arc.length; i++)
        m.face(
          [
            g.at(arc[i][0], arc[i][1], d + 0.15),
            g.at(arc[i + 1][0], arc[i + 1][1], d + 0.15),
            g.at(arc[i + 1][0], arc[i + 1][1], -back),
            g.at(arc[i][0], arc[i][1], -back),
          ],
          LEAD,
        )
      if (fine)
        for (let i = 0; i + 1 < arc.length; i++)
          m.face(
            [
              g.at(arc[i][0], arc[i][1] - 0.14, d + 0.15),
              g.at(arc[i + 1][0], arc[i + 1][1] - 0.14, d + 0.15),
              g.at(arc[i + 1][0], arc[i + 1][1], d + 0.15),
              g.at(arc[i][0], arc[i][1], d + 0.15),
            ],
            WHITE,
          )
      m.face([g.at(u - k, z, -back), g.at(u - k, z, d), g.at(u - k, z + h, d), g.at(u - k, z + h, -back)], TILE)
      m.face([g.at(u + k, z, d), g.at(u + k, z, -back), g.at(u + k, z + h, -back), g.at(u + k, z + h, d)], TILE)
      const c = Math.max(1, Math.round(w / 1.15))
      for (let i = 0; i < c; i++)
        P.panes.add(
          g,
          u - k + (w * i) / c + 0.12,
          z + 0.15,
          u - k + (w * (i + 1)) / c - 0.12,
          z + h - 0.05,
          d + 0.02,
          {
            w: w / c - 0.24,
            h: h - 0.2,
            sill: 0,
            sashes: 1,
            transom: 0.6,
            bars: [2, 1],
            frame: '#e2dfd6',
            fw: 0.07,
            deep: 0,
            arch: 0,
            room: 'office',
          },
          ((u + i) * 0.37) % 1,
        )
    }
    const chimney = (x: number, y: number, z0: number, z1: number, w = 1) => {
      box(m, [x, y, z0], w, w * 0.75, z1 - z0, 0.1, BRICK)
      box(m, [x, y, z1], w + 0.2, w * 0.75 + 0.2, 0.22, 0.1, STONE)
    }

    // ---- wings: outline, eaves, roof. Sides without a slope lean on the next wing
    const S = (z: number, s: number): Side => ({ z, s }),
      G = (z: number): Side => ({ z, s: 0 }),
      A: V2 = [129.06, 95.25],
      B: V2 = [110.97, 117.53],
      FLOORS: Row[] = [
        { z: 2, h: 2.6 },
        { z: 6.4, h: 2.7 },
        { z: 10.6, h: 2.8 },
      ]
    roof(
      m,
      [[115.6, 61.3], [126.5, 61.3], A, [124.97, 100.29], [117.6, 93]],
      [G(15.3), S(15.3, 1.25), S(15.3, 1.25), G(15.3), S(16, 1.15)],
      TILE,
      BRICK,
      STONE,
    )
    roof(
      m,
      [[96, 106], [108.5, 104], [115.08, 112.48], B, [96, 119.55]],
      [S(15.3, 1.15), G(15.3), S(15.3, 1.25), S(15.3, 1.2), G(15.3)],
      TILE,
      BRICK,
      STONE,
    )
    prism(
      m,
      [
        [108.4, 61.4],
        [118, 61.4],
        [119, 94],
        [110.6, 91],
      ],
      FOOT,
      18.6,
      BRICK,
      FLAT,
    )

    // ---- head pavilion on the corner
    const F = sheet(A, B),
      plan = (u: number, d: number): V2 => {
        const q = F.at(u, 0, d)
        return [q[0], q[1]]
      },
      M = 14.35
    roof(
      m,
      [plan(4.2, -0.6), plan(24.5, -0.6), plan(24.5, -12), plan(4.2, -12)],
      [S(15.3, 2), S(15.3, 1.75), S(15.3, 1.75), S(15.3, 1.75)],
      TILE,
      BRICK,
      null,
    )
    roof(
      m,
      [plan(19.6, -17.6), plan(9.1, -17.6), plan(9.1, -6), plan(19.6, -6)],
      [S(15.3, 1.5), S(15.3, 1.5), G(15.3), S(15.3, 1.5)],
      TILE,
      BRICK,
      STONE,
    )
    facade(plan(19.6, -17.6), plan(9.1, -17.6), 1.5, 15.3, FLOORS, 3)
    facade(plan(9.1, -17.6), plan(9.1, -8), 1.5, 15.3, FLOORS, 2)
    facade(plan(19.6, -8), plan(19.6, -17.6), 1.5, 15.3, FLOORS, 2)
    for (const s of [0, 1]) {
      const [u0, u1, c] = s ? [24.6, 28.7, 26.7] : [0, 4.1, 2.1],
        f = facade(plan(u0, 0), plan(u1, 0), 1.5, 15.3, FLOORS, [{ u: c - u0, w: 1.05, n: 1 }])
      quoins(f, s ? u1 - u0 : 0, s ? -1 : 1, 1.6, 14.5)
    }
    const mid = (z0: number, z1: number, p: Paint, list: Opening[]) =>
      wall(
        P,
        plan(8.9, 0),
        plan(19.8, 0),
        z0,
        z1,
        p,
        list.map(o => ({ ...o, u: o.u - 8.9 })),
        fine,
      )
    const three = (z: number, h: number) => [open(10.75, z, 1.85, h, 2), open(M, z, 2.75, h, 3), open(17.95, z, 1.85, h, 2)]
    mid(5.2, 10.2, STONE, three(6.4, 2.7))
    mid(10.2, 15.3, BRICK, three(10.7, 2.8))
    // the great gable
    const half: V2[] = [
        [5.45, 15.3],
        [5.45, 17.3],
        [5.1, 17.7],
        [4.5, 18.6],
        [4.25, 19.5],
        [3.5, 20.4],
        [3.2, 21.1],
        [2.7, 21.7],
        [2.45, 22.5],
        [1.85, 23.3],
        [1.65, 24.1],
        [1.15, 24.9],
        [1.05, 25.6],
        [0.6, 26.2],
        [0, 26.4],
      ],
      line: V2[] = [
        ...half.map((q): V2 => [M - q[0], q[1]]),
        ...half
          .slice(0, -1)
          .reverse()
          .map((q): V2 => [M + q[0], q[1]]),
      ]
    gable(F, line, 15.3, 0.6, [
      open(10.8, 15.75, 1.25, 1.5, 2),
      open(17.9, 15.75, 1.25, 1.5, 2),
      open(M, 15.75, 3.3, 2.9, 4),
      open(M, 19, 1.6, 1.4, 2, 0, { transom: 0 }),
      open(M, 21.9, 1.3, 1.35, 2, 0, { transom: 0 }),
    ])
    F.block(m, 8.9, 15.2, 19.8, 15.45, 0, 0.16, STONE)
    if (fine) {
      for (const s of [-1, 1]) {
        F.block(m, M + s * 3.1 - 0.42, 19.1, M + s * 3.1 + 0.42, 20.1, 0, 0.07, STONE)
        for (const [u, z] of [
          [4.25, 19.7],
          [2.6, 22.7],
          [1.2, 25.2],
        ])
          lathe(
            m,
            F.at(M + s * u, z, -0.25),
            [
              [0.2, 0],
              [0.24, 0.12],
              [0.12, 0.2],
              [0.3, 0.42],
              [0.22, 0.66],
              [0, 0.72],
            ],
            10,
            STONE,
          )
        for (const [u, z] of [
          [0.6, 21],
          [2, 21],
          [1.05, 14.35],
          [3.1, 14.35],
          [4.9, 14.35],
        ]) {
          F.block(m, M + s * u - 0.04, z - 0.42, M + s * u + 0.04, z + 0.42, 0, 0.06, LEAD)
          for (const v of [-0.2, 0.14]) F.block(m, M + s * u - 0.22, z + v, M + s * u + 0.22, z + v + 0.07, 0, 0.05, LEAD)
        }
        // rain pipes in the corners beside the bays
        tube(m, [F.at(M + s * 5.25, 16.6, 0.1), F.at(M + s * 5.25, 5.6, 0.1)], 0.07, 8, LEAD)
      }
    }
    const L0 = F.at(M, 0, -5.6)
    lathe(
      m,
      [L0[0], L0[1], 25.6],
      [
        [1.25, 0],
        [1.25, 3.2],
        [1.4, 3.25],
        [1.45, 3.4],
      ],
      8,
      STONE,
    )
    lathe(
      m,
      [L0[0], L0[1], 29],
      [
        [1.5, 0],
        [1.25, 0.45],
        [1.05, 1.1],
        [0.55, 1.7],
        [0.12, 2.05],
      ],
      8,
      TILE,
    )
    lathe(
      m,
      [L0[0], L0[1], 31],
      [
        [0.13, 0],
        [0.06, 0.5],
        [0.03, 2],
        [0, 2.1],
      ],
      6,
      LEAD,
    )

    // ---- ground floor of dressed stone with the terrace, and the two bays on it
    const ground: V2[] = [plan(4, 0), plan(5.25, 1.5), plan(23.45, 1.5), plan(24.7, 0)],
      arched = (us: number[]) => us.map(u => open(u - 5.25, 1.95, 0.9, 2.45, 1, 0.45, { transom: 0.58 }))
    wall(P, ground[0], ground[1], FOOT, 5.4, STONE, [open(0.98, 1.95, 0.85, 2.45, 1, 0.42, { transom: 0.58 })], fine)
    wall(P, ground[2], ground[3], FOOT, 5.4, STONE, [open(0.98, 1.95, 0.85, 2.45, 1, 0.42, { transom: 0.58 })], fine)
    const D = 2.9,
      H = 4.35
    const gate: Opening = { u: M - 5.25, v: 0.35, part: new Part(), ring: (f, u, v) => hole(f, u, v, D, H - 0.35, D / 2) }
    const G1 = wall(P, ground[1], ground[2], FOOT, 5.4, STONE, [...arched([6.3, 7.9, 9.95, 11.35, 17.35, 18.75, 20.8, 22.4]), gate], fine)
    m.face(
      [...ground, plan(24.7, -0.2), plan(4, -0.2)].map(q => [q[0], q[1], 5.4]),
      FLAT,
    )
    sweep(
      m,
      ground,
      [
        [0, -0.5],
        [0.12, -0.42],
        [0.16, -0.2],
        [0.3, -0.1],
        [0.3, 0.06],
        [0, 0.08],
      ],
      5.4,
      STONE,
    )
    if (fine)
      sweep(
        m,
        ground,
        [
          [0.14, -1.7],
          [0.14, 0],
          [0, 0.12],
        ],
        1.5,
        STONE,
      )
    balustrade(P, [plan(9.2, 1.4), plan(19.5, 1.4)], 5.48, { h: 1, p: STONE }, fine)
    // doorway: reveal, two leaves with small panes, a fan of iron over them
    const c = M - 5.25
    if (fine) {
      const ring = hole(G1, c, 0.35, D, H - 0.35, D / 2).map(q => G1.uv(q))
      ring.forEach((q, i) => {
        const r = ring[(i + 1) % ring.length]
        m.face([G1.at(q[0], q[1], 0), G1.at(r[0], r[1], 0), G1.at(r[0], r[1], -0.7), G1.at(q[0], q[1], -0.7)], STONE)
      })
      m.face(
        ring.map(q => G1.at(q[0], q[1], -0.7)),
        { mat: 'paint', tint: '#2a2522' },
      )
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? c - D / 2 : c + 0.03,
          x1 = s < 0 ? c - 0.03 : c + D / 2
        G1.block(m, x0, 0.35, x1, 2.85, -0.7, -0.62, DOOR)
        for (const [v0, v1] of [
          [0.55, 1.15],
          [1.3, 1.6],
        ])
          G1.block(m, x0 + 0.2, v0, x1 - 0.2, v1, -0.62, -0.58, DOOR)
        P.panes.add(
          G1,
          x0 + 0.35,
          1.75,
          x1 - 0.35,
          2.6,
          -0.6,
          { w: 0.7, h: 0.85, sill: 0, sashes: 1, transom: 0, bars: [3, 3], frame: '#6d4427', fw: 0.05, deep: 0, arch: 0, room: 'hall' },
          0.4,
        )
        G1.block(m, c + s * (D / 2 + 0.55) - 0.3, 2.9, c + s * (D / 2 + 0.55) + 0.3, 5, 0, 0.3, STONE)
      }
      G1.block(m, c - D / 2, 2.85, c + D / 2, 3, -0.7, -0.5, DOOR)
      for (let i = 1; i < 8; i++) {
        const a = (Math.PI * i) / 8
        tube(m, [G1.at(c, 3, -0.62), G1.at(c + 1.4 * Math.cos(a), 3 + 1.28 * Math.sin(a), -0.62)], 0.025, 4, LEAD)
      }
      const arch = Array.from({ length: 17 }, (_, i): V2 => {
        const a = Math.PI * (1 - i / 16)
        return [c + (D / 2) * Math.cos(a), H - D / 2 + (D / 2) * Math.sin(a)]
      })
      mould(
        m,
        G1,
        arch,
        [
          [0, 0],
          [0.12, 0],
          [0.2, 0.15],
          [0.12, 0.35],
          [0, 0.4],
        ],
        STONE,
      )
    } else
      m.face(
        hole(G1, c, 0.35, D, H - 0.35, D / 2).map(q => {
          const [u, v] = G1.uv(q)
          return G1.at(u, v, 0.03)
        }),
        DOOR,
      )
    // two low steps in front of the door
    G1.block(m, c - 2.1, FOOT, c + 2.1, 0.18, 0, 1.1, STONE)
    G1.block(m, c - 1.8, FOOT, c + 1.8, 0.35, -0.7, 0.6, STONE)
    // balcony over the door
    F.block(m, 11.75, 9.55, 16.95, 9.85, 0, 1.15, STONE)
    for (const u of [12.3, 16.4]) {
      F.block(m, u - 0.2, 8.5, u + 0.2, 9.55, 0, 0.5, STONE)
      F.block(m, u - 0.2, 9.05, u + 0.2, 9.55, 0.5, 0.95, STONE)
    }
    balustrade(P, [plan(11.9, 0), plan(11.9, 1), plan(16.8, 1), plan(16.8, 0)], 9.85, { h: 0.95, p: STONE }, fine)
    // the bays
    for (const u0 of [4, 19.7]) {
      const q: V2[] = [plan(u0, -0.4), plan(u0, 0.25), plan(u0 + 1.25, 1.5), plan(u0 + 3.75, 1.5), plan(u0 + 5, 0.25), plan(u0 + 5, -0.4)]
      for (let i = 0; i < 5; i++) {
        const L = span(q[i], q[i + 1]),
          side = i === 1 || i === 3,
          w = side ? 1 : 1.25
        const list =
          i === 0 || i === 4
            ? []
            : [
                open(L / 2, 6.4, w, 2.7, 1),
                open(L / 2, 10.6, w, 2.8, 1),
                open(L / 2, 15.2, w + 0.1, 1.45, 2, 0, { transom: 0, surround: 0.12 }),
              ]
        const f = wall(P, q[i], q[i + 1], 5.4, 17.1, STONE, list, fine)
        if (fine && list.length)
          for (const [a, b] of [
            [9.55, 10.2],
            [14, 14.7],
          ])
            f.block(m, 0.3, a, L - 0.3, b, 0, 0.05, STONE)
      }
      for (const [z, k] of [
        [5.75, 0.6],
        [9.45, 0.5],
        [13.85, 1],
        [17.1, 1.3],
      ])
        sweep(
          m,
          q,
          [
            [0, -0.18 * k],
            [0.16 * k, -0.08 * k],
            [0.24 * k, 0.05],
            [0.24 * k, 0.12],
            [0, 0.16],
          ],
          z,
          STONE,
        )
      const o = plan(u0 + 2.5, -0.55)
      const turn = Math.atan2(F.t[1], F.t[0]),
        cap = new Part()
      lathe(
        cap.m,
        [0, 0, 0],
        [
          [3.05, 0],
          [2.65, 0.45],
          [2.4, 1.2],
          [1.95, 2.1],
          [1.1, 2.75],
          [0.45, 3.1],
          [0.3, 3.3],
        ],
        8,
        TILE,
        Math.PI / 8,
        Math.PI * 2 + Math.PI / 8,
      )
      lathe(
        cap.m,
        [0, 0, 3.3],
        [
          [0.42, 0],
          [0.42, 0.12],
          [0.2, 0.2],
          [0.2, 0.4],
          [0.34, 0.5],
          [0.42, 0.72],
          [0.3, 0.95],
          [0.12, 1.05],
          [0.08, 1.3],
          [0, 1.4],
        ],
        fine ? 12 : 6,
        { mat: 'stone', tint: '#5f594f' },
      )
      P.put(cap, [o[0], o[1], 17.15], turn)
    }

    // ---- wing along Robert-Koch-Straße
    const E1: V2 = [127.75, 77.6],
      E0: V2 = [126.5, 61.3]
    const fe = facade(E1, A, 1.5, 15.3, FLOORS, [
      { u: 2.4, w: 1.5 },
      { u: 5.2, w: 1.5 },
      { u: 9.4, w: 2.2, n: 3 },
      { u: 13.7, w: 2 },
    ])
    quoins(fe, span(E1, A), -1, 1.6, 14.5)
    lucarne(fe, 11.6, 16.2, 3.6, -0.5, 4)
    lucarne(fe, 5, 16.2, 2.8, -0.5, 4)
    const fg = facade(
      E0,
      E1,
      4.6,
      15.3,
      [
        { z: 1.6, h: 2.2 },
        { z: 6.4, h: 2.7 },
        { z: 10.6, h: 2.8 },
      ],
      [
        { u: 2.2, w: 2, n: 3 },
        { u: 5.6, w: 2, n: 3 },
        { u: 12.5, w: 2, n: 3 },
      ],
    )
    {
      const c = 10,
        hw = 5.6,
        w0: V2[] = [
          [hw, 15.3],
          [hw, 16.6],
          [4.9, 17.3],
          [4.2, 18.7],
          [3.4, 19.5],
          [2.9, 20.9],
          [2.1, 21.8],
          [1.6, 23.1],
          [0.8, 24],
          [0, 24.3],
        ]
      gable(
        before(fg),
        [
          ...w0.map((q): V2 => [c - q[0], q[1]]),
          ...w0
            .slice(0, -1)
            .reverse()
            .map((q): V2 => [c + q[0], q[1]]),
        ],
        15.3,
        0.5,
        [open(c - 1.7, 15.9, 1.9, 1.9, 2), open(c + 1.7, 15.9, 1.9, 1.9, 2), open(c, 19.6, 1.2, 1.3, 2, 0, { transom: 0 })],
      )
      const s = (u: number, d: number): V2 => {
        const q = fg.at(u, 0, d)
        return [q[0], q[1]]
      }
      roof(
        m,
        [s(c - 5.3, -0.4), s(c + 5.3, -0.4), s(c + 5.3, -14), s(c - 5.3, -14)],
        [G(15.3), S(15.3, 1.5), G(15.3), S(15.3, 1.5)],
        TILE,
        BRICK,
        null,
      )
      // stone bay of two storeys with a balustrade
      const q: V2[] = [s(8.9, 0), s(8.9, 0.35), s(9.9, 1.5), s(13.4, 1.5), s(14.5, 0.35), s(14.5, 0)]
      for (let i = 0; i < 5; i++) {
        const L = span(q[i], q[i + 1])
        wall(
          P,
          q[i],
          q[i + 1],
          FOOT,
          10,
          STONE,
          i % 4 === 0
            ? []
            : [
                [1.7, 2.3],
                [6.4, 2.7],
              ].map(([z, h]) => open(L / 2, z, i === 2 ? 2.4 : 0.9, h, i === 2 ? 3 : 1)),
          fine,
        )
      }
      m.face(
        q.map(p => [p[0], p[1], 10]),
        FLAT,
      )
      for (const z of [5.4, 10])
        sweep(
          m,
          q,
          [
            [0, -0.3],
            [0.15, -0.2],
            [0.25, 0],
            [0.25, 0.08],
            [0, 0.1],
          ],
          z,
          STONE,
        )
      balustrade(P, q.slice(1, 5), 10.05, { h: 0.95, p: STONE }, fine)
    }
    // ---- hall with the tall arched windows, and the wing down to the street corner. Mansard roofs
    const H0: V2 = [126.05, 44.5],
      H1: V2 = [127.35, 59.6]
    const mans = (z: number, brk: number): Side => ({ z, s: 2.1, brk, s2: 0.42 })
    roof(
      m,
      [[109.5, 44.9], H0, H1, [126, 61.6], [108.4, 62.8]],
      [mans(12.6, 16.6), mans(12.6, 16.6), G(12.6), G(12.6), mans(12.6, 16.6)],
      TILE,
      BRICK,
      STONE,
    )
    const fh = facade(
      H0,
      H1,
      2.2,
      12.6,
      [{ z: 3.6, h: 6.6, arch: true }],
      [2.2, 5.7, 9.4, 12.9].map(u => ({ u, w: 1.35, n: 2 })),
    )
    quoins(fh, 0, 1, 2.3, 11.8)
    quoins(fh, span(H0, H1), -1, 2.3, 11.8)
    lucarne(fh, 4, 13.6, 1.6, -0.35, 2.5)
    lucarne(fh, 11.2, 13.6, 1.6, -0.35, 2.5)
    const three3: Row[] = [
      { z: 1.4, h: 2 },
      { z: 4.9, h: 2.4 },
      { z: 8.6, h: 2.3 },
    ]
    facade([119.4, 44.9], H0, 4, 12.6, three3, 2, 1.8)
    facade(H1, [126.4, 61.4], 2.2, 12.6, [], 0)
    const T0: V2 = [101.64, 32.99],
      T1: V2 = [119.4, 44.9],
      T2: V2 = [109.4, 57.5],
      T3: V2 = [96.6, 45.9]
    roof(m, [T0, T1, T2, T3], [mans(11.6, 15.6), G(11.6), mans(11.6, 15.6), S(11.6, 1.6)], TILE, BRICK, STONE)
    const ft = facade(T0, T1, 4, 11.6, three3, 6, 1.8)
    quoins(ft, 0, 1, 4.1, 10.8)
    facade(T3, T0, 4, 11.6, three3, 3, 1.4)
    facade(T2, T3, 1.5, 11.6, three3, 5, 1.5)
    lucarne(ft, 5, 12.5, 2, -0.35, 2.5)
    lucarne(ft, 13.5, 12.5, 2, -0.35, 2.5)
    facade([108.4, 63.1], T2, 1.5, 12.6, three3, 1, 1.4)

    // ---- court side of the east wing, plain. The line is the wall of the prism, or the glass sinks into the brick
    {
      const a: V2 = [110.6, 91],
        b: V2 = [108.4, 61.4],
        f = sheet(a, b)
      const w = [3, 7, 11, 15, 19, 23, 27].flatMap(u => [2, 6.4, 10.6, 14.8].map(z => open(u, z, 1.9, 2.4, 2)))
      if (fine) for (const o of w) P.on(f, o.part, o.u, o.v, 0.3)
      else for (const o of w) P.on(f, o.part, o.u, o.v, 0.02)
    }

    // ---- wing along Hüfferstraße: the part beside the corner, then the higher main wing and what follows it west
    const N1: V2 = [102, 118.75],
      N2: V2 = [95.5, 120]
    const fn = facade(B, N1, 1.5, 15.3, FLOORS, [
      { u: 2.6, w: 2 },
      { u: 6.3, w: 2 },
    ])
    quoins(fn, 0, 1, 1.6, 14.5)
    lucarne(fn, 4.5, 16.2, 3.2, -0.5, 4)
    const fk = facade(
      N1,
      N2,
      4.6,
      15.3,
      [
        { z: 1.6, h: 2.2 },
        { z: 6.4, h: 2.7 },
        { z: 10.6, h: 2.8 },
      ],
      2,
      1.8,
    )
    {
      const c = 3.3,
        w0: V2[] = [
          [3.3, 15.3],
          [3.3, 17.2],
          [2.7, 18],
          [2.4, 19.4],
          [1.7, 20.3],
          [1.3, 21.6],
          [0.7, 22.5],
          [0, 22.8],
        ]
      gable(
        before(fk),
        [
          ...w0.map((q): V2 => [c - q[0], q[1]]),
          ...w0
            .slice(0, -1)
            .reverse()
            .map((q): V2 => [c + q[0], q[1]]),
        ],
        15.3,
        0.5,
        [open(c, 15.9, 2, 1.9, 2), open(c, 19.2, 1, 1.2, 2, 0, { transom: 0 })],
      )
      const s = (u: number, d: number): V2 => {
        const q = fk.at(u, 0, d)
        return [q[0], q[1]]
      }
      roof(m, [s(0.2, -0.4), s(6.4, -0.4), s(6.4, -9), s(0.2, -9)], [G(15.3), S(15.3, 2.1), G(15.3), S(15.3, 2.1)], TILE, BRICK, null)
    }
    facade([96, 104.6], [108, 104.2], 1.5, 15.3, FLOORS, 3)
    // flat-topped link
    prism(
      m,
      [
        [87, 104.4],
        [96, 104.4],
        [96, 114.6],
        [87, 115.4],
      ],
      FOOT,
      19.2,
      BRICK,
      FLAT,
    )
    roof(
      m,
      [
        [87, 114],
        [96.5, 113],
        [96.2, 119.9],
        [87.5, 120.6],
      ],
      [S(18.2, 1.1), G(17.6), S(17.6, 1.1), G(17.6)],
      TILE,
      BRICK,
      STONE,
    )
    facade(
      N2,
      [88, 120.55],
      1.5,
      17.6,
      [
        { z: 2, h: 2.4 },
        { z: 6, h: 2.5 },
        { z: 10, h: 2.5 },
        { z: 14, h: 2.2 },
      ],
      3,
      1.5,
    )
    const FIVE: Row[] = [
      { z: 1.9, h: 2.4 },
      { z: 5.9, h: 2.5 },
      { z: 9.9, h: 2.5 },
      { z: 14, h: 2.5 },
    ]
    const W0: V2 = [38, 107.8],
      W1: V2 = [87.8, 102.7],
      W2: V2 = [88.3, 120.5],
      W3: V2 = [38.5, 125.7]
    roof(m, [W0, W1, W2, W3], [S(18.8, 0.86), S(18.8, 1.4), S(18.8, 0.86), G(18.8)], OLD, BRICK, STONE)
    const X0: V2 = [56.6, 125.9],
      X1: V2 = [46.5, 126.95]
    const f1 = facade(W2, [56.4, 123.85], 1.5, 18.8, FIVE, 10, 1.7),
      f2 = facade(X1, W3, 1.5, 18.8, FIVE, 2, 1.7)
    f2.block(m, 0, 18.6, 0.2, 18.7, 0, 0.05, STONE)
    for (let i = 0; i < 5; i++) lucarne(f1, 4 + i * 6, 19.9, 2.8, -0.9, 4.2)
    const fs = facade(W0, W1, 1.5, 18.8, FIVE, 15, 1.7)
    for (let i = 0; i < 6; i++) lucarne(fs, 14.5 + i * 5.6, 19.9, 2.8, -0.9, 4.2)
    facade(W1, W2, 1.5, 18.8, [], 0)
    // court side of the flat-topped link: windows are inferred from the wing beside it
    facade([87.75, 103.95], [96, 103.95], 1.5, 19.2, FIVE, 2, 1.7)
    facade([96, 103.95], [96, 104.6], 1.5, 19.2, [], 0)
    m.face(
      [
        [87.75, 103.95, 19.2],
        [96, 103.95, 19.2],
        [96, 104.4, 19.2],
        [87.75, 104.4, 19.2],
      ],
      FLAT,
    )
    wall(P, W3, W0, FOOT, 18.8, BRICK, [], fine)
    // stair bay with its own hipped roof, and the side door under it
    roof(m, [[45.4, 115.5], [55.4, 114.5], X0, X1], [G(22.9), S(22.9, 0.62), S(22.9, 0.62), S(22.9, 0.62)], OLD, BRICK, STONE)
    const fx = facade(
      X0,
      X1,
      1.5,
      22.9,
      [
        { z: 5.9, h: 2.5 },
        { z: 9.9, h: 2.5 },
        { z: 14, h: 2.5 },
        { z: 18.4, h: 2.2 },
      ],
      3,
      1.7,
    )
    facade([55.4, 114.5], X0, 1.5, 22.9, [], 0)
    facade(X1, [45.4, 115.5], 1.5, 22.9, [], 0)
    {
      const u = span(X0, X1) / 2
      fx.block(m, u - 2, FOOT, u + 2, 4.7, 0, 1, STONE)
      fx.block(m, u - 1.15, 0.45, u + 1.15, 3.2, 1, 1.05, DOOR)
      for (const s of [-0.55, 0.55])
        P.panes.add(
          fx,
          u + s - 0.35,
          1.6,
          u + s + 0.35,
          2.9,
          1.07,
          { w: 0.7, h: 1.3, sill: 0, sashes: 1, transom: 0, bars: [2, 3], frame: '#6d4427', fw: 0.05, deep: 0, arch: 0, room: 'hall' },
          0.3,
        )
      for (let i = 0; i < 3; i++) fx.block(m, u - 2, FOOT, u + 2, 0.45 - i * 0.15, 0, 1.9 + i * 0.32, STONE)
    }
    // the lower west end
    const Q: V2[] = [
      [26.3, 108],
      [37.6, 107],
      [39.3, 125.05],
      [27.4, 126.3],
    ]
    roof(m, Q, [S(12, 1.15), G(12), S(12, 1.15), S(12, 1.15)], OLD, BRICK, STONE)
    facade(Q[2], Q[3], 1.5, 12, three3, 3, 1.7)
    facade(Q[3], Q[0], 1.5, 12, three3, 4, 1.7)
    facade(Q[0], Q[1], 1.5, 12, [], 0)
    const R: V2[] = [
      [-5.8, 89.1],
      [29.2, 110.8],
      [24.1, 119.5],
      [-11, 97.6],
    ]
    roof(m, R, [S(10.7, 1.05), G(10.7), S(10.7, 1.05), G(10.7)], OLD, BRICK, STONE)
    const LOW: Row[] = [
      { z: 1.2, h: 2 },
      { z: 4.6, h: 2.1 },
      { z: 7.9, h: 1.9 },
    ]
    facade(R[2], R[3], 1.2, 10.7, LOW, 12, 1.6)
    facade(R[0], R[1], 1.2, 10.7, LOW, 11, 1.6)
    facade(R[3], R[0], 1.2, 10.7, LOW, 2, 1.5)
    for (const [x, y, a, b] of [
      [122, 90, 21, 24.6],
      [121.5, 80, 21, 24.4],
      [103, 112, 21, 24.6],
      [60, 113.8, 25, 27.6],
      [76, 112, 25, 27.6],
      [31, 116, 17, 21],
      [10, 103.5, 14, 17.6],
    ])
      chimney(x, y, a, b)

    // ---- what one walks into
    const solid = (r: V2[], h: number) => prism(P.hit, r, FOOT, h)
    solid([[108.4, 61.4], E0, E1, A, B, N1, N2, [96, 104.4], [99.6, 103.7], [110.6, 91]], 15)
    solid([...ground], 5.4)
    solid([T0, T1, H0, H1, [108.4, 62], T2, T3], 12)
    solid([W0, W1, [96, 104], N2, W2, X0, X1, W3], 18)
    solid(Q, 12)
    solid(R, 10)
    for (const [f, u, w, d, h] of [
      [G1, c, 4.2, 1.1, 0.18],
      [G1, c, 3.6, 0.6, 0.35],
    ] as [Face, number, number, number, number][])
      f.block(P.hit, u - w / 2, FOOT, u + w / 2, h, 0, d)
    {
      const u = span(X0, X1) / 2
      fx.block(P.hit, u - 2, FOOT, u + 2, 4.7, 0, 1)
      for (let i = 0; i < 3; i++) fx.block(P.hit, u - 2, FOOT, u + 2, 0.45 - i * 0.15, 0, 1.9 + i * 0.32)
      fg.block(P.hit, 9.3, FOOT, 14.1, 10, 0, 1.3)
    }
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
