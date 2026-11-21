/* Bounded local read-only before/after workflow profile. Never persist auth or raw payloads. */
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { performance } = require('node:perf_hooks')
const Module = require('node:module')
const root = path.resolve(__dirname, '../..')
const { chromium, expect } = require(path.join(root, 'frontend/node_modules/@playwright/test'))
const ts = require(path.join(root, 'frontend/node_modules/typescript'))
const helperPath = path.join(root, 'frontend/e2e/helpers/dashboard.ts')
const helperModule = new Module(helperPath, module)
helperModule.filename = helperPath
helperModule.paths = Module._nodeModulePaths(path.dirname(helperPath))
helperModule._compile(ts.transpileModule(fs.readFileSync(helperPath, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, helperPath)
const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw Error('Expected before or after')
const destination = path.join(__dirname, phase)
fs.mkdirSync(destination, { recursive: true })
const sha = value => crypto.createHash('sha256').update(value).digest('hex')
const quantile = (values, probability) => [...values].sort((a, b) => a - b)[Math.ceil(values.length * probability) - 1]
const stats = values => ({ n: values.length, p50_ms: quantile(values, .5), p95_ms: quantile(values, .95), minimum_ms: Math.min(...values), maximum_ms: Math.max(...values) })
function numericProjection(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'number') return value
  if (Array.isArray(value)) return value.map(numericProjection)
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort()
    .filter(key => !['checked_at', 'generated_at', 'updated_at', 'cached_at', 'timestamp', 'cache_age_ms', 'duration_ms'].includes(key))
    .map(key => [key, numericProjection(value[key])]).filter(([, v]) => v !== undefined))
  return undefined
}
async function openPage(page, name) {
  const target = page.locator(`[data-dashboard-page="${name}"]`)
  const visible = () => target.evaluate(element => { const r = element.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth })
  await expect(async () => {
    if (!await visible()) await page.locator('.nav-toggle').click({ timeout: 2000 })
    await expect.poll(visible, { timeout: 1000 }).toBe(true)
  }).toPass({ timeout: 10000, intervals: [250] })
  await target.click({ timeout: 10000 })
}
(async () => {
  const sources = ['backend/src/databricks.ts', 'backend/src/databricksDashboard.ts', 'backend/src/server.ts',
    'frontend/services/api/analytics-output-hub.ts', 'frontend/hooks/use-dashboard-runtime.ts']
  const sourceHashes = Object.fromEntries(sources.map(name => [name, sha(fs.readFileSync(path.join(root, name)))]))
  const browser = await chromium.launch({ headless: true })
  const sessions = [], requests = [], endpoints = []
  let auth
  try {
    // New browser contexts are client-cold; the running gateway/warehouse is not forcibly reset.
    for (let sample = 0; sample < 3; sample++) {
      const context = await browser.newContext({ baseURL: 'http://localhost:3000', viewport: { width: 1440, height: 1000 } })
      await context.addInitScript(() => {
        window.__profileLongTasks = []
        try { new PerformanceObserver(list => { for (const entry of list.getEntries()) if (window.__profileLongTasks.length < 300) window.__profileLongTasks.push(entry.duration) }).observe({ type: 'longtask', buffered: true }) } catch {}
      })
      const page = await context.newPage()
      let count = 0
      page.on('request', request => {
        if (new URL(request.url()).port === '5000') {
          count++
          auth = request.headers().authorization || auth
        }
      })
      const started = performance.now()
      await helperModule.exports.signInToReadyDashboard(page)
      const cold = performance.now() - started
      const browserMetrics = await page.evaluate(() => ({ long_tasks: window.__profileLongTasks.length,
        long_task_ms: window.__profileLongTasks.reduce((a, b) => a + b, 0),
        scripts: performance.getEntriesByType('resource').filter(r => r.initiatorType === 'script').length,
        transferred_bytes: performance.getEntriesByType('resource').reduce((sum, r) => sum + (r.transferSize || 0), 0) }))
      const warmStart = performance.now(); count = 0
      await page.reload()
      await helperModule.exports.waitForReadyDashboard(page)
      sessions.push({ sample, client_cold_login_to_ready_ms: cold, authenticated_reload_to_ready_ms: performance.now() - warmStart,
        reload_gateway_requests: count, ...browserMetrics })
      if (sample === 0) {
        for (const entry of [
          { page: 'products', ready: '[data-abc-understandingbox]' },
          { page: 'forecast', ready: '[data-tournament-understandingbox]' },
        ]) {
          const start = performance.now(); const previous = count
          await openPage(page, entry.page)
          await expect(page.locator(entry.ready)).toBeVisible({ timeout: 90000 })
          requests.push({ page: entry.page, tab_to_model_readout_ms: performance.now() - start, gateway_requests: count - previous, sample_count: 1 })
        }
        if (!auth) throw Error('No authenticated gateway request captured')
        for (const [route, n] of [['/api/summary', 20], ['/api/dashboard_status', 20],
          ['/api/sales/tournament-research', 3], ['/api/sales/abc-research', 3], ['/api/sales/unit-baseline-research', 3]]) {
          const observations = []
          for (let i = 0; i < n; i++) {
            const at = performance.now()
            const response = await page.request.get('http://localhost:5000' + route, { headers: { Authorization: auth }, timeout: 150000 })
            const bytes = await response.body()
            const headers = response.headers()
            observations.push({ elapsed_ms: performance.now() - at, status: response.status(), bytes: bytes.length,
              numerical_projection_sha256: response.ok() ? sha(JSON.stringify(numericProjection(JSON.parse(bytes.toString('utf8'))))) : null,
              server_timing: headers['server-timing'] || null, request_id_present: Boolean(headers['x-request-id']) })
          }
          endpoints.push({ route, summary: stats(observations.map(row => row.elapsed_ms)), observations })
          console.log(JSON.stringify({ phase, route, n, statuses: [...new Set(observations.map(row => row.status))] }))
        }
      }
      await context.close()
    }
    const record = { phase, checked_at: new Date().toISOString(), environment: 'Existing local Next development + gateway; same pinned source, no process/cache/warehouse resets',
      source_hashes: sourceHashes, harness_sha256: sha(fs.readFileSync(__filename)), node: process.version,
      browser: browser.version(), sessions, page_ready: { client_cold: stats(sessions.map(s => s.client_cold_login_to_ready_ms)),
        authenticated_reload: stats(sessions.map(s => s.authenticated_reload_to_ready_ms)) }, tabs: requests, endpoints,
      limitations: ['Three browser samples and three research-route samples are descriptive; p95 is not a stable production estimate.',
        'Client-cold means a new browser context, not a cold Databricks warehouse or cleared gateway cache.',
        'Before SQL counts unavailable; after Server-Timing and isolated provider counters provide bounded execution evidence.',
        'No credentials, raw business responses or fallback analytical inputs persisted.'] }
    fs.writeFileSync(path.join(destination, 'live-profile.json'), JSON.stringify(record, null, 2) + '\n', { flag: 'wx' })
    console.log(JSON.stringify({ phase, status: 'PROFILE_CAPTURED', browser_samples: sessions.length, routes: endpoints.length, output: path.join(destination, 'live-profile.json') }))
  } finally { await browser.close() }
})().catch(error => { console.error(JSON.stringify({ phase, status: 'PROFILE_FAILED', error_type: error.name, reason: error.message.slice(0, 300) })); process.exitCode = 1 })
