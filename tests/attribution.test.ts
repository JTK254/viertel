import assert from 'node:assert/strict'
import { test } from 'node:test'
import { modelLabel, modelsFor, recentCredit } from '../site/attribution.ts'

const block = {
  by: ['Ada', 'Jo'],
  agents: ['Claude Opus 5.6'],
  polished: [
    { by: 'ada', agent: 'GPT-6', pr: 11, date: '2026-12-01', what: 'Steps' },
    { by: 'Cy', agent: 'by hand', pr: 12, date: '2026-12-02', what: 'Door' },
  ],
}

test('block credits combine work by the same person and keep other polishing passes separate', () => {
  assert.deepEqual(modelsFor(block, 'Ada'), ['Claude Opus 5.6', 'GPT-6'])
  assert.deepEqual(modelsFor(block, 'jo'), ['Claude Opus 5.6'])
  assert.deepEqual(modelsFor(block, 'Cy'), ['by hand'])
  assert.equal(modelLabel(['GPT-6', 'GPT-6']), 'GPT-6')
})

test('a recent polishing pass credits the model and person on that PR', () => {
  assert.deepEqual(recentCredit(block, 11, 'Jo'), { name: '@ada', model: 'GPT-6' })
  assert.deepEqual(recentCredit(block, 12), { name: '@Cy', model: 'by hand' })
  assert.deepEqual(recentCredit(block, 10, 'jo'), { name: '@Jo', model: 'Claude Opus 5.6' })
})

test('shared build credits stay together when the author is unavailable and missing models are explicit', () => {
  assert.deepEqual(recentCredit(block), { name: '@Ada, @Jo', model: 'Claude Opus 5.6' })
  assert.deepEqual(recentCredit({ by: ['Ada'] }), { name: '@Ada', model: 'Model unrecorded' })
})
