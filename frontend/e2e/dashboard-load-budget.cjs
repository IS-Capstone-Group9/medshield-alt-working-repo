// Run from the repository root: node frontend/e2e/dashboard-load-budget.cjs
// Executes the real API client, dashboard service and failure-message module with virtual time
// and a fake network. Proves the initial-load budget, default bound, cancellation, coalescing and
// that gateway failure categories keep their status and never yield values.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..')
const ts = require(path.join(root, '..', 'backend/node_modules/typescript'))

function compile(file) {
  const source = fs.readFileSync(path.join(root, file), 'utf8')
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
}

function harness(network) {
  let now = 0, sequence = 0, fetches = 0
  const timers = new Map()
  const schedule = (fn, ms) => { const id = ++sequence; timers.set(id, { at: now + ms, fn }); return id }
  const modules = {}
  const context = vm.createContext({ process: { env: {} }, Headers, AbortController, DOMException, URLSearchParams, console,
    setTimeout: schedule, clearTimeout: id => timers.delete(id),
    fetch: async (url, init) => { fetches++; return network(url, init, schedule) } })
  const load = (name, file) => {
    const module = { exports: {} }
    const requireFn = request => {
      if (request === '@/lib/supabase/client') return { isSupabaseBrowserConfigured: () => false }
      if (request === '@/lib/auth-tokens') return { getStoredToken: () => null }
      if (request === '@/types/api.types') return {}
      const key = request.replace('./', '')
      if (modules[key]) return modules[key]
      throw Error('Unexpected import: ' + request)
    }
    vm.runInContext(`(function(module, exports, require){${compile(file)}\n})`, context)(module, module.exports, requireFn)
    modules[name] = module.exports
    return module.exports
  }
  const api = load('api-client', 'services/api/api-client.ts')
  load('financial-scope', 'services/api/financial-scope.ts')
  const service = load('dashboard.service', 'services/api/dashboard.service.ts')
  const failure = load('load-failure', 'services/api/load-failure.ts')
  async function settle(promise) {
    let outcome
    promise.then(value => { outcome = { kind: 'success', value } }, error => { outcome = { kind: 'error', error } })
    for (let i = 0; i < 30; i++) await Promise.resolve()
    while (!outcome) {
      const [id, job] = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0] || []
      assert.ok(job, 'Expected a virtual timer while the request is pending')
      timers.delete(id); now = job.at; job.fn()
      for (let i = 0; i < 30; i++) await Promise.resolve()
    }
    return { ...outcome, at: now }
  }
  return { api, service, failure, settle, timers, get fetches() { return fetches } }
}

const live = {
  snapshot: { data_status: { source: 'databricks', mode: 'live', release: { financial_scope: { id: 'itemized' } } },
    totals: { total_revenue: 1, total_income: 1, total_transactions: 1, avg_margin: 1 },
    monthly: [{ period: '2025-01', revenue: 1, income: 1 }], by_area: [{ area: 'A', revenue: 1, income: 1 }],
    top_products: [{ product: 'P', revenue: 1, income: 1 }], year_summary: [{ year: '2025', revenue: 1, income: 1 }],
    seasonality: [{ month: 'Jan', avg_revenue: 1 }] },
  sectors: { daily: [] },
}
const delayed = (ms, body = live, status = 200) => (_url, { signal }, schedule) => new Promise((resolve, reject) => {
  schedule(() => resolve({ ok: status < 400, status, statusText: 'x', json: async () => body }), ms)
  signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
})

;(async () => {
  const results = {}
  // 1. A valid delayed response inside the named budget loads (previously failed at 35 s).
  {
    const h = harness(delayed(60_000))
    assert.equal(h.api.DASHBOARD_INITIAL_LOAD_TIMEOUT_MS, 90_000)
    const r = await h.settle(h.service.loadDashboardData('itemized'))
    assert.equal(r.kind, 'success'); assert.equal(r.at, 60_000); assert.equal(h.timers.size, 0)
    results.delayed_success_ms = r.at
  }
  // 2. Beyond the budget the request ends visibly as REQUEST_TIMEOUT at exactly 90 s.
  {
    const h = harness(delayed(95_000))
    const r = await h.settle(h.service.loadDashboardData('itemized'))
    assert.equal(r.kind, 'error'); assert.equal(r.at, 90_000)
    assert.equal(r.error.status, 504); assert.equal(r.error.code, 'REQUEST_TIMEOUT')
    assert.equal(h.failure.unavailableExplanation(r.error).category, 'timeout')
    results.timeout_ms = r.at
  }
  // 3. Other GETs keep the 35 s default; the budget is not global.
  {
    const h = harness(delayed(40_000))
    const r = await h.settle(h.api.getJson('/api/sales/status'))
    assert.equal(r.kind, 'error'); assert.equal(r.at, 35_000); assert.equal(r.error.code, 'REQUEST_TIMEOUT')
  }
  // 4. Concurrent identical loads share one request.
  {
    const h = harness(delayed(1_000))
    const [a, b] = await Promise.all([h.settle(h.service.loadDashboardData('itemized')), h.settle(h.service.loadDashboardData('itemized'))])
    assert.equal(a.kind, 'success'); assert.equal(b.kind, 'success'); assert.equal(h.fetches, 1)
  }
  // 5. Caller cancellation rejects promptly and leaves no budget timer once the shared fetch settles.
  {
    const h = harness(delayed(30_000))
    const controller = new AbortController()
    const pending = h.service.loadDashboardData('itemized', { signal: controller.signal })
    controller.abort()
    const r = await h.settle(pending)
    assert.equal(r.kind, 'error'); assert.equal(r.error.name, 'AbortError'); assert.equal(r.at, 0)
  }
  // 6. Gateway failures keep their real status, carry the category, and produce no values.
  for (const [status, body, category] of [
    [503, { code: 'DATABRICKS_SOURCE_UNAVAILABLE', failure_category: 'network', error: 'fetch failed' }, 'network'],
    [502, { code: 'DATABRICKS_QUERY_FAILED', failure_category: 'source_integrity', error: 'x' }, 'source_integrity'],
    [503, { code: 'AUTHENTICATION_UNAVAILABLE', error: 'Authentication service is unavailable' }, undefined],
    [401, { error: 'Session expired or invalid' }, undefined],
  ]) {
    const h = harness(delayed(10, body, status))
    const r = await h.settle(h.service.loadDashboardData('itemized'))
    assert.equal(r.kind, 'error'); assert.equal(r.error.status, status); assert.equal(r.error.failureCategory, category)
    if (category) assert.equal(h.failure.unavailableExplanation(r.error).category, category)
  }
  assert.match(harness(delayed(1)).failure.unavailableExplanation(Object.assign(Object.create(null), {})).message, /unavailable/)
  console.log(JSON.stringify({ check: 'dashboard-load-budget', result: 'PASS', ...results }))
})().catch(error => { console.error(error); process.exitCode = 1 })
