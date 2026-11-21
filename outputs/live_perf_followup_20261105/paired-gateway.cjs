const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const fs = require('node:fs')
const net = require('node:net')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { performance } = require('node:perf_hooks')
const { setTimeout: delay } = require('node:timers/promises')

const root = path.resolve(__dirname, '../..')
const before = path.join(__dirname, 'baseline/backend')
const after = path.join(root, 'outputs/optimization_steps_20261102/isolated-build/backend')
const output = path.join(__dirname, process.argv[2] || 'paired-run.json')
assert.equal(path.dirname(output), __dirname)
assert.ok(!fs.existsSync(output))
const workloads = [
  { route: '/api/summary', pairs: 6 }, { route: '/api/dashboard_status', pairs: 6 },
  { route: '/api/sales/abc-research', pairs: 3 }, { route: '/api/sales/tournament-research', pairs: 3 },
  { route: '/api/sales/unit-baseline-research', pairs: 3 },
]
const outcomes = []
const processes = []
let failureStage

async function freePort() {
  const server = net.createServer()
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  await new Promise(resolve => server.close(resolve))
  return port
}

async function launch(variant, cwd) {
  const port = await freePort()
  const base = `http://127.0.0.1:${port}`
  const events = []
  const child = spawn(process.execPath, ['--require', path.join(__dirname, 'provider-probe.cjs'), 'dist/server.js'], {
    cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'],
    env: { ...process.env, PORT: String(port), MEDSHIELD_ENV_FILE: path.join(root, 'backend/.env') },
  })
  processes.push({ variant, child, events })
  let buffered = ''
  child.stdout.setEncoding('utf8')
  child.stdout.on('data', chunk => {
    buffered += chunk
    const lines = buffered.split('\n')
    buffered = lines.pop()
    for (const line of lines) if (line.startsWith('MEDSHIELD_PROBE ')) events.push(JSON.parse(line.slice(16)))
  })
  for (let i = 0; i < 40; i++) {
    const response = await fetch(base + '/api/health', { signal: AbortSignal.timeout(1000) }).catch(() => undefined)
    if (response?.ok) return { variant, base, child, events, health: await response.json() }
    if (child.exitCode !== null) break
    await delay(250)
  }
  throw Error('Gateway did not become ready')
}

function projection(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'number') return value
  if (Array.isArray(value)) return value.map(projection)
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort()
    .filter(key => !['checked_at', 'generated_at', 'updated_at', 'cached_at', 'timestamp', 'cache_age_ms', 'duration_ms'].includes(key))
    .map(key => [key, projection(value[key])]).filter(([, item]) => item !== undefined))
}

async function measure(gateway, route, token, phase, pair) {
  const started = Date.now()
  const at = performance.now()
  let status, body, timing, bytes
  try {
    const res = await fetch(gateway.base + route, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(150000) })
    status = res.status
    timing = res.headers.get('server-timing')
    const text = await res.text()
    bytes = Buffer.byteLength(text)
    body = JSON.parse(text)
  } catch {}
  const ended = Date.now()
  const knownCodes = ['AUTHENTICATION_UNAVAILABLE', 'ABC_RESEARCH_UNAVAILABLE', 'TOURNAMENT_RESEARCH_UNAVAILABLE', 'UNIT_RESEARCH_UNAVAILABLE', 'DATABRICKS_SOURCE_UNAVAILABLE', 'DATABRICKS_QUERY_FAILED']
  const item = { variant: gateway.variant, phase, pair, route, started, ended, elapsed_ms: performance.now() - at, status: status || 0, bytes, timing,
    response_code: knownCodes.includes(body?.code) ? body.code : undefined,
    fingerprint: status === 200 && body ? crypto.createHash('sha256').update(JSON.stringify(projection(body))).digest('hex') : undefined }
  outcomes.push(item)
  return item
}

async function run() {
  failureStage = 'startup'
  const a = await launch('baseline', before)
  const b = await launch('current', after)
  assert.equal(a.health.auth_mode, b.health.auth_mode)
  assert.equal(a.health.analytical_source_adapter, b.health.analytical_source_adapter)
  assert.equal(a.health.source, 'databricks')
  assert.equal(b.health.source, 'databricks')
  failureStage = 'sign_in'
  const helper = fs.readFileSync(path.join(root, 'frontend/e2e/helpers/dashboard.ts'), 'utf8')
  const password = process.env.MEDSHIELD_E2E_PASSWORD || helper.match(/MEDSHIELD_E2E_PASSWORD \|\| '([^']+)'/)?.[1]
  assert.ok(password)
  let token
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(b.base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: process.env.MEDSHIELD_E2E_USERNAME || 'admin', password }), signal: AbortSignal.timeout(40000) }).catch(() => undefined)
    outcomes.push({ phase: 'sign_in', status: res?.status || 0 })
    if (res?.ok) { const body = await res.json(); token = body.access_token || body.token; break }
    if (res?.status !== 503 && res) break
  }
  assert.ok(token)
  failureStage = 'readiness'
  for (const gateway of [a, b]) {
    let ready = await measure(gateway, '/api/dashboard_status', token, 'readiness', 0)
    if (ready.status === 503 || ready.status === 502 || !ready.status) ready = await measure(gateway, '/api/dashboard_status', token, 'readiness_retry', 0)
    assert.equal(ready.status, 200)
  }
  failureStage = 'paired_reads'
  for (let routeIndex = 0; routeIndex < workloads.length; routeIndex++) {
    const { route, pairs } = workloads[routeIndex]
    for (let pair = 0; pair < pairs; pair++) {
      for (const gateway of (pair + routeIndex) % 2 === 0 ? [a, b] : [b, a]) await measure(gateway, route, token, 'pair', pair + 1)
      console.log(`${route} pair ${pair + 1}/${pairs} captured`)
    }
  }
  failureStage = undefined
}

run().catch(() => { process.exitCode = 1; console.error(`Paired run stopped at ${failureStage}`) }).finally(async () => {
  for (const { child } of processes) {
    if (child.exitCode !== null) continue
    await new Promise(resolve => { child.once('close', resolve); child.kill() })
  }
  const providerEvents = Object.fromEntries(processes.map(({ variant, events }) => [variant, events]))
  fs.writeFileSync(output, JSON.stringify({ checked_at: new Date().toISOString(), node: process.version, failure_stage: failureStage,
    comparison: 'Same machine, environment and credential. Serial alternating pair order. Small live sample.', workloads, outcomes, providerEvents }, null, 2) + '\n', { flag: 'wx' })
})
