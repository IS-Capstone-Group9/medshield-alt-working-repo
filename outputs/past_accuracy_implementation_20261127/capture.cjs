const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')

const frontendDir = path.resolve(__dirname, '../../frontend')
const backendDir = path.resolve(__dirname, '../../backend')
const req = createRequire(path.join(frontendDir, 'package.json'))
const { chromium } = req('@playwright/test')
const { transform } = createRequire(path.join(backendDir, 'package.json'))('esbuild')

async function main() {
  const outDir = __dirname
  const helper = await fs.readFile(path.join(frontendDir, 'e2e/helpers/dashboard-harness.ts'), 'utf8')
  const { code } = await transform(helper, { loader: 'ts', format: 'cjs', target: 'es2022' })
  const helperModule = { exports: {} }
  new Function('require', 'module', 'exports', code)(req, helperModule, helperModule.exports)

  // Synthetic fixture matching the screenshot scale (reconciles to 45.6% WAPE, ₱10.21M MAE, −₱10.21M bias)
  const forecastEvidence = {
    status: 'retrospective_benchmark_evidence',
    publication_status: 'unpublished',
    reporting_coverage_status: 'unverified',
    scope: { sector: 'All', product: '', metric: 'revenue', unit: 'PHP' },
    products: [],
    models: {
      recent_mean_6: 'Recent mean (6 months)',
      recent_mean_3: 'Recent mean (3 months)',
      last_value: 'Last observed value',
      seasonal_naive: 'Seasonal naive',
    },
    origin: '2026-09',
    last_actual_period: '2026-09',
    observed_months: 72,
    actuals: [
      { period: '2026-04', actual: 18800000 },
      { period: '2026-05', actual: 9800000 },
      { period: '2026-06', actual: 14900000 },
      { period: '2026-07', actual: 24600000 },
      { period: '2026-08', actual: 16495700 },
      { period: '2026-09', actual: 26050000 },
    ],
    source: { file: 'Synthetic verification fixture', checksum: 'fixture-checksum', as_of: '2026-10-01' },
    limitations: ['Synthetic verification fixture only.'],
    views: {
      '3': {
        evaluation_protocol: 'fixed_origin_multi_step',
        training_end: '2026-06',
        evaluation_start: '2026-07',
        evaluation_end: '2026-09',
        common_scored_months: 3,
        models: {
          recent_mean_6: {
            backtest: [
              { period: '2026-07', origin: '2026-06', lead: 1, actual: 24600000, prediction: 12175750 },
              { period: '2026-08', origin: '2026-06', lead: 2, actual: 16495700, prediction: 12175750 },
              { period: '2026-09', origin: '2026-06', lead: 3, actual: 26050000, prediction: 12175750 },
            ],
            forecast: [],
            candidate_estimates: [
              { period: '2026-10', origin: '2026-09', lead: 1, actual: null, prediction: 18440950, evidence_role: 'unpublished_baseline_estimate', publication_approved: false, activation_allowed: false },
              { period: '2026-11', origin: '2026-09', lead: 2, actual: null, prediction: 18440950, evidence_role: 'unpublished_baseline_estimate', publication_approved: false, activation_allowed: false },
              { period: '2026-12', origin: '2026-09', lead: 3, actual: null, prediction: 18440950, evidence_role: 'unpublished_baseline_estimate', publication_approved: false, activation_allowed: false },
            ],
            metrics: { n: 3, mae: 10206150.14, rmse: 10900000, wape: 45.6, bias: -10206150.14 },
            comparison_metrics: { n: 3, mae: 10206150.14, rmse: 10900000, wape: 45.6, bias: -10206150.14 },
          },
        },
      },
    },
  }

  const day20Payload = {
    status: 'month_end_estimate',
    method: { day: 20, weight_month_to_date: 0.75, share_window_months: 24, reference: 'mean_6', registration_sha256_prefix: '0976d8fc9811' },
    source: { gold: 'pinned Gold v0 (original itemized candidates)', first_month: '2020-01', latest_month: '2026-09', latest_delivery: '2026-09-30', today: '2026-11-27' },
    current: { month: '2026-11', state: 'waiting', day_of_month: 27, estimate: null },
    recent: [
      { month: '2026-08', month_to_date_php: 9.2e6, median_share_by_day_pct: 56, pace_php: 16.4e6, mean6_php: 13.4e6, estimate_php: 15.6e6, actual_php: 16.5e6, estimate_error_pct: -5.5, mean6_error_pct: -18.8 },
      { month: '2026-09', month_to_date_php: 19.6e6, median_share_by_day_pct: 56, pace_php: 35.0e6, mean6_php: 14.5e6, estimate_php: 29.89e6, actual_php: 26.05e6, estimate_error_pct: 14.74, mean6_error_pct: -44.3 },
    ],
    recent_summary: { months: 12, estimate: { wape_pct: 30.3, bias_pct: 2.1 }, mean6: { wape_pct: 37.0, bias_pct: -18.4 } },
    evaluation: { window: '2024-01..2026-09', months: 33, estimate: { wape_pct: 28.8, bias_pct: -2.3 }, mean6: { wape_pct: 41.8, bias_pct: -24.2 }, reproduces_registered: true },
    notes: { basis: 'Total eligible net sales.', status: 'Retrospective candidate.', limits: 'Planning review only.' },
  }

  const browser = await chromium.launch({ headless: true })
  try {
    const results = []
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } })
      await helperModule.exports.mountDashboardHarness(page, {
        '/api/sales/forecast-validation': forecastEvidence,
        '/api/forecast/month-end-estimate': day20Payload,
      })
      if (width <= 1024) await page.locator('.nav-toggle').click()
      await page.locator('[data-dashboard-page="forecast"]').first().click()
      await page.evaluate(data => window.setForecastValidationData(data), forecastEvidence)
      await page.getByRole('tab', { name: 'Past accuracy', exact: true }).click()
      await page.waitForSelector('#meComparison', { state: 'visible' })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(250)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      await page.addScriptTag({ path: path.join(frontendDir, 'node_modules/axe-core/axe.min.js') })
      const violations = await page.locator('#forecastAccuracyPanel').evaluate(async el => {
        const res = await window.axe.run(el, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
        return res.violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))
      })
      const pngPath = path.join(outDir, `past-accuracy-live-${width}.png`)
      await page.screenshot({ path: pngPath, fullPage: true, animations: 'disabled' })
      results.push({ width, overflow, violations, pngPath })
      await page.close()
    }
    console.log(JSON.stringify(results, null, 2))
  } finally {
    await browser.close()
  }
}

main().catch(err => { console.error(err); process.exitCode = 1 })
