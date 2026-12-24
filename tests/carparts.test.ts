import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  aerial,
  brake,
  cabin,
  equip,
  exhaust,
  fitWipers,
  hands,
  leverOf,
  loft,
  mirror,
  place,
  RIGHT,
  steeringWheel,
  turned,
  TYRES,
  wheel,
  wiper,
} from '../kit/carparts.ts'
import { CAR_KINDS, carModel, CARS, cockpitOf, type CarKind, type Detail } from '../kit/cars.ts'
import { insideOut } from '../kit/lint.ts'
import { add, cross, dot, Mesh, sub, unit, type V3 } from '../kit/mesh.ts'

const LEVELS = [0, 1, 2, 3] as const,
  mesh = () => {
    const m = new Mesh()
    m.solid = false
    return m
  },
  /** Height of the roof and of a flat windscreen over a place. */ above =
    (k: CarKind) =>
    (_: number, f: number): number => {
      const { cab, z, H } = CARS[k]
      return Math.min(H - 0.05, z[1] + ((cab[0] - f) / (cab[0] - cab[1])) * (H - 0.05 - z[1]))
    },
  /** The same of a finished car. What lies on the glass does not count. */ skin =
    (body: Mesh, glass: Mesh) =>
    (x: number, f: number): number => {
      const [pane, any] = [glass, body].map(m => hit(m, [x, -f, 9], [0, 0, -1]).far)
      return 9 - (pane < 9 ? pane : any)
    },
  /** Cabin and steering wheel, as the driven car has them. */ inside = (k: CarKind, d: Detail, over = above(k)) => {
    const m = mesh(),
      { at, r, lean } = cockpitOf(k).wheel
    cabin(m, k, d, true, over)
    place(m, steeringWheel(r, d), at, ...turned('x', lean))
    return m
  },
  /** Which look a triangle belongs to: 0 all, 1 and 2 trims, 3 and 4 wheel designs. */ markOf = (m: Mesh, i: number) =>
    m.nor[m.idx[i] * 4 + 3]
type Hit = { far: number; front: boolean; /** First corner of the triangle. */ i: number }
/** The nearest triangle on a ray, as the graphics card shows it for one look. */
function hit(m: Mesh, o: V3, d: V3, look = 0): Hit {
  let far = Infinity,
    front = true,
    at = -1
  const p = (i: number): V3 => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]
  for (let i = 0; i < m.inds; i += 3) {
    const mark = markOf(m, i)
    if (mark && (mark < 3 ? look % 2 !== mark - 1 : look >> 1 !== mark - 3)) continue
    const a = p(m.idx[i]),
      e1 = sub(p(m.idx[i + 1]), a),
      e2 = sub(p(m.idx[i + 2]), a),
      h = cross(d, e2),
      det = dot(e1, h)
    if (Math.abs(det) < 1e-12) continue
    const s = sub(o, a),
      u = dot(s, h) / det
    if (u < 0 || u > 1) continue
    const q = cross(s, e1),
      v = dot(d, q) / det,
      t = dot(e2, q) / det
    if (v < 0 || u + v > 1 || t < 1e-4 || t > far + 1e-5) continue
    // of two sheets back to back, the one that looks this way is drawn
    if (t > far - 1e-5 && (front || det < 0)) continue
    far = t
    front = det > 0
    at = m.idx[i]
  }
  return { far, front, i: at }
}
/** `n` directions spread evenly over a ball. */
const ball = (n: number): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const z = 1 - (2 * i + 1) / n,
      a = i * 2.399963,
      r = Math.sqrt(1 - z * z)
    return [r * Math.cos(a), r * Math.sin(a), z]
  })
/** Share of the rays that hit something and see its back: a hole in the game, because backs are not drawn. */
function backs(m: Mesh, rays: Iterable<[V3, V3]>, look = 0) {
  let all = 0,
    bad = 0
  for (const [o, d] of rays) {
    const h = hit(m, o, d, look)
    if (h.far === Infinity) continue
    all++
    if (!h.front) bad++
  }
  assert.ok(all > 20, 'the rays miss')
  return bad / all
}
/** Rays at points in a box around `c`, from all around or only from the side `from`. */
function* around(c: V3, half: V3, from: V3 | null, n = 600): Generator<[V3, V3]> {
  const to = ball(n)
  let i = 0
  for (const d of ball(n)) {
    if (from && dot(d, from) < 0.25) continue
    const q = to[(i++ * 7) % n],
      o = add(c, d, 1.2)
    yield [o, unit(sub([c[0] + q[0] * half[0], c[1] + q[1] * half[1], c[2] + q[2] * half[2]], o))]
  }
}

test('parts keep to their triangles', () => {
  for (const k of CAR_KINDS)
    for (const d of LEVELS) {
      const wheels = wheel(CARS[k].R, d, k).tris + brake(CARS[k].R, d, true).caliper.tris
      assert.ok(wheels <= [48, 90, 330, 1700][d], `wheel ${k} ${d}: ${wheels}`)
      if (d > 1) assert.ok(inside(k, d).tris <= (d > 2 ? 5000 : 850), `cabin ${k} ${d}: ${inside(k, d).tris}`)
      const m = mesh()
      cabin(m, k, 1)
      assert.equal(m.tris, 0, 'behind the painted panes of a far car there is nothing')
    }
  // the left one is close to the eyes of the driver, who sees every corner of its outline
  assert.ok(mirror(3).tris <= 420 && mirror(2).tris <= 60 && mirror(1).tris <= 12)
  assert.ok(wiper(0.33, 0.56, 3).tris <= 80 && wiper(0.33, 0.56, 2).tris <= 12)
})
test('every wheel carries both designs of its kind, and a car shows one', () => {
  for (const k of CAR_KINDS)
    for (const d of LEVELS)
      for (const [what, m] of [
        ['wheel', wheel(CARS[k].R, d, k)],
        ['car', carModel(k, d).body],
      ] as const) {
        const n = [0, 0, 0, 0, 0]
        for (let i = 0; i < m.inds; i += 3) n[markOf(m, i)]++
        assert.equal(n[0] + n[1] + n[2] + n[3] + n[4], m.tris, `${what} ${k} ${d} has an unknown mark`)
        assert.ok(n[3] && n[4], `${what} ${k} ${d} lacks a design: ${n}`)
      }
})
test('from across the street a wheel has its spokes and holes where it has them up close', () => {
  for (const k of CAR_KINDS)
    for (const design of [0, 1]) {
      const inches = TYRES[k].inches[design],
        [far, near] = ([2, 3] as const).map(d => {
          const m = wheel(CARS[k].R, d, k)
          return [0.66, 0.74, 0.84].flatMap(r =>
            Array.from({ length: 180 }, (_, i) => {
              const a = (i / 90) * Math.PI,
                q = r * (inches * 0.0127 + 0.0175),
                h = hit(m, [1, q * Math.cos(a), q * Math.sin(a)], [-1, 0, 0], design * 2)
              // what lies deep inside is as good as black
              return h.far < 0.95 && m.col[h.i * 4] > 40
            }),
          )
        }),
        same = near.filter((lit, i) => lit === far[i]).length / near.length
      assert.ok(same > 0.87, `wheel ${design} of ${k}: only ${(same * 100).toFixed(0)} % of it looks the same`)
    }
})
test('nothing is open towards who looks at it', () => {
  for (const k of CAR_KINDS)
    for (const d of LEVELS)
      for (const look of [0, 2]) {
        const m = wheel(CARS[k].R, d, k),
          rays: [V3, V3][] = []
        for (const from of [
          [2, 0, 0.2],
          [1.4, 1.3, 0.6],
          [1.2, -1.5, -0.2],
        ] as V3[])
          for (const q of ball(120)) rays.push([from, unit(sub([0.05, q[0] * 0.33, q[1] * 0.33], from))])
        const b = backs(m, rays, look)
        assert.ok(b < 0.02, `wheel ${k} ${d}, look ${look}: ${(b * 100).toFixed(1)} % backs`)
      }
  for (const k of CAR_KINDS)
    for (const d of [2, 3] as const) {
      const { eye } = cockpitOf(k),
        down = ball(700).filter(q => q[2] < 0),
        b = backs(
          inside(k, d),
          down.map((q, i): [V3, V3] => [[eye[0] * (i % 2 ? 1 : -1), eye[1], eye[2]], q]),
        )
      assert.ok(b < 0.02, `cabin ${k} ${d}: ${(b * 100).toFixed(1)} % backs`)
    }
  for (const d of [1, 2, 3] as const)
    for (const [name, m, c, half, from] of [
      ['steering wheel', steeringWheel(0.185, d), [0, 0, 0], [0.2, 0.02, 0.2], null],
      // the others are open where they meet the car
      ['mirror', mirror(d), [0.15, 0, 0.08], [0.08, 0.05, 0.05], [1, 0, 0]],
      ['fin', aerial('fin', d), [0, 0, 0.03], [0.01, 0.05, 0.015], [0, 0, 1]],
      ['exhaust', exhaust('oval', d), [0, -0.01, 0], [0.045, 0.01, 0.025], [0, 1, 0]],
    ] as [string, Mesh, V3, V3, V3 | null][]) {
      const b = backs(m, around(c, half, from))
      assert.ok(b < 0.02, `${name} ${d}: ${(b * 100).toFixed(1)} % backs`)
    }
})
test('through the panes of a parked car one sees no backs of its cabin', () => {
  let seed = 5
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const k of CAR_KINDS)
    for (const d of [2, 3] as const) {
      const { body, glass } = carModel(k, d),
        own = inside(k, d, skin(body, glass)),
        at = (i: number): V3 => [glass.pos[i * 3], glass.pos[i * 3 + 1], glass.pos[i * 3 + 2]],
        panes: [V3, V3, V3, number][] = []
      let size = 0,
        all = 0,
        bad = 0
      for (let i = 0; i < glass.inds; i += 3) {
        const [a, b, c] = [0, 1, 2].map(j => at(glass.idx[i + j])),
          [u, v] = [sub(b, a), sub(c, a)]
        // not through the covers of the lamps
        if (Math.min(a[2], b[2], c[2]) < CARS[k].z[1] - 0.05) continue
        panes.push([a, u, v, (size += Math.hypot(...cross(u, v)))])
      }
      for (let i = 0; i < 2400; i++) {
        const s = rnd() * size,
          [a, u, v] = panes.find(q => q[3] >= s)!,
          [p, q] = [rnd(), rnd()],
          to = add(add(a, u, p + q > 1 ? 1 - p : p), v, p + q > 1 ? 1 - q : q),
          // the eyes of people on foot and in other cars
          from: V3 = [(rnd() - 0.5) * 9, (rnd() - 0.5) * 11, 0.9 + rnd()],
          dir = unit(sub(to, from))
        if (dot(dir, cross(u, v)) > 0) continue
        const o = add(to, dir, -0.01),
          h = hit(own, o, dir, i % 2)
        if (h.far === Infinity) continue
        all++
        // unless the body of the car hides it, or the black border of the pane
        if (!h.front && hit(body, o, dir, i % 2).far > h.far - 1e-3) bad++
      }
      assert.ok(all > 200, 'the rays miss')
      assert.ok(bad / all < (d > 2 ? 0.01 : 0.02), `${k} ${d}: ${((bad / all) * 100).toFixed(1)} % backs`)
    }
})
test('a car is known by its mirrors and by what lies in it, from close by and from afar', () => {
  let differ = 0
  for (const k of CAR_KINDS) {
    const cars = ([1, 2, 3] as const).map(d => carModel(k, d, false).body),
      near = cars[2],
      middle: V3 = [0, 0, 0]
    let n = 0
    for (let i = 0; i < near.verts; i++) {
      if (near.pos[i * 3] < CARS[k].W / 2 + 0.05) continue
      n++
      for (const j of [0, 2]) middle[j] += near.pos[i * 3 + j]
    }
    assert.ok(n > 20, `${k} has no mirrors`)
    const [plain, better] = [0, 1].map(trim => {
      const seen = cars.flatMap(m =>
        [1, -1].map(s => {
          const { i } = hit(m, [(s * middle[0]) / n, -9, middle[2] / n], [0, 1, 0], trim)
          return m.col.slice(i * 4, i * 4 + 4).join()
        }),
      )
      assert.equal(new Set(seen).size, 1, `${k} ${trim}: left and right, from afar and close by: ${seen.join(' | ')}`)
      return seen[0]
    })
    if (plain !== better) differ++
    for (const d of [2, 3] as const) {
      const m = inside(k, d),
        own = [0, 0, 0]
      for (let i = 0; i < m.inds; i += 3) own[markOf(m, i)]++
      assert.ok(own[1] && own[2], `${k} ${d}: one of the two is swept empty: ${own}`)
    }
  }
  assert.ok(differ > 2, 'in a row of cars the two trims of a kind look alike')
})
test('a part put onto the right side is the mirror image of the left one', () => {
  const box = mesh(),
    row = (z: number): V3[] => [
      [0, 0, z],
      [2, 0, z],
      [2, 1, z],
      [0, 1, z],
    ]
  loft(box, [row(0), row(3)], 'plain', { ring: true })
  box.face(row(3))
  box.face(row(0).reverse())
  const volume = (m: Mesh) => {
    let v = 0
    const p = (i: number): V3 => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]
    for (let i = 0; i < m.inds; i += 3) v += dot(p(m.idx[i]), cross(p(m.idx[i + 1]), p(m.idx[i + 2]))) / 6
    return v
  }
  assert.ok(Math.abs(volume(box) - 6) < 1e-6, 'a closed skin looks outwards')
  for (const axes of [RIGHT, turned('x', 1), turned('y', 2), turned('z', 3)]) {
    const m = mesh()
    place(m, box, [5, 6, 7], ...axes)
    assert.ok(Math.abs(volume(m) - 6) < 1e-4)
  }
})
test('there is room for whoever sits inside', () => {
  for (const k of CAR_KINDS)
    for (const d of [2, 3] as const) {
      const { hip, feet, wheel: w, eye, roof } = cockpitOf(k),
        m = mesh(),
        all = inside(k, d)
      cabin(m, k, d, false, above(k))
      for (const s of [1, -1]) {
        const at: V3 = [s * hip[0], hip[1], hip[2]],
          under = hit(m, at, [0, 0, -1]).far,
          behind = hit(m, at, [0, 1, 0]).far
        assert.ok(under > 0.07 && under < 0.11, `${k} ${d}: the cushion is ${under.toFixed(3)} m below the hips`)
        assert.ok(behind > 0.08 && behind < 0.14, `${k} ${d}: the backrest is ${behind.toFixed(3)} m behind the hips`)
      }
      // legs: thigh and shin as four lines each, 6 cm around the bone
      feet.forEach((ball, i) => {
        const from = add(hip, [i ? 0.09 : -0.09, 0, 0.02]),
          ankle = add(ball, [0, 0.1, 0.05]),
          way = sub(ankle, from),
          l = Math.hypot(...way),
          [T, S] = [0.44, 0.42],
          a = (T * T - S * S + l * l) / (2 * l),
          dir = unit(way),
          up = unit(add([0, 0, 1], dir, -dir[2])),
          knee = add(add(from, dir, a), up, Math.sqrt(Math.max(0, T * T - a * a)))
        for (const [p, q, first] of [
          [from, knee, 0.5],
          [knee, ankle, 0],
        ] as [V3, V3, number][]) {
          const line = sub(q, p),
            long = Math.hypot(...line),
            along = unit(line),
            side = unit(cross(along, [0, 0, 1])),
            over = cross(side, along)
          for (const [n, r] of [
            [side, 0.06],
            [side, -0.06],
            [over, 0.06],
          ] as [V3, number][]) {
            const o = add(add(p, line, first), n, r)
            assert.ok(hit(all, o, along).far > long * (1 - first), `${k} ${d}: ${i ? 'left' : 'right'} leg is stopped`)
          }
        }
      })
      const toes = hit(m, [hip[0] + 0.01, feet[0][1], feet[0][2] + 0.06], [0, -1, 0]).far // between the pedals
      assert.ok(toes > 0.06, `${k} ${d}: the bulkhead is ${toes.toFixed(3)} m beyond the balls of the feet`)
      // fingers all around the rim of the steering wheel
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2,
          [, y, z] = turned('x', w.lean),
          out: V3 = [Math.cos(a), z[1] * Math.sin(a), z[2] * Math.sin(a)],
          at = add(w.at, out, w.r)
        for (const n of [out, y, [-y[0], -y[1], -y[2]] as V3])
          assert.ok(hit(m, at, n).far > 0.045, `${k} ${d}: something is in the way of the hands at ${i * 15} degrees`)
      }
      // the head: nothing but the panes in front of the eyes, and the roof lining above them
      for (const n of ball(60))
        for (const trim of [0, 1]) assert.ok(hit(all, eye, n, trim).far > 0.16, `${k} ${d}: something is too close to the eyes`)
      for (let i = 0; i < m.verts; i++) {
        assert.ok(m.pos[i * 3 + 2] < roof + 0.001, `${k} ${d}: the cabin sticks through the roof lining`)
        assert.ok(Math.abs(m.pos[i * 3]) < CARS[k].W / 2 - 0.08, `${k} ${d}: the cabin sticks through the doors`)
      }
    }
})
test('a car with two doors has a whole cabin too', () => {
  for (const k of CAR_KINDS) {
    const { doors, high } = CARS[k]
    if (high) continue
    CARS[k].doors = [doors[0], -0.5]
    const { bad } = insideOut(inside(k, 3).pack())
    CARS[k].doors = doors
    assert.equal(bad, 0, `${k}: ${bad} faces are inside out`)
  }
})
test('the vest lies on the seat of the van', () => {
  for (const d of [2, 3] as const) {
    const m = inside('van', d),
      { hip } = cockpitOf('van'),
      vest = mesh(),
      at = (m: Mesh, i: number): V3 => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]
    // yellow and its grey bands: what only the plain van has on this seat
    for (let i = 0; i < m.inds; i += 3) {
      const t = [0, 1, 2].map(k => at(m, m.idx[i + k]))
      if (markOf(m, i) === 1 && t.every(p => p[0] < 0 && p[1] > hip[1] - 0.2)) vest.face(t)
    }
    assert.ok(vest.tris, `${d}: there is no vest`)
    // from all around, a hand's width under its shoulders: whoever sees the seat there sees the vest first
    const [middle, half]: V3[] = [
      [-hip[0], hip[1] + 0.2, hip[2] + 0.3],
      [0.2, 0.02, 0.1],
    ]
    for (const [o, way] of around(middle, half, null, 900)) {
      const first = hit(m, o, way, 0),
        [x, y, z] = add(o, way, first.far)
      if (Math.abs(x - middle[0]) > 0.27 || Math.abs(y - middle[1]) > 0.17 || Math.abs(z - middle[2]) > 0.12) continue
      assert.ok(hit(vest, o, way).far < first.far + 1e-3, `${d}: the seat pokes through the vest at ${[x, y, z].map(v => v.toFixed(2))}`)
    }
  }
})
test('the driver sees the road, the dials and the gear lever', () => {
  for (const k of CAR_KINDS) {
    const m = inside(k, 3),
      { eye } = cockpitOf(k),
      free = (to: V3) => hit(m, eye, unit(sub(to, eye))).far > Math.hypot(...sub(to, eye)) - 0.03
    // whatever people leave on their dashboards
    for (const trim of [0, 1])
      for (const side of [-0.45, -0.3, -0.15, 0, 0.15, 0.3])
        assert.equal(hit(m, eye, unit([side, -1, -0.09]), trim).far, Infinity, `${k} ${trim}: the road is hidden, ${side} to the side`)
    for (const at of hands(k).at) assert.ok(free(at), `${k}: a dial is hidden by the steering wheel`)
    assert.ok(free(add(leverOf(k), [0, 0, 0.03])), `${k}: the gear lever is hidden`)
  }
})
/** Looks at a mesh from afar, from the side `from`, and tells whether a point would be seen. Works on a relief with squares of 1.5 cm. */
function relief(m: Mesh, from: V3) {
  const up: V3 = from[0] ? [0, 0, 1] : [1, 0, 0],
    across = cross(from, up),
    N = 512,
    top = new Float32Array(N * N).fill(-9),
    at = (p: V3): V3 => [dot(p, across) / 0.015 + N / 2, dot(p, up) / 0.015 + N / 2, dot(p, from)],
    p = (i: number) => at([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]])
  for (let i = 0; i < m.inds; i += 3) {
    const [a, b, c] = [p(m.idx[i]), p(m.idx[i + 1]), p(m.idx[i + 2])],
      area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(area) < 1e-6) continue
    const [lo, hi] = [Math.min, Math.max].map(f => [0, 1].map(k => Math.floor(f(a[k], b[k], c[k]))))
    for (let x = lo[0]; x <= hi[0]; x++)
      for (let y = lo[1]; y <= hi[1]; y++) {
        const [dx, dy] = [x + 0.5 - a[0], y + 0.5 - a[1]],
          u = (dx * (c[1] - a[1]) - dy * (c[0] - a[0])) / area,
          v = (dy * (b[0] - a[0]) - dx * (b[1] - a[1])) / area
        if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue
        top[x * N + y] = Math.max(top[x * N + y], a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]))
      }
  }
  // Beside something that sticks out lies the skin it pierces, deeper than its tip. In a slot between two panels it is the other way round.
  return (q: V3) => {
    const [x, y, h] = at(q),
      k = Math.floor(x) * N + Math.floor(y)
    return [k, k + 1, k - 1, k + N, k - N].every(i => top[i] < h + 5e-4)
  }
}
test('nothing of the cabin sticks out of the car', () => {
  for (const k of CAR_KINDS)
    for (const d of [2, 3] as const) {
      const { body, glass, shape: S } = carModel(k, d, false),
        all = mesh(),
        own = mesh()
      all.append(body)
      all.append(glass)
      cabin(own, k, d, true, skin(all, glass))
      assert.ok(own.tris > 500)
      // from the side, from above and from above in front
      for (const from of [
        [1, 0, 0],
        [0, 0, 1],
        [0, -0.7, 0.7],
      ] as V3[]) {
        const seen = relief(all, from)
        for (let i = 0; i < own.verts; i++) {
          const p: V3 = [own.pos[i * 3], own.pos[i * 3 + 1], own.pos[i * 3 + 2]]
          // beside the wheels the car is open
          if (from[0] && p[2] < 2 * S.R + 0.06) continue
          assert.ok(!seen(p), `${k} ${d}: the cabin sticks out at ${p.map(q => q.toFixed(2))}, seen from ${from}`)
        }
      }
    }
})
test('wipers and aerial find their places on any body', () => {
  for (const k of CAR_KINDS)
    for (const d of [2, 3] as const) {
      const { glass } = carModel(k, d),
        m = mesh(),
        { H } = CARS[k],
        slope = unit([0, -0.5, 0.8])
      fitWipers(m, glass, k, d)
      let on = 0,
        [lo, hi] = [9, -9]
      for (let i = 0; i < m.verts; i++) {
        const p: V3 = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]],
          { far } = hit(glass, add(p, slope, 0.3), [-slope[0], -slope[1], -slope[2]])
        if (far > 1) continue
        on++
        assert.ok(far > 0.299 && far < 0.34, `${k} ${d}: a wiper lies ${((far - 0.3) * 100).toFixed(1)} cm above the glass`)
        ;[lo, hi] = [Math.min(lo, p[0]), Math.max(hi, p[0])]
      }
      assert.ok(on > m.verts * 0.9, `${k} ${d}: the wipers hang over the edge of the windscreen`)
      assert.ok(lo < -0.5 && hi > 0.5, `${k} ${d}: the wipers do not reach across the windscreen`)
      const car = mesh(),
        roof = [-1, 1].map((s): V3 => [s, -3, H]),
        z: number[][] = [[], []]
      car.face([...roof, [1, 3, H], [-1, 3, H]])
      equip(car, glass, k, d, true, [0.8, -0.5, 1])
      // of what only one trim has, the aerial alone stands above the roof
      for (let i = 0; i < car.verts; i++) {
        const [trim, up] = [car.nor[i * 4 + 3], car.pos[i * 3 + 2] - H]
        if (trim && up > -0.02) z[trim - 1].push(up)
      }
      for (const l of z)
        assert.ok(Math.abs(Math.min(...l)) < 0.01 && Math.max(...l) > 0.04, `${k} ${d}: the aerial does not stand on the roof`)
    }
  // an open car without a windscreen has neither
  const open = mesh()
  fitWipers(open, mesh(), 'hatch', 3)
  assert.equal(open.tris, 0)
  equip(open, mesh(), 'hatch', 3, false, [0.8, -0.5, 1])
})
