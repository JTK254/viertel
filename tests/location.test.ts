import assert from 'node:assert/strict'
import { test } from 'node:test'
import { locationOf, locationText } from '../engine/location.ts'
import { blockIdAt } from '../pipeline/geo.ts'

test('block-local metres and the returned link describe the same spot', () => {
  const p = { e: 404805.45, n: 5757890.04 }
  const q = locationOf(p)
  assert.deepEqual(q, { block: '404_5757_d4', x: '55.45', y: '140.04', east: '404805.45', north: '5757890.04' })
  const play = 'https://example.org/viertel/play/?q=low&at=10,20#old'
  const player = locationText(p, 'nw/muenster', play, 275)
  assert.ok(player.endsWith('play/?at=404805.45,5757890.04,275'))
  const pin = locationText(p, 'nw/muenster', play)
  assert.ok(pin.includes('map pin') && pin.endsWith('play/?at=404805.45,5757890.04'))
})
test('centimetre rounding stays inside the selected block on either side of a seam', () => {
  for (const e of [404749.9999, 404750, 404999.9999, 405000])
    for (const n of [5757749.9999, 5757750, 5757999.9999, 5758000]) {
      const p = locationOf({ e, n })
      assert.equal(blockIdAt(+p.east, +p.north), blockIdAt(e, n))
      assert.ok(+p.x < 250 && +p.y < 250 && Math.abs(+p.east - e) < 0.01 && Math.abs(+p.north - n) < 0.01)
    }
})
