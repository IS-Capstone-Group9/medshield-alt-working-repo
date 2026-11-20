import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { mountDashboardHarness } from './helpers/dashboard-harness'
import { sumRegional } from '../services/api/regional-sales-model'
import type { AreaPriorityData } from '../services/api/area-priority-model'

// These invented fixtures exercise presentation contracts only, never warehouse or model acceptance.
function policy(lead = 14) {
  const families = Array.from({ length: 23 }, (_, i) => ({
    family: i === 0 ? 'SYNTHETIC FAMILY WITH A LONG NAME FOR RESPONSIVE TABLE REVIEW' : `SYNTHETIC FAMILY ${i + 1}`,
    xyz_class: i % 3 === 0 ? 'X' : i % 3 === 1 ? 'Y' : 'Z', service_target: i % 3 === 2 ? .9 : .95,
    monthly_demand_php: 1000 + i, safety_stock_php: 200 + lead, order_up_to_php: 1200 + i + lead, months_of_cover: 1.2,
  }))
  const sum = (key: 'monthly_demand_php' | 'safety_stock_php' | 'order_up_to_php') => families.reduce((total, family) => total + family[key], 0)
  return {
    origin_period: '2026-09', class_year: 2025, lead_days: lead, families,
    totals: { families: families.length, monthly_demand_php: sum('monthly_demand_php'), safety_stock_php: sum('safety_stock_php'), order_up_to_php: sum('order_up_to_php') },
    backtest: { first_origin: '2024-01', last_origin: '2025-12', family_months: 552, cycle_service: .91, fill_rate: .93, pooled_target: .94, by_class: { X: { family_months: 192, cycle_service: .95, fill_rate: .98 } }, uniform_rule: null },
    mapping: { sha256: 'a'.repeat(64) },
  }
}

const streams = {
  threshold_php: 500000, source: { dataset_id: 'synthetic-streams-fixture', fact_version: 0 },
  months: Array.from({ length: 13 }, (_, i) => ({ period: `${2025 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`, base_php: 1000, large_php: 4000, total_php: 5000, large_documents: 2 })),
  totals: { base_php: 13000, large_php: 52000, total_php: 65000, large_documents: 26 }, base_next_month_reference_php: 1000,
  retrospective_lead1: { base: { cases: 12, wape_pct: 10, bias_pct: 2 }, total: { cases: 12, wape_pct: 30, bias_pct: -5 } },
  large_order_patterns: [{ area: 'SYNTHETIC CHANNEL WITH A LONG LABEL FOR RESPONSIVE TABLE REVIEW', documents: 26, net_php: 52000, months_with_large: 13, recent24_share_pct: 54.2, median_gap_recorded_months: null, last_month: '2026-01', typical_large_php: 4000 }],
}

function area(): AreaPriorityData {
  // The current validator pins cohort size/totals. Synthetic rows meet that envelope without copying source records.
  const mappings = ['QUEZON', 'BATANGAS', 'CAVITE', 'LAGUNA', 'RIZAL', 'MARINDUQUE', 'ORIENTAL MINDORO', 'CAMARINES NORTE', 'CAMARINES SUR'].map((recorded_label, i) => ({
    recorded_label, province: recorded_label, region: i < 5 ? 'CALABARZON' : i < 7 ? 'MIMAROPA' : 'BICOL', delivery_meaning: 'user_confirmed',
  }))
  const unallocated_labels = Array.from({ length: 13 }, (_, i) => `SYNTHETIC UNALLOCATED ${i + 1}`)
  const labels = [...mappings.map(row => row.recorded_label), ...unallocated_labels.slice(0, 3)]
  const area_months = labels.flatMap((name, index) => Array.from({ length: 86 }, (_, month) => {
    const first = index === 0 && month === 0
    return {
      area: name, region: mappings.find(row => row.recorded_label === name)?.region ?? 'UNALLOCATED',
      period: `${2019 + Math.floor(month / 12)}-${String(month % 12 + 1).padStart(2, '0')}`,
      records: first ? 39140 : 1, net_eligible_records: first ? 38255 : 1, margin_eligible_records: 1, unreviewed_records: 0,
      net_sales_php: first ? '638014320.530000' : '1.000000', gross_profit_php: '0.500000', margin_revenue_basis_php: '1.000000',
    }
  }))
  const regions = ['CALABARZON', 'MIMAROPA', 'BICOL', 'UNALLOCATED']
  const periods = [...new Set(area_months.map(row => row.period))]
  const months = regions.flatMap(region => periods.map(period => sumRegional(area_months.filter(row => row.region === region && row.period === period), region, period)))
  const company = sumRegional(months)
  return {
    status: 'confirmed_area_priority_review', area_months, account_identity_available: false, forecast_approved: false,
    interpretation: 'observed_signed_area_net_abc_not_predictive_not_inventory_slow_movers',
    regional: {
      status: 'user_confirmed_regional_financial_review',
      scope: { unit: 'PHP', contracts_excluded: true, source_completeness: 'unknown', filter_policy: 'fixed_itemized_all_buyers_independent_of_analysis_filters', mapping_evidence: 'Synthetic fixture only', financial_publication_approved: false, forecast_approved: false, external_join_approved: false },
      source: { dataset_id: 'a'.repeat(64), fact_table: 'synthetic.gold', fact_version: 0, policy_version: 'fixture', receipt_sha256: 'b'.repeat(64), mapping_sha256: 'c'.repeat(64), mapping_table: 'synthetic.mapping', current_monthly_sha256: 'd'.repeat(64), calendar_start: periods[0], calendar_end: periods.at(-1)!, source_months: periods.length },
      mappings, unallocated_labels, company, months,
      summaries: regions.map(region => sumRegional(months.filter(row => row.region === region), region)),
      coverage: { confirmed_labels: 9, total_labels: 22, mapped_records: company.records - 258, retained_records: company.records, mapped_record_pct: 0, mapped_signed_net_sales_php: '638015093.530000' }, limitations: ['Synthetic fixture only'],
    },
  }
}

const signals = { release_id: 'synthetic-signal-release', rsi: [{ area: 'QUEZON', month: '2026-01', rsi: .5 }, { area: 'QUEZON', month: '2026-02', rsi: .75 }], dii_pending: [{ area: 'QUEZON' }] }
const responses = () => ({ '/api/sales/prescriptive-policy': policy(), '/api/sales/sales-streams': streams, '/api/sales/confirmed-area-priority': area(), '/api/sales/territory-signals': signals })

async function openPage(page: Page, id: string) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator(`[data-dashboard-page="${id}"]`).click()
}

async function download(page: Page, selector: string) {
  const pending = page.waitForEvent('download')
  await page.locator(selector).click()
  return readFile((await (await pending).path())!, 'utf8')
}

async function fits(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
}

test('Forecast supporting tables start closed and keep readouts when opened by keyboard on mobile', async ({ page }) => {
  await mountDashboardHarness(page, responses())
  await openPage(page, 'forecast')
  await page.locator('#salesStreamsContext > summary').press('Enter')
  await expect(page.locator('#salesStreamsShare')).toHaveText('20.0%')
  await expect(page.locator('#salesStreamsDocs')).toHaveText('26 · 80.0% of net')
  const before = await page.locator('#salesStreams .streams-metrics dd').allTextContents()
  const monthly = page.locator('#salesStreamsMonthlyDetails'), patterns = page.locator('#salesStreamsPatternsDetails')
  await expect(monthly).not.toHaveAttribute('open', '')
  await expect(patterns).not.toHaveAttribute('open', '')
  await expect(page.locator('#salesStreamsTable')).toBeHidden()
  await expect(page.locator('#salesStreamsPatterns')).toBeHidden()
  await expect(page.locator('#salesStreams > .chart-subtitle')).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  await monthly.locator('> summary').press('Enter')
  await patterns.locator('> summary').press('Space')
  await expect(page.locator('#salesStreamsTable tbody tr')).toHaveCount(12)
  await expect(page.locator('#salesStreamsTable tbody tr').first()).toContainText('2026-01')
  await expect(page.locator('#salesStreamsPatterns tbody')).toContainText('Single occurrence')
  for (const name of ['Routine and large-order sales by month', 'Large-order frequency by label']) {
    const region = page.getByRole('region', { name, exact: true })
    await region.focus()
    await expect(region).toBeFocused()
  }
  await fits(page)
  await monthly.locator('> summary').press('Space')
  await patterns.locator('> summary').press('Enter')
  await expect(page.locator('#salesStreams .streams-metrics dd')).toHaveText(before)
})

test('Planning pages family rows while exporting the complete cohort from closed details', async ({ page }) => {
  await mountDashboardHarness(page, responses())
  await openPage(page, 'inventory')
  await expect(page.locator('#stockPolicyCards strong').first()).toHaveText('23')
  const details = page.locator('#stockPolicyFamilyDetails')
  await expect(details).not.toHaveAttribute('open', '')
  await expect(page.locator('#stockPolicyTable')).toBeHidden()
  await expect(page.locator('#stockPolicyLead')).toBeVisible()
  const csv = (await download(page, '#stockPolicyExport')).replace(/^\uFEFF/, '').trim().split(/\r?\n/)
  expect(csv).toHaveLength(24)
  expect(csv.at(-1)).toContain('SYNTHETIC FAMILY 23')
  expect(csv[1]).toContain(',14,candidate_not_a_purchase_order')
  const before = await page.locator('#stockPolicyCards strong').allTextContents()
  await details.locator('> summary').press('Enter')
  await expect(page.locator('#stockPolicyTable tbody tr')).toHaveCount(10)
  await expect(page.locator('#stockPolicyFamilyStatus')).toContainText('1–10 of 23')
  await page.locator('#stockPolicyFamilyNext').click()
  await expect(page.locator('#stockPolicyFamilyStatus')).toContainText('11–20 of 23')
  await page.locator('#stockPolicyFamilyNext').click()
  await expect(page.locator('#stockPolicyTable tbody tr')).toHaveCount(3)
  await expect(page.locator('#stockPolicyFamilyStatus')).toContainText('21–23 of 23')
  await expect(page.locator('#stockPolicyFamilyNext')).toBeDisabled()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('#stockPolicyFamilyPrevious').press('Enter')
  await page.locator('#stockPolicyFamilyPrevious').press('Enter')
  const region = page.getByRole('region', { name: 'Estimated stock value per product family', exact: true })
  await region.focus()
  await expect(region).toBeFocused()
  await fits(page)
  await details.locator('> summary').press('Space')
  await expect(page.locator('#stockPolicyCards strong')).toHaveText(before)
})

test('a pending lead-time change clears old stock values and export before failure and recovery', async ({ page }) => {
  await mountDashboardHarness(page, responses())
  await openPage(page, 'inventory')
  await expect(page.locator('#stockPolicyExport')).toBeEnabled()
  let release!: () => void
  const held = new Promise<void>(resolve => { release = resolve })
  await page.route('http://fixture.gateway/api/sales/prescriptive-policy?lead_days=30', async route => {
    await held
    await route.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: '{"error":"Synthetic warehouse failure"}' })
  })
  await page.selectOption('#stockPolicyLead', '30')
  await expect(page.locator('#stockPolicyStatus')).toContainText('Loading')
  await expect(page.locator('#stockPolicyCards')).toBeHidden()
  await expect(page.locator('#stockPolicyBacktest')).toBeHidden()
  await expect(page.locator('#stockPolicyTable')).toBeEmpty()
  await expect(page.locator('#stockPolicyExport')).toBeDisabled()
  release()
  await expect(page.locator('#stockPolicyStatus')).toContainText('unavailable')
  await expect(page.locator('#stockPolicyCards')).toBeHidden()
  await page.selectOption('#stockPolicyLead', '14')
  await expect(page.locator('#stockPolicyExport')).toBeEnabled()
  await expect(page.locator('#stockPolicyStatus')).toContainText('14-day lead time')
  await expect(page.locator('#stockPolicyCards strong').first()).toHaveText('23')
})

test('Area keeps ranking and native export available with RSI closed and fits its open proxy detail on mobile', async ({ page }) => {
  await mountDashboardHarness(page, responses())
  await openPage(page, 'territory')
  await expect(page.locator('#areaReviewYear')).toBeEnabled()
  await page.selectOption('#areaReviewYear', 'all')
  await expect(page.locator('#areaReviewCompany')).toHaveText('₱638,015,351.53')
  await expect(page.locator('#areaReviewTable tbody tr')).toHaveCount(9)
  const detail = page.locator('#areaReviewSignalsDetails')
  await expect(detail).not.toHaveAttribute('open', '')
  await expect(page.locator('#areaReviewSignals')).toBeHidden()
  const ranking = await page.locator('#areaReviewTable').textContent() ?? ''
  expect(await download(page, '#areaReviewExport')).toContain('"QUEZON"')
  await page.setViewportSize({ width: 390, height: 844 })
  await detail.locator('> summary').press('Enter')
  await expect(detail).toContainText('not measured rainfall, demand or a forecast input')
  await expect(page.locator('#areaReviewSignalStatus')).toContainText('DII withheld')
  await expect(page.locator('#areaReviewSignals tbody tr').first()).toContainText('0.625')
  const region = page.getByRole('region', { name: 'Rainfall severity by delivery area', exact: true })
  await region.focus()
  await expect(region).toBeFocused()
  await fits(page)
  await detail.locator('> summary').press('Space')
  await expect(page.locator('#areaReviewTable')).toHaveText(ranking)
})

test('Area reload clears stale source and RSI rows, reports failures, and recovers independently', async ({ page }) => {
  await mountDashboardHarness(page, responses())
  await openPage(page, 'territory')
  await expect(page.locator('#areaReviewExport')).toBeEnabled()
  await page.selectOption('#areaReviewYear', 'all')
  await page.locator('#areaReviewSignalsDetails > summary').click()
  await expect(page.locator('#areaReviewSignals tbody tr')).toHaveCount(1)
  let release!: () => void
  const held = new Promise<void>(resolve => { release = resolve })
  const matcher = /http:\/\/fixture\.gateway\/api\/sales\/(confirmed-area-priority|territory-signals)$/
  await page.route(matcher, async route => {
    await held
    await route.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: '{"error":"Synthetic warehouse failure"}' })
  })
  await page.locator('#areaReviewReload').click()
  await expect(page.locator('#areaReviewCompany')).toHaveText('Unavailable')
  await expect(page.locator('#areaReviewSignals')).toBeEmpty()
  await expect(page.locator('#areaReviewExport')).toBeDisabled()
  release()
  await expect(page.locator('#areaReviewStatus')).toContainText('unavailable')
  await expect(page.locator('#areaReviewSignalStatus')).toContainText('unavailable')
  await expect(page.locator('#areaReviewTable')).toBeEmpty()
  await page.unroute(matcher)
  await page.locator('#areaReviewReload').click()
  await expect(page.locator('#areaReviewExport')).toBeEnabled()
  await expect(page.locator('#areaReviewCompany')).toHaveText('₱638,015,351.53')
  await expect(page.locator('#areaReviewSignals tbody tr')).toHaveCount(1)
  await page.route('http://fixture.gateway/api/sales/territory-signals', route => route.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: '{"error":"Synthetic signal failure"}' }))
  await page.locator('#areaReviewReload').click()
  await expect(page.locator('#areaReviewSignalStatus')).toContainText('unavailable')
  await expect(page.locator('#areaReviewExport')).toBeEnabled()
  await expect(page.locator('#areaReviewTable tbody tr')).toHaveCount(9)
  await expect(page.locator('#areaReviewSignals')).toBeEmpty()
})
