import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic amounts; presentation and interaction contracts only.
const surgePayload = JSON.parse(readFileSync(path.resolve('../outputs/surge_preparedness_20261117/surge_payload.json'), 'utf8'))
const surge = { ...surgePayload, preparedness_window_months: [6, 7, 8, 9, 10, 11], uplifts: [20, 40, 60], cover_months: 1, source: { payload_sha256: 'f'.repeat(64), dataset_id: 'synthetic' },
  scenarios: [{ category: 'ANTIBACTERIAL', diseases: ['Leptospirosis'], surge_months: [8, 9, 10, 11], months_used: 20, mean_routine_php: 500000, extra_stock_php: { '20': 100000, '40': 200000, '60': 300000 } }] }
const track = Array.from({ length: 12 }, (_, i) => { const p = `2025-${String(i + 1).padStart(2, '0')}`; const a = i === 8 ? 16_000_000 : 5_000_000
  return { period: p, delivered_by_day20_php: a * .7, usual_share_by_day20: .7, mean6_php: 5_200_000, estimate_php: a * (i === 8 ? 1.1 : .95), actual_php: a } })
const readiness = { latest_period: '2025-12', next_period: '2026-01', source: { dataset_id: 'synthetic-readiness' },
  day20: { track, wape_pct: 9.1, reference_wape_pct: 31.2, weight: .75 },
  government_range: { for_period: '2026-01', p10_php: 0, p90_php: 6_000_000, months_with_large_order: 14, window_months: 24, recent: track.map((t, i) => ({ period: t.period, government_large_php: i % 3 ? 0 : 3_000_000 + i * 200_000 })) },
  registered: { day20_wape_pct: 28.8, reference_wape_pct: 41.8, day20_bias_pct: -2.3, range_coverage_pct: [77.8, 78.8] } }
const register = { version: '2026-11-17', total: 4, counts: { kept: 2, failed: 1, waiting: 0, benchmark: 1 }, note: 'Recorded test outcomes.', models: [
  { name: '6-month mean (mean_6)', layer: 'Predictive', status: 'kept', result: 'WAPE 49.7%', use: 'Reference forecast', evidence: 'x' },
  { name: 'Day-20 month-end estimate', layer: 'Predictive', status: 'kept', result: '28.8% vs 41.8%', use: 'Mid-month', evidence: 'x' },
  { name: 'Weather-regime forecast ranges (W1)', layer: 'Predictive', status: 'failed', result: '66.1% coverage', use: '—', evidence: 'x' },
  { name: 'SARIMA', layer: 'Predictive', status: 'benchmark', result: '63–77% WAPE', use: 'Lost to mean_6', evidence: 'x' }] }
const questions = { sus: Array.from({ length: 10 }, (_, i) => `Usability statement ${i + 1}`), usefulness: ['Useful 1', 'Useful 2', 'Useful 3'], roles: ['sales', 'other'] }
const policy = { origin_period: '2025-12', lead_days: 14, totals: { families: 3, monthly_demand_php: 3_000_000, safety_stock_php: 1_000_000, order_up_to_php: 5_000_000 },
  families: [{ family: 'FAMILY A', xyz_class: 'X', order_up_to_php: 3_000_000 }, { family: 'FAMILY B', xyz_class: 'Z', order_up_to_php: 1_500_000 }, { family: 'FAMILY C', xyz_class: 'Y', order_up_to_php: 500_000 }],
  backtest: { first_origin: '2024-01', last_origin: '2025-12', family_months: 10, cycle_service: .94, fill_rate: .9, pooled_target: .91, by_class: {}, uniform_rule: null }, mapping: { sha256: 'a'.repeat(64) } }

async function open(page: Page, id: string) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator(`[data-dashboard-page="${id}"]`).click()
}
async function fits(page: Page) { await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1) }

test('readiness and model list sit in their Forecast tasks', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/readiness': readiness, '/api/models/register': register })
  await open(page, 'forecast')
  const r = page.locator('#readinessPanel')
  await expect(r.locator('#readinessBody')).toBeVisible()
  await expect(r.locator('.pk-card').nth(1)).toContainText('9.1%')
  await expect(r.locator('#readinessTrack [role="listitem"]')).toHaveCount(12)
  await expect(r.locator('.pk-card').nth(2)).toContainText('₱0–₱6.00M')
  await r.screenshot({ path: 'test-results-capstone/readiness.png' })
  await page.getByRole('tab', { name: 'Past accuracy' }).click()
  await expect(r).toBeHidden()
  const m = page.locator('#modelRegister')
  await expect(m.locator('#modelRegisterRows tr')).toHaveCount(4)
  await m.locator('[data-filter="failed"]').click()
  await expect(m.locator('#modelRegisterRows tr')).toHaveCount(1)
  await expect(m.locator('#modelRegisterShown')).toHaveText('Showing 1 of 4 models.')
  await m.locator('[data-filter="all"]').click()
  await m.locator('#modelRegisterSearch').fill('sarima')
  await expect(m.locator('#modelRegisterRows tr')).toHaveCount(1)
  await m.locator('#modelRegisterSearch').fill('')
  await m.screenshot({ path: 'test-results-capstone/models.png' })
  await page.setViewportSize({ width: 390, height: 844 }); await fits(page)
})

test('survey enables submit only when complete and posts all answers', async ({ page }) => {
  let posted: Record<string, unknown> | null = null
  await mountDashboardHarness(page, { '/api/acceptance/survey/questions': questions })
  await page.route('http://fixture.gateway/api/acceptance/survey', async route => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } })
    posted = route.request().postDataJSON(); return route.fulfill({ status: 201, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: JSON.stringify({ saved: true, sus_score: 85 }) })
  })
  await open(page, 'data')
  const s = page.locator('#acceptanceSurvey')
  await expect(s.locator('#acceptanceSurveyForm')).toBeVisible()
  const submit = s.locator('#acceptanceSurveySubmit')
  await expect(submit).toBeDisabled()
  await s.locator('#acceptanceSurveyRole').selectOption('sales')
  for (let i = 0; i < 10; i++) await s.locator(`input[name="sus${i}"][value="${i % 2 ? 2 : 4}"]`).check({ force: true })
  for (let i = 0; i < 2; i++) await s.locator(`input[name="use${i}"][value="5"]`).check({ force: true })
  await expect(s.locator('#acceptanceSurveyCount')).toHaveText('13 of 14 answered')
  await expect(submit).toBeDisabled()
  await s.locator('input[name="use2"][value="4"]').check({ force: true })
  await expect(submit).toBeEnabled()
  await s.screenshot({ path: 'test-results-capstone/survey.png' })
  await submit.click()
  await expect(s.locator('#acceptanceSurveyDone')).toContainText('85.0 out of 100')
  expect(posted).toEqual({ sus: [4, 2, 4, 2, 4, 2, 4, 2, 4, 2], usefulness: [5, 5, 4], role: 'sales', comment: '' })
})

test('planning brief loads with the Overview, degrades per section and prints on request', async ({ page }, info) => {
  const briefPaths = ['/api/sales/surge-preparedness', '/api/sales/readiness', '/api/sales/prescriptive-policy']
  const briefRequests: string[] = []
  page.on('request', request => {
    const url = new URL(request.url())
    if (request.method() === 'GET' && briefPaths.includes(url.pathname)) briefRequests.push(url.pathname + url.search)
  })
  await page.clock.setFixedTime(new Date('2026-09-10T12:00:00+08:00'))
  await mountDashboardHarness(page, { '/api/sales/surge-preparedness': surge, '/api/sales/readiness': readiness })
  const m = page.locator('#mgmtSummary')
  const kpis = page.locator('#page-overview .kpi-grid').first()
  // No drop-down: the brief is shown directly on the Overview.
  await expect(page.locator('#mgmtSummaryDisclosure')).toHaveCount(0)
  await expect(m.locator('#mgmtSummaryGrid')).toBeVisible()
  await expect(m.locator('#mgmtSummarySeason')).toContainText('September season watch')
  await expect(m.locator('#mgmtSummarySeason .ms-badge')).toHaveText('High risk')
  await expect(m.locator('#mgmtSummarySeason')).toContainText('Typical seasonal peaks')
  const month = m.locator('#mgmtSummaryMonth')
  await expect(month).toContainText('+40% scenario assumption')
  await expect(month.locator('.ms-bars dt').first()).toHaveText('Antibacterials')
  await expect(month.locator('.ms-amt').first()).toHaveText('+₱200,000')
  await expect(month.locator('.ms-axis span').last()).toHaveText('₱200K')
  const tender = m.locator('#mgmtSummaryTender')
  await expect(tender).toContainText('Up to ₱6.00M')
  await expect(tender).toContainText('January 2026 estimate')
  await expect(tender).toContainText('December 2025 · ₱5.00M recorded')
  await expect(tender).toContainText('12-month error · 9.1% vs 31.2% for six-month average')
  await expect(tender).toContainText('Large government orders in 14 of 24 months')
  // The failed policy source affects only its own strip.
  await expect(m.locator('#mgmtSummaryStock')).toContainText('Candidate stock estimate')
  await expect(m.locator('#mgmtSummaryStock')).toContainText('Unavailable')
  await expect(m.locator('#mgmtSummaryFoot')).toContainText('For planning review only')
  const box = async (sel: string) => (await m.locator(sel).boundingBox())!
  const [extra, gov] = [await box('#mgmtSummaryMonth'), await box('#mgmtSummaryTender')]
  expect(extra.width).toBeGreaterThan(gov.width)
  expect(Math.abs(extra.y - gov.y)).toBeLessThan(2)
  await m.screenshot({ path: info.outputPath('planning-brief-desktop.png') })
  await expect.poll(() => [...briefRequests].sort()).toEqual([
    '/api/sales/prescriptive-policy?lead_days=14', '/api/sales/readiness', '/api/sales/surge-preparedness',
  ])
  await expect(page.locator('body')).not.toHaveAttribute('data-print-requested')
  await page.evaluate(() => {
    window.print = () => { document.body.setAttribute('data-print-requested', '') }
  })
  const printButton = m.getByRole('button', { name: 'Print or save as PDF' })
  await expect(printButton).toBeEnabled()
  await printButton.click()
  await expect(page.locator('body')).toHaveAttribute('data-print-requested', '')
  await page.emulateMedia({ media: 'print' })
  await expect(kpis).toHaveCSS('visibility', 'hidden')
  await expect(m).toBeVisible()
  await expect(m.locator('#mgmtSummaryPrint')).toBeHidden()
  await expect(page.locator('.sidebar, nav').first()).toHaveCSS('visibility', 'hidden')
  await expect(page.locator('.analytics-output-hub--overview')).toHaveCSS('visibility', 'hidden')
  await page.emulateMedia({ media: 'screen' })
  expect(briefRequests).toHaveLength(3)
  await page.setViewportSize({ width: 390, height: 844 })
  await fits(page)
  const [extraM, govM] = [await box('#mgmtSummaryMonth'), await box('#mgmtSummaryTender')]
  expect(govM.y).toBeGreaterThan(extraM.y + extraM.height - 1)
  await m.screenshot({ path: info.outputPath('planning-brief-mobile.png') })
})

test('planning brief retains stock levels when other sources are unavailable', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/prescriptive-policy': policy })
  const stock = page.locator('#mgmtSummaryStock')
  await expect(stock).toContainText('₱5.00M')
  await expect(stock).toContainText('3 product families · 14-day lead time')
  await expect(stock).toContainText('At sales value · December 2025')
  await expect(stock).toContainText('FAMILY A, FAMILY B, FAMILY C')
  await expect(stock).toContainText('Candidate for planning review')
  await expect(page.locator('#mgmtSummarySeason')).toContainText('Unavailable')
  await expect(page.locator('#mgmtSummaryMonth')).toContainText('Unavailable')
  await expect(page.locator('#mgmtSummaryTender')).toContainText('Unavailable')
})

test('recorded sales summary sits below the brief with help and no drop-downs', async ({ page }, info) => {
  await mountDashboardHarness(page)
  const hub = page.locator('.analytics-output-hub--overview')
  await expect(hub.getByRole('heading', { name: 'Recorded sales summary' })).toBeVisible()
  const brief = await page.locator('#mgmtSummary').boundingBox()
  expect((await hub.boundingBox())!.y).toBeGreaterThan(brief!.y)
  const sales = hub.locator('[data-analytics-readout="Sales so far"]')
  await expect(sales.locator('.analytics-output-hub__headline')).toHaveText(/^₱[\d,]+/)
  await expect(sales.locator('.analytics-output-hub__note')).toHaveText(/^\d+ of \d+ months recorded$/)
  const change = hub.locator('[data-analytics-readout="Largest month-to-month change"]')
  await expect(change.locator('.analytics-output-hub__headline')).toHaveText(/^[+-]?₱[\d,]+/)
  await expect(change.locator('.analytics-output-hub__note')).toHaveText(/^[A-Z][a-z]{2} .*to [A-Z][a-z]{2} \d{4}$/)
  await expect(hub.locator('.analytics-output-hub__footnote')).toHaveText('Months without records are unknown. Peso figures show sales value.')
  await expect(hub.locator('.analytics-output-hub__menu')).toBeHidden()
  const overview = page.locator('#page-overview')
  await expect(overview.locator('#overviewTrendMeasureSelect')).toBeHidden()
  await expect(overview.locator('.overview-analytics-toggle:visible')).toHaveCount(0)
  // The long KPI, chart and publication notes are hidden.
  for (const sel of ['#overviewComparisonMonths', '#overviewPublicationStrip details', '#overviewTrendComparison details', '[data-overview-trend-notes]']) {
    await expect(overview.locator(sel + ':visible')).toHaveCount(0)
  }
  await expect(overview.locator('#overviewSelectedTrendValues')).toBeHidden()
  const help = hub.locator('.analytics-output-hub__help')
  await help.locator('summary').click()
  await expect(help.getByRole('heading', { name: 'Key terms' })).toBeVisible()
  await hub.screenshot({ path: info.outputPath('recorded-sales-desktop.png') })
  await page.setViewportSize({ width: 390, height: 844 }); await fits(page)
  await hub.screenshot({ path: info.outputPath('recorded-sales-mobile.png') })
})
