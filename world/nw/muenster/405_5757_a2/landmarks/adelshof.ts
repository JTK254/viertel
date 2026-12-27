// Am Stadtgraben. The survey stores two straight chords of the bend. Fit one quadratic
// through the three measured points, using distance along the end-to-end chord as u.
import { hole } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { add, unit, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { porch } from './adelshof-porch.ts'
import { roof } from './adelshof-roof.ts'
import { casement } from './adelshof-windows.ts'

const DATUM = 55.94,
  EAVE = 67.02 - DATUM,
  BASE = 2.2,
  DOOR = 14.11
const STONE: Paint = { mat: 'stone', tint: '#d7bf92' },
  ZINC: Paint = { mat: 'metal', tint: '#49423b' },
  BRICK: Paint = { mat: 'brick', tint: '#9d5544' }
const face = (a: V3, b: V3) => new Face(a, unit([b[1] - a[1], a[0] - b[0], 0]))
// Fit the bend jointly in IMG 0775 and IMG 0773. The four bays on
// Georgskommende are measured along the return in IMG 0775.
const axes = [1.87, 4.94, 7.53, 10.26, 13.08],
  south = [2.4, 5.44, 8.42, 11.39]
type Bay = { u: number; v: number; w: number; h: number; part: Part }

export function adelshof(root: Part, o: V3, fine: boolean) {
  const out = new Part(),
    m = out.m
  root.put(out, [-o[0], -o[1], DATUM - o[2]])
  const N: V3 = [70.08, 230.37, 0],
    S: V3 = [81.11, 211.8, 0],
    end: V3 = [95.91, 218.56, 0],
    corner: V3 = [89.41, 222.96, 0],
    rear: V3 = [93.15, 224.68, 0],
    back: V3 = [80.17, 237.01, 0]
  const chord = face(N, S),
    len = chord.uv(S)[0],
    at = (u: number) => chord.at(u, 0, -0.006756 * u * (len - u)),
    street = face(S, end)
  const lower = casement(1.23, 2.52, fine),
    upper = casement(1.22, 2.19, fine),
    cellar = casement(1.03, 1.08, fine, true),
    short = casement(1.03, 0.82, fine, true),
    small = casement(1, 1.26, fine)
  const bays = (us: number[], road = false) =>
    us.flatMap((u, i) => [
      { u, v: 3.37, w: 1.23, h: 2.52, part: lower },
      { u, v: 7.86, w: 1.22, h: 2.19, part: upper },
      ...(road && i === 3 ? [] : [{ u, v: road ? 0.73 : 0.48, w: 1.03, h: road ? 0.82 : 1.08, part: road ? short : cellar }]),
    ])
  const flank = bays(axes),
    right = [...bays(south, true), { u: DOOR, v: 4.29, w: 1, h: 1.26, part: small }, { u: DOOR, v: 7.86, w: 1.22, h: 2.19, part: upper }]
  function section(a: V3, b: V3, windows: Bay[], start = 0, arch = false, yard = false) {
    const f = face(a, b),
      w = f.uv(b)[0]
    const sill = windows.filter(t => t.v < BASE),
      high = windows.filter(t => t.v > BASE)
    const cut = (list: Bay[]) => (fine ? list.map(t => hole(f, t.u, t.v, t.w, t.h)) : [])
    const bottom = [f.at(0, BASE), f.at(w, BASE)],
      top = [f.at(w, EAVE), f.at(0, EAVE)]
    if (arch) {
      f.panel(out.hit, 0, -1, DOOR - 1.07, EAVE, 0)
      f.panel(out.hit, DOOR + 1.07, -1, w, EAVE, 0)
      m.face([f.at(0, -1), f.at(DOOR - 1.07, -1), f.at(DOOR - 1.07, BASE), bottom[0]], 'dressed', cut(sill))
      f.panel(m, DOOR + 1.07, -1, w, BASE, 0, 'dressed')
      bottom.splice(
        1,
        0,
        ...Array.from({ length: 25 }, (_, i) =>
          f.at(DOOR - 1.07 * Math.cos((i * Math.PI) / 24), BASE + 1.07 * Math.sin((i * Math.PI) / 24)),
        ),
      )
      porch(out, new Face(f.at(DOOR, 0), f.n), fine)
    } else {
      f.panel(out.hit, 0, -1, w, EAVE, 0)
      m.face([f.at(0, -1), f.at(w, -1), bottom[1], bottom[0]], { mat: 'plaster', tint: yard ? '#c6b393' : '#b8aa96' }, cut(sill))
    }
    if (!fine || yard) m.face([...bottom, ...top], BRICK, cut(high))
    else {
      // A recessed inner leaf seals sub-pixel cracks where long mortar beds
      // meet the shorter brick faces after the landmark is quantised.
      const inset = (q: V3) => add(q, f.n, -0.09)
      m.face(
        [...bottom, ...top].map(inset),
        BRICK,
        cut(high).map(r => r.map(inset)),
      )
      masonry(out, f, start, w, high, arch)
      if (!arch) wires(out, f, w, start, sill)
      out.stain('ledge', f, 0, EAVE - 0.78, w, EAVE - 0.51, 0.8, 0.013)
    }
    for (const t of windows) out.on(f, t.part, t.u, t.v, fine ? 0 : 0.04)
  }
  const cuts = [0, ...axes.flatMap(u => [u - 0.91, u + 0.91]), 15, 16, 17, 18, 19, 20, 21, len]
  // Each casement sits on one tangent. Maximum departure from the curve is 6 mm.
  const path = cuts.map(at)
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      x = cuts[i - 1],
      w = face(a, b).uv(b)[0]
    section(
      a,
      b,
      flank.filter(t => t.u > x && t.u < cuts[i]).map(t => ({ ...t, u: w / 2 })),
      x,
    )
  }
  section(S, end, right, 0, true)
  // Courtyard openings are inferred. Keep both rows and leave the party wall blind.
  const hidden = (a: V3, b: V3, n: number) => {
    const w = face(a, b).uv(b)[0]
    section(
      a,
      b,
      Array.from({ length: n }, (_, i) => (w * (i + 0.5)) / n).flatMap(u => [
        { u, v: 3.37, w: 1.23, h: 2.52, part: lower },
        { u, v: 7.86, w: 1.22, h: 2.19, part: upper },
      ]),
      0,
      false,
      true,
    )
  }
  hidden(end, rear, 0)
  hidden(rear, corner, 1)
  hidden(corner, back, 5)
  hidden(back, N, 4)
  const foot = [...path, end, rear, corner, back]
  trim(out, foot, path.length - 1, street, fine)
  roof(out, path, end, rear, corner, back, EAVE, fine, at)
}

/** Lay the red faces and the lime joints in one plane. At street height a second
 * layer for the bricks would float off the mortar, and at distance it would flicker.
 * Register the 14 courses and five stretchers of red_brick_03 to the same origin
 * across every piece of the curve. The joints follow the texture, as on the
 * Krameramtshaus. The hotter orange infill has a toothed edge in photograph C. */
function masonry(out: Part, f: Face, start: number, w: number, high: Bay[], arch: boolean) {
  const m = out.m,
    joints = [
      [0.105, 0.343, 0.594, 0.802, 1.035],
      [0.22, 0.461, 0.676, 0.915, 1.153],
    ],
    joint = (i: number, j: number) => 1.17 * Math.floor(i / 5) + joints[j % 2][(i + 5) % 5] - start,
    rand = random('Adelshof ' + start),
    lime: Paint = { mat: 'stone', tint: arch ? '#ac998e' : '#cec2ae' }
  const piece = (a: number, b: number, y: number, z: number, p: Paint) => {
    if (b - a < 0.0001) return
    // Keep the dark bevel in the texture off the new lime joints.
    const first = m.verts,
      dx = p === lime ? 0 : Math.min(0.014, (b - a) * 0.07),
      dy = p === lime ? 0 : 0.009
    m.paint(p)
    for (const [x, v] of [
      [a, y],
      [b, y],
      [b, z],
      [a, z],
    ])
      m.vert(...f.at(x, v), ...f.n, (x + start + (x === a ? dx : -dx)) / 1.17, (v - BASE + (v === y ? dy : -dy)) / 1.17)
    m.tri(first, first + 1, first + 2)
    m.tri(first, first + 2, first + 3)
  }
  for (let j = 0; j < 102; j++) {
    const y = BASE + (j * 1.17) / 14,
      z = y + 1.17 / 14,
      bed = y + 0.014
    // Stop just inside the jambs. Even a full course crossing the arch spring
    // ends under the stone. No brick can span a pane or the vaulted entrance.
    const gaps = high.filter(t => z + 0.009 > t.v && y < t.v + t.h).map(t => [t.u - t.w / 2, t.u + t.w / 2])
    if (arch && y < BASE + 1.07) {
      const x = Math.sqrt(1.07 ** 2 - (y - BASE) ** 2)
      gaps.push([DOOR - x, DOOR + x])
    }
    let left = 0
    for (const [right, next] of [...gaps.sort((a, b) => a[0] - b[0]), [w, w]]) {
      if (right <= left) continue
      piece(left, right, bed - 0.005, bed + 0.005, lime)
      for (let i = Math.floor((left + start) / 1.17) * 5 - 1; joint(i, j) < right; i++) {
        const a = joint(i, j),
          b = joint(i + 1, j),
          u = start + (a + b) / 2
        if (b <= left) continue
        const repair = !arch && j < 79 && u > 18.12 + rand.range(-0.2, 0.22) && u < 20.02 + rand.range(-0.12, 0.15)
        const tint = repair
          ? rand.pick(['#b25030', '#ac4c30', '#b95531', '#a84732'])
          : rand.pick(['#884731', '#824339', '#ac5e41', '#9a5141', '#824e49', '#964d40', '#944535'])
        piece(Math.max(left, a), Math.min(right, a + 0.01), bed + 0.005, z + 0.009, lime)
        piece(Math.max(left, a + 0.01), Math.min(right, b), bed + 0.005, z + 0.009, { mat: 'brick', tint, k: rand.range(0.95, 1.095) })
      }
      left = next
    }
  }
}

function trim(out: Part, foot: V3[], n: number, street: Face, fine: boolean) {
  const m = out.m
  sweep(
    m,
    foot,
    fine
      ? [
          [0, -0.52],
          [0.057, -0.51],
          [0.065, -0.464],
          [0.13, -0.436],
          [0.13, -0.399],
          [0.095, -0.383],
          [0.1, -0.21],
          [0.21, -0.162],
          [0.26, -0.1],
          [0.32, -0.05],
          [0.32, 0],
          [0, 0.05],
        ]
      : [
          [0, -0.47],
          [0.16, -0.19],
          [0.32, 0],
          [0, 0.05],
        ],
    EAVE,
    STONE,
    true,
  )
  sweep(
    m,
    foot,
    [
      [0.25, -0.11],
      [0.31, -0.137],
      [0.375, -0.107],
      [0.4, -0.038],
      [0.4, 0.01],
      [0.23, 0.01],
    ],
    EAVE,
    ZINC,
    true,
  )
  if (!fine) return
  sweep(
    m,
    foot,
    [
      [0.393, -0.025],
      [0.417, -0.021],
      [0.419, 0.013],
      [0.398, 0.016],
    ],
    EAVE,
    ZINC,
    true,
  )
  // A zinc apron covers the top of the cornice up to the first row of pantiles.
  sweep(
    m,
    foot,
    [
      [0.31, 0.014],
      [0.27, 0.023],
      [-0.07, 0.089],
    ],
    EAVE,
    ZINC,
    true,
  )
  // The plinth ledge stops at the impost blocks.
  const belt: V2[] = [
    [0, -0.103],
    [0.032, -0.1],
    [0.059, -0.049],
    [0.067, -0.02],
    [0.067, 0.022],
    [0, 0.036],
  ]
  sweep(m, [...foot.slice(-3), ...foot.slice(0, n + 1), street.at(DOOR - 1.37, 0)], belt, BASE, STONE)
  sweep(m, [street.at(DOOR + 1.37, 0), foot[n + 1]], belt, BASE, STONE)
  // Alternating long and short returns. The bevel and the bed separate the
  // stones, so a second ashlar pattern doesn't run through the middle of one.
  const ran = random('Adelshof sandstone')
  for (const i of [0, n, n + 1]) {
    const a = foot[(i + foot.length - 1) % foot.length],
      b = foot[i],
      c = foot[i + 1],
      left = face(a, b),
      right = face(b, c),
      height = (EAVE - 0.5 - BASE) / 26
    for (let j = 0; j < 26; j++) {
      const z = BASE + j * height,
        width = j % 2 ? 0.43 : 0.72,
        paint: Paint = { mat: 'stone', tint: '#d7c299', k: ran.range(0.91, 1.06) }
      const l = left.at(left.uv(b)[0] - width, 0),
        r = right.at(width, 0)
      sweep(
        m,
        [l, b, r],
        [
          [0, 0.003],
          [0.034, 0.003],
          [0.048, 0.013],
          [0.048, height - 0.015],
          [0.039, height - 0.006],
          [0, height - 0.006],
        ],
        z,
        paint,
      )
    }
  }
  const down = (f: Face, u: number) => {
    const at = (z: number, d = 0.106) => f.at(u, z, d)
    tube(
      m,
      [
        at(-0.4, 0.146),
        at(1.46, 0.146),
        at(1.64),
        at(EAVE - 0.66),
        at(EAVE - 0.53, 0.144),
        at(EAVE - 0.33, 0.305),
        at(EAVE - 0.106, 0.325),
      ],
      0.057,
      10,
      ZINC,
    )
    for (const z of [0.32, 1.43, 3.8, 6.21, 8.74, EAVE - 0.73]) {
      const d = z < 1.6 ? 0.146 : 0.106
      f.block(m, u - 0.021, z - 0.025, u + 0.021, z + 0.025, 0, d, ZINC)
      tube(m, [at(z - 0.03, d), at(z + 0.03, d)], 0.068, 10, ZINC, true)
    }
    out.stain('damp', f, u - 0.22, 0.05, u + 0.2, 1.6, 0.75)
  }
  down(street, 0.81)
  const north = face(foot[foot.length - 1], foot[0])
  down(north, north.uv(foot[0])[0] - 0.9)
}

// Light wire trellis and its darker fixing plates in IMG 0773. The mesh stops
// at the cellar reveals and wraps round the same bend as the rendered base.
function wires(out: Part, f: Face, w: number, start: number, openings: Bay[]) {
  const wire: Paint = { mat: 'paint', tint: '#82776a' },
    m = out.m,
    a = openings.length ? w / 2 - 0.65 : w,
    b = w - a
  for (let j = 0; j <= 15; j++) {
    const h = 0.29 + 0.104 * j
    if (h < 1.702 && openings.length) {
      f.panel(m, 0, h, a, h + 0.005, 0.022, wire)
      f.panel(m, b, h, w, h + 0.005, 0.022, wire)
    } else f.panel(m, 0, h, w, h + 0.005, 0.022, wire)
  }
  for (let i = Math.ceil(start / 0.104); i * 0.104 < start + w; i++) {
    const x = i * 0.104 - start,
      low = openings.length && x > a && x < b ? 1.746 : 0.29
    f.panel(m, x, low, x + 0.005, 1.855, 0.018, wire)
    if (i % 8 === 0) for (const y of [0.6, 1.23, 1.85]) if (y > low) f.block(m, x - 0.016, y - 0.016, x + 0.016, y + 0.016, 0, 0.03, ZINC)
  }
}
