import { expect, test, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const bounds = (page: Page, selector: string) => page.locator(selector).boundingBox()
const fits = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`shell color and header alignment at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await mountDashboardHarness(page)
    await page.locator('#topbar-title').evaluate(el => { el.textContent = 'Recorded sales overview' })
    const bar = page.locator('.topbar')
    const sidebar = page.locator('.sidebar')
    const color = await sidebar.evaluate(el => getComputedStyle(el).backgroundColor)
    await expect(bar).toHaveCSS('background-color', color)
    await expect(bar).toHaveCSS('background-image', 'none')
    await expect(sidebar).toHaveCSS('border-right-width', '0px')
    await expect(sidebar).toHaveCSS(
      'background-image',
      'linear-gradient(rgb(11, 26, 40) 80px, rgb(22, 47, 64) 60%, rgb(31, 66, 84) 100%)',
    )
    const header = (await bounds(page, '.topbar'))!
    const brand = (await bounds(page, '.sidebar-brand'))!
    await info.attach('shell-geometry.json', {
      contentType: 'application/json',
      body: JSON.stringify(await bar.evaluate(el => [el, ...el.querySelectorAll('.topbar-left,.topbar-right,.nav-toggle')].map(node => {
        const style = getComputedStyle(node)
        return { className: node.className, rect: node.getBoundingClientRect().toJSON(), display: style.display, direction: style.flexDirection, wrap: style.flexWrap, align: style.alignItems, alignSelf: style.alignSelf, alignContent: style.alignContent, justify: style.justifyContent, flex: style.flex, padding: style.padding, width: style.width }
      })), null, 2),
    })
    expect(Math.abs(header.y - brand.y)).toBeLessThanOrEqual(1)
    expect(Math.abs(header.height - brand.height)).toBeLessThanOrEqual(1)
    const toggle = (await bounds(page, '.topbar .nav-toggle'))!
    expect(toggle.width).toBeGreaterThanOrEqual(44)
    expect(toggle.height).toBeGreaterThanOrEqual(44)
    expect(Math.abs(toggle.y + toggle.height / 2 - header.y - header.height / 2)).toBeLessThanOrEqual(1)
    const inset = width <= 600 ? 16 : 24
    expect(Math.abs(toggle.x - header.x - inset)).toBeLessThanOrEqual(1)
    if (width > 1024) {
      const rail = (await bounds(page, '.sidebar'))!
      expect(Math.abs(rail.x + rail.width - header.x)).toBeLessThanOrEqual(1)
      await page.locator('.nav-toggle').click()
      await expect(page.locator('body')).toHaveClass(/nav-collapsed/)
      await expect(sidebar).toHaveCSS('width', '72px')
      await expect.poll(async () => Math.abs((await bounds(page, '.sidebar'))!.width - (await bounds(page, '.topbar'))!.x)).toBeLessThanOrEqual(1)
      await page.locator('.nav-toggle').click()
      await expect(sidebar).toHaveCSS('width', '250px')
    } else {
      await page.locator('.nav-toggle').click()
      await expect(page.locator('body')).toHaveClass(/nav-open/)
      await expect(sidebar).toBeInViewport()
      await expect.poll(async () => Math.abs((await bounds(page, '.sidebar'))!.x)).toBeLessThanOrEqual(1)
      const close = (await bounds(page, '.sidebar-close'))!
      const drawer = (await bounds(page, '.sidebar'))!
      expect(drawer.x + drawer.width - close.x - close.width).toBeGreaterThanOrEqual(12)
      await page.screenshot({ path: info.outputPath(`shell-drawer-${width}.png`) })
      await page.keyboard.press('Escape')
      await expect(page.locator('body')).not.toHaveClass(/nav-open/)
      await expect.poll(async () => (await bounds(page, '.sidebar'))!.x + (await bounds(page, '.sidebar'))!.width).toBeLessThanOrEqual(1)
    }
    await fits(page)
    await page.screenshot({ path: info.outputPath(`shell-overview-${width}.png`) })
    if (width <= 1024) await page.locator('.nav-toggle').click()
    await page.locator('[data-dashboard-page="products"]').click()
    await expect(page.locator('#page-products')).toHaveClass(/active/)
    await expect(page.locator('#page-products [role="tab"]')).toHaveText(['Sales summary', 'Find a product', 'Planning studies'])
    await expect(bar).toHaveCSS('background-color', color)
    if (width <= 1024) {
      await expect(page.locator('body')).not.toHaveClass(/nav-open/)
      await expect.poll(async () => (await bounds(page, '.sidebar'))!.x + (await bounds(page, '.sidebar'))!.width).toBeLessThanOrEqual(1)
    }
    await fits(page)
    await page.screenshot({ path: info.outputPath(`shell-products-${width}.png`) })
    if (width === 1440) {
      for (const id of ['revenue', 'territory', 'forecast', 'inventory', 'data', 'sales-data', 'weather-validation']) {
        await page.locator(`[data-dashboard-page="${id}"]`).click()
        await expect(page.locator(`#page-${id}`)).toHaveClass(/active/)
        await expect(bar).toHaveCSS('background-color', color)
        const current = (await bounds(page, '.topbar'))!
        expect(Math.abs(current.y + current.height - brand.y - brand.height)).toBeLessThanOrEqual(1)
        await fits(page)
      }
    }
  })
}
