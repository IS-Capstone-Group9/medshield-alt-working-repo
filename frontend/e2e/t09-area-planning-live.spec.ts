import { test, expect, type Page } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { signInToReadyDashboard } from './helpers/dashboard'

test.use({ trace: 'off', screenshot: 'off', video: 'off' })
const output = '../outputs/t09_modules_20261017/'
const sha = (value: string) => createHash('sha256').update(value).digest('hex')
function parseCsv(csv: string) {
  const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/)
  const parse = (line: string) => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replace(/""/g, '"'))
  const headers = parse(lines.shift()!)
  return { headers, rows: lines.map(line => Object.fromEntries(headers.map((header, index) => [header, parse(line)[index]]))) }
}
async function captureAuth(page: Page) {
  let authorization = ''
  page.on('request', request => {
    if (request.url().startsWith('http://localhost:5000/api/') && request.headers().authorization) authorization = request.headers().authorization
  })
  await signInToReadyDashboard(page)
  expect(authorization).toMatch(/^Bearer /)
  return async (route: string, init?: { method?: string; data?: unknown }) => {
    const response = await page.request.fetch('http://localhost:5000' + route, { headers: { Authorization: authorization }, ...init })
    return { status: response.status(), body: await response.json() }
  }
}

test('T09 live area ranking filters reconcile to pinned Gold; registry export scope is audited', async ({ page }, testInfo) => {
  test.setTimeout(240000)
  const api = await captureAuth(page)
  const reference = await api('/api/sales/sectors')
  expect(reference.status).toBe(200)
  const source = reference.body.source
  expect(source.release.fact_delta_version).toBe(20)
  await page.locator('[data-dashboard-page="territory"]').click()
  await expect(page.locator('#sectorStatus')).not.toContainText('Loading', { timeout: 90000 })
  await page.selectOption('#descriptivePeriodSelect', 'all')
  await page.selectOption('#sectorEvidence', 'actual')
  const rows: any[] = reference.body.rows
  const regionalNames = ['CALABARZON', 'MIMAROPA', 'Bicol', 'Other National']
  const observations: any[] = []
  for (const filter of [{ region: 'All', buyer: 'All' }, { region: 'CALABARZON', buyer: 'All' }, { region: 'All', buyer: 'Government' }, { region: 'All', buyer: 'Unknown' }]) {
    await page.selectOption('#sectorRegion', filter.region)
    await page.selectOption('#sectorCluster', filter.buyer)
    const selected = rows.filter(row => row.evidence !== 'estimate' && (filter.region === 'All' || row.region === filter.region) && (filter.buyer === 'All' || row.sector === filter.buyer))
    const mapped = selected.filter(row => row.territory && !['unassigned geography', 'unknown', 'unmapped'].includes(String(row.territory).trim().toLowerCase()) && regionalNames.includes(row.region))
    const regionTotals = new Map<string, number>(), buyerTotals = new Map<string, number>()
    mapped.forEach(row => regionTotals.set(row.region, (regionTotals.get(row.region) || 0) + Number(row.revenue)))
    selected.forEach(row => buyerTotals.set(row.sector, (buyerTotals.get(row.sector) || 0) + Number(row.revenue)))
    const chart = await page.evaluate(() => {
      const w = window as any
      const values = (id: string) => {
        const c = w.Chart.getChart(document.getElementById(id))
        return c ? c.data.labels.map((name: string, index: number) => ({ name, value: c.data.datasets.reduce((sum: number, d: any) => sum + Number(d.data[index]), 0) })) : []
      }
      return { region: values('sectorRevenueChart'), buyer: values('sectorBuyerChart') }
    })
    for (const item of chart.region) expect(item.value, `${filter.region}/${filter.buyer}/${item.name}`).toBeCloseTo(regionTotals.get(item.name) || 0, 2)
    for (const item of chart.buyer) expect(item.value, `buyer ${item.name}`).toBeCloseTo(buyerTotals.get(item.name) || 0, 2)
    expect(chart.region.length).toBe(regionTotals.size)
    expect(chart.buyer.length).toBe(buyerTotals.size)
    const actual = await page.locator('#sectorProfileTable tbody tr').evaluateAll(entries => entries.filter(row => row.querySelector('td:nth-child(2) strong')).map(row => ({ area: row.querySelector('td:nth-child(2) strong')!.textContent, revenue: row.querySelector('td:nth-child(3)')!.textContent, score: row.querySelector('td:nth-child(4)')!.textContent })))
    const areas = new Map<string, { revenue: number; years: Set<string> }>()
    mapped.forEach(row => { const current = areas.get(row.territory) || { revenue: 0, years: new Set<string>() }; current.revenue += Number(row.revenue); current.years.add(String(row.period).slice(0, 4)); areas.set(row.territory, current) })
    const maximum = Math.max(0, ...[...areas.values()].map(row => row.revenue))
    // All-time axis is nine distinct retained source years 2017–2025.
    for (const item of actual) {
      const expected = areas.get(item.area!)!
      expect(expected).toBeTruthy()
      expect(Number(item.revenue!.replace(/[^\d.-]/g, ''))).toBeCloseTo(Math.round(expected.revenue), 0)
      const score = (maximum ? Math.max(0, expected.revenue) / maximum * 60 : 0) + Math.min(1, expected.years.size / 9) * 40
      expect(Number(item.score)).toBeCloseTo(score, 1)
    }
    expect(actual.length).toBe(areas.size)
    let exportRows = 0
    if (areas.size) {
      const waiting = page.waitForEvent('download')
      await page.locator('#areaRankingExport').click()
      const rankingCsv = await readFile((await (await waiting).path())!, 'utf8')
      const exported = parseCsv(rankingCsv)
      exportRows = exported.rows.length
      expect(exportRows).toBe(areas.size)
      for (const row of exported.rows) {
        const reference = areas.get(row.area)!
        expect(reference).toBeTruthy()
        expect(Number(row.net_sales_php)).toBeCloseTo(reference.revenue, 2)
        expect(Number(row.active_periods)).toBe(reference.years.size)
        expect(Number(row.historical_sales_score)).toBeCloseTo((maximum ? Math.max(0, reference.revenue) / maximum * 60 : 0) + Math.min(1, reference.years.size / 9) * 40, 10)
        expect(row).toMatchObject({ buyer_filter: filter.buyer, region_filter: filter.region, evidence_filter: 'actual', selected_periods: '9', sales_weight_pct: '60', coverage_weight_pct: '40', fact_delta_version: '20', dataset_id: source.release.dataset_id, policy_version: source.release.policy_version, publication_status: source.release.publication_status, source_checksum: source.checksum })
        expect(row.mapping_status).toContain('Proposed')
        expect(row.ranking_scope).toContain('unmapped sales excluded')
      }
    } else await expect(page.locator('#areaRankingExport')).toBeDisabled()
    observations.push({ filter, rows: selected.length, mapped_rows: mapped.length, ranked_areas: actual.length, exported_gold_ranked_areas: exportRows, chart_regions: chart.region.length, mapped_net_sales: [...regionTotals.values()].reduce((a, b) => a + b, 0) })
  }
  await expect(page.locator('#areaScoreExplanation')).toContainText('Historical sales score')
  await expect(page.locator('#areaRankingMethod')).toContainText('not an inventory allocation instruction')
  await expect(page.locator('[data-sector-analysis]')).toContainText('Candidate · review required')
  await page.locator('#areaMappingDetails > summary').click()
  await expect(page.locator('#areaMappingDetails')).toContainText('Unassigned sales stay visible in coverage')
  await expect(page.locator('#clientReferenceSection')).toHaveCount(0)
  await writeFile(output + 'area-planning-area-final-live.json', JSON.stringify({ checked_at_utc: new Date().toISOString(), source: { file: source.file, checksum: source.checksum, release: source.release }, source_response_sha256: sha(JSON.stringify(reference.body)), observations, client_directory_present: false, limitations: ['Ranking is historical commercial candidate evidence. Gold ranking CSV retains the current API source identity and filters.'] }, null, 2))
  await page.locator('[data-sector-analysis]').screenshot({ path: testInfo.outputPath('area-module.png') })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
