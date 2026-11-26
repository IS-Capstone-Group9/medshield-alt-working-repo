import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only.
const series = Array.from({ length: 24 }, (_, i) => ({ month: `${2024 + Math.floor((i + 10) / 12)}-${String((i + 10) % 12 + 1).padStart(2, '0')}`, rsi: 0.4, rain_mm: 200, dengue_dii: 5, leptospirosis_dii: 0.2 }))
const territory = (name: string, flag: boolean, dengueRatio: number) => ({ territory: name, rain_month: '2026-10', rsi: flag ? 0.9 : 0.4, rain_mm: 300, rsi_threshold: 0.8, rain_flag: flag, history_years: 8,
  disease: { Dengue: { month: '2026-09', dii: 10 * dengueRatio, normal_dii: 10, ratio: dengueRatio }, Leptospirosis: { month: '2026-09', dii: 0.1, normal_dii: 0.1, ratio: 1 } }, series })
const payload = (flagQuezon: boolean) => ({ latest_rain_month: '2026-10', latest_disease_month: '2026-09', enso: { month: '2026-09', season: 'ASO', oni: 2.46, phase: 'El Nino', strength: 'strong' },
  territories: [territory('Batangas', false, 1), territory('Quezon', flagQuezon, 1.5), territory('Cavite', false, 0.5)] })
async function openArea(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="territory"]').first().click()
  await page.getByRole('tab', {name: 'Seasonal context', exact: true}).click()
}

test('Area Prioritization shows rainfall thresholds and reported cases in their own periods', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/external/early-warning': payload(true) })
  await openArea(page)
  await expect(page.locator('#ewStatus')).toHaveText('NASA POWER rainfall · Oct 2026 · DOH reported cases · Sep 2026')
  await expect(page.locator('#ewFinding')).toHaveText('Rainfall indicator: 1 at or above threshold · 2 below · 0 unavailable. Seasonal planning context.')
  await expect(page.locator('#ewFlagged')).toHaveText('1 of 3')
  await expect(page.locator('#ewDengue')).toHaveText('1 of 3')
  await expect(page.locator('#ewTerritory')).toHaveValue('Quezon')
  await expect(page.locator('#ewWarning')).not.toContainText(/is expected|usually rise|check stock/i)
  await expect(page.locator('#ewChart')).toBeVisible()
  await expect(page.locator('#ewTable')).toBeHidden()
  await page.locator('#ewWarningDetails > summary').click()
  await expect(page.locator('#ewEnsoNote')).toHaveText('Strong El Niño (+2.5) · NOAA Oceanic Niño Index · ASO 2026')
  await expect(page.locator('#ewTable tbody tr')).toHaveCount(3)
  await expect(page.locator('#ewTable tbody tr').nth(1)).toContainText('At or above threshold')
  await expect(page.locator('#ewTable tbody tr').nth(2)).toContainText('Below normal')
})

test('below-threshold readings remain observed and the controls fit a phone', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/external/early-warning': payload(false) })
  await openArea(page)
  await expect(page.locator('#ewFinding')).toContainText('0 at or above threshold · 3 below · 0 unavailable')
  await expect(page.locator('#ewFlagged')).toHaveText('0 of 3')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('rain exactly at threshold counts and unknown or older readings stay unavailable', async ({ page }) => {
  const current = territory('Quezon', false, 1.5)
  await mountDashboardHarness(page, {
    '/api/external/early-warning': {
      ...payload(false), territories: [
        { ...current, rsi: 0.8 },
        { ...territory('Batangas', false, 0), rsi: 0 },
        { ...territory('Cavite', false, 1), rsi: null },
        { ...territory('Laguna', false, 1), rsi_threshold: null },
        { ...territory('Marinduque', true, 1), rain_month: '2026-09', disease: { ...current.disease, Dengue: { ...current.disease.Dengue, month: '2026-08' } } },
      ],
    },
  })
  await openArea(page)
  await expect(page.locator('#ewFinding')).toContainText('1 at or above threshold · 1 below · 3 unavailable')
  await expect(page.locator('#ewFlagged')).toHaveText('1 of 2')
  await expect(page.locator('#ewDengue')).toHaveText('1 of 4')
  await page.locator('#ewWarningDetails > summary').click()
  const table = page.locator('#ewTable')
  await expect(table.getByRole('row', { name: /Batangas/ }).getByRole('cell')).toHaveText(['Batangas', '0.00', '0.80', 'Below threshold', '0.0', '10.0', 'Below normal', '0.1', '0.1', 'Near normal'])
  for (const name of ['Cavite', 'Laguna', 'Marinduque']) {
    await expect(table.getByRole('row', { name: new RegExp(name) }).getByRole('cell').nth(3)).toHaveText('Unavailable')
  }
  await expect(table.getByRole('row', { name: /Marinduque/ }).getByRole('cell').nth(4)).toHaveText('–')
})

test('a failed source shows the unavailable state with no values', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await openArea(page)
  await expect(page.locator('#ewStatus')).toContainText('unavailable')
  await expect(page.locator('#ewFlagged')).toHaveText('–')
  await expect(page.locator('#ewChart')).toBeHidden()
  await expect(page.locator('#ewTerritory')).toBeDisabled()
})

test('separate charts retain zero and missing readings on one disease scale',async({page})=>{
  const selected=territory('Batangas',false,1)
  const points=selected.series.map((p,i)=>({...p,rsi:i===0?null:i===1?0:p.rsi,dengue_dii:i===0?null:i===1?0:p.dengue_dii}))
  await mountDashboardHarness(page,{'/api/external/early-warning':{...payload(false),territories:[{...selected,series:points}]}})
  await openArea(page)
  await expect(page.locator('#ewRainChart')).toBeVisible()
  await expect(page.locator('#ewChart')).toBeVisible()
  await expect(page.locator('#ewRainPeriod')).toHaveText('Oct 2026')
  await expect(page.locator('.ew-disease-period')).toHaveText(['Sep 2026','Sep 2026'])
  const charts=await page.evaluate(()=>{
    const api=(window as any).Chart
    const disease=api.getChart(document.getElementById('ewChart'))
    const rain=api.getChart(document.getElementById('ewRainChart'))
    return {scales:Object.keys(disease.scales),names:disease.data.datasets.map((d:any)=>d.label),gaps:disease.data.datasets[0].data.slice(0,2),spanGaps:disease.data.datasets[0].spanGaps,rain:rain.data.datasets[0].data.slice(0,2),rainMax:rain.scales.y.max}
  })
  expect(charts).toEqual({scales:['x','y'],names:['Dengue','Leptospirosis'],gaps:[null,0],spanGaps:false,rain:[null,0],rainMax:1})
})
