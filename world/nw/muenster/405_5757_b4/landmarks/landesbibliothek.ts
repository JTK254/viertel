import type { WindowLook } from '../../../../../kit/types.ts'
import { deck } from './ulb-deck.ts'
import { lobby } from './ulb-halle.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube, lathe, random } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick-fine', tint: '#995641' },
  rim: Paint = { mat: 'metal', tint: '#9c9b95' },
  dark: Paint = { mat: 'paint', tint: '#39393b' },
  shadow: Paint = { mat: 'paint', tint: '#344146' },
  gravel: Paint = { mat: 'roof-flat', tint: '#877d70' },
  membrane: Paint = { mat: 'roof-flat', tint: '#d2d0c4' }

function block(
  p: Part,
  x: number,
  y: number,
  X: number,
  Y: number,
  z: number,
  Z: number,
  a: Paint = brick,
  roof: Paint = gravel,
  hit = true,
) {
  const ring: V2[] = [
    [x, y],
    [X, y],
    [X, Y],
    [x, Y],
  ]
  prism(p.m, ring, z, Z, a, roof)
  if (hit) prism(p.hit, ring, z, Z)
}

// The reading rooms have continuous ribbons. The smaller lights above the darker glass
// are separate frames. The blinds have a case and a weighted bottom bar.
const windowSpec: WindowLook = {
  w: 1.55,
  h: 2.08,
  fw: 0.048,
  sashes: 1,
  sill: 0,
  frame: '#3a3b3e',
  bars: [1, 1],
  arch: 0,
  deep: 0.14,
  room: 'office',
  transom: 0.72,
}
const face = new Face([0, 0, 0], [0, -1, 0])
function ribbon(p: Part, f: Face, w: number, n: number, sills: number[], fine: boolean, seed: number) {
  const m = p.m,
    d = (w - 0.58) / n,
    r = random(seed)
  const parts = [0, 0.44, 1.04, 1.78].map(h => {
    const b = new Part(),
      m = b.m
    face.block(m, -0.028, 0, 0.028, 2.18, -0.045, 0.158, dark)
    face.block(m, -0.014, 0, 0.014, 2.18, 0.154, 0.172, rim)
    face.block(m, 0, 1.48, d, 1.53, 0.014, 0.101, dark)
    if (h) {
      face.block(m, 0.042, 2.09 - h, d - 0.042, 2.1, 0.059, 0.079, { mat: 'metal', tint: '#a7a5a1' })
      for (let z = 2.06; z > 2.12 - h; z -= 0.063) face.panel(m, 0.042, z, d - 0.042, z + 0.016, 0.083, { mat: 'paint', tint: '#656569' })
      face.block(m, 0.031, 2.06 - h, d - 0.031, 2.1 - h, 0.045, 0.112, rim)
    }
    return b
  })
  for (const z of sills) {
    if (!fine) {
      f.panel(m, 0.27, z, w - 0.27, z + 2.08, 0.035, shadow)
      f.panel(m, 0, z + 2.08, w, z + 2.24, 0.036, rim)
      for (let i = 1; i < n; i += 2) f.panel(m, 0.25 + d * i, z, 0.32 + d * i, z + 2.08, 0.055, dark)
      continue
    }
    f.block(m, 0.23, z - 0.103, w - 0.23, z, -0.022, 0.19, dark)
    f.block(m, 0.22, z - 0.044, w - 0.22, z + 0.004, 0.046, 0.243, rim)
    f.block(m, 0, z + 2.08, w, z + 2.29, -0.02, 0.216, rim)
    f.block(m, 0, z + 2.02, w, z + 2.08, 0.03, 0.19, dark)
    f.block(m, w - 0.32, z, w - 0.26, z + 2.08, 0, 0.16, dark)
    p.stain('ledge', f, 0.25, z - 0.78, w - 0.25, z - 0.11, 0.47)
    for (let i = 0; i < n; i++) {
      const a = 0.29 + d * i
      p.panes.add(f, a, z, a + d, z + 2.08, 0.022, windowSpec, r())
      p.on(f, parts[r.pick([0, 0, 0, 0, 0, 1, 1, 2, 3])], a, z)
      f.panel(m, a, z + 2.085, a + 0.016, z + 2.283, 0.22, dark)
    }
  }
}

function fins(p: Part, f: Face, w: number, n: number, fine: boolean) {
  const m = p.m,
    d = w / n
  if (!fine) {
    f.panel(m, 0, 0.12, w, 6.85, 0.03, shadow)
    for (let i = 0; i <= n; i++) f.panel(m, d * i - 0.18, 0, d * i + 0.18, 7.1, 0.055, brick)
    return
  }
  const blade = new Part(),
    r = random(n)
  face.block(blade.m, -0.184, -0.04, 0.184, 7.07, -0.04, 0.47, brick)
  face.block(blade.m, -0.186, -0.085, 0.186, 0.067, -0.05, 0.482, rim)
  face.block(blade.m, 0.18, 0.01, d - 0.18, 0.105, 0, 0.28, dark)
  face.block(blade.m, 0.18, 3.21, d - 0.18, 3.6, 0.01, 0.155, dark)
  face.block(blade.m, 0.18, 6.82, d - 0.18, 7.11, 0.01, 0.15, dark)
  for (const z of [2.28, 5.86]) face.block(blade.m, 0.18, z, d - 0.18, z + 0.074, 0.013, 0.149, dark)
  for (let i = 0; i < n; i++) {
    const u = i * d
    p.on(f, blade, u, 0)
    for (const z of [0.08, 3.57])
      p.panes.add(f, u + 0.165, z, u + d - 0.165, z + 3.26, 0.025, { ...windowSpec, room: 'hall', transom: 0.69 }, r())
  }
  f.block(m, w - 0.185, -0.04, w + 0.184, 7.07, 0, 0.47, brick)
  f.block(m, -0.18, 7.055, w + 0.18, 7.18, -0.04, 0.52, rim)
}

function roof(p: Part, x: number, y: number, X: number, Y: number, z: number, fine: boolean) {
  const m = p.m
  for (const [x0, y0, dx, dy] of [
    [x, (y + Y) / 2, 0.155, Y - y],
    [X, (y + Y) / 2, 0.155, Y - y],
    [(x + X) / 2, y, X - x + 0.15, 0.155],
    [(x + X) / 2, Y, X - x + 0.15, 0.155],
  ]) {
    box(m, [x0, y0, z - 0.17], dx, dy, 0.214, 0, rim)
    if (fine) box(m, [x0, y0, z + 0.04], dx + 0.07, dy + 0.07, 0.05, 0, dark, true)
  }
}

function pipes(p: Part, f: Face, us: number[], z: number, low: number) {
  for (const u of us) {
    tube(p.m, [f.at(u, low, 0.1), f.at(u, low + 0.25, 0.26), f.at(u, z - 0.19, 0.26), f.at(u, z - 0.1, 0.022)], 0.066, 9, rim, true)
    for (let h = z - 0.6; h > low; h -= 2.55) f.block(p.m, u - 0.084, h, u + 0.084, h + 0.049, 0, 0.338, dark)
    p.stain('damp', f, u - 0.22, low, u + 0.22, low + 1.55, 0.7)
  }
}

function plant(p: Part, fine: boolean) {
  const m = p.m
  // The white roof is divided into narrow runs across the short span.
  for (let y = -26; y < 22; y += 2.04) {
    box(m, [32.7, y, 15.125], 21.86, 0.024, 0.022, 0, { mat: 'metal', tint: '#a8a69e' })
  }
  for (const [x, y] of [
    [29.2, -19.2],
    [32.9, -18.7],
    [29.2, 17.4],
    [32.9, 17.8],
  ]) {
    box(m, [x, y, 15.13], 1.29, 1.42, 0.33, 0, rim)
    box(m, [x, y, 15.46], 1.15, 1.27, 0.086, 0, membrane)
  }
  for (const [x, y] of [
    [30.5, -18.2],
    [31.1, 17.4],
  ]) {
    box(m, [x, y, 15.13], 2.42, 0.32, 0.88, 0, rim)
    if (fine) for (let i = 0; i < 5; i++) box(m, [x, y - 0.16, 15.24 + i * 0.137], 2.26, 0.051, 0.056, 0, dark)
  }
  // Paired groups of six fans and louvred ductwork above the west end.
  for (const x of [1.25, 15.4]) box(m, [x, 40, 10.82], 0.86, 23, 1.06, 0, rim)
  for (const y of [28.85, 51.25]) box(m, [8.34, y, 10.82], 13.45, 0.84, 1.07, 0, rim)
  for (const y of [33.7, 47]) {
    box(m, [7.8, y, 10.82], 9.5, 3.18, 1.57, 0, rim)
    if (fine)
      for (let i = 0; i < 13; i++) for (const s of [-1, 1]) box(m, [7.8, y + s * 1.6, 11.02 + i * 0.096], 9.15, 0.048, 0.045, 0, dark)
  }
  for (const y of [37.8, 43.07]) {
    box(m, [8.4, y, 10.82], 4.78, 3.35, 1.76, 0, membrane)
    if (!fine) continue
    for (const i of [-1, 0, 1])
      for (const j of [-1, 1]) {
        const at: V3 = [8.4 + i * 1.47, y + j * 0.77, 12.58]
        lathe(
          m,
          at,
          [
            [0.68, 0],
            [0.68, 0.105],
            [0.59, 0.105],
            [0.59, 0.044],
          ],
          16,
          rim,
        )
        lathe(
          m,
          at,
          [
            [0.6, 0],
            [0.6, 0.042],
            [0, 0.042],
          ],
          16,
          dark,
        )
        for (let k = 0; k < 4; k++) box(m, [at[0], at[1], 12.64], 1.16, 0.031, 0.04, (k * Math.PI) / 4, rim)
      }
  }
}

function wings(p: Part, fine: boolean) {
  // LoD2 rolls the tall white roof and lower garden terrace into one volume.
  // The DOM1 break lines move the end wall from u=49.68 to 43.70 and the back from v=5.35 to 22.2.
  block(p, 21.68, -27.03, 43.7, 22.2, -4, 15.13, brick, membrane)
  const west = new Face([21.68, 22.2, 0], [-1, 0, 0]),
    east = new Face([43.7, -27.03, 0], [1, 0, 0])
  ribbon(p, west, 49.23, 31, [8.78, 12.33], fine, 32)
  ribbon(p, new Face([21.68, 4.06, 0], [-1, 0, 0]), 25.8, 16, [1.09, 4.96], fine, 20)
  ribbon(p, east, 49.23, 31, [8.78, 12.33], fine, 23)
  ribbon(p, east, 32.36, 20, [1.09, 4.96], fine, 14)
  ribbon(p, new Face([21.68, -27.03, 0], [0, -1, 0]), 22.02, 14, [1.09, 4.96, 8.78, 12.33], fine, 11)
  ribbon(p, new Face([43.7, 22.2, 0], [0, 1, 0]), 22.02, 14, [8.78, 12.33], fine, 42)
  roof(p, 21.68, -27.03, 43.7, 22.2, 15.13, fine)
  if (fine) {
    pipes(p, west, [18.51, 43.55], 15.1, 0.12)
    pipes(p, east, [0.17, 31.99], 15.1, 0.08)
  }
  block(p, 16.66, 4.06, 21.68, 26.78, -4, 8.44)
  // Short return at the right of the glass hall, in the shadow of the reading room.
  ribbon(p, new Face([16.66, 4.06, 0], [0, -1, 0]), 5.02, 3, [0.38, 4.47], fine, 18)
  roof(p, 16.66, 4.06, 21.68, 22.2, 8.44, fine)
  block(p, 0, 26.78, 16.66, 54, -4, 10.82)
  block(p, 16.66, 22.2, 43.7, 38.13, -4, 8.44)
  block(p, 43.7, 5.35, 59.6, 38.13, -4, 8.44)
  block(p, 59.6, 16.34, 65.13, 21.92, -4, 11.31)
  roof(p, 59.6, 16.34, 65.13, 21.92, 11.31, fine)
  roof(p, 0, 26.78, 16.66, 54, 10.82, fine)
  roof(p, 16.66, 22.2, 59.6, 38.13, 8.44, fine)
  roof(p, 43.7, 5.35, 59.6, 22.2, 8.44, fine)
  plant(p, fine)
  // Brick fins and recessed reading lights on both sides of the covered walk.
  fins(p, new Face([0, 54, 0], [-1, 0, 0]), 27.13, 20, fine)
  fins(p, new Face([-7.15, 9.95, 0], [1, 0, 0]), 14.82, 11, fine)
  fins(p, new Face([-7.15, 26.8, 0], [1, 0, 0]), 22.23, 17, fine)
  if (fine) {
    // Recessed bridge landing and the weather seal round the glazed link.
    const end = new Face([-7.15, 24.77, 0], [1, 0, 0])
    end.block(p.m, 0, 3.15, 2.01, 6.35, -0.06, 0.04, dark)
    p.panes.add(end, 0.07, 3.24, 1.94, 6.18, 0.06, { ...windowSpec, sashes: 2, room: 'hall' }, 0.35)
    end.block(p.m, 0.96, 3.22, 1.045, 6.2, 0.06, 0.12, rim)
    const head = new Face([0, 26.78, 0], [0, -1, 0])
    head.block(p.m, 1.2, 0.03, 15.55, 7.67, -0.05, 0.062, shadow)
    for (let u = 1.25; u < 15.2; u += 1.3) {
      head.block(p.m, u, 0.05, u + 0.05, 7.7, 0.06, 0.14, rim)
      for (const z of [0.14, 3.78]) p.panes.add(head, u + 0.05, z, u + 1.3, z + 3.01, 0.087, { ...windowSpec, room: 'hall' }, 0.1 * u)
    }
  }
  ribbon(p, new Face([0, 26.78, 0], [0, -1, 0]), 16.66, 10, [8.21], fine, 33)
  const back = new Face([59.6, 38.13, 0], [0, 1, 0])
  ribbon(p, back, 42.94, 28, [-2.08, 1.52, 5.39], fine, 64)
  ribbon(p, new Face([16.66, 54, 0], [0, 1, 0]), 16.66, 10, [-1.96, 1.52, 5.39], fine, 21)
  ribbon(p, new Face([16.66, 38.13, 0], [1, 0, 0]), 15.87, 10, [-1.96, 1.52, 5.39], fine, 22)
  ribbon(p, new Face([43.7, 5.35, 0], [0, -1, 0]), 15.9, 10, [1.52, 5.39], fine, 28)
  for (const [a, b] of [
    [5.35, 16.34],
    [21.92, 38.13],
  ])
    ribbon(p, new Face([59.6, a, 0], [1, 0, 0]), b - a, Math.round((b - a) / 1.52), [-2.08, 1.52, 5.39], fine, 19)
  ribbon(p, new Face([65.13, 16.34, 0], [1, 0, 0]), 5.58, 3, [0.15, 3.8, 7.44], fine, 7)
  if (fine) pipes(p, back, [0.17, 16.29, 30.05, 42.78], 8.41, -2.61)
  block(p, 43.7, -27.03, 49.68, 5.35, -4, 0)
  block(p, 21.3, -29.02, 49.68, -27.03, -4, 0.42)
  // Hipped strip and broad coping at the edge facing the garden.
  const m = p.m,
    A: V3 = [21.3, -29.02, 0.43],
    B: V3 = [49.68, -29.02, 0.43],
    C: V3 = [49.68, -27.03, 0.43],
    D: V3 = [21.3, -27.03, 0.43],
    L: V3 = [22.25, -28.02, 2.52],
    R: V3 = [48.73, -28.02, 2.35]
  for (const ring of [
    [A, B, R, L],
    [B, C, R],
    [C, D, L, R],
    [D, A, L],
  ])
    m.face(ring, { mat: 'roof-slate', tint: '#535859' })
  box(m, [49.65, -10.84, -0.04], 0.28, 32.37, 0.96, 0, brick)
  box(m, [49.65, -10.84, 0.92], 0.33, 32.37, 0.083, 0, rim)
  block(p, 18.3, -23.9, 21.68, -21.75, -4, 6.64)
  const q = new Part()
  block(q, 0, 0, 12.12, 12.12, -4, 7.85)
  roof(q, 0, 0, 12.12, 12.12, 7.85, fine)
  for (const f of [
    new Face([0, 0, 0], [0, -1, 0]),
    new Face([12.12, 0, 0], [1, 0, 0]),
    new Face([12.12, 12.12, 0], [0, 1, 0]),
    new Face([0, 12.12, 0], [-1, 0, 0]),
  ]) {
    ribbon(q, f, 12.12, 7, [0.98, 4.67], fine, 8)
  }
  box(q.m, [5.8, 6.1, 7.84], 2.08, 2.08, 0.27, 0, rim)
  box(q.m, [5.8, 6.1, 8.1], 1.85, 1.85, 0.1, 0, membrane)
  p.put(q, [8.27, -32.6, 0], 0.2408)
  // The southwest stair turns into the light below this overhang.
  block(p, -14.25, 5.21, -9.08, 49.03, -4, 7.2)
  block(p, -9.08, 9.95, -7.15, 49.03, -4, 7.2)
  block(p, -9.08, 5.21, -7.15, 9.95, 2.85, 7.2)
  box(m, [-8.115, 7.58, 2.81], 1.93, 4.74, 0.06, 0, rim, true)
  roof(p, -14.25, 5.21, -7.15, 49.03, 7.2, fine)
  ribbon(p, new Face([-14.25, 49.03, 0], [-1, 0, 0]), 43.82, 26, [-2.06, 1.22, 4.41], fine, 12)
  ribbon(p, new Face([-7.15, 49.03, 0], [0, 1, 0]), 7.1, 4, [0.83, 4.42], fine, 21)
  if (fine) {
    for (let x = 45; x < 49; x += 1.3) box(m, [x, -5, 0.005], 0.76, 1.05, 0.05, 0, rim)
    for (const [x, y] of [
      [-8.1, 6.8],
      [-8.1, 9.1],
    ])
      box(m, [x, y, 2.77], 0.32, 0.32, 0.05, 0, 'glow', true)
  }
}
export default landmark({
  title: 'Universitäts- und Landesbibliothek Münster, Krummer Timpen',
  sources: [
    'Geobasis NRW LoD2, DOP and DOM1 405_5757. OpenStreetMap ways 121812068, 229263647, 259981893, 229263624 and 229263650.',
    'https://commons.wikimedia.org/wiki/File:Eingangsbereich_der_ULB_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:ULB_Münster_Entrance.JPG',
    'https://commons.wikimedia.org/wiki/File:UB_Uni_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Westfälische_Wilhelms_Universität,_Universitätsbibliothek_--_2020_--_5064.jpg',
  ],
  // Local origin is the south corner of the curtain wall, the map pin the centre of the drum.
  at: [0.72, 28.94],
  bearing: 124.0906,
  z: 58.98,
  build({ fine }) {
    const p = new Part()
    deck(p, fine)
    wings(p, fine)
    lobby(p, fine)
    return new Part().put(p, [-8.33, 0, 0])
  },
})
