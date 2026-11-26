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
const fullReview: ResearchOutcomes = {
  ...JSON.parse(readFileSync(path.resolve('../outputs/all_models_20261118/payload.json'), 'utf8')),
  binding: data.binding,
}
const retainedRegister: {total: number; models: {name: string; status: string; result: string}[]} =
  JSON.parse(readFileSync(path.resolve('../outputs/all_models_20261118/register.json'), 'utf8'))
const methodIds = new Map(fullReview.methods.map(method => [method.name, method.id]))
const register = {...retainedRegister, models: retainedRegister.models.map((model: {name: string; status: string; result: string}) =>
  ({...model, research_method_id: methodIds.get(model.name)}))}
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
test('each study result opens its original test with keyboard focus', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/research-outcomes': fullReview, '/api/models/register': register})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  const panel = page.locator('#modelRegister')
  const rows = panel.locator('#modelRegisterRows tr')
  await expect(rows).toHaveCount(3)
  await panel.locator('[data-filter="all"]').click()
  await expect(rows).toHaveCount(6)
  for (let i = 0; i < 4; i++) await panel.getByRole('button', {name: 'Next methods'}).click()
  await expect(rows).toHaveCount(1)
  await expect(panel.getByRole('button', {name: 'Next methods'})).toBeDisabled()
  await panel.locator('[data-filter="focus"]').click()
  await expect(panel.locator('#modelRegisterDetail')).toBeVisible()
  await panel.getByRole('button', {name: 'Close method details'}).click()
  await expect(panel.locator('#modelRegisterDetail')).toBeHidden()
  await expect(rows.locator('[data-register-model][aria-pressed="true"]')).toBeFocused()
  for (const id of ['split_total', 'surge_alerts', 'abc_classifiers']) {
    const row = rows.filter({has: page.locator(`[data-open-research-method="${id}"]`)})
    await row.locator('[data-register-model]').press('Enter')
    await expect(panel.locator('#modelRegisterDetail h3')).toHaveText(await row.locator('[data-register-model]').innerText())
    await row.locator('[data-open-research-method]').press('Enter')
    await expect(page.getByRole('tab', {name: 'Research', exact: true})).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('#researchOutcomes h2')).toBeFocused()
    await expect(page.locator('#outcomesMethod')).toHaveValue(id)
    await expect(page.locator('#outcomesFinding')).toBeVisible()
  }
})
test('eleven retired tests are absent from the register and remain accessible in Research', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/research-outcomes': fullReview, '/api/models/register': register})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  const filters = page.locator('#modelRegisterFilter')
  const rows = page.locator('#modelRegisterRows tr')
  await expect(filters.locator('[data-filter="focus"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(rows.locator('td:nth-child(2)')).toHaveText([
    'SO1 · Recorded breakdown', 'SO3 · Seasonal preparedness', 'SO2 · ABC comparison',
  ])
  await expect(rows.locator('th')).toHaveText([
    'Sales by delivery size', 'Disease and weather preparedness calendar', 'Prior-year ABC versus XGBoost',
  ])
  await expect(page.locator('#modelRegisterResultHeading')).toHaveText('Current result')
  await expect(rows.getByRole('button', {name: 'View original test'})).toHaveCount(3)
  await expect(page.locator('#modelRegister')).not.toContainText(/failed|failure/i)

  await filters.locator('[data-filter="all"]').click()
  await expect(filters.locator('[data-filter="all"]')).toHaveText('All 25')
  const names: string[] = []
  const ids: (string | null)[] = []
  for (;;) {
    names.push(...await rows.locator('th').allInnerTexts())
    ids.push(...await rows.locator('[data-open-research-method]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-open-research-method'))))
    const next = page.getByRole('button', {name: 'Next methods'})
    if (await next.isDisabled()) break
    await next.click()
  }
  expect(names).toHaveLength(25)
  const archived = ['day15', 'signals', 'category_link', 'weather_ranges', 'typhoon_disruption', 'segment_chance',
    'product_survival', 'readiness_reserve', 'calendar_timing', 'demand_profile', 'volatility_ranges']
  for (const id of archived) {
    expect(ids).not.toContain(id)
  }
  expect(names).toContain('Sales by delivery size')
  const search = page.locator('#modelRegisterSearch')
  await search.fill('DII and RSI')
  await expect(rows).toHaveText('No models match.')
  await page.getByRole('button', {name: 'Open test archive'}).press('Enter')
  await expect(page.locator('#researchOutcomes h2')).toBeFocused()
  const methods = page.locator('#outcomesMethod')
  await expect(methods.locator('option')).toHaveCount(36)
  for (const id of archived) {
    await methods.selectOption(id)
    await expect(page.locator('#outcomesFinding')).toHaveText(fullReview.methods.find(m => m.id === id)!.finding)
    await expect(page.locator('#outcomesVerdict')).toHaveText('Original test failed')
    await expect(page.locator('#outcomesVerdict')).toBeVisible()
  }
  await methods.selectOption('mean6_reference')
  await expect(page.locator('#outcomesVerdict')).toBeHidden()
})

test('study results and archived research keep their related views on mobile', async ({page}) => {
  test.setTimeout(60_000)
  await page.setViewportSize({width: 390, height: 900})
  await mountDashboardHarness(page, {'/api/sales/research-outcomes': data, '/api/models/register': register})
  const openPage = async (name: string) => {
    await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
    await page.locator(`[data-dashboard-page="${name}"]`).click()
  }
  await openPage('inventory')
  await page.getByRole('tab', {name: 'Growth scenario'}).click()
  const rows = page.locator('#modelRegisterRows')
  const destinations = [
    ['split_total', '#salesStreams', 'forecast', 'SO1 · Recorded breakdown'],
    ['surge_alerts', '#surgePrep', 'inventory', 'SO3 · Seasonal preparedness'],
    ['abc_classifiers', '[data-abc-research]', 'products', 'SO2 · ABC comparison'],
  ]
  for (const [id, target, destination, status] of destinations) {
    await openPage('forecast')
    await page.getByRole('tab', {name: 'Research', exact: true}).click()
    const row = rows.locator('tr').filter({has: page.locator(`[data-open-research-method="${id}"]`)})
    await expect(row.locator('td').first()).toHaveText(status)
    await row.locator('[data-open-model-workaround]').press('Enter')
    await expect(page.locator(`#page-${destination}`)).toHaveClass(/\bactive\b/)
    await expect(target === '#surgePrep' ? page.locator(target) : page.locator(`${target} h2`).first()).toBeFocused()
    if (id === 'split_total') await expect(page.locator('#salesStreamsContext')).toHaveAttribute('open', '')
    if (id === 'surge_alerts') await expect(page.getByRole('tab', {name: 'Seasonal plan'})).toHaveAttribute('aria-selected', 'true')
    if (id === 'abc_classifiers') {
      await expect(page.getByRole('tab', {name: 'Planning studies', exact: true})).toHaveAttribute('aria-selected', 'true')
      await expect(page.locator('#productResearchDetails')).toHaveAttribute('open', '')
      await expect(page.locator('[data-abc-research]')).toBeVisible()
    }
  }
  for (const [id, target, destination] of [
    ['day15', '#monthEndEstimate', 'forecast'],
    ['signals', '#ewWarning', 'territory'],
    ['category_link', '#dsDiseaseSales', 'weather-validation'],
    ['weather_ranges', '#qrRange', 'forecast'],
    ['typhoon_disruption', '#surgePrep', 'inventory'],
    ['segment_chance', '#readinessPanel', 'forecast'],
  ]) {
    await openPage('forecast')
    await page.getByRole('tab', {name: 'Research', exact: true}).click()
    await page.getByRole('button', {name: 'Open test archive'}).press('Enter')
    await page.locator('#outcomesMethod').selectOption(id)
    await page.locator('#outcomesWorkaround button').press('Enter')
    await expect(page.locator(`#page-${destination}`)).toHaveClass(/\bactive\b/)
    await expect(target === '#surgePrep' ? page.locator(target) : page.locator(`${target} h2`).first()).toBeFocused()
    if (destination === 'forecast') await expect(page.getByRole('tab', {name: id === 'day15' ? 'Past accuracy' : 'Outlook', exact: true})).toHaveAttribute('aria-selected', 'true')
    if (id === 'signals') await expect(page.getByRole('tab', {name: 'Seasonal context'})).toHaveAttribute('aria-selected', 'true')
  }
  await expect(page.locator('#readinessStatus')).toContainText('Readiness outputs unavailable')
  await expect(page.locator('#readinessBody')).toBeHidden()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.getByRole('button', {name: 'Open test archive'}).click()
  await page.locator('#outcomesMethod').selectOption('weather_ranges')
  await expect(page.locator('#outcomesWorkaround')).toBeVisible()
  await expect(page.locator('#outcomesFinding')).toHaveText(data.methods.find(m => m.id === 'weather_ranges')!.finding)
  await page.locator('#outcomesMethod').selectOption('product_survival')
  await expect(page.locator('#outcomesWorkaround')).toBeHidden()
  await page.locator('#outcomesMethod').selectOption('weather_ranges')
  await page.locator('#outcomesWorkaround button').press('Enter')
  await expect(page.locator('#qrRange h2').first()).toBeFocused()
  await expect(page.getByRole('tab', {name: 'Outlook'})).toHaveAttribute('aria-selected', 'true')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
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
