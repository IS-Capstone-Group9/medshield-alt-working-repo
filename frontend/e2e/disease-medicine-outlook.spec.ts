import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Shape comes from the saved outlook payload (decision 033); territory totals are summed here as the gateway does.
const payload = JSON.parse(readFileSync(path.resolve('../outputs/disease_outlook_20261123/outlook_table_payload.json'), 'utf8'))
type Need = { disease: string; generic: string; product: string; unit: string; catalogue_status: string; protocol_verification: string; units_low: number; units_mid: number; units_high: number }
type Cases = { disease: string; basis: string; cases_low: number; cases_mid: number; cases_high: number }
function outlook() {
  const sums = new Map<string, Need>()
  for (const n of payload.province_need as Need[]) {
    const k = `${n.disease}|${n.product}`, t = sums.get(k) ?? { ...n, units_low: 0, units_mid: 0, units_high: 0 }
    t.units_low += n.units_low; t.units_mid += n.units_mid; t.units_high += n.units_high; sums.set(k, t)
  }
  const diseases = [...new Set((payload.cases as Cases[]).map(c => c.disease))].map(disease => {
    const rows = (payload.cases as Cases[]).filter(c => c.disease === disease)
    return { disease, basis: rows[0].basis, cases_low: rows.reduce((s, c) => s + c.cases_low, 0), cases_mid: rows.reduce((s, c) => s + c.cases_mid, 0), cases_high: rows.reduce((s, c) => s + c.cases_high, 0) }
  })
  return { month: payload.month, label: payload.label, protocol_status: payload.protocol_status, diseases, provinces: payload.cases,
    territory_need: [...sums.values()], source: { payload_sha256: 'a'.repeat(64) }, sales_forecast: false, procurement_approved: false }
}

async function openMedicineOutlook(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="inventory"]').click()
  // Medicine Outlook sits in the Seasonal plan tab of Inventory Planning.
  const tab = page.getByRole('tab', { name: 'Seasonal plan' })
  if (await tab.count()) await tab.click()
  await expect(page.locator('#medicineOutlook')).toBeVisible()
}

test('medicine outlook: cases, territory need, honest labels and narrow layout', async ({ page }, info) => {
  await mountDashboardHarness(page, { '/api/planning/disease-medicine-outlook': outlook() })
  await openMedicineOutlook(page)
  const panel = page.locator('#medicineOutlook')
  await expect(panel.locator('#medicineOutlookBody')).toBeVisible()
  await expect(panel.locator('#medicineOutlookTitle')).toHaveText('Medicine outlook · October 2026')
  await expect(panel).toContainText('Territory need · not a sales forecast')
  await expect(panel.locator('.mo-card')).toHaveCount(3)
  await expect(panel.locator('.mo-card').first()).toContainText('weather did not improve it')
  // Grouped by purpose: 4 groups, 10 products (paracetamol for three diseases is one summed row).
  await expect(panel.locator('#medicineOutlookNeed .mo-group')).toHaveCount(4)
  await expect(panel.locator('#medicineOutlookNeed .mo-group-row')).toHaveText([/Fever relief/, /Rehydration for dengue/, /Antibiotics for typhoid/, /Antibiotics for leptospirosis/])
  await expect(panel.locator('#medicineOutlookNeed th.mo-product')).toHaveCount(10)
  await expect(panel.locator('[data-group="fever"] th.mo-product')).toHaveText(['paracetamol 500 mg tablet'])
  await expect(panel.locator('#medicineOutlookNeed thead th')).toContainText(['How MedShield should prepare'])
  await expect(panel.locator('[data-group="fever"] td.n').first()).toHaveText('19,070 tablets')
  await expect(panel.locator('[data-group="lepto"]')).toContainText('ceftriaxone 1 g vial')
  await expect(panel.locator('#medicineOutlookLimits')).toContainText('not clinically reviewed')
  await expect(panel.locator('#medicineOutlookLimits')).toContainText('not a purchase order')
  await expect(panel).not.toContainText(/sales forecast:|predicted sales|weather-driven/i)
  await panel.locator('summary', { hasText: 'Cases by province' }).click()
  await expect(panel.locator('#medicineOutlookProvinces tbody tr')).toHaveCount(21)
  await expect(panel.locator('#medicineOutlookProvinces')).toContainText('Camarines Sur')
  await panel.screenshot({ path: info.outputPath('outlook-desktop.png') })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await panel.screenshot({ path: info.outputPath('outlook-390.png') })
})

test('medicine outlook shows an explicit unavailable state without substitute values', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await openMedicineOutlook(page)
  await expect(page.locator('#medicineOutlookStatus')).toContainText('unavailable')
  await expect(page.locator('#medicineOutlookStatus')).toContainText('No substitute cases or medicine needs were used')
  await expect(page.locator('#medicineOutlookBody')).toBeHidden()
})
