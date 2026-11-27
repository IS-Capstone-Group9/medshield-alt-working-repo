import { test, expect, type Page } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic regression fixtures for the minimalist v3 Sales Forecasts -> Outlook redesign.
const validationEvidence = JSON.parse(execFileSync('node', ['--import', 'tsx', '-e', `
  const {benchmarkView,benchmarkNames,monthIndex,monthLabel}=require('./src/forecastEvidence.ts');
  const origin=monthIndex('2026-09');
  const vals=[19.1,9.8,15.0,24.8,16.4,26.05];
  const series=new Map(Array.from({length:72},(_,i)=>[origin-71+i,(i>=66?vals[i-66]:10+((i*3)%9))*1e6]));
  console.log(JSON.stringify({status:'retrospective_benchmark_evidence',publication_status:'unpublished',reporting_coverage_status:'unverified',
    scope:{sector:'All',product:'',metric:'revenue',unit:'PHP'},products:[],models:benchmarkNames,origin:'2026-09',last_actual_period:'2026-09',observed_months:72,
    actuals:[...series].map(([period,actual])=>({period:monthLabel(period),actual})),source:{file:'Synthetic redesign fixture',checksum:'fixture-checksum',as_of:'2026-11-01'},
    limitations:['Synthetic fixture; no source or model approval.'],views:Object.fromEntries([3,6,12].map(h=>[String(h),benchmarkView(series,origin,h,'company','net_sales',monthIndex('2026-11'),true)]))}));
`], { cwd: path.resolve('../backend'), encoding: 'utf8' }))

const quarterlyFixture = {
  latest_period: '2026-09',
  total: {
    covered: 8, coverage_pct: 72.7, wape_pct: 32.6, mean_width_pct: 120,
    monthly_reference_php: 18_520_000,
    test_quarters: [
      { quarter: '2024Q1', actual: 18e6, forecast: 20e6, low: 14e6, high: 28e6, covered: true },
      { quarter: '2024Q2', actual: 22e6, forecast: 21e6, low: 15e6, high: 30e6, covered: true },
      { quarter: '2024Q3', actual: 25e6, forecast: 23e6, low: 16e6, high: 32e6, covered: true },
      { quarter: '2024Q4', actual: 19e6, forecast: 22e6, low: 16e6, high: 31e6, covered: true },
      { quarter: '2025Q1', actual: 20e6, forecast: 21e6, low: 15e6, high: 29e6, covered: true },
      { quarter: '2025Q2', actual: 21e6, forecast: 22e6, low: 15e6, high: 30e6, covered: true },
      { quarter: '2025Q3', actual: 23.5e6, forecast: 22e6, low: 16e6, high: 31e6, covered: true },
      { quarter: '2025Q4', actual: 24.1e6, forecast: 23e6, low: 16e6, high: 32e6, covered: true },
      { quarter: '2026Q1', actual: 29.0e6, forecast: 24e6, low: 17e6, high: 28e6, covered: false },
      { quarter: '2026Q2', actual: 43.8e6, forecast: 26e6, low: 18e6, high: 40e6, covered: false },
      { quarter: '2026Q3', actual: 67.0e6, forecast: 34e6, low: 22e6, high: 58e6, covered: false },
    ],
    next: { quarter: '2026Q4', point_php: 55_600_000, low_php: 31_700_000, high_php: 113_200_000, quarters_used: 11 },
  },
  routine: {
    covered: 3, coverage_pct: 75.0, wape_pct: 22.1, mean_width_pct: 85,
    monthly_reference_php: 7_450_000,
    test_quarters: [
      { quarter: '2025Q4', actual: 16e6, forecast: 17e6, low: 12e6, high: 23e6, covered: true },
      { quarter: '2026Q1', actual: 11.1e6, forecast: 16e6, low: 11e6, high: 22e6, covered: true },
      { quarter: '2026Q2', actual: 15.0e6, forecast: 16e6, low: 11e6, high: 22e6, covered: true },
      { quarter: '2026Q3', actual: 29.3e6, forecast: 19e6, low: 13e6, high: 28e6, covered: false },
    ],
    next: { quarter: '2026Q4', point_php: 22_300_000, low_php: 15_600_000, high_php: 36_800_000, quarters_used: 4 },
  },
  notes: { method: 'Fixture quarterly range.', evidence: 'Synthetic evidence.', limits: 'Revenue planning only.' },
}

const receiptFixture = {
  latest_period: '2026-09',
  month: {
    test: [{ period: '2026-09', actual: 112, forecast: 104.5, low: 82, high: 128, covered: true }],
    backtest: { wape_pct: 14.2, bias_pct: -4.1, coverage_pct: 81.8, covered: 27, scored: 33 },
    reliability: { windows: [{ window: '2026', scored: 9, wape_pct: 15.1, bias_pct: -9.1, coverage_pct: 77.8, covered: 7, mean_range_width_pct: 38, under_forecast_periods: 6, low_count: false }], note: 'Historical check.' },
    next: { period: '2026-10', forecast: 108.4, low: 84, high: 132 },
  },
  quarter: {
    test: [{ period: '2026Q3', actual: 342, forecast: 318.2, low: 266, high: 368, covered: true }],
    backtest: { wape_pct: 12.8, bias_pct: -5.2, coverage_pct: 72.7, covered: 8, scored: 11 },
    reliability: { windows: [{ window: '2026', scored: 3, wape_pct: 14.0, bias_pct: -10.3, coverage_pct: 66.7, covered: 2, mean_range_width_pct: 34, under_forecast_periods: 2, low_count: true }], note: 'Historical check.' },
    next: { period: '2026Q4', forecast: 326.5, low: 278, high: 378 },
  },
  notes: { method: 'Fixture receipts.', evidence: 'Synthetic evidence.', limits: 'Workload planning only.' },
}

const segmentFixture = {
  latest_period: '2026-09',
  segments: [
    { id: 'private', label: 'Private accounts', study_rule_passed: true, backtest: { wape_pct: 9.7, coverage_pct: 81.8, covered: 9, scored: 11 }, next: { period: '2026Q4', forecast: 135.5, low: 109, high: 158 } },
    { id: 'quezon', label: 'Quezon', study_rule_passed: false, backtest: { wape_pct: 15.6, coverage_pct: 72.7, covered: 8, scored: 11 }, next: { period: '2026Q4', forecast: 95.5, low: 81, high: 125 } },
    { id: 'batangas', label: 'Batangas', study_rule_passed: false, backtest: { wape_pct: 18.8, coverage_pct: 72.7, covered: 8, scored: 11 }, next: { period: '2026Q4', forecast: 40.0, low: 28, high: 60 } },
  ],
  notes: { method: 'Fixture segments.', approval: 'Decision 035 bounded planning.', limits: 'Planning only.' },
}

const source = { dataset_id: 'fixture-itemized', fact_version: 0 }
const streamMonths = [
  { period: '2025-10', base_php: 5_200_000, large_php: 2_800_000 },
  { period: '2025-11', base_php: 5_400_000, large_php: 2_700_000 },
  { period: '2025-12', base_php: 5_400_000, large_php: 2_600_000 },
  { period: '2026-01', base_php: 3_700_000, large_php: 6_000_000 },
  { period: '2026-02', base_php: 3_600_000, large_php: 5_900_000 },
  { period: '2026-03', base_php: 3_800_000, large_php: 6_000_000 },
  { period: '2026-04', base_php: 5_100_000, large_php: 9_600_000 },
  { period: '2026-05', base_php: 4_800_000, large_php: 9_200_000 },
  { period: '2026-06', base_php: 5_100_000, large_php: 10_000_000 },
  { period: '2026-07', base_php: 9_800_000, large_php: 12_500_000 },
  { period: '2026-08', base_php: 9_500_000, large_php: 12_200_000 },
  { period: '2026-09', base_php: 10_000_000, large_php: 13_000_000 },
]
const streamsFixture = { source, months: streamMonths, base_next_month_reference_php: 7_450_000, retrospective_lead1: { base: { cases: 6, wape_pct: 36.7 } } }
const breakdownsFixture = { source, large_orders: { chance: { next_month_pct: 66.7, selected_rule: 'share_since_2020' } } }
const readinessFixture = { source, latest_period: '2026-09', next_period: '2026-10', government_range: { for_period: '2026-10', p10_php: 0, p90_php: 6_630_000, months_with_large_order: 17, window_months: 24 } }

async function openOutlook(page: Page) {
  await page.clock.setFixedTime(new Date('2026-11-27T04:00:00Z'))
  await mountDashboardHarness(page, {
    '/api/sales/quarterly-range': quarterlyFixture,
    '/api/sales/receipt-forecast': receiptFixture,
    '/api/sales/segment-receipt-forecast': segmentFixture,
    '/api/sales/sales-streams': streamsFixture,
    '/api/sales/diagnostic-breakdowns': breakdownsFixture,
    '/api/sales/readiness': readinessFixture,
    '/api/sales/forecast-validation': validationEvidence,
  })
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.evaluate(data => (window as any).setForecastValidationData(data), validationEvidence)
  await expect(page.locator('#qrMetrics')).toBeVisible()
  await expect(page.locator('#rfMetrics')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

test('minimalist v3 Outlook views render hairline ledger strips, synchronized toggles, and zero axe violations', async ({ page }, info) => {
  test.setTimeout(120_000) // six axe scans across three views at two widths
  await page.setViewportSize({ width: 1440, height: 1050 })
  await openOutlook(page)
  await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })

  // 1. Quarterly outlook: shared scales, quarter ticks, segmented toggle, and lower reference split
  await expect(page.locator('#qrTotalScale .forecast-hairline-scale')).toBeVisible()
  await expect(page.locator('#qrRoutineScale .forecast-hairline-scale')).toBeVisible()
  await expect(page.locator('#qrCovTicks .forecast-tick-row i')).toHaveCount(11)
  await expect(page.locator('.forecast-quarter-side #qrReference')).toBeVisible()
  await expect(page.locator('#qrMonthly')).toHaveText('₱7.5M')
  await page.locator('#page-forecast').screenshot({ path: info.outputPath('real-quarterly-1440.png') })

  await page.locator('[data-qr-series="routine"]').click()
  await expect(page.locator('#qrSeries')).toHaveValue('routine')
  await expect(page.locator('[data-qr-series="routine"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#qrCovBasis')).toHaveText('Routine sales')
  await expect(page.locator('#qrCovTicks .forecast-tick-row i')).toHaveCount(4)

  // Shortcut from Monthly routine baseline switches directly to Routine & large orders
  await page.locator('#qrReference [data-forecast-outlook="routine"]').click()
  await expect(page.locator('#fgMetrics')).toBeVisible()
  await expect(page.locator('#fgChanceTicks .forecast-tick-row i')).toHaveCount(12)
  await expect(page.locator('#fgRangeTrack')).toBeVisible()
  await expect(page.locator('#fgFreqWrap')).toBeVisible()
  await page.locator('#page-forecast').screenshot({ path: info.outputPath('real-routine-1440.png') })

  await page.locator('[data-fg-group="month"]').click()
  await expect(page.locator('#fgGroup')).toHaveValue('month')
  await expect(page.locator('[data-fg-group="month"]')).toHaveAttribute('aria-pressed', 'true')

  // 2. Monthly estimates: chronological ribbon (Recorded -> 3 Candidate) + error bars
  await page.getByRole('button', { name: 'Monthly estimates', exact: true }).click()
  await expect(page.locator('#forecastMonthlyMetrics .forecast-t-step')).toHaveCount(4)
  await expect(page.locator('#forecastMonthlyMetrics .forecast-t-step.is-gap')).toHaveCount(0)
  await expect(page.locator('#forecastMonthlyErrorTrack')).toBeVisible()
  await expect(page.locator('#forecastMonthlyEstFill')).toBeVisible()
  await page.locator('#page-forecast').screenshot({ path: info.outputPath('real-monthly-1440.png') })

  // Check WCAG 2.1 AA across all three Outlook views at 1440px and 390px
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    for (const viewName of ['Quarterly outlook', 'Monthly estimates', 'Routine & large orders']) {
      await page.getByRole('button', { name: viewName, exact: true }).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${viewName} overflow at ${width}px`).toBeLessThanOrEqual(1)
      const violations = await page.locator('#page-forecast').evaluate(async element => {
        const result = await (window as any).axe.run(element, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
        return result.violations.map((v: any) => ({ id: v.id, targets: v.nodes.map((n: any) => n.target) }))
      })
      expect(violations, `${viewName} axe at ${width}px`).toEqual([])
    }
    if (width === 390) {
      await page.getByRole('button', { name: 'Quarterly outlook', exact: true }).click()
      await page.locator('#page-forecast').screenshot({ path: info.outputPath('real-quarterly-390.png') })
    }
  }
})
