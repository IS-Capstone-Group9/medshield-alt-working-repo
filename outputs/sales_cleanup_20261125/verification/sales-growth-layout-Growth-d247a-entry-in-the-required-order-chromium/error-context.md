# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-growth-layout.spec.ts >> Growth shows the header, all three charts and both breakdowns on entry in the required order
- Location: e2e\sales-growth-layout.spec.ts:22:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: Harness did not reach ready: Failed to load resource: the server responded with a status of 503 (Service Unavailable) | Failed to load resource: the server responded with a status of 503 (Service Unavailable) | Failed to load resource: the server responded with a status of 503 (Service Unavailable)
```

# Test source

```ts
  28  | }).then(result => result.outputFiles[0].text)
  29  | 
  30  | export function fixtureDashboard() {
  31  |   const monthly: { period: string; revenue: number; income: number; transactions: number }[] = []
  32  |   for (let year = 2017; year <= 2026; year++) {
  33  |     for (let month = 1; month <= (year === 2026 ? 9 : 12); month++) {
  34  |       const seasonal = 1 + 0.35 * Math.sin((month / 12) * 2 * Math.PI)
  35  |       const revenue = Math.round((3_000_000 + (year - 2017) * 900_000) * seasonal)
  36  |       monthly.push({ period: `${year}-${String(month).padStart(2, '0')}`, revenue, income: Math.round(revenue * 0.52), transactions: 300 + month })
  37  |     }
  38  |   }
  39  |   const years = [...new Set(monthly.map(row => row.period.slice(0, 4)))]
  40  |   const yearSummary = years.map(year => {
  41  |     const rows = monthly.filter(row => row.period.startsWith(year))
  42  |     return { year, revenue: rows.reduce((total, row) => total + row.revenue, 0), income: rows.reduce((total, row) => total + row.income, 0), months: rows.length }
  43  |   })
  44  |   const totalRevenue = yearSummary.reduce((total, row) => total + row.revenue, 0)
  45  |   const totalIncome = yearSummary.reduce((total, row) => total + row.income, 0)
  46  |   const release = {
  47  |     dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy',
  48  |     financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' },
  49  |   }
  50  |   const dataStatus = { source: 'databricks', mode: 'live', loaded_at: '2026-11-07T00:00:00Z', message: 'Fixture source', release }
  51  |   return {
  52  |     snapshot: {
  53  |       data_status: dataStatus,
  54  |       totals: { total_revenue: totalRevenue, total_income: totalIncome, total_transactions: monthly.length * 300, avg_margin: 52 },
  55  |       monthly,
  56  |       year_summary: yearSummary,
  57  |       by_area: ['GOVERNMENT', 'HOSPITAL', 'QUEZON', 'BATANGAS'].map((area, index) => ({ area, revenue: 90_000_000 - index * 15_000_000, income: 40_000_000 - index * 6_000_000 })),
  58  |       top_products: Array.from({ length: 12 }, (_, index) => ({ product: `FIXTURE PRODUCT ${index + 1}`, revenue: 24_000_000 - index * 1_800_000, income: 12_000_000 - index * 900_000 })),
  59  |       seasonality: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => ({ month, avg_revenue: 5_000_000 + index * 150_000 })),
  60  |       forecasts: [],
  61  |     },
  62  |     sectors: {
  63  |       source: { release }, years, sectors: ['All', 'Government', 'Private', 'Internal'],
  64  |       observations: { start: '2017-01-01', end: '2026-09-30' },
  65  |       daily: ['All', 'Government', 'Private', 'Internal'].flatMap((sector, index) => monthly.map(row => {
  66  |         const share = index === 0 ? 1 : [0, 0.55, 0.35, 0.1][index]
  67  |         return {
  68  |           sector, period: row.period, date: `${row.period}-15`, revenue: Math.round(row.revenue * share),
  69  |           income: Math.round(row.income * share), margin_revenue_basis: Math.round(row.revenue * share),
  70  |         }
  71  |       })),
  72  |     },
  73  |   }
  74  | }
  75  | 
  76  | /** The dashboard rejects a response whose release names a different scope, so the fixture echoes it. */
  77  | function dashboardForScope(dashboard: ReturnType<typeof fixtureDashboard>, scope: string | null) {
  78  |   const status = dashboard.snapshot.data_status
  79  |   const release = { ...status.release, financial_scope: { ...status.release.financial_scope, id: scope ?? 'itemized' } }
  80  |   return {
  81  |     snapshot: { ...dashboard.snapshot, data_status: { ...status, release } },
  82  |     sectors: { ...dashboard.sectors, source: { ...dashboard.sectors.source, release } },
  83  |   }
  84  | }
  85  | 
  86  | /** Enough synthetic product rows to fill the ranking chart and paged table. */
  87  | export function fixtureProductRows() {
  88  |   return {
  89  |     rows: Array.from({ length: 32 }, (_, index) => ({
  90  |       product: `FIXTURE PRODUCT ${index + 1}`, period: '2026-02', revenue: 2_400_000 - index * 60_000, positive_sales: 2_400_000 - index * 60_000,
  91  |       returns_value: 0, quantity: 40 + index, sector: 'Private', territory: 'Quezon', channel: 'Retail Pharmacy', row_count: 3, evidence: 'actual',
  92  |     })),
  93  |     source: { file: 'Synthetic fixture', excluded: {} },
  94  |   }
  95  | }
  96  | 
  97  | async function fontFace() {
  98  |   const font = await readFile(path.resolve('app/fonts/Inter-variable.ttf'))
  99  |   return `@font-face{font-family:Inter;src:url(data:font/ttf;base64,${font.toString('base64')});font-weight:100 900}body{font-family:Inter,system-ui,sans-serif}`
  100 | }
  101 | 
  102 | /** Unknown gateway paths answer 503, which is the unavailable state a real outage would show. */
  103 | export async function mountDashboardHarness(page: Page, responses: Record<string, unknown> = {}) {
  104 |   const [script, globals, overrides, font] = await Promise.all([
  105 |     compiled(), readFile(path.resolve('app/globals.css'), 'utf8'), readFile(path.resolve('app/overrides.css'), 'utf8'), fontFace(),
  106 |   ])
  107 |   const dashboard = fixtureDashboard()
  108 |   await page.route(`${GATEWAY}/**`, (route: Route) => {
  109 |     const url = new URL(route.request().url())
  110 |     const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
  111 |     if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
  112 |     const body = url.pathname === '/api/financial/dashboard' ? dashboardForScope(dashboard, url.searchParams.get('financial_scope'))
  113 |       : url.pathname === '/api/sales/sectors' ? fixtureProductRows() : responses[url.pathname]
  114 |     return body === undefined
  115 |       ? route.fulfill({ status: 503, headers, contentType: 'application/json', body: '{"error":"Fixture source unavailable"}' })
  116 |       : route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(body) })
  117 |   })
  118 |   await page.route('http://harness.test/**', route => route.fulfill({
  119 |     contentType: 'text/html',
  120 |     body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${font} #harness{display:contents}</style><style>${globals}</style><style>${overrides}</style></head><body><div id="harness"></div></body></html>`,
  121 |   }))
  122 |   const problems: string[] = []
  123 |   page.on('pageerror', error => problems.push(error.message))
  124 |   page.on('console', message => { if (['error', 'warning'].includes(message.type())) problems.push(message.text()) })
  125 |   await page.goto('http://harness.test/')
  126 |   await page.addScriptTag({ content: script })
  127 |   await page.waitForFunction(() => document.querySelector('.medshield-root')?.getAttribute('data-source-state') === 'ready', undefined, { timeout: 30000 })
> 128 |     .catch(error => { throw new Error('Harness did not reach ready: ' + problems.slice(0, 6).join(' | '), { cause: error }) })
      |                             ^ Error: Harness did not reach ready: Failed to load resource: the server responded with a status of 503 (Service Unavailable) | Failed to load resource: the server responded with a status of 503 (Service Unavailable) | Failed to load resource: the server responded with a status of 503 (Service Unavailable)
  129 | }
  130 | 
```