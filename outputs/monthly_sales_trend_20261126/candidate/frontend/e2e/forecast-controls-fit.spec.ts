import { test, expect } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

test('Forecast scope labels fit at desktop, tablet and narrow widths', async ({ page }) => {
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('button', { name: 'Monthly estimates', exact: true }).click()
  await expect(page.locator('.forecast-controls')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [1440, 1280, 1024, 824, 540, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    // The sidebar animates across breakpoints; measure the settled available width.
    await expect(async () => {
      const fit = await page.locator('.forecast-controls select').evaluateAll(selects => {
        const measure = document.createElement('canvas').getContext('2d')!
        return selects.map(node => {
          const select = node as HTMLSelectElement, style = getComputedStyle(select)
          measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
          const room = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 18
          return { id: select.id, room, needed: Math.max(...Array.from(select.options, option => measure.measureText(option.text).width)) }
        })
      })
      expect(fit.length).toBe(3)
      for (const control of fit) expect(control.needed, `${control.id} label fits at ${width}px`).toBeLessThanOrEqual(control.room + 1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    }).toPass({ timeout: 5000, intervals: [100] })
  }
  const horizon = page.getByRole('combobox', { name: 'Display window', exact: true })
  await horizon.focus()
  await expect(horizon).toBeFocused()
  await horizon.selectOption('12')
  await expect(horizon).toHaveValue('12')
  await expect(page.getByRole('combobox', { name: 'Target measure', exact: true })).toHaveValue('revenue')
})
