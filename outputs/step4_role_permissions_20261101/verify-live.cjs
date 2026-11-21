// Bounded live gateway checks. Credentials/tokens/raw business data are never written.
const fs = require('node:fs/promises')
const path = require('node:path')
const assert = require('node:assert/strict')
const base = 'http://localhost:5000'
const observations = []
async function check(actor, route, expected, { token, method = 'GET', body, code } = {}) {
  const response = await fetch(base + route, {
    method, signal: AbortSignal.timeout(90000),
    headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const data = await response.json().catch(() => null)
  const observation = { actor, method, route, expected_status: expected, actual_status: response.status,
    ...(data?.code ? { code: data.code } : {}), pass: response.status === expected && (!code || data?.code === code) }
  observations.push(observation)
  assert.ok(observation.pass, JSON.stringify(observation))
  return data
}
async function main() {
  // Use the repository's existing authorized E2E account convention; no provisioning.
  const helper = await fs.readFile(path.resolve(__dirname, '../../frontend/e2e/helpers/dashboard.ts'), 'utf8')
  const username = process.env.MEDSHIELD_E2E_USERNAME || helper.match(/MEDSHIELD_E2E_USERNAME \|\| '([^']+)'/)?.[1]
  const password = process.env.MEDSHIELD_E2E_PASSWORD || helper.match(/MEDSHIELD_E2E_PASSWORD \|\| '([^']+)'/)?.[1]
  assert.ok(username && password, 'Existing authorized test credentials required')
  const login = await fetch(base + '/api/auth/login', { method: 'POST', signal: AbortSignal.timeout(30000),
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password, remember: false }) })
  assert.equal(login.status, 200, 'Existing Admin normal login must succeed')
  const session = await login.json()
  assert.equal(session.user?.role, 'admin', 'Linked role must be Admin')
  assert.ok(session.access_token, 'Login must return a session token')
  observations.push({ actor: 'existing_admin', method: 'POST', route: '/api/auth/login', actual_status: 200, linked_role: 'admin', refreshable_session_returned: Boolean(session.refresh_token), pass: true })
  const token = session.access_token
  const me = await check('existing_admin', '/api/auth/me', 200, { token })
  assert.equal(me.user?.role, 'admin')
  for (const route of ['/api/audit', '/api/integrations/databricks/status', '/api/integrations/databricks/external/status', '/api/financial/dashboard']) {
    await check('existing_admin', route, 200, { token })
  }
  await check('existing_admin', '/api/sales/upload', 409, { token, method: 'POST', body: {}, code: 'DATABRICKS_INGESTION_REQUIRED' })
  await check('existing_admin', '/api/sales/planning-solve', 400, { token, method: 'POST', body: {}, code: 'INVALID_DATABRICKS_QUERY' })
  // No provider refresh, yearly sync, audit write, ingestion submission or account mutation.
  const protectedRoutes = [
    ['GET', '/api/auth/me'], ['GET', '/api/audit'], ['GET', '/api/financial/dashboard'],
    ['GET', '/api/integrations/databricks/status'], ['GET', '/api/integrations/databricks/external/status'],
    ['POST', '/api/sales/upload'], ['POST', '/api/sales/planning-solve'],
    ['GET', '/api/sales/ingestions/template'], ['GET', '/api/sales/ingestions/configuration'],
  ]
  for (const actor of ['anonymous', 'invalid_token']) {
    for (const [method, route] of protectedRoutes) await check(actor, route, 401,
      { method, ...(method === 'POST' ? { body: {} } : {}), ...(actor === 'invalid_token' ? { token: 'invalid-step4-not-a-real-session' } : {}) })
  }
  for (const route of ['/', '/itemized-preview']) {
    const response = await fetch('http://localhost:3000' + route, { redirect: 'manual', signal: AbortSignal.timeout(30000) })
    const location = response.headers.get('location')
    const pass = [302, 303, 307, 308].includes(response.status) && new URL(location, 'http://localhost:3000').pathname === '/login'
    const observation = { actor: 'anonymous', layer: 'actual frontend HTTP proxy, no browser session', method: 'GET', route,
      actual_status: response.status, redirects_to_login: pass, pass }
    observations.push(observation)
    assert.ok(pass, JSON.stringify(observation))
  }
}
main().then(() => save('PASS')).catch(async error => { await save('NEEDS_REVIEW', error.message); process.exitCode = 1 })
async function save(status, error) {
  const receipt = { status, checked_at_utc: new Date().toISOString(), timezone: 'Asia/Manila', base,
    layer: 'Actual local gateway and legitimately provisioned Admin login; no mocked responses', observations,
    ...(error ? { failure: error } : {}),
    limits: ['Only Admin exists; no real Manager/Viewer/unlinked identity tested.',
      'Invalid token is not evidence of an actually expired Supabase session.',
      'Allowed validation400 is not successful scenario execution; upload409 is the intentional ingestion boundary.',
      'No direct RLS/role change/provider refresh/source write or hosted recovery tested.'] }
  await fs.writeFile(path.join(__dirname, 'live-api.json'), JSON.stringify(receipt, null, 2))
  console.log(JSON.stringify({ status, checks: observations.length, failed: observations.filter(x => !x.pass), ...(error ? { failure: error } : {}) }))
}
