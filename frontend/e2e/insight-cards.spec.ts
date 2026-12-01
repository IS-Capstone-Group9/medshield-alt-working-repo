import { test, expect, type Page, type Route } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

/** Synthetic cards with the gateway's shape (docs/INSIGHT_CARDS.md). Layout and behaviour only, never live evidence. */
const PAGES = ['overview', 'diagnostics', 'areas', 'products', 'forecast', 'seasonal', 'planning'] as const
const NAV: Record<string, string> = { diagnostics: 'revenue', areas: 'territory', products: 'products', forecast: 'forecast', seasonal: 'seasonal-outlook', planning: 'inventory' }
const PAGE_ID: Record<string, string> = { diagnostics: 'page-revenue', areas: 'page-territory', products: 'page-products', forecast: 'page-forecast', seasonal: 'page-seasonal-outlook', planning: 'page-inventory' }

const VISUALS: Record<string, unknown> = {
  diagnostics: { kind: 'margin-bridge', title: 'What moved the margin', fromLabel: '2025', fromPct: 60, mixPts: -1.5, ratePts: -0.5, toLabel: '2026', toPct: 58 },
  forecast: { kind: 'range-history', title: 'Recent quarters', points: [{ label: 'Q1 26', value: 300 }, { label: 'Q2 26', value: 320 }, { label: 'Q3 26', value: 335 }], nextLabel: 'Q4 26', low: 278, point: 328.5, high: 378 },
  seasonal: { kind: 'month-strip', title: 'Readiness months', months: [7, 8, 9, 10] },
}

function card(page: string, i: number, year: string | null) {
  const retro = page === 'products' || page === 'planning'
  return {
    id: `${page}-card`, step: `0${i + 1}`, layer: 'descriptive', page, question: `Fixture question for ${page}?`, status: 'ok',
    stats: [{ value: '₱638.0M', label: `Net sales · fixture ${year ?? 'all years'}` }],
    decision: { text: `Fixture decision for ${page}.`, light: page === 'planning' ? 'red' : page === 'diagnostics' ? 'amber' : 'green', rule: 'Fixture rule.' },
    visual: VISUALS[page] ?? { kind: 'stacked-split', leftPct: 55.4, rightPct: 44.6, leftLabel: 'Routine orders', rightLabel: 'Large orders (₱500k+)', title: 'Jan 2020–Sep 2026 sales mix' },
    answer: `Fixture answer for ${page} (${year ?? 'all years'}).`, meaning: 'Fixture meaning.',
    scope: { period: year ?? 'Jan 2017–Sep 2026', population: 'Itemized net sales', denominator: 'Margin: ₱567.0M with margin data' },
    confidence: { dots: 3, phrase: 'Usually within about 10%' }, evidenceType: page === 'planning' ? 'Scenario' : 'Observed', retrospective: retro,
    caveats: [...(page === 'planning' ? ['Planning scenario, not a purchase order.'] : []), ...(retro ? ['Tested on past data; not yet checked on new months.'] : [])],
    model: { name: `Fixture method for ${page}`, how: 'Fixture how.', why: 'Fixture why.', read: 'Fixture read.', defend: 'Fixture evidence.' },
    dataThrough: 'Sep 2026', action: { label: `Go to ${page}`, targetPage: page }, details: [{ label: 'Method', value: 'Fixture method' }],
  }
}

async function open(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 1000 })
  await mountDashboardHarness(page)
  const calls: string[] = []
  let outage = false
  await page.route('http://fixture.gateway/api/insights**', (route: Route) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    const url = new URL(route.request().url()); calls.push(url.search)
    if (outage) return route.fulfill({ status: 503, headers, contentType: 'application/json', body: '{"code":"INSIGHTS_UNAVAILABLE","error":"private detail"}' })
    const p = url.searchParams.get('page') ?? 'all', year = url.searchParams.get('year')
    const list = p === 'all' ? PAGES.map((x, i) => card(x, i, year)) : [card(p, PAGES.indexOf(p as typeof PAGES[number]), year)]
    return route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify({ cards: list }) })
  })
  await page.evaluate(() => (window as any).showPage('overview'))
  return { calls, setOutage: (v: boolean) => { outage = v } }
}

const answersTab = (page: Page) => page.locator('#page-overview .overview-task-tabs button[data-overview-tab-button="answers"]')

test('Overview → Business Answers renders all seven cards with scope, tags and keyboard Details', async ({ page }) => {
  const { calls } = await open(page)
  await answersTab(page).click()
  await expect(page.locator('#page-overview')).toHaveAttribute('data-overview-tab', 'answers')
  const cards = page.locator('#overviewAnswersPanel [data-insight-card]')
  await expect(cards).toHaveCount(7)
  await expect(page.locator('#overviewMonthly')).toBeHidden()
  await expect(cards.first()).toContainText('₱638.0M')
  await expect(page.locator('#overviewAnswersPanel [data-insight-scope]').first()).toContainText('Itemized net sales')
  await expect(page.locator('#overviewAnswersPanel [data-insight-card="products-card"] [data-insight-retro]')).toHaveText('Tested on past data')
  await expect(page.locator('#overviewAnswersPanel [data-insight-card="planning-card"] [data-insight-caveats]')).toContainText('Planning scenario, not a purchase order.')
  const summary = cards.first().locator('.ia-foot summary')
  await summary.focus(); await page.keyboard.press('Enter')
  await expect(cards.first().locator('.ia-foot details')).toHaveJSProperty('open', true)
  await expect(cards.first().locator('details table')).toContainText('Fixture method')
  await expect(cards.first().locator('[data-insight-read]')).toContainText('How to read it: Fixture read.')
  const model = cards.first().locator('[data-insight-model]')
  await model.locator('summary').click()
  await expect(model).toHaveJSProperty('open', true)
  await expect(model).toContainText('Evidence to defend it')
  await expect(model).toContainText('Fixture evidence.')
  expect(calls.some(c => c.includes('page=all'))).toBe(true)
  // Default tab is still Executive Summary for existing flows.
  await page.locator('#page-overview .overview-task-tabs button[data-overview-tab-button="summary"]').click()
  await expect(page.locator('#overviewAnswersPanel')).toBeHidden()
})

test('top decisions strip lists the three most urgent decisions first, and each card shows its light', async ({ page }) => {
  await open(page)
  await answersTab(page).click()
  const items = page.locator('#overviewAnswersPanel [data-insight-strip] li')
  await expect(items).toHaveCount(3)
  await expect(items.nth(0)).toContainText('Fixture decision for planning.')
  await expect(items.nth(1)).toContainText('Fixture decision for diagnostics.')
  await expect(page.locator('#overviewAnswersPanel [data-insight-card] [data-insight-decision]')).toHaveCount(7)
  await expect(page.locator('#overviewAnswersPanel [data-insight-card="planning-card"] [data-insight-decision]')).toHaveAttribute('data-light', 'red')
  await expect(page.locator('#overviewAnswersPanel .ia-bridge')).toHaveCount(1)
  await expect(page.locator('#overviewAnswersPanel .ia-hist .dot')).toHaveCount(3)
  await expect(page.locator('#overviewAnswersPanel .ia-months span.on')).toHaveText(['Jul', 'Aug', 'Sep', 'Oct'])
  await items.nth(0).locator('[data-insight-goto]').click()
  await expect(page.locator('#page-inventory')).toHaveClass(/active/)
})

test('each deep-dive page shows its matching card at the top', async ({ page }) => {
  await open(page)
  for (const p of Object.keys(NAV)) {
    await page.evaluate(nav => (window as any).showPage(nav), NAV[p])
    await page.locator(`.nav-item[data-dashboard-page="${NAV[p]}"]`).first().click().catch(() => {})
    const host = page.locator(`#${PAGE_ID[p]} > [data-insight-page="${p}"]`)
    await expect(host.locator('[data-insight-card]')).toHaveCount(1)
    await expect(host).toContainText(`Fixture answer for ${p}`)
  }
})

test('year filter change refetches and updates the cards', async ({ page }) => {
  const { calls } = await open(page)
  await answersTab(page).click()
  await expect(page.locator('#overviewAnswersPanel [data-insight-card]')).toHaveCount(7)
  const offered = await page.locator('#topbarYearSelect option').evaluateAll(o => o.map(x => (x as HTMLOptionElement).value).filter(v => /^\d{4}$/.test(v)))
  test.skip(!offered.length, 'harness offers no single year')
  // The year select can be visually hidden on Overview; drive it the way the topbar does.
  await page.locator('#topbarYearSelect').evaluate((el, v) => { (el as HTMLSelectElement).value = v; el.dispatchEvent(new Event('change', { bubbles: true })) }, offered[0])
  await expect(page.locator('#overviewAnswersPanel [data-insight-card]').first()).toContainText(`(${offered[0]})`)
  expect(calls.some(c => c.includes(`year=${offered[0]}`))).toBe(true)
})

test('gateway outage shows the explicit unavailable state with no figures, and Retry recovers', async ({ page }) => {
  const ctl = await open(page)
  ctl.setOutage(true)
  await answersTab(page).click()
  const panel = page.locator('#overviewAnswersPanel')
  await expect(panel.locator('[data-insight-status="unavailable"]')).toHaveCount(7)
  await expect(panel).toContainText('Live data unavailable — no substitute figures shown.')
  await expect(panel).not.toContainText('₱')
  await expect(panel).not.toContainText('private detail')
  ctl.setOutage(false)
  await panel.locator('[data-insight-retry]').first().click()
  await expect(panel.locator('[data-insight-status="ok"]')).toHaveCount(7)
})

const MISS_MATRIX_FIXTURE = {
  kind: 'miss-matrix',
  title: 'Which category misses cost the most?',
  wapeLimit: 50,
  missMedianPhp: 472_500,
  points: [
    { label: 'Vaccines', wapePct: 64, missPhp: 980_000, forecastable: false },
    { label: 'Medicines', wapePct: 32, missPhp: 735_000, forecastable: true },
    { label: 'Vitamins', wapePct: 24, missPhp: 210_000, forecastable: true },
    { label: 'Topicals', wapePct: 88, missPhp: 95_000, forecastable: false },
  ],
}

const LEAD_COMPARE_FIXTURE = {
  kind: 'lead-time-compare',
  title: 'Supplier delivery lead time vs 95% target',
  defaultDays: 14,
  targetPct: 95,
  rows: [
    { days: 7, stockPhp: 9_400_000, coveredPct: 82.0, fullyCoveredPct: 76.0 },
    { days: 14, stockPhp: 12_580_000, coveredPct: 87.0, fullyCoveredPct: 81.0 },
    { days: 30, stockPhp: 18_200_000, coveredPct: 93.0, fullyCoveredPct: 90.0 },
  ],
}

test('miss-matrix renders with quadrant labels on Business Answers and on Sales Forecasts', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mountDashboardHarness(page)
  await page.route('http://fixture.gateway/api/insights**', (route: Route) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    const url = new URL(route.request().url())
    const p = url.searchParams.get('page') ?? 'all'
    const make = (name: string, i: number) => ({ ...card(name, i, null), ...(name === 'forecast' ? { visual: MISS_MATRIX_FIXTURE } : {}) })
    const list = p === 'all' ? PAGES.map((x, i) => make(x, i)) : [make(p, PAGES.indexOf(p as typeof PAGES[number]))]
    return route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify({ cards: list }) })
  })
  await page.evaluate(() => (window as any).showPage('overview'))
  await answersTab(page).click()
  const boardMatrix = page.locator('#overviewAnswersPanel [data-miss-matrix]')
  await expect(boardMatrix).toHaveCount(1)
  await expect(boardMatrix).toContainText('Costly and unpredictable — hold cash buffer')
  await expect(boardMatrix).toContainText('Costly but predictable — forecast')
  await expect(boardMatrix).toContainText('Unpredictable but cheap — low priority')
  await expect(boardMatrix).toContainText('Predictable and cheap')
  await expect(boardMatrix).toContainText('Average miss (%)')
  await expect(boardMatrix).toContainText('Average miss per month (₱)')
  await expect(boardMatrix).not.toContainText('WAPE')

  // Also renders on Sales Forecasts deep-dive page
  await page.evaluate(() => (window as any).showPage('forecast'))
  await page.locator('.nav-item[data-dashboard-page="forecast"]').first().click().catch(() => {})
  const forecastMatrix = page.locator('#page-forecast > [data-insight-page="forecast"] [data-miss-matrix]')
  await expect(forecastMatrix).toHaveCount(1)
  await expect(forecastMatrix).toContainText('Costly and unpredictable — hold cash buffer')
})

test('lead-time toggle changes displayed stock value without refetching, and missing visual leaves card intact', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mountDashboardHarness(page)
  const calls: string[] = []
  await page.route('http://fixture.gateway/api/insights**', (route: Route) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    calls.push(route.request().url())
    const list = PAGES.map((x, i) => {
      if (x === 'planning') return { ...card(x, i, null), visual: LEAD_COMPARE_FIXTURE }
      if (x === 'forecast') return { ...card(x, i, null), visual: undefined }
      return card(x, i, null)
    })
    return route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify({ cards: list }) })
  })
  await page.evaluate(() => (window as any).showPage('overview'))
  await answersTab(page).click()
  const compare = page.locator('#overviewAnswersPanel [data-lead-compare]')
  await expect(compare).toHaveCount(1)
  await expect(compare.locator('[data-lead-stock]')).toHaveText('₱12.6M')
  await expect(compare).toContainText('Lead time to be confirmed with the client.')
  const beforeClicks = calls.length
  await compare.locator('[data-lead-btn="7"]').click()
  await expect(compare.locator('[data-lead-stock]')).toHaveText('₱9.4M')
  await compare.locator('[data-lead-btn="30"]').click()
  await expect(compare.locator('[data-lead-stock]')).toHaveText('₱18.2M')
  expect(calls.length).toBe(beforeClicks)

  // Missing visual on forecast card leaves the rest of the card intact
  const forecastCard = page.locator('#overviewAnswersPanel [data-insight-card="forecast-card"]')
  await expect(forecastCard).toHaveAttribute('data-insight-status', 'ok')
  await expect(forecastCard).toContainText('Fixture answer for forecast')
  await expect(forecastCard.locator('[data-miss-matrix]')).toHaveCount(0)
})

for (const width of [1440, 390, 320]) {
  test(`Business Answers has no horizontal overflow at ${width}px`, async ({ page }) => {
    await open(page, width)
    await answersTab(page).click()
    await expect(page.locator('#overviewAnswersPanel [data-insight-card]')).toHaveCount(7)
    const overflow = await page.locator('#overviewAnswersPanel').evaluate(el => el.scrollWidth - el.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    const docOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(docOverflow).toBeLessThanOrEqual(1)
  })
}
