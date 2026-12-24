import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cameras, changed, offline, plan } from '../tools/compare.ts'
import { ROOT } from '../tools/world.ts'
import { viewOf } from '../tools/shot.ts'

test('visual checks count pixels, not channels, before compression', () => {
  const a = Buffer.alloc(9)
  assert.equal(changed(a, a), 0)
  assert.equal(changed(a, Buffer.from([16, 16, 16, 0, 0, 15, 0, 16, 0])), 66.67)
  assert.throws(() => changed(a, Buffer.alloc(6)))
})

test('shared changes cover streets, open space, housing and the skyline', () => {
  assert.equal(cameras.length, 5)
  for (const cam of cameras) assert.equal(viewOf(cam.view).length, 6)
  assert.deepEqual(plan(['engine/glass.ts'], ROOT).views, cameras)
  assert.deepEqual(plan(['kit/ground.ts'], ROOT).views, cameras)
})

test('recipe and landmark changes in the same block use one identical camera', () => {
  const dir = 'world/nw/muenster/405_5757_a4/'
  const files = [dir + 'recipe.json', dir + 'landmarks/frauenstrasse-24.ts']
  const result = plan(files, ROOT)
  assert.deepEqual(
    result.views.map(v => v.id),
    ['405_5757_a4'],
  )
  assert.deepEqual(result.skipped, [])
  assert.deepEqual(plan(files, ROOT + '/missing').skipped, ['405_5757_a4'])
  assert.ok(plan([...files, 'engine/main.ts'], ROOT).views.length >= 5)
})

test('offline titles remain inert even with HTML and replacement patterns', () => {
  const r = { title: '</script><script>bad()</script>$&' }
  const html = offline(r)
  const data = html.match(/<script[^>]+id="embedded"[^>]*>([\s\S]*?)<\/script>/)
  assert.deepEqual(JSON.parse(data![1]), r)
  assert.ok(!html.includes('<script>bad()'))
})
