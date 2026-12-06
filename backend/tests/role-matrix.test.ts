import assert from 'node:assert/strict'
import { fork, type ChildProcess } from 'node:child_process'
import { createServer } from 'node:net'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'

type Counts = { auth: number; account: number; auditRead: number; auditAppend: number; authWrite: number; external: number }
async function counts(child: ChildProcess): Promise<Counts> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { child.off('message', receive); reject(new Error('Counter timeout')) }, 3000)
    const receive = (message: any) => { if (message?.type === 'counts') { clearTimeout(timeout); child.off('message', receive); resolve(message.counts) } }
    child.on('message', receive); child.send({ type: 'counts' })
  })
}

test('selected Supabase-mode actual gateway enforces linked-role and restricted-session matrix', async t => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), 'medshield-role-fixture-'))
  const emptyEnvironment = path.join(temporary, 'empty.env')
  await writeFile(emptyEnvironment, '')
  const listener = createServer()
  await new Promise<void>(resolve => listener.listen(0, '127.0.0.1', resolve))
  const address = listener.address(); assert.ok(address && typeof address !== 'string')
  const port = address.port
  await new Promise<void>((resolve, reject) => listener.close(error => error ? reject(error) : resolve()))
  const child = fork(path.join(__dirname, 'fixtures/role-gateway-fixture.cjs'), [], {
    cwd: path.resolve(__dirname, '..'), execArgv: ['--import', 'tsx'], silent: true,
    env: { ...process.env, NODE_ENV: 'production', USE_SUPABASE: 'true', PORT: String(port), MEDSHIELD_ENV_FILE: emptyEnvironment,
      MEDSHIELD_AUDIT_LOG_PATH: path.join(temporary, 'audit.jsonl'), SUPABASE_URL: 'https://identity.fixture.invalid',
      SUPABASE_ANON_KEY: 'synthetic-publishable', SUPABASE_SECRET_KEY: 'sb_secret_synthetic_fixture', SUPABASE_SERVICE_ROLE_KEY: '',
      MEDSHIELD_SURVEY_SIGNING_KEY: 'fixture-only-survey-key-not-used-outside-tests',
      DATABRICKS_HOST: '', DATABRICKS_TOKEN: '', DATABRICKS_SQL_WAREHOUSE_ID: '', DATABRICKS_INGESTION_ENABLED: 'false', CORS_ALLOWED_ORIGINS: 'https://allowed.fixture.invalid' },
  })
  t.after(async () => {
    if (child.exitCode === null) await new Promise<void>(resolve => { child.once('exit', () => resolve()); child.kill() })
    // Exact newly-created fixture directory only; no application/user path.
    assert.ok(path.resolve(temporary).startsWith(path.resolve(os.tmpdir()) + path.sep + 'medshield-role-fixture-'))
    await rm(temporary, { recursive: true, force: true })
  })
  let failureOutput = ''
  child.stderr?.on('data', bytes => { failureOutput += bytes.toString() })
  const base = `http://127.0.0.1:${port}`
  const observations: { actor: string; method: string; route: string; status: number }[] = []
  for (let i = 0; i < 150; i++) {
    if (child.exitCode !== null) throw new Error('Isolated fixture exited: ' + failureOutput)
    try { if ((await fetch(base + '/api/health')).ok) break } catch { /* Startup only. */ }
    if (i === 149) throw new Error('Isolated fixture did not become ready')
    await delay(30)
  }
  const request = async (actor: string, route: string, method = 'GET', body?: unknown) => {
    const payload = Buffer.from(JSON.stringify({ sub: actor, aal: actor.endsWith('_password_only') ? 'aal1' : 'aal2' })).toString('base64url')
    const token = actor === 'expired' ? 'synthetic-role-expired' : 'fixture.' + payload + '.synthetic'
    const response = await fetch(base + route, { method, headers: { ...(actor === 'absent' ? {} : { Authorization: 'Bearer ' + token }), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
    observations.push({ actor, method, route, status: response.status })
    return { status: response.status, body: await response.json() as Record<string, any> }
  }
  // New sales/external consumers share ordinary linked-role read access.
  const researchRoutes = {
    '/api/sales/regional-source-review': 'REGIONAL_REVIEW_UNAVAILABLE',
    '/api/sales/delivery-area-review': 'DELIVERY_AREA_UNAVAILABLE',
    '/api/sales/delivery-area-stl': 'DELIVERY_AREA_STL_UNAVAILABLE',
    '/api/sales/regional-stl-review': 'REGIONAL_STL_UNAVAILABLE',
    '/api/sales/regional-decision-board': 'REGIONAL_DECISION_BOARD_UNAVAILABLE',
    '/api/sales/current-source-research': 'CURRENT_RESEARCH_UNAVAILABLE',
    '/api/sales/rolling-source-research': 'ROLLING_RESEARCH_UNAVAILABLE',
    '/api/sales/tournament-research': 'TOURNAMENT_RESEARCH_UNAVAILABLE',
    '/api/sales/abc-research': 'ABC_RESEARCH_UNAVAILABLE',
    '/api/sales/regional-php-research': 'REGIONAL_PHP_RESEARCH_UNAVAILABLE',
  }
  const protectedRoutes: [string, string, unknown?][] = [
    ...Object.keys(researchRoutes).map(route => ['GET', route] as [string, string]),
    ['POST', '/api/sales/planning-dated-review', {}], ['POST', '/api/sales/planning-dated-select', {}],
    ['GET', '/api/summary'], ['GET', '/api/monthly'], ['GET', '/api/sales/sectors'], ['GET', '/api/sales/sector-trend'], ['GET', '/api/sales/predictive-research'],
    ['GET', '/api/sales/planning-shortlist'], ['POST', '/api/sales/planning-solve', {}], ['GET', '/api/audit'], ['POST', '/api/audit', {}],
    ['GET', '/api/integrations/databricks/status'], ['GET', '/api/integrations/databricks/external/status'],
    ['POST', '/api/integrations/databricks/sync/yearly', {}], ['POST', '/api/weather/refresh', { provider: 'invalid-fixture-provider' }],
    ['POST', '/api/sales/upload', {}], ['GET', '/api/procurement_orders'], ['GET', '/api/sales/ingestions/configuration'],
    ['GET', '/api/sales/transactions'], ['GET', '/api/sales/financial-export'], ['GET', '/api/sales/itemized-preview/export'],
  ]
  await t.test('identity outages fail closed with a distinct 503 code after bounded retries', async () => {
    for (const actor of ['auth_outage', 'account_outage']) {
      const before = await counts(child)
      const result = await request(actor, '/api/summary')
      assert.equal(result.status, 503)
      assert.deepEqual(result.body, { error: 'Authentication service is unavailable', code: 'AUTHENTICATION_UNAVAILABLE' })
      const after = await counts(child)
      assert.equal(after.auth - before.auth, actor === 'auth_outage' ? 3 : 1)
      assert.equal(after.account - before.account, actor === 'account_outage' ? 3 : 0)
      for (const key of ['auditRead', 'auditAppend', 'authWrite', 'external'] as const) assert.equal(after[key], before[key])
    }
  })
  await t.test('two transient resets recover through actual authentication middleware', async () => {
    const before = await counts(child)
    const result = await request('transient', '/api/auth/me')
    assert.equal(result.status, 200)
    assert.equal(result.body.user.role, 'viewer')
    const after = await counts(child)
    assert.equal(after.auth - before.auth, 3)
    assert.equal(after.account - before.account, 1)
  })
  for (const actor of ['absent', 'invalid', 'expired', 'unlinked', 'inactive', 'reset']) {
    await t.test(`${actor}: all protected routes reject before service side effects`, async () => {
      const before = await counts(child)
      for (const [method, route, body] of protectedRoutes) {
        const result = await request(actor, route, method, body)
        assert.equal(result.status, actor === 'reset' ? 403 : 401, actor + ' ' + route)
        if (actor === 'reset') assert.equal(result.body.code, 'PASSWORD_RESET_REQUIRED')
        assert.ok(!('rows' in result.body))
      }
      const after = await counts(child)
      for (const key of ['auditRead', 'auditAppend', 'authWrite', 'external'] as const) assert.equal(after[key], before[key], actor + '/' + key)
    })
  }
  for (const actor of ['admin', 'manager', 'analyst', 'viewer']) {
    await t.test(`${actor}: source boundaries, privileged operations, audit and disabled upload`, async () => {
      const me = await request(actor, '/api/auth/me'); assert.equal(me.status, 200); assert.equal(me.body.user.role, actor)
      for (const route of ['/api/summary', '/api/monthly', '/api/sales/sectors', '/api/sales/sector-trend']) {
        const response = await request(actor, route); assert.equal(response.status, 503); assert.equal(response.body.code, 'DATABRICKS_SOURCE_UNAVAILABLE')
      }
      const audit = await request(actor, '/api/audit'); assert.equal(audit.status, ['admin', 'manager'].includes(actor) ? 200 : 403)
      const auditWrite = await request(actor, '/api/audit', 'POST', {}); assert.equal(auditWrite.status, 400)
      assert.equal((await request(actor, '/api/sales/upload', 'POST', {})).status, 409)
      const intake = await request(actor, '/api/sales/ingestions/configuration')
      assert.equal(intake.status, ['admin', 'analyst'].includes(actor) ? 503 : 403)
      assert.equal(intake.body.code, ['admin', 'analyst'].includes(actor) ? 'INGESTION_NOT_CONFIGURED' : 'FORBIDDEN_ROLE')
      const plan = await request(actor, '/api/sales/planning-solve', 'POST', {})
      assert.equal(plan.status, 400); assert.equal(plan.body.code, 'INVALID_DATABRICKS_QUERY')
      for (const route of ['/api/integrations/databricks/status', '/api/integrations/databricks/external/status']) {
        const response = await request(actor, route); assert.equal(response.status, actor === 'admin' ? 503 : 403)
        assert.equal(response.body.code, actor === 'admin' ? 'DATABRICKS_NOT_CONFIGURED' : 'FORBIDDEN_ROLE')
      }
      {
        // Decision 074: the Supabase yearly candidate copy is retired; admins get 410, others 403, with no side effects.
        const before = await counts(child)
        const sync = await request(actor, '/api/integrations/databricks/sync/yearly', 'POST', {})
        assert.equal(sync.status, actor === 'admin' ? 410 : 403)
        assert.equal(sync.body.code, actor === 'admin' ? 'YEARLY_SYNC_RETIRED' : 'FORBIDDEN_ROLE')
        const after = await counts(child)
        for (const key of ['auditAppend', 'external'] as const) assert.equal(after[key], before[key])
      }
      const weather = await request(actor, '/api/weather/refresh', 'POST', { provider: 'invalid-fixture-provider' })
      assert.equal(weather.status, ['admin', 'analyst'].includes(actor) ? 400 : 403)
      if (weather.status === 403) assert.equal(weather.body.code, 'FORBIDDEN_ROLE')
    })
  }
  for (const actor of ['admin', 'manager', 'analyst', 'viewer', 'metadata_admin']) {
    await t.test(`${actor}: research reads fail closed and dated inputs validate without external writes`, async () => {
      const before = await counts(child)
      for (const [route, code] of Object.entries(researchRoutes)) {
        const result = await request(actor, route)
        assert.equal(result.status, 503, route); assert.equal(result.body.code, code)
        assert.deepEqual(Object.keys(result.body).sort(), ['code', 'error'])
        assert.ok(!JSON.stringify(result.body).includes('synthetic-publishable'))
        assert.equal((await request(actor, route+'?year=2026')).status, 400)
      }
      for (const route of ['/api/sales/planning-dated-review', '/api/sales/planning-dated-select']) {
        const result=await request(actor, route, 'POST', {})
        assert.equal(result.status, 400); assert.equal(result.body.code, 'INVALID_DATABRICKS_QUERY')
      }
      const after=await counts(child)
      for(const key of ['auditRead','auditAppend','authWrite','external'] as const) assert.equal(after[key],before[key])
    })
  }
  await t.test('metadata admin claim cannot elevate linked viewer role', async () => {
    assert.equal((await request('metadata_admin', '/api/auth/me')).body.user.role, 'viewer')
    assert.equal((await request('metadata_admin', '/api/audit')).status, 403)
    assert.equal((await request('metadata_admin', '/api/integrations/databricks/status')).status, 403)
  })
  await t.test('records and exports enforce role clearance without MFA gate', async () => {
    const before = await counts(child)
    const exports = ['/api/sales/financial-export', '/api/sales/itemized-preview/export?view=records']
    for (const actor of ['admin_password_only', 'manager_password_only']) {
      assert.equal((await request(actor, '/api/sales/financial-export')).body.code, 'DATABRICKS_SOURCE_UNAVAILABLE')
      assert.equal((await request(actor, '/api/sales/itemized-preview/export?view=records')).body.code, 'ITEMIZED_PREVIEW_UNAVAILABLE')
      const records = await request(actor, '/api/sales/transactions')
      assert.equal(records.body.code, 'DATABRICKS_SOURCE_UNAVAILABLE')
    }
    for (const route of exports) {
      for (const actor of ['analyst', 'viewer']) assert.equal((await request(actor, route)).body.code, 'FORBIDDEN_ROLE')
    }
    assert.equal((await request('viewer', '/api/sales/transactions')).body.code, 'FORBIDDEN_ROLE')
    assert.equal((await request('viewer', '/api/sales/summary?search=fixture')).body.code, 'FORBIDDEN_ROLE')
    assert.equal((await request('viewer', '/api/sales/summary')).body.code, 'DATABRICKS_SOURCE_UNAVAILABLE')
    assert.equal((await request('analyst', '/api/sales/transactions')).body.code, 'DATABRICKS_SOURCE_UNAVAILABLE')
    assert.equal((await request('manager', '/api/sales/financial-export')).body.code, 'DATABRICKS_SOURCE_UNAVAILABLE')
    const after = await counts(child)
    for (const key of ['auditRead', 'auditAppend', 'authWrite', 'external'] as const) assert.equal(after[key], before[key])
  })
  await t.test('reset-exception endpoints still reject invalid and unlinked sessions', async () => {
    for (const actor of ['absent', 'invalid', 'expired', 'unlinked', 'inactive']) {
      assert.equal((await request(actor, '/api/auth/me')).status, 401)
      assert.equal((await request(actor, '/api/auth/logout', 'POST', {})).status, 401)
      assert.equal((await request(actor, '/api/auth/complete-password-reset', 'POST', {})).status, 401)
    }
  })
  await t.test('reset session can inspect itself and reach reset validation, then logout', async () => {
    assert.equal((await request('reset', '/api/auth/me')).status, 200)
    assert.equal((await request('reset', '/api/auth/complete-password-reset', 'POST', {})).status, 400)
    const before = await counts(child)
    assert.equal((await request('reset', '/api/auth/logout', 'POST', {})).status, 200)
    await delay(20)
    const after = await counts(child); assert.equal(after.authWrite, before.authWrite + 1)
    assert.equal(after.auditAppend, 0); assert.equal(after.external, 0)
  })
  await t.test('telemetry is namespaced and acceptance statistics require a privileged reader', async () => {
    const audit = await request('viewer', '/api/audit', 'POST', { action: 'fixture_page_open', detail: 'Synthetic audit entry' })
    assert.equal(audit.status, 200)
    const saved = await request('viewer', '/api/acceptance/survey', 'POST', {
      sus: Array(10).fill(3), usefulness: [4, 3, 5], role: 'sales',
    })
    assert.equal(saved.status, 201)
    assert.equal(saved.body.sus_score, 50)
    const logs = await request('admin', '/api/audit')
    assert.ok(Array.isArray(logs.body) && logs.body.some(entry => entry.action === 'CLIENT_TELEMETRY:fixture_page_open'))
    const report = await request('manager', '/api/acceptance/survey/summary')
    assert.equal(report.status, 200)
    assert.equal(report.body.responses, 1)
    assert.equal(report.body.sus_mean, 50)
    assert.equal(report.body.excluded_unverified_responses, 0)
    assert.equal((await request('viewer', '/api/acceptance/survey/summary')).status, 403)
  })
  assert.equal((await counts(child)).external, 0)
  if (process.env.MEDSHIELD_ROLE_MATRIX_RECEIPT) {
    await writeFile(process.env.MEDSHIELD_ROLE_MATRIX_RECEIPT, JSON.stringify({
      checked_at_utc: new Date().toISOString(), status: 'PASS', layer: 'Actual Express/Supabase-mode HTTP middleware with mocked synthetic external dependencies',
      observations, counts: await counts(child), no_real_account_or_external_writes: true,
      limits: ['Allowed source503 proves authorization reached the source boundary, not actual data retrieval.',
        'Allowed validation400 proves route entry, not successful planning/refresh/reset execution.',
        'Admin yearly sync is retired (decision 074) and returns 410 without side effects.',
        'No live browser/RLS/all-role identity validation is claimed.'],
    }, null, 2))
  }
})
