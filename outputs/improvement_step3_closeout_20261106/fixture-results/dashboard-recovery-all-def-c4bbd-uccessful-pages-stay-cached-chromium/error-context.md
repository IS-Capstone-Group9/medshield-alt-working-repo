# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard-recovery.spec.ts >> all deferred modules retry after transient failure and successful pages stay cached
- Location: e2e\dashboard-recovery.spec.ts:74:1

# Error details

```
Error: forecast

expect(received).toBeNull()

Received: {"recovered": true, "rows": []}
```

# Test source

```ts
  11  | 
  12  | test('financial publication status follows scoped gateway evidence and clears on candidate reload', async ({ page }) => {
  13  |   await page.route('http://finance.test/**', route => route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}))
  14  |   await page.goto('http://finance.test/')
  15  |   const result = await page.evaluate(script => {
  16  |     document.body.innerHTML = '<div class="data-freshness-bar"></div><span data-financial-status></span><p data-publication-limits></p>'
  17  |     const module = {exports:{} as any}
  18  |     new Function('require','module','exports',script)(()=>({}),module,module.exports)
  19  |     const base = {source:'databricks',mode:'live',loaded_at:'2026-10-25T00:00:00Z',message:'Live source',release:{dataset_id:'source',fact_delta_version:0,policy_version:'v8',publication_status:'CANDIDATE'}}
  20  |     const approved = {...base,release:{...base.release,financial_publication:{status:'approved',scope:'descriptive_company_financial_history_and_source_label_commercial_reporting',publication_id:'financial_test',decision_date:'2026-10-25'}}}
  21  |     module.exports.updateDashboardProvenance(document.body,approved,['2025','2026'])
  22  |     const accepted = {badge:document.querySelector('[data-financial-status]')!.textContent,limits:document.querySelector('[data-publication-limits]')!.textContent,source:document.querySelector('.data-freshness-bar')!.textContent}
  23  |     module.exports.updateDashboardProvenance(document.body,base,['2025'])
  24  |     const pending = {badge:document.querySelector('[data-financial-status]')!.textContent,limits:document.querySelector('[data-publication-limits]')!.textContent}
  25  |     module.exports.updateDashboardProvenance(document.body,{...approved,release:{...approved.release,financial_publication:{...approved.release.financial_publication,scope:'all_models'}}},['2025'])
  26  |     return {accepted,pending,wrongScope:document.body.dataset.financialPublication}
  27  |   },await browserModule('services/api/dashboard-enhancements.ts'))
  28  |   expect(result.accepted.badge).toContain('Financial scope approved')
  29  |   expect(result.accepted.limits).toContain('No approved trained forecast or live disease alert')
  30  |   expect(result.accepted.source).toContain('Approved financial release')
  31  |   expect(result.pending.badge).toBe('Sales · Candidate')
  32  |   expect(result.pending.limits).toContain('Sales business approval is pending')
  33  |   expect(result.wrongScope).toBe('candidate')
  34  | })
  35  | 
  36  | test.beforeEach(async ({ page }) => {
  37  |   await page.route('http://medshield.test/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
  38  |   await page.goto('http://medshield.test/')
  39  | })
  40  | 
  41  | test('cookie-only restored local session supplies bearer headers to read and write callers', async ({ page }) => {
  42  |   const [tokens, client] = await Promise.all([browserModule('lib/auth-tokens.ts'), browserModule('services/api/api-client.ts')])
  43  |   const requests: { authorization?: string; method: string }[] = []
  44  |   await page.route('http://medshield.gateway/**', route => {
  45  |     requests.push({ authorization: route.request().headers().authorization, method: route.request().method() })
  46  |     return route.fulfill({ contentType: 'application/json', body: '{"ok":true}', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' } })
  47  |   })
  48  |   const result = await page.evaluate(async ({ tokens, client }) => {
  49  |     const process = { env: { NEXT_PUBLIC_API_BASE_URL: 'http://medshield.gateway' } }
  50  |     const load = (script: string, require: (name: string) => any) => {
  51  |       const module = { exports: {} as any }
  52  |       new Function('process', 'require', 'module', 'exports', script)(process, require, module, module.exports)
  53  |       return module.exports
  54  |     }
  55  |     const tokenModule = load(tokens, () => { throw new Error('Unexpected token dependency') })
  56  |     const api = load(client, name => name.includes('supabase') ? { isSupabaseBrowserConfigured: () => false } : tokenModule)
  57  |     localStorage.clear(); sessionStorage.clear()
  58  |     document.cookie = 'medshield.accessToken=restored-test-token; path=/; SameSite=Lax'
  59  |     const restored = tokenModule.getStoredToken()
  60  |     const read = await api.getJson('/api/monthly')
  61  |     const write = await api.authenticatedJson('/api/audit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"action":"filter"}' })
  62  |     tokenModule.clearStoredToken()
  63  |     const cleared = (await api.authHeaders()).get('Authorization')
  64  |     const supplied = (await api.authHeaders({ 'X-Test': 'preserved' })).get('X-Test')
  65  |     return { restored, read, write, cleared, supplied }
  66  |   }, { tokens, client })
  67  |   expect(result).toEqual({ restored: 'restored-test-token', read: { ok: true }, write: { ok: true }, cleared: null, supplied: 'preserved' })
  68  |   expect(requests.filter(request => request.method !== 'OPTIONS')).toEqual([
  69  |     { authorization: 'Bearer restored-test-token', method: 'GET' },
  70  |     { authorization: 'Bearer restored-test-token', method: 'POST' },
  71  |   ])
  72  | })
  73  | 
  74  | test('all deferred modules retry after transient failure and successful pages stay cached', async ({ page }) => {
  75  |   const interactions = await browserModule('services/api/dashboard-interactions.ts')
  76  |   const errors: string[] = []
  77  |   page.on('pageerror', error => errors.push(error.message))
  78  |   const result = await page.evaluate(async script => {
  79  |     const counts: Record<string, number> = {}
  80  |     const state: Record<string, { data: any; message?: string }> = {}
  81  |     const app = window as any
  82  |     for (const name of ['setSalesHeatmapData', 'setSalesSectorsData', 'setForecastValidationData', 'setExternalRegressionData', 'setPlanningData', 'setPredictiveResearchData']) {
  83  |       app[name] = (data: any, message?: string) => { state[name] = { data, message } }
  84  |     }
  85  |     const module = { exports: {} as any }
  86  |     const require = (name: string) => {
  87  |       if (name === './api-client') return { getJson: async (path: string) => {
  88  |         const key = path.split('?')[0]
  89  |         counts[key] = (counts[key] || 0) + 1
  90  |         if (counts[key] === 1) throw new Error('Transient source unavailable')
  91  |         return { rows: [], recovered: true }
  92  |       } }
  93  |       if (name === './published-forecast-adapter') return { publishedForecastEvidence: () => null }
  94  |       return {}
  95  |     }
  96  |     new Function('require', 'module', 'exports', script)(require, module, module.exports)
  97  |     const reports = []
  98  |     for (const [pageName, setter] of [['revenue', 'setSalesHeatmapData'], ['territory', 'setSalesSectorsData'], ['forecast', 'setForecastValidationData'], ['inventory', 'setPlanningData']]) {
  99  |       const failed = await module.exports.refreshDashboardModulesForPage(pageName)
  100 |       const failedDisplay = state[setter]
  101 |       await module.exports.refreshDashboardModulesForPage('overview')
  102 |       const recovered = await module.exports.refreshDashboardModulesForPage(pageName)
  103 |       const recoveredDisplay = state[setter]
  104 |       const cached = await module.exports.refreshDashboardModulesForPage(pageName)
  105 |       reports.push({ pageName, failed, failedDisplay, recovered, recoveredDisplay, cached })
  106 |     }
  107 |     return { reports, counts }
  108 |   }, interactions)
  109 |   for (const report of result.reports) {
  110 |     expect(report.failed, report.pageName).toBe(false)
> 111 |     expect(report.failedDisplay.data, report.pageName).toBeNull()
      |                                                        ^ Error: forecast
  112 |     expect(report.failedDisplay.message, report.pageName).toContain('unavailable')
  113 |     expect(report.recovered, report.pageName).toBe(true)
  114 |     expect(report.recoveredDisplay.data, report.pageName).toEqual({ rows: [], recovered: true })
  115 |     expect(report.cached, report.pageName).toBe(true)
  116 |   }
  117 |   expect(result.counts).toEqual({ '/api/sales/heatmap': 2, '/api/sales/sectors': 2, '/api/sales/forecast-validation': 2, '/api/sales/external-regression': 2, '/api/sales/planning-shortlist': 2 })
  118 |   expect(errors).toEqual([])
  119 | })
  120 | 
  121 | test('archival helper without a mounted panel cannot issue a request',async({page})=>{
  122 |   const result=await page.evaluate(async script=>{
  123 |     const calls:string[]=[]
  124 |     const app=window as any
  125 |     app.setPredictiveResearchData=()=>{throw new Error('Retired panel setter must not run')}
  126 |     const module={exports:{} as any}
  127 |     new Function('require','module','exports',script)((name:string)=>name==='./api-client'
  128 |       ? {getJson:async(path:string)=>{calls.push(path);return {}}}: {},module,module.exports)
  129 |     const result=await module.exports.refreshPredictiveResearch('archived-run')
  130 |     return {result,calls}
  131 |   },await browserModule('services/api/dashboard-interactions.ts'))
  132 |   expect(result).toEqual({result:false,calls:[]})
  133 | })
  134 | 
  135 | test('deferred requests deduplicate and reset cannot cache or render a stale response', async ({ page }) => {
  136 |   const result = await page.evaluate(async script => {
  137 |     const app = window as any
  138 |     const applied: any[] = []
  139 |     app.setSalesSectorsData = (data: any) => { if (data) applied.push(data) }
  140 |     const pending: ((value: any) => void)[] = []
  141 |     let calls = 0
  142 |     const module = { exports: {} as any }
  143 |     new Function('require', 'module', 'exports', script)(
  144 |       (name: string) => name === './api-client' ? { getJson: () => { calls++; return new Promise(resolve => pending.push(resolve)) } } : {}, module, module.exports)
  145 |     const first = module.exports.refreshDashboardModulesForPage('territory')
  146 |     const duplicate = module.exports.refreshDashboardModulesForPage('territory')
  147 |     const samePromise = first === duplicate
  148 |     module.exports.resetDashboardDeferredLoads()
  149 |     const fresh = module.exports.refreshDashboardModulesForPage('territory')
  150 |     pending[0]({ stale: true })
  151 |     const staleSuccess = await first
  152 |     pending[1]({ fresh: true })
  153 |     const freshSuccess = await fresh
  154 |     await module.exports.refreshDashboardModulesForPage('territory')
  155 |     return { samePromise, staleSuccess, freshSuccess, calls, applied }
  156 |   }, await browserModule('services/api/dashboard-interactions.ts'))
  157 |   expect(result).toEqual({ samePromise: true, staleSuccess: false, freshSuccess: true, calls: 2, applied: [{ fresh: true }] })
  158 | })
  159 | 
  160 | test('missing runtime handler does not cache an unloaded page', async ({ page }) => {
  161 |   const result = await page.evaluate(async script => {
  162 |     const module = { exports: {} as any }
  163 |     let calls = 0
  164 |     new Function('require', 'module', 'exports', script)(
  165 |       (name: string) => name === './api-client' ? { getJson: async () => { calls++; return { rows: [] } } } : {}, module, module.exports)
  166 |     const missing = await module.exports.refreshDashboardModulesForPage('territory')
  167 |     ;(window as any).setSalesSectorsData = () => {}
  168 |     const loaded = await module.exports.refreshDashboardModulesForPage('territory')
  169 |     return { missing, loaded, calls }
  170 |   }, await browserModule('services/api/dashboard-interactions.ts'))
  171 |   expect(result).toEqual({ missing: false, loaded: true, calls: 1 })
  172 | })
  173 | 
  174 | test('provenance retains valid future source years and keeps estimate choices out of observed evidence', async ({ page }) => {
  175 |   const result = await page.evaluate(script => {
  176 |     document.body.innerHTML = '<select id="topbarYearSelect"></select><div class="data-freshness-bar"></div>'
  177 |     const module = { exports: {} as any }
  178 |     new Function('require', 'module', 'exports', script)(() => ({}), module, module.exports)
  179 |     const status = { loaded_at: '2026-10-05T00:00:00Z', source: 'databricks', mode: 'live', message: 'Observed source' }
  180 |     const year = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Manila', year: 'numeric' }).format(new Date())
  181 |     const future = String(Number(year) + 5)
  182 |     module.exports.updateDashboardProvenance(document.body, status, ['2017', '2026', future, '9999', '2016', '10000', '2026', '2.026e3', '2026-01', '<script>'])
  183 |     const mixed = document.querySelector('.data-freshness-bar')!.textContent
  184 |     const options = Array.from(document.querySelectorAll<HTMLOptionElement>('#topbarYearSelect option')).map(option => option.value)
  185 |     module.exports.updateDashboardProvenance(document.body, status, ['2025'])
  186 |     const history = document.querySelector('.data-freshness-bar')!.textContent
  187 |     const offered = Array.from(document.querySelectorAll<HTMLOptionElement>('#topbarYearSelect option')).map(option => ({ value: option.value, label: option.textContent }))
  188 |     module.exports.updateDashboardProvenance(document.body, status, [])
  189 |     const empty = document.querySelector('.data-freshness-bar')!.textContent
  190 |     return { mixed, options, future, year, history, offered, empty }
  191 |   }, await browserModule('services/api/dashboard-enhancements.ts'))
  192 |   expect(result.mixed).toContain(`Years: 9999, ${result.future}, 2026, 2017`)
  193 |   expect(result.options).toContain(result.future)
  194 |   expect(result.options).not.toContain('2016')
  195 |   expect(result.options).not.toContain('10000')
  196 |   expect(result.history).toContain('Years: 2025')
  197 |   expect(result.history).not.toContain(`Years: ${result.year}`)
  198 |   expect(result.offered).toContainEqual({ value: result.year, label: result.year })
  199 |   expect(result.empty).toContain('Years: Unavailable')
  200 | })
  201 | 
```