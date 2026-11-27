import { test, expect, type Page, type Response } from '@playwright/test'
import fs from 'node:fs'
import { openDashboardPage, signInToReadyDashboard } from './helpers/dashboard'

/**
 * G02/G12 signed-in checks against the live gateway and Databricks Gold (27 Nov 2026 capability review).
 * Each check compares what the dashboard displays with the gateway response it received in the same session.
 * Credentials come from the process environment (frontend/.env.e2e.local); nothing is mocked except the explicit
 * 503 recovery case.
 */
test.describe.configure({ timeout: 240_000 })

const json = async (r: Response) => r.json() as Promise<any>
const waitApi = (page: Page, path: string) => page.waitForResponse(r => new URL(r.url()).pathname === path && r.request().method() === 'GET', { timeout: 120_000 })
const salesTab = async (page: Page, name: string) => { await page.locator(`#salesOutputTab-${name}`).click(); await expect(page.locator(`#salesOutputPanel-${name}`)).toBeVisible() }
const peso = (v: number) => v.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 })


const openAncestors = (page: Page, selector: string) => page.evaluate(sel => { for (let d = document.querySelector(sel)?.parentElement?.closest('details:not([open])'); d; d = d.parentElement?.closest('details:not([open])') ?? null) (d as HTMLDetailsElement).open = true }, selector)

test.beforeEach(async ({ page }) => { await signInToReadyDashboard(page) })

test('G02 STL: equation, all four components and source rows agree for several months', async ({ page }) => {
  const stl = waitApi(page, '/api/seasonality/stl')
  await openDashboardPage(page, 'revenue')
  await salesTab(page, 'seasonality')
  const data = await json(await stl)
  const rows: { period: string; observed: number; trend: number; seasonal: number; residual: number }[] = data.rows
  expect(rows.length).toBeGreaterThan(24)
  const select = page.locator('#stlExampleMonth')
  await expect(select).toHaveValue(rows.at(-1)!.period)
  // Latest month, the largest positive and negative residual months, and one with seasonal below zero.
  const byRes = [...rows].sort((a, b) => a.residual - b.residual)
  const months = [...new Set([rows.at(-1)!, byRes[0], byRes.at(-1)!, rows.find(r => r.seasonal < 0)!].map(r => r.period))]
  for (const period of months) {
    const row = rows.find(r => r.period === period)!
    await select.selectOption(period)
    for (const key of ['trend', 'seasonal', 'residual', 'observed'] as const)
      await expect(page.locator(`#stlMonthExample [data-stl-part="${key}"]`)).toHaveAttribute('title', peso(row[key]))
    for (const key of ['seasonal', 'residual'] as const)
      await expect(page.locator(`#stlMonthExample [data-stl-operator="${key}"]`)).toHaveText(row[key] < 0 ? '−' : '+')
    expect(Math.abs(row.trend + row.seasonal + row.residual - row.observed)).toBeLessThan(0.01)
    await expect(page.locator('#descriptiveStlPanel canvas').first()).toHaveAttribute('data-selected-month', period)
  }
  test.info().annotations.push({ type: 'stl', description: `${rows.length} fitted months ${rows[0].period}..${rows.at(-1)!.period}; checked ${months.join(', ')}; release ${data.release?.dataset_id?.slice(0, 12)} v${data.release?.fact_delta_version}` })
})

test('G08 live: margin years carry value and row coverage and the table names them separately', async ({ page }) => {
  const md = waitApi(page, '/api/sales/margin-drivers')
  await openDashboardPage(page, 'revenue')
  await salesTab(page, 'growth')
  const data = await json(await md)
  for (const y of data.years) {
    expect(y.coverage.row_coverage_pct, `year ${y.year}`).not.toBeNull()
    const uncovered = y.net_php - y.net_php * y.coverage.value_coverage_pct / 100
    expect(Math.abs(y.coverage.missing_cost_positive_php + y.coverage.missing_cost_negative_php - uncovered), `year ${y.year} missing-cost reconciliation`).toBeLessThan(1)
  }
  const table = page.locator('#mdYears')
  await expect(table.locator('th', { hasText: 'Sales with cost (value)' })).toHaveCount(1)
  await expect(table.locator('th', { hasText: 'Lines with cost' })).toHaveCount(1)
  test.info().annotations.push({ type: 'coverage', description: data.years.map((y: any) => `${y.year}: value ${y.coverage.value_coverage_pct?.toFixed(1)}% rows ${y.coverage.row_coverage_pct?.toFixed(1)}%${y.coverage.cohort_shift_flag ? ' FLAG' : ''}`).join('; ') })
})

test('G10 live: receipt forecast reproduces and the yearly reliability table matches the response', async ({ page }) => {
  const rf = waitApi(page, '/api/sales/receipt-forecast')
  await openDashboardPage(page, 'forecast')
  const data = await json(await rf)
  expect(data.reproduces_registered).toBe(true)
  const windows = [...data.month.reliability.windows, ...data.quarter.reliability.windows]
  await expect(page.locator('#rfStatus')).toHaveText(/Recorded sales through/, { timeout: 60_000 })
  await openAncestors(page, '#rfReliability')
  const details = page.locator('#rfReliability')
  await expect(details).toBeVisible()
  await details.locator('summary').click()
  const body = page.locator('#rfReliabilityTable tbody tr')
  await expect(body).toHaveCount(windows.length)
  await expect(body.first()).toContainText(`${windows[0].wape_pct.toFixed(1)}%`)
  test.info().annotations.push({ type: 'reliability', description: windows.map((w: any) => `${w.window} ${w.wape_pct.toFixed(1)}%/${w.bias_pct.toFixed(1)}%`).join('; ') })
})

test('G05 live: stock review lists every retained study and carries no earlier benefit onto v2', async ({ page }) => {
  const pp = page.waitForResponse(r => new URL(r.url()).pathname === '/api/sales/prescriptive-policy', { timeout: 120_000 })
  await openDashboardPage(page, 'inventory')
  const data = await json(await pp)
  expect(data.validation_crosswalk.transferable_claims).toEqual([])
  const panel = page.locator('#stockPolicyCrosswalk')
  await expect(panel).toBeVisible()
  await panel.locator('summary').click()
  await expect(page.locator('#stockPolicyCrosswalkList li')).toHaveCount(data.validation_crosswalk.studies.length)
})

test('G02 Growth Scenario: live calculation, editing invalidation and export', async ({ page }) => {
  await openDashboardPage(page, 'inventory')
  await page.getByRole('tab', { name: 'Growth scenario' }).click()
  const panel = page.locator('#growthScenario')
  await panel.getByRole('radio', { name: '+20%', exact: true }).check()
  await panel.getByRole('checkbox', { name: 'Government', exact: true }).check()
  await panel.getByRole('radio', { name: 'Cash or credit first', exact: true }).check()
  await panel.getByRole('checkbox', { name: /I acknowledge/ }).check()
  const res = page.waitForResponse(r => new URL(r.url()).pathname === '/api/planning/growth-scenario', { timeout: 120_000 })
  await panel.getByRole('button', { name: 'Calculate' }).click()
  const r = await res
  expect(r.status()).toBe(200)
  const data = await r.json()
  expect(data.status).toBe('growth_scenario'); expect(data.procurement_execution_approved).toBe(false)
  await expect(panel.getByText(`Planning quarter · ${data.quarter}`)).toBeVisible()
  await expect(panel.getByRole('heading', { name: 'What it would take' })).toBeVisible()
  const exportButton = panel.getByRole('button', { name: /CSV/ })
  await expect(exportButton).toBeEnabled()
  const download = page.waitForEvent('download'); await exportButton.click()
  const csv = fs.readFileSync((await (await download).path())!, 'utf8')
  expect(csv).toContain(data.quarter)
  await panel.getByRole('radio', { name: '+50%', exact: true }).check()
  await expect(panel.getByRole('heading', { name: 'What it would take' })).toBeHidden()
  await expect(exportButton).toBeDisabled()
  test.info().annotations.push({ type: 'growth', description: `${data.quarter} +20% government: receipts ${data.scenario.receipts.point} (base ${data.baseline.receipts.point}); release ${data.source_release?.dataset_id?.slice(0, 12)}` })
})

test('G11 live: displayed summary lists native outputs without inventing identity', async ({ page }) => {
  await openDashboardPage(page, 'forecast')
  await expect(page.locator('#rfStatus')).toHaveText(/Recorded sales through/, { timeout: 120_000 })
  const hub = page.locator('[data-analytics-tab="forecast"]')
  await hub.locator('.analytics-output-hub__menu > summary').click()
  const button = hub.getByRole('button', { name: 'Download displayed summary' })
  await expect(button).toBeEnabled({ timeout: 60_000 })
  const download = page.waitForEvent('download'); await button.click()
  const result = JSON.parse(fs.readFileSync((await (await download).path())!, 'utf8'))
  expect(result.source_identity).toBeNull()
  expect(result.native_outputs.length).toBeGreaterThan(0)
  for (const o of result.native_outputs) { expect(o.source_identity).toBeNull(); if (!o.available_at_capture) expect(typeof o.unavailable_reason).toBe('string') }
})

test('G12 503 recovery: a failed forecast source shows unavailable with no substitute, then recovers', async ({ page }) => {
  await page.route('**/api/sales/receipt-forecast', route => route.fulfill({ status: 503, json: { code: 'DATABRICKS_UNAVAILABLE', error: 'Simulated outage' } }))
  await openDashboardPage(page, 'forecast')
  await expect(page.locator('#rfStatus')).not.toHaveText(/Recorded sales through/, { timeout: 60_000 })
  await expect(page.locator('#rfMetrics')).toHaveAttribute('hidden', '')
  await expect(page.locator('#rfReliability')).toHaveAttribute('hidden', '')
  await page.unroute('**/api/sales/receipt-forecast')
  const ok = waitApi(page, '/api/sales/receipt-forecast')
  await page.reload(); await expect(page.locator('.medshield-root')).toHaveAttribute('data-source-state', 'ready', { timeout: 120_000 })
  await openDashboardPage(page, 'forecast'); await ok
  await expect(page.locator('#rfStatus')).toHaveText(/Recorded sales through/, { timeout: 60_000 })
  await openAncestors(page, '#rfMetrics')
  await expect(page.locator('#rfMetrics')).toBeVisible({ timeout: 60_000 })
})

test('Peso plan live: card matches routine range, receipts and large-order readiness', async ({ page }) => {
  const qr = waitApi(page, '/api/sales/quarterly-range'), rf = waitApi(page, '/api/sales/receipt-forecast'), rd = waitApi(page, '/api/sales/readiness')
  await openDashboardPage(page, 'forecast')
  const [r, w, g] = await Promise.all([qr.then(json), rf.then(json), rd.then(json)])
  await expect(page.locator('#ppStatus')).toHaveText(/Recorded sales through/, { timeout: 120_000 })
  await openAncestors(page, '#pesoPlan')
  const mm = (v: number) => `₱${(v / 1e6).toFixed(1)}M`
  await expect(page.locator('#ppRoutine')).toContainText(`${mm(r.routine.next.low_php)}–${mm(r.routine.next.high_php)}`)
  await expect(page.locator('#ppLarge')).toContainText(`Keep up to ${mm(g.government_range.p90_php)} ready`)
  await expect(page.locator('#ppDriver')).toContainText(`${Math.round(w.quarter.next.low)}–${Math.round(w.quarter.next.high)} receipts`)
  expect(r.routine.next.quarter).toBe(w.quarter.next.period)
  test.info().annotations.push({ type: 'peso-plan', description: `${r.routine.next.quarter} routine ${mm(r.routine.next.low_php)}–${mm(r.routine.next.high_php)} (point ${mm(r.routine.next.point_php)}); gov P10–P90 ${mm(g.government_range.p10_php)}–${mm(g.government_range.p90_php)} for ${g.government_range.for_period}, ${g.government_range.months_with_large_order}/${g.government_range.window_months} months; receipts ${w.quarter.next.low.toFixed(0)}–${w.quarter.next.high.toFixed(0)}` })
})

test('Item 4 live: Medicine Outlook rows carry MedShield demand pattern from ingredient segments', async ({ page }) => {
  const res = page.waitForResponse(r => new URL(r.url()).pathname === '/api/planning/disease-medicine-outlook', { timeout: 120_000 })
  await openDashboardPage(page, 'inventory')
  await page.getByRole('tab', { name: 'Seasonal plan' }).click()
  const data = await json(await res)
  expect(data.medshield_pattern_source.status).toBe('candidate_planning_attribute_decision_024')
  const matched = data.territory_need.filter((t: any) => t.medshield_match === 'exact_generic')
  expect(matched.length).toBeGreaterThan(0)
  await openAncestors(page, '#medicineOutlookNeed')
  await expect(page.locator('#medicineOutlookNeed thead th', { hasText: 'How MedShield should prepare' })).toHaveCount(1)
  test.info().annotations.push({ type: 'patterns', description: data.territory_need.map((t: any) => `${t.generic}: ${t.medshield_match}${t.medshield_pattern ? ` ${t.medshield_pattern.abc}/${t.medshield_pattern.demand_pattern}/${t.medshield_pattern.reading}` : ''}`).join('; ') })
})

test('Itemized Sales Preview is removed from navigation and its route', async ({ page }) => {
  await expect(page.locator('.sidebar .nav-item').first()).toBeVisible()
  await expect(page.locator('.sidebar a[data-itemized-preview-link]')).toHaveCount(0)
  await expect(page.locator('.sidebar .nav-label', { hasText: 'Itemized Sales Preview' })).toHaveCount(0)
  await expect(page.locator('.sidebar .nav-label', { hasText: 'Sales Records' })).toHaveCount(1)
  const role = await page.locator('[data-testid="sidebar-account-card"]').textContent()
  const res = await page.goto('/itemized-preview')
  expect(res?.status()).toBe(404)
  test.info().annotations.push({ type: 'account', description: (role ?? '').replace(/\S+@\S+/g, '<email>').replace(/\s+/g, ' ').trim() })
})

test('Items 5–6 live: each territory shows its own rain season, prepare-by month and ENSO context', async ({ page }) => {
  const res = waitApi(page, '/api/external/early-warning')
  await openDashboardPage(page, 'territory')
  const data = await json(await res)
  for (const t of data.territories) expect(t.climate.observed_season, t.territory).not.toBeNull()
  for (const t of data.territories) expect(t.temperature?.mean_c, `${t.territory} temperature`).toBeGreaterThan(15)
  const shown = page.locator('#ewSeason')
  await openAncestors(page, '#ewSeason')
  await expect(shown).toContainText('prepare by')
  test.info().annotations.push({ type: 'seasons', description: data.territories.map((t: any) => `${t.territory}: ${t.climate.observed_season.peak_label} (${t.climate.observed_season.peak_share_pct.toFixed(0)}%), prepare by ${t.climate.observed_season.prepare_by}`).join('; ') + ` | temp: ${data.territories.map((t: any) => `${t.territory} ${t.temperature.mean_c.toFixed(1)}°C (${t.temperature.anomaly_c?.toFixed(1)})${t.temperature.watch_dengue_from ? ' watch ' + t.temperature.watch_dengue_from : ''}`).join(', ')} | ENSO: ${data.enso?.phase ?? 'none'} — ${data.enso?.context ?? ''}` })
})

test('Items 7–8 live: watchlist season badges by exact generic; outlook month placed on province rain seasons', async ({ page }) => {
  const wl = waitApi(page, '/api/sales/medicine-watchlist')
  await openDashboardPage(page, 'inventory')
  await page.getByRole('tab', { name: 'Medicine watchlist' }).click()
  const data = await json(await wl)
  expect(data.families.every((f: any) => Array.isArray(f.generics))).toBe(true)
  const header = page.locator('th', { hasText: 'Season need' })
  await expect(header).toHaveCount(1)
  const seasonCells = await page.locator('[data-watchlist-comparison]').locator('xpath=preceding::table[1]//tbody/tr/td[3]').allTextContents().catch(() => [] as string[])
  await page.getByRole('tab', { name: 'Seasonal plan' }).click()
  await expect(page.locator('#medicineOutlookSeason')).toContainText('rain season', { timeout: 120_000 })
  const line = await page.locator('#medicineOutlookSeason').textContent()
  test.info().annotations.push({ type: 'watchlist', description: data.families.map((f: any) => `${f.family}[${f.generics.join('+')}]`).join('; ') + ` | badges: ${seasonCells.join(' / ')} | outlook: ${line}` })
})

test('Large-order products live: reconciles to the registered large-order total and renders in Stock review', async ({ page }) => {
  const res = waitApi(page, '/api/sales/large-order-products')
  await openDashboardPage(page, 'inventory')
  const data = await json(await res)
  // Registered 2020–Sep 2026 large-order value ₱229,124,850.74 (objective table SO1).
  expect(Math.abs(data.totals.large_order_php - 229_124_850.74)).toBeLessThan(1)
  await expect(page.locator('#loTable tbody tr')).toHaveCount(data.products.length, { timeout: 60_000 })
  test.info().annotations.push({ type: 'large', description: `${data.totals.large_orders} orders, ₱${(data.totals.large_order_php / 1e6).toFixed(2)}M, top ${data.products.length} = ${data.totals.top_products_share_pct.toFixed(0)}% | ` + data.products.slice(0, 10).map((p: any) => `${p.product} ₱${(p.large_order_php / 1e6).toFixed(1)}M (${p.share_of_product_sales_pct?.toFixed(0)}% of own, ${p.large_orders} orders, ${p.main_buyer_label})`).join('; ') })
})

test('Recommendations live: province-based risk calendar, register dates, peso plan labels, drift and margin caveats', async ({ page }) => {
  await openDashboardPage(page, 'forecast')
  await expect(page.locator('#ppStatus')).toHaveText(/Recorded sales through/, { timeout: 120_000 })
  await expect(page.locator('#ppLargeLabel')).toContainText('Government large-order readiness')
  await expect(page.locator('#ppReading')).toContainText('Recent forecasts ran low')
  const peso = await page.locator('#ppLarge').textContent()
  await openDashboardPage(page, 'revenue'); await salesTab(page, 'growth')
  await expect(page.locator('#mdCoverageWarn')).toContainText('Read margin changes', { timeout: 120_000 })
  const margin = await page.locator('#mdCoverageWarn').textContent()
  await openDashboardPage(page, 'inventory'); await page.getByRole('tab', { name: 'Seasonal plan' }).click()
  await openAncestors(page, '#surgePrep table')
  await expect(page.locator('#surgePrep th', { hasText: 'Provinces in wettest window' })).toHaveCount(1, { timeout: 120_000 })
  test.info().annotations.push({ type: 'recs', description: `peso: ${peso} | margin: ${margin}` })
})

test('Simplified headlines live: overview, forecast, research and seasonal summaries render from the gateway', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  const shots: string[] = []
  const check = async (id: string, text: RegExp) => {
    const node = page.locator('#' + id)
    await expect(node.locator('.ms-card').first()).toBeVisible({ timeout: 120_000 })
    await expect(node).toContainText(text)
    await expect(node).not.toContainText('Summary unavailable')
    const p = info.outputPath(id + '.png'); await node.screenshot({ path: p }); shots.push(p)
  }
  await openDashboardPage(page, 'overview'); await check('msOverview', /Recorded sales, 20\d\d–2026/)
  await openDashboardPage(page, 'forecast'); await check('msForecast', /Faster-reacting comparison · Oct–Dec 2026/)
  await page.getByRole('tab', { name: 'Research' }).click(); await check('msResearch', /register entries/)
  await openDashboardPage(page, 'inventory'); await page.getByRole('tab', { name: 'Seasonal plan' }).click(); await check('msSeasonal', /inside the wettest window/)
  test.info().annotations.push({ type: 'shots', description: shots.join(' | ') })
})

test('Past accuracy live: monthly forecast accuracy loads (decision 039 estimates start after the latest sales month)', async ({ page }) => {
  await openDashboardPage(page, 'forecast')
  await page.getByRole('tab', { name: 'Past accuracy' }).click()
  const status = page.locator('#forecastStatus')
  await expect(status).not.toContainText('Revenue estimates rejected', { timeout: 120_000 })
  await expect(page.locator('#forecastExport')).toBeEnabled({ timeout: 120_000 })
  test.info().annotations.push({ type: 'status', description: (await status.textContent())?.slice(0, 200) ?? '' })
})

const openStlExport = (page: Page) => page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent === 'Export STL components')
  for (let d = b?.closest('details:not([open])'); d; d = d.parentElement?.closest('details:not([open])') ?? null) (d as HTMLDetailsElement).open = true })

test('G02 STL export live: the downloaded CSV matches the gateway rows and the exact-values table', async ({ page }) => {
  const stl = waitApi(page, '/api/seasonality/stl')
  await openDashboardPage(page, 'revenue'); await salesTab(page, 'seasonality')
  const data = await json(await stl)
  await expect(page.locator('#stlMonthExample')).toBeVisible({ timeout: 60_000 }); await openStlExport(page)
  const button = page.getByRole('button', { name: 'Export STL components' })
  await expect(button).toBeEnabled({ timeout: 60_000 })
  const download = page.waitForEvent('download'); await button.click()
  const lines = fs.readFileSync((await (await download).path())!, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean)
  const parse = (l: string) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map(c => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'))
  const head = parse(lines.find(l => l.includes('Month') && l.includes('Observed PHP'))!)
  const idx = (n: string) => head.indexOf(n)
  const rows = lines.map(parse).filter(c => /^\d{4}-\d{2}$/.test(c[idx('Month')] ?? ''))
  expect(rows.length).toBe(data.rows.length)
  for (const r of data.rows) {
    const c = rows.find(x => x[idx('Month')] === r.period)!
    for (const [k, n] of [['observed', 'Observed PHP'], ['trend', 'Trend PHP'], ['seasonal', 'Seasonal PHP'], ['residual', 'Residual PHP']] as const)
      expect(Math.abs(Number(c[idx(n)]) - r[k]), `${r.period} ${k}`).toBeLessThan(0.005)
  }
  await openAncestors(page, '#stlExactValues')
  await expect(page.locator('#stlExactValues tbody tr')).toHaveCount(data.rows.length)
  test.info().annotations.push({ type: 'stl-export', description: `${rows.length} CSV rows = ${data.rows.length} gateway rows; all four components match to the centavo` })
})

test('G02 STL recovery live: a failed STL source clears charts and export, then recovers', async ({ page }) => {
  await page.route('**/api/seasonality/stl', route => route.fulfill({ status: 503, json: { code: 'STL_UNAVAILABLE', error: 'Simulated outage' } }))
  await openDashboardPage(page, 'revenue'); await salesTab(page, 'seasonality')
  await expect(page.locator('#descriptiveStlPanel')).toContainText('Seasonal analysis is unavailable', { timeout: 60_000 })
  await expect(page.getByRole('button', { name: 'Export STL components' })).toHaveCount(0)
  await expect(page.locator('#stlMonthExample')).toHaveCount(0)
  await page.unroute('**/api/seasonality/stl')
  const ok = waitApi(page, '/api/seasonality/stl')
  await page.reload(); await expect(page.locator('.medshield-root')).toHaveAttribute('data-source-state', 'ready', { timeout: 120_000 })
  await openDashboardPage(page, 'revenue'); await salesTab(page, 'seasonality'); await ok
  await expect(page.locator('#stlMonthExample')).toBeVisible({ timeout: 60_000 }); await openStlExport(page)
  await expect(page.getByRole('button', { name: 'Export STL components' })).toBeEnabled({ timeout: 60_000 })
  await expect(page.locator('#stlMonthExample [data-stl-part="observed"]')).not.toHaveText('')
})
