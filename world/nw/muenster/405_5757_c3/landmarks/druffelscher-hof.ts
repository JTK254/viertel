// Druffelscher Hof, Königsstraße 5: the noble house of 1784 that is now part of the Picasso museum. Red brick between sandstone
// corners, a middle bay all of sandstone under a pediment, double stairs, a balcony with its iron rail, a hipped mansard roof.
//
// The survey knows the outline; its roof (one steep plane per side) and its eaves (12.3 m) are wrong. All heights here come from
// three photos whose cameras were solved together: they agree within 5 to 10 cm. The house is taken as symmetrical, as it was built.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { SITE } from './druffelscher-hof-plan.ts'
import {
  balcony,
  BLOCKS,
  bracketOf,
  BRICK,
  cellar,
  door,
  FOOT,
  frameIn,
  GREEN,
  latticeOf,
  MID,
  PLINTH,
  rect,
  SHEET,
  showcase,
  sillOf,
  SOOT,
  stairs,
  STONE,
  UPRIGHT,
  XC,
} from './druffelscher-hof-teile.ts'
import { F, pipe, reveal, site } from './markt-parts.ts'

const LOW = -0.3, // walls begin below the pavement, which slopes by a few centimetres
  BASE = 1.64,
  STRING: [number, number] = [5.93, 6.27],
  CORNICE = 10.3,
  BAY = 4.52, // half the middle bay
  CORNER = 11.46, // where the brick ends, from the axis
  END = 12.17,
  AXES = [5.59, 7.92, 10.25],
  TILE: Paint = { mat: 'roof-tile', tint: '#b56a52' },
  RIDGE: Paint = { mat: 'roof-tile', tint: '#bd7a62' },
  LEAD: Paint = { mat: 'metal', tint: '#7b8082' }, // standing seams over the pediment
  SEAM: Paint = { mat: 'metal', tint: '#5f5a54' },
  LOOK: WindowLook = {
    w: 1.29,
    h: 2.8,
    sill: 0,
    sashes: 2,
    transom: 0.655,
    bars: [2, 4],
    frame: '#e8e6de',
    fw: 0.062,
    deep: 0.2,
    arch: 0,
    room: 'office',
  }

/** What the two storeys have at different heights: sill, head of the opening, top of the sunk field around it, field below the sill. */
type Storey = { z0: number; z1: number; sill: number; head: number; top: number; low: [number, number] }
const GROUND: Storey = { z0: BASE, z1: 5.95, sill: 2.47, head: 5.27, top: 5.64, low: [1.86, 2.06] },
  UPPER: Storey = { z0: 6.25, z1: CORNICE + 0.03, sill: 7.0, head: 9.64, top: 10.02, low: [6.45, 6.67] },
  GLASS = -0.22

/** One window axis of a wing in one storey: brick strips, a field 5 cm deeper with bricks on end above it, the stone frame, sill, the small sunk field. */
function bayOf(s: Storey): Part {
  const out = new Part(),
    m = out.m,
    [B, P, O, D] = [1.165, 0.945, 0.645, -0.05]
  for (const k of [-1, 1]) F.panel(m, k < 0 ? -B : P, s.z0, k < 0 ? -P : B, s.z1, 0, BRICK)
  F.panel(m, -P, s.top, P, s.top + 0.15, 0, UPRIGHT)
  F.panel(m, -P, s.top + 0.15, P, s.z1, 0, BRICK)
  m.face([F.at(-P, s.z0, 0), F.at(-P, s.z0, D), F.at(-P, s.sill, D), F.at(-P, s.sill, 0)], BRICK)
  m.face([F.at(P, s.z0, D), F.at(P, s.z0, 0), F.at(P, s.sill, 0), F.at(P, s.sill, D)])
  frameIn(
    m,
    0,
    s.sill,
    [
      [P, s.top, D, BRICK],
      [0.855, s.head + 0.21, -0.018, STONE],
      [O, s.head, GLASS, STONE],
    ],
    0,
  )
  const f = rect(-0.655, s.low[0], 0.655, s.low[1])
  m.face(
    rect(-P, s.z0, P, s.sill).map(q => F.at(q[0], q[1], D)),
    BRICK,
    [f.map(q => F.at(q[0], q[1], D))],
  )
  reveal(m, f, -(D - 0.03), BRICK, D)
  F.panel(m, -0.655, s.low[0], 0.655, s.low[1], D - 0.03, BRICK)
  out.on(F, sillOf(0.97, s === GROUND), 0, s.sill, D)
  out.stain('sill', F, -1, s.z0, 1, s.sill - 0.2, 0.55, D + 0.012)
  return out
}

function wings(out: Part, fine: boolean) {
  const m = out.m,
    low = fine ? bayOf(GROUND) : null,
    high = fine ? bayOf(UPPER) : null,
    grille = latticeOf(1, 0.606)
  for (const s of [-1, 1]) {
    const x = (r: number) => XC + s * r,
      span = (a: number, b: number): [number, number] => (s > 0 ? [x(a), x(b)] : [x(b), x(a)]),
      [c0, c1] = span(CORNER, END),
      [b0, b1] = span(BAY, END + 0.03),
      mids = AXES.map(x)
    // corner of blocks, base, plinth
    F.block(m, c0, BASE, c1, CORNICE + 0.03, -0.5, 0.035, BLOCKS)
    F.block(m, b0, LOW, b1, 0.45, s < 0 ? -0.5 : -0.2, 0.1, PLINTH)
    if (!fine) {
      F.panel(m, b0, 0.45, b1, BASE, 0.07, FOOT)
      F.panel(m, ...([span(BAY, CORNER)[0], BASE, span(BAY, CORNER)[1], CORNICE] as const), 0, BRICK)
      mids.forEach((u, i) => {
        for (const st of [GROUND, UPPER]) {
          F.panel(m, u - 0.86, st.sill - 0.2, u + 0.86, st.head + 0.21, 0.02, STONE)
          out.panes.add(F, u - 0.645, st.sill, u + 0.645, st.head, 0.045, { ...LOOK, h: st.head - st.sill }, 0.2 + 0.13 * i)
        }
      })
      continue
    }
    // no cellar window under the dark plate left of the stairs
    const cellars = mids.filter((_, i) => s > 0 || i > 0),
      holes = cellars.map(u => rect(u - 0.5, 0.65, u + 0.5, 1.256))
    m.face(
      rect(b0, 0.45, b1, BASE).map(q => F.at(q[0], q[1], 0.07)),
      FOOT,
      holes.map(h => h.map(q => F.at(q[0], q[1], 0.07))),
    )
    m.face([F.at(b0, BASE, 0.07), F.at(b1, BASE, 0.07), F.at(b1, BASE + 0.03, 0), F.at(b0, BASE + 0.03, 0)])
    const e = s < 0 ? b0 : b1,
      cap = [
        F.at(e, 0.45, s < 0 ? -0.5 : 0.07),
        F.at(e, 0.45, s < 0 ? 0.07 : -0.5),
        F.at(e, BASE, s < 0 ? 0.07 : -0.5),
        F.at(e, BASE, s < 0 ? -0.5 : 0.07),
      ]
    m.face(cap)
    out.stain('ledge', F, b0, 0.45, b1, BASE - 0.3, 0.4, 0.082)
    F.panel(m, ...([span(CORNER - 0.05, CORNER)[0], BASE, span(CORNER - 0.05, CORNER)[1], CORNICE] as const), 0, BRICK)
    mids.forEach((u, i) => {
      if (cellars.includes(u)) cellar(out, u, 1, 0.65, 1.256, 0.07, FOOT, grille, 0.3 + 0.17 * i)
      out.on(F, low!, u, 0)
      out.on(F, high!, u, 0)
      for (const [st, k] of [
        [GROUND, 0],
        [UPPER, 0.5],
      ] as const)
        out.panes.add(
          F,
          u - 0.645,
          st.sill,
          u + 0.645,
          st.head,
          GLASS,
          { ...LOOK, h: st.head - st.sill },
          (0.11 + k + 0.19 * i + (s > 0 ? 0.37 : 0)) % 1,
        )
    })
  }
}

/** Steps of the horizontal mouldings, [out of the wall, up]. */
const BELT: V2[] = [
    [0, STRING[0]],
    [0.05, 5.96],
    [0.06, 6.04],
    [0.15, 6.07],
    [0.18, 6.1],
    [0.18, 6.215],
  ],
  EAVES: V2[] = [
    [0, CORNICE - 0.03],
    [0.05, CORNICE],
    [0.06, 10.38],
    [0.2, 10.4],
    [0.2, 10.55],
    [0.235, 10.57],
    [0.3, 10.7],
    [0.335, 10.72],
    [0.335, 10.79],
    [0, 10.8],
  ],
  ARCHITRAVE: V2[] = [
    [0, 10.29],
    [0.03, 10.33],
    [0.045, 10.42],
    [0.06, 10.43],
    [0.06, 10.57],
    [0.29, 10.585],
    [0.29, 10.7],
    [0.35, 10.73],
    [0.4, 10.81],
    [0.4, 10.845],
  ]

function middle(out: Part, fine: boolean) {
  const m = out.m,
    [a, b] = [XC - BAY, XC + BAY],
    [D, P, O] = [MID, 0.965, 0.645],
    wide = 2.8,
    low = { sill: 2.49, head: 5.3, top: 5.7, field: [1.84, 2.05] },
    high = { sill: 7.03, head: 9.71, top: 10.1, field: [6.47, 6.68] },
    pane = (u: number, st: typeof low, d: number, seed: number) =>
      out.panes.add(F, u - O, st.sill, u + O, st.head, d, { ...LOOK, h: st.head - st.sill }, seed)
  if (!fine) {
    F.panel(m, a, 0.45, b, CORNICE + 0.1, D, BLOCKS)
    F.block(m, a - 0.01, LOW, b + 0.01, 0.45, 0, D + 0.05, PLINTH)
    for (const s of [-1, 1]) for (const st of [low, high]) pane(XC + s * wide, st, D + 0.03, 0.3)
    out.panes.add(F, XC - 0.7, 6.4, XC + 0.7, 9.71, D + 0.03, { ...LOOK, h: 3.3 }, 0.6)
    F.block(m, XC - 1.42, 10.03, XC + 1.42, 10.25, D, D + 0.3, STONE)
    return
  }
  const face = (r: V2[], d: number) => r.map(q => F.at(q[0], q[1], d)),
    holes = [-1, 1].flatMap(s => [low, high].map(st => rect(XC + s * wide - P, st.sill, XC + s * wide + P, st.top)))
  const fields = [-1, 1].flatMap(s => [low, high].map(st => rect(XC + s * wide - 0.655, st.field[0], XC + s * wide + 0.655, st.field[1])))
  m.face(
    rect(a, BASE, b, CORNICE + 0.05).map(q => F.at(q[0], q[1], D)),
    BLOCKS,
    [...holes, ...fields, rect(XC - 1.2, 1.72, XC + 1.2, 5.6), rect(XC - 0.88, 6.3, XC + 0.88, 9.89)].map(r => face(r, D)),
  )
  for (const [x, k] of [
    [a, -1],
    [b, 1],
  ] as const) {
    const q = [
      F.at(x, BASE, k < 0 ? 0 : D),
      F.at(x, BASE, k < 0 ? D : 0),
      F.at(x, CORNICE + 0.05, k < 0 ? D : 0),
      F.at(x, CORNICE + 0.05, k < 0 ? 0 : D),
    ]
    m.face(q, BLOCKS)
  }
  for (const f of fields) {
    reveal(m, f, -(D - 0.03), STONE, D)
    m.face(face(f, D - 0.03), STONE)
  }
  // base and plinth, with the two small cellar windows
  const small = [-1, 1].map(s => XC + s * 2.95),
    grille = latticeOf(0.6, 0.64)
  F.block(m, a - 0.03, LOW, b + 0.03, 0.45, 0, D + 0.08, PLINTH)
  m.face(
    face(rect(a - 0.02, 0.45, b + 0.02, BASE), D + 0.05),
    FOOT,
    small.map(u => face(rect(u - 0.3, 0.61, u + 0.3, 1.25), D + 0.05)),
  )
  m.face([F.at(a - 0.02, BASE, D + 0.05), F.at(b + 0.02, BASE, D + 0.05), F.at(b + 0.02, BASE + 0.03, D), F.at(a - 0.02, BASE + 0.03, D)])
  for (const k of [-1, 1]) {
    const x = XC + k * (BAY + 0.02)
    m.face([
      F.at(x, 0.45, k < 0 ? 0 : D + 0.05),
      F.at(x, 0.45, k < 0 ? D + 0.05 : 0),
      F.at(x, BASE, k < 0 ? D + 0.05 : 0),
      F.at(x, BASE, k < 0 ? 0 : D + 0.05),
    ])
  }
  small.forEach((u, i) => cellar(out, u, 0.6, 0.61, 1.25, D + 0.05, FOOT, grille, 0.2 + 0.4 * i))
  // windows left and right, each in a sunk field of its own
  const [drops, plain] = [sillOf(0.98, true), sillOf(0.98, false)]
  for (const s of [-1, 1])
    for (const st of [low, high]) {
      const u = XC + s * wide
      frameIn(
        m,
        u,
        st.sill,
        [
          [P, st.top, D - 0.04, STONE],
          [O, st.head, GLASS + D, STONE],
        ],
        D,
      )
      pane(u, st, GLASS + D, (0.23 + (s > 0 ? 0.4 : 0) + (st === high ? 0.31 : 0)) % 1)
      out.on(F, st === low ? drops : plain, u, st.sill, D - 0.02)
      out.stain('sill', F, u - 1, st.sill - 0.8, u + 1, st.sill - 0.2, 0.5, D + 0.012)
    }
  // the frame of the door steps back three times
  frameIn(
    m,
    XC,
    1.72,
    [
      [1.25, 5.67, D + 0.035, STONE],
      [1.1, 5.54, D - 0.005, STONE],
      [0.94, 5.41, D - 0.05, STONE],
      [0.8, 5.275, D - 0.27, STONE],
    ],
    D,
  )
  door(out, D - 0.27, fine)
  // the window of the balcony, its hood on two small brackets
  frameIn(
    m,
    XC,
    6.33,
    [
      [0.94, 9.95, D + 0.035, STONE],
      [0.82, 9.83, D + 0.01, STONE],
      [0.7, 9.71, GLASS + D, STONE],
    ],
    D,
  )
  out.panes.add(F, XC - 0.7, 6.93, XC + 0.7, 9.71, GLASS + D, { ...LOOK, w: 1.4, h: 2.78, transom: 0.66 }, 0.57)
  F.block(m, XC - 0.7, 6.33, XC + 0.7, 6.93, GLASS + D - 0.05, GLASS + D + 0.03, { mat: 'paint', tint: '#e3e1d9' })
  for (const s of [-1, 1])
    F.panel(m, XC + s * 0.35 - 0.23, 6.45, XC + s * 0.35 + 0.23, 6.85, GLASS + D + 0.036, { mat: 'paint', tint: '#d8d6cd' })
  const arm = bracketOf(
    [
      [0, -0.82],
      [0.05, -0.82],
      [0.075, -0.72],
      [0.06, -0.5],
      [0.09, -0.3],
      [0.19, -0.2],
      [0.25, -0.12],
      [0.25, 0],
      [0, 0],
    ],
    0.21,
    STONE,
    { from: 2, to: 6, at: [-0.055, 0.055] },
  )
  for (const s of [-1, 1]) {
    F.block(m, XC + s * 1.05 - 0.155, 6.3, XC + s * 1.05 + 0.155, 10.02, D, D + 0.022, STONE)
    out.on(F, arm, XC + s * 1.05, 10.03, D + 0.02)
  }
  F.block(m, XC - 1.34, 10.02, XC + 1.34, 10.09, D, D + 0.24, STONE)
  F.block(m, XC - 1.4, 10.09, XC + 1.4, 10.21, D, D + 0.3, STONE)
  F.block(m, XC - 1.43, 10.21, XC + 1.43, 10.245, D, D + 0.335, SHEET)
  // beside the door
  showcase(out, 2.3, 2.925, ['#c9c5ba', '#a9776f'])
  showcase(out, 5.37, 2.925, ['#d5d2c8', '#b65a3c'])
  pipe(out, 5.74, 1.66, 6.05, { p: GREEN, hopper: false, d: MID + 0.06 }, fine)
}

function mouldings(out: Part, fine: boolean) {
  const m = out.m,
    [a, b] = [XC - BAY, XC + BAY],
    [l, r] = [XC - END, XC + END],
    [cl, cr] = [XC - CORNER, XC + CORNER]
  if (!fine) {
    F.block(m, l, 5.95, r, 6.22, 0, 0.18 + 0.05, STONE)
    for (const [u0, u1] of [
      [l - 0.2, a],
      [b, r + 0.2],
    ])
      F.block(m, u0, CORNICE, u1, 10.8, 0, 0.33, STONE)
    F.block(m, a - 0.35, 10.4, b + 0.35, 10.85, 0, MID + 0.4, STONE)
    return
  }
  const line: V2[] = [
    [l, 0.5],
    [l, -0.035],
    [cl, -0.035],
    [cl, 0],
    [a, 0],
    [a, -MID],
    [b, -MID],
    [b, 0],
    [cr, 0],
    [cr, -0.035],
    [r, -0.035],
    [r, 0.2],
  ]
  sweep(m, line, BELT.slice(0, 5), 0, SOOT, false, false)
  sweep(m, line, BELT.slice(4), 0, STONE, false, false)
  sweep(
    m,
    line,
    [
      [0.195, 6.2],
      [0.195, 6.222],
      [0, 6.275],
    ],
    0,
    SHEET,
    false,
    false,
  )
  out.stain('ledge', F, l, 5.0, a, 5.93, 0.5)
  out.stain('ledge', F, b, 5.0, r, 5.93, 0.5)
  out.stain('ledge', F, a, 5.0, b, 5.93, 0.45, MID + 0.012)
  // eaves of the wings, with a dark gutter before the tiles
  const gutter: V2[] = [
    [0.33, 10.8],
    [0.37, 10.75],
    [0.45, 10.74],
    [0.5, 10.79],
    [0.51, 10.9],
    [0.49, 10.9],
    [0.46, 10.81],
    [0.33, 10.86],
  ]
  for (const w of [
    [
      [l, 0.5],
      [l, -0.02],
      [a, -0.02],
    ],
    [
      [b, -0.02],
      [r, -0.02],
      [r, 0.2],
    ],
  ] as V2[][])
    sweep(m, w, EAVES, 0, STONE)
  for (const w of [
    [
      [l + 0.6, -0.02],
      [a, -0.02],
    ],
    [
      [b, -0.02],
      [r + 0.3, -0.02],
    ],
  ] as V2[][])
    sweep(m, w, gutter, 0, SEAM)
  // main cornice of the middle bay with its small blocks
  sweep(
    m,
    [
      [a, 0.05],
      [a, -MID],
      [b, -MID],
      [b, 0.05],
    ],
    ARCHITRAVE,
    0,
    STONE,
  )
  sweep(
    m,
    [
      [a, 0.4],
      [a, -MID],
      [b, -MID],
      [b, 0.4],
    ],
    [
      [0.4, 10.845],
      [0.425, 10.845],
      [0.425, 10.87],
      [-0.4, 10.93],
    ],
    0,
    GREEN,
    false,
    false,
  )
  blocks(out, [XC - BAY - 0.03, 10.44], [XC + BAY + 0.03, 10.44], 0.125, MID + 0.055, MID + 0.15)
}
/** Dentils along a line of the front: 6.5 cm wide, one every 10.7 cm. */
function blocks(out: Part, a: V2, b: V2, h: number, d0: number, d1: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [tx, tz] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    n = Math.round(len / 0.107),
    P = (s: number, v: number, d: number): V3 => F.at(a[0] + tx * s - tz * v, a[1] + tz * s + tx * v, d)
  out.m.paint(STONE)
  for (let i = 0; i < n; i++) {
    const s = ((i + 0.5) / n) * len,
      [p, q] = [s - 0.0325, s + 0.0325]
    out.m.face([P(p, 0, d1), P(q, 0, d1), P(q, h, d1), P(p, h, d1)])
    out.m.face([P(p, 0, d0), P(p, 0, d1), P(p, h, d1), P(p, h, d0)])
    out.m.face([P(q, 0, d1), P(q, 0, d0), P(q, h, d0), P(q, h, d1)])
    out.m.face([P(p, 0, d0), P(q, 0, d0), P(q, 0, d1), P(p, 0, d1)])
  }
}

const APEX = 13.43, // upper edge of the pediment's cornice
  TIP = 5.06, // from the axis to its ends
  PITCH = 0.4783,
  FLAT = 10.9 // top of the cornice it stands on
function pediment(out: Part, fine: boolean) {
  const m = out.m,
    k = Math.hypot(1, PITCH),
    /** Height over the axis of a line that runs `e` above the inner edge of the cornice. */ over = (e: number) => APEX - (0.5 - e) * k,
    foot = (e: number): V2 => {
      const r = Math.min(TIP, (over(e) - FLAT) / PITCH)
      return [r, over(e) - r * PITCH]
    },
    profile: V2[] = fine
      ? [
          [MID, -0.02],
          [MID + 0.035, 0],
          [MID + 0.045, 0.07],
          [MID + 0.06, 0.08],
          [MID + 0.06, 0.215],
          [MID + 0.29, 0.225],
          [MID + 0.29, 0.345],
          [MID + 0.35, 0.37],
          [MID + 0.4, 0.455],
        ]
      : [
          [MID, 0],
          [MID + 0.4, 0.23],
          [MID + 0.4, 0.47],
        ],
    top: V2[] = fine
      ? [
          [MID + 0.4, 0.455],
          [MID + 0.425, 0.455],
          [MID + 0.43, 0.5],
        ]
      : [
          [MID + 0.4, 0.47],
          [MID + 0.43, 0.5],
        ],
    rake = (l: V2[], p: Paint) => {
      m.paint(p)
      for (let i = 0; i + 1 < l.length; i++)
        for (const s of [-1, 1]) {
          const [[r0, z0], [r1, z1]] = [foot(l[i][1]), foot(l[i + 1][1])],
            q = [
              F.at(XC + s * r0, z0, l[i][0]),
              F.at(XC, over(l[i][1]), l[i][0]),
              F.at(XC, over(l[i + 1][1]), l[i + 1][0]),
              F.at(XC + s * r1, z1, l[i + 1][0]),
            ]
          m.face(s < 0 ? q : q.reverse())
        }
    }
  // the field: smooth stone with a thin sunk line that repeats the gable
  const [r0] = foot(0),
    tri: V2[] = [
      [XC - r0 - 0.05, FLAT - 0.05],
      [XC + r0 + 0.05, FLAT - 0.05],
      [XC, over(0.02)],
    ]
  m.face(
    tri.map(q => F.at(q[0], q[1], MID)),
    BLOCKS,
  )
  if (fine) {
    const line = (t: number, w: number, d: number, p: Paint) => {
      for (const s of [-1, 1]) {
        const q = [
          F.at(XC + s * 2.39, t - 2.39 * PITCH - w, d),
          F.at(XC, t - w, d),
          F.at(XC, t, d),
          F.at(XC + s * 2.39, t - 2.39 * PITCH, d),
        ]
        m.face(s < 0 ? q : q.reverse(), p)
      }
    }
    line(12.45, 0.03, MID + 0.02, STONE)
    line(12.42, 0.045, MID + 0.004, { mat: 'stone', tint: '#7d6f5a' })
  }
  rake(profile, STONE)
  rake(top, SHEET)
  for (const s of [-1, 1]) {
    // plumb cut at the lower tip
    const x = XC + s * TIP,
      z = over(0.5) - TIP * PITCH,
      q = [
        F.at(x, FLAT - 0.02, s < 0 ? 0 : MID + 0.42),
        F.at(x, FLAT - 0.02, s < 0 ? MID + 0.42 : 0),
        F.at(x, z, s < 0 ? MID + 0.42 : 0),
        F.at(x, z, s < 0 ? 0 : MID + 0.42),
      ]
    m.face(q, STONE)
    if (!fine) continue
    const [r, zr] = foot(0.08)
    if (s < 0) blocks(out, [XC - r + 0.1, zr + 0.1 * PITCH], [XC - 0.03, over(0.08) - 0.03 * PITCH], 0.13, MID + 0.055, MID + 0.15)
    else blocks(out, [XC + 0.03, over(0.08) - 0.03 * PITCH], [XC + r - 0.1, zr + 0.1 * PITCH], 0.13, MID + 0.055, MID + 0.15)
  }
  // its roof runs back until it meets the tiles
  const y0 = -(MID + 0.43),
    e = 0.02,
    back: V2[] = [...SLOPE].filter(q => q[1] < APEX).map((q): V2 => [q[0], q[1]])
  for (const s of [-1, 1]) {
    const at = (r: number, y: number): V3 => [XC + s * r, y, APEX + e - r * PITCH],
      edge = back.map(([y, z]) => at(Math.min(TIP, (APEX + e - z) / PITCH), y)),
      q: V3[] = [at(TIP, y0), at(0, y0), at(0, 1.72), ...edge.reverse()]
    m.face(s < 0 ? q : q.reverse(), LEAD)
  }
}

/** Line of the roof across the front, [behind the wall, height]: tiles that sweep up, a dark band, then the steeper-looking upper roof whose edge hangs over. */
const SLOPE: V2[] = [
    [-0.44, 10.9],
    [0.3, 11.45],
    [0.9, 12.1],
    [1.35, 12.78],
    [1.62, 13.27],
  ],
  BREAK: V2 = [1.62, 13.5],
  EDGE: V2 = [1.44, 13.44],
  CROWN = 18.2,
  DEEP = 6.95
export function roofs(out: Part, fine: boolean) {
  const m = out.m,
    y0 = SLOPE[0][0],
    // corners front left, front right, back right, back left: at the eaves, at the break, at the edge of the upper roof, and the ends of the ridge
    foot: V2[] = [
      [-7.4, y0],
      [16.2, y0],
      [16.2, 14.12],
      [-6.95, 14.1],
    ],
    knee: V2[] = [
      [-5.95, 1.62],
      [14.41, 1.62],
      [14.41, 12.3],
      [-5.15, 12.3],
    ],
    brim: V2[] = [
      [-6.12, EDGE[0]],
      [14.53, EDGE[0]],
      [14.53, 12.48],
      [-5.27, 12.48],
    ],
    ridge: V2[] = [
      [-2.5, DEEP],
      [10.6, DEEP],
      [10.6, DEEP],
      [-2.5, DEEP],
    ],
    mix = (a: V2, b: V2, k: number, z: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, z],
    ring = ([y, z]: V2): V3[] => foot.map((q, i) => mix(q, knee[i], (y - y0) / (1.62 - y0), z)),
    flat = (l: V2[], z: number): V3[] => l.map(q => [q[0], q[1], z]),
    /** The four sides between two rings; the lowest strip of the front stops at the pediment, which stands before it. */
    skin = (a: V3[], b: V3[], p: Paint, split = false) => {
      m.paint(p)
      if (split) {
        // the tiles end just under the pediment's own roof, which is narrower the higher they are
        const cut = (s: number, l: V3[]): V3 => [XC + s * (Math.min(TIP, (APEX + 0.02 - l[0][2]) / PITCH) - 0.05), l[0][1], l[0][2]]
        m.face([a[0], cut(-1, a), cut(-1, b), b[0]])
        m.face([cut(1, a), a[1], b[1], cut(1, b)])
      }
      for (let i = split ? 1 : 0; i < 4; i++) {
        const j = (i + 1) % 4,
          q = [a[i], a[j], b[j], b[i]].filter(
            (v, k, l) => k === 0 || Math.hypot(v[0] - l[k - 1][0], v[1] - l[k - 1][1], v[2] - l[k - 1][2]) > 0.01,
          )
        if (Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1], q[0][2] - q[q.length - 1][2]) < 0.01) q.pop()
        m.face(q)
      }
    },
    low = fine ? SLOPE : [SLOPE[0], SLOPE[2], SLOPE[4]],
    rings = low.map(ring)
  for (let i = 0; i + 1 < rings.length; i++) skin(rings[i], rings[i + 1], TILE, i === 0)
  skin(rings[rings.length - 1], ring(BREAK), SEAM)
  const rim = flat(brim, EDGE[1]),
    lip = flat(brim, EDGE[1] + 0.09),
    crown = flat(ridge, CROWN)
  if (fine) skin(ring(BREAK), rim, SEAM)
  skin(rim, lip, TILE)
  skin(lip, crown, TILE)
  // south of the hip a lower roof goes on to the party wall
  const back = 0.42,
    x0 = 10.9,
    x1 = 16.13,
    line: V2[] = [...low.map((q): V2 => [q[0] + back, q[1]]), [BREAK[0] + back, 13.3], [DEEP, 17.6]],
    rear = line.map((q): V2 => [13.65 - (q[0] - y0) * 0.97, q[1]])
  for (const [l, k] of [
    [line, 1],
    [rear, -1],
  ] as const)
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]],
        q: V3[] = [
          [x0, a[0], a[1]],
          [x1, a[0], a[1]],
          [x1, b[0], b[1]],
          [x0, b[0], b[1]],
        ]
      m.face(k > 0 ? q : q.reverse(), TILE)
    }
  m.face([...line.map((q): V3 => [x1, q[0], q[1]]).reverse(), ...rear.slice(0, -1).map((q): V3 => [x1, q[0], q[1]])].reverse(), SEAM)
  if (!fine) return
  // ridge and hips
  const cap = (l: V3[]) =>
    tube(
      m,
      l.map((q): V3 => [q[0], q[1], q[2] + 0.02]),
      0.1,
      6,
      RIDGE,
    )
  cap([crown[0], crown[1]])
  cap([
    [11.2, DEEP, 17.6],
    [x1, DEEP, 17.6],
  ])
  for (const i of [0, 1, 2, 3]) {
    cap(rings.map(r => r[i]))
    cap([lip[i], crown[i]])
  }
  // irons that hold the snow, at the foot of both slopes
  const fence = (y: number, z: number, xa: number, xb: number) => {
    const count = Math.round((xb - xa) / 0.2)
    for (const h of [0.05, 0.22])
      tube(
        m,
        [
          [xa, y, z + h],
          [xb, y, z + h],
        ],
        0.012,
        3,
        SEAM,
      )
    m.paint(SEAM)
    for (let i = 0; i <= count; i++) {
      const x = xa + ((xb - xa) * i) / count,
        w = i % 5 ? 0.007 : 0.02
      m.face([
        [x - w, y, z - 0.03],
        [x + w, y, z - 0.03],
        [x + w, y, z + 0.22],
        [x - w, y, z + 0.22],
      ])
    }
  }
  fence(-0.2, 11.08, -7.1, XC - 4.75)
  fence(-0.2, 11.08, XC + 4.75, 15.9)
  fence(1.62, 13.7, -5.7, 14.1)
  fence(1.62 + back, 13.45, 14.75, 15.95)
  // two courses of windows in the rear slope, over the glass hall
  const slope = (CROWN - 13.55) / (DEEP - EDGE[0]),
    pitch = Math.hypot(1, slope)
  for (const [xa, xb] of [
    [-2.8, -0.4],
    [3.2, 4.9],
    [7.1, 11.0],
  ]) {
    const yb = 12.1,
      at = (x: number, k: number, up: number): V3 => [x, yb - k / pitch, 14.05 + (k * slope) / pitch + up]
    m.face([at(xb, 0, 0.12), at(xa, 0, 0.12), at(xa, 1.5, 0.12), at(xb, 1.5, 0.12)], { mat: 'metal', tint: '#53585b' })
    m.face([at(xb, 0, -0.1), at(xa, 0, -0.1), at(xa, 0, 0.12), at(xb, 0, 0.12)])
    const w = Math.round((xb - xa) / 0.85)
    for (let i = 0; i < w; i++) {
      const [p, q] = [xa + ((xb - xa) * (i + 0.08)) / w, xa + ((xb - xa) * (i + 0.92)) / w]
      m.face([at(q, 0.1, 0.135), at(p, 0.1, 0.135), at(p, 1.4, 0.135), at(q, 1.4, 0.135)], { mat: 'lacquer', tint: '#39434a' })
    }
  }
}

/** The sides nobody sees from a street: the walls against the arcade and the next house, and the back inside the glass hall. */
function rest(out: Part, fine: boolean) {
  const m = out.m,
    TOP = 11.2,
    wall = (a: V2, b: V2, p: Paint, solid = true) => {
      const q: V3[] = [
        [a[0], a[1], LOW],
        [b[0], b[1], LOW],
        [b[0], b[1], TOP],
        [a[0], a[1], TOP],
      ]
      m.face(q, p)
      if (solid) out.hit.face(q)
    },
    plain: Paint = { mat: 'plaster', tint: '#c9c3b6' },
    pts: V2[] = [
      [16.14, 0.2],
      [16.02, 13.8],
      [-6.94, 13.75],
      [-7.22, 10.32],
      [-7.46, 10.35],
      [-8.59, 0.52],
      [-8.19, 0.5],
    ]
  for (let i = 0; i + 1 < pts.length; i++) wall(pts[i], pts[i + 1], i === 1 ? BRICK : plain)
  // wall and roof meet behind the cornice
  m.face(
    [
      [-8.6, -0.02, 10.8],
      [16.4, -0.02, 10.8],
      [16.4, 0.4, 10.8],
      [-8.6, 0.4, 10.8],
    ],
    SEAM,
  )
  for (let i = 0; i < 7; i++)
    for (const v of [2.4, 6.9]) {
      const x = -4.7 + i * 2.95,
        g = new Face([x + 0.6, 13.78, 0], [0, 1, 0])
      out.panes.add(g, 0, v, 1.2, v + 2.5, 0.03, { ...LOOK, w: 1.2, h: 2.5 }, (i * 0.37 + v) % 1)
    }
  out.hit.face(rect(XC - END, LOW, XC + END, TOP).map(q => F.at(q[0], q[1], MID)))
  // the sun stands behind the house: without this sheet in its shade it would shine through the hollow walls onto the reveals
  F.panel(m, XC - END + 0.1, LOW, XC + END - 0.1, 11.3, -0.45, SEAM)
  if (fine) pipe(out, 16.33, 0.1, 10.8, { p: { mat: 'metal', tint: '#6d7071' }, hopper: false, d: 0.02 }, fine)
}

export function build(fine: boolean): Part {
  const out = new Part()
  wings(out, fine)
  middle(out, fine)
  if (!fine) door(out, 0, false)
  mouldings(out, fine)
  pediment(out, fine)
  roofs(out, fine)
  balcony(out, fine)
  stairs(out, fine)
  rest(out, fine)
  // a dark plate on the base, its words are left out
  if (fine) F.block(out.m, -2.25, 1.13, -1.25, 1.5, 0.07, 0.095, { mat: 'metal', tint: '#3c3a37' })
  return out
}
export default landmark({
  title: 'Druffelscher Hof',
  sources: [
    'https://commons.wikimedia.org/wiki/File:K%C3%B6nigsstra%C3%9Fe_5_Druffelscher_Hof_A_IMG_0821.jpg',
    'https://commons.wikimedia.org/wiki/File:Pablo_Picasso_Museum_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterDruffelscherHof293.jpg',
    'Geobasis NRW: building models, terrain and aerial picture',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
