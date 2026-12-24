// Fronts and rears of cars, looked at straight on: lamps in the same place from every distance, no two kinds alike, plates close to the sheet.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { carBody } from '../kit/carbody.ts'
import { CAR_KINDS, ONLY, type CarKind, type Detail } from '../kit/cars.ts'
import { FACES } from '../kit/facedesign.ts'
import type { Mesh } from '../kit/mesh.ts'

type Side = -1 | 1
type Look = { /** Metres along the car, 0: nothing there. */ y: number; is: string; col: number[] }
const WIDE = 100,
  HIGH = 160,
  TRIMS = [0, 1] as const,
  marks = ONLY.trim.map(w => Math.round((w - 1) * 127)),
  bodies = new Map<string, ReturnType<typeof carBody>>(),
  body = (kind: CarKind, d: Detail) => {
    const key = kind + d
    if (!bodies.has(key)) bodies.set(key, carBody(kind, d, d === 3))
    return bodies.get(key)!
  }
/** What the paint of a corner says it is part of. */
function named([r, g, b]: number[], glass: boolean) {
  if (glass) return r > 235 ? 'lamp' : 'pane'
  if (Math.min(r, g, b) > 250) return 'paint'
  if (r > 2.2 * g) return 'red'
  if (Math.max(r, g, b) < 14) return 'hole'
  return Math.max(r, g, b) < 45 ? 'black' : Math.min(r, g, b) > 60 ? 'pale' : 'dark'
}
/** The left half of a car from straight ahead (-1) or behind (1): what is seen in each square centimetre, from the middle outwards and from
 *  the road up. `bare`: without its glass. */
function view(kind: CarKind, d: Detail, trim: 0 | 1, side: Side, bare = false): Look[] {
  const { body: b, glass } = body(kind, d),
    seen: Look[] = Array.from({ length: WIDE * HIGH }, () => ({ y: 0, is: 'none', col: [0, 0, 0] }))
  for (const m of (bare ? [b] : [b, glass]) as Mesh[])
    for (let i = 0; i < m.inds; i += 3) {
      const at = [m.idx[i], m.idx[i + 1], m.idx[i + 2]]
      if (m.nor[at[0] * 4 + 3] === marks[1 - trim]) continue
      const [p, q, r] = at.map(j => [m.pos[j * 3] * 100, m.pos[j * 3 + 2] * 100, m.pos[j * 3 + 1]]),
        all = ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) * -side
      if (all < 1e-6) continue
      const col = [...m.col.subarray(at[0] * 4, at[0] * 4 + 3)],
        is = named(col, m === glass),
        from = (k: number) => Math.max(0, Math.ceil(Math.min(p[k], q[k], r[k]) - 0.5)),
        to = (k: number, end: number) => Math.min(end, Math.max(p[k], q[k], r[k]) - 0.5)
      for (let v = from(1); v < to(1, HIGH); v++)
        for (let u = from(0); u < to(0, WIDE); u++) {
          const share = (a: number[], b: number[]) => (((b[0] - a[0]) * (v + 0.5 - a[1]) - (b[1] - a[1]) * (u + 0.5 - a[0])) * -side) / all,
            [a, b, c] = [share(q, r), share(r, p), share(p, q)]
          if (Math.min(a, b, c) < 0) continue
          const y = p[2] * a + q[2] * b + r[2] * c,
            o = seen[v * WIDE + u]
          if (!o.y || y * side > o.y * side) seen[v * WIDE + u] = { y, is, col }
        }
    }
  return seen
}
/** Where the lamps are: headlamps by their covers, from afar by their colour, tail lamps by their red. The plate is pale from afar, too. */
function lamps(kind: CarKind, d: Detail, trim: 0 | 1, side: Side): [u: number, v: number][] {
  const low = kind === 'van' ? 80 : 65
  return view(kind, d, trim, side).flatMap(({ is }, i): [number, number][] => {
    const [u, v] = [i % WIDE, Math.floor(i / WIDE)]
    return (side < 0 ? is === 'lamp' || (d < 2 && is === 'pale' && u > 28) : is === 'red' && v > low) ? [[u, v]] : []
  })
}
/** The enamel of a badge without its rim. */
function badge(kind: CarKind, side: Side) {
  const { front, rear, r, flat = 1 }: { front: number; rear: number; r: number; flat?: number } = FACES[kind].badge,
    [z, wide] = [side < 0 ? front : rear, r * 0.7]
  return view(kind, 3, 0, side).flatMap((_, i): [number, number][] => {
    const [u, v] = [i % WIDE, Math.floor(i / WIDE)]
    return Math.hypot((u + 0.5) / 100, ((v + 0.5) / 100 - z) / flat) < wide ? [[u, v]] : []
  })
}
const mean = (l: [number, number][], k: 0 | 1) => l.reduce((s, q) => s + q[k], 0) / l.length

test('lamps stay where they are and as large from every distance', () => {
  for (const kind of CAR_KINDS)
    for (const side of [-1, 1] as const) {
      const near = lamps(kind, 3, 0, side)
      assert.ok(near.length > 200, `${kind} shows only ${near.length} cm² of its lamps`)
      for (const d of [2, 1, 0] as const) {
        const far = lamps(kind, d, 0, side),
          size = far.length / near.length,
          off = Math.hypot(mean(far, 0) - mean(near, 0), mean(far, 1) - mean(near, 1))
        // the black corner in which the main lamp of the SUV sits counts as part of it from very far
        assert.ok(size > 0.7 && size < (d ? 1.3 : 1.6), `${kind} ${d}: ${side < 0 ? 'headlamps' : 'tail lamps'} are ${size} times as large`)
        assert.ok(off < 9, `${kind} ${d}: ${side < 0 ? 'headlamps' : 'tail lamps'} are ${off} cm off`)
      }
    }
})
test('no two kinds have the same lamps', () => {
  for (const side of [-1, 1] as const) {
    const shapes = CAR_KINDS.map(kind => {
      const l = lamps(kind, 1, 0, side),
        [u, v] = [Math.round(mean(l, 0)), Math.round(mean(l, 1))]
      return { kind, cells: new Set(l.map(q => q[0] - u + (q[1] - v) * 1000)) }
    })
    shapes.forEach((a, i) => {
      for (const b of shapes.slice(i + 1)) {
        const both = [...a.cells].filter(c => b.cells.has(c)).length,
          alike = both / (a.cells.size + b.cells.size - both)
        assert.ok(
          alike < 0.8,
          `${a.kind} and ${b.kind} have the same ${side < 0 ? 'headlamps' : 'tail lamps'} to ${Math.round(alike * 100)} %`,
        )
      }
    })
  }
})
test('the dressed-up car has the same lamps with something else in them', () => {
  for (const kind of CAR_KINDS)
    for (const m of Object.values(body(kind, 3).lamps!)) {
      const own = marks.map(k => {
        let n = 0
        for (let i = 0; i < m.inds; i++) if (m.nor[m.idx[i] * 4 + 3] === k) n++
        return n
      })
      assert.equal(own[0] > 0, own[1] > 0, `${kind}: one of the trims has a lamp that never lights`)
    }
})
test('light comes out of the lamps', () => {
  for (const kind of CAR_KINDS)
    for (const [name, side] of [
      ['head', -1],
      ['reverse', 1],
    ] as const) {
      const m = body(kind, 3).lamps![name],
        [from, to] = [Math.min, Math.max].map(f => [0, 1].map(k => f(...lamps(kind, 3, 0, side).map(q => q[k]))))
      for (let i = 0; i < m.verts; i++) {
        const [u, v] = [Math.abs(m.pos[i * 3]) * 100, m.pos[i * 3 + 2] * 100]
        assert.ok(u > from[0] - 1 && v > from[1] - 1 && v < to[1] + 1, `${kind}: ${name} shines beside its lamp, at ${u}, ${v}`)
      }
    }
})
test('grilles are calm from afar', () => {
  for (const kind of CAR_KINDS)
    for (const d of [2, 1, 0] as const)
      for (const trim of TRIMS) {
        const cells = view(kind, d, trim, -1)
        // up the front at a few places beside the plate: how often does something else begin inside a hole
        for (const u of [30, 36, 42]) {
          let bars = 0
          for (let v = 21; v < 110; v++) {
            const [last, is] = [v - 1, v].map(v => cells[v * WIDE + u].is)
            if (is === 'paint') bars = 0
            else if (is !== 'hole' && last === 'hole') bars++
            // the last one is the frame
            assert.ok(bars <= (d === 2 ? 4 : 1), `${kind} ${d}: ${bars} bars one above the other`)
          }
        }
      }
})
test('number plates lie close to the sheet', () => {
  for (const kind of CAR_KINDS)
    body(kind, 3).plates.forEach(([, y, z], i) => {
      const side = i ? 1 : -1,
        cells = view(kind, 3, 0, side),
        out = (x: number, up: number) => (y - cells[Math.floor((z + up) * 100) * WIDE + x].y) * side
      // the front one of the saloon hangs in its grille
      if (cells[Math.floor(z * 100) * WIDE + 32].is === 'hole') return
      const [end, over] = [out(29, 0), out(10, 0.076)]
      assert.ok(end < 0.03, `${kind}: the end of plate ${i} stands off by ${end}`)
      assert.ok(over < 0.012, `${kind}: plate ${i} stands ${over} in front of what is over it`)
    })
})
test('a tail lamp is one closed piece of red', () => {
  for (const kind of CAR_KINDS)
    for (const d of [3, 2] as const)
      for (const trim of TRIMS) {
        const cells = view(kind, d, trim, 1),
          // beside the badge and the brake lamp in the middle of the car
          columns = Map.groupBy(
            lamps(kind, d, trim, 1).filter(([u]) => u > 30),
            ([u]) => u,
          )
        let [all, other] = [0, 0]
        for (const [u, column] of columns)
          for (let v = column[0][1]; v <= column.at(-1)![1]; v++) {
            all++
            // red, or the window for the white light
            if (!['red', 'lamp', 'pale'].includes(cells[v * WIDE + u].is)) other++
          }
        assert.ok(other < all * 0.03, `${kind} ${d}: ${Math.round((other / all) * 100)} % of the tail lamp is something else`)
      }
})
test('lamps and badges keep their colours where a walker sees the detail change', () => {
  for (const kind of CAR_KINDS)
    for (const trim of TRIMS)
      for (const side of [-1, 1] as const) {
        const near = view(kind, 3, trim, side, true),
          far = view(kind, 2, trim, side, true)
        for (const [name, at] of [
          ['lamp', lamps(kind, 3, trim, side)],
          ['badge', badge(kind, side)],
        ] as const) {
          const [a, b] = [near, far].map(cells =>
              [0, 1, 2].map(k => at.reduce((s, [u, v]) => s + cells[v * WIDE + u].col[k], 0) / at.length),
            ),
            off = Math.max(...a.map((x, k) => Math.abs(x - b[k])))
          assert.ok(
            off < 26,
            `${kind}: ${name} ${side < 0 ? 'in front' : 'behind'} turns from ${a.map(Math.round)} to ${b.map(Math.round)}`,
          )
        }
      }
})
