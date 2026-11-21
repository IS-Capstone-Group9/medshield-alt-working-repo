import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only.
const item = (title: string, status: string, pages: string[], next?: string) => ({ title, did: `${title} description.`, pages, evidence: ['docs/EXAMPLE.md'], status, ...(next ? { next } : {}) })
const step = (id: string, name: string, items: unknown[]) => ({ id, name, question: `${name} question?`, items })
const payload = {
  status: 'methodology', framework: 'CRISP-DM lifecycle with SEMMA inside Modeling (Chapter 3, 3.1.2)', recorded: '2026-11-21',
  phases: [
    step('business_understanding', 'Business understanding', [item('Objectives', 'waiting', ['overview'], 'Adviser approval.')]),
    step('data_understanding', 'Data understanding', [item('Coverage', 'iterating', ['data'], 'Client answer.')]),
    step('data_preparation', 'Data preparation', [item('Layers', 'done', ['data'])]),
    { ...step('modeling', 'Modeling', []), semma: [step('sample', 'Sample', [item('Periods', 'done', ['forecast'])]), step('explore', 'Explore', [item('Profiles', 'done', ['overview'])]),
      step('modify', 'Modify', [item('Transforms', 'done', ['forecast'])]), step('model', 'Model', [item('Families', 'done', ['forecast'])]), step('assess', 'Assess', [item('Win rule', 'done', ['forecast'])])] },
    step('evaluation', 'Evaluation', [item('Kept', 'done', ['forecast'])]),
    step('deployment', 'Deployment', [item('Dashboard', 'iterating', ['forecast'], 'Mid-month sales.')]),
  ],
  loops: [{ from: 'evaluation', to: 'data_understanding', why: 'Went back to the data.', evidence: 'docs/EXAMPLE.md' }],
  counts: { done: 8, iterating: 2, waiting: 1 }, notes: 'Documentation metadata.',
}
async function openData(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="data"]').first().click()
}

test('Data Source shows the CRISP-DM phases with SEMMA inside Modeling', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/methodology': payload })
  await openData(page)
  await expect(page.locator('#mtFinding')).toHaveText("The analysis follows the six CRISP-DM phases, with SEMMA's five steps inside Modeling. 8 of 11 parts are done; 2 are going back a step and 1 is waiting on a decision or data.")
  await expect(page.locator('#mtPhases button')).toHaveCount(6)
  await expect(page.locator('#mtPhases button').first()).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#mtDetail')).toContainText('Business understanding: Business understanding question?')
  await expect(page.locator('#mtDetail')).toContainText('Next: Adviser approval.')
  await expect(page.locator('#mtSemmaWrap')).toBeHidden()
  await page.locator('#mtPhases button', { hasText: 'Modeling' }).click()
  await expect(page.locator('#mtSemma button')).toHaveCount(5)
  await expect(page.locator('#mtDetail')).toContainText('Sample: Sample question?')
  await page.locator('#mtSemma button', { hasText: 'Assess' }).click()
  await expect(page.locator('#mtDetail')).toContainText('Win rule')
  await expect(page.locator('#mtLoops li')).toContainText('Evaluation → Data understanding')
  await page.locator('#mtDetail button', { hasText: 'Open Forecast Modeling' }).click()
  await expect(page.locator('#page-forecast')).toHaveClass(/active/)
})

test('methodology shows an unavailable state and fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {})
  await openData(page)
  await expect(page.locator('#mtStatus')).toContainText('unavailable')
  await expect(page.locator('#mtResult')).toBeHidden()
})

test('populated methodology fits a phone without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, { '/api/methodology': payload })
  await openData(page)
  await page.locator('#mtPhases button', { hasText: 'Modeling' }).click()
  await expect(page.locator('#mtSemma button')).toHaveCount(5)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.locator('#methodologyPanel').screenshot({ path: test.info().outputPath('methodology-390.png') })
})
