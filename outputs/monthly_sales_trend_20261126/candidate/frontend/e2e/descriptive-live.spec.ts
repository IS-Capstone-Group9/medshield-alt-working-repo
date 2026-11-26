import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { test, expect } from '@playwright/test'
import { openDashboardFilters, openDashboardPage, signInToReadyDashboard } from './helpers/dashboard'

test.use({trace:'off',video:'off',screenshot:'off'})

test('live descriptive views use Databricks candidate sales and no demonstration recommendations', async ({ page }, testInfo) => {
  test.setTimeout(150000)
  const expectedFactVersion = process.env.MEDSHIELD_E2E_FACT_VERSION
  const expectedPolicy = process.env.MEDSHIELD_E2E_POLICY_VERSION
  expect(expectedFactVersion, 'Set MEDSHIELD_E2E_FACT_VERSION to the candidate under review').toMatch(/^\d+$/)
  expect(expectedPolicy, 'Set MEDSHIELD_E2E_POLICY_VERSION to the candidate policy').toBeTruthy()
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await signInToReadyDashboard(page)
  await openDashboardPage(page,'revenue')
  await openDashboardFilters(page,'salesGrowthFilters')
  await page.selectOption('#descriptivePeriodSelect','all')
  await expect(page.locator('#salesGrossMargin')).toHaveText('59.03%', { timeout: 15000 })
  await expect(page.locator('[data-metric-definitions]')).toContainText('same margin-eligible transactions')
  await page.getByRole('tab', { name: 'Seasonality', exact: true }).click()
  const qualifyingMonths = 81 // Continuous pinned Gold segment from January 2020 through September 2026.
  await expect(page.locator('#descriptiveStlPanel')).toContainText(`${qualifyingMonths} qualifying months · 2020-01–2026-09`, {timeout:60000})
  await expect(page.locator('#descriptiveStlPanel')).toContainText(`Fact version ${expectedFactVersion}`)
  await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(3)
  const stlDownload = page.waitForEvent('download')
  await page.getByRole('button',{name:'Export STL components'}).click()
  const stlCsv = await readFile((await (await stlDownload).path())!, 'utf8')
  expect(stlCsv.trim().split('\r\n')).toHaveLength(qualifyingMonths+1)
  expect(stlCsv).toContain(`"${expectedFactVersion}","${expectedPolicy}","candidate_not_approved"`)
  await expect(page.locator('#descriptiveStlPanel table tbody tr')).toHaveCount(qualifyingMonths)
  const stlRecords = stlCsv.trim().split('\r\n').slice(1).map(line =>
    [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replace(/""/g, '"')))
  for (const row of stlRecords) {
    const [observed, trend, seasonal, residual] = row.slice(1, 5).map(Number)
    expect([observed, trend, seasonal, residual].every(Number.isFinite)).toBeTruthy()
    expect(trend + seasonal + residual).toBeCloseTo(observed, 4)
    expect(row[8]).toBe(expectedFactVersion)
    expect(row[9]).toBe(expectedPolicy)
  }

  await page.getByRole('tab', { name: 'Growth & margin', exact: true }).click()
  await expect(page.locator('#marginChart')).toBeVisible()
  await expect(page.locator('#marginChart').locator('xpath=ancestor::div[contains(@class,"chart-card")]')).toContainText('Yearly Gross Margin')
  const margin = await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('marginChart')).data)
  expect(margin.labels).toHaveLength(10)
  await expect(page.getByRole('tab', { name: 'Quantities', exact: true })).toHaveCount(0)
  await page.screenshot({ path: testInfo.outputPath('sales.png'), fullPage: true })
  await openDashboardPage(page,'products')
  await page.locator('#productLookupDetails > summary').click()
  await expect(page.locator('#productPriorityScope')).toContainText('Recorded net sales: ₱638,015,352', { timeout: 60000 })
  await expect(page.locator('#productTable tbody tr')).toHaveCount(10)
  await expect(page.locator('#productTableStatus')).toContainText('Showing 1–10')
  await expect(page.locator('#productPriorityScope')).toContainText('ABC policy candidate — CEO approval pending')
  await expect(page.locator('#productTable thead th')).toHaveCount(6)
  await expect(page.locator('#productTable tbody details').first()).toContainText('Negative adjustments')
  await expect(page.locator('#productTable tbody details').first()).toContainText('Product provenance')
  const downloadPromise = page.waitForEvent('download')
  await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  await page.getByRole('button', {name:'Export Selected product rows CSV',exact:true}).click()
  const download = await downloadPromise
  const exported = await readFile((await download.path())!, 'utf8')
  // This exporter quotes every field; normalized source labels have no newlines.
  const records = exported.trim().split('\r\n').map(line => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replace(/""/g,'"')))
  const headers = records.shift()!
  const csv = records.map(record => { expect(record.length).toBe(headers.length); return Object.fromEntries(headers.map((key,i)=>[key,record[i]])) })
  expect(csv.length).toBeGreaterThan(100)
  expect(csv.every(row=>row['Fact Delta version']===expectedFactVersion)).toBeTruthy()
  const sum = (key: string) => csv.reduce((total,row)=>total+Number(row[key]),0)
  expect(sum('Net sales PHP')).toBeCloseTo(638015351.53,2)
  expect(sum('Positive sales PHP')+sum('Returns PHP')).toBeCloseTo(sum('Net sales PHP'),2)
  expect(csv.every(row=>row['Policy status']==='positive_sales_crossing_inclusive_v2_candidate')).toBeTruthy()
  await expect(page.locator('#page-products')).not.toContainText(/WHO VEN|Zero-Stockout|Surge Multiplier|Expand stock presence|Hospital demand similarity/)
  await expect(page.locator('#productPublicationLimits')).toContainText('Product-region recommendations are not published')
  await expect(page.locator('#page-products')).not.toContainText('Class A (70%)')
  await page.screenshot({ path: testInfo.outputPath('products.png'), fullPage: true })
  expect(errors).toEqual([])
})

test('descriptive API rejects broadened filters and preserves future empty years', async ({page, request}) => {
  test.setTimeout(150000)
  const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  await signInToReadyDashboard(page)
  const liveRequest = await credentials
  const authorization = (await liveRequest.allHeaders()).authorization
  const gateway = new URL('/api',liveRequest.url()).href
  expect(authorization).toBeTruthy()
  for (const path of ['/sales/summary?year=2024&year=2025','/sales/summary?year=2.025e3','/sales/transactions?search[x]=a','/weather/effects?year=2024&year=2025']) {
    const response = await request.get(gateway+path,{headers:{Authorization:authorization}})
    expect(response.status(),path).toBe(400)
  }
  const future=await request.get(gateway+'/sales/summary?year=2100',{headers:{Authorization:authorization}})
  expect(future.status()).toBe(200)
  const data=await future.json()
  expect(data.counts.rows).toBe(0)
})

test('authenticated descriptive endpoints identify the selected candidate', async ({ page, request }, testInfo) => {
  test.setTimeout(150000)
  const expectedVersion = process.env.MEDSHIELD_E2E_FACT_VERSION
  const expectedPolicy = process.env.MEDSHIELD_E2E_POLICY_VERSION
  expect(expectedVersion).toMatch(/^\d+$/)
  expect(expectedPolicy).toBeTruthy()
  const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  await signInToReadyDashboard(page)
  const liveRequest = await credentials
  const authorization = (await liveRequest.allHeaders()).authorization
  const gateway = new URL('/api',liveRequest.url()).href
  expect(authorization).toBeTruthy()
  const evidence: Record<string, unknown> = {}
  let dataset = ''
  for (const endpoint of ['/dashboard_status', '/sales/status', '/sales/sectors', '/sales/heatmap', '/seasonality/stl', '/products']) {
    const response = await request.get(gateway + endpoint, { headers: { Authorization: authorization } })
    if (endpoint === '/sales/heatmap' && expectedVersion === '0' && expectedPolicy === 'original_source_layers_v1_candidate_only') {
      // The pinned original-itemized release has no verified physical units for this legacy endpoint.
      expect(response.status(), endpoint).toBe(503)
      expect((await response.json()).error).toMatch(/unavailable/i)
      evidence[endpoint] = {status:503, reason:'Physical quantity units are unapproved for the original-itemized release'}
      continue
    }
    expect(response.status(), endpoint).toBe(200)
    const identities: any[] = []
    const visit = (value: any) => {
      if (!value || typeof value !== 'object') return
      if (value.fact_delta_version !== undefined && value.dataset_id && value.policy_version) identities.push(value)
      else Object.values(value).forEach(visit)
    }
    visit(await response.json())
    expect(identities.length, endpoint + ' must expose release identity').toBeGreaterThan(0)
    for (const release of identities) {
      expect(String(release.fact_delta_version), endpoint).toBe(expectedVersion)
      expect(release.policy_version, endpoint).toBe(expectedPolicy)
      dataset ||= release.dataset_id
      expect(release.dataset_id, endpoint).toBe(dataset)
    }
    evidence[endpoint] = { status: response.status(), identity: identities[0], matching_identities: identities.length }
  }
  await testInfo.attach('candidate-api-identities', { body: JSON.stringify(evidence, null, 2), contentType: 'application/json' })
})

test('SO2 medical product ranking, Jan–Sep dates and coverage agree with gateway and native CSV', async ({page,request}, info) => {
  test.setTimeout(240000)
  const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  await signInToReadyDashboard(page)
  const liveRequest = await credentials
  const authorization = (await liveRequest.allHeaders()).authorization
  expect(authorization).toMatch(/^Bearer /)
  await openDashboardPage(page,'products')
  const response = await request.get(new URL('/api/sales/sectors?category=Medical',liveRequest.url()).href,
    {headers:{authorization},timeout:120000})
  expect(response.status()).toBe(200)
  const api = await response.json()
  const release = api.source.release
  expect(release.fact_delta_version).toBe(0)
  await openDashboardFilters(page,'productFiltersButton')
  await page.selectOption('#descriptivePeriodSelect','custom')
  await page.locator('#customDateStart').fill('2026-01-01')
  await page.locator('#customDateStart').press('Tab')
  await page.locator('#customDateEnd').fill('2026-09-30')
  await page.locator('#customDateEnd').press('Tab')
  await page.selectOption('#productCategorySelect','Medical')
  await page.selectOption('#productCohortSelect','all')
  await expect(page.locator('#productScopeText')).toContainText('Medical')
  const eligible = api.rows.filter((row:any)=>row.category==='Medical' && row.evidence!=='estimate' &&
    row.revenue!=null && row.date>='2026-01-01' && row.date<='2026-09-30')
  const groups = new Map<string,{positive:number,net:number,months:Set<string>}>()
  for (const row of eligible) {
    const id = row.canonical_group_id || String(row.canonical_title || row.product || '').trim() || 'Unspecified product'
    const group = groups.get(id) ?? {positive:0,net:0,months:new Set<string>()}
    group.net += Number(row.revenue)
    group.positive += Number(row.positive_sales)
    group.months.add(row.date.slice(0,7))
    groups.set(id,group)
  }
  expect(groups.size).toBeGreaterThan(0)
  const ranked = [...groups].sort(([a,x],[b,y])=>y.positive-x.positive || a.localeCompare(b))
  await page.locator('#productLookupDetails > summary').click()
  const table = page.locator('#productTable tbody tr')
  await expect(table.first().locator('td').first()).toHaveText('1')
  await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  const download = page.waitForEvent('download')
  await page.getByRole('button',{name:'Export Selected product rows CSV',exact:true}).click()
  const file = await download
  const bytes = await readFile((await file.path())!)
  const [columns,...values] = bytes.toString('utf8').trim().split('\r\n').map(line=>
    [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(field=>field[1].replace(/""/g,'"')))
  expect(values).toHaveLength(ranked.length)
  for (const [index, fields] of values.entries()) {
    const row = Object.fromEntries(columns.map((column,i)=>[column,fields[i]]))
    const [id,expected] = ranked[index]
    expect(row['Rank']).toBe(String(index+1))
    expect(row['Reporting ID']).toBe(id)
    expect(row.Category).toBe('Medical')
    expect(row['Dataset ID']).toBe(release.dataset_id)
    expect(Number(row['Net sales PHP'])).toBeCloseTo(expected.net,2)
    expect(Number(row['Positive sales PHP'])).toBeCloseTo(expected.positive,2)
    expect(Number(row['Observed months'])).toBe(expected.months.size)
    expect(row['Reporting scope']).toBe('Jan 1, 2026 – Sep 30, 2026')
    if (index < await table.count()) await expect(table.nth(index).locator('td').nth(1)).toHaveText(row['Source product label'])
  }
  await writeFile(info.outputPath('product-filter-parity.json'),JSON.stringify({category:'Medical',start:'2026-01-01',end:'2026-09-30',
    dataset_id:release.dataset_id,rows:ranked.length,observed_months:new Set(eligible.map((row:any)=>row.date.slice(0,7))).size,
    csv_sha256:createHash('sha256').update(bytes).digest('hex')},null,2))
})
