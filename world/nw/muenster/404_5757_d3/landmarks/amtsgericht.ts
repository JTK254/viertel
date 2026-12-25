// Two grids meet across Gerichtsstraße. Both are taken from the LoD2 wall endpoints.
// Only the public architecture is shown. Court access and security details are omitted.
import { front, holeOf, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const buff: Paint = { mat: 'brick', tint: '#c8a373' },
  red: Paint = { mat: 'dressed', tint: '#886458' },
  sill: Paint = { mat: 'stone', tint: '#654c44' },
  plinth: Paint = { mat: 'dressed', tint: '#85766b' },
  slate: Paint = { mat: 'roof-slate', tint: '#505156' },
  iron: Paint = { mat: 'metal', tint: '#514d4b' },
  clinker: Paint = { mat: 'brick-fine', tint: '#9d6353' },
  light: Paint = { mat: 'concrete', tint: '#d2cebf' },
  flat: Paint = { mat: 'roof-flat', tint: '#6f7071' }
const spread = (n: number, w: number) => Array.from({ length: n }, (_, i) => ((i + 0.5) * w) / n)

const fired: Paint = { mat: 'brick', tint: '#a66042' },
  roll: Paint = { mat: 'brick', tint: '#bd8f5c' },
  coping: Paint = { mat: 'stone', tint: '#564741' },
  mortar: Paint = { mat: 'stone', tint: '#846345' }

// A full bay between the brick strips. The lower wall is plain, the upper two floors
// have one red course in four. Cut the bond off at the arch, including on blind bays.
function brickBay(floor: number, blind = false) {
  const part = new Part(),
    m = part.m,
    f = front(),
    half = 1.21,
    middle = floor === 1,
    r = middle ? 0.76 : 0.735,
    h = middle ? 3.46 : 3.01,
    spring = h - r,
    top = [3.59, 4.2, 3.46][floor],
    deep = 0.36,
    steps = 36,
    arc = (radius: number, angle: number): V2 => [radius * Math.sin(angle), spring + radius * Math.cos(angle)],
    curve = (radius: number) => Array.from({ length: steps + 1 }, (_, i) => arc(radius, (i / steps - 0.5) * Math.PI)),
    line: V2[] = [[-r, 0], ...curve(r), [r, 0]]
  // Two rounded brick edges step down to the timber frame or the recessed infill.
  // Lay the texture along the curve. Projecting it separately onto each
  // segment makes the joints jump every few degrees.
  const profile: V2[] = [
    [-deep, 0],
    [-0.275, 0],
    [-0.246, 0.02],
    [-0.231, 0.055],
    [-0.248, 0.092],
    [-0.15, 0.092],
    [-0.11, 0.115],
    [-0.101, 0.152],
    [-0.116, 0.184],
    [0, 0.184],
  ]
  m.paint(roll)
  for (let k = 1; k < profile.length; k++) {
    const [d0, r0] = profile[k - 1],
      [d1, r1] = profile[k],
      length = Math.hypot(d1 - d0, r1 - r0)
    m.sheet(2, line.length, (row, col) => {
      const [x, z] = line[col],
        [d, offset] = profile[k - 1 + row]
      const nx = x / r,
        nz = Math.max(z - spring, 0) / r
      const v = col === 0 ? 0 : col === line.length - 1 ? 2 * spring + Math.PI * r : spring + ((col - 1) * Math.PI * r) / steps
      return {
        p: f.at(x + nx * offset, z + nz * offset, d),
        n: [(-nx * (d1 - d0)) / length, -(r1 - r0) / length, (-nz * (d1 - d0)) / length],
        u: d + offset,
        v,
      }
    })
  }
  if (blind) m.face(line.map(([x, z]) => f.at(x, z, -deep)).reverse(), { mat: 'brick', tint: '#946945' })
  else
    part.panes.add(
      f,
      -r,
      0,
      r,
      h,
      -deep,
      {
        w: 2 * r,
        h,
        arch: r,
        sill: 0,
        deep,
        room: 'office',
        sashes: 2,
        bars: [1, 1],
        transom: spring / h,
        frame: '#89603b',
        fw: 0.086,
      },
      0.3,
    )

  // The head is laid radially. Share the actual outer edge with the coursed field
  // so there is no second sheet of brickwork flickering over the first.
  const inside = r + 0.184,
    outside = inside + 0.19,
    edge = curve(outside),
    bricks = ['#d3a168', '#cf9d62', '#c99861', '#d8a870', '#c89459']
  for (let i = 0; i < steps; i++) {
    const a = arc(inside, (i / steps - 0.5) * Math.PI),
      b = arc(inside, ((i + 1) / steps - 0.5) * Math.PI)
    const joint = (p: V2, q: V2): V2 => [p[0] + (q[0] - p[0]) * 0.13, p[1] + (q[1] - p[1]) * 0.13]
    const x = joint(a, b),
      y = joint(edge[i], edge[i + 1])
    const wedge = (pts: V2[], p: Paint) =>
      m.face(
        pts.map(([x, z]) => f.at(x, z)),
        p,
      )
    wedge([a, x, y, edge[i]], mortar)
    wedge([x, b, edge[i + 1], y], { mat: 'stone', tint: bricks[i % bricks.length] })
  }
  const span = floor ? half + 0.025 : inside + 0.04
  sweep(
    m,
    [
      [-span, 0],
      [span, 0],
    ],
    [
      [0, -0.17],
      [0.13, -0.17],
      [0.15, -0.115],
      [0.226, -0.1],
      [0.226, -0.055],
      [0, 0],
      [-deep, 0],
    ],
    0,
    coping,
  )
  for (const d of [-1, 1]) f.block(m, d * inside - 0.058, 0, d * inside + 0.058, 0.165, -0.095, 0.035, sill)
  part.stain('sill', f, -span, -0.77, span, -0.17, 0.54)
  if (floor === 0) {
    // Leave the entire plain field in the parent wall to keep a single running bond.
    const outline: V2[] = [[-inside, 0], [-inside, spring], ...edge, [inside, spring], [inside, 0]]
    return { part, ring: (face: Face, u: number, v: number) => outline.map(([x, z]) => face.at(u + x, v + z)).reverse() }
  }
  // Slice the spandrel at the bed joints, with the same brick texture scale
  // across both colours. Each slice ends exactly on the sloping wedge.
  const left: V2[] = [[-inside, 0], [-inside, spring], ...edge.slice(0, steps / 2 + 1)]
  const cuts = [0, spring, top, ...left.map(p => p[1])]
  for (let z = 0.12; z < top; z += 0.32) cuts.push(z, Math.min(top, z + 0.08))
  const levels = [...new Set(cuts)].sort((a, b) => a - b)
  let k = 1
  for (let j = 1; j < levels.length; j++) {
    const lo = levels[j - 1],
      hi = levels[j]
    if (hi - lo < 0.00001) continue
    while (k < left.length && left[k][1] <= lo) k++
    const extent = (z: number) => {
      if (k === left.length) return 0
      const [x, y] = left[k - 1],
        [xx, yy] = left[k]
      return -x - ((xx - x) * (z - y)) / (yy - y)
    }
    const a = extent(lo),
      b = extent(hi),
      paint = ((lo + hi) / 2 + 0.2) % 0.32 < 0.08 ? fired : buff
    m.face([f.at(-half, lo), f.at(-a, lo), f.at(-b, hi), f.at(-half, hi)], paint)
    m.face([f.at(a, lo), f.at(half, lo), f.at(half, hi), f.at(b, hi)], paint)
  }
  return { part, ring: holeOf(2 * half, top) }
}

// The shafts stand in pairs on the corner piers, singly between the small arches.
// A plain recessed panel stands in for carving we cannot identify.
function shaft(radius: number, h: number) {
  const part = new Part(),
    m = part.m
  lathe(
    m,
    [0, 0, 0],
    [
      [radius * 1.35, 0],
      [radius * 1.35, 0.065],
      [radius, 0.105],
      [radius * 1.18, 0.14],
      [radius, 0.19],
      [radius, h - 0.24],
      [radius * 1.2, h - 0.22],
      [radius * 1.2, h - 0.18],
      [radius, h - 0.16],
      [radius * 1.44, h - 0.06],
      [radius * 1.44, h],
    ],
    10,
    red,
  )
  box(m, [0, 0, h - 0.065], radius * 3.1, radius * 3.1, 0.08, 0, sill, true)
  return part
}
function plaque(width: number, height: number) {
  const part = new Part(),
    f = front()
  f.block(part.m, -width / 2, 0, width / 2, height, 0, 0.12, red)
  f.panel(part.m, -width * 0.345, height * 0.17, width * 0.345, height * 0.83, 0.132, coping)
  f.panel(part.m, -width * 0.3, height * 0.216, width * 0.3, height * 0.784, 0.145, { mat: 'rustic', tint: '#78554a', uv: 5 })
  return part
}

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
      {
        w,
        h,
        arch,
        sashes: n,
        transom: arch ? 0.72 : 0,
        bars: [1, 1],
        frame: arch ? '#89603b' : '#553f2e',
        fw: 0.078,
        deep: 0.25,
        surround: border,
        trim: p,
      },
      fine,
    )
    return { part, ring: holeOf(w, h, arch) }
  }
  const low = opening(1.05, 1.16, 0, plinth, 2, 0),
    standard = opening(1.47, 3.01, 0.735, buff),
    tall = opening(1.52, 3.46, 0.76, buff),
    large = opening(2.07, 3.6, 1.035, red, 3, 0.23),
    pair = opening(1.02, 2.4, 0.51, red, 2, 0.13),
    small = opening(1.25, 2.4, 0.625, red),
    blank = new Part()
  // Glazed bays keep their panes in the distant version. Leave blind bays solid.
  const plain = [standard, tall, standard],
    closed = plain.map(b => ({ ...b, part: blank }))
  const baysOpen = fine ? plain.map((_, i) => brickBay(i)) : plain,
    baysClosed = fine ? closed.map((_, i) => brickBay(i, true)) : closed
  const dentil = new Part(),
    bracket = new Part()
  const face = front()
  face.block(dentil.m, -0.066, 0, 0.066, 0.36, 0, 0.115, red)
  face.block(dentil.m, -0.084, 0.335, 0.084, 0.395, 0, 0.13, sill)
  face.block(dentil.m, -0.097, 0.395, 0.097, 0.475, 0, 0.16, red)
  sweep(
    bracket.m,
    [
      [-0.072, 0],
      [0.072, 0],
    ],
    [
      [0.05, 0],
      [0.14, 0.015],
      [0.2, 0.15],
      [0.34, 0.235],
      [0.34, 0.3],
      [0.05, 0.3],
    ],
    0,
    red,
  )
  const cornerShaft = shaft(0.085, 2.88),
    galleryShaft = shaft(0.102, 1.91),
    panel = plaque(0.58, 0.615),
    tablet = plaque(0.84, 0.72)
  // A single mitred stone pier turns the corner. Two independent straights
  // would leave a slot between their faces and exposed ends on every band.
  function pilaster(w: number, turn = false) {
    const pier = new Part(),
      cap = new Part(),
      f = front()
    const path: V2[] = turn
      ? [
          [0, 2 * w],
          [0, 0],
          [2 * w, 0],
        ]
      : [
          [-w, 0],
          [w, 0],
        ]
    sweep(
      pier.m,
      path,
      [
        [0, -0.32],
        [0.31, -0.32],
        [0.31, 17.4],
        [0, 17.4],
      ],
      0,
      red,
    )
    if (!fine) return pier
    for (const z of [2.78, 7.15, 8.15, 12.53, 13.43])
      sweep(
        pier.m,
        path,
        [
          [0.29, 0],
          [0.34, 0.015],
          [0.402, 0.073],
          [0.402, 0.13],
          [0.3, 0.18],
        ],
        z,
        sill,
      )
    for (const x of [-w * 0.58, w * 0.58]) cap.on(f, cornerShaft, x, 13.61, 0.337)
    if (w > 0.25) cap.on(f, panel, 0, 12.78, 0.292)
    const peak = 17.47
    cap.m.face([f.at(-w, 16.5, 0.36), f.at(w, 16.5, 0.36), f.at(0, peak, 0.36)], red)
    f.block(cap.m, -w, 16.46, w, 16.53, 0.3, 0.38, sill)
    mould(
      cap.m,
      f,
      [
        [-w, 16.52],
        [0, peak],
        [w, 16.52],
      ],
      [
        [0.3, -0.09],
        [0.43, -0.07],
        [0.455, 0],
        [0.3, 0.033],
      ],
      sill,
    )
    if (turn) {
      pier.put(cap, [w - 0.155, 0, 0])
      pier.put(cap, [0, w - 0.155, 0], -Math.PI / 2)
    } else pier.put(cap, [0, 0, 0])
    return pier
  }
  const corner = pilaster(0.455, true),
    straight = pilaster(0.455),
    narrow = pilaster(0.185)
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      L = Math.hypot(a[0] - b[0], a[1] - b[1]),
      bays =
        ({ 0: 5, 2: 1, 4: 3, 6: 1, 8: 5, 9: 6, 11: 3, 12: 4, 13: 4, 18: 1, 23: 4, 24: 4, 25: 3, 26: 6 } as Record<number, number>)[i] ?? 0,
      central = i === 4 || i === 2 || i === 6,
      publicSide = i <= 11 || i >= 25,
      wing = publicSide && !central && bays > 0,
      left = wing ? (i === 8 ? 0.18 : i === 26 ? 0.455 : 0.91) : 0,
      right = wing ? (i === 0 ? 0.18 : i === 25 ? 0.455 : 0.91) : 0,
      bay = bays ? (L - left - right) / bays : 0,
      axes = spread(bays, L - left - right).map(u => u + left),
      lower: Opening[] = [],
      upper: Opening[] = []
    for (const [j, u] of axes.entries()) {
      // In the long eastern return the last three lower axes and the last two
      // top lights have been filled with brick inside their original arches.
      const window = (level: number) => {
        if (!wing) return plain[level]
        return (i === 26 && j >= (level === 2 ? 4 : 3) ? baysClosed : baysOpen)[level]
      }
      // The lower centre is deliberately a continuous stone field.
      if (i !== 4) {
        lower.push({ u, v: 1.13, ...low })
        upper.push({ u, v: 3.47, ...(central ? small : window(0)) })
      }
      if (central) {
        upper.push({ u, v: 8.45, ...large })
        for (const d of [-bay / 4, bay / 4]) upper.push({ u: u + d, v: 13.6, ...pair })
      } else {
        // Where the overhead link meets the brick wall there is no exposed middle bay.
        if (i !== 9 || j !== 2) upper.push({ u, v: 8.4, ...window(1) })
        upper.push({ u, v: 12.95, ...window(2) })
      }
    }
    wall(out, a, b, -0.45, 2.86, plinth, lower, fine)
    const stone = i > 0 && i < 8
    const f = wall(out, a, b, 2.86, central ? 8.23 : 18.26, stone ? red : buff, central ? upper.filter(h => h.v < 8) : upper, fine)
    if (central)
      wall(
        out,
        a,
        b,
        8.23,
        18.26,
        buff,
        upper.filter(h => h.v > 8),
        fine,
      )
    if (i === 2 || i === 6) {
      for (const u of [0.08, L - 0.08]) out.on(f, narrow, u, 0)
    }
    if ([0, 9, 11, 12, 25].includes(i)) out.on(f, corner, 0, 0)
    if (i === 9) out.on(f, straight, L - 0.455, 0)
    if (i === 26) out.on(f, straight, 0, 0)
    if (!fine || !publicSide) continue
    for (const u of spread(Math.round(L / 0.295), L)) out.on(f, dentil, u, 17.12)
    for (const u of spread(Math.round(L / 0.6), L)) out.on(f, bracket, u, 17.74)
    if (central) {
      // The centre reads red from a distance, but the two upper arcades sit in
      // buff spandrels. Pair each tall arch with two much narrower lights.
      for (const z of [8.14, 12.41, 13.37, 16.08, 16.93]) f.block(m, 0, z, L, z + 0.155, 0, 0.175, sill)
      f.block(m, 0, 12.55, L, 13.37, 0, 0.065, red)
      f.block(m, 0, 16.23, L, 16.93, 0, 0.084, red)
      for (const u of spread(2 * bays, L)) out.on(f, tablet, u, 12.59, 0.015)
      for (const x of spread(2 * bays, L).slice(1)) out.on(f, galleryShaft, x - L / (4 * bays), 13.56, 0.105)
      for (const x of axes.slice(1)) {
        const u = x - L / (2 * bays)
        f.block(m, u - 0.18, 8.29, u + 0.18, 12.49, 0, 0.13, red)
        f.block(m, u - 0.235, 10.94, u + 0.235, 11.105, 0.12, 0.195, sill)
      }
      if (i === 4) for (const x of [0.091, L - 0.091]) out.on(f, narrow, x, 0)
    } else if (bays) {
      for (const u of axes) {
        f.block(m, u - 1.21, 16.405, u + 1.21, 16.89, 0, 0.039, sill)
        for (let j = -4; j <= 4; j++) out.on(f, dentil, u + j * 0.26, 16.42, 0.035)
        for (const z of [7.46, 7.78]) f.panel(m, u - 1.245, z, u + 1.245, z + 0.08, 0.016, fired)
      }
      for (const u of axes.slice(1).map(x => x - bay / 2)) {
        const w = (bay - 2.42) / 2
        f.block(m, u - w, 8.25, u + w, 16.99, 0, 0.118, buff)
        out.on(f, panel, u, 7.35)
      }
    }
    if (wing && i !== 0 && i !== 8) {
      const pipe = left + 0.09
      tube(m, [f.at(pipe, 0.28, 0.14), f.at(pipe, 17.67, 0.14), f.at(pipe, 17.93, 0.488), f.at(pipe, 18.3, 0.488)], 0.068, 10, iron, true)
      out.stain('damp', f, pipe - 0.12, 0.42, pipe + 0.12, 1.77, 0.68)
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
    'https://commons.wikimedia.org/wiki/File:Muenster_Amtsgericht_4619.jpg',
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
