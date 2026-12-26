// The blue house of about 1905, Steinfurter Straße 19: glazed white tiles between blue plaster, an oriel over two floors with
// a curved gable above it, and a mansard roof with three dormers. The survey only knows a box with a flat lid here.
// It looks north-east: x runs north-west along the pavement, the yard lies at +y. Heights are counted in the photo against
// the surveyed height of 15.9 m, widths against the surveyed front of 12.3 m.
// Garlands, wreaths and the shells over the doors are left out or plain: nobody has found out who modelled them.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep } from '../../../../../kit/shapes.ts'
import { banded, hole, holeOf, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'

const TILES: Paint = { mat: 'brick-fine', tint: '#c6bfbb' },
  WHITE: Paint = { mat: 'plaster', tint: '#c9cac5' },
  LIGHT: Paint = { mat: 'plaster', tint: '#86a5c2' },
  DEEP: Paint = { mat: 'plaster', tint: '#47648c' },
  FRAME: Paint = { mat: 'paint', tint: '#d6d6d0' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#33302f' },
  LID: Paint = { mat: 'roof-flat', tint: '#5f6361' },
  BACK: Paint = { mat: 'plaster', tint: '#aaa69c' },
  LEAD: Paint = { mat: 'metal', tint: '#45484a' },
  WOOD: Paint = { mat: 'wood', tint: '#35271f' }
const HALF = 6.13,
  W = HALF * 2,
  SHOP = 4.75,
  EAVES = 12.8,
  TOP = 15.5,
  SLOPE = 2.1
/** The footprint behind the front, from the survey: north-west side, yard, south-east side. */
const YARD: V2[] = [
  [HALF, 0],
  [6.37, 8.59],
  [3.93, 11.39],
  [3.29, 10.83],
  [-6.04, 10.9],
  [-HALF, 0],
]

export default landmark({
  title: 'Steinfurter Straße 19',
  at: [211.63, 214.33],
  bearing: 50.8,
  sources: [
    'https://commons.wikimedia.org/wiki/File:Steinfurter_Stra%C3%9Fe_19_Wohnhaus_A_IMG_3185.jpg (RoxFuchs, CC BY-SA 4.0): whole front',
    'https://commons.wikimedia.org/wiki/File:Steinfurter_Stra%C3%9Fe_19_Wohnhaus_B_IMG_3188.jpg (RoxFuchs, CC BY-SA 4.0): oriel, gable, dormers',
    'Geobasis NRW: footprint and height; aerial picture: flat roof behind the mansard',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      f = new Face([-HALF, 0, 0], [0, -1, 0])
    const win = (w: number, h: number, more = {}) =>
      stoneWindow(
        {
          w,
          h,
          sashes: 2,
          transom: 0.74,
          bars: [1, 1],
          frame: '#e2e1db',
          fw: 0.07,
          deep: 0.17,
          room: 'home',
          surround: 0.2,
          trim: LIGHT,
          ...more,
        },
        fine,
      )
    const two = win(0.95, 2.1),
      three = win(1.5, 2.1, { sashes: 3 }),
      shop = win(2.15, 2.75, { sashes: 1, transom: 0.72, room: 'shop', surround: 0.12, trim: FRAME, fw: 0.09 }),
      set = (part: Part, u: number, v: number, w: number, h: number): Opening => ({ u, v, part, ring: holeOf(w, h) })
    // ground floor in deep blue, with sunk joints between the shop windows
    wall(out, [-HALF, 0], [HALF, 0], 0, SHOP, DEEP, [set(shop, 3.7, 0.85, 2.15, 2.75), set(shop, 10, 0.85, 2.15, 2.75)], fine)
    // two upper floors of white tiles
    wall(
      out,
      [-HALF, 0],
      [HALF, 0],
      SHOP,
      EAVES,
      TILES,
      [
        ...[1.7, 3.45].flatMap(u => [set(two, u, 5.7, 0.95, 2.1), set(two, u, 9.65, 0.95, 2.1)]),
        set(three, 10.4, 5.7, 1.5, 2.1),
        set(three, 10.4, 9.65, 1.5, 2.1),
      ],
      fine,
    )
    if (fine) {
      for (const [a, b] of [
        [1.75, 2.45],
        [4.95, 5.85],
        [7.6, 8.75],
        [11.25, W],
      ] as const)
        banded(m, f, a, 0.35, b, 3.75, 0.55, 0.045, DEEP)
      for (const u of [3.7, 10]) f.block(m, u - 1.15, 3.95, u + 1.15, 4.4, 0, 0.07, LIGHT)
      // panels between the floors, with little bars like a balustrade
      for (const [u, w] of [
        [1.7, 0.95],
        [3.45, 0.95],
        [10.4, 1.5],
      ] as const) {
        f.block(m, u - w / 2 - 0.2, 8.35, u + w / 2 + 0.2, 9.52, 0, 0.05, WHITE)
        f.block(m, u - w / 2 - 0.2, 4.95, u + w / 2 + 0.2, 5.57, 0, 0.05, WHITE)
        const n = Math.round(w / 0.16)
        for (let i = 0; i < n; i++)
          f.block(m, u - w / 2 + ((i + 0.3) * w) / n, 8.75, u - w / 2 + ((i + 0.75) * w) / n, 9.35, 0.05, 0.09, LIGHT)
      }
    }
    // blue strips beside the oriel and at both ends
    for (const [a, b] of [
      [4.5, 5.15],
      [8.3, 8.95],
    ] as const)
      if (fine) banded(m, f, a, SHOP, b, EAVES, 0.62, 0.12, LIGHT)
      else f.block(m, a, SHOP, b, EAVES, 0, 0.12, LIGHT)
    for (const [a, b] of [
      [0, 0.22],
      [W - 0.22, W],
    ] as const)
      f.block(m, a, SHOP, b, EAVES, 0, 0.07, LIGHT)
    f.block(m, 0.22, 11.98, 4.5, 12.5, 0, 0.04, WHITE)
    f.block(m, 8.95, 11.98, W - 0.22, 12.5, 0, 0.04, WHITE)
    // doors: house door on the left, shop door in the middle
    for (const [u, w, h, p] of [
      [1.05, 1.05, 3.2, WOOD],
      [6.73, 1.25, 3.45, FRAME],
    ] as const) {
      f.panel(m, u - w / 2, 0.12, u + w / 2, h, 0.02, p)
      if (!fine) continue
      f.block(m, u - w / 2 - 0.2, 0, u - w / 2, h + 0.18, 0, 0.12, WHITE)
      f.block(m, u + w / 2, 0, u + w / 2 + 0.2, h + 0.18, 0, 0.12, WHITE)
      f.block(m, u - w / 2 - 0.2, h, u + w / 2 + 0.2, h + 0.18, 0, 0.14, WHITE)
      f.block(m, u - w / 2, 0, u + w / 2, 0.12, 0, 0.25, LEAD)
      if (p === FRAME) out.panes.add(new Face(f.at(u - 0.5, 0.35), [0, -1, 0]), 0, 0, 1, 2.95, 0.03, GLASS, 0.4)
      else for (const v of [0.3, 1.5]) f.block(m, u - 0.36, v, u + 0.36, v + 1, 0.02, 0.06, WOOD)
    }
    // the oriel: three sides over two floors on a moulded foot, a lead hood on top
    const bay: V2[] = [
        [5.3 - HALF, 0],
        [5.82 - HALF, -0.8],
        [7.64 - HALF, -0.8],
        [8.16 - HALF, 0],
      ],
      slim = win(0.5, 2.1, { sashes: 1, surround: 0, sill: 0 }),
      wide = win(1.05, 2.1, { surround: 0, sill: 0 })
    for (let i = 0; i < 3; i++) {
      const L = Math.hypot(bay[i + 1][0] - bay[i][0], bay[i + 1][1] - bay[i][1]),
        [p, w] = i === 1 ? ([wide, 1.05] as const) : ([slim, 0.5] as const),
        g = wall(out, bay[i], bay[i + 1], 5.0, 12.3, WHITE, [set(p, L / 2, 5.95, w, 2.1), set(p, L / 2, 9.75, w, 2.1)], fine)
      if (fine) for (const u of [0.02, L - 0.24]) g.block(m, u, 9.45, u + 0.22, 11.95, 0, 0.05, LIGHT)
    }
    sweep(
      m,
      bay,
      [
        [-0.75, -0.75],
        [-0.35, -0.5],
        [0, -0.1],
        [0.12, 0],
      ],
      5.0,
      WHITE,
    )
    for (const [z, p] of [
      [8.35, LIGHT],
      [9.25, LIGHT],
      [5.65, LIGHT],
      [12.3, LIGHT],
    ] as const)
      sweep(
        m,
        bay,
        [
          [0, 0],
          [0.12, 0.05],
          [0.12, 0.14],
          [0, 0.2],
        ],
        z,
        p,
      )
    const crown: V3[] = [
      [5.75 - HALF, 0.02, 13.25],
      [6.05 - HALF, -0.25, 13.25],
      [7.4 - HALF, -0.25, 13.25],
      [7.7 - HALF, 0.02, 13.25],
    ]
    for (let i = 0; i < 3; i++) m.face([[...bay[i], 12.5], [...bay[i + 1], 12.5], crown[i + 1], crown[i]] as V3[], LEAD)
    m.face(crown, LEAD)
    // string course over the shops and the cornice
    sweep(
      m,
      [
        [-HALF, 0],
        [HALF, 0],
      ],
      [
        [0, 0],
        [0.12, 0.06],
        [0.16, 0.2],
        [0, 0.26],
      ],
      SHOP - 0.05,
      LIGHT,
    )
    for (const [a, b] of [
      [-HALF, 4.6 - HALF],
      [8.85 - HALF, HALF],
    ] as const)
      sweep(
        m,
        [
          [a, 0],
          [b, 0],
        ],
        [
          [0, 0],
          [0.12, 0.05],
          [0.3, 0.22],
          [0.34, 0.34],
          [0, 0.4],
        ],
        EAVES - 0.3,
        LIGHT,
      )
    // the curved gable; its outline from left to right
    const edge: V2[] = [
      [4.6, EAVES],
      [4.62, 13.35],
      [4.9, 13.55],
      [5.12, 14],
      [5.3, 14.9],
      [5.5, 16],
      [5.95, 16.4],
      [7.5, 16.4],
      [7.95, 16],
      [8.15, 14.9],
      [8.33, 14],
      [8.55, 13.55],
      [8.83, 13.35],
      [8.85, EAVES],
    ]
    const ring = [
      f.at(8.85, EAVES, 0.03),
      ...[...edge]
        .reverse()
        .slice(1, -1)
        .map(q => f.at(q[0], q[1], 0.03)),
      f.at(4.6, EAVES, 0.03),
    ]
    m.face([...ring].slice(0), WHITE, fine ? [hole(f, 6.73, 13.75, 0.9, 1.4).map(q => [q[0], -0.03, q[2]] as V3)] : [])
    m.face(
      [...ring].reverse().map(q => [q[0], 0.3, q[2]] as V3),
      WHITE,
    )
    for (let i = 0; i + 1 < edge.length; i++) {
      const [a, b] = [edge[i], edge[i + 1]]
      m.face([f.at(a[0], a[1], 0.03), f.at(b[0], b[1], 0.03), f.at(b[0], b[1], -0.3), f.at(a[0], a[1], -0.3)], LEAD)
    }
    out.on(f, win(0.9, 1.4, { bars: [1, 1], transom: 0.6 }), 6.73, 13.75)
    if (fine)
      mould(
        m,
        f,
        edge,
        [
          [0.03, -0.26],
          [0.1, -0.26],
          [0.1, -0.02],
          [0.03, 0],
        ],
        LIGHT,
      )
    // mansard, broken by the gable, with three dormers
    for (const [a, b] of [
      [-HALF, 4.7 - HALF],
      [8.75 - HALF, HALF],
    ] as const)
      m.face(
        [
          [a, 0, EAVES + 0.1],
          [b, 0, EAVES + 0.1],
          [b, SLOPE, TOP],
          [a, SLOPE, TOP],
        ] as V3[],
        ROOF,
      )
    for (const [a, turn] of [
      [4.7 - HALF, 1],
      [8.75 - HALF, -1],
    ] as const) {
      const cheek: V3[] = [
        [a, 0, EAVES],
        [a, SLOPE, EAVES],
        [a, SLOPE, TOP],
        [a, 0, EAVES + 0.1],
      ]
      m.face(turn > 0 ? cheek : cheek.reverse(), ROOF)
    }
    m.face(
      [
        [5.4 - HALF, 0.3, 16],
        [8 - HALF, 0.3, 16],
        [8 - HALF, SLOPE, TOP],
        [5.4 - HALF, SLOPE, TOP],
      ] as V3[],
      ROOF,
    )
    for (const u of [1.8, 3.4, 10.35]) {
      const x = u - HALF,
        g = new Face([x - 0.55, 0.28, 13.3], [0, -1, 0])
      box(m, [x, 0.28 + 0.9, 13.2], 1.1, 1.8, 1.65, 0, FRAME)
      out.panes.add(
        new Face([x - 0.36, 0.26, 13.42], [0, -1, 0]),
        0,
        0,
        0.72,
        1.25,
        0,
        { ...GLASS, sashes: 2, transom: 0.62, room: 'home' },
        u / 11,
      )
      // a small pediment and two falls of lead
      m.face([g.at(-0.12, 1.55, 0.12), g.at(1.22, 1.55, 0.12), g.at(0.55, 1.95, 0.12)], FRAME)
      m.face([g.at(1.22, 1.55, 0.12), g.at(1.22, 1.55, -1.9), g.at(0.55, 1.95, -1.9), g.at(0.55, 1.95, 0.12)], LEAD)
      m.face([g.at(-0.12, 1.55, -1.9), g.at(-0.12, 1.55, 0.12), g.at(0.55, 1.95, 0.12), g.at(0.55, 1.95, -1.9)], LEAD)
      m.face([g.at(-0.12, 1.55, -1.9), g.at(1.22, 1.55, -1.9), g.at(1.22, 1.55, 0.12), g.at(-0.12, 1.55, 0.12)], FRAME)
    }
    // sides, yard wall and lid
    for (let i = 0; i + 1 < YARD.length; i++) {
      const [a, b] = [YARD[i], YARD[i + 1]],
        foot: V3[] = [
          [...a, 0],
          [...b, 0],
        ] as V3[]
      if (i === 0) m.face([...foot, [...b, TOP], [a[0], SLOPE, TOP], [...a, EAVES]] as V3[], BACK)
      else if (i === YARD.length - 2) m.face([...foot, [...b, EAVES], [b[0], SLOPE, TOP], [...a, TOP]] as V3[], BACK)
      else {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          list: Opening[] = []
        if (L > 5) for (const v of [1.3, 5.7, 9.4]) for (const u of [1.6, 4.6, 7.6]) list.push(set(plain(fine), u, v, 1.05, 1.6))
        wall(out, a, b, 0, TOP, BACK, list, fine)
      }
    }
    m.face([[-HALF, SLOPE, TOP], [HALF, SLOPE, TOP], ...YARD.slice(1, -1).map(q => [...q, TOP] as V3)] as V3[], LID)
    for (const x of [-5.6, 5.5]) box(m, [x, 5, TOP - 0.1], 0.7, 1.6, 1.5, 0, { mat: 'brick', tint: '#6f5144' })
    box(out.hit, [0.05, 5.4, 0], W, 10.8, TOP)
    return out
  },
})
const GLASS = {
  w: 1,
  h: 2.95,
  sill: 0,
  sashes: 1,
  transom: 0.75,
  bars: [1, 1] as [number, number],
  frame: '#e2e1db',
  fw: 0.08,
  deep: 0,
  arch: 0,
  room: 'shop' as const,
}
const plain = (fine: boolean) =>
  stoneWindow(
    { w: 1.05, h: 1.6, sashes: 2, transom: 0, bars: [1, 1], frame: '#e2e1db', fw: 0.07, deep: 0.14, room: 'home', surround: 0, trim: BACK },
    fine,
  )
