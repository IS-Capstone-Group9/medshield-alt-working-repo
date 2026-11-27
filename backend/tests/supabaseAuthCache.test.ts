import assert from 'node:assert/strict'
import test from 'node:test'
import { createSupabaseAuthCache } from '../src/supabaseAuthCache'

function fakeJwt(expSeconds: number): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const payload = Buffer.from(JSON.stringify({ sub: 'u1', exp: expSeconds })).toString('base64url')
  return `${header}.${payload}.sig`
}

test('supabaseAuthCache coalesces concurrent requests and caches verified users until TTL', async () => {
  let clock = 1000
  let calls = 0
  const cache = createSupabaseAuthCache<{ id: number }>({ ttlMs: 15_000, now: () => clock })
  const verify = async () => {
    calls++
    return { id: calls }
  }

  const [a, b] = await Promise.all([
    cache.getOrVerify('tok-1', verify),
    cache.getOrVerify('tok-1', verify),
  ])
  assert.deepEqual(a, { id: 1 })
  assert.deepEqual(b, { id: 1 })
  assert.equal(calls, 1)

  // Warm hit within TTL
  clock += 10_000
  assert.deepEqual(await cache.getOrVerify('tok-1', verify), { id: 1 })
  assert.equal(calls, 1)

  // Expired after TTL
  clock += 6_000
  assert.deepEqual(await cache.getOrVerify('tok-1', verify), { id: 2 })
  assert.equal(calls, 2)
})

test('supabaseAuthCache never caches null or errors and respects explicit invalidation', async () => {
  let clock = 1000
  let calls = 0
  const cache = createSupabaseAuthCache<{ id: number }>({ ttlMs: 15_000, now: () => clock })

  assert.equal(await cache.getOrVerify('bad-tok', async () => { calls++; return null }), null)
  assert.equal(await cache.getOrVerify('bad-tok', async () => { calls++; return null }), null)
  assert.equal(calls, 2)

  await assert.rejects(cache.getOrVerify('err-tok', async () => { calls++; throw new Error('503') }), /503/)
  assert.deepEqual(await cache.getOrVerify('err-tok', async () => { calls++; return { id: 9 } }), { id: 9 })
  assert.equal(calls, 4)

  cache.invalidate('err-tok')
  assert.deepEqual(await cache.getOrVerify('err-tok', async () => { calls++; return { id: 10 } }), { id: 10 })
  assert.equal(calls, 5)
})

test('supabaseAuthCache caps cache lifetime at JWT exp claim', async () => {
  let clock = 10_000 // 10s
  let calls = 0
  const token = fakeJwt(15) // expires at 15s (only 5s left, shorter than 15s TTL)
  const cache = createSupabaseAuthCache<{ id: number }>({ ttlMs: 15_000, now: () => clock })

  assert.deepEqual(await cache.getOrVerify(token, async () => ({ id: ++calls })), { id: 1 })
  clock = 14_000
  assert.deepEqual(await cache.getOrVerify(token, async () => ({ id: ++calls })), { id: 1 })
  clock = 15_001
  assert.deepEqual(await cache.getOrVerify(token, async () => ({ id: ++calls })), { id: 2 })
  assert.equal(calls, 2)
})
