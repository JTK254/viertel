// The two apartment houses behind the garden wall, numbers 26 and 28. Both have the same plan, turned by half a turn: four low corner
// pavilions under glass pyramids, taller bays between them, a slate-clad storey set back on top with a terrace on each side,
// and a flat link in the middle.
import { holeOf, stoneWindow, type Opening, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'

const WALL: Paint = { mat: 'plaster', tint: '#a9a294' },
  WHITE: Paint = { mat: 'paint', tint: '#cfd0cc' },
  SLATE: Paint = { mat: 'metal', tint: '#3b4146' },
  ROOF: Paint = { mat: 'roof-slate', tint: '#565b5e' },
  EDGE: Paint = { mat: 'metal', tint: '#b4b8b8' },
  GLASS: Paint = { mat: 'lacquer', tint: '#33567c' },
  STEEL: Paint = { mat: 'metal', tint: '#8d9392' },
  DECK: Paint = { mat: 'paving', tint: '#a39c8c' }
// Heights above z = 0: eaves of the pavilions, top of the glass, terrace, eaves and ridge of the upper roof
const FOOT = -1.4,
  LOW = 7.6,
  GLASS_TOP = 10.9,
  TERRACE = 9.4,
  EAVES = 12,
  RIDGE = 14.1
// Half sizes, from the survey (outer walls) and the aerial picture (upper roof)
const PX = 8.32,
  PY = 9.17,
  BAY = 3.86,
  BAY_Y = 10.2,
  MID = 3.86,
  RX = 5.75,
  RY = 7.5,
  CUT = 1.2

/** Height of the upper roof over a point: four slopes over a rectangle. */
const roofZ = (x: number, y: number) => EAVES + ((RIDGE - EAVES) / RX) * Math.max(0, Math.min(RX - Math.abs(x), RY - Math.abs(y)))
/** The stepped outline of the upper storey, `i` metres inside the edge of its roof. */
const cross = (i: number): V2[] => {
  const a = BAY - i,
    b = RX - CUT - i,
    c = RX - i,
    A = RY - i,
    B = RY - CUT - i,
    C = MID - i,
    q: V2[] = [
      [a, -A],
      [a, -B],
      [b, -B],
      [b, -C],
      [c, -C],
    ],
    r = q.map(([x, y]): V2 => [x, -y]).reverse(),
    right = [...q, ...r]
  return [...right, ...right.map(([x, y]): V2 => [-x, -y])]
}
function rail(m: Mesh, path: V2[], z: number, fine: boolean, crossed = false) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(L / (crossed ? 1.25 : fine ? 0.14 : 2))),
      at = (k: number, h: number): V3 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, z + h]
    tube(m, [at(0, 1), at(n, 1)], 0.025, 4, STEEL)
    tube(m, [at(0, 0.08), at(n, 0.08)], 0.015, 4, STEEL)
    for (let k = 0; k <= n; k++) tube(m, [at(k, 0), at(k, 1)], crossed ? 0.02 : 0.008, 3, STEEL)
    if (crossed)
      for (let k = 0; k < n; k++) {
        tube(m, [at(k, 0.08), at(k + 1, 1)], 0.012, 3, STEEL)
        tube(m, [at(k + 1, 0.08), at(k, 1)], 0.012, 3, STEEL)
      }
  }
}
/** Slope of glass with metal bars: lower left, lower right, upper right, upper left. */
function glazed(m: Mesh, q: [V3, V3, V3, V3], fine: boolean, columns = 5, rows = 4) {
  m.face(q, GLASS)
  if (!fine) return
  const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  for (let i = 0; i <= columns; i++) tube(m, [mix(q[0], q[1], i / columns), mix(q[3], q[2], i / columns)], 0.035, 4, STEEL)
  for (let i = 1; i <= rows; i++) tube(m, [mix(q[0], q[3], i / rows), mix(q[1], q[2], i / rows)], 0.022, 4, STEEL)
}

function tower(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    frame = { frame: '#e4e5e1', surround: 0, sill: 0, room: 'home' as const, transom: 0, trim: WHITE },
    pair = stoneWindow({ ...frame, w: 2.3, h: 1.75, sashes: 2, bars: [1, 1], fw: 0.1, deep: 0.12 }, fine),
    big = stoneWindow({ ...frame, w: 2.1, h: 2.3, sashes: 2, bars: [1, 1], fw: 0.1, deep: 0.1 }, fine),
    door = stoneWindow({ ...frame, w: 1.5, h: 2.1, sashes: 2, bars: [1, 1], fw: 0.1, deep: 0.1 }, fine),
    slim = stoneWindow({ ...frame, w: 0.75, h: 2.4, sashes: 1, bars: [1, 5], fw: 0.09, deep: 0.1 }, fine),
    row = (part: Part, w: number, h: number, us: number[], v: number): Opening[] => us.map(u => ({ u, v, part, ring: holeOf(w, h) }))

  // White box window of the pavilions: tall, with many cross bars, glass on three sides
  const oriel = new Part()
  {
    const W = 1.5,
      D = 0.42,
      H = 2.75,
      front = new Face([-W / 2, -D, 0], [0, -1, 0]),
      look = { ...frame, w: W, h: H, sill: 0, sashes: 1, bars: [1, 5] as [number, number], fw: 0.13, deep: 0, arch: 0 }
    box(oriel.m, [0, -D / 2, -0.12], W + 0.04, D + 0.04, 0.12, 0, WHITE, true)
    box(oriel.m, [0, -D / 2, H], W + 0.04, D + 0.04, 0.12, 0, WHITE, true)
    oriel.panes.add(front, 0, 0, W, H, 0, look, 0.4)
    for (const s of [-1, 1])
      oriel.panes.add(new Face([(s * W) / 2, s > 0 ? -D : 0, 0], [s, 0, 0]), 0, 0, D, H, 0, { ...look, w: D, fw: 0.08 }, 0.7)
  }

  // Corner pavilions: walls, dark fascia on brackets, glass pyramid leaning on the storey behind
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const ring: V2[] = [
          [sx * PX, sy * PY],
          [sx * 3, sy * PY],
          [sx * 3, sy * 3],
          [sx * PX, sy * 3],
        ],
        ccw = sx * sy > 0 ? ring : [...ring].reverse()
      ccw.forEach((a, i) => {
        const b = ccw[(i + 1) % 4]
        const outerY = Math.abs(a[1]) === PY && Math.abs(b[1]) === PY,
          outerX = Math.abs(a[0]) === PX && Math.abs(b[0]) === PX
        if (!outerX && !outerY) return
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          corner = Math.abs(a[0]) === PX && Math.abs(a[1]) === PY,
          from = (d: number) => (corner ? d : L - d),
          f = wall(
            out,
            a,
            b,
            FOOT,
            LOW,
            WALL,
            outerX ? [...row(slim, 0.75, 2.4, [from(4.4)], 0.7), ...row(slim, 0.75, 2.4, [from(4.4)], 3.8)] : [],
            fine,
          )
        for (const v of [0.6, 3.65]) out.on(f, oriel, from(outerX ? 2.2 : 2.1), v)
        if (fine) tube(m, [f.at(from(0.35), FOOT, 0.07), f.at(from(0.35), LOW - 0.7, 0.07)], 0.045, 6, STEEL)
        // fascia with small brackets under the gutter
        f.block(m, corner ? -0.12 : 1.2, LOW - 0.75, corner ? L - 1.2 : L + 0.12, LOW, 0, 0.12, SLATE)
        f.block(m, corner ? -0.35 : 1.2, LOW - 0.02, corner ? L - 1.2 : L + 0.35, LOW + 0.12, -0.1, 0.4, EDGE)
        if (fine)
          for (let d = 0.4; d < L - 1.4; d += 0.75) f.block(m, from(d) - 0.03, LOW - 0.3, from(d) + 0.03, LOW - 0.02, 0.1, 0.36, SLATE)
      })
      const X = sx * (RX - CUT),
        Y = sy * (RY - CUT),
        x0 = sx * PX,
        y0 = sy * PY,
        x1 = sx * BAY,
        y1 = sy * MID
      const a: [V3, V3, V3, V3] = [
          [x0, y0, LOW + 0.1],
          [x1, y0, LOW + 0.1],
          [x1, Y, GLASS_TOP],
          [X, Y, GLASS_TOP],
        ],
        b: [V3, V3, V3, V3] = [
          [x0, y1, LOW + 0.1],
          [x0, y0, LOW + 0.1],
          [X, Y, GLASS_TOP],
          [X, y1, GLASS_TOP],
        ],
        turn = (q: [V3, V3, V3, V3]): [V3, V3, V3, V3] => [q[1], q[0], q[3], q[2]]
      glazed(m, sx * sy > 0 ? a : turn(a), fine)
      glazed(m, sx * sy > 0 ? b : turn(b), fine)
      // the glass ends beside the terrace in an upright glazed gable
      const g: V3[] = [
        [x0, y1, LOW],
        [X, y1, LOW],
        [X, y1, GLASS_TOP],
      ]
      m.face(sx * sy > 0 ? g.reverse() : g, GLASS)
      box(out.hit, [(sx * (PX + 3)) / 2, (sy * (PY + 3)) / 2, FOOT], PX - 3, PY - 3, GLASS_TOP - FOOT - 1)
    }

  // The bays in the middle of the front and the back, with a glazed white storey on top
  for (const s of [-1, 1]) {
    const a: V2 = [-s * BAY, s * BAY_Y],
      b: V2 = [s * BAY, s * BAY_Y],
      side = (p: V2, q: V2) => wall(out, p, q, FOOT, TERRACE, WALL, [], fine),
      L = BAY * 2,
      axes = [L / 2 - 1.75, L / 2 + 1.75],
      f = wall(
        out,
        b,
        a,
        FOOT,
        TERRACE,
        WALL,
        [...row(pair, 2.3, 1.75, axes, 1.1), ...row(big, 2.1, 2.3, axes, 3.5), ...row(pair, 2.3, 1.75, axes, 6.95)],
        fine,
      )
    side([b[0], s * 7], b)
    side(a, [a[0], s * 7])
    for (const v of fine ? [3, 6.1, 6.4, 9.0] : []) f.block(m, 0, v, L, v + 0.09, 0, 0.05, WALL)
    if (fine) tube(m, [f.at(L / 2, FOOT, 0.07), f.at(L / 2, TERRACE, 0.07)], 0.05, 6, STEEL)
    if (s < 0) {
      // front of number 28: a rounded balcony with a dark edge on the right half
      const c = L / 2 + 1.75,
        arc: V2[] = Array.from({ length: 9 }, (_, i) => {
          const t = -1 + i / 4,
            p = f.at(c + t * 1.75, 0, 0.35 + 1.05 * Math.sqrt(Math.max(0, 1 - t * t * 0.9)))
          return [p[0], p[1]]
        }),
        e0 = f.at(c - 1.75, 0),
        e1 = f.at(c + 1.75, 0),
        path: V2[] = [[e0[0], e0[1]], ...arc, [e1[0], e1[1]]]
      prism(m, path, 3.2, 3.42, SLATE)
      m.face(path.map(([x, y]): V3 => [x, y, 3.2]).reverse(), WHITE)
      rail(m, path, 3.42, fine)
    } else {
      // front of number 26: a flat rail with crossed bars right across the two doors
      const p = f.at(0.5, 0, 0.12),
        q = f.at(L - 0.5, 0, 0.12)
      rail(
        m,
        [
          [p[0], p[1]],
          [q[0], q[1]],
        ],
        3.42,
        fine,
        true,
      )
    }
    // glazed storey: upright white windows, glass leaning back to the slate storey
    const F = new Face([b[0] * 0.98, b[1] * 0.985, 0], [0, s, 0]),
      W = L * 0.98,
      top = 11.1,
      bandLook = {
        ...frame,
        w: W / 4,
        h: top - TERRACE - 0.35,
        sill: 0,
        sashes: 1,
        bars: [1, 2] as [number, number],
        fw: 0.12,
        deep: 0,
        arch: 0,
      }
    F.block(m, 0, TERRACE - 0.05, W, TERRACE + 0.25, -0.1, 0.05, WHITE)
    for (let i = 0; i < 4; i++) out.panes.add(F, (W * i) / 4, TERRACE + 0.25, (W * (i + 1)) / 4, top - 0.1, 0, bandLook, i / 5)
    F.block(m, 0, top - 0.1, W, top + 0.05, -0.1, 0.08, WHITE)
    const back = BAY_Y * 0.985 - RY + 0.3,
      up = EAVES - 0.25
    glazed(m, [F.at(0, top, 0), F.at(W, top, 0), F.at(W, up, -back), F.at(0, up, -back)], fine, 8, 2)
    m.face([F.at(W, TERRACE, 0), F.at(W, TERRACE, -back), F.at(W, up, -back), F.at(W, top, 0)], GLASS)
    m.face([F.at(0, TERRACE, -back), F.at(0, TERRACE, 0), F.at(0, top, 0), F.at(0, up, -back)], GLASS)
    box(out.hit, [0, s * 8.1, FOOT], L, 4.2, TERRACE + 1.7 - FOOT)
  }

  // Outer side: a white bay glazed on every storey, its roof is a terrace
  const X = -9.82,
    W = MID * 2,
    f = wall(
      out,
      [X, MID],
      [X, -MID],
      FOOT,
      TERRACE,
      WHITE,
      [0.6, 3.55, 6.5].flatMap(v => row(big, 2.1, 2.3, [1.35, W / 2, W - 1.35], v)),
      fine,
    )
  wall(out, [X, -MID], [-PX + 0.5, -MID], FOOT, TERRACE, WHITE, [], fine)
  wall(out, [-PX + 0.5, MID], [X, MID], FOOT, TERRACE, WHITE, [], fine)
  for (const v of fine ? [3.45, 6.4] : []) {
    const p = f.at(0.2, 0, 0.08),
      q = f.at(W - 0.2, 0, 0.08)
    rail(
      m,
      [
        [p[0], p[1]],
        [q[0], q[1]],
      ],
      v,
      fine,
    )
  }
  prism(
    m,
    [
      [X, -MID],
      [PX, -MID],
      [PX, MID],
      [X, MID],
    ],
    TERRACE - 1.75,
    TERRACE,
    WHITE,
    DECK,
  )
  rail(
    m,
    [
      [-RX, MID - 0.1],
      [X + 0.08, MID - 0.1],
      [X + 0.08, -MID + 0.1],
      [-RX, -MID + 0.1],
    ],
    TERRACE,
    fine,
  )
  box(out.hit, [(X + PX) / 2, 0, FOOT], PX - X, W, TERRACE - FOOT)

  // Storey set back on top: slate-grey metal, white doors to the terraces, a low hipped roof with a light edge
  const walls = cross(0.4),
    edge = cross(0)
  walls.forEach((a, i) => {
    const b = walls[(i + 1) % walls.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
      us = Math.abs(a[0]) > 5 && Math.abs(b[0]) > 5 ? [1.3, L / 2, L - 1.3] : L > 1.9 && L < 3 ? [L / 2] : [],
      list = row(door, 1.5, 2.1, us, TERRACE + 0.1)
    m.face(
      [F.at(0, TERRACE - 0.3), F.at(L, TERRACE - 0.3), F.at(L, roofZ(b[0], b[1])), F.at(0, roofZ(a[0], a[1]))],
      SLATE,
      fine ? list.map(o => o.ring(F, o.u, o.v)) : [],
    )
    for (const o of list) out.on(F, o.part, o.u, o.v)
  })
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length],
      [za, zb] = [roofZ(a[0], a[1]), roofZ(b[0], b[1])]
    m.face(
      [
        [a[0], a[1], za - 0.24],
        [b[0], b[1], zb - 0.24],
        [b[0], b[1], zb],
        [a[0], a[1], za],
      ],
      EDGE,
    )
  })
  const h = RY - RX,
    c = RX - CUT,
    d = RY - CUT,
    slope = (r: V2[]) => {
      const up = r.map(([x, y]): V3 => [x, y, roofZ(x, y)])
      m.face(up, ROOF)
      if (fine) m.face(r.map(([x, y]): V3 => [x, y, roofZ(x, y) - 0.2]).reverse(), SLATE)
    }
  for (const s of [-1, 1]) {
    const t = (r: V2[]) => slope(r.map(([x, y]): V2 => [x * s, y * s]))
    t([
      [-BAY, -RY],
      [BAY, -RY],
      [BAY, -d],
      [c, -d],
      [0, -h],
      [-c, -d],
      [-BAY, -d],
    ])
    t([
      [c, -d],
      [c, -MID],
      [RX, -MID],
      [RX, MID],
      [c, MID],
      [c, d],
      [0, h],
      [0, -h],
    ])
  }
  for (const [x, y] of [
    [-4.85, -3],
    [-5, 3.2],
    [5, 0.05],
  ]) {
    box(m, [x, y, TERRACE], 0.95, 1.5, 4.5, 0, SLATE)
    box(m, [x, y, TERRACE + 4.5], 1.1, 1.65, 0.1, 0, EDGE, true)
    if (fine)
      tube(
        m,
        [
          [x, y, TERRACE + 4.5],
          [x, y, TERRACE + 5.4],
        ],
        0.1,
        8,
        EDGE,
        true,
      )
  }
  box(out.hit, [0, 0, TERRACE], RX * 2 - 0.8, MID * 2 - 0.8, 3)
  return out
}

export default landmark({
  title: 'Apartment houses with glass pyramids',
  at: [180.03, 105.37],
  bearing: 146,
  z: 62,
  sources: [
    'Geobasis NRW: footprint and heights (survey); outline of the upper storey, glass pyramids, terraces and chimneys (aerial picture)',
    'Mapillary, "Morina", 10 August 2025, pictures 747059828066779, 1431413331405738, 768064692343741, 758308067000837, 1639982476672319 and 24473311868929891, CC BY-SA 4.0: storeys, white bays, fascia, balconies. The backs are guessed.',
  ],
  build({ fine }) {
    const out = new Part(),
      house = tower(fine),
      next = 22.85
    out.put(house, [0, 0, 0])
    out.put(house, [next, 0, 0], Math.PI)
    // the flat link between the two, with a terrace on top
    const a = PX - 0.3,
      b = next - PX + 0.3,
      win = stoneWindow(
        {
          w: 2.1,
          h: 1.75,
          sashes: 2,
          transom: 0,
          bars: [1, 1],
          frame: '#e4e5e1',
          fw: 0.1,
          surround: 0,
          sill: 0,
          deep: 0.12,
          trim: WHITE,
          room: 'home',
        },
        fine,
      ),
      list = [1.1, 4.05, 7].flatMap(v => [2, 4.8].map(u => ({ u, v, part: win, ring: holeOf(2.1, 1.75) })))
    wall(out, [a, -3.6], [b, -3.6], FOOT, TERRACE, WALL, list, fine)
    wall(out, [b, 3.6], [a, 3.6], FOOT, TERRACE, WALL, list, fine)
    prism(
      out.m,
      [
        [a, -3.6],
        [b, -3.6],
        [b, 3.6],
        [a, 3.6],
      ],
      TERRACE - 0.05,
      TERRACE + 0.01,
      WALL,
      DECK,
    )
    for (const y of [-3.5, 3.5])
      rail(
        out.m,
        [
          [a, y],
          [b, y],
        ],
        TERRACE,
        fine,
      )
    box(out.hit, [(a + b) / 2, 0, FOOT], b - a, 7.2, TERRACE - FOOT)
    return out
  },
})
