import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fixtureDashboard, mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic amounts; presentation and interaction contracts only.
const surgePayload = JSON.parse(readFileSync(path.resolve('../outputs/surge_preparedness_20261117/surge_payload.json'), 'utf8'))
const surge = { ...surgePayload, preparedness_window_months: [6, 7, 8, 9, 10, 11], readiness_actions: ['Confirm supplier stock and lead time.', 'Check expiry dates.', 'Plan for a large order.'], evidence_note: 'Sales do not rise in disease seasons.', coverage_note: '2024–2025 understated.', source: { payload_sha256: 'f'.repeat(64), dataset_id: 'synthetic' },
  scenarios: [{ category: 'ANTIBACTERIAL', diseases: ['Leptospirosis'], surge_months: [8, 9, 10, 11], months_used: 20, mean_routine_php: 500000, other_months_used: 40, other_months_mean_routine_php: 500000, peak_vs_other_ratio: 1 }] }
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
  await page.getByRole('button', { name: 'Routine & large orders', exact: true }).click()
  await page.locator('#readinessPanelContext > summary').click()
  const r = page.locator('#readinessPanel')
  await expect(r.locator('#readinessBody')).toBeVisible()
  await expect(r.locator('.pk-card').nth(1)).toContainText('9.1%')
  await expect(r.locator('#readinessTrack [role="listitem"]')).toHaveCount(12)
  await expect(r.locator('.pk-card').nth(2)).toContainText('₱0–₱6.00M')
  await r.screenshot({ path: test.info().outputPath('readiness.png') })
  await page.getByRole('tab', { name: 'Past accuracy' }).click()
  await expect(r).toBeHidden()
  await page.getByRole('tab', { name: 'Research', exact: true }).click()
  const m = page.locator('#modelRegister')
  await expect(m.locator('#modelRegisterRows tr')).toHaveCount(4)
  await expect(m.locator('#modelRegisterRows')).toContainText('Failed test')
  await m.locator('[data-filter="kept"]').click()
  await expect(m.locator('#modelRegisterRows tr')).toHaveCount(2)
  await expect(m.locator('#modelRegisterShown')).toHaveText('Showing 2 of 4 models.')
  await m.locator('[data-filter="benchmark"]').click()
  await expect(m.locator('#modelRegisterRows tr')).toHaveCount(1)
  await expect(m.locator('#modelRegisterShown')).toHaveText('Showing 1 of 4 models.')
  await m.locator('[data-filter="all"]').click()
  await m.locator('#modelRegisterSearch').fill('sarima')
  await expect(m.locator('#modelRegisterRows tr')).toHaveCount(1)
  await m.locator('#modelRegisterSearch').fill('')
  await m.screenshot({ path: test.info().outputPath('models.png') })
  await page.setViewportSize({ width: 390, height: 844 }); await fits(page)
})

test('readiness panel renders minimalist v2 layout, dark-navy header, and fails closed on outage', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/readiness': readiness })
  await open(page, 'forecast')
  await page.getByRole('button', { name: 'Routine & large orders', exact: true }).click()
  await page.locator('#readinessPanelContext > summary').click()
  const r = page.locator('#readinessPanel')
  await expect(r.locator('.rd-head')).toHaveCSS('background-color', 'rgb(15, 42, 68)')
  await expect(r.locator('.rd-badge')).toHaveText('Candidate')
  await expect(r.locator('#readinessTrack svg [role="listitem"]')).toHaveCount(12)
  await expect(r.locator('#readinessGovBars svg')).toBeVisible()
  await expect(r.locator('#readinessSource')).toContainText('Planning only, not purchase orders')
  await fits(page)
  await page.setViewportSize({ width: 390, height: 844 }); await fits(page)

  // Fail-closed unavailable state
  await page.setViewportSize({ width: 1280, height: 900 })
  await mountDashboardHarness(page)
  await open(page, 'forecast')
  await page.getByRole('button', { name: 'Routine & large orders', exact: true }).click()
  await page.locator('#readinessPanelContext > summary').click()
  await expect(r.locator('#readinessBody')).toBeHidden()
  await expect(r.locator('#readinessStatus')).toContainText('Readiness outputs unavailable')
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
  await expect(month).toContainText('Season readiness')
  await expect(month.locator('.ms-big')).toHaveText('0 of 1')
  await expect(month.locator('.ms-bars dt').first()).toHaveText('Antibacterials')
  await expect(month.locator('.ms-amt').first()).toHaveText('₱500,000')
  const tender = m.locator('#mgmtSummaryTender')
  await expect(tender).toContainText('₱0–₱6.00M')
  await expect(tender).toContainText('Range for January 2026')
  await expect(tender).toContainText('actual orders can exceed this range')
  await expect(tender).toContainText('Large government orders in 14 of 24 months')
  // The failed policy source affects only its own strip.
  await expect(m.locator('#mgmtSummaryStock')).toContainText('Candidate stock target')
  await expect(m.locator('#mgmtSummaryStock')).toContainText('Unavailable')
  await expect(m.locator('#mgmtSummaryFoot')).toContainText('For planning review only')
  const box = async (sel: string) => (await m.locator(sel).boundingBox())!
  const [extra, gov] = [await box('#mgmtSummaryMonth'), await box('#mgmtSummaryTender')]
  expect(extra.width).toBeGreaterThan(gov.width)
  expect(Math.abs(extra.y - gov.y)).toBeLessThan(2)
  await expect(m.locator('#mgmtSummaryTitle')).toHaveCSS('font-size', '17px')
  await expect(m.locator('.ms-banner')).toHaveCSS('background-color', 'rgb(15, 42, 68)')
  await expect(m.locator('#mgmtSummaryPurpose')).toContainText('what to check before ordering')
  const details = m.locator('#mgmtSummaryDetails')
  await expect(details).not.toHaveAttribute('open', '')
  await expect(details.locator('> summary')).toBeVisible()
  await expect(m.locator('#mgmtSummaryScenarioDetails table')).toBeHidden()
  await expect(m.locator('.ms-print-source')).toBeHidden()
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
  await expect(m.locator('.ms-print-source')).toBeVisible()
  await expect(m.locator('.ms-print-source')).toContainText('Disease and weather inform preparation')
  await expect(page.locator('.sidebar, nav').first()).toHaveCSS('visibility', 'hidden')
  await expect(page.locator('.analytics-output-hub--overview')).toHaveCSS('visibility', 'hidden')
  await page.emulateMedia({ media: 'screen' })
  await details.locator('> summary').press('Enter')
  await expect(m.locator('#mgmtSummaryReadinessDetails')).toContainText('December 2025 · ₱5.00M recorded')
  await expect(m.locator('#mgmtSummaryReadinessDetails')).toContainText('12-month error · 9.1% vs 31.2% for six-month average')
  await expect(m.getByRole('heading', {name:'Example only',exact:true})).toBeVisible()
  await expect(m.locator('.ms-example')).toContainText('the comparison is 1.00×')
  await expect(m.getByRole('region', {name:'Usual routine sales in peak and other months'})).toBeVisible()
  await expect(m.locator('#mgmtSummaryScenarioDetails tbody tr').first()).toHaveText('Antibacterials₱500,000.00₱500,000.001.00× other months')
  await details.locator('> summary').press('Space')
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
  await expect(stock).toContainText('3 product families · Assumed 14-day lead time')
  await expect(stock).toContainText('At sales value · December 2025')
  await page.locator('#mgmtSummaryDetails > summary').press('Enter')
  await expect(page.locator('#mgmtSummaryStockDetails')).toContainText('FAMILY A, FAMILY B, FAMILY C')
  await expect(page.locator('#mgmtSummaryStockDetails')).toContainText('Candidate for planning review')
  await expect(page.locator('#mgmtSummarySeason')).toContainText('Unavailable')
  await expect(page.locator('#mgmtSummaryMonth')).toContainText('Unavailable')
  await expect(page.locator('#mgmtSummaryTender')).toContainText('Unavailable')
})

for (const width of [320, 390, 580, 1024, 1440]) test(`planning brief matches the Overview rhythm and fits at ${width}px`, async ({page}, info) => {
  await page.setViewportSize({width,height:1000})
  await page.clock.setFixedTime(new Date('2026-09-10T12:00:00+08:00'))
  await mountDashboardHarness(page, {'/api/sales/surge-preparedness':surge,'/api/sales/readiness':readiness,'/api/sales/prescriptive-policy':policy})
  const brief=page.locator('#mgmtSummary')
  await expect(brief.locator('#mgmtSummaryGrid')).toBeVisible()
  await expect(brief.locator('#mgmtSummaryMonth .ms-big')).toHaveText('0 of 1')
  await expect(brief.locator('#mgmtSummaryStock .ms-big')).toHaveText('₱5.00M')
  await expect(brief.locator('.ms-banner')).toHaveCSS('background-color','rgb(15, 42, 68)')
  await expect(brief.locator('#mgmtSummaryTitle')).toHaveCSS('font-size','17px')
  await expect(brief).toHaveCSS('padding',width<=600?'16px':'20px')
  await expect(brief.locator('#mgmtSummaryDetails')).not.toHaveAttribute('open','')
  const a=await brief.boundingBox(),b=await page.locator('#overviewCalendarCard').boundingBox()
  expect(Math.abs(a!.x-b!.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(a!.width-b!.width)).toBeLessThanOrEqual(1)
  await fits(page)
  // Keep the fixed global navigation out of this isolated component preview.
  await brief.screenshot({path:info.outputPath(`planning-brief-${width}.png`),style:'.topbar{visibility:hidden!important}'})
})

test('planning brief keeps a missing scenario value unavailable and real zero visible', async ({page}) => {
  await page.clock.setFixedTime(new Date('2026-09-10T12:00:00+08:00'))
  const partial={...surge,scenarios:[{...surge.scenarios[0],mean_routine_php:null,other_months_mean_routine_php:null,peak_vs_other_ratio:null},
    {...surge.scenarios[0],category:'RESPIRATORY',mean_routine_php:100000,other_months_mean_routine_php:50000,peak_vs_other_ratio:2}]}
  await mountDashboardHarness(page,{'/api/sales/surge-preparedness':partial})
  await expect(page.locator('#mgmtSummaryMonth .ms-big')).toHaveText('1 of 2')
  await expect(page.locator('#mgmtSummaryMonth .ms-amt')).toHaveText(['₱100,000','Unavailable'])
  await page.locator('#mgmtSummaryDetails > summary').press('Enter')
  await expect(page.locator('#mgmtSummaryScenarioDetails tbody')).toContainText('Unavailable')
  await expect(page.locator('#mgmtSummaryScenarioDetails tbody')).toContainText('2.00× other months')

  await mountDashboardHarness(page,{'/api/sales/surge-preparedness':{...surge,scenarios:[{...surge.scenarios[0],mean_routine_php:0,other_months_mean_routine_php:0,peak_vs_other_ratio:null}]}})
  await expect(page.locator('#mgmtSummaryMonth .ms-amt')).toHaveText('₱0')
})

test('planning brief explains its purpose when all analytical sections are unavailable', async ({page}) => {
  await mountDashboardHarness(page)
  for(const id of ['Season','Month','Tender','Stock'])await expect(page.locator('#mgmtSummary'+id)).toContainText('Unavailable')
  await expect(page.locator('#mgmtSummary .ms-big,#mgmtSummary .ms-mid')).toHaveCount(0)
  await expect(page.locator('#mgmtSummaryPurpose')).toContainText('what to check before ordering')
  await page.locator('#mgmtSummaryDetails > summary').press('Enter')
  await expect(page.getByRole('heading',{name:'Example only',exact:true})).toBeVisible()
  await expect(page.locator('#mgmtSummary .ms-example')).toContainText('not your stock recommendation or purchase budget')
})

test('Overview shows recorded sales once and keeps legacy notes hidden', async ({ page }, info) => {
  await mountDashboardHarness(page)
  const summary = page.locator('#ovmKpis')
  await expect(summary).toHaveCount(1)
  await expect(summary.locator('.ovm-kpilabel')).toHaveText(['Net sales', 'Sales growth', 'Latest gross margin', 'Sales records'])
  const fixture = fixtureDashboard().snapshot
  await expect(summary.locator('.ovm-kpivalue').first()).toHaveText(`₱${(fixture.totals.total_revenue / 1e6).toFixed(1)}M`)
  await expect(summary.locator('.ovm-kpivalue').nth(3)).toHaveText(`${fixture.monthly.length} of ${fixture.monthly.length}`)
  await expect(page.getByRole('heading', { name: 'Recorded sales summary', exact: true })).toHaveCount(0)
  await expect(page.locator('#mgmtSummary')).toBeVisible()
  const overview = page.locator('#page-overview')
  await expect(overview.locator('#overviewTrendMeasureSelect')).toBeHidden()
  await expect(overview.locator('.overview-analytics-toggle:visible')).toHaveCount(0)
  // The long KPI, chart and publication notes are hidden.
  for (const sel of ['#overviewComparisonMonths', '#overviewPublicationStrip details', '#overviewTrendComparison details', '[data-overview-trend-notes]']) {
    await expect(overview.locator(sel + ':visible')).toHaveCount(0)
  }
  await expect(overview.locator('#overviewSelectedTrendValues')).toBeHidden()
  await summary.screenshot({ path: info.outputPath('recorded-sales-desktop.png') })
  await page.setViewportSize({ width: 390, height: 844 }); await fits(page)
  await summary.screenshot({ path: info.outputPath('recorded-sales-mobile.png') })
})
