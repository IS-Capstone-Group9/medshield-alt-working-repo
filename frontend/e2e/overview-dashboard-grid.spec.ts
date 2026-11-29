import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// These specs cover the classic single-page Overview; the 3-tab workspace is covered by overview-workspace.spec.ts.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('medshield_overview_layout', 'classic'))
})

// Synthetic observations test the layout and existing annual aggregation only.
async function open(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 1000 })
  await mountDashboardHarness(page)
  await page.evaluate(() => {
    const app = window as any
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture.' } }
    const monthly = [
      { period: '2024-01', revenue: 100, income: 10, margin_revenue_basis: 100 },
      { period: '2024-02', revenue: 300, income: 90, margin_revenue_basis: 300 },
      { period: '2026-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
      { period: '2026-09', revenue: 50, income: 10, margin_revenue_basis: 50 },
    ]
    app.setOverviewSectorData({ daily: monthly.map(row => ({...row, date: row.period + '-15', sector: 'All', evidence: 'actual'})), source: {release}, observations: {start:'2024-01-01', end:'2026-09-30'} })
    app.applyDatasetPatch({release, monthly, year_summary:[]})
    app.showPage('overview'); app.setDescriptivePeriod('all'); app.setDescriptiveGranularity('auto'); app.buildCharts()
  })
  await expect(page.locator('#ovmChartTitle')).toHaveText('Yearly performance')
}
const chart = (page: Page) => page.evaluate(() => {
  const c = (window as any).Chart.getChart(document.getElementById('ovmChart'))
  return {type:c.data.datasets[0].type, values:c.data.datasets[0].data, labels:c.data.labels}
})

test('Yearly has a full-width line, annual sums, missing-year gap and a YTD label', async ({page}) => {
  await open(page)
  const c = await chart(page)
  expect(c.type).toBe('line'); expect(c.values).toEqual([400, null, 50])
  expect(c.labels.at(-1)).toBe('2026 YTD')
  const [main, kpis] = await Promise.all([page.locator('.ovm-chartcard').boundingBox(), page.locator('#ovmKpis').boundingBox()])
  expect(main!.width).toBeCloseTo(kpis!.width, 0)
  expect(main!.width).toBeGreaterThan(900)
  await expect(page.locator('#ovmHistory')).toHaveJSProperty('tagName', 'SECTION')
  await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  await expect(page.locator('#mgmtSummary')).toBeVisible()
  await page.screenshot({path:test.info().outputPath('yearly-desktop.png'), fullPage:true})
})

test('Overview scope and chart fit a desktop screen with one page title', async ({page}) => {
  await open(page, 1882)
  await page.setViewportSize({ width: 1882, height: 901 })
  await expect(page.getByRole('heading', { name: 'Overview', exact: true, level: 1 })).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Sales overview', exact: true })).toHaveCount(0)
  const scope = page.locator('.overview-page-heading #ovmFilterSummary')
  await expect(scope).toBeVisible()
  await expect(page.locator('#ovmStatus')).toBeVisible()

  const scopeBounds = (await scope.boundingBox())!
  const chartBounds = (await page.locator('#ovmChartWrap').boundingBox())!
  const kpiBounds = (await page.locator('#ovmKpis').boundingBox())!
  expect(scopeBounds.y + scopeBounds.height).toBeLessThan(kpiBounds.y)
  expect(kpiBounds.height).toBeLessThan(135)
  expect(chartBounds.y + chartBounds.height).toBeLessThanOrEqual(901)
  await page.screenshot({ path: test.info().outputPath('sales-overview-desktop.png') })
})

test('one selected measure uses existing annual profit and weighted margin', async ({page}) => {
  await open(page)
  await page.locator('#ovmMeasure [data-m="profit"]').click()
  expect((await chart(page)).values).toEqual([100, null, 10])
  await page.locator('#ovmMeasure [data-m="margin"]').click()
  expect((await chart(page)).values).toEqual([25, null, 20])
  await page.locator('#ovmValues summary').click()
  await expect(page.locator('#ovmTable tbody tr')).toHaveCount(3)
  await expect(page.locator('#ovmTable tbody tr').last()).toContainText('2026 YTD')
})

test('switching intervals keeps scope and supporting sections visible without duplicates', async ({page}) => {
  await open(page)
  await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  await expect(page.locator('#mgmtSummary')).toBeVisible()
  await page.locator('#ovmInterval [data-g="monthly"]').click()
  expect((await chart(page)).type).toBe('line') // long monthly ranges draw a line since update_13
  await expect(page.locator('#ovmHistory')).toHaveJSProperty('tagName', 'SECTION')
  await expect(page.locator('#mgmtSummary')).toBeVisible()
  await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  await expect(page.locator('#overviewCalendarCard')).toHaveCount(1)
  await expect(page.locator('#overviewMonthAverageCard')).toHaveCount(1)
  await expect(page.locator('#overviewAnalyticsDetails')).toBeHidden()
  await expect(page.locator('#overviewCompactCards')).toBeHidden()
  await page.locator('#ovmInterval [data-g="yearly"]').click()
  expect((await chart(page)).values).toEqual([400, null, 50])
  await expect(page.locator('#descriptivePeriodSelect')).toHaveValue('all')
})

test('history and planning appear without any expand controls in both intervals', async ({page}) => {
  await open(page)
  for (const interval of ['monthly','yearly']) {
    await page.locator(`#ovmInterval [data-g="${interval}"]`).click()
    for (const id of ['#overviewSalesCalendar','#overviewMonthAverageChart','#overviewCoverageChart','#mgmtSummary'])
      await expect(page.locator(id)).toBeVisible()
    await expect(page.locator('#ovmRowHistory, #ovmRowBrief, #mgmtSummaryDisclosure, #ovmHistory > summary')).toHaveCount(0)
  }
})

test('phone shares the full-width chart with no overflow and visible history', async ({page}) => {
  await open(page, 390)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({path:test.info().outputPath('yearly-phone.png'), fullPage:true})
})


test('both intervals use visible filter choices instead of dropdowns', async ({page}) => {
  await open(page)
  for (const interval of ['yearly', 'monthly']) {
    await page.locator(`#ovmInterval [data-g="${interval}"]`).click()
    const filters=page.locator('#overviewFiltersButton')
    if (await filters.getAttribute('aria-expanded') !== 'true') await filters.click()
    await expect(page.locator('#filterBar select:visible, #overviewPageHeader select:visible')).toHaveCount(0)
    await expect(page.locator('#choices-descriptivePeriodSelect')).toBeVisible()
    await expect(page.locator('#choices-overviewBuyerSector')).toBeVisible()
    await page.locator('#choices-descriptivePeriodSelect button[data-value="12"]').click()
    await expect(page.locator('#descriptivePeriodSelect')).toHaveValue('12')
    await expect(page.locator('#choices-descriptivePeriodSelect button[data-value="12"]')).toHaveAttribute('aria-pressed','true')
    await filters.click()
  }
})


test('annual ticks stay short and measure controls stay anchored at intermediate widths', async ({page}) => {
  await open(page, 966)
  const position = async () => {
    const main=(await page.locator('.ovm-chartcard').boundingBox())!
    const measure=(await page.locator('#ovmMeasure').boundingBox())!
    return {right:main.x+main.width-measure.x-measure.width, top:measure.y-main.y}
  }
  const yearly=await position()
  const ticks=await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('ovmChart')).scales.x.ticks.map((t:any)=>t.label))
  expect(ticks).toEqual(['2024','2025','2026 YTD'])
  await page.locator('#ovmInterval [data-g="monthly"]').click()
  const monthly=await position()
  expect(monthly.right).toBeCloseTo(yearly.right,0)
  expect(monthly.top).toBeCloseTo(yearly.top,0)
  await expect(page.locator('#topbar-title')).toHaveText('Overview')
  await expect(page.locator('.data-freshness-bar > div:first-child')).toBeHidden()
  await page.screenshot({path:test.info().outputPath('overview-controls-966.png'), fullPage:true})
})

test('Sales outlook shows a source-backed estimate period, amount and candidate status', async ({page}) => {
  await open(page)
  const evidence=JSON.parse(execFileSync('node',['--import','tsx','-e',`
    const {benchmarkView,benchmarkNames,monthIndex,monthLabel}=require('./src/forecastEvidence.ts');
    const origin=monthIndex('2026-09'), series=new Map(Array.from({length:72},(_,i)=>[origin-71+i,1000+i*10]));
    console.log(JSON.stringify({status:'retrospective_benchmark_evidence',publication_status:'unpublished',reporting_coverage_status:'unverified',
      scope:{sector:'All',product:'',metric:'revenue',unit:'PHP'},products:[],models:benchmarkNames,origin:'2026-09',last_actual_period:'2026-09',observed_months:72,
      actuals:[...series].map(([period,actual])=>({period:monthLabel(period),actual})),source:{file:'Synthetic fixture',checksum:'fixture',as_of:'2026-10-01'},limitations:['Synthetic fixture'],
      views:Object.fromEntries([3,6,12].map(h=>[String(h),benchmarkView(series,origin,h,'company','net_sales',monthIndex('2026-10'),true)]))}));
  `],{cwd:path.resolve('../backend'),encoding:'utf8'}))
  await page.evaluate(data=>(window as any).setForecastValidationData(data), evidence)
  await expect(page.locator('#ovmOutlook')).toContainText('₱')
  await expect(page.locator('#ovmOutlookContext')).toContainText('2026-10')
  await expect(page.locator('#ovmOutlookContext')).toContainText('Unpublished baseline estimate')
  await expect(page.locator('#ovmOutlookContext')).toContainText('Forecast scope: All')
  await page.evaluate(()=>(window as any).setForecastValidationData(null,'Source unavailable'))
  await expect(page.locator('#ovmOutlook')).toHaveText('Estimates unavailable')
  await expect(page.locator('#ovmOutlookContext')).not.toContainText('2026-10')
})
