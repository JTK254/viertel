import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { CELL, Ground, Router, distance } from '../engine/route.ts'
import { navigationData } from '../tools/navigation.ts'
import { ROOT, surveyOf } from '../tools/world.ts'

const cell = (x: number, y: number) => ({ e: (x + 0.5) * CELL, n: (y + 0.5) * CELL })
// Rows run from south to north. A dot is a footpath, # a barrier and = a road.
function city(...rows: string[]) {
  const w = rows[0].length + 2
  const data = new ArrayBuffer(12 + w * (rows.length + 2))
  new Int32Array(data, 0, 3).set([0, 0, w])
  const grid = new Uint8Array(data, 12)
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      grid[(y + 1) * w + x + 1] = ch === '=' ? Ground.road : ch === '.' ? Ground.path : Ground.blocked
    }),
  )
  return new Router(data)
}
test('directions go around water and use the only bridge in either direction', () => {
  const map = city('..#..', '..#..', '.....', '..#..')
  const a = cell(0, 0),
    b = cell(4, 0)
  const path = map.route(a, b, false)!
  assert.deepEqual(path.points[0], a)
  assert.deepEqual(path.points.at(-1), b)
  assert.ok(path.points.some(p => distance(p, cell(2, 2)) === 0))
  assert.ok(path.metres > distance(a, b))
  assert.equal(map.route(b, a, false)?.metres, path.metres)
})
test('unreachable pins get no false straight line and diagonal gaps are closed', () => {
  assert.equal(city('.#', '#.').route(cell(0, 0), cell(1, 1), false), null)
  assert.equal(city('..#..', '..#..').route(cell(0, 0), cell(3, 0), true), null)
})
test('a building pin ends on nearby open ground', () => {
  const map = city('...', '.#.', '...')
  const pin = cell(1, 1)
  const route = map.route(cell(0, 0), pin, false)!
  assert.equal(distance(route.points.at(-1)!, pin), CELL)
})
test('walking takes a short footpath, driving favours the longer road', () => {
  const map = city('=.....=', '=#####=', '=======')
  const a = cell(0, 0),
    b = cell(6, 0)
  assert.equal(map.route(a, b, false)?.metres, 6 * CELL)
  assert.equal(map.route(a, b, true)?.metres, 10 * CELL)
  assert.equal(map.route(a, a, false)?.metres, 0)
})
test('the published survey grid connects Schlossplatz to Domplatz across blocks', () => {
  const data = gunzipSync(navigationData('nw/muenster'))
  const map = new Router(new Uint8Array(data).buffer)
  const a = { e: 404800, n: 5757897 },
    b = { e: 405545, n: 5757710 }
  const route = map.route(a, b, false)!
  assert.ok(route.metres > distance(a, b) && route.metres < 1500)
  assert.ok(distance(route.points[0], a) < 3)
  assert.ok(distance(route.points.at(-1)!, b) < 15)
})
test('directions go on over a bridge that a recipe takes away, because a landmark stands there instead', () => {
  const id = '404_5757_d2',
    city = `../.data/route-${process.pid}`,
    dir = `${ROOT}/world/${city}/${id}`,
    s = surveyOf('nw/muenster', id),
    grid = (...removeBridges: [number, number, number][]) => {
      fs.writeFileSync(`${dir}/recipe.json`, JSON.stringify({ title: 'x', stage: 'raw', removeBridges }))
      return gunzipSync(navigationData(city))
    }
  fs.mkdirSync(dir, { recursive: true })
  try {
    fs.writeFileSync(`${dir}/survey.json`, JSON.stringify(s))
    const all = grid()
    assert.ok(all.equals(grid([139, 198, 1])))
    fs.writeFileSync(`${dir}/survey.json`, JSON.stringify({ ...s, bridges: [] }))
    assert.ok(!all.equals(grid()), 'without its bridges the block would have other ways')
  } finally {
    fs.rmSync(`${ROOT}/world/${city}`, { recursive: true, force: true })
  }
})
