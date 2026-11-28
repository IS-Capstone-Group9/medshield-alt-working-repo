import {test, expect, type Page} from '@playwright/test'
import {mountDashboardHarness} from './helpers/dashboard-harness'

// Invented studies: check the real renderers, denominators and links, not live acceptance.
const retention = {families: 100, year2_known: 100, survival_y2_pct: 25, survival_y3_pct: 10, value_retention_y2_pct: 20, one_month_pct: 40}
const check = {ingredient: 60, label: 40, rule: 'synthetic', outcome: 'fail'}
const responses = {
  '/api/sales/ingredient-segments': {
    source: {window_current: '2024-10..2026-09', window_classified: '2022-10..2024-09', rules_sha256: 'a'.repeat(64), catalog_version: 'Synthetic'},
    coverage: {ingredients: 2, share_of_current_sales_pct: 80}, checks: {A_class_stable: check, pattern_stable: check, error_order: check},
    readings: [{reading: 'readiness', label: 'Synthetic large-order study', ingredients: 2, value_share_pct: 60, past_forecast_error_pct: null, top_ingredients: []}],
    ingredients: [], notes: {basis: 'Synthetic basis', status: 'Candidate only', limits: 'No purchase approval'},
  },
  '/api/sales/family-abc-xyz': {year: 2026, families: [{family: 'SYNTHETIC FAMILY', abc_xyz: 'AX', net_php: 100, share_pct: 100, months_with_sales: 12, cv: 0.2, handling: 'Review only'}],
    grid: {AX: {families: 1, share_pct: 100}}, mapping: {sha256: 'a'.repeat(64), review_status: 'candidate'}},
  '/api/sales/diagnostic-breakdowns': {source: {dataset_id: 'synthetic-study', fact_version: 0, total_php: 1000}, survival: {
    all: retention, by_cohort: [{cohort: 2024, ...retention}], early_repeat_signal: {consistent: false, yes: retention, no: retention}, large_order_start: {yes: retention, no: retention},
  }},
  '/api/sales/demand-profile': {source: {dataset_id: 'synthetic-study', fact_version: 0, category_mapping_scope: 'Synthetic'},
    windows: {current: ['2024-10', '2026-09'], earlier: ['2022-10', '2024-09']}, profile: [], current_sales_by_class_pct: {LARGE_ORDER: 45, STEADY: 5},
    check: {categories: 10, forecast_order_holds: false, same_class: 4, stability_pct: 40, usable_planning_guide: false, by_earlier_class: {}}, registered: {seasonal_categories: '0 of 10', disease_links: '0 of 10'}},
}
async function open(page: Page, width: number, studies = false) {
  await page.setViewportSize({width, height: 950})
  await mountDashboardHarness(page, studies ? responses : {})
  if (width <= 1024) await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
  await page.locator('[data-dashboard-page="products"]').click()
  await expect(page.locator('.pp-kpi dd').first()).toContainText('₱')
}

test('cost coverage describes record counts even when their sales amounts differ', async ({page}) => {
  await open(page, 1440)
  await page.evaluate(() => (window as any).setSalesSectorsData({source: {file: 'Synthetic count control', excluded: {}}, rows: [
    {product: 'SMALL SALE WITH COST', period: '2026-02', revenue: 100, positive_sales: 100, returns_value: 0, income: 20, margin_revenue_basis: 100, row_count: 1, evidence: 'actual'},
    {product: 'LARGE SALE WITHOUT COST', period: '2026-02', revenue: 900, positive_sales: 900, returns_value: 0, income: null, margin_revenue_basis: null, row_count: 1, evidence: 'actual'},
  ]}))
  // One of two records supports margin: 50%, although it accounts for only 10% of pesos.
  await expect(page.locator('.pp-kpi').nth(2).locator('dt')).toHaveText('Records with costs')
  await expect(page.locator('.pp-kpi').nth(2).locator('dd:not(.pp-note)')).toHaveText('50.00%')
  await expect(page.locator('.pp-kpi').nth(1).locator('dd:not(.pp-note)')).toHaveText('20.00%')
  const guide = page.locator('#productReadingGuide')
  await expect(guide).not.toHaveAttribute('open', '')
  expect(await guide.evaluate(el => Boolean(el.compareDocumentPosition(document.querySelector('#productAnalyticalLayout')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
  await guide.locator('summary').press('Enter')
  await expect(guide).toContainText('60 of every 100 records')
  await expect(guide).toContainText('₱20 left from each ₱100')
  await expect(page.locator('#productGroupHelp')).toBeVisible()
  await expect(page.locator('#ppReviewList li').first().locator('p')).toBeVisible()
})

for (const width of [390, 1440]) test(`study cards align and open matching evidence at ${width}px`, async ({page}, info) => {
  await open(page, width, true)
  await page.getByRole('tab', {name: 'Planning studies', exact: true}).click()
  const cards = page.locator('#ppPlanningList li')
  await expect(cards.locator('.pp-value')).toHaveText(['60%', 'Suggested product groups', '25.0%', '45%'])
  await expect(cards.nth(0).locator('.pp-metric')).toHaveText('Share of medicine sales')
  await expect(cards.nth(0).locator('.pp-note-text')).toContainText('large orders')
  await expect(cards.nth(1)).toContainText('Product links need review')
  await expect(cards.nth(2)).toContainText('First recorded does not mean a product launch')
  await expect(cards.nth(3)).toContainText('not reliable stock rules')
  await expect(page.locator('#ppStudyEvidence')).not.toHaveAttribute('open', '')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  const first = (await cards.nth(0).boundingBox())!
  const second = (await cards.nth(1).boundingBox())!
  if (width === 1440) {
    expect(second.y).toBe(first.y)
    expect(second.height).toBe(first.height)
    const firstButton = (await cards.nth(0).getByRole('button').boundingBox())!
    const secondButton = (await cards.nth(1).getByRole('button').boundingBox())!
    expect(secondButton.y).toBe(firstButton.y)
  } else {
    expect(second.x).toBe(first.x)
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height)
  }
  await page.locator('#page-products').screenshot({path: info.outputPath(`product-studies-${width}.png`)})
  const categoryAction = cards.nth(3).getByRole('button', {name: 'Read this study: How do product groups sell?'})
  await categoryAction.focus()
  await page.locator('#segReadiness').evaluate(el => { el.textContent = '61%' })
  await expect(cards.nth(0).locator('.pp-value')).toHaveText('61%')
  await expect(categoryAction).toBeFocused()
  for (const [index, target] of ['#ingredientSegments', '#familyAbc', '#dxSurvival', '#dpProfile'].entries()) {
    await cards.nth(index).getByRole('button', {name: /Read this study/}).press('Enter')
    await expect(page.locator(target)).toBeVisible()
    await expect(page.locator(target)).toBeFocused()
    await page.locator('#ppStudyEvidence > summary').press('Enter')
    await expect(page.locator('#ppStudyEvidence')).not.toHaveAttribute('open', '')
  }
})
