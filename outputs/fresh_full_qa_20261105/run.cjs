const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const net = require('node:net')
const { spawn } = require('node:child_process')
const { setTimeout: delay } = require('node:timers/promises')

const root = path.resolve(__dirname, '../..')
const outputDir = path.join(__dirname, process.argv[2] || 'verified')
assert.equal(path.dirname(outputDir), __dirname)
fs.mkdirSync(outputDir, { recursive: true })
const frontend = path.join(root, 'frontend')
const backend = path.join(root, 'backend')
const frontendBuild = path.join(root, 'outputs/operational_steps_20261105/production/frontend')
const gatewayBuild = path.join(root, 'outputs/capacity_fix_20261105/recovery-backend')
const owned = []
const runs = []
const report = { started_at: new Date().toISOString(), runs }
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const save = (name, value) => fs.writeFileSync(path.join(outputDir, name), JSON.stringify(value, null, 2) + '\n')

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name)
    return entry.isDirectory() ? files(file) : [file]
  })
}

function manifest() {
  const selected = ['backend/src', 'backend/tests', 'frontend/app', 'frontend/components',
    'frontend/hooks', 'frontend/lib', 'frontend/services', 'frontend/e2e']
    .flatMap(name => files(path.join(root, name)))
  for (const name of ['backend/package.json', 'backend/package-lock.json', 'backend/tsconfig.json',
    'frontend/package.json', 'frontend/package-lock.json', 'frontend/tsconfig.json',
    'frontend/proxy.ts', 'frontend/next.config.mjs', 'frontend/playwright.config.ts']) selected.push(path.join(root, name))
  return Object.fromEntries(selected.sort().map(file => [path.relative(root, file).replaceAll('\\', '/'), hash(file)]))
}

async function free(port) {
  const server = net.createServer()
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve))
  await new Promise(resolve => server.close(resolve))
}

async function launch(name, cwd, args, env, url) {
  const child = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env }, windowsHide: true, stdio: 'ignore' })
  owned.push({ name, child })
  save('owned-processes.json', owned.map(({ name, child }) => ({ name, pid: child.pid })))
  let launchError
  child.once('error', error => { launchError = error })
  for (let index = 0; index < 80; index++) {
    if (launchError || child.exitCode !== null) throw Error(name + ' exited before readiness')
    const response = await fetch(url, { signal: AbortSignal.timeout(1000) }).catch(() => undefined)
    if (response?.ok) return response
    await delay(250)
  }
  throw Error(name + ' startup timeout')
}

function command(name, cwd, args, env = {}) {
  console.log('Starting ' + name)
  return new Promise(resolve => {
    const output = fs.createWriteStream(path.join(outputDir, name + '.log'), { flags: 'wx' })
    const started = Date.now()
    const child = spawn(process.execPath, args, {
      cwd, env: { ...process.env, ...env }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    })
    child.stdout.pipe(output, { end: false })
    child.stderr.pipe(output, { end: false })
    child.once('error', () => { output.end(); resolve({ name, exit_code: -1 }) })
    child.once('close', code => {
      output.end()
      const result = { name, exit_code: code, elapsed_ms: Date.now() - started, command: [process.execPath, ...args] }
      runs.push(result)
      save('execution.json', report)
      console.log(name + ' completed with exit ' + code)
      resolve(result)
    })
  })
}

async function capture() {
  const helper = fs.readFileSync(path.join(frontend, 'e2e/helpers/dashboard.ts'), 'utf8')
  const password = process.env.MEDSHIELD_E2E_PASSWORD || helper.match(/MEDSHIELD_E2E_PASSWORD \|\| '([^']+)'/)?.[1]
  assert.ok(password)
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: process.env.MEDSHIELD_E2E_USERNAME || 'admin', password }),
    signal: AbortSignal.timeout(40000),
  })
  assert.equal(response.status, 200, 'Local verification login failed')
  const login = await response.json()
  const token = login.access_token || login.token
  assert.ok(token)
  const receipt = { checked_at: new Date().toISOString(), reads: [] }
  for (const [name, route] of [
    ['area', 'delivery-area-review'], ['stl', 'delivery-area-stl'],
    ['abc', 'abc-research'], ['tournament', 'tournament-research'],
  ]) {
    const result = await fetch('http://localhost:5000/api/sales/' + route, {
      headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(150000),
    })
    receipt.reads.push({ route, status: result.status, timing: result.headers.get('server-timing') })
    save('source-reads.json', receipt)
    assert.equal(result.status, 200, 'Source capture failed for ' + route)
    const data = await result.json()
    save('source-' + name + '.json', data)
    console.log('Captured validated ' + name + ' source')
  }
  const rejected = await fetch('http://localhost:5000/api/sales/abc-research', { signal: AbortSignal.timeout(5000) })
  assert.equal(rejected.status, 401)
  receipt.anonymous_research_status = rejected.status
  save('source-reads.json', receipt)
}

async function main() {
  assert.ok(!fs.existsSync(path.join(outputDir, 'source-before.json')), 'Existing run cannot be overwritten')
  const before = manifest()
  save('source-before.json', before)
  const recovery = JSON.parse(fs.readFileSync(path.join(root, 'outputs/capacity_fix_20261105/verification.json')))
  const runtime = JSON.parse(fs.readFileSync(path.join(root, 'outputs/capacity_fix_20261105/recovery-live.json')))
  const backendSource = runtime.source_hashes
  for (const [name, checksum] of Object.entries(backendSource)) assert.equal(hash(path.join(backend, 'src', name)), checksum, name)
  for (const [name, checksum] of Object.entries(recovery.compiled_sha256)) assert.equal(hash(path.join(root, 'outputs/capacity_fix_20261105', name)), checksum, name)
  assert.match(fs.readFileSync(path.join(backend, '.env'), 'utf8'), /^DATABRICKS_QUERY_CONCURRENCY=6\s*$/m)
  const frontendSources = Object.keys(before).filter(name => name.startsWith('frontend/') &&
    !name.startsWith('frontend/e2e/') && name !== 'frontend/playwright.config.ts')
  for (const name of frontendSources) assert.equal(hash(path.join(root, name)), hash(path.join(frontendBuild, name.slice(9))), name)
  save('plan.json', {
    primary_role: 'QA Engineer', review_mode: 'self-review', environment: 'local production frontend artifact and local configured gateway',
    acceptance: ['Current source matches retained compiled artifacts', 'Authenticated source/API/chart/table/native export parity',
      'Scope, unavailable source recovery and model readout invariants', 'Responsive navigation and accessibility checks',
      'Gateway timing, source validation, request, cache and authorization regressions', 'No unexpected runtime or test source drift'],
    build_sources: { frontend: path.relative(root, frontendBuild), backend: path.relative(root, gatewayBuild) },
    checked_frontend_sources: frontendSources.length, checked_gateway_sources: Object.keys(backendSource).length,
    inherited_build_execution: { frontend: true, gateway: true }, fresh_runtime_checks: true, new_model_fits: 0,
    fresh_gateway_test_log: 'outputs/fresh_full_qa_20261105/gateway-tests.log',
  })
  fs.cpSync(path.join(frontendBuild, '.next/static'), path.join(frontendBuild, '.next/standalone/.next/static'), { recursive: true })
  fs.cpSync(path.join(frontendBuild, 'public'), path.join(frontendBuild, '.next/standalone/public'), { recursive: true })
  await free(3000)
  await free(5000)
  try {
    const health = await launch('gateway', gatewayBuild, ['dist/server.js'], {
      PORT: '5000', NODE_PATH: path.join(backend, 'node_modules'), MEDSHIELD_ENV_FILE: path.join(backend, '.env'),
    }, 'http://localhost:5000/api/health')
    const healthBody = await health.json()
    assert.equal(healthBody.source, 'databricks')
    save('health.json', { checked_at: new Date().toISOString(), source: healthBody.source,
      auth_mode: healthBody.auth_mode, analytical_source_adapter: healthBody.analytical_source_adapter })
    await launch('frontend', path.join(frontendBuild, '.next/standalone'), ['server.js'], {
      PORT: '3000', HOSTNAME: '127.0.0.1',
    }, 'http://localhost:3000/login')
    console.log('Temporary verification servers ready')
    const checks = Promise.all([
      command('frontend-types', frontend, ['node_modules/typescript/bin/tsc', '--noEmit', '--incremental', 'false']),
      command('frontend-lint', frontend, ['node_modules/eslint/bin/eslint.js', 'app', 'components', 'hooks', 'lib', 'services', 'proxy.ts', 'next.config.mjs']),
      command('csv-binding-regression', root, ['frontend/e2e/dashboard-script-bindings.cjs']),
    ])
    await capture()
    const browserEnv = {
      PLAYWRIGHT_BROWSERS_PATH: path.join(process.env.LOCALAPPDATA, 'ms-playwright'),
      MEDSHIELD_MODEL_EVIDENCE_LIVE: '1',
    }
    const core = await command('browser-core', frontend, [
      'node_modules/@playwright/test/cli.js', 'test', 'e2e/system-first-live.spec.ts',
      '--workers=1', '--retries=0', '--trace=off', '--output=' + path.join(outputDir, 'core-browser'),
    ], browserEnv)
    if(core.exit_code !== 0) console.log('Core failures retained; continuing independent acceptance checks')
    const browser = await command('browser', frontend, [
      'node_modules/@playwright/test/cli.js', 'test',
      'e2e/model-understanding.spec.ts', 'e2e/tournament-opening.spec.ts',
      'e2e/step3-accessibility-live.spec.ts', 'e2e/step3-visual-acceptance.spec.ts',
      'e2e/all-delivery-areas-live.spec.ts', 'e2e/delivery-area-integration.spec.ts',
      'e2e/analytics-output-hub.spec.ts', 'e2e/overview-analytics-sections.spec.ts',
      '--workers=1', '--retries=0', '--trace=off', '--output=' + path.join(outputDir, 'browser'),
    ], browserEnv)
    await checks
    report.status = browser.exit_code === 0 && runs.every(r => r.exit_code === 0) ? 'PASS_SCOPED_CURRENT_INTEGRATION' : 'NEEDS_REVIEW'
  } finally {
    for (const { name, child } of owned.reverse()) {
      child.kill()
      console.log('Stopped owned ' + name + ' server')
    }
    await delay(500)
    save('source-after.json', manifest())
    report.finished_at = new Date().toISOString()
    save('execution.json', report)
    assert.deepEqual(manifest(), before, 'Unexpected application/test source drift')
  }
}

main().catch(error => {
  report.status = 'FAILED_CHECK'
  report.failure = error.name + ': ' + error.message
  report.finished_at = new Date().toISOString()
  save('execution.json', report)
  console.error(report.failure)
  process.exitCode = 1
})
