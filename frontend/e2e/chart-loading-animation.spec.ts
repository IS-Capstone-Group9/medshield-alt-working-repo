import { test, expect } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

test('Navy Pulse Bars appear for loading charts, clear when rendered, and never mask unavailable states', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mountDashboardHarness(page)

  await page.evaluate(() => {
    const app = window as any
    app.showPage('revenue')
  })

  // Inject a synthetic loading chart-wrap inside the active page to test lifecycle deterministically
  await page.evaluate(() => {
    const pageEl = document.querySelector('#page-revenue')!
    const card = document.createElement('section')
    card.id = 'testChartLoaderCard'
    card.className = 'chart-card'
    card.innerHTML = `
      <div class="chart-wrap" id="testChartWrap" style="height:240px;">
        <canvas id="testChartCanvas"></canvas>
      </div>
      <p id="testChartStatus" role="status" data-loading="true">Loading from Gold…</p>
    `
    pageEl.prepend(card)
  })

  const wrap = page.locator('#testChartWrap')
  const overlay = wrap.locator('> .ms-chart-loader')
  const status = page.locator('#testChartStatus')

  // 1. Canvas loader and inline status loader appear while waiting
  await expect(overlay).toHaveCount(1)
  await expect(overlay.locator('.ms-chart-loader-bar')).toHaveCount(5)
  await expect(status.locator('> .ms-chart-loader-inline .ms-chart-loader-bar')).toHaveCount(5)

  // 2. When Chart.js mounts on the canvas, overlay disappears cleanly
  await page.evaluate(() => {
    const ChartCtor = (window as any).Chart
    const canvas = document.getElementById('testChartCanvas') as HTMLCanvasElement
    new ChartCtor(canvas, {
      type: 'bar',
      data: { labels: ['Jan', 'Feb'], datasets: [{ label: 'Sales', data: [10, 20] }] },
      options: { animation: false, responsive: true, maintainAspectRatio: false },
    })
    const st = document.getElementById('testChartStatus')!
    delete st.dataset.loading
    st.textContent = 'Ready'
  })

  await expect(overlay).toHaveCount(0)
  await expect(status.locator('> .ms-chart-loader-inline')).toHaveCount(0)

  // 3. When chart is destroyed and an explicit unavailable status is shown, loader must NOT cover it
  await page.evaluate(() => {
    const ChartCtor = (window as any).Chart
    const canvas = document.getElementById('testChartCanvas') as HTMLCanvasElement
    ChartCtor.getChart(canvas)?.destroy()
    const st = document.getElementById('testChartStatus')!
    st.textContent = 'Analytical source unavailable.'
  })

  await page.waitForTimeout(250)
  await expect(overlay).toHaveCount(0)
})

test('KPI stat tiles show Mini Navy Pulse Bars while loading and clear on real value or Unavailable', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mountDashboardHarness(page)

  await page.evaluate(() => {
    const app = window as any
    app.showPage('products')
  })

  // Inject a deterministic Product Sales KPI tile pair inside the visible overview panel
  await page.evaluate(() => {
    const viewEl = document.querySelector('#ppView-overview')!
    const dl = document.createElement('dl')
    dl.id = 'testKpiGrid'
    dl.className = 'pp-kpis'
    dl.innerHTML = `
      <div class="pp-kpi"><dt>Net sales</dt><dd id="testKpiVal1">Loading…</dd><dd class="pp-note">Note</dd></div>
      <div class="pp-kpi"><dt>Gross margin</dt><dd id="testKpiVal2">Loading…</dd><dd class="pp-note">Note</dd></div>
    `
    viewEl.prepend(dl)
  })

  const val1 = page.locator('#testKpiVal1')
  const val2 = page.locator('#testKpiVal2')

  await expect(val1.locator('> .ms-kpi-loader .ms-chart-loader-bar')).toHaveCount(5)
  await expect(val2.locator('> .ms-kpi-loader .ms-chart-loader-bar')).toHaveCount(5)

  // Transition val1 to a real number and val2 to Unavailable
  await page.evaluate(() => {
    document.getElementById('testKpiVal1')!.textContent = '₱245.8M'
    document.getElementById('testKpiVal2')!.textContent = 'Unavailable'
  })

  await expect(val1.locator('> .ms-kpi-loader')).toHaveCount(0)
  await expect(val2.locator('> .ms-kpi-loader')).toHaveCount(0)
  await expect(val1).toHaveText('₱245.8M')
  await expect(val2).toHaveText('Unavailable')
})
