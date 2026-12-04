import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import test from 'node:test'
import type { NextFunction, Request, Response } from 'express'
import { classifyAnalyticalFailure, sourceIntegrityError } from '../src/analyticalFailure'
import { DatabricksRuntimeError } from '../src/databricksRuntime'
import { DatabricksSourceUnavailableError } from '../src/databricksDashboard'
import { assertMetadataOnlySourceHistory, validationOverlapEnabled } from '../src/itemizedPreview'
import { recordRequestStage, requestContextMiddleware, timeRequestStage } from '../src/requestContext'
import { getLinkedAccount, identityFailureStage } from '../src/supabaseIdentity'

const connectTimeout = () => new TypeError('fetch failed', { cause: Object.assign(new Error('Connect Timeout Error'), { code: 'UND_ERR_CONNECT_TIMEOUT' }) })

test('analytical failures are categorised without changing fail-closed errors', () => {
  const integrity = (() => { try { assertMetadataOnlySourceHistory([], 1) } catch (error) { return error } })()
  const cases: Array<[unknown, string]> = [
    [connectTimeout(), 'network'],
    // query() wraps provider errors; the cause must survive the wrapper.
    [new DatabricksSourceUnavailableError('fetch failed', { cause: connectTimeout() }), 'network'],
    [new DatabricksSourceUnavailableError('x', { cause: new DatabricksRuntimeError('DATABRICKS_DEADLINE_EXCEEDED', 'budget') }), 'deadline'],
    [new DatabricksRuntimeError('DATABRICKS_QUEUE_FULL', 'busy'), 'queue'],
    [new DatabricksRuntimeError('DATABRICKS_QUEUE_TIMEOUT', 'busy'), 'queue'],
    [new DatabricksRuntimeError('DATABRICKS_ABORTED', 'gone'), 'cancelled'],
    [new Error('Databricks request returned HTTP 503'), 'provider'],
    [new Error('Databricks SQL statement did not succeed (FAILED)'), 'provider'],
    [integrity, 'source_integrity'],
    [sourceIntegrityError('Itemized classification snapshot differs from approved Gold'), 'source_integrity'],
    [new DatabricksSourceUnavailableError('Databricks is not configured on the MedShield backend.'), 'configuration'],
    [new Error('something else'), 'unknown'],
  ]
  for (const [error, expected] of cases) assert.equal(classifyAnalyticalFailure(error), expected, String((error as Error).message))
  // A transport failure inside validation is never mislabelled as a source rejection.
  assert.equal(classifyAnalyticalFailure(Object.assign(connectTimeout(), { sourceIntegrity: true })), 'network')
})

test('validation overlap is on by default and DATABRICKS_VALIDATION_OVERLAP=0 restores sequential checks', () => {
  assert.equal(validationOverlapEnabled({}), true)
  assert.equal(validationOverlapEnabled({ DATABRICKS_VALIDATION_OVERLAP: '1' }), true)
  assert.equal(validationOverlapEnabled({ DATABRICKS_VALIDATION_OVERLAP: ' 0 ' }), false)
})

function enter(work: (headers: Map<string, unknown>, res: Response) => Promise<void>) {
  const request = Object.assign(new EventEmitter(), { method: 'GET', route: { path: '/api/financial/dashboard' } })
  const headers = new Map<string, unknown>()
  const response = Object.assign(new EventEmitter(), { writableEnded: false, headersSent: false, statusCode: 200, locals: {},
    setHeader: (name: string, value: unknown) => { headers.set(name, value) }, json() { return response } })
  return new Promise<void>((resolve, reject) => requestContextMiddleware(request as unknown as Request, response as unknown as Response,
    (() => { work(headers, response as unknown as Response).then(resolve, reject) }) as NextFunction))
}

test('stage timings are emitted in Server-Timing, recorded on failure, and isolated per request', async () => {
  await Promise.all([
    enter(async (headers, res) => {
      await timeRequestStage('auth', async () => undefined)
      await assert.rejects(timeRequestStage('sourceValidation', async () => { throw new Error('rejected') }), /rejected/)
      recordRequestStage('snapshot', 12.5)
      recordRequestStage('snapshot', 99) // first completion wins
      res.json({ ok: true })
      const timing = String(headers.get('Server-Timing'))
      assert.match(timing, /auth;dur=\d/)
      assert.match(timing, /validation;dur=\d/)
      assert.match(timing, /snapshot;dur=12\.500/)
      assert.doesNotMatch(timing, /sectors;dur/)
    }),
    enter(async (headers, res) => {
      res.json({ ok: true })
      assert.doesNotMatch(String(headers.get('Server-Timing')), /auth;dur|validation;dur|snapshot;dur/)
    }),
  ])
  // Unknown names and invalid values are ignored rather than reflected into headers.
  await enter(async (headers, res) => {
    recordRequestStage('sectors' as never, Number.NaN)
    recordRequestStage('injected;dur=1' as never, 5)
    res.json({ ok: true })
    assert.doesNotMatch(String(headers.get('Server-Timing')), /sectors|injected/)
  })
})

test('identity failures keep the original error and record the failing stage for sanitized logs', async t => {
  const keys = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SECRET_KEY'] as const
  const prior = Object.fromEntries(keys.map(key => [key, process.env[key]]))
  const originalFetch = globalThis.fetch
  Object.assign(process.env, { SUPABASE_URL: 'https://identity.fixture.invalid', SUPABASE_ANON_KEY: 'synthetic-public', SUPABASE_SECRET_KEY: 'sb_secret_synthetic' })
  t.after(() => {
    globalThis.fetch = originalFetch
    for (const key of keys) prior[key] === undefined ? delete process.env[key] : process.env[key] = prior[key]
  })
  let failAccounts = false
  globalThis.fetch = async input => {
    const isUser = new URL(String(input)).pathname === '/auth/v1/user'
    if (isUser && !failAccounts) throw connectTimeout()
    if (!isUser) throw connectTimeout()
    return Response.json({ id: 'fixture-user' })
  }
  const tokenFailure = await getLinkedAccount('synthetic-token').catch(error => error)
  assert.match(String(tokenFailure.message), /fetch failed/)
  assert.deepEqual(identityFailureStage(tokenFailure), { stage: 'token_validation', attempts: 3 })
  assert.equal(classifyAnalyticalFailure(tokenFailure), 'network')
  assert.equal(JSON.stringify(tokenFailure).includes('token_validation'), false, 'stage tag is not enumerable')

  failAccounts = true
  const accountFailure = await getLinkedAccount('synthetic-token').catch(error => error)
  assert.deepEqual(identityFailureStage(accountFailure), { stage: 'linked_account', attempts: 3 })

  // Recovery: a healthy service still resolves; an invalid token is still denied (null), not "unavailable".
  globalThis.fetch = async input => new URL(String(input)).pathname === '/auth/v1/user'
    ? new Response('{}', { status: 401 }) : Response.json([])
  assert.equal(await getLinkedAccount('synthetic-token'), null)
})
