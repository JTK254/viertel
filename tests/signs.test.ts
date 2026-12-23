import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assemble } from '../kit/block.ts'
import type { Survey } from '../kit/types.ts'

/** An empty, level block in which two named streets, 10 m wide, cross in the middle. */
const crossing = (s: 'sett' | 'asphalt') =>
  ({
    v: 1,
    id: '405_5757_d3',
    e: 405750,
    n: 5757500,
    cover: 0.5,
    terrain: { step: 2, size: 126, lo: 6000, z: Buffer.from(new Int16Array(126 * 126).buffer).toString('base64') },
    paint: [
      { s: 'paving', r: 'walk', p: [[0, 0, 25000, 0, 25000, 25000, 0, 25000]] },
      { s, r: 'road', p: [[0, 12000, 25000, 12000, 25000, 13000, 0, 13000]] },
      { s, r: 'road', p: [[12000, 0, 13000, 0, 13000, 25000, 12000, 25000]] },
    ],
    roads: [
      { c: 'residential', n: 'Langgasse', p: [0, 12500, 12500, 12500] },
      { c: 'residential', n: 'Langgasse', p: [12500, 12500, 25000, 12500] },
      { c: 'residential', n: 'Quergasse', p: [12500, 0, 12500, 12500, 12500, 25000] },
    ],
    ...Object.fromEntries(
      ['drops', 'marks', 'buildings', 'near', 'trees', 'props', 'lines', 'cars', 'bridges', 'places', 'art'].map(k => [k, []]),
    ),
  }) as unknown as Survey

// a street of sett is no less a street: the kit used to look at the surface only and put the posts into the middle of it
for (const s of ['sett', 'asphalt'] as const)
  test(`street name posts stand beside a street of ${s}`, () => {
    const names = assemble(crossing(s), undefined, true).signs.filter(q => q.kind === 'street')
    assert.ok(names.length > 0, 'the crossing has no street names')
    for (const [i, q] of names.entries()) {
      if (i % 2) continue // the back of the same plate
      const t = (q.bearing * Math.PI) / 180,
        half = q.w / 2 + 0.04,
        x = q.at[0] + Math.cos(t) * half,
        y = q.at[1] - Math.sin(t) * half
      assert.ok(
        Math.abs(x - 125) >= 5 && Math.abs(y - 125) >= 5,
        `the post of ${q.text} stands on the street, at ${x.toFixed(1)}, ${y.toFixed(1)}`,
      )
    }
  })

/** Where the posts stand: each has two boards that start 4 cm beside it, seen from two sides. */
const posts = (s: Survey) =>
  assemble(s, undefined, true)
    .signs.filter(q => q.kind === 'street')
    .filter((_, i) => i % 4 === 0)
    .map(q => {
      const t = (q.bearing * Math.PI) / 180
      return [q.at[0] + Math.cos(t) * (q.w / 2 + 0.04), q.at[1] - Math.sin(t) * (q.w / 2 + 0.04)]
    })
test('where all four corners of a junction are taken, the post stands somewhere else beside it', () => {
  const s = crossing('sett'),
    // a carriageway across each corner, with free pavement only a few steps beside it
    lane = [1, -1].map(k => ({
      s: 'sett',
      r: 'road',
      p: [[4000, -2000, 5000, -2000, 21000, 27000, 20000, 27000].map((v, i) => (i % 2 ? 12500 + (v - 12500) * k : v))],
    })),
    l = posts({ ...s, paint: [...s.paint, ...lane] } as Survey)
  assert.ok(l.length > 0, 'the junction has no post')
  for (const [x, y] of l)
    assert.ok(Math.abs(x - 125) >= 5 && Math.abs(y - 125) >= 5 && Math.hypot(x - 125, y - 125) < 13, `${x.toFixed(1)}, ${y.toFixed(1)}`)
})
test('where three streets meet the posts do not stand in each other', () => {
  const s = crossing('sett'),
    l = posts({ ...s, roads: [...s.roads, { c: 'residential', n: 'Schmale Gasse', p: [25000, 12600, 12500, 12500] }] } as Survey)
  assert.ok(l.length > 1, `${l.length} posts`)
  l.forEach((a, i) => l.slice(i + 1).forEach(b => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 2.4, `${a} and ${b}`)))
})
test('a post keeps a little distance from the wall of a house', () => {
  const s = crossing('sett'),
    [x, y] = posts(s)[0],
    // a house whose wall would be 10 cm away from the post, on the side away from the junction
    h = [x, y].map(v => Math.round((v + Math.sign(v - 125) * 0.1) * 100)),
    far = [x, y].map(v => (v > 125 ? 24000 : 1000)),
    [x0, x1] = [h[0], far[0]].sort((a, b) => a - b),
    [y0, y1] = [h[1], far[1]].sort((a, b) => a - b),
    house = { id: 'a', f: '', z: 6000, h: 900, foot: [[x0, y0, x0, y1, x1, y1, x1, y0]], walls: [], roofs: [] }
  for (const [a, b] of posts({ ...s, buildings: [house] } as unknown as Survey))
    assert.ok(a < x0 / 100 - 0.25 || a > x1 / 100 + 0.25 || b < y0 / 100 - 0.25 || b > y1 / 100 + 0.25, `${a.toFixed(2)}, ${b.toFixed(2)}`)
})
