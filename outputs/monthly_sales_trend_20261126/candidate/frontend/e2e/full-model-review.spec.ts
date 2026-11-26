import {test, expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import {researchOutcomeCsv, validResearchOutcomes, type ResearchOutcomes} from '../services/api/research-outcomes-panel'
import {parseCsvRecords} from '../lib/utils/csv-parser'

const retained = JSON.parse(readFileSync(path.resolve('../outputs/all_models_20261118/payload.json'), 'utf8'))
const data: ResearchOutcomes = {...retained, binding: {table: 'fixture.full_model_review', version: 0, payload_sha256: 'f'.repeat(64), current_gold_reconciled: true}}
test('all 36 review selections preserve results, fresh-test states, exact exports and no-chart pending states', async ({page}) => {
  test.setTimeout(180000)
  await mountDashboardHarness(page, {'/api/sales/research-outcomes': data})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('#researchOutcomes').locator('..').locator('> summary').click()
  await expect(page.locator('#outcomesMethod option')).toHaveCount(36)
  for (const m of data.methods) {
    await page.locator('#outcomesMethod').selectOption(m.id)
    await expect(page.locator('#outcomesFinding')).toHaveText(m.finding)
    await expect(page.locator('#outcomesNext')).toHaveText(m.improvement.next_action)
    await page.locator('#outcomesDetails').evaluate((el: HTMLDetailsElement) => {el.open = true})
    await expect(page.locator('#outcomesReproduction')).toContainText(m.reproduction!.detail)
    await expect(page.locator('#outcomesTable tbody tr')).toHaveCount(m.detail.rows.length)
    const downloading = page.waitForEvent('download'); await page.locator('#outcomesEvidenceExport').click()
    const csv = parseCsvRecords(await readFile((await (await downloading).path())!, 'utf8'))
    expect(csv).toEqual(researchOutcomeCsv(data, m.id, 'evidence').map(row => row.map(cell => String(cell ?? ''))))
    if (!m.views.length) {
      await expect(page.locator('#outcomesChartWrap')).toBeHidden()
      await expect(page.locator('#outcomesExport')).toBeDisabled()
    }
    await page.locator('#outcomesDetails').evaluate((el: HTMLDetailsElement) => {el.open = false})
  }
  await page.setViewportSize({width: 390, height: 1000})
  for (const m of data.methods) {
    await page.locator('#outcomesMethod').selectOption(m.id)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  }
})
test('full review rejects missing methods, activation, invalid specification count and unmapped statuses', () => {
  expect(validResearchOutcomes(data)).toBe(true)
  expect(validResearchOutcomes({...data, methods: data.methods.slice(1)})).toBe(false)
  expect(validResearchOutcomes({...data, activation_allowed: true})).toBe(false)
  expect(validResearchOutcomes({...data, new_model_specifications: 1})).toBe(false)
  expect(validResearchOutcomes({...data, methods: data.methods.map((m, i) => i ? m : {...m, status: 'approved'})})).toBe(false)
})
test('full-review pending selection clears on outage, recovers, and can return to a chart', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/research-outcomes': data})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('#researchOutcomes').locator('..').locator('> summary').click()
  await page.locator('#outcomesMethod').selectOption('registered_ets_blend_growth')
  await page.route('http://fixture.gateway/api/sales/research-outcomes', route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: '{}'}))
  await page.locator('#outcomesReload').click()
  await expect(page.locator('#outcomesStatus')).toContainText('No substitute results')
  await expect(page.locator('#outcomesTable')).toBeEmpty()
  await expect(page.locator('#outcomesEvidenceExport')).toBeDisabled()
  await page.route('http://fixture.gateway/api/sales/research-outcomes', route => route.fulfill({status: 200, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: JSON.stringify(data)}))
  await page.locator('#outcomesReload').click()
  await expect(page.locator('#outcomesMethod')).toHaveValue('registered_ets_blend_growth')
  await expect(page.locator('#outcomesExport')).toBeDisabled()
  await page.locator('#outcomesMethod').selectOption('sarima')
  await expect(page.locator('#outcomesChartWrap')).toBeVisible()
  await expect(page.locator('#outcomesExport')).toBeEnabled()
})
