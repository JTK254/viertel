// Two grids meet across Gerichtsstraße. Both are taken from the LoD2 wall endpoints.
// Only the public architecture is shown. Court access and security details are omitted.
import { front, holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const buff: Paint = { mat: 'brick', tint: '#c6a575' },
  red: Paint = { mat: 'dressed', tint: '#886458' },
  sill: Paint = { mat: 'stone', tint: '#654c44' },
  plinth: Paint = { mat: 'dressed', tint: '#85766b' },
  slate: Paint = { mat: 'roof-slate', tint: '#505156' },
  iron: Paint = { mat: 'metal', tint: '#514d4b' },
  clinker: Paint = { mat: 'brick-fine', tint: '#9d6353' },
  light: Paint = { mat: 'concrete', tint: '#d2cebf' },
  flat: Paint = { mat: 'roof-flat', tint: '#6f7071' }
const spread = (n: number, w: number) => Array.from({ length: n }, (_, i) => ((i + 0.5) * w) / n)

function justice(fine: boolean) {
  const out = new Part(),
    m = out.m,
    // At the ends the stone piers project a further 40 cm. The two side wings frame a narrow light court.
    ring: V2[] = [
      [24.24, 0],
      [7.68, 0],
      [7.68, 1.56],
      [4.68, 1.56],
      [4.68, 2.93],
      [-4.5, 2.93],
      [-4.5, 1.63],
      [-7.54, 1.63],
      [-7.54, 0],
      [-23.85, 0],
      [-23.85, -20.49],
      [-25, -20.49],
      [-25, -31.12],
      [-8.54, -31.12],
      [-8.54, -16.64],
      [-6.94, -15],
      [-3.9, -15],
      [-3.9, -16.6],
      [-2.36, -18.02],
      [2.75, -18.02],
      [4.14, -16.62],
      [4.14, -15],
      [7.39, -15],
      [9.14, -16.69],
      [9.14, -30.19],
      [24.24, -30.19],
      [24.24, -20.75],
    ]
  prism(out.hit, ring, -0.45, 18.26)
  const opening = (w: number, h: number, arch: number, p: Paint, n = 2, border = 0.16) => {
    const part = stoneWindow(
      { w, h, arch, sashes: n, transom: arch ? 0.72 : 0, bars: [1, 1], frame: '#553f2e', fw: 0.078, deep: 0.25, surround: border, trim: p },
      fine,
    )
    return { part, ring: holeOf(w, h, arch) }
  }
  const low = opening(1.05, 1.16, 0, plinth, 2, 0),
    standard = opening(1.47, 3.01, 0.735, buff),
    tall = opening(1.52, 3.46, 0.76, buff),
    large = opening(2.07, 3.6, 1.035, red, 3, 0.23),
    pair = opening(1.02, 2.4, 0.51, red, 1, 0.13),
    small = opening(1.25, 2.4, 0.625, red),
    // Some eastern axes are brick infill, with the original stepped arches.
    blind = (base: typeof tall, w: number, h: number) => {
      const part = new Part()
      part.m.append(base.part.m, [0, 0, 0], 0)
      if (fine) front().panel(part.m, -w / 2, -0.01, w / 2, h + 0.01, -0.245, buff)
      return { part, ring: base.ring }
    },
    blindTall = blind(tall, 1.52, 3.46),
    blindStd = blind(standard, 1.47, 3.01)
  const dentil = new Part()
  front().block(dentil.m, -0.084, 0, 0.084, 0.37, 0, 0.105, red)
  front().block(dentil.m, -0.1, 0.37, 0.1, 0.49, 0, 0.18, sill)
  // The narrow returns of the raised centre need slimmer piers to leave both arches clear.
  function pilaster(w: number) {
    const pier = new Part(),
      f = front()
    f.block(pier.m, -w, -0.32, w, 17.4, -0.01, 0.31, red)
    if (fine) {
      for (const z of [2.78, 7.15, 8.15, 12.53, 13.43, 16.65]) f.block(pier.m, -w - 0.035, z, w + 0.035, z + 0.16, 0.28, 0.4, sill)
      for (const x of [-w * 0.55, w * 0.55]) tube(pier.m, [f.at(x, 13.56, 0.31), f.at(x, 16.5, 0.31)], w * 0.34, 8, red)
      f.panel(pier.m, -w * 0.82, 12.78, w * 0.82, 13.32, 0.32, sill)
      f.panel(pier.m, -w * 0.66, 12.84, w * 0.66, 13.26, 0.34, red)
      pier.m.face([f.at(-w, 16.57, 0.43), f.at(w, 16.57, 0.43), f.at(0, 17.44, 0.43)], red)
    }
    return pier
  }
  const pier = pilaster(0.33),
    narrow = pilaster(0.19)
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      L = Math.hypot(a[0] - b[0], a[1] - b[1]),
      bays =
        ({ 0: 5, 2: 1, 4: 3, 6: 1, 8: 5, 9: 6, 11: 3, 12: 4, 13: 4, 18: 1, 23: 4, 24: 4, 25: 3, 26: 6 } as Record<number, number>)[i] ?? 0,
      central = i === 4 || i === 2 || i === 6,
      publicSide = i <= 11 || i >= 25,
      axes = spread(bays, L),
      lower: Opening[] = [],
      upper: Opening[] = []
    for (const [j, u] of axes.entries()) {
      // The lower centre is deliberately a continuous stone field.
      if (i !== 4) {
        lower.push({ u, v: 1.13, ...low })
        upper.push({ u, v: 3.47, ...(central ? small : i === 26 && j >= 3 ? blindStd : standard) })
      }
      if (central) {
        upper.push({ u, v: 8.45, ...large })
        for (const d of [-0.65, 0.65]) upper.push({ u: u + d, v: 13.6, ...pair })
      } else {
        // Where the overhead link meets the brick wall there is no exposed middle bay.
        if (i !== 9 || j !== 2) upper.push({ u, v: 8.4, ...(i === 26 && j >= 3 ? blindTall : tall) })
        upper.push({ u, v: 12.95, ...(i === 26 && j >= 4 ? blindStd : standard) })
      }
    }
    wall(out, a, b, -0.45, 2.86, plinth, lower, fine)
    const f = wall(out, a, b, 2.86, 18.26, i > 0 && i < 8 ? red : buff, upper, fine)
    if (i === 2 || i === 6) {
      for (const u of [0.08, L - 0.08]) out.on(f, narrow, u, 0)
    } else if ([0, 8, 9, 11, 25, 26].includes(i)) {
      for (const u of [0.32, L - 0.32]) out.on(f, pier, u, 0)
    }
    if (!fine || !publicSide) continue
    for (const u of spread(Math.round(L / 0.39), L)) out.on(f, dentil, u, 17.13)
    if (central) {
      f.block(m, 0, 12.49, L, 13.41, 0, 0.06, red)
      for (const u of spread(2 * bays, L)) {
        f.block(m, u - 0.44, 12.63, u + 0.44, 13.24, 0.06, 0.09, sill)
        f.block(m, u - 0.37, 12.7, u + 0.37, 13.17, 0.09, 0.13, red)
      }
    } else if (bays) {
      const bay = L / bays
      for (const u of axes) {
        f.block(m, u - bay * 0.405, 16.47, u + bay * 0.405, 16.91, 0, 0.055, sill)
        for (let j = -3; j <= 3; j++) f.block(m, u + j * 0.29 - 0.07, 16.5, u + j * 0.29 + 0.07, 16.9, 0.05, 0.115, red)
        for (const y of [8.14, 12.67]) f.block(m, u - bay * 0.43, y, u + bay * 0.43, y + 0.115, 0, 0.145, sill)
      }
      for (const u of axes.slice(1).map(x => x - bay / 2)) {
        f.block(m, u - 0.21, 8.25, u + 0.21, 16.98, 0, 0.12, buff)
        f.block(m, u - 0.32, 7.35, u + 0.32, 7.98, 0, 0.095, red)
      }
    }
    if ([0, 8, 9, 11, 25, 26].includes(i)) {
      tube(m, [f.at(0.71, 0.28, 0.14), f.at(0.71, 17.99, 0.14)], 0.072, 8, iron)
      out.stain('damp', f, 0.59, 0.42, 0.83, 1.77, 0.68)
    }
  }
  for (const z of [2.86, 7.2, 8.09])
    sweep(
      m,
      ring,
      [
        [0, -0.1],
        [0.12, -0.07],
        [0.19, 0.04],
        [0.19, 0.13],
        [0, 0.18],
      ],
      z,
      sill,
      true,
    )
  sweep(
    m,
    ring,
    [
      [0, -1.24],
      [0.14, -1.15],
      [0.14, -1.07],
      [0.05, -1.03],
      [0.05, -0.46],
      [0.19, -0.4],
      [0.42, -0.22],
      [0.42, -0.08],
      [0, 0],
    ],
    18.26,
    red,
    true,
  )
  sweep(
    m,
    ring,
    [
      [0, -0.12],
      [0.45, -0.12],
      [0.47, 0.05],
      [0, 0.06],
    ],
    18.26,
    iron,
    true,
  )
  // The two lower hips meet the long ridge at 79.89 m. The inner roof returns towards the court.
  const roof = (...v: V3[]) => m.face(v, slate),
    p: V3 = [-23.85, 0, 18.26],
    q: V3 = [24.24, 0, 18.26],
    r: V3 = [-17.5, -6.65, 22.03],
    s: V3 = [18.2, -6.65, 22.03],
    t: V3 = [-20, -25.72, 21.11],
    v: V3 = [20, -25.72, 21.11],
    SW: V3 = [-25, -31.12, 18.26],
    SE: V3 = [24.24, -30.19, 18.26],
    l: V3 = [-8.54, -31.12, 18.26],
    h: V3 = [9.14, -30.19, 18.26],
    lr: V3 = [-8.54, -25.72, 21.11],
    hr: V3 = [9.14, -25.72, 21.11]
  roof(q, p, r, s)
  roof(p, [-23.85, -20.49, 18.26], [-25, -20.49, 18.26], SW, t, r)
  roof(SW, l, lr, t)
  roof(
    t,
    lr,
    [-8.54, -16.64, 18.26],
    [-6.94, -15, 18.26],
    [-3.9, -15, 18.26],
    [-3.9, -16.6, 18.26],
    [-2.36, -18.02, 18.26],
    [2.75, -18.02, 18.26],
    [4.14, -16.62, 18.26],
    [4.14, -15, 18.26],
    [7.39, -15, 18.26],
    [9.14, -16.69, 18.26],
    hr,
    v,
    s,
    r,
  )
  roof(h, SE, v, hr)
  roof(SE, q, s, v)
  m.face([l, [-8.54, -16.64, 18.26], lr], buff)
  m.face([[9.14, -16.69, 18.26], h, hr], buff)
  // Shallow raised centre in the north roof, behind the deep cornice.
  box(m, [0.07, 0.2, 18.235], 15.3, 3.6, 0.59, 0, red)
  box(m, [0.07, 1.87, 18.235], 9.2, 2.12, 0.59, 0, red)
  box(m, [0.07, 0.2, 18.825], 15.6, 3.92, 0.17, 0, iron, true)
  box(m, [0.07, 2.59, 18.825], 9.52, 0.86, 0.17, 0, iron, true)
  roof([7.7, 1.8, 18.995], [-7.5, 1.8, 18.995], [-6.5, -5.7, 21.82], [6.7, -5.7, 21.82])
  return out
}

// The post-war offices sit on a different bearing. Use a single repeated window module, white
// string courses and continuous horizontal runs, with blind end walls on Gerichtsstraße.
function offices(fine: boolean) {
  const out = new Part(),
    m = out.m,
    win = (w: number, h: number) => ({
      ring: holeOf(w, h),
      part: stoneWindow(
        {
          w,
          h,
          deep: 0.14,
          sill: 0.08,
          surround: 0,
          trim: light,
          bars: [1, 1],
          sashes: 2,
          transom: 0,
          frame: '#dfddd3',
          fw: 0.078,
          room: 'office',
        },
        fine,
      ),
    }),
    office = win(2.42, 1.77),
    link = win(1.37, 2.38)
  // The link is suspended above Gerichtsstraße. Keep both the visible and collision meshes clear underneath.
  function slab(x: number, y: number, w: number, d: number, top: number, n: number, bays: number[], bottom = -0.4) {
    const path: V2[] = [
        [x, y],
        [x + w, y],
        [x + w, y + d],
        [x, y + d],
      ],
      bridge = bottom > 0,
      pitch = bridge ? top - bottom : (top - 1.6) / n
    prism(out.hit, path, bottom, top)
    for (let i = 0; i < 4; i++) {
      const a = path[i],
        b = path[(i + 1) % 4],
        L = i % 2 ? d : w,
        rows: Opening[] = []
      for (let j = 0; j < n; j++)
        for (const u of spread(bays[i], L)) {
          if (x === 0 && i === 0 && (u > 60.69 || (u > 5.79 && u < 11.57 && j < 4))) continue
          if (x === 75.93 && i === 0 && u > 23.75 && j < 3) continue
          if (x === 61.9 && i === 1 && u > 33.19 && j < 6) continue
          if (x === 2.28 && i === 2 && u > 4.52 && u < 7.88) continue
          rows.push({ u, v: bridge ? bottom + 0.51 : 2.08 + j * pitch, ...(bridge ? link : office) })
        }
      const f = wall(out, a, b, bottom, top, bridge ? light : clinker, rows, fine)
      if (!bridge) {
        f.panel(m, 0, bottom, L, 1.66, 0.018, plinth)
        for (let j = 0; j < n; j++) {
          const z = 1.6 + j * pitch
          if (fine) f.block(m, 0, z, L, z + 0.28, 0, 0.056, light)
          else f.panel(m, 0, z, L, z + 0.28, 0.08, light)
        }
      }
    }
    m.face(
      path.map(p => [p[0], p[1], top] as V3),
      flat,
    )
    if (bridge) m.face(path.map(p => [p[0], p[1], bottom] as V3).reverse(), light)
    sweep(
      m,
      path,
      [
        [0, -0.65],
        [0.07, -0.65],
        [0.07, -0.18],
        [0.55, -0.15],
        [0.55, 0],
        [-0.07, 0],
        [-0.07, -0.1],
      ],
      top,
      light,
      true,
    )
  }
  slab(0, -12.02, 75.93, 12.02, 22.19, 6, [26, 0, 26, 0])
  slab(75.93, -15.74, 27.32, 8.63, 22.17, 6, [9, 0, 9, 0])
  slab(6.99, -20.05, 3.37, 8.03, 15.08, 4, [0, 2, 0, 2])
  slab(2.28, -49.02, 12.6, 28.97, 15.37, 4, [4, 10, 4, 10])
  slab(61.9, -50.13, 14.03, 38.11, 25.22, 7, [0, 13, 0, 13])
  slab(99.69, -20.19, 3.21, 4.45, 11.69, 3, [1, 0, 0, 1])
  slab(102.9, -20.19, 19.28, 2.3, 11.71, 1, [12, 0, 12, 0], 8.21)
  return out
}

export default landmark({
  title: 'Amtsgericht Münster und Westflügel',
  sources: [
    'Geobasis NRW LoD2, DOP and OpenStreetMap',
    'https://commons.wikimedia.org/wiki/File:Muenster_Amtsgericht_04.jpg',
    'https://commons.wikimedia.org/wiki/File:Amtsgericht_MS.JPG',
    'https://commons.wikimedia.org/wiki/File:MuensterAmtsgericht.jpg',
    'https://commons.wikimedia.org/wiki/File:Landesgericht_M%C3%BCnster_2013.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Landgericht_Amtsgericht_4610.jpg',
  ],
  at: [89.49, 195.86],
  bearing: 180,
  z: 57.92,
  build({ fine }) {
    const out = new Part()
    // Cap the raised patch of DGM at the middle of the public elevation. The court stays closed.
    for (let i = 0; i < 3; i++) {
      const h = 1.07 + i * 0.47
      const center: V3 = [144.98, -13.49 - i * 0.59, 0.08]
      const w = 15.46 - 1.11 * i,
        depth = 7.65 - 1.18 * i
      box(out.m, center, w, depth, h - 0.08, -0.01775, plinth)
      box(out.hit, center, w, depth, h - 0.08, -0.01775)
      if (fine) box(out.m, [center[0], center[1], h - 0.068], w + 0.085, depth + 0.085, 0.083, -0.01775, sill)
    }
    out.put(offices(fine), [0, 0, 0], -0.060565)
    out.put(justice(fine), [144.7, -18.16, -0.06], -0.01775)
    return out
  },
})
