import { expect, test, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

async function openExplorer(page: Page, width: number) {
  await page.setViewportSize({ width, height: 1000 })
  await mountDashboardHarness(page)
  if (width <= 1024) await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').click()
  await page.getByRole('tab', { name: 'Find a product', exact: true }).click()
  await expect(page.locator('#productTable tbody tr')).toHaveCount(5)
}

for (const width of [320, 390, 768, 1024, 1440, 2148]) {
  test(`expanded product evidence uses a full-width row at ${width}px`, async ({ page }, info) => {
    await openExplorer(page, width)
    await page.locator('#productTableNext').click()
    const row = page.locator('#productTable tbody tr').first()
    const trigger = row.locator('summary')
    await expect(row).toContainText('FIXTURE PRODUCT 6')
    await trigger.focus()
    await page.keyboard.press('Enter')
    const panel = page.getByRole('region', { name: 'Evidence for FIXTURE PRODUCT 6', exact: true })
    await expect(panel).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).toHaveAttribute('aria-controls', await panel.getAttribute('id') ?? '')
    await expect(panel.locator(':scope > dl dt')).toHaveText(['Sales before adjustments', 'Adjustments', 'Months with recorded sales', 'Category'])
    await expect(panel).toContainText('Adjustments are financial entries')
    await expect(panel).toContainText('Product identity needs review.')
    await expect(panel).toContainText('Pack quantities are unavailable; these figures show sales value.')
    const technical = panel.locator('.product-evidence-technical')
    await expect(technical).not.toHaveAttribute('open', '')
    await expect(technical.locator('dl')).toBeHidden()
    await expect(panel.locator('.product-evidence-aliases')).toHaveCount(0)
    await technical.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(technical.locator('dt')).toHaveCount(15)
    await expect(technical.getByText('Dataset ID', { exact: true })).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(technical.locator('dl')).toBeHidden()
    await expect(panel.getByRole('button', { name: 'Inspect records for FIXTURE PRODUCT 6' })).toBeVisible()
    const geometry = await panel.evaluate(el => {
      const table = el.closest('table')!, detailRow = el.closest('tr')!, productRow = detailRow.previousElementSibling!
      const dl = el.querySelector('dl')!
      return { width: el.getBoundingClientRect().width, tableWidth: table.getBoundingClientRect().width,
        productRowHeight: productRow.getBoundingClientRect().height, evidenceRowTop: detailRow.getBoundingClientRect().top,
        productRowBottom: productRow.getBoundingClientRect().bottom, scrollHeight: dl.scrollHeight, clientHeight: dl.clientHeight }
    })
    expect(geometry.width).toBeGreaterThanOrEqual(geometry.tableWidth - 32)
    expect(geometry.productRowHeight).toBeLessThan(width <= 600 ? 160 : 100)
    expect(geometry.evidenceRowTop).toBeGreaterThanOrEqual(geometry.productRowBottom - 1)
    expect(geometry.scrollHeight).toBeLessThanOrEqual(geometry.clientHeight + 1)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    await panel.screenshot({ path: info.outputPath(`evidence-${width}.png`) })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(panel).toHaveCount(0)
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).toBeFocused()
    await expect(page.locator('#productTable tbody tr')).toHaveCount(5)
  })
}

test('paging, search and source loss clear expanded evidence', async ({ page }) => {
  await openExplorer(page, 1440)
  await page.locator('#productTable tbody tr').first().locator('summary').click()
  await expect(page.getByRole('region', { name: 'Evidence for FIXTURE PRODUCT 1', exact: true })).toBeVisible()
  await page.locator('#productTableNext').click()
  await expect(page.locator('.product-evidence-panel')).toHaveCount(0)
  await page.locator('#productTable tbody tr').first().locator('summary').click()
  await expect(page.getByRole('region', { name: 'Evidence for FIXTURE PRODUCT 6', exact: true })).toBeVisible()
  await page.locator('#productTableSearch').fill('no product matches this query')
  await expect(page.locator('.product-evidence-panel')).toHaveCount(0)
  await expect(page.locator('#productTableStatus')).toContainText('No product names match')
  await page.locator('#productTableSearch').fill('')
  await page.locator('#productTable tbody tr').first().locator('summary').click()
  await expect(page.locator('.product-evidence-panel')).toHaveCount(1)
  await page.evaluate(() => (window as any).setSalesSectorsData(null, 'Source unavailable'))
  await expect(page.locator('.product-evidence-panel')).toHaveCount(0)
  await expect(page.locator('#productTableStatus')).toContainText('unavailable')
})
