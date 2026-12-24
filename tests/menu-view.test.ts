import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { menuView } from '../engine/view.ts'
import { cities, surveyOf } from '../tools/world.ts'

test('the opening shot slows to a stop and stays clear of the Schlossplatz trees', () => {
  const city = cities().find(c => c.id === 'nw/muenster')!,
    block = surveyOf(city.path, '404_5757_d4'),
    [e, n] = city.spawn.at,
    spawn = new Vector3(e - block.e, 70, block.n - n),
    camera = new PerspectiveCamera(58, 16 / 9)
  menuView(camera, spawn, 0)
  let step = Infinity
  for (let t = 0.25; t <= 20; t += 0.25) {
    const last = camera.position.clone()
    menuView(camera, spawn, t)
    const distance = last.distanceTo(camera.position)
    assert.ok(distance > 0 && distance < step, `expected a slower glide at ${t}s`)
    step = distance
    for (const [x, y, , radius] of block.trees) {
      const gap = Math.hypot(camera.position.x - x / 100, camera.position.z + y / 100) - radius / 10
      assert.ok(gap > 0, `camera in the canopy at ${t}s`)
    }
  }
  const end = camera.position.clone(),
    facing = camera.quaternion.clone()
  for (const t of [21, 60, 3600, Infinity]) {
    menuView(camera, spawn, t)
    assert.deepEqual(camera.position, end)
    assert.ok(camera.quaternion.equals(facing))
  }
})
