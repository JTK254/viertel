import assert from 'node:assert/strict'
import { test } from 'node:test'
import { taken } from '../site/claims.ts'

const block = 'block:404_5757_c3',
  claim = {
    number: 1,
    title: 'claim: landmark:404_5757_c3/tuckesburg',
    labels: [{ name: 'claim' }],
    user: { login: 'ada' },
    html_url: 'https://github.com/example/map/issues/1',
    created_at: '2026-03-01T10:00:00Z',
    updated_at: '2026-03-01T11:00:00Z',
  }

test('the map caches a full set of claims for two minutes per page, then notices closed claims', async t => {
  let now = Date.parse(claim.updated_at)
  t.mock.method(Date, 'now', () => now)
  const repo = 'example/pages',
    pages = [Array(100).fill({ title: 'unrelated' }), [claim], []],
    fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(pages.shift()))
  const first = await taken(repo)
  assert.equal(first.stale, false)
  assert.equal(first.places?.get(block)?.user, 'ada')
  assert.equal(first.next, now + 240000)
  now = first.next - 1
  assert.deepEqual(await taken(repo), first)
  assert.equal(fetch.mock.callCount(), 2)
  now++
  assert.deepEqual(await taken(repo), { places: new Map(), stale: false, next: now + 120000 })
  assert.equal(fetch.mock.callCount(), 3)
})

for (const status of [403, 429])
  test(`the map keeps the last claims and respects Retry-After on ${status}`, async t => {
    let now = Date.parse(claim.updated_at)
    t.mock.method(Date, 'now', () => now)
    const repo = `example/limit-${status}`,
      fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status, headers: { 'Retry-After': '300' } }))
    fetch.mock.mockImplementationOnce(async () => Response.json([claim]))
    const first = await taken(repo)
    now = first.next
    const limited = await taken(repo)
    assert.equal(limited.stale, true)
    assert.equal(limited.places?.get(block)?.user, 'ada')
    assert.ok(limited.next >= now + 300000)
    now += 299999
    assert.deepEqual(await taken(repo), limited)
    assert.equal(fetch.mock.callCount(), 2)
  })

test('without an earlier answer the map reports unknown claims and waits before retrying', async t => {
  let now = Date.parse(claim.updated_at)
  t.mock.method(Date, 'now', () => now)
  const repo = 'example/offline',
    fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([claim]))
  fetch.mock.mockImplementationOnce(async () => {
    throw new TypeError('offline')
  })
  const offline = await taken(repo)
  assert.equal(offline.places, null)
  assert.equal(offline.stale, true)
  assert.ok(offline.next >= now + 120000)
  now += 119999
  assert.deepEqual(await taken(repo), offline)
  assert.equal(fetch.mock.callCount(), 1)
  now = offline.next
  assert.equal((await taken(repo)).places?.get(block)?.user, 'ada')
})
