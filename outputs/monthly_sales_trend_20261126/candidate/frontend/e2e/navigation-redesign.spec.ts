import { test, expect, type Page } from '@playwright/test'

/**
 * Navigation shell checks. Only /api/auth/me and /api/auth/logout are
 * answered; every other gateway request is held open, so no analytical value
 * is involved and the shell can be exercised without Databricks.
 */
const PAGES = [
  ['Overview', 'overview'],
  ['Sales Analysis', 'revenue'],
  ['Product Sales', 'products'],
  ['Sales by Area', 'territory'],
  ['Sales Forecasts', 'forecast'],
  ['Inventory Planning', 'inventory'],
  ['Data Sources', 'data'],
  ['Sales Records', 'sales-data'],
  ['Weather Data Checks', 'weather-validation'],
] as const

async function openShell(page: Page, role = 'admin') {
  await page.context().addCookies([{ name: 'medshield.accessToken', value: 'e2e-shell', url: 'http://localhost:3000' }])
  await page.route('**/api/**', async (route) => {
    const url = route.request().url()
    if (url.includes('/api/auth/me')) {
      return route.fulfill({
        json: { user: { account_id: 1, username: 'nav.tester', email: 'nav@example.test', role, password_reset_required: false } },
      })
    }
    if (url.includes('/api/auth/logout')) return route.fulfill({ json: { ok: true } })
    // Held open on purpose: the shell does not need analytical data.
  })
  await page.goto('/')
  await expect(page.locator('.sidebar .nav-item').first()).toBeVisible({ timeout: 60000 })
  await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('.medshield-root')
    if (root) root.style.visibility = 'visible'
    document.querySelector('.dashboard-loading-overlay')?.remove()
  })
  // The Next dev badge sits over the bottom-left corner and only exists in development.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
}

const navItem = (page: Page, label: string) => page.locator('.sidebar .nav-item', { hasText: label })

test.describe('navigation redesign: desktop 1440px', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('structure, labels and current-page styling', async ({ page }) => {
    await openShell(page)
    const nav = page.getByRole('navigation', { name: 'Main navigation' })
    await expect(nav).toBeVisible()
    await expect(nav.locator('.nav-group-label')).toHaveText(['Sales', 'Planning', 'Data & checks'])
    await expect(nav.locator('.nav-item .nav-label')).toHaveText([
      'Overview', 'Sales Analysis', 'Product Sales', 'Sales by Area', 'Sales Forecasts',
      'Inventory Planning', 'Data Sources', 'Sales Records', 'Itemized Sales Preview', 'Weather Data Checks',
    ])
    const width = await page.locator('.sidebar').evaluate((el) => el.getBoundingClientRect().width)
    expect(Math.round(width)).toBe(250)
    const heights = await nav.locator('.nav-item').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)))
    expect(new Set(heights)).toEqual(new Set([44]))
    const overview = navItem(page, 'Overview')
    await expect(overview).toHaveAttribute('aria-current', 'page')
    const style = await overview.evaluate((el) => ({
      weight: getComputedStyle(el).fontWeight,
      marker: getComputedStyle(el, '::before').backgroundColor,
      position: getComputedStyle(el).position,
      overflow: getComputedStyle(el).overflow,
    }))
    expect(style).toEqual({ weight: '700', marker: 'rgb(245, 184, 61)', position: 'relative', overflow: 'hidden' })
    await expect(page.locator('.sidebar .sidebar-action', { hasText: 'Help' })).toBeVisible()
    await expect(page.locator('.sidebar #sidebarLogoutBtn')).toContainText('Sign out')
    await expect(page.getByTestId('sidebar-account-card')).toBeVisible()
  })

  test('every destination activates its page, aria-current and heading focus', async ({ page }) => {
    await openShell(page)
    for (const [label, id] of PAGES) {
      await navItem(page, label).click()
      await expect(page.locator(`#page-${id}`)).toHaveClass(/active/)
      await expect(page.locator('.page.active')).toHaveCount(1)
      await expect(page.locator('.sidebar [aria-current="page"]')).toHaveCount(1)
      await expect(navItem(page, label)).toHaveAttribute('aria-current', 'page')
      await expect(page.locator('#topbar-title')).toBeFocused()
    }
    await expect(page.locator('.sidebar a[data-itemized-preview-link]')).toHaveAttribute('href', '/itemized-preview')
  })

  test('keyboard activation moves focus to the page heading', async ({ page }) => {
    await openShell(page)
    await navItem(page, 'Product Sales').focus()
    await expect(navItem(page, 'Product Sales')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#page-products')).toHaveClass(/active/)
    await expect(page.locator('#topbar-title')).toBeFocused()
  })

  for (const [role, visible] of [['admin', true], ['analyst', true], ['planner', false], ['viewer', false]] as const) {
    test(`Itemized Sales Preview is ${visible ? 'shown' : 'hidden'} for ${role}`, async ({ page }) => {
      await openShell(page, role)
      await expect(page.locator('.sidebar a[data-itemized-preview-link]')).toHaveCount(visible ? 1 : 0)
      await expect(page.locator('.sidebar .nav-item')).toHaveCount(visible ? 10 : 9)
    })
  }

  test('collapses to an icon rail with hover and focus labels, and the content resizes', async ({ page }) => {
    await openShell(page)
    const toggle = page.locator('.nav-toggle')
    await expect(toggle).toHaveAttribute('aria-controls', 'dashboardNavigation')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const mainWidth = () => page.locator('.main').evaluate((el) => Math.round(el.getBoundingClientRect().width))
    const before = await mainWidth()
    await toggle.click()
    await expect(page.locator('body')).toHaveClass(/nav-collapsed/)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect.poll(() => page.locator('.sidebar').evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(72)
    await expect.poll(mainWidth).toBeGreaterThan(before + 150)
    await expect(navItem(page, 'Sales Analysis').locator('.nav-label')).toBeHidden()

    const tooltip = page.locator('#navRailTooltip')
    await navItem(page, 'Sales Analysis').hover()
    await expect(tooltip).toBeVisible()
    await expect(tooltip).toHaveText('Sales Analysis')
    await page.mouse.move(800, 400)
    await expect(tooltip).toBeHidden()
    await navItem(page, 'Inventory Planning').focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(tooltip).toHaveText('Inventory Planning')
    await page.locator('.sidebar #sidebarLogoutBtn').hover()
    await expect(tooltip).toHaveText('Sign out')

    await toggle.click()
    await expect(page.locator('body')).not.toHaveClass(/nav-collapsed/)
    await expect.poll(mainWidth).toBe(before)
  })

  test('chart canvases follow the sidebar width', async ({ page }) => {
    await openShell(page)
    const canvasWidth = () => page.evaluate(() => {
      const canvas = Array.from(document.querySelectorAll<HTMLCanvasElement>('#page-overview canvas'))
        .find((el) => el.getBoundingClientRect().width > 0)
      return canvas ? Math.round(canvas.getBoundingClientRect().width) : null
    })
    const before = await canvasWidth()
    test.skip(before === null, 'No overview canvas is built while analytical data is held back')
    await page.locator('.nav-toggle').click()
    await expect.poll(canvasWidth).toBeGreaterThan(before!)
  })

  test('Help opens the guidance dialog and Sign out ends the session', async ({ page }) => {
    await openShell(page)
    await page.locator('.sidebar .sidebar-action', { hasText: 'Help' }).click()
    await expect(page.locator('#helpGuidanceModal')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#helpGuidanceModal')).toBeHidden()
    const logout = page.waitForRequest((request) => request.url().includes('/api/auth/logout'))
    await page.locator('.sidebar #sidebarLogoutBtn').click()
    await logout
    await expect(page.getByRole('button', { name: 'Login', exact: true })).toBeVisible()
    await expect(page.locator('.sidebar')).toHaveCount(0)
    expect((await page.context().cookies()).some((cookie) => cookie.name === 'medshield.accessToken')).toBe(false)
  })
})

test.describe('navigation redesign: mobile 390px', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('drawer opens, traps focus, and closes by every route', async ({ page }) => {
    await openShell(page)
    const toggle = page.locator('.nav-toggle')
    const sidebar = page.locator('.sidebar')
    const closeButton = sidebar.getByRole('button', { name: 'Close navigation' })
    const backdrop = page.locator('#sidebarBackdrop')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toHaveAttribute('aria-controls', 'dashboardNavigation')
    expect(await sidebar.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(0)

    const open = async () => {
      await toggle.focus()
      await toggle.click()
      await expect(page.locator('body')).toHaveClass(/nav-open/)
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      await expect(closeButton).toBeVisible()
      await expect(backdrop).toBeVisible()
      await expect(closeButton).toBeFocused()
    }

    await open()
    const stays = async () => page.evaluate(() => document.querySelector('.sidebar')!.contains(document.activeElement))
    for (let index = 0; index < 16; index += 1) {
      await page.keyboard.press('Tab')
      expect(await stays(), `Tab ${index + 1}`).toBe(true)
    }
    for (let index = 0; index < 4; index += 1) {
      await page.keyboard.press('Shift+Tab')
      expect(await stays(), `Shift+Tab ${index + 1}`).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(page.locator('body')).not.toHaveClass(/nav-open/)
    await expect(toggle).toBeFocused()

    await open()
    await page.mouse.click(380, 420)
    await expect(page.locator('body')).not.toHaveClass(/nav-open/)
    await expect(toggle).toBeFocused()

    await open()
    await closeButton.click()
    await expect(page.locator('body')).not.toHaveClass(/nav-open/)
    await expect(toggle).toBeFocused()

    await open()
    await navItem(page, 'Sales by Area').click()
    await expect(page.locator('body')).not.toHaveClass(/nav-open/)
    await expect(page.locator('#page-territory')).toHaveClass(/active/)
    await expect(page.locator('#topbar-title')).toBeFocused()
    await expect(navItem(page, 'Sales by Area')).toHaveAttribute('aria-current', 'page')
  })

  test('short screens keep Help and Sign out reachable while the menu scrolls', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 420 })
    await openShell(page)
    await page.locator('.nav-toggle').click()
    const help = page.locator('.sidebar .sidebar-action', { hasText: 'Help' })
    const signOut = page.locator('.sidebar #sidebarLogoutBtn')
    for (const control of [help, signOut]) {
      await expect(control).toBeVisible()
      const box = (await control.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(420)
    }
    const scroll = await page.locator('.sidebar .nav').evaluate((el) => ({
      scrolls: el.scrollHeight > el.clientHeight,
      overflowY: getComputedStyle(el).overflowY,
    }))
    expect(scroll.overflowY).toBe('auto')
    expect(scroll.scrolls).toBe(true)
    await page.locator('.sidebar .nav').evaluate((el) => { el.scrollTop = el.scrollHeight })
    await expect(navItem(page, 'Weather Data Checks')).toBeInViewport()
  })
})
