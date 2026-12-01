import { expect, test, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const bounds = (page: Page, selector: string) => page.locator(selector).boundingBox()
const fits = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)

test('all twelve destinations use the shared top bar and source-strip styling', async ({ page }) => {
  await page.setViewportSize({width: 1440, height: 900})
  await mountDashboardHarness(page)
  const heading = page.locator('#topbar-title')
  const subtitle = page.locator('#topbar-sub')
  const sourceStrip = page.locator('.data-freshness-bar')
  const items = page.locator('.nav-item[data-dashboard-page]')
  expect(await items.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-dashboard-page')))).toEqual([
    'overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'seasonal-outlook',
    'data', 'sales-data', 'weather-validation', 'settings', 'audit-logs',
  ])
  for (const item of await items.all()) {
    const name = await item.getAttribute('aria-label')
    await item.click()
    await expect(heading).toHaveText(name!)
    await expect(heading).toHaveCSS('font-family', /League Spartan|leagueSpartan/i)
    await expect(heading).toHaveCSS('font-weight', '750')
    await expect(sourceStrip).toHaveCSS('font-size', '12px')
    await expect(sourceStrip).toHaveCSS('padding-inline-start', '24px')
    await expect(subtitle).toHaveCount(1)
    await expect(subtitle).not.toBeEmpty()
    await expect(page.locator('.page.active')).toHaveCount(1)
  }
  await page.evaluate(() => (window as any).showPage('revenue'))
  await expect(heading).toHaveText('Sales Analysis')
  await expect(page.locator('#salesGrowthScope')).not.toBeEmpty()
  await page.evaluate(() => (window as any).showPage('products'))
  await expect(page.locator('#productScopeText')).not.toBeEmpty()
})

for (const width of [390, 1440]) {
  test(`sales and planning workspaces share the same toolbar at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await mountDashboardHarness(page)
    const toolbars: unknown[] = []
    // Sales Products has its own filter toolbar. These three use the common scope/action template.
    for (const destination of ['territory', 'forecast', 'inventory']) {
      await page.evaluate(id => (window as any).showPage(id), destination)
      const toolbar = page.locator(`#page-${destination} > .analytics-output-hub.dashboard-page-toolbar`)
      const scope = toolbar.locator('.dashboard-toolbar-context')
      const actions = toolbar.locator('.dashboard-toolbar-actions')
      await expect(scope.locator('.dashboard-scope-value')).toBeVisible()
      await expect(scope.locator('.dashboard-scope-value')).not.toBeEmpty()
      await expect(actions.locator('.analytics-output-hub__menu > summary')).toHaveText('Exports')
      const { sideInset, topInset, ...style } = await toolbar.evaluate(el => {
        const css = getComputedStyle(el)
        const box = el.getBoundingClientRect()
        const strip = document.querySelector('.data-freshness-bar')!.getBoundingClientRect()
        const controls = Array.from(el.querySelectorAll('.analytics-output-hub__menu > summary, .analytics-output-hub__help > summary, #productFiltersButton'))
          .filter(control => control.getClientRects().length > 0)
        return {
          skin: [css.backgroundColor, css.borderInlineStart, css.borderRadius, css.padding],
          topInset: Math.round(box.top - strip.bottom),
          sideInset: Math.round(box.left - strip.left),
          actionWidths: controls.map(control => Math.round(control.getBoundingClientRect().width)),
        }
      })
      // The destination wrappers set their own gutters around the shared toolbar.
      expect(sideInset).toBeGreaterThanOrEqual(width === 390 ? 12 : 24)
      expect(sideInset).toBeLessThanOrEqual(width === 390 ? 16 : 28)
      expect(topInset).toBeGreaterThanOrEqual(width === 390 ? 14 : 24)
      expect(topInset).toBeLessThanOrEqual(width === 390 ? 20 : 28)
      toolbars.push(style)
      const help = actions.locator('.analytics-output-hub__help > summary')
      await expect(help).toHaveText('Help')
      await help.click()
      await expect(toolbar.locator('.dashboard-toolbar-help-panel')).toBeVisible()
      await expect(toolbar.locator('.analytics-reading-guide__types')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(toolbar.locator('.dashboard-toolbar-help-panel')).toBeHidden()
      await expect(help).toBeFocused()
      await fits(page)
      await page.screenshot({ path: info.outputPath(`toolbar-${destination}-${width}.png`) })
    }
    for (const toolbar of toolbars) expect(toolbar).toEqual(toolbars[0])
  })
}

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`shell color and header alignment at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await mountDashboardHarness(page)
    await expect(page.locator('.data-freshness-bar')).toHaveCSS('padding-inline-start', width <= 600 ? '16px' : '24px')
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
