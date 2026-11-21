import {test, expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import {researchOutcomeCsv, validResearchOutcomes, type ResearchOutcomes} from '../services/api/research-outcomes-panel'
import {parseCsvRecords} from '../lib/utils/csv-parser'

// Retained historical snapshots through a mocked transport: browser behavior only, not fresh source verification.
const retained = JSON.parse(readFileSync(path.resolve('../outputs/research_outcomes_20261118/payload.json'), 'utf8'))
const data: ResearchOutcomes = {...retained, binding: {table: 'fixture.outcomes', version: 0, payload_sha256: 'f'.repeat(64), current_gold_reconciled: true}}
test('all ten methods show matched results, exact evidence and both source-bearing CSVs', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/research-outcomes': data})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('#researchOutcomes').locator('..').locator('> summary').click()
  await expect(page.locator('#outcomesMethod option')).toHaveCount(10)
  for (const m of data.methods) {
    await page.locator('#outcomesMethod').selectOption(m.id)
    await expect(page.locator('#outcomesName')).toHaveText(m.name)
    await expect(page.locator('#outcomesFinding')).toHaveText(m.finding)
    await expect(page.locator('#outcomesNext')).toHaveText(m.improvement.next_action)
    const pending = page.waitForEvent('download'); await page.locator('#outcomesExport').click()
    const rows = parseCsvRecords(await readFile((await (await pending).path())!, 'utf8'))
    expect(rows.length).toBe(researchOutcomeCsv(data, m.id, 'comparison').length)
    expect(Number(rows[1][4])).toBe(m.views[0].observed[0])
    expect(Number(rows[1][6])).toBe(m.views[0].reference[0])
    await page.locator('#outcomesDetails').evaluate((el: HTMLDetailsElement) => {el.open = true})
    await expect(page.locator('#outcomesTable tbody tr')).toHaveCount(m.detail.rows.length)
    const exact = page.waitForEvent('download'); await page.locator('#outcomesEvidenceExport').click()
    const exported = parseCsvRecords(await readFile((await (await exact).path())!, 'utf8'))
    expect(exported.length).toBe(m.detail.rows.length + 1)
    expect(exported[1].at(-1)).toBe('false')
    await page.locator('#outcomesDetails').evaluate((el: HTMLDetailsElement) => {el.open = false})
  }
  await page.locator('#outcomesMethod').selectOption('surge_alerts')
  await expect(page.locator('#outcomesFinding')).toContainText('raw diarrhoeal statistical pass')
  await page.setViewportSize({width: 390, height: 900})
  for (const m of data.methods) {
    await page.locator('#outcomesMethod').selectOption(m.id)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  }
})
test('each model-list row selects its method with keyboard focus', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/research-outcomes': data, '/api/models/register': {version: 'fixture', total: 10, counts: {kept: 0, failed: 10, waiting: 0, benchmark: 0}, note: 'Retained research.',
    models: data.methods.map(m => ({name: m.name, layer: 'Predictive', status: 'failed', result: 'Retained failed result', use: 'Research', evidence: 'fixture', research_method_id: m.id}))}})
  await page.locator('[data-dashboard-page="forecast"]').click()
  for (const m of data.methods) {
    await page.getByRole('tab', {name: 'Past accuracy', exact: true}).click()
    await page.locator(`[data-open-research-method="${m.id}"]`).press('Enter')
    await expect(page.getByRole('tab', {name: 'Research', exact: true})).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('#researchOutcomes h2')).toBeFocused()
    await expect(page.locator('#outcomesMethod')).toHaveValue(m.id)
    await expect(page.locator('#outcomesFinding')).toBeVisible()
  }
})
test('source failure clears stale study values and exports, then retry restores selection', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/research-outcomes': data})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('#researchOutcomes').locator('..').locator('> summary').click()
  await page.locator('#outcomesMethod').selectOption('product_survival')
  await page.route('http://fixture.gateway/api/sales/research-outcomes', route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: '{"error":"synthetic source failure"}'}))
  await page.locator('#outcomesReload').click()
  await expect(page.locator('#outcomesStatus')).toContainText('No substitute results')
  await expect(page.locator('#outcomesBody')).toBeHidden(); await expect(page.locator('#outcomesTable')).toBeEmpty()
  await expect(page.locator('#outcomesExport')).toBeDisabled(); await expect(page.locator('#outcomesEvidenceExport')).toBeDisabled()
  await page.route('http://fixture.gateway/api/sales/research-outcomes', route => route.fulfill({status: 200, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: JSON.stringify(data)}))
  await page.locator('#outcomesReload').click()
  await expect(page.locator('#outcomesMethod')).toHaveValue('product_survival')
  await expect(page.locator('#outcomesExport')).toBeEnabled()
})
test('contract/export reject activation, malformed series and unknown methods', () => {
  expect(validResearchOutcomes(data)).toBe(true)
  expect(validResearchOutcomes({...data, activation_allowed: true})).toBe(false)
  expect(() => researchOutcomeCsv(data, 'invented', 'comparison')).toThrow()
  expect(validResearchOutcomes({...data, methods: data.methods.map((m, i) => i ? m : {...m, views: [{...m.views[0], observed: []}]})})).toBe(false)
})
