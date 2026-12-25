// Salzstraße 52. The survey calls the curved sunshade a canopy on posts. In the street
// it is an open stack of blades cantilevered off the glazed corner, clear underneath.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { DARK, GREY, ROOF, level, pane, side, shopfront, rectHole, type Rect } from './stadthaus-teile.ts'

const KLINKER: Paint = { mat: 'brick', tint: '#514e52' }
const CAP: Paint = { mat: 'metal', tint: '#898787' }
const BRONZE: Paint = { mat: 'metal', tint: '#483934' }
const OAK: Paint = { mat: 'wood', tint: '#924525' }
const EDGE: Paint = { mat: 'paint', tint: '#b2633e' }
const high: V2[] = [
  [121.1, 200],
  [132.54, 195.18],
  [135.28, 193.89],
  [137.01, 197.21],
  [141.55, 205.97],
  [140.64, 206.61],
  [127.9, 215.09],
]
const low: V2[] = [
  [127.9, 215.09],
  [140.64, 206.61],
  [141.48, 207.81],
  [128.42, 216.25],
]

// Use the actual ClTA outline through the bend. The lower blades run out one after
// another to give back the corner display. At distance keep the gaps between them.
function shade(out: Part, fine: boolean) {
  const bend: V2[] = [
    [143.52, 205.06],
    [143.67, 205.38],
    [143.8, 205.8],
    [143.86, 206.24],
    [143.82, 206.79],
    [143.68, 207.29],
    [143.49, 207.69],
    [143.23, 208.05],
    [142.86, 208.41],
    [141.06, 209.83],
  ]
  const path = fine ? bend : [bend[0], bend[3], bend[6], bend[8], bend[9]]
  const blade = (cut: number) => {
    const p = new Part(),
      t = fine ? 0.051 : 0.15
    const spine: V2[] = [[137.49 + 6.03 * cut, 196.4 + 8.66 * cut], ...path]
    sweep(
      p.m,
      spine,
      [
        [-0.54, 0],
        [-0.025, 0],
        [0, 0.013],
        [0, t],
        [-0.54, t],
        [-0.54, 0],
      ],
      0,
      OAK,
    )
    if (fine)
      sweep(
        p.m,
        spine,
        [
          [0.003, t - 0.012],
          [0.003, t],
        ],
        0,
        EDGE,
        false,
        false,
      )
    return p
  }
  const whole = blade(0)
  for (let i = 0; i < 32; i += fine ? 1 : 3) {
    const cut = Math.max(0, 1 - i / 12)
    out.put(cut ? blade(0.82 * cut ** 1.65) : whole, [0, 0, 3.69 + i * 0.268])
  }
  if (!fine) return
  // Back irons are behind the leading edges. Tie each to the curtain-wall grid.
  const brackets: [V2, V2, number][] = [
    [[137.05, 197.35], [137.7, 197.5], 10],
    [[137.96, 199.03], [138.99, 199.36], 6],
    [[138.87, 200.8], [140.28, 201.21], 4],
    [[139.78, 202.55], [141.58, 203.07], 2],
    [[140.69, 204.32], [142.87, 204.94], 0],
    [[141.55, 205.97], [143.4, 206.5], 0],
    [[141.29, 207.55], [142.35, 208.29], 0],
    [[140.01, 208.66], [141.16, 209.18], 0],
  ]
  for (const [a, b, start] of brackets) {
    const z = 3.71 + start * 0.268
    box(out.m, [...b, z], 0.057, 0.057, 12.02 - z, 0, BRONZE, true)
    for (let i = start; i <= 31; i += 6)
      tube(
        out.m,
        [
          [...a, 3.718 + i * 0.268],
          [...b, 3.718 + i * 0.268],
        ],
        0.036,
        6,
        BRONZE,
      )
  }
}

function curtain(out: Part, a: V2, b: V2, n: number, fine: boolean) {
  const { f, L } = side(a, b),
    m = out.m
  f.block(m, 0, -0.5, L, 0.11, -0.1, 0.015, GREY)
  const levels = [0.11, 2.52, 3.54, 6.91, 10.38, 13.8, 17.4]
  for (let i = 0; i < n; i++) {
    const u = (L * i) / n,
      v = (L * (i + 1)) / n
    for (let j = 0; j < levels.length - 1; j++) {
      const lo = levels[j],
        hi = levels[j + 1]
      if (fine && j < 2 && n > 1) {
        out.clear.face([f.at(u, lo), f.at(v, lo), f.at(v, hi), f.at(u, hi)], 'plain')
        continue
      }
      out.panes.add(f, u, lo, v, hi, 0, pane(j < 2 ? 'shop' : j < 4 ? 'hall' : 'office', '#514944', { fw: 0.022 }), 0.071 * i + 0.12 * j)
    }
  }
  for (const z of levels) f.block(m, 0, z - 0.032, L, z + 0.032, -0.04, 0.074, BRONZE)
  for (let i = 0; i <= n; i++) {
    const u = (L * i) / n
    f.block(m, u - 0.038, 0.02, u + 0.038, 17.5, -0.05, 0.12, BRONZE)
    if (fine) f.panel(m, u - 0.025, 0.1, u + 0.025, 17.46, 0.125, CAP)
  }
  if (!fine) return
  if (n > 1) {
    const white: Paint = { mat: 'plaster', tint: '#e2d9bf' },
      timber: Paint = { mat: 'wood', tint: '#735340' }
    f.block(m, 0, 0, L, 0.14, -1.34, 0.01, white)
    f.block(m, 0, 3.35, L, 3.57, -1.34, 0.02, white)
    f.panel(m, 0, 0.1, L, 3.38, -1.34, white)
    for (const u of [0, L - 0.06]) f.block(m, u, 0, u + 0.06, 3.38, -1.35, -0.02, BRONZE)
    // The corner shop has a display on two levels and a pair of taller doors.
    // Backlit panels replace the seasonal advertisements in the old photograph.
    const shelf = new Part()
    box(shelf.m, [0, 0.64, 0.16], 1.61, 0.74, 0.36, 0, white)
    for (const z of [0.54, 1.05]) {
      box(shelf.m, [0, 0.63, z], 1.64, 0.72, 0.045, 0, timber, true)
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.37
        const leather: Paint = { mat: 'paint', tint: ['#634732', '#ab7544', '#3e3532', '#915039'][i] }
        for (const y of [0.53, 0.71]) {
          box(shelf.m, [x, y, z + 0.055], 0.29, 0.115, 0.027, 0, DARK)
          box(shelf.m, [x, y, z + 0.082], 0.28, 0.108, 0.061, 0, leather)
          box(shelf.m, [x + 0.06, y, z + 0.143], 0.146, 0.107, 0.049, 0, leather)
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * L) / n
      if (n === 5 && (i === 2 || i === 3)) {
        const w = (0.5 * L) / n
        f.panel(m, u - w, 0.12, u + w, 2.52, -1.32, DARK)
        for (const h of [0.31, 1.03, 1.78, 2.31]) f.block(m, u - w, h, u + w, h + 0.05, -1.26, -1, timber)
      } else {
        out.on(f, shelf, u, 0)
        f.block(m, u - 0.64, 1.32, u + 0.64, 2.45, -1.31, -1.19, i % 2 ? timber : { mat: 'paint', tint: '#9e4234' })
        for (const x of [u - 0.57, u + 0.57]) f.block(m, x - 0.016, 2.44, x + 0.016, 3.37, -1.28, -1.24, BRONZE)
      }
      f.block(m, u - 0.56, 3.28, u + 0.56, 3.36, -0.56, -0.44, white)
    }
  }
  // Two doors in the otherwise flush storefront. The return is only one light wide.
  if (n >= 4) {
    const u = (L * 3) / n
    for (const dir of [-1, 1]) {
      const x = u + dir * 0.17
      tube(m, [f.at(x, 0.84, 0.04), f.at(x, 0.84, 0.18), f.at(x, 1.56, 0.18), f.at(x, 1.56, 0.04)], 0.021, 8, CAP)
    }
    out.signs.push({
      at: f.at(u, 2.99, 0.16),
      bearing: (Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI,
      kind: 'letters',
      text: 'FALKENHOF',
      fg: '#e3ded2',
      w: 2.55,
      h: 0.37,
    })
  }
}

function street(out: Part, fine: boolean) {
  const { f, L } = side(low[2], low[3]),
    m = out.m,
    openings: Rect[] = [[1.76, 0.11, L - 0.48, 3.7]]
  // Unbroken masonry over the sign, a ribbon and then individual paired lights.
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 4; i++) {
      const u = 1.48 + i * 3.48,
        z = 7.15 + row * 3.51
      openings.push([u, z, u + (row ? 2.45 : 3.26), z + 1.59])
    }
  m.face(
    rectHole(f, [0, -0.55, L, 14.26]).reverse(),
    KLINKER,
    openings.map(q => rectHole(f, q)),
  )
  for (const [i, [a, b, c, d]] of openings.entries()) {
    const depth = i ? 0.24 : 0.36
    for (const [l, r] of [
      [a - 0.045, a],
      [c, c + 0.045],
    ])
      f.block(m, l, b, r, d, -depth, 0.01, KLINKER)
    f.block(m, a, b - 0.04, c, b, -depth, 0.054, GREY)
    f.block(m, a, d, c, d + 0.04, -depth, 0.015, KLINKER)
    if (!i) {
      out.on(f, shopfront(c - a, d - b, 8, fine, 0.23, 1, 'dark'), a, b, -depth)
      f.block(m, a, 3.18, c, 3.7, -0.23, -0.025, { mat: 'paint', tint: '#ded9ca' })
      out.signs.push({
        at: f.at(4.85, 4.02, 0.08),
        bearing: (Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI,
        kind: 'letters',
        text: 'FALKENHOF',
        fg: '#e0d9c6',
        w: 2.95,
        h: 0.42,
      })
    } else {
      out.panes.add(f, a, b, c, d, -depth, pane('office', '#28282a', { sashes: i > 4 ? 2 : 3, fw: 0.068 }), i * 0.172)
      if (fine) out.stain('sill', f, a, b - 0.49, c, b - 0.03, 0.55)
    }
  }
  if (fine) {
    f.block(m, 0.29, 1.34, 1.23, 2.49, -0.01, 0.035, DARK)
    for (let i = 0; i < 4; i++) f.block(m, 0.31, 1.38 + i * 0.28, 1.21, 1.62 + i * 0.28, 0.032, 0.06, CAP)
    out.signs.push({
      at: f.at(0.78, 2.34, 0.073),
      bearing: (Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI,
      kind: 'number',
      text: '52',
      w: 0.28,
      h: 0.2,
    })
  }
}

export default landmark({
  title: 'Salzstraße 52, Ecke Heinrich-Brüning-Straße',
  sources: [
    'Geobasis NRW LoD2, DOP and DOM1. ClTA for the blade ends and outside curve.',
    'https://commons.wikimedia.org/wiki/File:Münster,_Germany_-_panoramio_(26).jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Gebäude_Ecke_Salzstraße-Heinrich-Brüning-Straße_--_2022_--_0876.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Gebäude_Ecke_Salzstraße-Heinrich-Brüning-Straße_--_2022_--_4235.jpg',
  ],
  at: [136, 204],
  bearing: 180,
  z: 61.56,
  build({ fine }) {
    const out = new Part(),
      p = new Part()
    for (const [ring, z] of [
      [high, 17.46],
      [low, 14.26],
    ] as const) {
      prism(
        p.hit,
        ring === low
          ? [
              [127.9, 215.09],
              [140.64, 206.61],
              [141.48, 207.81],
              [140, 208.77],
              [139.8, 208.47],
              [129.03, 215.45],
              [129.23, 215.73],
              [128.42, 216.25],
            ]
          : ring,
        -0.65,
        z,
      )
      p.m.face(level(ring, z), ROOF)
      sweep(
        p.m,
        ring,
        [
          [0, -0.11],
          [0.06, -0.07],
          [0.06, 0.04],
          [-0.2, 0.04],
          [-0.2, -0.01],
        ],
        z,
        CAP,
        true,
      )
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length],
          { f, L } = side(a, b)
        if (ring === high) {
          if (i === 2 || i === 3 || i === 4) {
            curtain(p, a, b, [0, 0, 2, 5, 1][i], fine)
            continue
          }
          if (i === 5) {
            f.panel(p.m, 0, 14.26, L, z, 0, KLINKER)
            continue
          }
        } else if (i === 0 || i === 2) continue
        f.panel(p.m, 0, -0.65, L, z, 0, KLINKER)
      }
    }
    street(p, fine)
    shade(p, fine)
    return out.put(p, [-136, -204, 0])
  },
})
