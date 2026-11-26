import {test, expect} from '@playwright/test'
import {readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {signInToReadyDashboard} from './helpers/dashboard'
import {parseCsvRecords} from '../lib/utils/csv-parser'
import {researchOutcomeCsv, type ResearchOutcomes} from '../services/api/research-outcomes-panel'

test('signed-in ten-method results reconcile every comparison and exact-evidence export', async ({page}) => {
  test.setTimeout(600000)
  const packet = path.resolve('../outputs/research_outcomes_20261118')
  await page.setViewportSize({width: 1440, height: 1000})
  await signInToReadyDashboard(page)
  const pending = page.waitForResponse(r => r.url().endsWith('/api/sales/research-outcomes'), {timeout: 150000})
  await page.locator('[data-dashboard-page="forecast"]').click()
  const response = await pending; expect(response.status()).toBe(200)
  const value: ResearchOutcomes = await response.json()
  expect(value.binding.current_gold_reconciled).toBe(true)
  expect(value.activation_allowed).toBe(false)
  await page.getByRole('tab', {name: 'Past accuracy', exact: true}).click()
  await page.getByRole('button', {name: 'Open test archive'}).press('Enter')
  await expect(page.locator('#researchOutcomes h2')).toBeFocused()
  const checked = []
  for (const m of value.methods) {
    await page.locator('#outcomesMethod').selectOption(m.id)
    await expect(page.locator('#outcomesMethod')).toHaveValue(m.id)
    await expect(page.locator('#outcomesFinding')).toHaveText(m.finding)
    await expect(page.locator('#outcomesScope')).toHaveText(m.scope)
    await expect(page.locator('#outcomesNext')).toHaveText(m.improvement.next_action)
    await page.locator('#outcomesDetails').evaluate((el: HTMLDetailsElement) => {el.open = true})
    await expect(page.locator('#outcomesTable tbody tr')).toHaveCount(m.detail.rows.length)
    const table = await page.locator('#outcomesTable tbody tr').evaluateAll(rows => rows.map(row => Array.from(row.querySelectorAll('td'), cell => cell.textContent)))
    expect(table).toEqual(m.detail.rows.map(row => row.map(cell => cell === null ? 'Unavailable' : String(cell))))
    // Methods without a comparison chart have no comparison series, so that export is disabled by design.
    if (!m.views.length) await expect(page.locator('#outcomesExport')).toBeDisabled()
    for (const kind of (m.views.length ? ['comparison', 'evidence'] : ['evidence']) as ('comparison' | 'evidence')[]) {
      const downloading = page.waitForEvent('download')
      await page.locator(kind === 'comparison' ? '#outcomesExport' : '#outcomesEvidenceExport').click()
      const csv = await readFile((await (await downloading).path())!, 'utf8')
      expect(parseCsvRecords(csv)).toEqual(researchOutcomeCsv(value, m.id, kind).map(row => row.map(cell => String(cell ?? ''))))
      await writeFile(path.join(packet, `${m.id}-${kind}.csv`), csv)
    }
    await page.locator('#outcomesDetails').evaluate((el: HTMLDetailsElement) => {el.open = false})
    checked.push({id: m.id, evidence_rows: m.detail.rows.length, comparison_rows: m.views.reduce((n, v) => n + v.labels.length, 0), finding_and_next_step_match: true, table_and_both_exports_match: true})
  }
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 1000})
    for (const m of value.methods) {
      await page.locator('#outcomesMethod').selectOption(m.id)
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
      if (['day15', 'typhoon_disruption'].includes(m.id)) {
        await page.locator('#researchOutcomes').screenshot({path: path.join(packet, `${m.id}-live-${width}.png`), style: '.topbar,nextjs-portal{visibility:hidden}'})
      }
    }
  }
  await writeFile(path.join(packet, 'browser-live-verification.json'), JSON.stringify({status: 'PASS', checked_at: new Date().toISOString(), source: value.source, binding: value.binding, checked, viewport_widths: [1440, 390], new_fits: 0, forecast_approved: false}, null, 2) + '\n')
})
