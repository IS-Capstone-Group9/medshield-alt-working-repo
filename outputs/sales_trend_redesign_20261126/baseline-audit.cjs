// Compare two legacy integrity failures against this turn's pre-edit source snapshots.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict')
const { createRequire } = require('node:module')
const frontend = process.cwd(), packet = path.resolve('../outputs/sales_trend_redesign_20261126')
const req = createRequire(path.join(frontend, 'package.json'))
const ts = req('typescript'), { chromium } = req('@playwright/test')
function loadPhase(before) {
  const cache = new Map()
  function load(file) {
    file = path.resolve(file)
    if (cache.has(file)) return cache.get(file)
    const exports = {}; cache.set(file, exports)
    const relative = path.relative(path.resolve('..'), file).replaceAll('\\', '/')
    const snapshot = path.join(packet, relative.replaceAll('/', '__') + '.before')
    const source = fs.readFileSync(before && fs.existsSync(snapshot) ? snapshot : file, 'utf8')
    const code = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText
    vm.runInNewContext(code, { exports, require: name => load(name.startsWith('@/') ? path.join(frontend, name.slice(2) + '.ts') : path.resolve(path.dirname(file), name + '.ts')) }, { filename: file })
    return exports
  }
  return { ...load(path.join(frontend, 'lib/medshieldReference.ts')), script: load(path.join(frontend, 'services/api/dashboard-engine.ts')).getExecutableDashboardScript() }
}
async function main() {
  const browser = await chromium.launch({ headless: true })
  const results = {}
  try {
    for (const phase of ['before', 'after']) {
      const source = loadPhase(phase === 'before'), result = {}
      for (const kind of ['leap', 'overview']) {
        const page = await browser.newPage()
        await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
        await page.route('http://medshield.test/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
        await page.goto('http://medshield.test/')
        await page.setContent(`<style>${source.MEDSHIELD_STYLE}</style>${source.MEDSHIELD_MARKUP}`)
        await page.evaluate(() => { window.fetch = async () => new Response('{}', { status: 503 }) })
        await page.addScriptTag({ path: path.join(frontend, 'node_modules/chart.js/dist/chart.umd.js') })
        await page.evaluate(script => new Function(script)(), source.script)
        result[kind] = await page.evaluate(kind => {
          const app = window
          if (kind === 'overview') {
            app.applyDatasetPatch({ monthly: [{ period: '2024-01', revenue: 100, income: 20 }, { period: '2025-01', revenue: 200, income: 40 }], year_summary: [] })
            app.showPage('overview')
            const chart = app.Chart.getChart('overviewBaselineChart')
            return { values: chart.data.datasets[0].data, evidence: document.getElementById('overviewRevenueEvidence').textContent }
          }
          app.showPage('revenue')
          app.applyDatasetPatch({ monthly: ['2024', '2025'].flatMap(year => ['01', '02'].map(month => ({ period: year + '-' + month, revenue: year === '2024' ? 100 : 200, income: year === '2024' ? 20 : 40 }))), year_summary: [] })
          app.setSalesSectorsData({ rows: ['2024', '2025'].flatMap(year => [
            { date: year + '-01-20', period: year + '-01', revenue: 10, income: 2, margin_revenue_basis: 10 },
            { date: year + '-02-10', period: year + '-02', revenue: 10, income: 2, margin_revenue_basis: 10 },
          ]), source: { file: 'synthetic regression fixture', excluded: {} } })
          app.setDescriptivePeriod('custom'); app.setCustomDateRange('2025-01-15', '2025-02-15'); app.setDescriptiveGranularity('yearly'); app.setDescriptiveComparisonMode('yoy')
          app.setSalesSectorsData({ rows: [
            { date: '2023-02-28', period: '2023-02', revenue: 10 },
            { date: '2024-02-28', period: '2024-02', revenue: 20 },
            { date: '2024-02-29', period: '2024-02', revenue: 30 },
          ], source: { file: 'synthetic regression fixture', excluded: {} } })
          app.setCustomDateRange('2024-02-28', '2024-02-29'); app.setDescriptiveGranularity('auto')
          return { values: app.Chart.getChart('growthChart').data.datasets[0].data, label: app.Chart.getChart('growthChart').data.datasets[0].label }
        }, kind)
        await page.close()
      }
      results[phase] = result
    }
    assert.deepEqual(results.before, results.after)
    assert.deepEqual(results.after.leap.values, [10, null])
    assert.deepEqual(results.after.overview.values, [100, 200])
    const report = { status: 'PASS_UNCHANGED_LEGACY_FAILURES', checked_at: new Date().toISOString(), results,
      explanation: 'Both failures reproduce before this redesign. Leap-day chart is a peso delta of 10, while the old assertion expects percentage 100. Overview wording already says gap estimates excluded rather than no gap estimates.' }
    fs.writeFileSync(path.join(packet, 'baseline-audit.json'), JSON.stringify(report, null, 2) + '\n')
    console.log(JSON.stringify(report))
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
