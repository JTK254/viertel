// Houses whose shape the survey has wrong: Hüfferstraße 75/77 (a one-storey row of shops with the house set back on top, a stair
// tower, the glass pyramid over the court), Robert-Koch-Straße 45 (two brick wings with hipped roofs, not one flat box), and
// Pottkamp 19, 21 and 25 (low parts, a set-back top, an open court).
//
// Outlines from the survey and the aerial picture, heights from the official surface model (1 m grid, about 0.3 m uncertain).
// Windows of the Hüfferstraße front are counted on a photo; those of no. 45 and of the court are guesses.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep } from '../../../../../kit/shapes.ts'
import { body, door, dormer, eaves, even, hip, paint, rect, win, type Row, type Win } from './haus.ts'

const X = 100,
  Y = 150,
  Z = 63.2,
  STONE = paint('stone', '#9a8e78'),
  DARK = paint('brick', '#63463d'),
  RED = paint('brick', '#6d3f34'),
  SLATE = paint('roof-tile', '#45403d'),
  TILE = paint('roof-tile', '#944a26'),
  WHITE = paint('paint', '#cfccc3'),
  METAL = paint('metal', '#4a4f52'),
  FLAT = paint('roof-flat', '#6f6e69'),
  CREAM = paint('plaster', '#bdb9ab'),
  PALE = paint('plaster', '#b9b9b3'),
  UMBER = paint('brick', '#4a3d38')

/** Flat-roofed block with a metal edge; `court` is an open yard in its middle, clockwise. */
function flat(P: Part, ring: V2[], z0: number, z1: number, p: Paint, fine: boolean, rows: (i: number, L: number) => Row[], court?: V2[]) {
  body(P, ring, z0, z1, p, fine, rows)
  const up = (r: V2[]) => r.map((q): V3 => [q[0], q[1], z1])
  P.m.face(up(ring), FLAT, court ? [up(court)] : [])
  if (fine)
    sweep(
      P.m,
      ring,
      [
        [0, -0.3],
        [0.08, -0.3],
        [0.08, 0.12],
        [-0.3, 0.12],
        [-0.3, 0],
      ],
      z1,
      METAL,
      true,
    )
}
/** The same window in every axis of every floor */
const grid = (w: Win, floors: number[], bay: number, L: number, edge = 0.6): Row[] => {
  const n = Math.floor((L - 2 * edge) / bay)
  return n < 1 ? [] : floors.map(v => ({ v, win: w, at: even(n, edge, L - edge) }))
}

export default landmark({
  title: 'Hüfferstraße 75/77, Robert-Koch-Straße 45, Pottkamp 19 to 25',
  sources: [
    'https://commons.wikimedia.org/wiki/File:H%C3%BCfferstra%C3%9Fe_75_Schnellmann_A_IMG_3082.jpg',
    'Mapillary, "descilla", 10 December 2021 and 26 January 2022',
    'Geobasis NRW: building model, surface model, aerial picture (dl-de/zero-2-0)',
  ],
  at: [X, Y],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const all = new Part(),
      frame = {
        frame: '#d8d5cc',
        fw: 0.06,
        deep: 0.14,
        trim: STONE,
        sashes: 2,
        transom: 0,
        bars: [1, 1] as [number, number],
        room: 'home' as const,
      },
      /** Puts a house that is drawn along the street into place: its corner, and the direction its x axis runs. */
      set = (p: Part, x: number, y: number, dx: number, dy: number, z = 0) => all.put(p, [x - X, y - Y, z], Math.atan2(dy, dx))

    // ---- Hüfferstraße 75/77
    {
      const P = new Part(),
        m = P.m,
        low: V2[] = [
          [0.1, -19.4],
          [38.3, -19.4],
          [38.3, 0],
          [3, 0.05],
          [1.6, -0.35],
          [0.6, -1.4],
          [0.15, -2.9],
        ],
        pane = win({ ...frame, w: 3, h: 2.55, sashes: 2, bars: [1, 1], room: 'shop', surround: 0, sill: 0, frame: '#c9c7bf' }, fine),
        entry = win({ ...frame, w: 1.3, h: 2.95, sashes: 1, transom: 0.78, room: 'shop', surround: 0, sill: 0, frame: '#c9c7bf' }, fine),
        dark = win({ ...frame, w: 2, h: 2.95, sashes: 1, room: 'dark', surround: 0, sill: 0, frame: '#3a352f' }, fine),
        cafeDoor = win({ ...frame, w: 2.5, h: 3.3, transom: 0.7, room: 'shop', surround: 0.26, sill: 0, deep: 0.25 }, fine),
        side = win({ ...frame, w: 1.1, h: 1.5, surround: 0.14 }, fine)
      body(
        P,
        low,
        -1.2,
        4.35,
        i => (i === 0 || i === 1 || i === 6 ? RED : STONE),
        fine,
        (i, L) =>
          i === 2
            ? [
                { v: 0.75, win: pane, at: [2.4, 6.2, 12, 15.7, 21.3, 28, 31.6] },
                { v: 0.35, win: entry, at: [9, 18.3, 34.2] },
                { v: 0.35, win: dark, at: [24.6] },
              ]
            : i === 1
              ? [{ v: 1.2, win: side, at: [2.6, 4.4, 9.5, 11.5, 16] }]
              : i === 6
                ? [
                  { v: 0.25, win: cafeDoor, at: [3.4] },
                  { v: 1.2, win: side, at: [8.4, 12.6] },
                ]
                : [],
      )
      m.face(
        low.map((q): V3 => [q[0], q[1], 4.35]),
        FLAT,
      )
      sweep(
        m,
        low,
        [
          [0, -0.3],
          [0.35, -0.12],
          [0.35, 0.1],
          [-0.2, 0.1],
          [-0.2, 0],
        ],
        4.4,
        SLATE,
        true,
      )
      if (fine) {
        // railing round the terrace
        const r: V2[] = [
          [37.7, -19],
          [37.7, -0.6],
          [3.2, -0.6],
          [1.6, -1.2],
          [0.8, -3],
          [0.8, -19],
        ]
        for (const z of [4.95, 5.4])
          sweep(
            m,
            r,
            [
              [0.02, 0],
              [0.02, 0.04],
              [-0.02, 0.04],
              [-0.02, 0],
            ],
            z,
            METAL,
          )
        for (let x = 4; x < 37.7; x += 2.4) box(m, [x, -0.6, 4.4], 0.04, 0.04, 1.04, 0, METAL)
        for (let y = -18.6; y < -1; y += 2.4) for (const x of [0.8, 37.7]) box(m, [x, y, 4.4], 0.04, 0.04, 1.04, 0, METAL)
      }
      const up = win({ ...frame, w: 1.35, h: 1.85, transom: 0.7, surround: 0.2, proud: 0.07 }, fine),
        H = rect(5.4, -19.4, 34, -4.1)
      body(P, H, 4.3, 12.6, DARK, fine, (i, L) =>
        i === 2 ? [5.7, 9.2].map(v => ({ v, win: up, at: even(6, 0.7, 22.6) })) : i === 0 ? [] : grid(up, [5.7, 9.2], 3.4, L, 1),
      )
      eaves(m, H, 12.65, 0.45, STONE, 0.35)
      hip(m, rect(4.9, -19.9, 34.5, -3.6), 12.65, [12, -11.75], [26.8, -11.75], 16.5, SLATE)
      const d = dormer(
        1,
        { w: 1, h: 1, frame: '#d8d5cc', fw: 0.06, deep: 0.05, sashes: 2, transom: 0, bars: [1, 1], room: 'home' },
        WHITE,
        WHITE,
        fine,
        2.4,
      )
      for (const u of even(6, 0.7, 22.6)) P.on(new Face([34, -5, 0], [0, 1, 0]), d, u, 13.05)
      box(m, [27.5, -12.6, 15], 1.1, 0.7, 2.9, 0, DARK)
      const T = rect(5.3, -10.2, 11.2, -3.95),
        slit = win({ ...frame, w: 0.72, h: 2.25, sashes: 1, bars: [1, 2], surround: 0.13 }, fine),
        head = win({ ...frame, w: 0.72, h: 1.5, arch: 0.36, sashes: 1, bars: [1, 1], surround: 0.13 }, fine)
      body(P, T, 4.3, 18, DARK, fine, i =>
        i === 2
          ? [...[5, 7.75, 10.5, 13.25].map(v => ({ v, win: slit, at: [1.9, 2.95, 4] })), { v: 15.9, win: head, at: [1.9, 2.95, 4] }]
          : [],
      )
      prism(m, rect(5, -10.5, 11.5, -3.65), 18, 18.22, METAL)
      // the low wing between the two houses; the survey gives it a high roof that would cut through the glass
      flat(P, rect(5.2, -24.6, 19.3, -19.4), -1.2, 12.5, RED, fine, (i, L) => (i === 3 ? grid(up, [1.2, 4.8, 8.6], 2.6, L) : []))
      // glass pyramid over the court behind; it stands on the surveyed flat roof
      const q = rect(15.6, -27.3, 27.3, -15.4),
        top: V3 = [21.4, -21.4, 19.8]
      for (let i = 0; i < 4; i++) {
        const [a, b] = [q[i], q[(i + 1) % 4]],
          A: V3 = [a[0], a[1], 13.9],
          B: V3 = [b[0], b[1], 13.9]
        P.m.face([A, B, top], paint('metal', '#8d9aa0'))
        if (fine) {
          // white bars: up the slope and across it, a hand above the glass
          const mix = (p: V3, r: V3, t: number): V3 => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, p[2] + (r[2] - p[2]) * t]
          const n = 0.05,
            strip = (p: V3, r: V3, s: V3) => {
              const l = (v: V3): V3 => [v[0], v[1], v[2] + n]
              P.m.face([l(p), l(mix(p, s, 0.012)), l(mix(r, s, 0.012)), l(r)], WHITE)
            }
          for (let k = 1; k < 7; k++) {
            const t = k / 7
            strip(mix(A, top, t), mix(B, top, t), top)
          }
          for (let k = 0; k <= 8; k++) {
            const p = mix(A, B, k / 8.12),
              r = mix(A, B, k / 8.12 + 0.012),
              // each bar runs straight up the slope until it meets the hip
              t = k / 8,
              e = mix(t < 0.5 ? A : B, top, Math.min(1, 2 * Math.min(t, 1 - t))),
              g: V3 = [e[0] + r[0] - p[0], e[1] + r[1] - p[1], e[2]]
            if (k > 0 && k < 8)
              P.m.face(
                [p, r, g, e].map((q): V3 => [q[0], q[1], q[2] + n]),
                WHITE,
              )
          }
        }
        P.m.face([[a[0], a[1], 12.2], [b[0], b[1], 12.2], B, A], WHITE)
      }
      set(P, 5, 215.4, 16.8, 9.3)
    }

    // ---- Robert-Koch-Straße 45: z = 0 is 0.8 m lower there
    {
      const P = new Part(),
        m = P.m,
        w = win({ ...frame, w: 1.25, h: 1.4, surround: 0, deep: 0.12 }, fine),
        wing = (r: V2[], a: V2, b: V2) => {
          body(P, r, -1.2, 5.6, RED, fine, (_, L) => grid(w, [0.9, 3.65], 2.6, L))
          const [p, q] = [r[0], r[2]]
          hip(m, rect(p[0] - 0.45, p[1] - 0.45, q[0] + 0.45, q[1] + 0.45), 5.55, a, b, 9.95, TILE)
        }
      wing(rect(21.1, -13.5, 54.4, -3), [26.8, -8.25], [48.7, -8.25])
      wing(rect(0.4, -44.4, 10.9, -11.4), [5.65, -38.7], [5.65, -17])
      for (const x of [26.3, 45.6]) {
        body(P, rect(x, -4, x + 4, -1.9), -1.2, 5.6, RED, fine, (i, L) => (i === 2 ? grid(w, [0.9, 3.65], 2, L, 0.4) : []))
        hip(m, rect(x - 0.4, -8, x + 4.4, -1.5), 5.55, [x + 2, -7.6], [x + 2, -4], 8.4, TILE)
      }
      for (const y of [-39.55, -20.15]) {
        body(P, rect(-0.75, y, 0.6, y + 4), -1.2, 5.6, RED, fine, (i, L) => (i === 3 ? grid(w, [0.9, 3.65], 2, L, 0.4) : []))
        hip(m, rect(-1.15, y - 0.4, 5, y + 4.4), 5.55, [1.4, y + 2], [4.6, y + 2], 8.4, TILE)
      }
      flat(P, rect(0, -6.7, 16, 0), -1.2, 7.5, RED, fine, (i, L) => grid(w, [0.9, 4.2], 2.6, L))
      flat(P, rect(3.9, -8.4, 21.1, -6), -1.2, 6.8, METAL, fine, () => [])
      flat(P, rect(3.9, -11.5, 21.1, -8.4), -1.2, 3.5, RED, fine, (i, L) => (i === 0 ? grid(w, [0.9], 2.6, L) : []))
      // the way in: glazed doors in the link, under a small canopy. Where the real door is no picture shows.
      P.on(new Face([0, -5.94, 0], [0, 1, 0]), win({ ...frame, w: 2.8, h: 2.5, transom: 0.8, frame: '#c9c7bf', surround: 0, sill: 0, deep: 0, room: 'hall' }, fine).part, -18.5, 0.12)
      prism(m, rect(16.6, -6, 20.4, -4.2), 2.85, 3.02, METAL)
      // glass roofs over the bicycles in the yard, four small ridges side by side
      const glass = paint('metal', '#8b979b')
      for (let k = 0; k < 4; k++) {
        const x = 22.4 + k * 2.15
        for (const y of [6.4, 14]) for (const u of [x, x + 2.15]) box(m, [u, y, 0], 0.09, 0.09, 2.4, 0, METAL)
        const [a, b, c]: V3[] = [
            [x, 6, 2.4],
            [x + 1.07, 6, 3.05],
            [x + 2.15, 6, 2.4],
          ],
          to = (q: V3): V3 => [q[0], 14.4, q[2]]
        m.face([a, to(a), to(b), b].reverse(), glass)
        m.face([b, to(b), to(c), c].reverse(), glass)
        m.face([a, to(a), to(b), b], glass)
        m.face([b, to(b), to(c), c], glass)
      }
      prism(P.hit, rect(22.4, 6.4, 31, 14), 2.4, 3)
      set(P, 186.2, 79.4, 13.1, 9.1, -0.8)
    }

    // ---- Pottkamp 19, 21 and 25, drawn straight in the block's own metres
    {
      const P = new Part(),
        wide = win({ ...frame, w: 1.7, h: 1.6, surround: 0, deep: 0.12 }, fine),
        tall = win({ ...frame, w: 1.1, h: 1.7, surround: 0, deep: 0.12 }, fine),
        cafe = win({ ...frame, w: 2.6, h: 2.7, surround: 0, sill: 0, frame: '#3b3e40', room: 'shop', deep: 0.1 }, fine),
        stairwell = win({ ...frame, w: 3, h: 11.9, bars: [1, 9], surround: 0, sill: 0, frame: '#8f9496', deep: 0.1, room: 'hall' }, fine),
        storeys = (n: number, first: number, h: number) => Array.from({ length: n }, (_, i) => first + i * h)
      flat(
        P,
        [
          [36.4, 81.4],
          [41, 73],
          [49.4, 73.4],
          [48.5, 78],
          [50.5, 86],
          [56.3, 92.1],
        ],
        -1,
        7.5,
        PALE,
        fine,
        (i, L) => (i === 5 || i < 2 ? grid(wide, [1, 4.5], 3, L) : []),
      )
      flat(
        P,
        [
          [50.5, 86],
          [48.5, 78],
          [49.4, 73.4],
          [51.2, 68.2],
          [52.8, 68.3],
          [60.6, 70.4],
          [59.6, 74],
          [56.3, 92.1],
        ],
        -1,
        17.6,
        PALE,
        fine,
        (i, L) => grid(wide, i > 5 ? [14.6] : storeys(5, 1, 3.4), 3, L),
      )
      flat(
        P,
        [
          [59.6, 74],
          [72.3, 74.7],
          [71, 99.9],
          [67.7, 100],
          [57.4, 98.6],
          [56.3, 92.1],
        ],
        -1,
        7.4,
        UMBER,
        fine,
        (i, L) =>
          i === 1
            ? [
                { v: 0.3, win: cafe, at: even(7, 1, L - 1) },
                { v: 4.6, win: tall, at: even(8, 1, L - 1) },
              ]
            : i === 0 || i > 3
              ? []
              : grid(tall, [1, 4.6], 2.4, L),
      )
      flat(
        P,
        [
          [59.6, 74],
          [67.2, 74.4],
          [66.4, 99.8],
          [57.4, 98.6],
          [56.3, 92.1],
        ],
        7.4,
        13.5,
        PALE,
        fine,
        (_, L) => grid(tall, [8.4, 11.3], 2.4, L),
      )
      const court: V2[] = [
        [31, 124.5],
        [56, 122.8],
        [56, 117],
        [40.5, 106],
        [37.6, 110],
      ]
      flat(
        P,
        [
          [25.5, 128.6],
          [41.1, 98.8],
          [66.6, 112.4],
          [66.4, 128.9],
          [31.5, 133.9],
        ],
        -1.2,
        13.1,
        CREAM,
        fine,
        (i, L) =>
        i === 0
          ? []
          : i === 3
            ? // the north front ends in a glazed stairwell with the entrance, next to the tower
              [...grid(wide, storeys(4, 0.9, 3.25), 3, L).map(r => ({ ...r, at: r.at.filter(u => u < L - 5) })), { v: 0.25, win: stairwell, at: [L - 2.7] }]
            : grid(wide, storeys(4, 0.9, 3.25), 3, L),
        court,
      )
      court.forEach((a, i) => {
        const b = court[(i + 1) % court.length],
          L = Math.hypot(b[0] - a[0], b[1] - a[1])
        // clockwise: these walls look into the yard
        const one = new Part()
        body(one, [a, b], -1.2, 13.1, CREAM, fine, k => (k === 0 ? grid(wide, storeys(4, 0.9, 3.25), 3, L) : []))
        P.put(one, [0, 0, 0])
      })
      P.on(new Face([66.45, 120, 0], [1, 0, 0]), door(1.6, 2.6, METAL, METAL), 0, 0)
      all.put(P, [-X, -Y, 0])
    }
    return all
  },
})
