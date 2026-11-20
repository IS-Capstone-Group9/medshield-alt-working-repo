import test from 'node:test'
import assert from 'node:assert/strict'
import {cachedRead, clearReadCache} from '../src/readCache'

test('concurrent and repeated reads share one call within the TTL, then refresh', async () => {
  clearReadCache(); let calls = 0, t = 0; const read = async () => ++calls
  const [a, b] = await Promise.all([cachedRead('k', read, () => t), cachedRead('k', read, () => t)])
  assert.equal(a, 1); assert.equal(b, 1); assert.equal(await cachedRead('k', read, () => t), 1)
  t = 300_001; assert.equal(await cachedRead('k', read, () => t), 2)
})

test('a failed read is not cached', async () => {
  clearReadCache(); let calls = 0
  await assert.rejects(cachedRead('f', async () => { calls++; throw new Error('down') }))
  assert.equal(await cachedRead('f', async () => ++calls), 2)
})
