import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Decision 075: contract totals appear beside itemized net sales (synthetic amounts; layout and arithmetic only).
test.beforeEach(async ({ page }) => { await page.addInitScript(() => window.history.replaceState(null, '', '?overview=classic')) })
const M = 1_000_000
const CUR: Record<string, number> = { '2025-10': 4, '2025-11': 5, '2025-12': 6, '2026-01': 3, '2026-02': 8, '2026-03': 2, '2026-04': 4, '2026-05': 12, '2026-06': 9, '2026-07': 10, '2026-08': 7, '2026-09': 11 }
const PRIOR: Record<string, number> = { '2024-10': 2, '2024-11': 2, '2024-12': 3, '2025-01': 2, '2025-02': 4, '2025-03': 2, '2025-04': 2, '2025-05': 6, '2025-06': 3, '2025-07': 5, '2025-08': 4, '2025-09': 5 }
const rows = () => [...Object.entries(PRIOR), ...Object.entries(CUR)].map(([period, v]) => ({ period, revenue: v * M, income: v * M * 0.5, margin_revenue_basis: v * M }))
const CONTRACTS = {
  status: 'contract_totals',
  months: [{ period: '2024-12', rows: 10, net: 3 * M, rows_dated_dec_31: 8 }, { period: '2025-07', rows: 20, net: 6 * M, rows_dated_dec_31: 0 }, { period: '2025-12', rows: 5, net: 2 * M, rows_dated_dec_31: 5 }],
  years: [{ year: '2024', rows: 10, net: 3 * M }, { year: '2025', rows: 25, net: 8 * M }],
  stated: [{ year: '2025', stated_net: 70 * M }],
  totals: { rows: 35, net: 11 * M, rows_dated_dec_31: 13 },
  notes: { scope: '', dates: '', stated: '', exclusions: '' },
}

async function open(page: Page, contracts: unknown = CONTRACTS) {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mountDashboardHarness(page, contracts ? { '/api/sales/contract-totals': contracts } : {})
  await page.evaluate(({ monthly }) => {
    const app = window as any
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' } }
    const daily = monthly.map((row: any) => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' }))
    app.setOverviewSectorData({ daily, source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
    app.applyDatasetPatch({ release, monthly, year_summary: [] })
    app.showPage('overview'); app.setDescriptivePeriod('all'); app.setDescriptiveGranularity('monthly'); app.buildCharts()
  }, { monthly: rows() })
  await expect(page.locator('#overviewMonthly')).toBeVisible()
}
const datasets = (page: Page) => page.evaluate(() => (window as any).Chart.getChart(document.getElementById('ovmChart')).data.datasets.map((d: any) => ({ label: d.label, data: d.data })))

test('monthly trend stacks contract totals on itemized sales and names the posting-date caveat', async ({ page }) => {
  await open(page)
  await expect.poll(async () => (await datasets(page)).map((d: any) => d.label)).toContain('Contracts')
  const ds = await datasets(page), labels = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('ovmChart')).data.labels)
  const contracts = ds.find((d: any) => d.label === 'Contracts')!.data, i = labels.indexOf('Jul 2025')
  expect(contracts[i]).toEqual([5 * M, 11 * M])
  await expect(page.locator('#ovmLegend')).toContainText('Contract sales (totals only, stacked)')
  await expect(page.locator('#ovmPerformance .chart-business-answer')).toHaveCount(0)
  await expect(page.locator('#ovmPerformance .ovm-hint')).toContainText('13 contract rows are dated 31 December')
  await expect(page.locator('#ovmTable thead')).toContainText('Contract sales (totals only)')
  await expect(page.locator('#ovmTable')).toContainText('₱6,000,000')
  await page.locator('#ovmChartWrap').screenshot({ path: test.info().outputPath('monthly.png') })
})

test('yearly chart adds the contract band and the company-stated marker; gross profit stays itemized', async ({ page }) => {
  await open(page)
  await page.locator('#ovmInterval button[data-g="yearly"]').click()
  await expect.poll(async () => (await datasets(page)).map((d: any) => d.label)).toEqual(expect.arrayContaining(['With contracts', 'Company-stated']))
  await expect(page.locator('#ovmTable thead')).toContainText('Itemized + contracts')
  await expect(page.locator('#ovmTable thead')).toContainText('Company-stated (unverified)')
  await page.locator('#ovmChartWrap').screenshot({ path: test.info().outputPath('yearly.png') })
  await page.locator('#ovmMeasure button[data-m="profit"]').click()
  expect((await datasets(page)).map((d: any) => d.label)).not.toContain('With contracts')
})

test('contract totals unavailable keeps itemized sales and says so', async ({ page }) => {
  await open(page, null)
  await expect(page.locator('#ovmPerformance .chart-business-answer')).toHaveCount(0)
  await expect(page.locator('#ovmPerformance .ovm-hint')).toContainText('Contract totals are unavailable; itemized sales only.')
  expect((await datasets(page)).map((d: any) => d.label)).not.toContain('Contracts')
})
