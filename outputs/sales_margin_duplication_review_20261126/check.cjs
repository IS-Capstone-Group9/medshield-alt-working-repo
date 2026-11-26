// Isolated presentation audit using the existing real-runtime fixture harness.
const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')
const assert = require('node:assert/strict')
const frontendRequire = createRequire(path.resolve('package.json'))
const { chromium } = frontendRequire('@playwright/test')
const { transform } = createRequire(path.resolve('../backend/package.json'))('esbuild')

async function main() {
  const helper = await fs.readFile('e2e/helpers/dashboard-harness.ts', 'utf8')
  const compiled = await transform(helper, { loader: 'ts', format: 'cjs', target: 'es2022' })
  const helperModule = { exports: {} }
  new Function('require', 'module', 'exports', compiled.code)(frontendRequire, helperModule, helperModule.exports)
  const browser = await chromium.launch({ headless: true })
  const results = []
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
    await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
    await helperModule.exports.mountDashboardHarness(page)
    await page.evaluate(() => {
      const app = window
      const monthly = [
        { period: '2024-01', revenue: 100, income: 50, margin_revenue_basis: 100 },
        { period: '2025-01', revenue: 100, income: 30, margin_revenue_basis: 50 },
        { period: '2025-02', revenue: 300, income: 40, margin_revenue_basis: 200 },
        { period: '2026-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
      ]
      const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
      app.setOverviewSectorData({ daily: monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })),
        source: { release }, observations: { start: '2024-01-01', end: '2026-01-31' } })
      app.applyDatasetPatch({ release, monthly, year_summary: [] })
      app.showPage('revenue'); app.setDescriptivePeriod('all')
    })
    for (const interval of ['yearly', 'monthly']) for (const mode of ['single', 'yoy']) {
      await page.evaluate(({ interval, mode }) => {
        window.setDescriptiveGranularity(interval)
        window.setDescriptiveComparisonMode(mode)
      }, { interval, mode })
      await page.locator('[data-sales-output-tab="trend"]').click()
      await page.locator('#salesMonthlyMeasure button[data-m="margin"]').click()
      const trend = await page.evaluate(() => window.Chart.getChart('salesMonthlyChart').data.datasets[0].data)
      await page.locator('[data-sales-output-tab="growth"]').click()
      const growth = await page.evaluate(() => window.Chart.getChart('marginChart').data.datasets[0].data)
      const same = JSON.stringify(trend) === JSON.stringify(growth)
      if (mode === 'single' || interval === 'monthly') assert.ok(same, interval + '/' + mode + ' rates should match')
      else {
        assert.equal(trend[1], 60) // Only January has a prior-year match: 30 / 50.
        assert.ok(Math.abs(growth[1] - 28) < 1e-9) // All recorded 2025 months: (30 + 40) / (50 + 200); tolerance in percentage points.
        assert.equal(same, false)
      }
      results.push({ interval, mode, same, trend, growth })
    }
    await fs.writeFile(path.resolve('../outputs/sales_margin_duplication_review_20261126/result.json'), JSON.stringify({
      status: 'PASS', recorded_at: new Date().toISOString(), fixture_only: true, results,
      conclusion: 'Default monthly/yearly margin levels duplicate the same metric. Yearly YoY trend uses matched months while Growth margin retains all selected recorded months.',
    }, null, 2) + '\n')
    console.log(JSON.stringify(results.map(({ interval, mode, same }) => ({ interval, mode, same }))))
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
