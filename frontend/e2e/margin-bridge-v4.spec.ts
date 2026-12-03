import { test, expect, type Page, type Route } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const DIAGNOSTICS_LIVE_SHAPE = {
  id: 'diagnostics-card',
  step: '02',
  layer: 'diagnostic',
  page: 'diagnostics',
  question: 'Why did sales and margin change?',
  status: 'ok',
  stats: [
    { value: '+117.4%', label: 'Net sales 2025 → 2026 · same months (Jan–Sep 2026)' },
    { value: '+0.7 pts', label: 'Gross margin 2025 → 2026 (full years recorded)' },
    { value: '1152 → 1021', label: 'Orders · average size ₱76.9k → ₱137.3k' },
  ],
  decision: {
    text: 'Margin held or improved. Keep the current product mix and pricing.',
    light: 'green',
    rule: 'Green when gross margin did not fall more than 1 point.',
  },
  visual: {
    kind: 'margin-bridge',
    title: 'What moved the margin',
    fromLabel: '2025',
    fromPct: 49.4,
    mixPts: 0.1,
    ratePts: 0.6,
    toLabel: '2026',
    toPct: 50.1,
  },
  answer: 'Net sales were up 117.4% in 2026 versus 2025 for the same months (Jan–Sep 2026); gross margin moved +0.7 pts.',
  meaning: 'Of the +0.7 pts margin change, +0.1 pts came from product mix and +0.6 pts from price or cost changes.',
  scope: {
    period: '2025 vs 2026, Jan–Sep 2026',
    population: 'Itemized net sales; margin on sales with margin data',
    denominator: 'Base: ₱64.5M in 2025',
  },
  confidence: { dots: 4, phrase: 'Exact arithmetic from recorded rows' },
  evidenceType: 'Derived',
  retrospective: false,
  caveats: ['Partly reflects more complete recording, not only real growth.'],
  model: {
    name: 'Same-month comparison and margin bridge',
    how: 'Compare only matched months, then split margin change into product mix and price/cost.',
    why: 'Management needs to see which lever moved gross margin.',
    read: 'Compare Product Mix against Price / Cost.',
    defend: 'Product mix + price/cost equals total margin change exactly.',
  },
  dataThrough: 'Sep 2026',
  action: { label: 'Open Sales Analysis', targetPage: 'diagnostics' },
  details: [
    { label: 'Method', value: 'Same-month comparison; exact mix/rate margin split' },
    { label: 'Margin', value: '49.40% → 50.10%' },
  ],
}

async function mountDiagnostics(page: Page, width: number, cardOverride?: Record<string, unknown>) {
  await page.setViewportSize({ width, height: 1000 })
  await mountDashboardHarness(page)
  const payload = { ...DIAGNOSTICS_LIVE_SHAPE, ...(cardOverride ?? {}) }
  await page.route('http://fixture.gateway/api/insights**', (route: Route) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    return route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify({ cards: [payload] }) })
  })
  await page.evaluate(() => {
    ;(window as unknown as { showPage?: (p: string) => void }).showPage?.('revenue')
    document.querySelector<HTMLElement>('.nav-item[data-dashboard-page="revenue"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  return page.locator('#page-revenue [data-insight-page="diagnostics"] .ia-dx-card')
}

test('v4 diagnostics card renders two-column Sales | Margin split and expandable Method & details', async ({ page }) => {
  const card = await mountDiagnostics(page, 1440)
  await expect(card).toBeVisible()
  await expect(card).toContainText('1. Sales Change')
  await expect(card).toContainText('+117.4%')
  await expect(card).toContainText('Avg. order size')
  await expect(card).toContainText('+78.5%')
  await expect(card).toContainText('Order count')
  await expect(card).toContainText('−11.4%')
  await expect(card).toContainText('2. Gross Margin Change')
  await expect(card).toContainText('50.1%')
  await expect(card).toContainText('+0.7 pts')
  await expect(card).toContainText('86%')
  await expect(card.locator('[data-insight-caveats]')).toContainText('Partly reflects more complete recording')
  await expect(card.locator('[data-insight-decision]')).toContainText('Keep the current product mix and pricing.')
  await expect(card.locator('.ia-bridge-svg')).toBeVisible()

  // Expand single footer disclosure
  const summary = card.locator('.ia-dx-foot summary')
  await summary.click()
  await expect(card.locator('.ia-dx-foot details')).toHaveJSProperty('open', true)
  await expect(card.locator('[data-insight-model]')).toContainText('Product mix + price/cost equals total margin change exactly.')
})

test('v4 diagnostics card handles negative margin change and missing order stats without NaN', async ({ page }) => {
  const card = await mountDiagnostics(page, 1440, {
    stats: [
      { value: '-12.5%', label: 'Net sales 2024 → 2025 · same months (Jan–Dec)' },
      { value: '-2.0 pts', label: 'Gross margin 2024 → 2025 (full years recorded)' },
    ],
    visual: {
      kind: 'margin-bridge',
      title: 'What moved the margin',
      fromLabel: '2024',
      fromPct: 52.0,
      mixPts: -1.4,
      ratePts: -0.6,
      toLabel: '2025',
      toPct: 50.0,
    },
    decision: { text: 'Margin fell mainly from product mix.', light: 'amber', rule: 'Amber rule.' },
  })
  await expect(card).toBeVisible()
  await expect(card).toContainText('50.0%')
  await expect(card).toContainText('−1.4 pts (70%)')
  await expect(card).toContainText('−0.6 pts (30%)')
  await expect(card).not.toContainText('NaN')
})

for (const width of [1440, 1024, 824, 390]) {
  test(`v4 diagnostics card has zero horizontal overflow at ${width}px`, async ({ page }) => {
    const card = await mountDiagnostics(page, width)
    await expect(card).toBeVisible()
    const cardOverflow = await card.evaluate(el => el.scrollWidth - el.clientWidth)
    expect(cardOverflow).toBeLessThanOrEqual(1)
    const docOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(docOverflow).toBeLessThanOrEqual(1)
  })
}
