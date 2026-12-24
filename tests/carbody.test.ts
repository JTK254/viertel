// Bodies of cars: the smooth surface they are made of, the cutting of openings, and what a finished body has to keep.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { carBody } from '../kit/carbody.ts'
import { DESIGNS, type Drawn } from '../kit/cardesign.ts'
import { cageOf, FORMS, type Form } from '../kit/carform.ts'
import { CAR_KINDS, CARS, cockpitOf, type Detail } from '../kit/cars.ts'
import { FACES, type Face } from '../kit/facedesign.ts'
import type { Mesh, V2, V3 } from '../kit/mesh.ts'
import { rounded, Skin, type View } from '../kit/skin.ts'
import { Cage, SHARP, Surface } from '../kit/subdiv.ts'

const mixed = (a: number, b: number, t: number) => a + (b - a) * t,
  near = (a: number, b: number, by: number, what: string) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} instead of ${b}`)

/** The left half of a cube from −1 to 1, open in the mirror plane. */
function cube(crease: number): Cage {
  const c = new Cage(),
    seen = new Map<string, number>(),
    id = (p: V3) => {
      const k = p.join()
      if (!seen.has(k)) seen.set(k, c.add(p))
      return seen.get(k)!
    },
    face = (tag: string, ...l: V3[]) => {
      const [a, b, d, e] = l.map(id)
      c.quad(a, b, d, e, tag)
      for (let i = 0; i < 4; i++) if (l[i][0] || l[(i + 1) % 4][0]) c.crease([id(l[i]), id(l[(i + 1) % 4])], crease)
    }
  face('side', [1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1])
  face('front', [0, -1, -1], [1, -1, -1], [1, -1, 1], [0, -1, 1])
  face('back', [1, 1, -1], [0, 1, -1], [0, 1, 1], [1, 1, 1])
  face('top', [0, -1, 1], [1, -1, 1], [1, 1, 1], [0, 1, 1])
  face('floor', [0, 1, -1], [1, 1, -1], [1, -1, -1], [0, -1, -1])
  return c
}
test('a smooth cage goes to its limit, a sharp one stays', () => {
  const points = (s: Surface) => Array.from({ length: s.pos.length / 3 }, (_, i) => [...s.pos.slice(i * 3, i * 3 + 3)]),
    // the corner (1, 1, 1) with three faces around it: nine times itself, four times its neighbours, once those across, of 24
    limit = [0.75, 0.5, 0.5],
    has = (s: Surface, q: number[]) => points(s).some(p => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-9),
    [smooth, sharp] = [new Surface(cube(0)), new Surface(cube(SHARP))]
  assert.ok(has(smooth, limit), 'the smooth corner is not where it should be')
  assert.ok(!has(smooth, [1, 1, 1]))
  assert.ok(has(sharp, [1, 1, 1]), 'the sharp corner has moved')
  // no seam in the mirror plane
  points(smooth).forEach((p, i) => {
    if (p[0] === 0) near(smooth.nor[i * 3], 0, 1e-9, 'sideways part of a normal in the middle')
  })
})

const areas = (s: Skin) => {
  const o: Record<string, number> = {}
  s.tag.forEach((tag, t) => {
    const [a, b, c] = [0, 1, 2].map(k => s.spot(s.tri[t * 3 + k]).p),
      [u, v] = [b, c].map(q => q.map((x, k) => x - a[k]))
    o[tag] = (o[tag] ?? 0) + Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2
  })
  return o
}
test('openings are cut exactly and leave no cracks', () => {
  const front: View = { u: [1, 0, 0, 0], v: [0, 0, 1, 0], turn: 1 },
    skin = new Skin(new Surface(cube(SHARP)), 0.001, 0.1, 4),
    before = areas(skin),
    outline = rounded(
      [
        [0.15, -0.6, 0.1],
        [0.8, -0.35, 0.2],
        [0.7, 0.55, 0.1],
        [0.2, 0.3],
      ],
      0.0005,
    ),
    size = (o: readonly V2[]) =>
      Math.abs(o.reduce((s, [u, v], i) => s + u * o[(i + 1) % o.length][1] - o[(i + 1) % o.length][0] * v, 0)) / 2,
    hole = outline.map(([u, v]): V2 => [0.46 + (u - 0.46) * 0.93, v * 0.93])
  skin.cut(front, outline, 'rim', ['front'])
  skin.cut(front, hole, 'hole', ['rim'])
  const after = areas(skin)
  near(after.hole, size(hole), 1e-6, 'area of the hole')
  near(after.rim, size(outline) - size(hole), 1e-6, 'area of its rim')
  near(after.front + after.rim + after.hole, before.front, 1e-6, 'area of the whole face')
  near(after.top, before.top, 1e-9, 'area of the face above')
  assert.ok(
    skin.edge().every(c => !c.closed),
    'cutting has left a crack',
  )
  // a line drawn right across stops exactly at the outline where it is told to
  const way: V2[] = [
      [0, 0],
      [0.9, 0],
    ],
    [whole, left, right] = [...skin.trail(front, way), ...skin.trail(front, way, ['rim', 'hole'])],
    ends = [left, right].flatMap(l => [l[0], l[l.length - 1]].map(q => q.p[0])),
    crossing = outline.flatMap(([u, v], i) => {
      const [a, b] = outline[(i + 1) % outline.length]
      return v > 0 !== b > 0 ? [u + ((a - u) * v) / (v - b)] : []
    })
  near(whole[whole.length - 1].p[0], 0.9, 1e-6, 'end of the whole line')
  for (const [i, x] of [0, ...crossing.sort((a, b) => a - b), 0.9].entries()) near(ends[i], x, 1e-6, `end ${i} of the interrupted line`)
  // thinned out, the drawing on it stays
  const many = skin.tag.length
  skin.thin(60)
  assert.ok(skin.tag.length <= 60 && many > 100, `${many} triangles became ${skin.tag.length}`)
  near(areas(skin).hole, size(hole), 0.01, 'area of the hole after thinning')
  assert.ok(
    skin.edge().every(c => !c.closed),
    'thinning has left a crack',
  )
})
test('a form agrees with the measures of its car', () => {
  for (const kind of CAR_KINDS) {
    const F: Form = FORMS[kind],
      { base, R, W, cab } = CARS[kind],
      ends = [F.bonnet, F.screen, F.roof, F.rear].map(l => l[l.length - 1][0])
    assert.deepEqual([F.base, F.R, F.lip], [base, R, W / 2], `${kind}: base, R and lip`)
    ends.forEach((f, i) => near(f, cab[i], 0.0101, `${kind}: number ${i} of cab`))
  }
})
test('a form with a line too many or too few is refused', () => {
  for (const kind of CAR_KINDS) {
    const F: Form = FORMS[kind]
    cageOf(F)
    for (const table of ['front', 'bonnet', 'screen', 'roof', 'rear', 'tail', 'cols', 'sill', 'out', 'up'] as const)
      for (const lines of [F[table].slice(1), [...F[table], F[table][0]]])
        assert.throws(() => cageOf({ ...F, [table]: lines }, kind), new RegExp(`${kind}.*'${table}'`))
  }
})

/** Finds what a ray meets first: how far away, and whether it is seen from its front. */
function tracer(...meshes: Mesh[]) {
  const T: number[] = []
  for (const m of meshes)
    for (let i = 0; i < m.inds; i += 3) {
      const [a, b, c] = [m.idx[i] * 3, m.idx[i + 1] * 3, m.idx[i + 2] * 3]
      for (const [p, q] of [
        [a, -1],
        [b, a],
        [c, a],
      ])
        for (let k = 0; k < 3; k++) T.push(m.pos[p + k] - (q < 0 ? 0 : m.pos[q + k]))
    }
  const F = Float64Array.from(T)
  return (o: V3, [dx, dy, dz]: V3) => {
    let far = Infinity,
      front = true
    for (let i = 0; i < F.length; i += 9) {
      const [ex, ey, ez, fx, fy, fz] = [F[i + 3], F[i + 4], F[i + 5], F[i + 6], F[i + 7], F[i + 8]],
        [px, py, pz] = [dy * fz - dz * fy, dz * fx - dx * fz, dx * fy - dy * fx],
        det = ex * px + ey * py + ez * pz,
        [tx, ty, tz] = [o[0] - F[i], o[1] - F[i + 1], o[2] - F[i + 2]],
        u = (tx * px + ty * py + tz * pz) / det
      if (!(u >= 0 && u <= 1)) continue
      const [qx, qy, qz] = [ty * ez - tz * ey, tz * ex - tx * ez, tx * ey - ty * ex],
        v = (dx * qx + dy * qy + dz * qz) / det,
        t = (fx * qx + fy * qy + fz * qz) / det
      if (v < 0 || u + v > 1 || t < 1e-6 || t > far) continue
      far = t
      front = det > 0
    }
    return { far, front }
  }
}
/** Triangles without wheels, cabin and mirrors: a car park full of them has to stay fast. */
const MOST = [330, 900, 3000, 13000]
for (const kind of CAR_KINDS)
  test(`body: ${kind}`, () => {
    const S = CARS[kind],
      front = S.base / 2 + S.nose,
      middle = front - S.L / 2
    let plates = ''
    for (const d of [3, 2, 1, 0] as Detail[]) {
      const { body, glass, plates: at, lamps } = carBody(kind, d, true),
        name = `${kind} ${d}`,
        many = body.tris + glass.tris,
        see = tracer(body, glass)
      assert.ok(many <= MOST[d], `${name} has ${many} triangles`)
      const ends = [0, 1, 2].map(k => {
        let [a, b] = [Infinity, -Infinity]
        for (let i = 0; i < body.verts; i++) {
          a = Math.min(a, body.pos[i * 3 + k])
          b = Math.max(b, body.pos[i * 3 + k])
        }
        return [a, b]
      })
      // parking, collisions and driving know the car by these. Door handles stand out a little, and so does the holder of the front plate
      near(ends[0][1] - ends[0][0], S.W + (d > 1 ? 0.025 : 0), d > 1 ? 0.025 : 0.005, `${name}: width`)
      near(-ends[1][0], front + (d ? 0.003 : 0), 0.02, `${name}: front end`)
      near(ends[1][1], S.L - front, 0.01, `${name}: rear end`)
      near(ends[2][1], S.H, d ? 0.005 : 0.03, `${name}: height`)
      assert.ok(ends[2][0] > S.clear - 0.005, `${name} hangs down to ${ends[2][0]}`)
      // the engine draws the plates once for all levels, so nothing may stand in front of them at any
      plates ||= JSON.stringify(at)
      assert.equal(JSON.stringify(at), plates, `${name}: the plates have moved`)
      at.forEach(([, y, z], i) => {
        // from afar pale spots of their own stand for them
        if (!d) return
        const s = i ? 1 : -1
        for (const x of [-0.25, -0.1, 0.01, 0.12, 0.25])
          for (const up of [-0.05, 0, 0.05]) {
            const { far } = see([x, y + s * 3, z + up], [0, -s, 0])
            assert.ok(far > 3.0005, `${name}: something covers the ${i ? 'rear' : 'front'} plate at ${x}, ${up}`)
          }
      })
      if (d >= 2) for (const [k, m] of Object.entries(lamps!)) assert.ok(m.tris > 0, `${name} has no ${k} lamp`)
    }
  })
/** What a level line over the left side runs along: normal and paint of the outermost skin at each `step` from y `from` to `to`. */
function along(m: Mesh, z: number, from: number, to: number, step: number) {
  type Spot = { y: number; x: number; n: number[] }
  const pieces: { a: Spot; b: Spot; painted: boolean }[] = []
  for (let i = 0; i < m.inds; i += 3) {
    const at: Spot[] = []
    for (let k = 0; k < 3; k++) {
      const [p, q] = [m.idx[i + k], m.idx[i + ((k + 1) % 3)]],
        [a, b] = [m.pos[p * 3 + 2] - z, m.pos[q * 3 + 2] - z]
      if (a < 0 === b < 0) continue
      const t = a / (a - b),
        mix = (u: number, v: number) => u + (v - u) * t
      at.push({
        x: mix(m.pos[p * 3], m.pos[q * 3]),
        y: mix(m.pos[p * 3 + 1], m.pos[q * 3 + 1]),
        n: [0, 1, 2].map(j => mix(m.nor[p * 4 + j], m.nor[q * 4 + j])),
      })
    }
    if (at.length < 2 || at[0].x < 0.3) continue
    at.sort((p, q) => p.y - q.y)
    pieces.push({ a: at[0], b: at[1], painted: m.col[m.idx[i] * 4] > 250 })
  }
  return Array.from({ length: Math.round((to - from) / step) }, (_, i) => {
    const y = from + i * step
    let [x, n, painted] = [0, [1, 0, 0], false]
    for (const { a, b, painted: p } of pieces) {
      if (y < a.y || y > b.y) continue
      const t = (y - a.y) / (b.y - a.y || 1),
        here = a.x + (b.x - a.x) * t
      if (here < x) continue
      ;[x, painted] = [here, p]
      n = a.n.map((v, k) => v + (b.n[k] - v) * t)
    }
    const l = Math.hypot(...n)
    return { y, painted, n: n.map(v => v / l) }
  })
}
test('light runs along the flanks without a break', () => {
  for (const kind of CAR_KINDS) {
    const S = CARS[kind],
      { body } = carBody(kind, 3),
      over = S.R * 2 + 0.09
    // through the hollow of the doors, above it, and over both wheels just below the shoulder
    for (const z of [S.clear + 0.14, S.clear + 0.22, S.clear + 0.34, over]) {
      const end = S.base / 2 + (z === over ? 0.3 : -S.R - 0.07),
        line = along(body, z, -end, end, 0.002),
        // gaps, wheel arches and handles are breaks that belong there
        grip = (y: number) => DESIGNS[kind].handles.some(([f, h]) => Math.abs(z - h) < 0.045 && Math.abs(y + f) < 0.15),
        off = line.map(({ y }, i) => grip(y) || line.slice(Math.max(0, i - 11), i + 12).some(q => !q.painted))
      for (let i = 20; i < line.length; i++) {
        if (off[i] || off[i - 20]) continue
        const [a, b] = [line[i - 20], line[i]],
          turn = (Math.acos(Math.min(1, a.n[0] * b.n[0] + a.n[1] * b.n[1] + a.n[2] * b.n[2])) * 180) / Math.PI
        assert.ok(turn < 5.5, `${kind}: at y ${b.y.toFixed(2)}, z ${z.toFixed(2)} the side turns by ${turn.toFixed(1)} degrees within 4 cm`)
      }
    }
  }
})
/** Looks at meshes from far away and counts the spots, `size` metres wide, where the nearest thing is the back of a face and no front lies
 *  close behind it: there one looks through a hole into the car. Backs of small pieces do not count, as plates and lamps far away are flat
 *  and stand off the body a little. */
function holes(meshes: Mesh[], way: V3, size: number) {
  const n = Math.ceil(6 / size),
    first = new Float32Array(n * n).fill(-99),
    front = new Float32Array(n * n).fill(-99),
    flat = Math.hypot(way[0], way[1]),
    u = [-way[1] / flat, way[0] / flat, 0],
    v = [-way[2] * u[1], way[2] * u[0], way[0] * u[1] - way[1] * u[0]],
    on = (m: Mesh, i: number, d: readonly number[]) => m.pos[i * 3] * d[0] + m.pos[i * 3 + 1] * d[1] + (m.pos[i * 3 + 2] - 0.8) * d[2]
  for (const m of meshes) {
    const up = Array.from({ length: m.verts }, (_, i) => i),
      root = (i: number): number => (up[i] === i ? i : (up[i] = root(up[i]))),
      many = up.map(() => 0)
    for (let i = 0; i < m.inds; i++) up[root(m.idx[i])] = root(m.idx[i - (i % 3)])
    for (let i = 0; i < m.inds; i += 3) many[root(m.idx[i])]++
    for (let i = 0; i < m.inds; i += 3) {
      const [a, b, c] = [m.idx[i], m.idx[i + 1], m.idx[i + 2]],
        [ax, bx, cx] = [a, b, c].map(q => on(m, q, u) / size + n / 2),
        [ay, by, cy] = [a, b, c].map(q => on(m, q, v) / size + n / 2),
        area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
      if (Math.abs(area) < 1e-9 || (area < 0 && many[root(a)] < 20)) continue
      const [az, bz, cz] = [a, b, c].map(q => on(m, q, way))
      for (let y = Math.ceil(Math.min(ay, by, cy)); y <= Math.max(ay, by, cy); y++)
        for (let x = Math.ceil(Math.min(ax, bx, cx)); x <= Math.max(ax, bx, cx); x++) {
          const s = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / area,
            t = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / area
          if (s < 0 || t < 0 || s + t > 1) continue
          const k = y * n + x,
            z = az * (1 - s - t) + bz * s + cz * t
          first[k] = Math.max(first[k], z)
          if (area > 0) front[k] = Math.max(front[k], z)
        }
    }
  }
  const open = (k: number) => first[k] - front[k] > 0.2,
    /** A hole has skin all around; beside a plate that is seen past the end of the car there is nothing. */
    within = (k: number) =>
      [1, -1, n, -n].every(step => {
        while (open(k)) k += step
        return front[k] > -99
      })
  // slits narrower than two spots between parts that only touch are nothing to see
  let many = 0
  for (let k = 0; k < n * n - n - 1; k++) if ([k, k + 1, k + n, k + n + 1].every(open) && within(k)) many++
  return many
}
test('bodies are closed at every level of detail', () => {
  for (const kind of CAR_KINDS)
    for (const d of [3, 2, 1, 0] as Detail[]) {
      const { body, glass } = carBody(kind, d)
      for (const up of [3, 20, 50])
        for (const turn of [25, 65, 115, 155, 205, 245, 295, 335]) {
          const [a, e] = [(turn * Math.PI) / 180, (up * Math.PI) / 180],
            many = holes([body, glass], [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)], 0.02)
          assert.ok(!many, `${kind} ${d}: a hole of ${many} spots, seen from ${turn} degrees, ${up} up`)
        }
    }
})
test('the driver has room and sees out', () => {
  for (const kind of CAR_KINDS) {
    const { eye, roof } = cockpitOf(kind),
      see = tracer(carBody(kind, 3).body)
    // people are seated by `roof`, so the headlining may not be lower anywhere above the head
    for (let i = 0; i < 24; i++) {
      const r = 0.09 * Math.sqrt(i / 24),
        a = i * 2.4,
        { far, front } = see([eye[0] + r * Math.cos(a), eye[1] + 0.09 + r * Math.sin(a), eye[2]], [0, 0, 1]),
        z = eye[2] + far
      assert.ok(front && z >= roof && z < roof + 0.04, `${kind}: the headlining is at ${z}, not at ${roof}`)
    }
    for (const deg of [-8, -4, 0, 4]) {
      const a = (deg * Math.PI) / 180,
        way: V3 = [0, -Math.cos(a), Math.sin(a)]
      assert.equal(see(eye, way).far, Infinity, `${kind}: something is in the driver's view ${deg} degrees up`)
    }
  }
})

test('no daylight comes through the front pillars', () => {
  for (const kind of CAR_KINDS) {
    const { eye } = cockpitOf(kind),
      { body, glass } = carBody(kind, 3),
      /** What is drawn: the fronts of the body and all panes, as corners seen from the eyes: how far aside and up at one metre ahead. */
      seen: number[][] = []
    for (const m of [body, glass])
      for (let i = 0; i < m.inds; i += 3) {
        const [a, b, c] = [0, 1, 2].map(k => {
          const j = m.idx[i + k] * 3,
            ahead = eye[1] - m.pos[j + 1]
          return [(m.pos[j] - eye[0]) / ahead, (m.pos[j + 2] - eye[2]) / ahead, ahead]
        })
        if (Math.min(a[2], b[2], c[2]) < 0.05) continue
        const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        // aside runs to the driver's left, so fronts turn clockwise
        if (m === glass ? area : area < 0) seen.push([a[0], a[1], b[0], b[1], c[0], c[1], area])
      }
    // level by level from the windscreen to the side window
    for (let up = -0.05; up < 0.2; up += 0.01) {
      const row = seen.filter(t => Math.min(t[1], t[3], t[5]) <= up && Math.max(t[1], t[3], t[5]) >= up)
      for (let aside = 0.3; aside < 1; aside += 0.001) {
        const inside = ([ax, ay, bx, by, cx, cy, area]: number[]) => {
          const u = ((aside - ax) * (cy - ay) - (up - ay) * (cx - ax)) / area,
            v = ((bx - ax) * (up - ay) - (by - ay) * (aside - ax)) / area
          return u >= 0 && v >= 0 && u + v <= 1
        }
        assert.ok(row.some(inside), `${kind}: one sees the street through a pillar, ${aside.toFixed(3)} aside and ${up.toFixed(2)} up`)
      }
    }
  }
})

test('gaps run along both sides, the fuel flap is on the right and the rear fog lamp on the left', () => {
  for (const kind of CAR_KINDS) {
    const S = CARS[kind],
      front = S.base / 2 + S.nose,
      { body: m } = carBody(kind, 3),
      // the views in which kit/cardesign.ts draws
      flat: Record<Drawn[0], (x: number, y: number, z: number) => V2> = {
        front: (x, _, z) => [x, z],
        rear: (x, _, z) => [x, z],
        side: (_, y, z) => [-y, z],
        top: (x, y) => [x, -y],
        lid: (x, y, z) => [x, z + y],
        boot: (x, y, z) => [x, z - y],
        nose: (x, y, z) => [x + front + y, z],
        heel: (x, y, z) => [x + S.L - front - y, z],
      },
      /** Triangles of a colour on one side (1: left) and at one end of the car (-1: front, 0: both), in a view. */
      drawn = (side: 1 | -1, end: number, view: Drawn[0], is: (r: number, g: number, b: number) => boolean) => {
        const l: V2[][] = []
        for (let i = 0; i < m.inds; i += 3) {
          const c = m.idx[i] * 4
          if (!is(m.col[c], m.col[c + 1], m.col[c + 2])) continue
          const at = [m.idx[i] * 3, m.idx[i + 1] * 3, m.idx[i + 2] * 3]
          if (at.every(j => m.pos[j] * side > -1e-3 && m.pos[j + 1] * end >= 0))
            l.push(at.map(j => flat[view](m.pos[j] * side, m.pos[j + 1], m.pos[j + 2])))
        }
        return l
      },
      /** Is an edge of a triangle within a centimetre of a place? */
      close = (u: number, v: number, t: V2[]) =>
        t.some(([a, b], i) => {
          const [c, d] = t[(i + 1) % 3],
            k = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)))
          return (a + (c - a) * k - u) ** 2 + (b + (d - b) * k - v) ** 2 < 1e-4
        }),
      /** Share of a line that has something nearly black beside it. */
      along = ([view, line]: Drawn, side: 1 | -1) => {
        const end = { front: -1, nose: -1, lid: -1, side: 0, top: 0, rear: 1, boot: 1, heel: 1 }[view],
          black = drawn(side, end, view, (r, g, b) => r < 14 && g < 14 && b < 14),
          spots = line.slice(1).flatMap(([u, v], i) => [0.1, 0.5, 0.9].map(t => [mixed(line[i][0], u, t), mixed(line[i][1], v, t)]))
        return spots.filter(([u, v]) => black.some(t => close(u, v, t))).length / spots.length
      }
    // lamps and black cladding interrupt some of them
    for (const seam of DESIGNS[kind].seams)
      for (const side of [1, -1] as const)
        assert.ok(
          along(seam, side) > 0.7,
          `${kind}: a gap (${seam[0]}, from ${seam[1][0]}) is missing on the ${side > 0 ? 'left' : 'right'}`,
        )
    const flap = ['side', DESIGNS[kind].flap] as const
    assert.deepEqual([along(flap, 1), along(flap, -1)], [0, 1], `${kind}: the fuel flap belongs on the right, and only there`)
    const { mist }: Face = FACES[kind]
    if (!mist) continue
    const [[from, z], [to], half] = mist,
      [left, right] = ([1, -1] as const).map(side =>
        drawn(side, 1, 'heel', (r, g) => r > 2.2 * g).some(t =>
          t.every(([u, v]) => u > from - 0.02 && u < to + 0.02 && Math.abs(v - z) < half + 0.01),
        ),
      )
    assert.ok(left && !right, `${kind}: the rear fog lamp belongs on the left, and only there`)
  }
})
