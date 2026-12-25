// North front, looking from the other pavement. The two survey solids share a single shopfront.
import { dormer, front, holeOf, ironBalcony, lump, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const BLUE: Paint = { mat: 'plaster', tint: '#6c86a0' },
  DARK: Paint = { mat: 'paint', tint: '#242731' },
  EDGE: Paint = { mat: 'paint', tint: '#455c76' },
  CERAMIC: Paint = { mat: 'lacquer', tint: '#e8e2cb' },
  JOINT: Paint = { mat: 'plain', tint: '#a9a48f' },
  CARVED: Paint = { mat: 'stone', tint: '#ddd5c2' },
  CREAM: Paint = { mat: 'paint', tint: '#ede3cd' },
  BRICK: Paint = { mat: 'brick', tint: '#964632' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#484648' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a4593c' } // away from the street the tiles are orange (aerial picture)
const WIDTH = 12.52,
  EAVE = 12.42,
  RIDGE = 17.4

function flowerBox() {
  const part = new Part(),
    m = part.m
  box(m, [0, -0.17, 0], 0.93, 0.26, 0.18, 0, CREAM, true)
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.1
    lump(m, [x, -0.19, 0.2], 0.11, { mat: 'foliage', tint: '#4e6229' }, 0.8, i)
    lump(m, [x, -0.23, 0.29 + 0.04 * Math.sin(i * 2)], 0.055, { mat: 'plain', tint: ['#e4ad43', '#b93942', '#f6efdb'][i % 3] }, 1, i)
  }
  return part
}

// Glazed leaves beneath the gate transom, and a darker recessed pub door.
function timberDoor(w: number, panels: number, fine: boolean) {
  const part = new Part(),
    f = front(),
    m = part.m,
    gate = panels === 3
  f.block(m, -w / 2, -0.12, w / 2, 2.38, 0, 0.03, gate ? BLUE : EDGE)
  if (!fine) return part
  if (gate) {
    const leaf = (w - 0.75) / 2
    for (const [x, width] of [
      [-(leaf + 0.75) / 2, leaf],
      [0, 0.75],
      [(leaf + 0.75) / 2, leaf],
    ]) {
      const half = width / 2 - 0.135
      f.block(m, x - width / 2 + 0.011, 0.08, x + width / 2 - 0.011, 2.35, 0.03, 0.068, BLUE)
      f.block(m, x - half, 0.21, x + half, 1.18, 0.068, 0.084, EDGE)
      f.panel(m, x - half + 0.04, 0.25, x + half - 0.04, 1.14, 0.087, BLUE)
      const curve = Array.from({ length: 13 }, (_, i): V2 => [x - half + (2 * half * i) / 12, 2.08 + 0.132 * Math.sin((i * Math.PI) / 12)])
      m.face(
        [
          f.at(x - half, 1.34, 0.075),
          f.at(x + half, 1.34, 0.075),
          ...curve
            .slice()
            .reverse()
            .map(([u, v]) => f.at(u, v, 0.075)),
        ],
        DARK,
      )
      mould(
        m,
        f,
        curve,
        [
          [0.068, 0],
          [0.114, 0],
          [0.114, 0.033],
          [0.068, 0.048],
        ],
        CREAM,
      )
      for (const u of [x - half, x + half]) f.block(m, u - 0.018, 1.3, u + 0.018, 2.09, 0.068, 0.1, CREAM)
      f.block(m, x - half, 1.76, x + half, 1.79, 0.075, 0.105, CREAM)
      f.block(m, x - half - 0.04, 1.28, x + half + 0.04, 1.35, 0.068, 0.129, CREAM)
      for (const u of x === 0 ? [0] : [-half / 3, half / 3]) f.block(m, x + u - 0.014, 1.34, x + u + 0.014, 2.19, 0.075, 0.102, CREAM)
    }
  } else {
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 5; j++) {
        const x = (i - 0.5) * 0.406,
          z = 0.16 + j * 0.438
        f.block(m, x - 0.192, z, x + 0.192, z + 0.413, 0.03, 0.052, BLUE)
        f.panel(m, x - 0.162, z + 0.034, x + 0.162, z + 0.379, 0.055, DARK)
      }
    for (const x of [-0.61, 0.61]) f.block(m, x - 0.105, -0.05, x + 0.105, 2.42, 0, 0.455, EDGE)
    f.block(m, -0.71, 2.35, 0.71, 2.425, 0, 0.455, EDGE)
    f.block(m, -0.51, -0.07, 0.51, 0.055, 0, 0.49, 'concrete')
  }
  f.block(m, gate ? 0.29 : 0.419, 0.9, gate ? 0.33 : 0.456, 1.17, 0.027, 0.148, 'metal')
  return part
}

// Plain stucco panels in the apron positions, with returned cornices and drops.
// The sculptural reliefs and figures are left out.
function apron(w: number, upper: boolean) {
  const part = new Part(),
    m = part.m,
    f = front()
  const half = w * 0.47
  f.block(m, -half, -0.26, half, -0.119, 0, 0.11, CREAM)
  f.block(m, -half - 0.04, -0.17, half + 0.04, -0.13, 0.098, 0.155, EDGE)
  if (upper) {
    const b = Math.min(0.253, w * 0.225)
    f.block(m, -b, -0.74, b, -0.23, 0, 0.094, CREAM)
    f.block(m, -b + 0.045, -0.777, b - 0.045, -0.74, 0, 0.083, CREAM)
    f.block(m, -b - 0.07, -0.316, b + 0.07, -0.249, 0.055, 0.15, CREAM)
    for (const s of [-1, 1]) {
      const x = s * (b + 0.07)
      for (let i = 0; i < 3; i++) {
        const r = 0.052 - i * 0.008
        f.block(m, x - r, -0.414 - 0.098 * i, x + r, -0.32 - 0.098 * i, 0, 0.12 - 0.02 * i, CREAM)
      }
    }
  } else {
    for (const s of [-1, 1]) {
      const x = s * (half - 0.065)
      f.block(m, x - 0.065, -0.458, x + 0.065, -0.21, 0, 0.097, CREAM)
    }
    for (const x of [-w * 0.27, 0, w * 0.27]) f.block(m, x - 0.047, -0.367, x + 0.047, -0.225, 0, 0.083, CREAM)
  }
  return part
}

export default landmark({
  title: 'Frauenstraße 24',
  sources: [
    'Geobasis NRW LoD2, survey 405_5757_a4',
    'https://commons.wikimedia.org/wiki/File:Frauenstraße_24_Geschäftshaus_A_IMG_0676.jpg',
    'https://commons.wikimedia.org/wiki/File:Frauenstraße_24_Geschäftshaus_B_IMG_0675.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Frauenstraße-WUS05297.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Frauenstraße-WUS05300.jpg',
  ],
  at: [93.19, 119.4],
  bearing: 357.85,
  z: 57.33,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      f = front()
    const windowAt = (w: number, h: number, trim: Paint, arch = 0, room: 'home' | 'shop' = 'home') => {
      const gate = w === 3.26,
        upper = h === 2.39,
        lower = h === 2.31,
        part = stoneWindow(
          {
            w,
            h,
            trim,
            surround: 0.09,
            proud: 0.08,
            deep: 0.16,
            bars: gate ? [3, 3] : [1, 1],
            transom: gate || h < 1 ? 0 : 0.72,
            sashes: gate || arch ? 3 : 2,
            frame: '#eee8d8',
            arch,
            room,
          },
          fine,
        )
      if (fine) {
        const pane = part.m
        if (!arch && h > 1) {
          // Four panes across the fanlights, with an extra row above the transom.
          const n = w > 2 ? 10 : 4
          for (let i = 1; i < n; i++)
            if (i !== n / 2) {
              const x = w * (i / n - 0.5)
              f.block(pane, x - 0.014, h * 0.72, x + 0.014, h, -0.16, -0.124, CREAM)
            }
          f.block(pane, -w / 2, h * 0.86 - 0.014, w / 2, h * 0.86 + 0.014, -0.16, -0.128, CREAM)
          f.block(pane, -w / 2, h * 0.72 - 0.039, w / 2, h * 0.72 + 0.033, -0.156, -0.113, CREAM)
        }
        if (upper || lower) {
          part.put(apron(w, upper), [0, 0, 0])
          const b = w / 2 + 0.065
          if (lower) {
            for (const x of [-b, b]) f.block(pane, x - 0.014, 0.06, x + 0.014, h + 0.075, 0.115, 0.138, CREAM)
            f.block(pane, -b - 0.014, h + 0.05, b + 0.014, h + 0.08, 0.115, 0.14, CREAM)
          } else if (w > 1) {
            for (const x of [-0.138, 0.138]) {
              f.block(pane, x - 0.046, h + 0.088, x + 0.046, h + 0.201, 0, 0.129, CREAM)
              f.block(pane, x - 0.05, h + 0.151, x + 0.05, h + 0.201, 0.127, 0.192, CREAM)
            }
          }
        }
      }
      return (u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h, arch) })
    }
    const flowers = flowerBox(),
      gate = timberDoor(3.35, 3, fine),
      door = new Part().put(timberDoor(1.02, 1, fine), [0, fine ? 0.306 : -0.015, 0])
    wall(
      out,
      [0, 0],
      [WIDTH, 0],
      -0.5,
      4.35,
      BRICK,
      [
        windowAt(3.26, 0.91, BLUE)(2, 2.48),
        windowAt(1.1, 1.94, CREAM, 0, 'shop')(4.96, 1.08),
        { u: 6.41, v: 0.05, part: door, ring: holeOf(1.02, 2.34) },
        windowAt(0.96, 0.88, CREAM)(6.41, 2.48),
        windowAt(1.38, 1.94, CREAM, 0, 'shop')(7.98, 1.08),
        windowAt(2.31, 1.94, CREAM, 0, 'shop')(10.55, 1.08),
      ],
      fine,
    )
    out.put(gate, [2, -0.015, 0.045])
    f.block(m, 0, -0.5, 5.9, 0.25, 0, 0.012, 'concrete')
    f.block(m, 6.92, -0.5, WIDTH, 0.25, 0, 0.012, 'concrete')
    for (const [x, w] of [
      [0.18, 0.36],
      [3.91, 0.46],
      [7.07, 0.17],
      [9.1, 0.17],
      [12.25, 0.54],
    ]) {
      f.block(m, x - w / 2, -0.4, x + w / 2, 3.54, 0, 0.13, BLUE)
      if (fine) f.block(m, x - w / 2 - 0.04, 3.29, x + w / 2 + 0.04, 3.52, 0.13, 0.18, CREAM)
    }
    // folding tables of wood and black boxes to sit on
    if (fine) {
      const table = new Part(),
        wood: Paint = { mat: 'wood', tint: '#8a5a38' },
        black: Paint = { mat: 'wood', tint: '#2b2725' }
      for (let i = 0; i < 5; i++) box(table.m, [0, -0.28 + i * 0.14, 0.72], 1.15, 0.13, 0.03, 0, wood)
      for (const y of [-0.24, 0.24])
        for (const s of [-1, 1])
          tube(
            table.m,
            [
              [-0.36 * s, y, 0.01],
              [0.36 * s, y, 0.72],
            ],
            0.014,
            5,
            DARK,
          )
      for (const y of [-0.62, 0.6]) for (const x of [-0.32, 0.32]) box(table.m, [x, y, 0], 0.5, 0.34, 0.45, 0, black)
      box(table.hit, [0, 0, 0], 1.15, 1.3, 0.74)
      for (const x of [7.55, 9.05, 10.55, 12]) out.put(table, [x, -1.15, 0.02])
    }
    f.block(m, 0, 3.52, WIDTH, 4.32, 0, 0.14, { mat: 'plaster', tint: '#bbb6ab' })
    f.block(m, 0, 3.48, WIDTH, 3.56, 0, 0.21, EDGE)
    f.block(m, 0, 4.28, WIDTH, 4.47, 0, 0.23, BLUE)
    if (fine) {
      // Grooved outer piers, two menu cases and plain opal lights.
      const menu = new Part()
      f.block(menu.m, -0.276, 0, 0.276, 0.865, 0, 0.071, { mat: 'wood', tint: '#785e42' })
      f.panel(menu.m, -0.249, 0.027, 0.249, 0.837, 0.074, DARK)
      for (let j = 0; j < 7; j++) {
        const z = 0.653 - j * 0.084
        f.panel(menu.m, -0.195, z, -0.064 + 0.051 * (j % 3), z + 0.009, 0.077, CREAM)
        f.panel(menu.m, 0.114, z, 0.182, z + 0.009, 0.077, CREAM)
      }
      f.block(menu.m, -0.074, 0.96, 0.074, 1.22, 0, 0.084, 'metal')
      f.block(menu.m, -0.037, 0.988, 0.037, 1.19, 0.084, 0.144, CREAM)
      for (const x of [3.91, 12.25]) out.put(menu, [x, -0.129, 1.08])
      for (const x of [0.18, 3.91, 12.25]) {
        const a = x === 0.18 ? 0 : x === 3.91 ? 3.68 : 11.98,
          b = x === 0.18 ? 0.36 : x === 3.91 ? 4.14 : WIDTH
        for (let i = 0; i < 7; i++) f.panel(m, a, 0.24 + i * 0.467, b, 0.256 + i * 0.467, 0.133, EDGE)
      }
      for (const x of [7.07, 9.1]) {
        for (const t of [-0.05, 0, 0.05]) f.block(m, x + t - 0.011, t === 0 ? 2.36 : 2.55, x + t + 0.011, 3.26, 0.13, 0.159, CREAM)
        f.block(m, x - 0.114, 3.19, x + 0.114, 3.26, 0.13, 0.18, CREAM)
      }
      // Projecting house number, legible from either side along Frauenstraße.
      f.block(m, 3.86, 3.36, 3.94, 3.43, 0.16, 1.055, DARK)
      box(m, [3.9, -0.668, 2.597], 0.09, 0.65, 0.76, 0, EDGE, true)
      for (const s of [-1, 1]) {
        f.block(m, 3.88, 3.35, 3.92, 3.39, 0.668 + s * 0.196, 0.694 + s * 0.196, DARK)
        out.signs.push({
          text: '24',
          at: [3.9 + s * 0.05, -0.668, 2.981],
          w: 0.489,
          h: 0.361,
          kind: 'letters',
          bearing: s === 1 ? 90 : 270,
          fg: '#f0ddaa',
        })
      }
      for (const x of [4.96, 7.98, 10.06, 11.06]) out.put(flowers, [x, -0.04, 0.92])
      for (const [x, text] of [
        [2.03, 'Blaues Haus'],
        [10.31, 'Frauenstraße 24'],
      ] as const)
        out.signs.push({ text, at: [x, -0.158, 3.91], w: x === 2.03 ? 2.91 : 3.26, h: 0.49, kind: 'letters', bearing: 180, fg: '#233657' })
    }

    // Opposite sides of the oriel have one and two axes respectively.
    const top = windowAt(1.15, 2.39, BLUE),
      lower = windowAt(1.15, 2.31, BLUE)
    const outer = wall(
      out,
      [0, 0],
      [WIDTH, 0],
      4.35,
      EAVE,
      CERAMIC,
      [2, 9.78, 11.11].flatMap(x => [lower(x, 5.28), top(x, 9.16)]),
      fine,
    )
    // Glazed bricks are smooth, so their joints are drawn: courses of 8.3 cm, stretchers of 26 cm.
    if (fine)
      for (const [a, b, z0, z1] of [
        [0.42, 3.74, 4.62, 5.15],
        [0.42, 1.2, 5.15, 11.42],
        [2.8, 3.74, 5.15, 11.42],
        [8.73, 12.1, 4.62, 5.15],
        [8.73, 8.99, 5.15, 11.42],
        [11.91, 12.1, 5.15, 11.42],
      ])
        for (let k = Math.ceil(z0 / 0.083); k * 0.083 < z1; k++) {
          const z = k * 0.083
          outer.panel(m, a, z, b, z + 0.009, 0.004, JOINT)
          for (let x = Math.ceil((a - (k % 2) * 0.13) / 0.26) * 0.26 + (k % 2) * 0.13; x < b; x += 0.26)
            outer.panel(m, x, z, x + 0.008, z + 0.083, 0.004, JOINT)
        }
    // The glazed white brickwork ends in narrow horizontal blue bands.
    for (const z of [11.42, 11.55, 11.68, 11.81, 11.94]) {
      for (const [a, b] of [
        [0.42, 1.31],
        [2.69, 3.74],
        [8.73, 9.09],
        [11.8, 12.1],
      ])
        outer.block(m, a, z, b, z + 0.105, 0, 0.026, BLUE)
    }
    // Carved half figures in front of a shell, garlands under them, and small pointed trophies one storey lower. The shapes are
    // simplified: a turned head, a body that narrows downwards and leaves made of lumps.
    const figure = new Part(),
      trophy = new Part()
    if (fine) {
      const q = figure.m
      for (let i = 0; i <= 10; i++) {
        const a = (Math.PI * i) / 10
        tube(
          q,
          [
            [0.05 * Math.cos(a), -0.02, 1.2 + 0.05 * Math.sin(a)],
            [0.215 * Math.cos(a), -0.05, 1.2 + 0.235 * Math.sin(a)],
          ],
          0.024,
          5,
          CARVED,
          true,
        )
      }
      lump(q, [0, -0.13, 1.2], 0.092, CARVED, 1.25, 3, 9)
      lump(q, [0, -0.09, 0.98], 0.145, CARVED, 0.95, 5, 9)
      lump(q, [0, -0.1, 0.8], 0.115, CARVED, 1.1, 7, 9)
      for (const s of [-1, 1]) {
        lump(q, [s * 0.13, -0.08, 1.0], 0.06, CARVED, 1.2, 9 + s)
        tube(
          q,
          [
            [s * 0.14, -0.09, 0.98],
            [s * 0.17, -0.1, 0.8],
            [s * 0.05, -0.17, 0.72],
          ],
          0.036,
          6,
          CARVED,
          true,
        )
      }
      const g = front()
      for (let i = 0; i < 5; i++)
        g.block(q, -0.13 + i * 0.013, 0.1 + (4 - i) * 0.13, 0.13 - i * 0.013, 0.23 + (4 - i) * 0.13, 0, 0.11 - i * 0.008, CARVED)
      g.block(q, -0.17, 0.02, 0.17, 0.1, 0, 0.14, CARVED)
      // mask and garland
      lump(q, [0, -0.06, -0.3], 0.13, CARVED, 1.1, 13, 9)
      for (const [x, z, r] of [
        [-0.13, -0.22, 0.06],
        [0.13, -0.22, 0.06],
        [-0.09, -0.46, 0.065],
        [0.09, -0.46, 0.065],
        [0, -0.56, 0.075],
        [0, -0.7, 0.055],
        [0, -0.81, 0.038],
      ])
        lump(q, [x, -0.05, z], r, CARVED, 1.1, 20 + Math.round(z * 10))
      const w = trophy.m
      g.block(w, -0.16, 0, 0.16, 0.1, 0, 0.12, CARVED)
      g.block(w, -0.12, 0.1, 0.12, 0.34, 0, 0.08, CARVED)
      g.block(w, -0.16, 0.34, 0.16, 0.42, 0, 0.13, CARVED)
      for (const [x, z, r] of [
        [-0.11, 0.52, 0.075],
        [0.11, 0.52, 0.075],
        [0, 0.55, 0.1],
        [-0.06, 0.7, 0.065],
        [0.06, 0.7, 0.065],
        [0, 0.83, 0.06],
        [0, 0.96, 0.036],
      ])
        lump(w, [x, -0.05, z], r, CARVED, 1.15, 40 + Math.round(z * 10))
    }
    for (const x of [0.21, 3.95, 8.52, 12.31]) {
      if (fine) {
        out.put(figure, [x, -0.128, 10.3])
        out.put(trophy, [x, -0.128, 5.3])
      }
      outer.block(m, x - 0.21, 4.43, x + 0.21, EAVE, 0, 0.13, BLUE)
      for (const z of [4.47, 11.86]) outer.block(m, x - 0.26, z, x + 0.26, z + 0.18, 0.13, 0.21, BLUE)
    }
    for (const [x, w] of [
      [2, 1.65],
      [10.45, 2.96],
    ]) {
      for (const z of [7.77, 11.71]) outer.block(m, x - w / 2, z, x + w / 2, z + 0.13, 0, 0.21, EDGE)
    }
    // The white tile fields stop at the aprons, reveals and blue pilaster strips.
    for (const [x, w] of [
      [2, 1.63],
      [10.45, 2.95],
    ]) {
      const a = x - w / 2,
        b = x + w / 2
      outer.block(m, a, 7.901, b, 9.149, 0, 0.032, BLUE)
      outer.block(m, a, 11.55, b, 11.708, 0, 0.046, BLUE)
      if (fine) {
        for (const u of [a, b]) {
          const s = u === a ? -1 : 1
          outer.block(m, u - 0.05, 7.123, u + 0.05, 7.795, 0, 0.096, CREAM)
          outer.block(m, u - 0.036, 10.81, u + 0.036, 11.699, 0, 0.086, CREAM)
          outer.block(m, u - 0.067, 11.501, u + 0.067, 11.607, 0.084, 0.144, CREAM)
          for (let i = 0; i < 4; i++)
            outer.block(m, u + 0.04 * s - 0.028, 7.38 + 0.086 * i, u + 0.04 * s + 0.028, 7.449 + 0.086 * i, 0.09, 0.121, CREAM)
        }
        for (const z of [7.77, 11.71]) {
          outer.block(m, a - 0.052, z + 0.095, b + 0.052, z + 0.163, 0, 0.25, BLUE)
          outer.block(m, a - 0.077, z + 0.161, b + 0.077, z + 0.198, 0, 0.282, EDGE)
        }
      }
    }
    const bay: V2[] = [
      [4.12, 0],
      [5.16, -0.77],
      [7.34, -0.77],
      [8.38, 0],
    ]
    const light = windowAt(0.85, 2.31, BLUE),
      upper = windowAt(0.85, 2.39, BLUE)
    for (let i = 0; i < 3; i++) {
      const axes = i === 1 ? [0.55, 1.63] : [0.65]
      wall(
        out,
        bay[i],
        bay[i + 1],
        4.31,
        12.12,
        BLUE,
        axes.flatMap(x => [light(x, 5.28), upper(x, 9.16)]),
        fine,
      )
    }
    for (const z of [4.31, 8.05, 11.93])
      sweep(
        m,
        bay,
        [
          [0, 0],
          [0.12, 0.06],
          [0.12, 0.15],
          [0, 0.17],
        ],
        z,
        EDGE,
      )
    if (fine) {
      m.face(bay.map(([x, y]): V3 => [x, y, 4.31]).reverse(), EDGE)
      // the gilded shell that seems to carry the bay
      const shell: Paint = { mat: 'stone', tint: '#b9a274' }
      for (let i = 0; i <= 16; i++) {
        const s = i / 8 - 1,
          x = 6.25 + s * 1.9,
          y = Math.abs(s) < 0.55 ? -0.72 : -0.72 * (1 - (Math.abs(s) - 0.55) / 0.5)
        tube(
          m,
          [
            [6.25 + s * 0.25, -0.16, 3.58],
            [6.25 + s * 1.15, -0.2 + y * 0.45, 3.78 - 0.05 * Math.abs(s)],
            [x, Math.min(-0.2, y), 4.24],
          ],
          0.07,
          6,
          shell,
          true,
        )
        if (i % 2 === 0) lump(m, [x, Math.min(-0.22, y - 0.02), 4.2], 0.08, shell, 0.8, i + 3)
      }
      lump(m, [6.25, -0.3, 3.66], 0.2, shell, 0.9, 5, 9)
      // small carved brackets at both ends of the two name boards
      for (const x of [3.95, 8.52, 0.25, 12.2]) {
        f.block(m, x - 0.24, 4.14, x + 0.24, 4.22, 0.14, 0.27, CARVED)
        for (let i = 0; i < 5; i++) {
          const a = ((i - 2) * Math.PI) / 9
          tube(
            m,
            [
              [x + 0.24 * Math.sin(a), -0.21, 4.12],
              [x + 0.09 * Math.sin(a), -0.17, 3.72],
            ],
            0.04,
            5,
            CARVED,
            true,
          )
        }
        lump(m, [x, -0.2, 3.76], 0.075, CARVED, 1.1, 7)
      }
      for (const x of [5.71, 6.79]) out.put(flowers, [x, -0.82, 9.07])
      for (const x of [0.13, 12.4])
        tube(
          m,
          [
            [x, -0.21, 0],
            [x, -0.21, 12],
            [x, -0.36, 12.35],
          ],
          0.059,
          8,
          'metal',
        )
    }
    f.block(m, -0.05, 12.03, WIDTH + 0.05, 12.28, 0, 0.26, BLUE)
    f.block(m, -0.08, 12.24, WIDTH + 0.08, EAVE, 0, 0.36, EDGE)
    // The shallow mansard breaks around a broad arched dormer with a wrought iron rail.
    const loft = windowAt(3.73, 2.13, BLUE, 0.65)
    const attic = wall(out, [3.79, -0.07], [8.71, -0.07], 12.09, 15.28, BLUE, [loft(2.46, 12.59)], fine)
    out.put(ironBalcony(4.96, 0.98, 0.89, fine, BLUE), [6.25, -0.07, 12.39])
    box(m, [6.25, 1.8, 15.28], 5.14, 4.02, 0.15, 0, EDGE, true)
    // its own low roof: a hip to the street, two slopes that run into the main one
    {
      const [a, b]: V3[] = [
          [3.7, -0.19, 15.43],
          [8.8, -0.19, 15.43],
        ],
        top: V3 = [6.25, 2.2, 16.6],
        back: V3 = [6.25, 5.9, 17.0]
      m.face([a, b, top], ROOF)
      m.face([b, [8.8, 4.1, 15.43], back, top], TILE)
      m.face([[3.7, 4.1, 15.43], a, top, back], TILE)
    }
    for (const x of [3.79, 8.71]) box(m, [x, 1.97, 12.44], 0.11, 3.94, 2.84, 0, BLUE)
    if (fine) {
      const arch = Array.from({ length: 21 }, (_, i): V2 => [0.5 + i * 0.196, 14.18 + 0.68 * Math.sin((i * Math.PI) / 20)])
      mould(
        m,
        attic,
        arch,
        [
          [0, 0],
          [0.09, 0.02],
          [0.13, 0.09],
          [0, 0.13],
        ],
        CREAM,
      )
      // Two fluted consoles beneath the projecting iron balcony.
      const support = new Part()
      for (const x of [-0.102, 0, 0.102]) {
        const rib = Array.from({ length: 11 }, (_, i): V3 => {
          const a = (Math.PI * i) / 20
          return [x, -0.06 - 0.548 * (1 - Math.cos(a)), 0.493 * Math.sin(a)]
        })
        tube(support.m, rib, 0.051, 7, CREAM)
      }
      f.block(support.m, -0.184, -0.055, 0.184, 0.037, 0, 0.155, CREAM)
      f.block(support.m, -0.184, 0.455, 0.184, 0.524, 0, 0.674, CREAM)
      for (const x of [3.95, 8.52]) out.put(support, [x, -0.138, 11.741])
      const end = new Part()
      f.block(end.m, -0.17, 0, 0.17, 0.138, 0.07, 0.29, CREAM)
      f.block(end.m, -0.133, 0.138, 0.133, 0.28, 0.07, 0.237, CREAM)
      f.block(end.m, -0.172, 2.52, 0.172, 2.608, 0.07, 0.233, CREAM)
      f.block(end.m, -0.223, 2.604, 0.223, 2.744, 0.07, 0.287, CREAM)
      for (const x of [-0.046, 0.046]) f.block(end.m, x - 0.019, 0.27, x + 0.019, 2.52, 0.187, 0.219, CREAM)
      for (const x of [0.23, 4.69]) {
        attic.block(m, x - 0.095, 12.48, x + 0.095, 15.27, 0, 0.19, CREAM)
        out.on(attic, end, x, 12.493)
        out.on(attic, figure, x, 13.65, 0.19)
        // the scroll that leads down to the eaves
        const s = x < 1 ? -1 : 1
        tube(
          m,
          Array.from({ length: 30 }, (_, i): V3 => {
            const a = i * 0.36,
              r = 0.42 * (1 - i / 34)
            return attic.at(x + s * (0.38 + r * Math.cos(a) * 0.9), 12.95 + r * Math.sin(a), 0.1)
          }),
          0.075,
          7,
          CARVED,
          true,
        )
        tube(
          m,
          [attic.at(x + s * 0.72, 13.02, 0.1), attic.at(x + s * 0.42, 13.6, 0.1), attic.at(x + s * 0.14, 14.3, 0.1)],
          0.085,
          7,
          CARVED,
          true,
        )
      }
      const border: V2[] = [
        [0.448, 14.18],
        [0.603, 14.842],
        [1.035, 15.079],
        [3.885, 15.079],
        [4.317, 14.842],
        [4.472, 14.18],
      ]
      mould(
        m,
        attic,
        border,
        [
          [0, 0],
          [0.072, 0],
          [0.086, 0.034],
          [0, 0.057],
        ],
        CREAM,
      )
      // shell and leaves over the arch
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * (0.1 + 0.1 * i)
        tube(m, [attic.at(2.46, 14.82, 0.1), attic.at(2.46 + 0.3 * Math.cos(a), 14.84 + 0.36 * Math.sin(a), 0.14)], 0.035, 5, CARVED, true)
      }
      for (let i = 1; i < 6; i++)
        for (const s of [-1, 1])
          lump(m, attic.at(2.46 + s * (0.25 + i * 0.13), 14.94 - i * 0.035, 0.1), 0.1 - i * 0.01, CARVED, 0.8, i * 3 + s)
      // Pale iron handrail edging and the small boxed sections between uprights.
      f.block(m, 3.728, 13.255, 8.772, 13.3, 1.036, 1.084, CREAM)
      f.block(m, 3.728, 12.528, 8.772, 12.56, 1.036, 1.084, CREAM)
      for (let j = 0; j <= 8; j++) {
        const x = 3.79 + j * 0.615
        for (const u of [-0.046, 0.046]) f.block(m, x + u - 0.009, 12.559, x + u + 0.009, 13.256, 1.043, 1.074, CREAM)
        for (const z of [12.69, 13.095]) f.block(m, x - 0.07, z, x + 0.07, z + 0.025, 1.043, 1.079, CREAM)
      }
      for (const x of [1.93, 10.49]) {
        tube(
          m,
          [
            [x - 0.936, -0.015, 14.6],
            [x + 0.936, -0.015, 14.6],
          ],
          0.067,
          8,
          'metal',
        )
        const u = x + (x < 5 ? 0.881 : -0.881)
        tube(
          m,
          [
            [u, -0.053, 14.58],
            [u, -0.113, 14.36],
            [u, -0.113, 12.44],
          ],
          0.045,
          7,
          'metal',
        )
      }
    }
    const atticWindow = dormer({ w: 1.28, h: 1.49, back: z => 0.32 + z * 1.14, trim: EDGE, slate: ROOF, bars: [1, 2] }, fine)
    for (const x of [1.93, 10.49]) out.put(atticWindow, [x, 0.16, 12.79])
    // Ridge and back corners follow the cadastral footprint, slightly skew to the front.
    const left: V2 = [-0.41, 11.57],
      right: V2 = [12.28, 12.03]
    wall(out, left, [0, 0], -0.5, EAVE, BRICK, [], fine)
    wall(out, [WIDTH, 0], right, -0.5, EAVE, BRICK, [], fine)
    const rear = windowAt(1.19, 1.94, CREAM)
    wall(
      out,
      right,
      left,
      -0.5,
      EAVE,
      BRICK,
      [7, 9.42, 11.65].flatMap(x => [1, 5.17, 9.21].map(z => rear(x, z))),
      fine,
    )
    const apexL: V3 = [-0.2, 5.82, RIDGE],
      apexR: V3 = [12.4, 6.02, RIDGE]
    m.face([[0, 0, EAVE], [WIDTH, 0, EAVE], apexR, apexL], ROOF)
    m.face([apexL, apexR, [...right, EAVE], [...left, EAVE]], TILE)
    m.face([[WIDTH, 0, EAVE], [...right, EAVE], apexR], BRICK)
    m.face([[...left, EAVE], [0, 0, EAVE], apexL], BRICK)
    box(m, [0.32, 5.47, 16.42], 0.61, 0.71, 1.5, 0, BRICK)
    prism(out.hit, [[0, 0], [WIDTH, 0], right, left], -0.5, EAVE)
    return out
  },
})
