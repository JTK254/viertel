import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { lightOf, MOMENT } from '../engine/sky.ts'
import { COLS, columnsOf, STEP } from '../kit/columns.ts'
import { Panes } from '../kit/glass.ts'
import { airOf, BRIGHT, FAR, NEAR, onSurface, openAir, skyOf, type Around, type Grid, type Sun } from '../kit/light.ts'
import { Mesh } from '../kit/mesh.ts'
import { box } from '../kit/shapes.ts'
import { SPECIES } from '../kit/species.ts'

// a grey sky and a sun in the south-east, over nine flat blocks 60 m above the sea
const Z = 60,
  sky = skyOf(64, () => [0.5, 0.5, 0.5]),
  first = skyOf(32, () => [0.5, 0.5, 0.5]),
  /** Few directions, for tests that look at whole grids. */ few = skyOf(16, () => [0.5, 0.5, 0.5]),
  sun: Sun = { dir: [0.5, -0.5, Math.SQRT1_2], light: [4, 4, 4] },
  open = openAir(sky, sun)
/** `z` lifts it off the ground, for upper floors over an arcade. */
type House = { x: number; y: number; w: number; d: number; h: number; z?: number; tint?: string }
const flat = (m: Mesh) => columnsOf(m, new Panes(), () => Z)
/** Nine blocks with these houses; positions count from the middle block's corner. */
function town(houses: House[], trees: number[] = []): Around {
  const columns = Array.from({ length: 9 }, (_, n) => {
    const x0 = ((n % 3) - 1) * COLS,
      y0 = (Math.floor(n / 3) - 1) * COLS,
      m = new Mesh()
    // the colour of open land in kit/light.ts
    // prettier-ignore
    m.face([[0, 0, Z], [250, 0, Z], [250, 250, Z], [0, 250, Z]], { mat: 'plaster', tint: '#65655a' })
    for (const o of houses) {
      const mx = o.x + o.w / 2 - x0,
        my = o.y + o.d / 2 - y0
      if (mx < 0 || my < 0 || mx >= COLS || my >= COLS) continue // as in the city: a house belongs to the block its middle stands in
      box(m, [mx, my, Z + (o.z ?? 0)], o.w, o.d, o.h, 0, { mat: 'plaster', tint: o.tint ?? '#b0b0b0' }, !!o.z)
    }
    return flat(m)
  })
  return { columns, trees: columns.map((_, n) => (n === 4 ? trees : [])) }
}
const at = (o: Around, x: number, y: number, h: number, grid = NEAR) =>
    airOf(o, first, sun, grid)
      .look({ gap: 2, from: x - 1, side: 1, h: [h], smooth: false }, sky)
      .slice(0, 12),
  up = (v: ArrayLike<number>) => onSurface(v, 0, 0, 1)[1]

test('columns: houses, arcades, thin things and kerbs', () => {
  const m = new Mesh()
  box(m, [20, 20, Z], 10, 10, 12)
  box(m, [45, 15, Z + 4], 10, 10, 5, 0, undefined, true) // an upper floor, closed from below: an arcade
  box(m, [70, 20, Z + 3], 6, 6, 0.1, 0, undefined, true) // a sign
  box(m, [90, 20, Z], 6, 6, 0.15) // a kerb
  box(m, [250, 100, Z], 20, 10, 8) // over the border
  // an empty shell with a portal: four walls and a lid high up
  box(m, [150, 141, Z], 20, 2, 14)
  box(m, [150, 159, Z], 20, 2, 14)
  box(m, [141, 150, Z], 2, 20, 14)
  box(m, [159, 145, Z], 2, 8, 14)
  box(m, [159, 156, Z], 2, 8, 14)
  box(m, [150, 150, Z + 14], 20, 20, 1, 0, undefined, true)
  const c = flat(m),
    k = (x: number, y: number) => y * COLS + x,
    h = (v: number) => Math.round((v * STEP - Z) * 100) / 100
  assert.equal(h(c.top[k(20, 20)]), 12)
  assert.ok(h(c.lo[k(20, 20)]) <= 0.05, 'a house reaches the ground')
  assert.equal(h(c.top[k(45, 15)]), 9)
  assert.equal(h(c.lo[k(45, 15)]), 4, 'one can walk under an upper floor')
  assert.equal(c.top[k(70, 20)], c.ground[k(70, 20)], 'signs do not block light')
  assert.equal(c.top[k(90, 20)], c.ground[k(90, 20)], 'kerbs are ground')
  assert.equal(h(c.top[k(245, 100)]), 8)
  assert.ok(h(c.lo[k(150, 150)]) <= 0.05, 'the hollow inside of a large building counts as solid')
  assert.ok(c.over.length / 4 > 80 && c.over.length / 4 < 120, `${c.over.length / 4} columns over the border`)
})
test('open land gets the whole sky', () => {
  const v = at(town([]), 125, 125, 1.5)
  for (let c = 0; c < 3; c++) assert.ok(Math.abs(v[c * 4] - open[c * 4]) < 0.03 * open[c * 4], `${v[c * 4]} instead of ${open[c * 4]}`)
  assert.ok(up(v) > 0.4 && up(v) < 0.65, `level ground gets ${up(v).toFixed(2)} of a sky of 0.5`)
})
test('streets are darker the narrower they are, and brighter towards the top', () => {
  const street = (w: number) => town([{ x: 100 - w / 2, y: 0, w: 1, d: 250, h: 14 }, { x: 99 + w / 2, y: 0, w: 1, d: 250, h: 14 }].map(o => ({ ...o, x: o.x + (o.x < 100 ? -11 : 0), w: 12 }))), // prettier-ignore
    wide = up(at(street(30), 100, 125, 1.5)),
    slim = up(at(street(8), 100, 125, 1.5)),
    high = up(at(street(8), 100, 125, 11)),
    full = up(open)
  assert.ok(slim < 0.55 * full, `8 m wide: ${slim.toFixed(2)} of ${full.toFixed(2)}`)
  assert.ok(wide > slim * 1.3, `30 m wide: ${wide.toFixed(2)}, 8 m wide: ${slim.toFixed(2)}`)
  assert.ok(high > slim * 1.2, `at the eaves ${high.toFixed(2)}, on the ground ${slim.toFixed(2)}`)
  assert.ok(slim > 0.03 * full, 'but never black')
})
test('a sunlit red wall colours what is opposite', () => {
  // the wall faces south-east, towards the sun
  const v = at(town([{ x: 80, y: 60, w: 12, d: 120, h: 12, tint: '#c03020' }]), 97, 120, 2),
    [r, , b] = onSurface(v, -1, 0, 0)
  assert.ok(r > 1.5 * b, `red ${r.toFixed(3)}, blue ${b.toFixed(3)}`)
  const [r2, , b2] = onSurface(v, 1, 0, 0)
  assert.ok(r2 < 1.2 * b2, 'the side that looks away stays grey')
})
test('trees give shade, not darkness', () => {
  const trees: number[] = []
  for (let y = 90; y < 160; y += 7) for (let x = 90; x < 160; x += 7) trees.push(x, y, Z, 15, 4.5, SPECIES.indexOf('lime'), 1)
  const v = up(at(town([], trees), 125, 125, 1.5)) / up(open)
  assert.ok(v > 0.05 && v < 0.6, `${(v * 100).toFixed(0)} % of the open light`)
})
test('both grids agree across the border of two blocks, also under a house that leans over it', () => {
  const houses: House[] = [
      { x: 243, y: 100, w: 20, d: 14, h: 11 },
      { x: 225, y: 60, w: 15, d: 25, h: 15 },
      { x: 262, y: 130, w: 30, d: 12, h: 9 },
    ],
    west = town(houses),
    east = town(houses.map(o => ({ ...o, x: o.x - 250 })))
  for (const g of [NEAR, FAR]) {
    const a = airOf(west, few, sun, g).grid(few),
      b = airOf(east, few, sun, g).grid(few),
      S = g.side,
      N = S * S * g.layers,
      mean = (v: Uint8Array, x: number, y: number, k: number) => (v[(N + (k * S + y) * S + x) * 4] / 255) ** 2 * BRIGHT
    let off = 0,
      sum = 0
    for (let k = 0; k < g.layers; k++)
      for (let y = 0; y < S; y++) {
        off += Math.abs(mean(a, S - 1, y, k) - mean(b, 0, y, k))
        sum += mean(a, S - 1, y, k)
      }
    assert.ok(off / sum < 0.1, `${S} points a side: neighbouring points differ by ${((off / sum) * 100).toFixed(1)} %`)
  }
})
/** Light that the wall at `x` gets, 6 and 12 m up: read a step in front of it and between two points, as the game does. `side` is where the street lies. */
function onWall(houses: House[], x: number, side: number, grid: Grid): number[] {
  const S = grid.side,
    gap = COLS / S,
    h = [6, 12],
    v = airOf(town(houses), first, sun, grid).look({ gap, from: 0, side: S, h, smooth: false }, first),
    u = (x + 1.3 * side) / gap - 0.5,
    i = Math.floor(u),
    sum = [0, 0, 0]
  for (let k = 0; k < h.length; k++)
    for (const n of [i, i + 1]) {
      const p = ((k * S + (S >> 1)) * S + n) * 12
      onSurface(v.subarray(p, p + 12), side, 0, 0).forEach((l, c) => (sum[c] += (l * (1 - Math.abs(u - n))) / h.length))
    }
  return sum
}
test('what hangs in the air has its own colour, not that of leaves', () => {
  // thin roofs along a street, in the grey of the houses
  for (const g of [NEAR, FAR])
    for (const x of [121, 123, 126, 128]) {
      const v = onWall(
        [
          { x: x - 40, y: 40, w: 40, d: 170, h: 16 },
          { x, y: 40, w: 4, d: 170, h: 2, z: 5 },
          { x: x + 20, y: 40, w: 40, d: 170, h: 16 },
        ],
        x,
        1,
        g,
      )
      assert.ok(v[1] < v[0] * 1.03, `${g.side} points a side, wall at ${x}: green ${v[1].toFixed(4)} against red ${v[0].toFixed(4)}`)
    }
})
test('every point next to open air has light', () => {
  const g = NEAR,
    o = town([{ x: 60, y: 60, w: 60, d: 60, h: 30 }]),
    v = airOf(o, few, sun, g).grid(few),
    S = g.side
  let dark = 0
  for (let k = 0; k < g.layers; k++)
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const px = (x + 0.5) * 2.5,
          py = (y + 0.5) * 2.5
        if (px > 63 && px < 117 && py > 63 && py < 117) continue // more than one point inside the house
        if (!v[((k * S + y) * S + x) * 4]) dark++
      }
  assert.equal(dark, 0)
})
test('the sky file of the game gives the light it promises', () => {
  const info = JSON.parse(fs.readFileSync('public/sky/day.json', 'utf8')),
    l = lightOf(info),
    white = MOMENT.white.map(w => w * MOMENT.sky)
  assert.equal(info.dome.length, 24 * 8 * 3)
  l.sky.up.forEach((v, c) => assert.ok(Math.abs(v / (info.sky[c] * white[c]) - 1) < 0.12, `colour ${c}: ${v.toFixed(2)} instead of ${(info.sky[c] * white[c]).toFixed(2)}`)) // prettier-ignore
  // the brightest part of the sky is around the sun, in the south-east
  let best = 0
  for (let i = 0; i < l.sky.light.length / 3; i++) if (l.sky.light[i * 3 + 1] > l.sky.light[best * 3 + 1]) best = i
  const [x, y, z] = l.sky.dir.slice(best * 3, best * 3 + 3)
  assert.ok(
    x * l.sun.dir[0] + y * l.sun.dir[1] + z * l.sun.dir[2] > Math.cos((20 * Math.PI) / 180),
    `brightest towards ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`,
  )
})
test('the sun stands where it stood over Münster on 23 April at 10:33', () => {
  // plain numbers on purpose: whoever moves the sun or changes its strength has to say so here as well
  const l = lightOf(JSON.parse(fs.readFileSync('public/sky/day.json', 'utf8'))),
    [e, n, up] = l.sun.dir,
    near = (is: number, want: number, off: number, what: string) =>
      assert.ok(Math.abs(is - want) <= off, `${what}: ${is.toFixed(2)} instead of ${want}`)
  near((Math.atan2(e, n) * 180) / Math.PI, 122, 1, 'compass direction')
  near((Math.asin(up) * 180) / Math.PI, 37.3, 1, 'height')
  ;[7, 6.5, 5.5].forEach((v, c) => near(l.sun.light[c], v, v * 0.12, `sunlight, colour ${c}`))
  ;[1.5, 1.55, 1.9].forEach((v, c) => near(l.sky.up[c], v, v * 0.12, `light from the sky, colour ${c}`))
})
