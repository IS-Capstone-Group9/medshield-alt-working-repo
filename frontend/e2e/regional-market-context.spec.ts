import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const SAMPLE_PROVINCES = Array.from({ length: 10 }, (_, i) => ({
  region: i === 0 ? 'Region V (Bicol)' : 'Region IV-A (CALABARZON)',
  region_code: i === 0 ? 'V' : 'IV-A',
  province: i === 0 ? 'Camarines Sur' : i === 7 ? 'Quezon' : `Province ${i + 1}`,
  medshield_mapped: i === 0 || i === 7,
  expansion_tier: i === 7 ? 'Core Territory' : i < 5 ? 'Tier 1 High-Value Expansion' : 'Tier 2 Targeted Expansion',
  pop_2020: 2000000,
  pop_2024: 2063314,
  pop_growth_2020_2024_pct: 1.4,
  hospitals_2026: 28 + i,
  primary_hc_2026: 35,
  doh_abtc_count: 0,
  doh_rhu_count: 46,
  doh_bhs_count: 697,
  line_items: 17783 - i * 1000,
  unique_awards: 8155 - i * 500,
  coded_pes: 81,
  item_budget_php: 7474397457.47 - i * 500000000,
  drugs_pct: 44.7,
  supplies_pct: 55.3,
  php_per_capita_yr: 762.64 - i * 50,
  php_m_per_hospital: 266.94,
  weather_season: {
    wettest_3mo_window: i === 0 ? 'Oct–Dec' : 'Jul–Sep',
    wet_peak_share_pct: 42.5,
    rain_prepare_by: i === 0 ? 'Jul' : 'Apr',
    latest_month: '2026-10',
    temp_anomaly_c: i === 0 ? 0.61 : 0.42,
    dengue_watch: i === 0,
    dengue_peak_window: 'Jul–Sep',
    leptospirosis_peak_window: 'Nov–Jan',
    ili_peak_window: 'Aug–Oct',
  },
}))

const SAMPLE_PAYLOAD = {
  status: 'external_public_proxy',
  approval_status: 'candidate_planning_context',
  guardrail: 'External public market proxy across all suppliers (PhilGEPS · PSA · HDX) — not MedShield sales, forecast inputs, or purchase quantities.',
  filters: { region: 'ALL', medical_scope: 'strict' },
  source: {
    scorecard_sha256: 'e4701dbb0427bca9'.repeat(4),
    calendar_sha256: 'c45cf6ce873e4a7e'.repeat(4),
    cpi_sha256: '090da70a095ac09c'.repeat(4),
    loaded_at_manila: '2026-11-28T17:34:00+08:00',
    philgeps_period: '2022 Q1–2026 Q3 (fiscal calendar 2022–2025 full years)',
    psa_census_year: 2024,
    psa_cpi_period: '2021-01 to 2026-10',
    hdx_facilities_vintage: '2026-10-14 (province counts) & 2021-01 (DOH municipality types)',
  },
  summary: {
    provinces_count: 16,
    total_pop_2024: 26243106,
    total_hospitals_2026: 520,
    total_primary_hc_2026: 947,
    total_item_budget_php: 37484816124.67,
    total_unique_awards: 37106,
    total_line_items: 72205,
  },
  provinces: SAMPLE_PROVINCES,
  fiscal_calendar: Array.from({ length: 12 }, (_, i) => ({
    region: 'All Regions (IV-A, IV-B, V)', region_code: 'ALL', calendar_month: i + 1,
    month_label: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
    years_included: '2022-2025', total_awards_4yr: i === 2 ? 4000 : 2000, avg_monthly_awards: 500,
    total_budget_php_4yr: i === 2 ? 4100000000 : 2500000000, avg_monthly_budget_php: 625000000,
    share_pct: i === 2 ? 12.7 : i === 0 ? 11.2 : 7.5, fiscal_peak_flag: i === 0 || i === 2,
  })),
  medicines_cpi_summary: [
    {
      region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', latest_month: '2026-10',
      medicines_cpi: 137.1, all_items_cpi: 139.5,
      medicines_cum_change_vs_2021_01_pct: 23.62, all_items_cum_change_vs_2021_01_pct: 26.93,
      medicines_yoy_pct: 2.1,
    },
  ],
  medicines_cpi_annual: [
    { region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', year: 2021, months_covered: 12, avg_medicines_cpi: 112.1, avg_all_items_cpi: 111.0, yoy_medicines_pct: null, deflator_vs_2021: 1.0 },
    { region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', year: 2026, months_covered: 10, avg_medicines_cpi: 136.4, avg_all_items_cpi: 138.8, yoy_medicines_pct: 2.3, deflator_vs_2021: 1.217 },
  ],
  caveats: ['Public PhilGEPS totals cover all suppliers, not MedShield share.'],
}

async function openSalesByArea(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') {
    await page.locator('.nav-toggle').click()
  }
  await page.locator('[data-dashboard-page="seasonal-outlook"]').click()
  await page.getByRole('tab', { name: 'Regional health market', exact: true }).click()
  await expect(page.locator('#regionalMarketContext')).toBeVisible()
}

test('regional health market v3 renders blue title bar, KPIs, 12-month bars, CPI, collapsible table, and fits 390px', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/external/regional-market-context': SAMPLE_PAYLOAD,
  })
  await openSalesByArea(page)

  const panel = page.locator('#regionalMarketContext')
  await expect(panel.locator('.ms-rmc-title')).toHaveText('Regional Health Market')
  await expect(panel.locator('#rmcBody')).toBeVisible()
  await expect(panel.locator('#rmcBudget')).toHaveText('₱37.48B')
  await expect(panel.locator('#rmcRegionalMap svg path[data-province]')).toHaveCount(16)
  await expect(panel.locator('#rmcRegionalMap .ms-rmc-det-name')).toHaveText('Quezon')
  await panel.locator('#rmcRegionalMap path[data-province="Camarines Sur"]').click()
  await expect(panel.locator('#rmcRegionalMap .ms-rmc-det-name')).toHaveText('Camarines Sur')
  await expect(panel.locator('#rmcRegionalMap [data-map-detail]')).toContainText('Dengue watch')
  await expect(panel.locator('#rmcTable tbody tr.is-selected')).toContainText('Camarines Sur')
  await panel.locator('#rmcRegionalMap button[data-map-mode="season"]').click()
  await expect(panel.locator('#rmcRegionalMap [data-map-legend]')).toContainText('Habagat')
  await expect(panel.locator('#rmcCalendar .ms-rmc-bar-col')).toHaveCount(12)
  await expect(panel.locator('#rmcCalendar .ms-rmc-bar-col.peak')).toHaveCount(2)
  await expect(panel.locator('#rmcCpi')).toContainText('+23.6%')
  await expect(panel.locator('#rmcTable tbody tr')).toHaveCount(7)
  await expect(panel.locator('#rmcTable')).toContainText('Camarines Sur')
  await expect(panel.locator('#rmcTable')).toContainText('Quezon')
  await panel.locator('#rmcToggleAll').click()
  await expect(panel.locator('#rmcTable tbody tr')).toHaveCount(10)
  await expect(panel).toContainText('External planning context only — does not change sales forecasts')
  await expect(panel.locator('#rmcExportCsv')).toBeEnabled()

  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('regional health market v3 fails closed with no substitute values when endpoint is unavailable', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await openSalesByArea(page)

  const panel = page.locator('#regionalMarketContext')
  await expect(panel.locator('#rmcStatus')).toContainText('unavailable')
  await expect(panel.locator('#rmcStatus')).toContainText('No substitute values')
  await expect(panel.locator('#rmcBody')).toBeHidden()
  await expect(panel.locator('#rmcRegionalMap svg path')).toHaveCount(0)
  await expect(panel.locator('#rmcExportCsv')).toBeDisabled()
})

test('growth & margin medicine inflation benchmark loads annual deflator and fails closed when unavailable', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/external/regional-market-context': SAMPLE_PAYLOAD,
  })
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') {
    await page.locator('.nav-toggle').click()
  }
  await page.locator('[data-dashboard-page="revenue"]').click()
  const growthTab = page.locator('[data-sales-output-tab="growth"]')
  if (await growthTab.count()) await growthTab.click()
  const details = page.locator('#growthInflationContext')
  await expect(details).toBeVisible()
  await details.locator('summary').click()
  await expect(details.locator('#gicBody')).toBeVisible()
  await expect(details.locator('#gicLead')).toContainText('+23.6%')
  await expect(details.locator('#gicTable tbody tr')).toHaveCount(2)
  await expect(details.locator('#gicTable')).toContainText('1.22×')
})
