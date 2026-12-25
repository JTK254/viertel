// The restaurant in the palace garden: a half-timbered house under a tall roof with clipped gables, and a lower wing.
// Seen from the lawn: front at −y, x to the right (north-east), z = 0 on the terrace in front of it.
import { stoneWindow, wall, holeOf, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { dot, normalOf, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face, box, prism, tube } from '../../../../../kit/shapes.ts'

const WHITE: Paint = { mat: 'plaster', tint: '#dedcd5' },
  BEAM: Paint = { mat: 'wood', tint: '#26252a' },
  PLINTH: Paint = { mat: 'plaster', tint: '#45464a' },
  TILE: Paint = { mat: 'roof-tile', tint: '#2a2523' },
  GREEN: Paint = { mat: 'paint', tint: '#172a27' },
  AWNING: Paint = { mat: 'paint', tint: '#17463a' },
  ZINC: Paint = { mat: 'metal', tint: '#a3a6a5' },
  DARK: Paint = { mat: 'paint', tint: '#26282b' }

// Measured: ground plan from the survey; ridges and eaves from the survey, checked against the photo from the lawn.
const LEFT = -14.04,
  STEP = 1.2,
  RIGHT = 14.15,
  BACK = 14.2,
  WING = 6.2,
  WALL = 6.4,
  RISE = 0.958, // metres up per metre into the roof
  RIDGE = 7.1

/** Any flat polygon, turned so that it looks towards `n`. */
const face = (p: Part, ring: V3[], n: V3, paint: Paint) => p.m.face(dot(normalOf(ring), n) < 0 ? [...ring].reverse() : ring, paint)

/** A sheet of roof with a thickness: top, underside and the boards around its edge. */
function sheet(p: Part, ring: V3[], n: V3, fine: boolean) {
  const up = dot(normalOf(ring), n) < 0 ? [...ring].reverse() : ring,
    low = up.map(([x, y, z]): V3 => [x, y, z - 0.2])
  p.m.face(up, TILE)
  if (!fine) return
  p.m.face([...low].reverse(), WHITE)
  for (let i = 0; i < up.length; i++) {
    const j = (i + 1) % up.length
    p.m.face([low[i], low[j], up[j], up[i]], DARK)
  }
}

/** Saddle roof along x with clipped gables; `clip` is [run along the ridge, drop below it] at the left and right end. */
function saddle(p: Part, x0: number, x1: number, ridge: number, clip0: V2 | null, clip1: V2 | null, fine: boolean) {
  const over = 0.35,
    top = WALL + ridge * RISE,
    z = (y: number) => WALL + (ridge - Math.abs(ridge - y)) * RISE,
    ends = ([clip0, clip1] as const).map((c, i) => {
      const x = i ? x1 : x0,
        s = i ? -1 : 1
      return { x, tip: x + s * (c ? c[0] : 0), half: c ? c[1] / RISE : 0 }
    }),
    [a, b] = ends
  for (const s of [-1, 1]) {
    // front, then back
    const eave = ridge + s * (ridge + over),
      ring: V3[] = [
        [a.x, eave, z(eave)],
        [b.x, eave, z(eave)],
      ]
    if (b.half) ring.push([b.x, ridge + s * b.half, z(ridge + b.half)])
    ring.push([b.tip, ridge, top], [a.tip, ridge, top])
    if (a.half) ring.push([a.x, ridge + s * a.half, z(ridge + a.half)])
    sheet(p, ring, [0, s, 1], fine)
    if (fine)
      tube(p.m, [[a.x, eave + s * 0.07, z(eave) - 0.07], [b.x, eave + s * 0.07, z(eave) - 0.07]], 0.07, 7, ZINC, true) // prettier-ignore
  }
  for (const [i, e] of ends.entries())
    if (e.half)
      sheet(
        p,
        [[e.x, ridge - e.half, z(ridge + e.half)], [e.x, ridge + e.half, z(ridge + e.half)], [e.tip, ridge, top]], // prettier-ignore
        [i ? 1 : -1, 0, 1],
        fine,
      )
  if (fine) tube(p.m, [[a.tip, ridge, top + 0.02], [b.tip, ridge, top + 0.02]], 0.1, 6, TILE) // prettier-ignore
}

/** The triangle of a gable over the walls, cut off where the clipped roof begins. */
function gable(p: Part, x: number, depth: number, ridge: number, drop: number, s: number, paint: Paint) {
  const h = drop / RISE,
    z = WALL + (ridge - h) * RISE - 0.05
  face(p, [[x, 0, WALL], [x, depth, WALL], [x, ridge + h, z], [x, ridge - h, z]], [s, 0, 0], paint) // prettier-ignore
}

type Hole = { u: number; v: number; w: number; h: number }
/** Half-timbering on a wall: posts beside every window and between them, rails that stop at the windows. */
function timber(p: Part, f: Face, u0: number, u1: number, top: number, holes: Hole[], posts: number[], fine: boolean) {
  const beam = (a: number, b: number, c: number, d: number, k = 0.022) =>
    fine ? f.block(p.m, a, b, c, d, 0, k, BEAM) : f.panel(p.m, a, b, c, d, 0.03, BEAM)
  const W = 0.15,
    rail = (v: number, h: number) => {
      let u = u0
      const cut = holes.filter(q => v < q.v + q.h && v + h > q.v).sort((a, b) => a.u - b.u)
      for (const q of cut) {
        if (q.u - q.w / 2 > u) beam(u, v, q.u - q.w / 2, v + h)
        u = q.u + q.w / 2
      }
      if (u < u1) beam(u, v, u1, v + h)
    }
  for (const [v, h] of [[1.24, 0.13], [2.3, 0.12], [3.1, 0.14], [3.72, 0.2], [4.34, 0.13], [5.12, 0.12], [top - 0.22, 0.2]]) rail(v, h) // prettier-ignore
  for (const u of posts)
    for (const [v0, v1] of [
      [0.1, 3.74],
      [3.9, top - 0.2],
    ] as const) {
      const q = holes.find(q => q.v > v0 - 0.5 && q.v < v1 && Math.abs(q.u - u) < q.w / 2 + W / 2 - 0.02)
      if (!q) beam(u - W / 2, v0, u + W / 2, v1, 0.026)
      else {
        // a post that meets a window carries its sill and its lintel
        beam(u - W / 2, v0, u + W / 2, q.v, 0.026)
        beam(u - W / 2, q.v + q.h, u + W / 2, v1, 0.026)
      }
    }
}
/** A leaning brace between two rails. */
const brace = (p: Part, f: Face, a: V2, b: V2) => p.m.face([f.at(a[0] - 0.08, a[1], 0.02), f.at(a[0] + 0.08, a[1], 0.02), f.at(b[0] + 0.08, b[1], 0.02), f.at(b[0] - 0.08, b[1], 0.02)], BEAM) // prettier-ignore

/** Board shutter, folded back against the wall; origin at the middle of its lower edge. */
function shutter(fine: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0])
  f.block(p.m, -0.3, 0, 0.3, 1.8, 0.03, 0.07, GREEN)
  if (!fine) return p
  for (const v of [0.18, 1.5]) f.block(p.m, -0.3, v, 0.3, v + 0.11, 0.07, 0.1, GREEN)
  for (let i = 1; i < 5; i++) f.panel(p.m, -0.3 + i * 0.12 - 0.005, 0.01, -0.3 + i * 0.12 + 0.005, 1.79, 0.072, DARK)
  return p
}
/** One of the old cart wheels that lean beside the door; origin at its hub, flat against the wall. */
function wheel(): Part {
  const p = new Part(),
    WOOD: Paint = { mat: 'wood', tint: '#4b3a2c' },
    ring = (r: number, y: number) =>
      Array.from({ length: 25 }, (_, i): V3 => [Math.cos((i / 24) * Math.PI * 2) * r, y, Math.sin((i / 24) * Math.PI * 2) * r])
  tube(p.m, ring(0.5, -0.1), 0.045, 6, WOOD)
  tube(p.m, ring(0.54, -0.1), 0.025, 5, DARK)
  tube(p.m, [[0, -0.26, 0], [0, 0, 0]], 0.09, 9, WOOD, true) // prettier-ignore
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    tube(p.m, [[Math.cos(a) * 0.07, -0.12, Math.sin(a) * 0.07], [Math.cos(a) * 0.48, -0.1, Math.sin(a) * 0.48]], 0.022, 5, WOOD) // prettier-ignore
  }
  return p
}

/** Wall lantern on a short arm; origin where the arm leaves the wall. */
function lantern(): Part {
  const p = new Part()
  tube(p.m, [[0, 0, 0], [0, -0.16, 0.1], [0, -0.32, 0]], 0.018, 5, DARK) // prettier-ignore
  box(p.m, [0, -0.32, -0.07], 0.24, 0.24, 0.05, 0, DARK)
  box(p.m, [0, -0.32, -0.36], 0.17, 0.17, 0.3, 0, { mat: 'paint', tint: '#b9b7a6' })
  box(p.m, [0, -0.32, -0.4], 0.12, 0.12, 0.05, 0, DARK)
  return p
}

export default landmark({
  title: 'Schlossgarten-Restaurant',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Schlossgarten_Restaurant_A_IMG_2992.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Schloss_DSC8521.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Schloss_DSC8522.jpg',
    'aerial picture and LoD2 survey, Geobasis NRW',
  ],
  at: [18.29, 13.69],
  bearing: 123.46,
  z: 64.95,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      frame = '#efeee8',
      tall = stoneWindow({ w: 1, h: 1.6, surround: 0, sill: 0, trim: BEAM, sashes: 2, transom: 0.7, bars: [1, 1], frame, deep: 0.1, room: 'hall' }, fine), // prettier-ignore
      small = stoneWindow({ w: 1, h: 1.25, surround: 0, sill: 0, trim: BEAM, sashes: 2, transom: 0.66, bars: [1, 1], frame, deep: 0.1, room: 'home' }, fine), // prettier-ignore
      wide = stoneWindow({ w: 2, h: 1.45, surround: 0, sill: 0, trim: WHITE, sashes: 3, transom: 0, bars: [2, 4], frame, deep: 0.1, room: 'hall' }, fine), // prettier-ignore
      door = stoneWindow({ w: 1.2, h: 2.35, surround: 0, sill: 0, trim: DARK, sashes: 2, transom: 0.86, bars: [2, 5], frame: '#33302f', fw: 0.09, deep: 0.12, room: 'hall' }, fine), // prettier-ignore
      set = (part: Part, w: number, h: number, u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h) }),
      low = (u: number) => set(tall, 1, 1.6, u, 1.38),
      high = (u: number) => set(small, 1, 1.25, u, 4.48),
      holes = (l: Opening[]): Hole[] => l.map(o => ({ u: o.u, v: o.v, w: 1, h: o.v < 4 ? 1.6 : 1.25 })),
      U = (x: number) => x - LEFT // along the front

    // ---- the front: plaster on the left, half-timbering from the porch to the corner
    const axes = [3.4, 6.35, 9.35, 12.4],
      list = [low(U(-0.8)), ...axes.map(x => low(U(x))), high(U(-3.7)), high(U(-0.8)), ...axes.map(x => high(U(x)))],
      f = wall(out, [LEFT, 0], [RIGHT, 0], 0, WALL, WHITE, [...list, set(door, 1.2, 2.35, U(-6.4), 0.75)], fine)
    f.block(m, 0, -0.6, U(RIGHT), 0.1, 0, 0.05, PLINTH)
    timber(
      out,
      f,
      U(-5.6),
      U(RIGHT),
      WALL,
      holes(list),
      [-5.52, -4.35, -3.05, -1.42, -0.18, 0.7, 1.75, ...axes.flatMap(x => [x - 0.6, x + 0.6]), 4.87, 7.85, 10.85, 14.07].map(U),
      fine,
    )
    for (const [a, b] of [[1.85, 2.6], [8.55, 7.95], [13.95, 13.2], [-5.4, -4.5]]) brace(out, f, [U(a), 4.46], [U(b), 6.2]) // prettier-ignore
    for (const [a, b] of [
      [1.85, 2.6],
      [13.95, 13.2],
    ])
      brace(out, f, [U(a), 1.36], [U(b), 3.72])
    const wing = shutter(fine)
    for (const x of [-0.8, ...axes]) for (const s of [-1, 1]) out.on(f, wing, U(x + s * 0.83), 1.3)
    if (fine) {
      for (const x of axes) {
        f.block(m, U(x) - 0.75, 4.26, U(x) + 0.75, 4.44, 0.06, 0.28, GREEN) // flower boxes
        for (const s of [-1, 1]) f.block(m, U(x) + s * 0.6 - 0.02, 4.16, U(x) + s * 0.6 + 0.02, 4.26, 0, 0.26, DARK)
      }
      tube(m, [[0.98, -0.3, WALL - 0.5], [0.98, -0.1, WALL - 0.8], [0.98, -0.1, 0]], 0.05, 7, DARK) // prettier-ignore
      const w = wheel()
      for (const [x, v] of [
        [2, 0.54],
        [4.88, 0.42],
      ])
        out.on(f, w, U(x), v) // they stand on the ground, which falls to the right // prettier-ignore
      const lamp = lantern()
      for (const [x, z] of [[-7.4, 3.55], [-5.35, 3.35]]) out.on(f, lamp, U(x), z) // prettier-ignore
      f.block(m, U(-7.3), -0.4, U(-5.5), 0.4, 0, 1.1, { mat: 'concrete', tint: '#8f8b83' }) // two steps to the door
      f.block(m, U(-7.1), 0.4, U(-5.7), 0.72, 0, 0.7, { mat: 'concrete', tint: '#8f8b83' })
    }
    // ---- the porch beside the door, with its wide window of small panes
    const porch: V2[] = [[-4.8, 0], [-4.8, -0.61], [-2.1, -0.61], [-2.1, 0]] // prettier-ignore
    porch.slice(0, 3).forEach((a, i) => wall(out, a, porch[i + 1], -0.6, 3.5, WHITE, i === 1 ? [set(wide, 2, 1.45, 1.35, 1.65)] : [], fine))
    sheet(out, [[-4.95, -0.85, 3.42], [-1.95, -0.85, 3.42], [-1.95, 0, 3.85], [-4.95, 0, 3.85]], [0, -1, 2], fine) // prettier-ignore
    for (const x of [-4.73, -2.17]) box(m, [x, -0.6, 0.1], 0.14, 0.08, 3.35, 0, BEAM)
    for (const z of [1.45, 3.2]) box(m, [-3.45, -0.6, z], 2.55, 0.08, 0.14, 0, BEAM)

    // ---- the other walls: the corner gable is half-timbered as well, the rest is plaster (guessed, no photo)
    const side = [low(1.7), low(4.4), high(1.7), high(4.4)],
      g = wall(out, [RIGHT, 0], [RIGHT, WING], -0.6, WALL, WHITE, side, fine)
    timber(out, g, 0, WING, WALL, holes(side), [0.08, 1.1, 2.3, 3.05, 3.8, 5, 6.12], fine)
    wall(out, [RIGHT, WING], [STEP, WING], -0.6, WALL, WHITE, [high(3), high(7), high(10.5)], fine)
    wall(out, [STEP, WING], [STEP, BACK], -0.6, WALL, WHITE, [high(5.5)], fine)
    wall(
      out,
      [STEP, BACK],
      [LEFT, BACK],
      -0.6,
      WALL,
      WHITE,
      [3, 6, 9, 12].flatMap(u => [low(u), high(u)]),
      fine,
    )
    wall(out, [LEFT, BACK], [LEFT, 0], -0.6, WALL, WHITE, [high(4), high(7.1), high(10.2)], fine)
    gable(out, LEFT, BACK, RIDGE, 2.4, -1, WHITE)
    gable(out, STEP, BACK, RIDGE, 2.4, 1, BEAM)
    gable(out, RIGHT, WING, 3.1, 1.1, 1, WHITE)

    // ---- roofs. The front slope of the house runs on into the wing without a step
    saddle(out, LEFT - 0.32, STEP + 0.15, RIDGE, [1.6, 2.4], [1.6, 2.4], fine)
    saddle(out, STEP + 0.15, RIGHT + 0.32, 3.1, null, [0.75, 1.1], fine)
    if (fine) {
      const L = Math.hypot(1, RISE),
        slope = new Face([0, 0, WALL], [0, -RISE / L, 1 / L], [1, 0, 0])
      for (const [x, k, w, h] of [
        [-6.6, 6.5, 0.55, 0.6],
        [-2.6, 6.5, 0.55, 0.6],
        [-3, 3.3, 0.55, 0.6],
        [-7.2, 2, 0.8, 1],
      ]) {
        slope.block(m, x - w / 2 - 0.07, k - 0.07, x + w / 2 + 0.07, k + h + 0.07, 0, 0.09, ZINC)
        slope.panel(m, x - w / 2, k, x + w / 2, k + h, 0.095, { mat: 'metal', tint: '#39434d' })
      }
      for (const d of [0.1, 0.22]) tube(m, [slope.at(-9, 0.5, d), slope.at(-3, 0.5, d)], 0.012, 5, ZINC)
      for (let x = -9; x <= -3; x += 0.75) tube(m, [slope.at(x, 0.5, 0), slope.at(x, 0.5, 0.25)], 0.012, 4, ZINC)
    }

    // ---- glass bay towards the lawn, as surveyed; its floor is raised like that of the house
    const bay: V2[] = [[-14.04, 0], [-14.04, -1.68], [-13.3, -3.05], [-12.4, -3.85], [-11.4, -4.3], [-10.4, -4.4], [-9.5, -4.1], [-8.7, -3.5], [-8.15, -2.7], [-7.82, -1.68], [-7.82, 0]] // prettier-ignore
    for (let i = 0; i + 1 < bay.length; i++) {
      const [a, b] = [bay[i], bay[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        w = l - 0.2,
        pane = stoneWindow({ w, h: 1.95, surround: 0, sill: 0, trim: WHITE, sashes: 1, transom: 0.6, bars: [1, 1], frame: '#4a4d4f', fw: 0.06, deep: 0.06, room: 'hall' }, fine) // prettier-ignore
      wall(out, a, b, -0.8, 3.85, WHITE, l > 0.6 ? [set(pane, w, 1.95, l / 2, 1.25)] : [], fine)
    }
    m.face(
      bay.map(([x, y]): V3 => [x, y, 3.85]),
      { mat: 'roof-flat', tint: '#7d7f7e' },
    )
    for (let i = 1; fine && i + 2 < bay.length; i++)
      tube(m, [[...bay[i], 3.84] as unknown as V3, [...bay[i + 1], 3.84] as unknown as V3], 0.09, 6, DARK)
    const hitBay = [...bay]
    prism(out.hit, hitBay, -0.8, 3.85)

    // ---- low parts: the glazed strip at the garden end and the kitchen behind the wing (both only seen from above)
    const strip: V2[] = [[LEFT, BACK], [-17.85, BACK], [-17.85, 0.05], [LEFT, 0.05]] // prettier-ignore
    const pane = stoneWindow({ w: 2, h: 1.9, surround: 0, sill: 0, trim: WHITE, sashes: 2, transom: 0, bars: [1, 1], frame, deep: 0.08, room: 'hall' }, fine) // prettier-ignore
    wall(out, strip[0], strip[1], -0.6, 3, WHITE, [], fine)
    wall(
      out,
      strip[1],
      strip[2],
      -0.6,
      3,
      WHITE,
      [1.9, 4.5, 7.1, 9.7, 12.3].map(u => set(pane, 2, 1.9, u, 0.6)),
      fine,
    )
    wall(out, strip[2], strip[3], -0.6, 3, WHITE, [set(pane, 2, 1.9, 1.9, 0.6)], fine)
    m.face([[-18.05, -0.1, 3], [LEFT, -0.1, 3.35], [LEFT, BACK + 0.1, 3.35], [-18.05, BACK + 0.1, 3]], { mat: 'metal', tint: '#7d8f88' }) // prettier-ignore
    if (fine) face(out, [[-18.05, -0.1, 2.85], [-18.05, BACK + 0.1, 2.85], [-18.05, BACK + 0.1, 3], [-18.05, -0.1, 3]], [-1, 0, 0], ZINC) // prettier-ignore
    if (fine) face(out, [[-18.05, -0.1, 2.85], [LEFT, -0.1, 3.2], [LEFT, -0.1, 3.35], [-18.05, -0.1, 3]], [0, -1, 0], ZINC) // prettier-ignore
    const yard: V2[] = [[STEP, WING], [12.8, WING], [12.8, BACK], [STEP, BACK]] // prettier-ignore
    wall(out, yard[1], yard[2], -0.6, 3.3, WHITE, [], fine)
    wall(out, yard[2], yard[3], -0.6, 3.3, WHITE, [low(3), low(8)], fine)
    m.face(yard.map(([x, y]): V3 => [x, y, 3.3]), { mat: 'roof-flat', tint: '#6b6a66' }) // prettier-ignore

    // ---- the long green awning over the terrace, rolled up, without its lettering
    box(m, [-5.4, -8.6, 3.3], 15.9, 0.85, 0.2, 0, AWNING, true)
    for (const s of [-1, 1]) box(m, [-5.4, -8.6 + s * 0.42, 3.03], 15.9, 0.03, 0.3, 0, AWNING, true)
    for (const x of [-11.6, -5.4, 0.8]) {
      box(m, [x, -8.6, -1.2], 0.1, 0.1, 4.55, 0, GREEN)
      box(out.hit, [x, -8.6, -1.2], 0.14, 0.14, 4.3)
    }

    // ---- what one bumps into
    box(out.hit, [(LEFT + STEP) / 2, BACK / 2, -0.6], STEP - LEFT, BACK, 9)
    box(out.hit, [(STEP + RIGHT) / 2, WING / 2, -0.6], RIGHT - STEP, WING, 7.5)
    box(out.hit, [-3.45, -0.3, -0.6], 2.7, 0.62, 4.1)
    box(out.hit, [(-17.85 + LEFT) / 2, BACK / 2, -0.6], LEFT + 17.85, BACK - 0.1, 3.8)
    box(out.hit, [(STEP + 12.8) / 2, (WING + BACK) / 2, -0.6], 12.8 - STEP, BACK - WING, 3.9)
    box(out.hit, [-6.4, -0.55, -0.4], 1.8, 1.1, 0.8)
    box(out.hit, [-6.4, -0.35, 0.4], 1.4, 0.7, 0.32)
    return out
  },
})
