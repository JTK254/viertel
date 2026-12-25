// An ordinary street house from a short table: front, roof, rows of windows, dormers. For fronts that were counted in a photo and
// roofs that were measured, where the kit would spread windows and dormers by its own rule.
//
// Everything is written in block metres. `u` runs along the front from its left corner as seen from the street, heights count from `z`.
import { type Opening, wall } from '../../../../../kit/classical.ts'
import { type Landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { ccw, evenly, facing, local, pane, portal, slope } from './teile.ts'

/** Openings side by side: `at` names their middles, or middle and width. */
export type Row = Partial<Pick<WindowLook, 'sashes' | 'bars' | 'transom' | 'frame' | 'room' | 'arch' | 'fw'>> & {
  z: number
  h: number
  w: number
  at: (number | [number, number])[]
  /** Stone or plaster frame round the opening. */ around?: Paint
  sill?: Paint | null
  /** Row of upright bricks above. */ lintel?: Paint
}
export type Door = {
  u: number
  z?: number
  w: number
  h: number
  deep?: number
  reveal: Paint
  leaf: Paint
  around?: Paint
  glass?: { frame: string; sashes: number }
}
export type Gaube = {
  u: number
  w: number
  /** Front of the dormer behind the wall. */ d: number
  z0: number
  z1: number
  /** Rise of its lid per metre; it ends where it meets the roof. */ rise?: number
  hip?: boolean
  cheek: Paint
  lid: Paint
  front?: Paint
  /** Middles and widths of the windows, counted from the middle of the dormer. */ win: [number, number][]
  /** Height of the windows, 1.35 m unless the dormer is lower. */ h?: number
  frame?: string
}
export type Haus = {
  title: string
  sources: string[]
  z: number
  a: V2
  b: V2
  /** Behind b, behind a. */ c: V2
  d: V2
  low?: number
  eave: number
  rear?: number
  ridge: number
  /** Where the ridge lies between front (0) and back (1). */ k?: number
  wall: Paint
  roof: Paint
  /** Walls at both ends. */ ends?: Paint
  base?: { paint: Paint; h: number; proud?: number }
  rows: Row[]
  doors?: Door[]
  left?: Row[]
  right?: Row[]
  behind?: Row[] | null
  dormers?: Gaube[]
  back?: Gaube[]
  /** Along the front, height above the ridge, width. */ chimneys?: [number, number, number][]
  pipes?: number[]
  metal?: Paint
  /** A gable over the whole front, its roof running through to the back. */ gable?: { foot: number; peak: number; verge: Paint }
  over?: number
  more?: (out: Part, f: Face, L: number, fine: boolean) => void
}
const LEAD: Paint = { mat: 'metal', tint: '#5a5d5f' }
type Hole = { u: number; z: number; w: number; h: number }

function openings(rows: Row[], reveal: Paint, fine: boolean): { list: Opening[]; holes: (Hole & { row: Row })[] } {
  const list: Opening[] = [],
    holes: (Hole & { row: Row })[] = []
  for (const row of rows)
    for (const q of row.at) {
      const [u, w] = typeof q === 'number' ? [q, row.w] : q,
        { z, h, at: _, around, sill: _s, lintel: _l, w: _w, ...look } = row
      list.push(
        pane(fine, w, h, { deep: 0.14, ...look, ...(around ? { surround: 0.13, proud: 0.025, trim: around } : { trim: reveal }) })(u, z),
      )
      holes.push({ u, z, w, h, row })
    }
  return { list, holes }
}
function trims(out: Part, f: Face, holes: (Hole & { row: Row })[]) {
  for (const { u, z, w, h, row } of holes) {
    if (row.sill) f.block(out.m, u - w / 2 - 0.07, z - 0.07, u + w / 2 + 0.07, z, 0, 0.09, row.sill)
    if (row.lintel) f.block(out.m, u - w / 2 - 0.1, z + h, u + w / 2 + 0.1, z + h + 0.25, 0, 0.012, row.lintel)
  }
}
/** Covers a stretch of wall with thin slabs and leaves the openings free. */
export function clad(out: Part, f: Face, u0: number, u1: number, z0: number, z1: number, d: number, p: Paint, holes: Hole[]) {
  const cuts = [...new Set([u0, u1, ...holes.flatMap(h => [h.u - h.w / 2, h.u + h.w / 2])])]
    .filter(u => u >= u0 && u <= u1)
    .sort((a, b) => a - b)
  for (let i = 0; i + 1 < cuts.length; i++) {
    const m = (cuts[i] + cuts[i + 1]) / 2
    let z = z0
    if (cuts[i + 1] - cuts[i] < 0.01) continue
    for (const h of holes.filter(h => Math.abs(h.u - m) < h.w / 2).sort((a, b) => a.z - b.z)) {
      const top = Math.min(z1, h.z)
      if (top > z + 0.02) f.block(out.m, cuts[i], z, cuts[i + 1], top, 0, d, p)
      z = Math.max(z, h.z + h.h)
    }
    if (z < z1 - 0.02) f.block(out.m, cuts[i], z, cuts[i + 1], z1, 0, d, p)
  }
}
/** Dormer on a roof that rises `s` metres per metre from height `eave` at the wall. */
export function gaube(out: Part, f: Face, g: Gaube, eave: number, s: number, fine: boolean) {
  const m = out.m,
    rise = g.rise ?? 0,
    [u0, u1] = [g.u - g.w / 2, g.u + g.w / 2],
    back = Math.max(g.d + 0.3, (g.z1 - rise * g.d - eave) / (s - rise)),
    z = (d: number) => g.z1 + rise * (d - g.d),
    A = (u: number, v: number, d: number): V3 => f.at(u, v, -d),
    side: V3 = [f.t[0], f.t[1], 0],
    no: V3 = [-f.t[0], -f.t[1], 0],
    up: V3 = [0, 0, 1],
    e = 0.13
  facing(m, [A(u0, g.z0, g.d), A(u1, g.z0, g.d), A(u1, g.z1, g.d), A(u0, g.z1, g.d)], f.n, g.front ?? g.cheek)
  for (const [u, n] of [
    [u0, no],
    [u1, side],
  ] as const)
    facing(m, [A(u, g.z0, g.d), A(u, g.z1, g.d), A(u, z(back), back), A(u, g.z0, back)], n, g.cheek)
  if (g.hip) {
    // small hipped lid with its own ridge
    const top = g.z1 + 0.5,
      h = g.d + g.w * 0.42,
      end = (top - eave) / s,
      p = [A(u0 - e, g.z1, g.d - e), A(u1 + e, g.z1, g.d - e), A(u1 + e, g.z1, back), A(u0 - e, g.z1, back)],
      [r0, r1] = [A(g.u, top, h), A(g.u, top, Math.max(h + 0.1, end))]
    facing(m, [p[0], p[1], r0], up, g.lid)
    facing(m, [p[1], p[2], r1, r0], up, g.lid)
    facing(m, [p[0], p[3], r1, r0], up, g.lid)
    facing(m, p, [0, 0, -1], g.cheek)
  } else {
    const q = (u: number, d: number, dz: number) => A(u, z(d) + dz, d),
      F = g.d - 0.2,
      B = back + 0.05
    facing(m, [q(u0 - e, F, 0.12), q(u1 + e, F, 0.12), q(u1 + e, B, 0.12), q(u0 - e, B, 0.12)], up, g.lid)
    facing(m, [q(u0 - e, F, 0), q(u1 + e, F, 0), q(u1 + e, F, 0.12), q(u0 - e, F, 0.12)], f.n, LEAD)
    facing(m, [q(u0 - e, F, 0), q(u1 + e, F, 0), q(u1 + e, B, 0), q(u0 - e, B, 0)], [0, 0, -1], g.front ?? g.cheek)
    for (const [u, n] of [
      [u0 - e, no],
      [u1 + e, side],
    ] as const)
      facing(m, [q(u, F, 0), q(u, B, 0), q(u, B, 0.12), q(u, F, 0.12)], n, LEAD)
  }
  // the window must stay clear of the roof in front of it
  const lowest = Math.max(g.z0, eave + s * g.d) + 0.12,
    h = Math.min(g.h ?? 1.35, g.z1 - 0.1 - lowest),
    foot = g.z1 - 0.1 - h
  if (h > 0.3)
    for (const [c, w] of g.win)
      out.panes.add(
        f,
        g.u + c - w / 2,
        foot,
        g.u + c + w / 2,
        foot + h,
        -g.d + 0.03,
        {
          w,
          h,
          sill: 0,
          sashes: 1,
          transom: 0,
          bars: [1, 1],
          frame: g.frame ?? '#ecebe6',
          fw: fine ? 0.07 : 0.1,
          deep: 0,
          arch: 0,
          room: 'home',
        },
        (Math.abs(g.u * 3.7 + c) + 9) % 1,
      )
}

export function haus(o: Haus): Landmark {
  return {
    title: o.title,
    sources: ['Geobasis NRW: LoD2 (outline), DOM (heights) and DOP, dl-de/zero-2-0', ...o.sources],
    at: [o.a[0], o.a[1]],
    bearing: 180,
    z: o.z,
    build({ fine }) {
      const out = new Part(),
        m = out.m,
        LOW = o.low ?? -0.9,
        k = o.k ?? 0.5,
        rear = o.rear ?? o.eave,
        [A, B, C, D] = local([o.a, o.b, o.c, o.d], o.a),
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n: V3 = [(B[1] - A[1]) / L, (A[0] - B[0]) / L, 0],
        t: V3 = [-n[1], n[0], 0],
        f = new Face([A[0], A[1], 0], n),
        mid = (p: V2, q: V2, s: number): V2 => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s],
        z = (p: V2, h: number): V3 => [p[0], p[1], h],
        [R0, R1] = [mid(A, D, k), mid(B, C, k)],
        deep = (Math.abs((D[0] - A[0]) * n[0] + (D[1] - A[1]) * n[1]) + Math.abs((C[0] - B[0]) * n[0] + (C[1] - B[1]) * n[1])) / 2,
        s = (o.ridge - o.eave) / (deep * k),
        s2 = (o.ridge - rear) / (deep * (1 - k)),
        over = o.gable ? 0 : (o.over ?? 0.35),
        metal = o.metal ?? LEAD,
        /** Front, back and ends: a wall under a given outline with its openings. */
        panel = (p: V2, q: V2, top: V2[], paint: Paint, rows: Row[], doors: Door[] = []) => {
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
            g = new Face([p[0], p[1], 0], [(q[1] - p[1]) / l, (p[0] - q[0]) / l, 0]),
            { list, holes } = openings(rows, paint, fine)
          for (const d of doors) {
            const part = portal(d.w, d.h, d.deep ?? 0.25, d.reveal, d.leaf)
            if (d.glass)
              part.panes.add(
                new Face([-d.w / 2, 0, 0], [0, -1, 0]),
                0,
                0.02,
                d.w,
                d.h,
                -(d.deep ?? 0.25) + 0.03,
                {
                  w: d.w,
                  h: d.h,
                  sill: 0,
                  sashes: d.glass.sashes,
                  transom: 0.3,
                  bars: [1, 1],
                  frame: d.glass.frame,
                  fw: 0.1,
                  deep: 0,
                  arch: 0,
                  room: 'shop',
                },
                0.4,
              )
            const flat = pane(false, d.w, d.h)(0, 0)
            list.push({ u: d.u, v: d.z ?? 0.05, part, ring: flat.ring })
          }
          const all: Hole[] = [...holes, ...doors.map(d => ({ u: d.u, z: d.z ?? 0.05, w: d.w, h: d.h }))]
          if (top.length > 2) {
            m.face(
              [[0, LOW] as V2, [l, LOW] as V2, ...top].map(q => g.at(q[0], q[1])),
              paint,
              fine ? list.map(o => o.ring(g, o.u, o.v)) : [],
            )
            for (const o of list) out.on(g, o.part, o.u, o.v)
          } else wall(out, p, q, LOW, top[0][1], paint, list, fine)
          if (fine) {
            trims(out, g, holes)
            for (const d of doors)
              if (d.around) {
                const v = d.z ?? 0.05
                for (const x of [-1, 1])
                  g.block(m, d.u + x * (d.w / 2 + 0.09) - 0.09, v - 0.3, d.u + x * (d.w / 2 + 0.09) + 0.09, v + d.h, 0, 0.04, d.around)
                g.block(m, d.u - d.w / 2 - 0.18, v + d.h, d.u + d.w / 2 + 0.18, v + d.h + 0.18, 0, 0.04, d.around)
              }
          }
          if (o.base) clad(out, g, 0, l, LOW, o.base.h, o.base.proud ?? 0.03, o.base.paint, all)
          return { g, l }
        },
        even = (l: number, zs: number[]): Row[] => zs.map(v => ({ z: v, h: 1.45, w: 1.05, at: evenly(l, 2.8, 1.6) })),
        G = o.gable,
        LB = Math.hypot(C[0] - D[0], C[1] - D[1])
      panel(
        A,
        B,
        G
          ? [
              [L, G.foot],
              [L / 2, G.peak],
              [0, G.foot],
            ]
          : [
              [L, o.eave],
              [0, o.eave],
            ],
        o.wall,
        o.rows,
        o.doors,
      )
      const LL = Math.hypot(A[0] - D[0], A[1] - D[1]),
        LR = Math.hypot(C[0] - B[0], C[1] - B[1])
      panel(
        C,
        D,
        G
          ? [
              [LB, G.foot],
              [LB / 2, G.peak],
              [0, G.foot],
            ]
          : [
              [LB, rear],
              [0, rear],
            ],
        o.wall,
        o.behind === null
          ? []
          : (o.behind ??
              even(
                LB,
                [1.4, 4.3, 7.1].filter(v => v + 1.8 < rear),
              )),
      )
      panel(
        D,
        A,
        [
          [LL, o.eave],
          [LL * (1 - k), o.ridge - 0.02],
          [0, rear],
        ],
        o.ends ?? o.wall,
        o.left ?? [],
      )
      panel(
        B,
        C,
        [
          [LR, rear],
          [LR * k, o.ridge - 0.02],
          [0, o.eave],
        ],
        o.ends ?? o.wall,
        o.right ?? [],
      )

      // roof; behind a gable it starts inside the wall
      const out1 = (p: V2, d: number): V2 => [p[0] + n[0] * d, p[1] + n[1] * d],
        inn = G ? -0.15 : over
      slope(m, [z(out1(A, inn), o.eave - s * inn), z(out1(B, inn), o.eave - s * inn), z(R1, o.ridge), z(R0, o.ridge)], o.roof)
      slope(m, [z(out1(D, -inn), rear - s2 * inn), z(out1(C, -inn), rear - s2 * inn), z(R1, o.ridge), z(R0, o.ridge)], o.roof)
      if (fine) tube(m, [z(R0, o.ridge + 0.02), z(R1, o.ridge + 0.02)], 0.1, 6, o.roof)
      if (G) {
        const M0 = mid(A, B, 0.5),
          M1 = mid(D, C, 0.5),
          top = G.peak - 0.1
        for (const [p, q, x] of [
          [A, D, 0],
          [B, C, 1],
        ] as const) {
          facing(
            m,
            [z(out1(p, -0.2), G.foot - 0.1), z(out1(M0, -0.2), top), z(out1(M1, 0.2), top), z(out1(q, 0.2), G.foot - 0.1)],
            [0, 0, 1],
            o.roof,
          )
          // verge: a band on the slope of the front and of the back
          for (const [w, a, b, e] of [
            [f, x ? L : 0, L / 2, 0],
            [new Face([C[0], C[1], 0], [-n[0], -n[1], 0]), x ? 0 : LB, LB / 2, 0],
          ] as const) {
            const g = w as Face,
              P = (u: number, v: number, d: number) => g.at(u, v, d)
            facing(
              m,
              [P(a, G.foot + 0.1, 0.08), P(b, G.peak + 0.12, 0.08), P(b, G.peak + 0.12, -0.3), P(a, G.foot + 0.1, -0.3)],
              [0, 0, 1],
              G.verge,
            )
            facing(
              m,
              [P(a, G.foot - 0.14, 0.08), P(b, G.peak - 0.12, 0.08), P(b, G.peak + 0.12, 0.08), P(a, G.foot + 0.1, 0.08)],
              g.n,
              G.verge,
            )
            facing(
              m,
              [P(a, G.foot - 0.14, 0.08), P(b, G.peak - 0.12, 0.08), P(b, G.peak - 0.12, e), P(a, G.foot - 0.14, e)],
              [0, 0, -1],
              G.verge,
            )
          }
        }
      }
      for (const g of o.dormers ?? []) gaube(out, f, g, o.eave, s, fine)
      const h = new Face([C[0], C[1], 0], [-n[0], -n[1], 0])
      // boxed eaves: seen from below, nothing but daylight would show between the wall and the gutter
      if (!G)
        for (const [w, l, e, r] of [
          [f, L, o.eave, s],
          [h, LB, rear, s2],
        ] as const)
          w.block(m, 0, e - r * over - 0.12, l, e - r * over + 0.02, -0.02, over, { mat: 'paint', tint: '#8f8b83' })
      for (const g of o.back ?? []) gaube(out, h, g, rear, s2, fine)
      if (fine) {
        if (!G) {
          tube(m, [f.at(0, o.eave - s * over - 0.02, over + 0.07), f.at(L, o.eave - s * over - 0.02, over + 0.07)], 0.075, 6, metal)
          tube(m, [h.at(0, rear - s2 * over - 0.02, over + 0.07), h.at(LB, rear - s2 * over - 0.02, over + 0.07)], 0.075, 6, metal)
          for (const u of o.pipes ?? [0.12])
            tube(m, [f.at(u, o.eave - s * over - 0.05, over), f.at(u, o.eave - s * over - 0.45, 0.1), f.at(u, 0, 0.1)], 0.05, 6, metal)
        }
      }
      for (const [u, up, w] of o.chimneys ?? []) {
        const c = mid(R0, R1, u / L),
          q = (x: number, y: number): V2 => [c[0] + t[0] * x + n[0] * y, c[1] + t[1] * x + n[1] * y]
        prism(m, ccw([q(-w / 2, -0.28), q(w / 2, -0.28), q(w / 2, 0.28), q(-w / 2, 0.28)]), o.ridge - 1, o.ridge + up, {
          mat: 'brick',
          tint: '#6f4438',
        })
      }
      o.more?.(out, f, L, fine)
      prism(out.hit, ccw([A, B, C, D]), LOW, o.eave)
      return out
    },
  }
}
