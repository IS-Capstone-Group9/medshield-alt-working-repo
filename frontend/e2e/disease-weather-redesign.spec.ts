import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const ewSeries = Array.from({ length: 24 }, (_, i) => ({
  month: `${2024 + Math.floor((i + 10) / 12)}-${String(((i + 10) % 12) + 1).padStart(2, '0')}`,
  rsi: i === 0 ? null : i === 1 ? 0 : 0.45 + (i % 4) * 0.1,
  rain_mm: 210,
  dengue_dii: i === 0 ? null : i === 1 ? 0 : 12 + (i % 5) * 4,
  leptospirosis_dii: 0.2,
}))

const ewPayload = {
  latest_rain_month: '2026-10',
  latest_disease_month: '2026-09',
  enso: {
    month: '2026-09',
    season: 'ASO',
    oni: 2.1,
    phase: 'El Nino',
    strength: 'strong',
    context: 'Heat and water storage raise dengue risk; dry soil increases flash-flood runoff when rain returns.',
  },
  territories: [
    {
      territory: 'Batangas',
      rain_month: '2026-10',
      rsi: 0.59,
      rain_mm: 240,
      rsi_threshold: 0.78,
      rain_flag: false,
      history_years: 8,
      climate: {
        pagasa_type: 'Type I',
        observed_season: { years: 8, peak_label: 'Oct–Dec', prepare_by: 'Jul', peak_share_pct: 38 },
      },
      temperature: { month: '2026-10', mean_c: 26.9, normal_c: 26.5, anomaly_c: 0.4, watch_dengue_from: null },
      disease: {
        Dengue: { month: '2026-09', dii: 6.5, normal_dii: 10, ratio: 0.65 },
        Leptospirosis: { month: '2026-09', dii: 1.5, normal_dii: 0.8, ratio: 1.88 },
      },
      series: ewSeries,
    },
    {
      territory: 'Quezon',
      rain_month: '2026-10',
      rsi: 0.55,
      rain_mm: 300,
      rsi_threshold: 0.8,
      rain_flag: false,
      history_years: 8,
      disease: {
        Dengue: { month: '2026-09', dii: 15, normal_dii: 10, ratio: 1.5 },
        Leptospirosis: { month: '2026-09', dii: 1.6, normal_dii: 0.8, ratio: 2.0 },
      },
      series: ewSeries,
    },
  ],
}

const histRows = Array.from({ length: 108 }, (_, i) => ({
  period: `${2017 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`,
  sales: null,
  disease: i < 12 ? null : i === 31 ? 2234 : 180 + (i % 12) * 35,
  tayabas: i >= 96 ? null : i === 31 ? 176.9 : 140 + (i % 12) * 40,
  alabat: i >= 96 ? null : 160 + (i % 12) * 30,
  nasa: i < 48 ? null : 150 + (i % 12) * 25,
}))

const histPayload = {
  scope: { territory: 'Quezon', buyer_scope: 'All', start: '2017-01', end: '2025-12', alignment: 'same_calendar_month' },
  rows: histRows,
  coverage: (['sales', 'disease', 'tayabas', 'alabat', 'nasa'] as const).map((key) => ({
    key,
    observed_months: histRows.filter((r) => r[key] !== null).length,
    total_months: 108,
    first_period: histRows.find((r) => r[key] !== null)?.period ?? null,
    last_period: [...histRows].reverse().find((r) => r[key] !== null)?.period ?? null,
  })),
  coobserved_months: 84,
  checksum: 'fixture-hist-20261129',
  loaded_at: '2026-11-29',
  interpretation: 'Historical seasonal reference for Quezon.',
  limitations: ['Missing months remain blank.'],
  release: {
    dataset_id: 'fixture-ds',
    fact_delta_version: 1,
    policy_version: 'v8',
    financial_publication: { publication_id: 'pub-fixture', manifest_sha256: 'hash-fixture' },
  },
  sources: {
    sales: { table: 'fact_sales', version: 1, dataset_id: 'fixture-ds' },
    doh: { table: 'doh_surveillance', checksum: 'doh-1', identities: ['DOH'] },
    pagasa: { table: 'pagasa_rain', version: 2, checksum: 'pagasa-1' },
    nasa: { table: 'nasa_rain', checksum: 'nasa-1', last_fetched_at: '2026-10-15' },
  },
}

async function openSignalsTab(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && (await page.locator('.nav-toggle').getAttribute('aria-expanded')) !== 'true') {
    await page.locator('.nav-toggle').click()
  }
  await page.locator('[data-dashboard-page="seasonal-outlook"]').first().click()
  await page.getByRole('tab', { name: 'Disease & weather signals', exact: true }).click()
}

test('Disease & weather signals 2026 redesign renders cleanly with purposeful copy and interactive charts', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await mountDashboardHarness(page, {
    '/api/external/early-warning': ewPayload,
    '/api/sales/historical-context': histPayload,
  })
  await openSignalsTab(page)

  // Context bar uses purposeful seasonal planning framing without negative disclaimers
  const seasonalPage = page.locator('#page-seasonal-outlook')
  await expect(seasonalPage).not.toContainText(/does not predict sales|never drive MedShield sales forecasts|do not establish cause or predict sales/i)

  // Card 1: Rain & Disease Indicators
  await expect(page.locator('#ewStatus')).toHaveText('NASA POWER rainfall · Oct 2026 · DOH reported cases · Sep 2026')
  await expect(page.locator('#ewFlagged')).toHaveText('0 of 2')
  await expect(page.locator('#ewRainBadge')).toHaveText('All normal')
  await expect(page.locator('#ewDengue')).toHaveText('1 of 2')
  await expect(page.locator('#ewDengueBadge')).toHaveText('1 area elevated')
  await expect(page.locator('#ewLepto')).toHaveText('2 of 2')
  await expect(page.locator('#ewLeptoBadge')).toHaveText('2 areas elevated')
  await expect(page.locator('#ewSeason')).toBeVisible()
  await expect(page.locator('#ewSeason')).toContainText('Wettest Oct–Dec')
  await expect(page.locator('#ewSeason')).toContainText('Prepare by Jul')
  await expect(page.locator('#ewRainChart')).toBeVisible()
  await expect(page.locator('#ewChart')).toBeVisible()

  // Verify null/zero gap preservation on charts
  const chartCheck = await page.evaluate(() => {
    const api = (window as unknown as { Chart: { getChart: (el: HTMLElement | null) => { data: { datasets: Array<{ label: string; data: unknown[]; spanGaps?: boolean }> } } } }).Chart
    const disease = api.getChart(document.getElementById('ewChart'))
    const rain = api.getChart(document.getElementById('ewRainChart'))
    return {
      diseaseNames: disease.data.datasets.map((d) => d.label),
      diseaseGaps: disease.data.datasets[0].data.slice(0, 2),
      spanGaps: disease.data.datasets[0].spanGaps,
      rainGaps: rain.data.datasets[0].data.slice(0, 2),
      hasThresholdLine: rain.data.datasets.some((d) => d.label === 'High-rain threshold'),
    }
  })
  expect(chartCheck).toEqual({
    diseaseNames: ['Dengue', 'Leptospirosis'],
    diseaseGaps: [null, 0],
    spanGaps: false,
    rainGaps: [null, 0],
    hasThresholdLine: true,
  })

  // Card 2: Historical Disease & Rainfall Patterns
  await expect(page.locator('#historicalContextResult')).toBeVisible()
  await expect(page.locator('#historicalContextCoverage dt')).toHaveText(['Dengue reports', 'Tayabas rainfall'])
  await expect(page.locator('#historicalPeakCount')).toHaveText('2,234 cases')
  await expect(page.locator('#historicalPeakMonth')).toHaveText('Aug 2019')
  await expect(page.locator('#historicalChart-disease')).toBeVisible()
  await expect(page.locator('#historicalChart-tayabas')).toBeVisible()

  // Switch rainfall source to NASA POWER
  await page.locator('#historicalComparisonPanel').getByText('NASA POWER', { exact: true }).click()
  await expect(page.locator('#historicalChart-nasa')).toBeVisible()

  // Filter period to 2019
  await page.selectOption('#historicalContextYear', '2019')
  await expect(page.locator('#historicalContextTable tbody tr')).toHaveCount(12)

  // Reset to all and check desktop/tablet/phone overflow
  await page.selectOption('#historicalContextYear', 'all')
  for (const width of [1440, 824, 390]) {
    await page.setViewportSize({ width, height: 900 })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  }
})

test('Disease & weather signals fail closed cleanly when analytical sources are unavailable', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await openSignalsTab(page)
  await expect(page.locator('#ewStatus')).toContainText('unavailable')
  await expect(page.locator('#ewFlagged')).toHaveText('–')
  await expect(page.locator('#ewChart')).toBeHidden()
  await expect(page.locator('#ewTerritory')).toBeDisabled()
  await expect(page.locator('#historicalContextStatus')).toContainText('unavailable from Databricks')
  await expect(page.locator('#historicalContextExport')).toBeDisabled()
})
