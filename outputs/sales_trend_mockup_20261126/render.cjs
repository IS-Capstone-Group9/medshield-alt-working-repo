const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')
const frontendRequire = createRequire(path.resolve('package.json'))
const { chromium } = frontendRequire('@playwright/test')
const { transform } = createRequire(path.resolve('../backend/package.json'))('esbuild')

async function main() {
  const target = path.resolve('../outputs/sales_trend_mockup_20261126')
  const helper = await fs.readFile('e2e/helpers/dashboard-harness.ts', 'utf8')
  const { code } = await transform(helper, { loader: 'ts', format: 'cjs', target: 'es2022' })
  const helperModule = { exports: {} }
  new Function('require', 'module', 'exports', code)(frontendRequire, helperModule, helperModule.exports)
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1550, height: 1300 }, deviceScaleFactor: 1.5 })
    await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
    await helperModule.exports.mountDashboardHarness(page)
    await page.evaluate(() => {
      // Synthetic design-only figures echo the reference's scale. Never a production data source.
      const annual = [10.2, 51.5, 62.4, 52.9, 77.8, 63.2, 61.7, 28.47, 89.64535153, 140.2]
      const monthly = annual.flatMap((total, index) => {
        const year = 2017 + index
        const count = year === 2017 ? 4 : year === 2018 ? 10 : year === 2026 ? 9 : 12
        const weights = Array.from({ length: count }, (_, i) => 1 + 0.25 * Math.sin(i * 1.8))
        const amounts = year === 2026 ? [10, 18, 8.7, 18.8, 9.8, 14.9, 24.6, 9.35, 26.05]
          : year === 2025 ? [...Array.from({ length: 9 }, (_, i) => 64.5 / 9 + (i - 4) * 0.2), ...Array(3).fill((total - 64.5) / 3)]
          : weights.map(weight => total * weight / weights.reduce((a, b) => a + b, 0))
        return amounts.map((value, i) => ({
          period: `${year}-${String(i + (year === 2018 ? 3 : 1)).padStart(2, '0')}`,
          revenue: value * 1e6, income: value * 1e6 * (334666272 / 638015351.53),
          margin_revenue_basis: value * 1e6 * (566954922 / 638015351.53),
        }))
      })
      const release = { dataset_id: 'design-preview-synthetic', fact_delta_version: 0, policy_version: 'illustrative-only', financial_scope: { id: 'itemized' } }
      window.setOverviewSectorData({ daily: monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })),
        source: { release }, observations: { start: '2017-01-01', end: '2026-09-30' } })
      window.applyDatasetPatch({ release, monthly, year_summary: [] })
      window.showPage('revenue'); window.setDescriptivePeriod('all'); window.setDescriptiveGranularity('yearly')
    })
    await page.addStyleTag({ content: `
      #page-revenue { width: 1160px !important; max-width: 1160px !important; margin: 0 !important; padding: 24px !important; background: #dbe6ee; }
      #page-revenue > .kpi-grid { margin-bottom: 18px !important; }
      #page-revenue > .kpi-grid > .kpi-card { min-height: 134px !important; padding: 20px !important; }
      #page-revenue > .kpi-grid .kpi-label { letter-spacing: .045em; font-size: 12px !important; }
      #page-revenue > .kpi-grid .kpi-value { font-size: 29px !important; }
      #page-revenue > .kpi-grid .kpi-sub { font-size: 13px !important; }
      #salesGrowthHeader { margin-bottom: 18px !important; padding: 18px 20px !important; }
      #salesGrowthTitle { font-size: 23px !important; }
      #salesGrowthApproval { background: #edf3fa; color: #174572; font-size: 12px; padding: 6px 10px; border-radius: 6px; }
      #salesOutputSections .sales-output-nav { margin-bottom: 18px !important; }
      #salesMonthlyPerformance { padding: 22px !important; }
      #salesMonthlyPerformance .ovm-cardhead { align-items: center; gap: 18px; }
      #salesMonthlyPerformance .ovm-cardhead h2 { font-size: 21px !important; }
      #salesMonthlyPerformance .ovm-chart { height: 330px; }
      #salesMonthlyPerformance .ovm-legend { font-size: 13px; margin: 12px 0 0; }
      #salesMonthlyPerformance .ovm-foot { margin-top: 10px; padding-top: 12px; }
      #salesMonthlyPerformance .ovm-hint { font-size: 12px; max-width: 620px; text-align: right; }
      .mock-controls { display: flex; gap: 16px; align-items: center; }
      .mock-control { display: grid; gap: 5px; }
      .mock-control > span { font-size: 11px; color: #53687e; font-weight: 700; }
      .mock-control .ovm-seg button { min-height: 36px !important; padding: 7px 13px !important; }
      .mock-scope { margin: 0 0 9px; color: #526780; font-size: 13px; }
      .mock-brand { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; color: #174572; font-size: 13px; }
      .mock-brand strong { font-size: 19px; color: #102e48; }
      .mock-brand small { font-size: 11px; letter-spacing: .035em; color: #5c6e82; }
      .mock-match { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-top: 16px; padding: 16px 18px; background: #f3f7fb; border: 1px solid #d4dfeb; border-radius: 8px; }
      .mock-match strong { font-size: 24px; color: #19794f; font-variant-numeric: tabular-nums; }
      .mock-match strong small { font-size: 17px; margin-left: 8px; }
      .mock-match p { margin: 4px 0 0; font-size: 12px; color: #526780; }
      .mock-match-label { color: #173c5c; font-size: 13px; margin-bottom: 4px; font-weight: 700; }
      .mock-match a { color: #174e7b; font-size: 13px; font-weight: 600; white-space: nowrap; }
      .mock-disclosure { padding: 0 18px; background: white; border: 1px solid #c3d4e3; border-radius: 9px; }
      .mock-disclosure > summary { display: flex; align-items: center; justify-content: space-between; min-height: 62px; cursor: pointer; list-style: none; font-size: 14px; font-weight: 700; }
      .mock-disclosure > summary > span > small { display: block; font-size: 12px; color: #5b7188; font-weight: 400; margin: 3px 0 0 15px; }
      .mock-disclosure > summary em { color: #526780; font-weight: 400; font-style: normal; font-size: 12px; }
      .mock-note { padding: 0 2px; font-size: 11px; line-height: 1.6; color: #61768b; margin-top: 12px; }
    ` })
    for (const interval of ['yearly']) {
      await page.evaluate(interval => window.setDescriptiveGranularity(interval), interval)
      await page.evaluate(interval => {
        const page = document.getElementById('page-revenue')
        page.querySelectorAll('.mock-brand, .mock-note, .mock-scope, .mock-match, .mock-disclosure').forEach(node => node.remove())
        const brand = document.createElement('div'); brand.className = 'mock-brand'
        brand.innerHTML = '<div><strong>MedShield</strong> <span style="margin-left:10px">/ Sales Analysis</span></div><small>DESIGN PREVIEW · ILLUSTRATIVE FIGURES</small>'
        page.prepend(brand)
        document.getElementById('salesGrowthTitle').textContent = 'Sales performance'
        document.getElementById('salesGrowthScope').textContent = '1 Jan 2017 – 30 Sep 2026 · All buyer sectors'
        document.getElementById('salesGrowthApproval').textContent = 'Design preview'
        const cards = page.querySelectorAll(':scope > .kpi-grid > .kpi-card')
        const values = ['₱638.02M', '₱334.67M', '59.03%']
        const contexts = ['2017–Sep 2026 · Selected-period total', '2017–Sep 2026 · Before operating expenses', '2017–Sep 2026 · Same eligible sales and costs']
        cards.forEach((card, index) => {
          card.querySelector('.kpi-value').textContent = values[index]
          card.querySelector('.kpi-sub').textContent = contexts[index]
          card.querySelectorAll('[data-sales-margin-basis], .kpi-note').forEach(node => node.remove())
        })
        const performance = document.getElementById('salesMonthlyPerformance')
        document.getElementById('salesMonthlyChartTitle').textContent = interval === 'yearly' ? 'Yearly net sales' : 'Monthly net sales'
        document.getElementById('salesMonthlyChartSub').textContent = interval === 'yearly'
          ? '2017–2026 · 2026 covers Jan–Sep only. Compare matching months below.'
          : 'Jan 2017–Sep 2026 · Recorded months only. Missing records stay blank.'
        const measure = document.getElementById('salesMonthlyMeasure')
        const controls = document.createElement('div'); controls.className = 'mock-controls'
        controls.innerHTML = '<div class="mock-control"><span>Interval</span><div class="ovm-seg"><button type="button" aria-pressed="'+(interval==='yearly')+'">Yearly</button><button type="button" aria-pressed="'+(interval==='monthly')+'">Monthly</button></div></div><div class="mock-control"><span>Measure</span></div>'
        controls.lastElementChild.append(measure)
        performance.querySelector('.ovm-cardhead').append(controls)
        const match = document.createElement('div'); match.className = 'mock-match'
        match.innerHTML = '<div><div class="mock-match-label">Net sales · Matching recorded months</div><strong>+₱75.70M <small>+117.4%</small></strong><p>Jan–Sep 2026 vs Jan–Sep 2025 · 9 matched months</p></div><a href="#">Explore growth & margin →</a>'
        performance.append(match)
        page.querySelectorAll('.sales-feature-pair').forEach(node => node.style.display = 'none')
        const movement = document.getElementById('salesMovementCard')
        movement.style.display = 'none'
        const disclosure = document.createElement('details'); disclosure.className = 'mock-disclosure'
        disclosure.innerHTML = '<summary><span>▸ View monthly net sales changes<small>Month-to-month changes · Net sales only</small></span><em>107 recorded months</em></summary>'
        performance.after(disclosure)
        const about = document.createElement('details'); about.className = 'mock-disclosure'
        about.innerHTML = '<summary><span>▸ Definitions, coverage & source details</span><em>How to read this view</em></summary>'
        disclosure.after(about)
        const panel = document.querySelector('[data-sales-output-panel="trend"]')
        Array.from(panel.children).filter(node => ![performance, disclosure, about].includes(node)).forEach(node => node.style.display = 'none')
        const note = document.createElement('p'); note.className = 'mock-note'; note.textContent = 'Design preview · Illustrative figures. Gross margin analysis is available in Growth & margin.'
        page.append(note)
        const chart = window.Chart.getChart('salesMonthlyChart')
        chart.options.scales.y.title.font.size = 13
        chart.options.scales.y.ticks.font.size = 12
        chart.options.scales.x.ticks.font.size = 12
        chart.resize(); chart.update('none')
      }, interval)
      await page.waitForTimeout(300)
      // Freeze a separate document so the live layout observers cannot rearrange the concept.
      const snapshot = await page.evaluate(() => {
        const original = document.getElementById('page-revenue')
        const clone = original.cloneNode(true)
        const originals = original.querySelectorAll('canvas'), copies = clone.querySelectorAll('canvas')
        originals.forEach((canvas, index) => {
          if (!canvas.width || !canvas.height) return
          const image = document.createElement('img'); image.src = canvas.toDataURL('image/png')
          image.id = canvas.id; image.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block'
          copies[index].replaceWith(image)
        })
        const header = document.getElementById('salesGrowthHeader').cloneNode(true)
        header.querySelector('#salesGrowthTitle').textContent = 'Sales performance'
        header.querySelector('#salesGrowthScope').textContent = '1 Jan 2017 – 30 Sep 2026 · All buyer sectors'
        header.querySelector('#salesGrowthApproval').textContent = 'Design preview'
        clone.querySelector('.mock-brand').after(header)
        Array.from(clone.children).filter(node => !node.matches('.mock-brand, #salesGrowthHeader, .kpi-grid, #salesOutputSections, .mock-note')).forEach(node => node.remove())
        const panel = clone.querySelector('[data-sales-output-panel="trend"]')
        Array.from(panel.children).filter(node => !node.matches('#salesMonthlyPerformance, .mock-disclosure')).forEach(node => node.remove())
        const values = ['₱638.02M', '₱334.67M', '59.03%']
        const contexts = ['2017–Sep 2026 · Selected-period total', '2017–Sep 2026 · Before operating expenses', '2017–Sep 2026 · Same eligible sales and costs']
        clone.querySelectorAll(':scope > .kpi-grid > .kpi-card').forEach((card, index) => {
          card.querySelector('.kpi-value').textContent = values[index]
          card.querySelector('.kpi-sub').textContent = contexts[index]
          card.querySelectorAll('[data-sales-margin-basis], .kpi-note, .kpi-sub ~ *').forEach(node => node.remove())
        })
        return { html: clone.outerHTML, styles: [...document.querySelectorAll('style')].map(node => node.outerHTML).join('') }
      })
      const preview = await browser.newPage({ viewport: { width: 1160, height: 1200 }, deviceScaleFactor: 1.5 })
      await preview.setContent('<!doctype html><html><head><meta charset="utf-8">' + snapshot.styles + '<style>html,body{margin:0;padding:0;background:#dbe6ee}.content{margin:0!important;padding:0!important;width:1160px!important;max-width:none!important}</style></head><body><div class="medshield-root"><main class="content">' + snapshot.html + '</main></div></body></html>')
      await preview.evaluate(() => document.fonts.ready)
      await preview.locator('#page-revenue').screenshot({ path: path.join(target, `sales-trend-${interval}-mockup.png`) })
      await preview.close()
    }
    console.log(path.join(target, 'sales-trend-yearly-mockup.png'))
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
