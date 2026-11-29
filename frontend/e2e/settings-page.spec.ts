import { test, expect } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

test.describe('Minimalist Settings page', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('renders Settings in sidebar nav, switches tabs, persists preferences, and resets defaults', async ({ page }) => {
    await mountDashboardHarness(page, {
      '/api/health': { status: 'ok', ok: true },
    })

    const navItem = page.locator('#settingsNavItem')
    await expect(navItem).toBeVisible()
    await expect(navItem).toContainText('Settings')
    await navItem.click()

    await expect(navItem).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('#topbar-title')).toHaveText('Settings')
    await expect(page.locator('#topbar-sub')).toHaveText('Workspace preferences and account access')

    // Preferences tab active by default
    await expect(page.locator('#settingsTab-preferences')).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('#settingsPanel-preferences')).toBeVisible()

    // Light-only: no Appearance/dark-mode option
    await expect(page.locator('[data-pref-group="appearance"]')).toHaveCount(0)

    // Toggle Number Format -> Exact, Table Density -> Compact, Lead Time -> 30d
    await page.locator('[data-pref-key="numberFormat"][data-pref-value="exact"]').click()
    await page.locator('[data-pref-key="tableDensity"][data-pref-value="compact"]').click()
    await page.locator('[data-pref-key="defaultLeadDays"][data-pref-value="30"]').click()

    const saved = await page.evaluate(() => {
      const raw = window.localStorage.getItem('medshield-workspace-prefs-v1')
      return raw ? JSON.parse(raw) : null
    })
    expect(saved).toMatchObject({
      numberFormat: 'exact',
      tableDensity: 'compact',
      defaultLeadDays: '30',
    })

    // Reset defaults restores defaults and keeps light-only mode
    await page.locator('#settingsResetDefaults').click()
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark')
    await expect(page.locator('#settingsSaveStatus')).toContainText('Defaults restored')

    // Account tab shows signed-in identity and read-only role
    await page.locator('#settingsTab-account').click()
    await expect(page.locator('#settingsPanel-account')).toBeVisible()
    await expect(page.locator('#settingsAccountRole')).toBeVisible()

    // System tab checks gateway health and shows read-only governance boundaries
    await page.locator('#settingsTab-system').click()
    await expect(page.locator('#settingsPanel-system')).toBeVisible()
    await expect(page.locator('#settingsGatewayStatusText')).toHaveText('Gateway healthy')

    // Zero horizontal overflow on desktop
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('fails closed on gateway health error and fits 390px phone width with zero overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await mountDashboardHarness(page, {})

    await page.locator('#settingsNavItem').evaluate((el) => (el as HTMLElement).click())
    await expect(page.locator('#page-settings')).toHaveClass(/active/)

    await page.locator('#settingsTab-system').click()
    await expect(page.locator('#settingsGatewayStatusText')).toHaveText('Gateway check unavailable')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('renders SYSTEM sidebar heading and loads Audit Logs from /api/audit with filtering and fail-closed state', async ({ page }) => {
    await mountDashboardHarness(page, {
      '/api/audit': [
        {
          log_id: 101,
          username: 'adrian.admin',
          action: 'LOGIN',
          detail: 'Authenticated via Supabase Auth',
          created_at: '2026-11-29T10:15:00.000Z',
        },
        {
          log_id: 102,
          username: 'analyst.maria',
          action: 'EXPORT_CSV',
          detail: 'Downloaded Sales Records filtered export',
          created_at: '2026-11-29T11:20:00.000Z',
        },
      ],
    })

    await expect(page.locator('.sidebar .nav-group-label', { hasText: 'System' })).toBeVisible()
    const auditNav = page.locator('#auditLogsNavItem')
    await expect(auditNav).toBeVisible()
    await auditNav.click()

    await expect(page.locator('#topbar-title')).toHaveText('Audit Logs')
    await expect(page.locator('#auditKpiTotal')).toHaveText('2')
    await expect(page.locator('#auditKpiUsers')).toHaveText('2')
    await expect(page.locator('#auditLogsCountText')).toHaveText('2 entries')
    await expect(page.locator('#auditLogsTableBody tr')).toHaveCount(2)

    await page.locator('[data-audit-quick="auth"]').click()
    await expect(page.locator('#auditLogsTableBody tr')).toHaveCount(1)
    await expect(page.locator('#auditLogsTableBody')).toContainText('adrian.admin')

    await page.locator('[data-audit-quick="all"]').click()
    await page.locator('#auditLogsActionFilter').selectOption('EXPORT_CSV')
    await expect(page.locator('#auditLogsTableBody tr')).toHaveCount(1)
    await expect(page.locator('#auditLogsTableBody')).toContainText('analyst.maria')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('shows unavailable state on Audit Logs when /api/audit returns 503', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await mountDashboardHarness(page, {})

    await page.locator('#auditLogsNavItem').evaluate((el) => (el as HTMLElement).click())
    await expect(page.locator('#auditLogsCountText')).toHaveText('Unavailable')
    await expect(page.locator('#auditLogsStateBox')).toContainText('Audit logs are currently unavailable')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  })
})
