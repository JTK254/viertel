import assert from 'node:assert/strict'
import { test } from 'node:test'
import { taken } from '../site/claims.ts'
import { taskBudget } from '../site/task-cost.ts'
import { taskIndex } from '../site/task-index.ts'
import { cities, surveySquares } from '../tools/world.ts'

test('Schlachthof is selectable inside a gap in the model until it becomes playable', () => {
  const city = cities().find(c => c.path === 'nw/muenster')!
  const tiles = ['404_5756', '404_5757', '404_5758', '405_5757', '405_5758', '406_5757']
  const choices = surveySquares({ ...city, tiles })
  const square = choices.find(t => t.id === '406_5758')
  assert.equal(square?.main, 'Schlachthof')
  assert.equal(square?.count, 16)
  assert.ok(!choices.some(t => tiles.includes(t.id) || t.id === '407_5758'))
  assert.ok(!surveySquares({ ...city, tiles: [...tiles, '406_5758'] }).some(t => t.id === '406_5758'))
})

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

test('task search combines street, district, kind, size and claims shared by a whole block', () => {
  const id = '404_5757_c3',
    house = { key: block, kind: 'block', block: id, title: 'Build the block', size: 'M', text: 'Garden' } as const,
    tower = { key: claim.title.slice(7), kind: 'landmark', block: id, title: 'Tuckesburg', size: 'S', text: 'Castle' } as const,
    kit = { key: 'kit:bike-parking', kind: 'kit', title: 'Bike racks', size: 'S', text: 'Frauenstraße' } as const,
    find = taskIndex(
      { tasks: [house, tower, kit], blocks: { [id]: { title: 'Frauenstraße', stage: 'raw', level: 1, area: 100 } } },
      () => 'Überwasser',
    ),
    held = new Map([[block, { key: tower.key, user: 'ada', since: claim.created_at, last: claim.updated_at, url: claim.html_url }]])
  assert.deepEqual(find('  FRAUENSTRASSE uberwasser  ', '', '', false, null), [house, tower])
  assert.deepEqual(find('Castle', 'landmark', 'S', false, held), [tower])
  assert.deepEqual(find(id, 'block', 'S', false, held), [])
  assert.deepEqual(find('Frauenstraße', '', '', true, held), [kit])
  assert.deepEqual(find('bike-parking', 'kit', 'S', true, held), [kit])
})

test('polishing has its own place in the search, most urgent first', () => {
  const make = (key: string, polish?: { open: number; last?: string }) =>
      ({ key, kind: 'block', block: key.slice(6), title: 'Polish', size: 'S', text: '', polish }) as const,
    build = make('block:404_5757_a1'),
    recent = make('block:404_5757_a2', { open: 0, last: '2027-03-01' }),
    broken = make('block:404_5757_a3', { open: 2, last: '2027-04-01' }),
    never = make('block:404_5757_a4', { open: 0 }),
    find = taskIndex({ tasks: [build, recent, broken, never], blocks: {} }, () => 'Schloss')
  assert.deepEqual(find('', 'polish', '', false, null), [broken, never, recent])
  assert.deepEqual(find('', 'block', '', false, null), [build])
  assert.deepEqual(find('', '', '', false, null), [build, recent, broken, never])
})

test('the token estimate counts each open task once, including when a size has no tasks', () => {
  assert.deepEqual(taskBudget([]), { counts: { S: 0, M: 0, L: 0 }, total: 0 })
  const tasks = [{ size: 'S' }, { size: 'L' }, { size: 'M' }, { size: 'S' }] as const
  assert.deepEqual(taskBudget(tasks), { counts: { S: 2, M: 1, L: 1 }, total: 2_100_000 })
  assert.equal(taskBudget(tasks.slice(1)).total, 1_850_000)
})
