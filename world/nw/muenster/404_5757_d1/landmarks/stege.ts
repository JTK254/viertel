// The harbour in front of the Aaseeterrassen: quay edge, wooden decks with their tables, three jetties, pedal boats, dinghies and the hut of the
// boat hire. Outlines are read from the aerial picture, heights from the surface model.
// Coordinates are those of the block, heights are above the sea. The lake lies at 54.09.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, sweep, tube } from '../../../../../kit/shapes.ts'
import { bar, DARK, deck, far, PLANK, plank, STEEL, stele, table } from './bauteile.ts'

const LAKE = 54.09,
  WOOD = 54.66,
  JETTY = 54.55,
  STONE: Paint = { mat: 'stone', tint: '#8f877b' },
  GRATE: Paint = { mat: 'metal', tint: '#5f686b' },
  EDGE: Paint = { mat: 'metal', tint: '#8f9695' }

/** A hull: the bow points to +y, the middle lies at the origin and the water at z = 0. */
function hull(p: Part, long: number, wide: number, high: number, fine: boolean, side: Paint, rim: Paint, inside: Paint, open: boolean) {
  const n = fine ? 9 : 4,
    half = (t: number) =>
      (wide / 2) *
      (t < 0.55 ? 0.8 + 0.2 * Math.sin((t / 0.55) * (Math.PI / 2)) : Math.max(0.02, Math.cos(((t - 0.55) / 0.45) * (Math.PI / 2)) ** 0.75)),
    up = (t: number) => high * (0.9 + 0.22 * t * t),
    at = (t: number, k: number, z: number): V3 => [half(t) * k, (t - 0.5) * long, z]
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n]
    for (const s of [1, -1]) {
      const turn = (r: V3[]) => (s > 0 ? r : r.reverse())
      p.m.face(turn([at(a, s * 0.72, -0.2), at(b, s * 0.72, -0.2), at(b, s, up(b) * 0.85), at(a, s, up(a) * 0.85)]), side)
      p.m.face(turn([at(a, s, up(a) * 0.85), at(b, s, up(b) * 0.85), at(b, s, up(b)), at(a, s, up(a))]), rim)
      if (open && b < 0.75) {
        p.m.face(turn([at(a, s, up(a)), at(b, s, up(b)), at(b, s * 0.72, up(b)), at(a, s * 0.72, up(a))]), rim)
        p.m.face(turn([at(b, s * 0.72, up(b)), at(b, s * 0.6, 0.12), at(a, s * 0.6, 0.12), at(a, s * 0.72, up(a))]).reverse(), inside)
      }
    }
    if (open && b < 0.75) p.m.face([at(a, -0.6, 0.12), at(a, 0.6, 0.12), at(b, 0.6, 0.12), at(b, -0.6, 0.12)], inside)
    else p.m.face([at(a, -1, up(a)), at(a, 1, up(a)), at(b, 1, up(b)), at(b, -1, up(b))], rim)
  }
  p.m.face([at(0, -0.72, -0.2), at(0, 0.72, -0.2), at(0, 1, up(0)), at(0, -1, up(0))], side)
  box(p.hit, [0, 0, -0.2], wide * 0.8, long * 0.85, high + 0.2)
}

/** A sailing dinghy with mast, stays and the boom under its blue cover. */
function dinghy(fine: boolean, covered: boolean) {
  const p = new Part(),
    white: Paint = { mat: 'lacquer', tint: '#c9c8c2' }
  hull(p, 5, 1.95, 0.62, fine, { mat: 'lacquer', tint: '#1b2a4b' }, white, { mat: 'paint', tint: '#a9aaa6' }, !covered)
  const foot: V3 = [0, 0.75, 0.5]
  tube(p.m, [foot, [0, 0.72, 7.2]], fine ? 0.045 : 0.05, fine ? 7 : 3, { mat: 'metal', tint: '#aeb2b3' })
  if (fine) {
    for (const q of [
      [0.85, 0.5, 0.62],
      [-0.85, 0.5, 0.62],
      [0, 2.4, 0.68],
    ] as V3[])
      tube(p.m, [q, [0, 0.72, 6.2]], 0.008, 3, STEEL)
    lathe(p.m, [0, 0, 0], [[0, 0]], 3)
  }
  const boom: Paint = { mat: 'plaster', tint: '#2a56a0' }
  bar(p.m, [0, 0.8, 1.28], [0, -1.9, 1.2], 0.24, fine ? 0.34 : 0.4, boom)
  if (fine) {
    p.m.face(
      [
        [0.12, -1.9, 1.54],
        [-0.12, -1.9, 1.54],
        [-0.12, -1.9, 1.2],
        [0.12, -1.9, 1.2],
      ],
      boom,
    )
    if (!covered) for (const y of [-1.3, 0.1]) box(p.m, [0, y, 0.38], 1.3, 0.26, 0.04, 0, { mat: 'wood', tint: '#7d6247' }, true)
  }
  return p
}

/** A pedal boat: two floats, four seats back to back and a small wheel. */
function pedalo(tint: string, fine: boolean) {
  const p = new Part(),
    white: Paint = { mat: 'lacquer', tint: '#bfc4c4' },
    skin: Paint = { mat: 'lacquer', tint }
  for (const x of [-0.52, 0.52]) {
    box(p.m, [x, -0.1, -0.15], 0.5, 3.2, 0.5, 0, white)
    p.m.face(
      [
        [x - 0.2, 2, 0.3],
        [x + 0.2, 2, 0.3],
        [x + 0.25, 1.5, -0.15],
        [x - 0.25, 1.5, -0.15],
      ],
      white,
    )
    p.m.face(
      [
        [x - 0.25, 1.5, 0.35],
        [x + 0.25, 1.5, 0.35],
        [x + 0.2, 2, 0.3],
        [x - 0.2, 2, 0.3],
      ] as V3[],
      white,
    )
  }
  box(p.m, [0, 0, 0.3], 1.5, 3.1, 0.1, 0, skin, true)
  box(p.m, [0, 1.25, 0.4], 1.45, 0.5, 0.35, 0, skin)
  if (fine)
    for (const x of [-0.36, 0.36]) {
      box(p.m, [x, 0.05, 0.4], 0.58, 0.55, 0.22, 0, skin)
      box(p.m, [x, -0.22, 0.62], 0.58, 0.1, 0.5, 0, skin)
      box(p.m, [x, -0.65, 0.4], 0.58, 0.55, 0.22, 0, skin)
      box(p.m, [x, -1.5, 0.4], 0.5, 0.12, 0.3, 0, skin)
      box(p.m, [x, 0.75, 0.42], 0.3, 0.12, 0.2, 0, DARK)
    }
  else box(p.m, [0, -0.2, 0.4], 1.3, 0.6, 0.6, 0, skin)
  box(p.hit, [0, 0, -0.1], 1.5, 3.4, 1)
  return p
}

export default landmark({
  title: 'Bootshafen am Aasee',
  sources: [
    'Geobasis NRW: DOP (outlines, boats, tables) and DOM (heights), dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Boote_am_Aasee_--_2016_--_2375.jpg (Dietmar Rabich, CC BY-SA 4.0): dinghies, covers, planks',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Restaurant_-A2_am_See-_--_2016_--_2369.jpg (Dietmar Rabich, CC BY-SA 4.0): hut, upturned dinghies, pedal boats',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Aasee,_Restaurants_--_2019_--_3464-8.jpg (Dietmar Rabich, CC BY-SA 4.0): lamp with its opal cylinder',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      { m, hit } = out

    // ---- the quay's edge. Its outline follows the shore of the survey, whose ground would run down to the water in a slope
    const quay: V3[] = [
      [15, 233.6, 54.8],
      [30, 229.6, 54.84],
      [44, 225.75, 54.86],
      [82.3, 216.7, 54.86],
      [104, 210.8, 54.86],
      [113.55, 208.2, 54.86],
      [113.5, 209.95, 54.86],
      [117.45, 210.25, 54.84],
      [121.75, 211.75, 54.82],
      [125.5, 213.95, 54.8],
    ]
    const kerb: V2[] = [
      [0.12, -1.5],
      [0.12, 0],
      [-0.55, 0],
      [-0.55, -0.3],
    ]
    sweep(m, quay, kerb, 0, STONE)
    sweep(hit, quay, kerb, 0)

    // ---- decks on piles and floats
    const boards: Paint = PLANK,
      side: Paint = { mat: 'wood', tint: '#4d453c' },
      big: V2[] = [
        [41.3, 217.35],
        [47, 216],
        [58.2, 213.4],
        [81.6, 208],
        [82.5, 216.95],
        [44, 226],
        [42.2, 226.4],
      ]
    deck(out, big, 53.6, WOOD, boards, side)
    deck(
      out,
      [
        [52.8, 193.2],
        [62.4, 190.7],
        [66.6, 208.9],
        [57, 211.2],
      ],
      53.7,
      WOOD - 0.02,
      { ...(boards as object), mat: 'wood', turn: true } as Paint,
      side,
    )
    for (const [a, b] of [
      [
        [57.7, 211],
        [58.3, 213.6],
      ],
      [
        [65.9, 209],
        [66.5, 211.7],
      ],
    ] as [V2, V2][])
      deck(out, plank(a, b, 1.3), 54.2, WOOD - 0.01, GRATE, EDGE)

    // ---- jetties: grey gratings between light steel edges, a crossbar at their end
    const jetty = (a: V2, b: V2, end: number, deep: number) => {
      const l = far(a, b),
        x = (b[0] - a[0]) / l,
        y = (b[1] - a[1]) / l,
        c: V2 = [b[0] + (x * deep) / 2, b[1] + (y * deep) / 2]
      deck(out, plank(a, b, 1.4), 54.1, JETTY, GRATE, EDGE)
      deck(
        out,
        plank([c[0] + (y * end) / 2, c[1] - (x * end) / 2], [c[0] - (y * end) / 2, c[1] + (x * end) / 2], deep),
        54,
        JETTY + 0.01,
        GRATE,
        EDGE,
      )
      if (!fine) return
      for (const s of [-0.66, 0.66])
        bar(m, [a[0] + y * s, a[1] - x * s, JETTY - 0.02], [b[0] + y * s, b[1] - x * s, JETTY - 0.02], 0.09, 0.05, EDGE)
      for (let d = 0; d < l; d += 6)
        for (const s of [-0.8, 0.8])
          lathe(
            m,
            [a[0] + x * d + y * s, a[1] + y * d - x * s, 53],
            [
              [0.07, 0],
              [0.07, 2],
              [0, 2.02],
            ],
            8,
            STEEL,
          )
    }
    jetty([41.4, 217.5], [35.4, 188.6], 5, 1.3)
    jetty([80.2, 208.3], [74, 179.6], 5, 1.5)
    jetty([103.1, 205.3], [97.8, 175.4], 6.2, 2.2)
    deck(
      out,
      [
        [103, 205.2],
        [108.4, 204.1],
        [109.6, 209.7],
        [104.2, 211.1],
      ],
      53.7,
      WOOD,
      boards,
      side,
    )

    // ---- boats, in the places of the aerial picture. Angles are those of the bow, counter-clockwise from north
    const covered = dinghy(fine, true),
      sail = dinghy(fine, false),
      put = (part: Part, x: number, y: number, degrees: number, i: number) =>
        out.put(part, [x, y, LAKE + (i % 3) * 0.015], ((degrees + ((i * 37) % 5) - 2) * Math.PI) / 180),
      blue = pedalo('#4a93b5', fine),
      teal = pedalo('#3a917d', fine),
      navy = pedalo('#33507f', fine)
    ;[
      [85.3, 211, 0],
      [88.2, 210.5, -4],
      [91.3, 209.6, -16],
      [93.3, 209.2, -12],
      [95.8, 208.6, -8],
      [98.2, 207.8, -18],
    ].forEach(([x, y, a], i) => put(covered, x, y, a, i))
    for (let i = 0; i < 5; i++) put(sail, 82 - i * 0.45, 201 - i * 1.87, 78 + i * 2, i)
    for (let i = 0; i < 9; i++) put(sail, 106.6 - i * 0.38, 203.5 - i * 1.84, 78 + (i > 6 ? 8 : 0), i)
    for (let i = 0; i < 6; i++) put(sail, 98.2 - i * 0.37, 194.8 - i * 1.82, -98 - i, i)
    put(sail, 100.5, 198.5, 180, 3)
    for (let i = 0; i < 15; i++) {
      const y = 207.3 - i * 1.79
      put(i < 7 ? blue : i < 13 ? teal : navy, 76.2 - i * 0.36, y, -102, i)
    }

    // ---- a planted raft for the birds, moored in the north-east
    deck(
      out,
      [
        [212.6, 183.6],
        [221.2, 181.8],
        [222.2, 186.7],
        [213.6, 188.5],
      ],
      53.9,
      54.4,
      { mat: 'soil', tint: '#4d4334' },
      side,
    )
    if (fine)
      for (let i = 0; i < 26; i++) {
        const u = ((i * 7) % 13) / 13,
          v = i % 2 ? 0.85 : 0.15
        box(m, [213.3 + u * 7.7 + v, 184.1 - u * 1.6 + v * 3.7, 54.35], 0.5, 0.35, 0.35 + ((i * 5) % 7) * 0.05, i, {
          mat: 'foliage',
          tint: '#6b6238',
        })
      }

    // ---- lamps
    const lamp = stele(fine)
    for (const [x, y] of [
      [54.4, 218.2],
      [62, 216.6],
      [69.7, 214.8],
      [77.5, 213],
    ])
      out.put(lamp, [x, y, WOOD])
    out.put(lamp, [107.9, 212.3, 54.8])

    // ---- the hut of the boat hire on its float
    const raft: V2[] = [
      [37, 217.6],
      [40.9, 216.7],
      [42, 221.4],
      [38.1, 222.3],
    ]
    deck(out, raft, 53.7, WOOD - 0.04, boards, side)
    const hutTurn = -0.23,
      brown: Paint = { mat: 'wood', tint: '#5a4334', turn: true }
    box(m, [39.5, 219.6, WOOD - 0.04], 3, 3.4, 2.45, hutTurn, brown)
    box(m, [39.5, 219.6, WOOD + 2.41], 3.3, 3.7, 0.12, hutTurn, DARK, true)
    box(hit, [39.5, 219.6, WOOD - 0.04], 3, 3.4, 2.5, hutTurn)
    if (!fine) return out
    const c = Math.cos(hutTurn),
      s = Math.sin(hutTurn),
      hut = (x: number, y: number, z: number): V3 => [39.5 + x * c - y * s, 219.6 + x * s + y * c, WOOD + z]
    box(m, hut(0.6, 1.71, 0), 0.9, 0.04, 2.05, hutTurn, { mat: 'wood', tint: '#463429' })
    box(m, hut(-0.7, 1.71, 1), 1.1, 0.05, 0.9, hutTurn, { mat: 'metal', tint: '#2b3138' })
    box(m, hut(1.51, 0.2, 1), 0.05, 1.3, 0.85, hutTurn, { mat: 'metal', tint: '#2b3138' })

    // ---- upturned dinghies on the edge, canoes beside the hut
    const upturned = new Part(),
      canoe = new Part()
    {
      const n = 7,
        half = (t: number) => 0.46 * Math.max(0.03, Math.sin(Math.PI * Math.min(1, 0.32 + t * 0.68)) ** 0.7)
      for (let i = 0; i < n; i++) {
        const [a, b] = [i / n, (i + 1) / n],
          at = (t: number, k: number, z: number): V3 => [half(t) * k, 1.3 - t * 2.6, z]
        for (const q of [1, -1]) {
          const turn = (r: V3[]) => (q > 0 ? r.reverse() : r)
          upturned.m.face(turn([at(a, q, 0.04), at(b, q, 0.04), at(b, q * 0.7, 0.4), at(a, q * 0.7, 0.42)]), {
            mat: 'lacquer',
            tint: '#c4c4be',
          })
          upturned.m.face(turn([at(a, q * 0.7, 0.42), at(b, q * 0.7, 0.4), at(b, 0, 0.48), at(a, 0, 0.5)]), {
            mat: 'lacquer',
            tint: '#c4c4be',
          })
          canoe.m.face(turn([at(a, q * 0.35, -0.1), at(b, q * 0.35, -0.1), at(b, q * 0.62, 0.28), at(a, q * 0.62, 0.28)]), {
            mat: 'lacquer',
            tint: '#23529b',
          })
        }
        canoe.m.face([at(b, -0.62, 0.28), at(b, 0.62, 0.28), at(a, 0.62, 0.28), at(a, -0.62, 0.28)], {
          mat: 'lacquer',
          tint: i > 1 && i < 5 ? '#1b2a45' : '#2f63ad',
        })
      }
      upturned.m.face(
        [
          [-0.3, 1.3, 0.42],
          [0.3, 1.3, 0.42],
          [0.42, 1.3, 0.04],
          [-0.42, 1.3, 0.04],
        ],
        { mat: 'lacquer', tint: '#aeaea8' },
      )
      box(upturned.hit, [0, 0, 0], 1, 2.4, 0.45)
    }
    for (let i = 0; i < 8; i++) out.put(upturned, [22.7 + i * 1.03, 230.35 - i * 0.25, 54.78], -0.2)
    ;[
      [36.8, 223.2, -58],
      [38, 222.9, -48],
      [39.2, 223, -40],
      [40.3, 223.1, -32],
      [41.2, 223.4, -25],
    ].forEach(([x, y, a], i) => {
      if (i < 4) put(canoe, x, y, a, i)
    })

    // ---- tables on the decks, low boxes with hedge plants along the edge
    const brown1 = table('#8a5638', '#4b413b'),
      dark1 = table('#565a5c', '#3d4144')
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 13; i++) {
        const x = 48.6 + i * 2.5 + (row % 2) * 0.9,
          y = 223.6 - (x - 48.6) * 0.235 - row * 2.15
        if (x > 80 || (Math.abs(x - 62) < 1.1 && row === 1) || (i * 5 + row * 3) % 11 === 0) continue
        out.put(brown1, [x, y, WOOD], -0.23 + ((i * 3 + row) % 4) * 0.05)
      }
    for (let row = 0; row < 7; row++)
      for (let i = 0; i < 4; i++)
        out.put((row + i) % 3 ? dark1 : brown1, [58.2 + i * 2.15 - row * 0.58, 207.8 - row * 2.35 - i * 0.5, WOOD - 0.02], -0.23)
    for (const [x, y, w] of [[45.4, 224.9, 2.6]]) {
      box(m, [x, y, WOOD], w, 0.95, 0.62, -0.23, { mat: 'concrete', tint: '#8e8c86' })
      box(hit, [x, y, WOOD], w, 0.95, 0.62, -0.23)
    }
    for (const [x, y] of [
      [48.4, 216.3],
      [53.5, 215.1],
      [70, 211.3],
      [75.5, 210],
    ]) {
      box(m, [x, y, WOOD], 2.6, 0.45, 0.62, -0.23, { mat: 'wood', tint: '#94613c' })
      box(m, [x, y, WOOD + 0.6], 2.4, 0.34, 0.3, -0.23, 'foliage')
      box(hit, [x, y, WOOD], 2.6, 0.45, 0.9, -0.23)
    }
    return out
  },
})
