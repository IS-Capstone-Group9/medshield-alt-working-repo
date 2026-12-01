# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: descriptive-live.spec.ts >> live descriptive views use Databricks candidate sales and no demonstration recommendations
- Location: e2e\descriptive-live.spec.ts:8:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('#descriptiveStlPanel')
Expected pattern: /72 qualifying months/
Received string:  "Sales patterns across the full historyItemized-only · Contracts excluded · Full qualifying history · Independent of date and Financial scope filters81 qualifying months · 2020-01–2026-09 · Candidate decomposition. Missing months remain blank. 10 internal gaps; earlier short observed segments are not fitted.Recorded sales and the underlying trendUnderlying monthly sales₱5,515,8052020-01₱16,874,8522026-09Fitted from past sales in the latest segment. Missing months stay blank.Seasonal lift or dipAbove zero adds to the fitted trend. Below zero subtracts from it.2026-05-₱4,371,8002026-09+₱9,367,202See all monthly effectsInspect unusual periods — residual detailInvestigate 2021-10Unusual periods — residual componentLargest unusual difference: ₱12,091,449 in 2021-10, selected by absolute residual size. Review source transactions and business context; a residual alone establishes neither a cause nor an error.STL scope and methodOnly contiguous segments meeting the minimum history are included. Fact version 0. Period 12, seasonal window 13, robust true. Missing months are not filled. This decomposition uses the full qualifying history independently of the date filter. Revenue seasonality does not establish disease causality or medicine quantities. Itemized sales only; contracts excluded. Retrospective fitting uses later observations, so these components are not forecast-origin features. Forecast and financial publication remain unapproved. Candidate stl_05e9c3c65268387a93bb136b, Gold Delta0.Export STL componentsView observed, trend, seasonal and residual componentsMonthObserved (₱)Trend (₱)Seasonal (₱)Residual (₱)2020-017,514,695.055,515,804.581,930,837.9468,052.532020-024,691,9035,385,907.44-1,082,108.37388,103.922020-036,637,589.085,257,555.041,736,883.19-356,849.142020-041,525,751.325,130,638.641,458,181.34-5,063,068.662020-0510,486,809.35,005,244.985,436,192.9945,371.332020-064,471,548.754,881,569.67-373,250.74-36,770.182020-071,553,987.814,759,867.01-3,086,855.03-119,024.172020-082,983,110.794,640,587.99-1,996,118.32338,641.122020-092,102,633.274,524,618.1-2,210,321.98-211,662.852020-102,469,548.124,413,858.11-1,710,260.52-234,049.472020-114,870,933.124,315,190.21,272,653.65-716,910.732020-123,771,013.024,254,760.98-720,804.93237,056.972021-015,364,380.254,209,287.841,132,591.822,500.612021-023,682,482.144,189,530.8-29,111.89-477,936.762021-032,318,360.724,230,542.27815,953.02-2,728,134.572021-044,928,899.84,331,128.67816,719.34-218,948.212021-052,012,916.834,429,615.633,771,049.1-6,187,747.92021-065,225,498.24,511,292.79727,842.46-13,637.052021-079,573,660.334,596,790.2-2,494,485.947,471,356.082021-0810,533,739.534,689,053.49-1,732,843.827,577,529.862021-098,287,059.64,788,980.55-258,671.253,756,750.32021-1015,279,603.644,901,588.31-1,713,434.0412,091,449.372021-116,713,804.045,012,611.9300,427.141,400,7652021-123,939,801.185,102,920.59-695,301.44-467,817.982022-015,270,833.755,166,404.73340,087.37-235,658.362022-0210,568,697.095,178,722.261,031,294.44,358,680.432022-035,791,537.635,135,642.27-113,814.51769,709.872022-045,638,889.715,055,160.42177,700.61406,028.682022-053,871,579.024,969,702.462,114,418.49-3,212,541.932022-0610,350,221.034,885,786.881,832,394.573,632,039.582022-073,049,922.434,796,002.98-1,906,395.76160,315.22022-082,138,525.124,691,285.4-1,457,355.18-1,095,405.12022-096,498,970.544,561,413.721,687,056.28250,500.532022-102,788,157.484,415,863.86-1,730,600.77102,894.392022-113,642,191.634,288,963.03-676,583.7529,812.352022-123,625,464.614,189,982.94-665,884.94101,366.622023-017,844,551.24,110,817.31-450,218.654,183,952.542023-0213,794,078.184,049,531.692,092,403.137,652,143.362023-032,344,746.443,996,390.54-1,043,321.01-608,323.092023-041,559,602.953,940,721.33-452,967.13-1,928,151.262023-0514,537,368.33,878,534.19460,732.710,198,101.412023-066,910,935.233,812,057.152,941,415.25157,462.832023-072,337,078.53,757,934.04-1,325,347.36-95,508.182023-082,588,026.93,723,470.91-1,181,657.1446,213.132023-095,029,660.63,700,234.373,635,591.15-2,306,164.932023-102,411,760.43,669,056.88-1,768,949.12511,652.642023-111,975,407.653,624,236.79-1,683,690.9234,861.782023-12895,750.53,572,091.06-618,903.04-2,057,437.522024-012,124,201.873,515,362.83-1,231,459-159,701.962024-021,079,764.413,461,984.13,215,197.26-5,597,416.952024-032,060,009.793,420,565.48-2,036,886.55676,330.862024-041,929,517.023,397,154.94-1,086,143.03-381,494.892024-051,848,212.323,397,732.88-1,158,540.74-390,979.822024-066,172,208.163,426,163.054,058,303.28-1,312,258.182024-072,519,509.113,485,968.86-766,703.19-199,756.562024-082,735,618.083,588,446.42-822,313.92-30,514.422024-091,935,311.573,733,302.035,552,646.11-7,350,636.572024-101,405,131.233,921,503.4-1,833,910.67-682,461.52024-111,088,4804,154,206.17-2,734,006.13-331,720.042024-123,570,738.164,431,188.79-552,558.11-307,892.522025-012,737,512.184,766,839.07-2,005,808.76-23,518.132025-028,895,702.325,163,894.744,341,761.59-609,954.022025-031,982,968.55,610,932.06-3,042,731.35-585,232.212025-044,439,483.876,093,860.47-1,720,467.0766,090.472025-057,999,318.656,609,190.85-2,772,017.984,162,145.782025-0612,502,958.237,156,346.795,173,845.89172,765.552025-073,400,386.817,723,811.08-218,509.13-4,104,915.142025-086,359,262.818,306,845.45-434,560.05-1,513,022.62025-0916,182,279.778,906,750.367,464,134.57-188,605.172025-107,489,003.919,521,055.46-1,918,854.36-113,197.192025-116,207,648.4510,149,710.76-3,801,866.22-140,196.092025-1210,373,872.7510,815,637.7-479,151.8637,386.912026-012,580,952.7111,485,835.39-2,771,375.32-6,133,507.372026-0217,872,095.2512,156,300.855,476,648.43239,145.972026-038,597,855.2612,827,716.21-4,063,671.39-166,189.562026-0419,158,821.4413,500,161.15-2,349,543.98,008,204.192026-059,815,789.6114,173,605.65-4,371,800.2613,984.232026-0615,028,453.914,847,947.76,295,654.3-6,115,148.12026-0724,686,328.7815,523,041.27319,623.668,843,663.852026-0816,404,726.9116,198,740.95-29,723.68235,709.642026-0926,054,378.8116,874,852.29,367,202.45-187,675.85"
Timeout: 60000ms

Call log:
  - Expect "toContainText" with timeout 60000ms
  - waiting for locator('#descriptiveStlPanel')
    16 × locator resolved to <section class="chart-card" id="descriptiveStlPanel">…</section>
       - unexpected value "Sales patterns across the full historyChecking validated Databricks STL…"
    103 × locator resolved to <section class="chart-card" id="descriptiveStlPanel">…</section>
        - unexpected value "Sales patterns across the full historyItemized-only · Contracts excluded · Full qualifying history · Independent of date and Financial scope filters81 qualifying months · 2020-01–2026-09 · Candidate decomposition. Missing months remain blank. 10 internal gaps; earlier short observed segments are not fitted.Recorded sales and the underlying trendUnderlying monthly sales₱5,515,8052020-01₱16,874,8522026-09Fitted from past sales in the latest segment. Missing months stay blank.Seasonal lift or dipAbove zero adds to the fitted trend. Below zero subtracts from it.2026-05-₱4,371,8002026-09+₱9,367,202See all monthly effectsInspect unusual periods — residual detailInvestigate 2021-10Unusual periods — residual componentLargest unusual difference: ₱12,091,449 in 2021-10, selected by absolute residual size. Review source transactions and business context; a residual alone establishes neither a cause nor an error.STL scope and methodOnly contiguous segments meeting the minimum history are included. Fact version 0. Period 12, seasonal window 13, robust true. Missing months are not filled. This decomposition uses the full qualifying history independently of the date filter. Revenue seasonality does not establish disease causality or medicine quantities. Itemized sales only; contracts excluded. Retrospective fitting uses later observations, so these components are not forecast-origin features. Forecast and financial publication remain unapproved. Candidate stl_05e9c3c65268387a93bb136b, Gold Delta0.Export STL componentsView observed, trend, seasonal and residual componentsMonthObserved (₱)Trend (₱)Seasonal (₱)Residual (₱)2020-017,514,695.055,515,804.581,930,837.9468,052.532020-024,691,9035,385,907.44-1,082,108.37388,103.922020-036,637,589.085,257,555.041,736,883.19-356,849.142020-041,525,751.325,130,638.641,458,181.34-5,063,068.662020-0510,486,809.35,005,244.985,436,192.9945,371.332020-064,471,548.754,881,569.67-373,250.74-36,770.182020-071,553,987.814,759,867.01-3,086,855.03-119,024.172020-082,983,110.794,640,587.99-1,996,118.32338,641.122020-092,102,633.274,524,618.1-2,210,321.98-211,662.852020-102,469,548.124,413,858.11-1,710,260.52-234,049.472020-114,870,933.124,315,190.21,272,653.65-716,910.732020-123,771,013.024,254,760.98-720,804.93237,056.972021-015,364,380.254,209,287.841,132,591.822,500.612021-023,682,482.144,189,530.8-29,111.89-477,936.762021-032,318,360.724,230,542.27815,953.02-2,728,134.572021-044,928,899.84,331,128.67816,719.34-218,948.212021-052,012,916.834,429,615.633,771,049.1-6,187,747.92021-065,225,498.24,511,292.79727,842.46-13,637.052021-079,573,660.334,596,790.2-2,494,485.947,471,356.082021-0810,533,739.534,689,053.49-1,732,843.827,577,529.862021-098,287,059.64,788,980.55-258,671.253,756,750.32021-1015,279,603.644,901,588.31-1,713,434.0412,091,449.372021-116,713,804.045,012,611.9300,427.141,400,7652021-123,939,801.185,102,920.59-695,301.44-467,817.982022-015,270,833.755,166,404.73340,087.37-235,658.362022-0210,568,697.095,178,722.261,031,294.44,358,680.432022-035,791,537.635,135,642.27-113,814.51769,709.872022-045,638,889.715,055,160.42177,700.61406,028.682022-053,871,579.024,969,702.462,114,418.49-3,212,541.932022-0610,350,221.034,885,786.881,832,394.573,632,039.582022-073,049,922.434,796,002.98-1,906,395.76160,315.22022-082,138,525.124,691,285.4-1,457,355.18-1,095,405.12022-096,498,970.544,561,413.721,687,056.28250,500.532022-102,788,157.484,415,863.86-1,730,600.77102,894.392022-113,642,191.634,288,963.03-676,583.7529,812.352022-123,625,464.614,189,982.94-665,884.94101,366.622023-017,844,551.24,110,817.31-450,218.654,183,952.542023-0213,794,078.184,049,531.692,092,403.137,652,143.362023-032,344,746.443,996,390.54-1,043,321.01-608,323.092023-041,559,602.953,940,721.33-452,967.13-1,928,151.262023-0514,537,368.33,878,534.19460,732.710,198,101.412023-066,910,935.233,812,057.152,941,415.25157,462.832023-072,337,078.53,757,934.04-1,325,347.36-95,508.182023-082,588,026.93,723,470.91-1,181,657.1446,213.132023-095,029,660.63,700,234.373,635,591.15-2,306,164.932023-102,411,760.43,669,056.88-1,768,949.12511,652.642023-111,975,407.653,624,236.79-1,683,690.9234,861.782023-12895,750.53,572,091.06-618,903.04-2,057,437.522024-012,124,201.873,515,362.83-1,231,459-159,701.962024-021,079,764.413,461,984.13,215,197.26-5,597,416.952024-032,060,009.793,420,565.48-2,036,886.55676,330.862024-041,929,517.023,397,154.94-1,086,143.03-381,494.892024-051,848,212.323,397,732.88-1,158,540.74-390,979.822024-066,172,208.163,426,163.054,058,303.28-1,312,258.182024-072,519,509.113,485,968.86-766,703.19-199,756.562024-082,735,618.083,588,446.42-822,313.92-30,514.422024-091,935,311.573,733,302.035,552,646.11-7,350,636.572024-101,405,131.233,921,503.4-1,833,910.67-682,461.52024-111,088,4804,154,206.17-2,734,006.13-331,720.042024-123,570,738.164,431,188.79-552,558.11-307,892.522025-012,737,512.184,766,839.07-2,005,808.76-23,518.132025-028,895,702.325,163,894.744,341,761.59-609,954.022025-031,982,968.55,610,932.06-3,042,731.35-585,232.212025-044,439,483.876,093,860.47-1,720,467.0766,090.472025-057,999,318.656,609,190.85-2,772,017.984,162,145.782025-0612,502,958.237,156,346.795,173,845.89172,765.552025-073,400,386.817,723,811.08-218,509.13-4,104,915.142025-086,359,262.818,306,845.45-434,560.05-1,513,022.62025-0916,182,279.778,906,750.367,464,134.57-188,605.172025-107,489,003.919,521,055.46-1,918,854.36-113,197.192025-116,207,648.4510,149,710.76-3,801,866.22-140,196.092025-1210,373,872.7510,815,637.7-479,151.8637,386.912026-012,580,952.7111,485,835.39-2,771,375.32-6,133,507.372026-0217,872,095.2512,156,300.855,476,648.43239,145.972026-038,597,855.2612,827,716.21-4,063,671.39-166,189.562026-0419,158,821.4413,500,161.15-2,349,543.98,008,204.192026-059,815,789.6114,173,605.65-4,371,800.2613,984.232026-0615,028,453.914,847,947.76,295,654.3-6,115,148.12026-0724,686,328.7815,523,041.27319,623.668,843,663.852026-0816,404,726.9116,198,740.95-29,723.68235,709.642026-0926,054,378.8116,874,852.29,367,202.45-187,675.85"

```

```yaml
- heading "Sales patterns across the full history" [level=2]
- paragraph: Itemized-only · Contracts excluded · Full qualifying history · Independent of date and Financial scope filters
- status: 81 qualifying months · 2020-01–2026-09 · Candidate decomposition. Missing months remain blank. 10 internal gaps; earlier short observed segments are not fitted.
- heading "Recorded sales and the underlying trend" [level=3]
- img "Observed revenue and STL trend; component values are in the table below"
- complementary:
  - heading "Underlying monthly sales" [level=3]
  - paragraph: ₱5,515,805
  - paragraph: 2020-01
  - paragraph: ₱16,874,852
  - paragraph: 2026-09
  - paragraph: Fitted from past sales in the latest segment. Missing months stay blank.
- heading "Seasonal lift or dip" [level=3]
- paragraph: Above zero adds to the fitted trend. Below zero subtracts from it.
- list:
  - listitem:
    - text: 2026-05
    - strong: "-₱4,371,800"
  - listitem:
    - text: 2026-09
    - strong: +₱9,367,202
- group: See all monthly effects
- group: Inspect unusual periods — residual detail
- group: STL scope and method
- button "Export STL components"
- group: View observed, trend, seasonal and residual components
```

# Test source

```ts
  1   | import { readFile, writeFile } from 'node:fs/promises'
  2   | import { createHash } from 'node:crypto'
  3   | import { test, expect } from '@playwright/test'
  4   | import { openDashboardFilters, openDashboardPage, signInToReadyDashboard } from './helpers/dashboard'
  5   | 
  6   | test.use({trace:'off',video:'off',screenshot:'off'})
  7   | 
  8   | test('live descriptive views use Databricks candidate sales and no demonstration recommendations', async ({ page }, testInfo) => {
  9   |   test.setTimeout(150000)
  10  |   const expectedFactVersion = process.env.MEDSHIELD_E2E_FACT_VERSION
  11  |   const expectedPolicy = process.env.MEDSHIELD_E2E_POLICY_VERSION
  12  |   expect(expectedFactVersion, 'Set MEDSHIELD_E2E_FACT_VERSION to the candidate under review').toMatch(/^\d+$/)
  13  |   expect(expectedPolicy, 'Set MEDSHIELD_E2E_POLICY_VERSION to the candidate policy').toBeTruthy()
  14  |   const errors: string[] = []
  15  |   page.on('pageerror', error => errors.push(error.message))
  16  |   await signInToReadyDashboard(page)
  17  |   await openDashboardPage(page,'revenue')
  18  |   await openDashboardFilters(page,'salesGrowthFilters')
  19  |   await page.selectOption('#descriptivePeriodSelect','all')
  20  |   await expect(page.locator('#salesGrossMargin')).toHaveText('59.03%', { timeout: 15000 })
  21  |   await expect(page.locator('[data-metric-definitions]')).toContainText('same margin-eligible transactions')
  22  |   await page.getByRole('tab', { name: 'Seasonality', exact: true }).click()
> 23  |   await expect(page.locator('#descriptiveStlPanel')).toContainText(/72 qualifying months/, {timeout:60000})
      |                                                      ^ Error: expect(locator).toContainText(expected) failed
  24  |   await expect(page.locator('#descriptiveStlPanel')).toContainText(`Fact version ${expectedFactVersion}`)
  25  |   await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(3)
  26  |   const stlDownload = page.waitForEvent('download')
  27  |   await page.getByRole('button',{name:'Export STL components'}).click()
  28  |   const stlCsv = await readFile((await (await stlDownload).path())!, 'utf8')
  29  |   expect(stlCsv.trim().split('\r\n')).toHaveLength(73)
  30  |   expect(stlCsv).toContain(`"${expectedFactVersion}","${expectedPolicy}","candidate_not_approved"`)
  31  |   await expect(page.locator('#descriptiveStlPanel table tbody tr')).toHaveCount(72)
  32  |   const stlRecords = stlCsv.trim().split('\r\n').slice(1).map(line =>
  33  |     [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replace(/""/g, '"')))
  34  |   for (const row of stlRecords) {
  35  |     const [observed, trend, seasonal, residual] = row.slice(1, 5).map(Number)
  36  |     expect([observed, trend, seasonal, residual].every(Number.isFinite)).toBeTruthy()
  37  |     expect(trend + seasonal + residual).toBeCloseTo(observed, 4)
  38  |     expect(row[8]).toBe(expectedFactVersion)
  39  |     expect(row[9]).toBe(expectedPolicy)
  40  |   }
  41  | 
  42  |   await page.getByRole('tab', { name: 'Growth & margin', exact: true }).click()
  43  |   await expect(page.locator('#marginChart')).toBeVisible()
  44  |   await expect(page.locator('#marginChart').locator('xpath=ancestor::div[contains(@class,"chart-card")]')).toContainText('Yearly Gross Margin')
  45  |   const margin = await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('marginChart')).data)
  46  |   expect(margin.labels).toHaveLength(10)
  47  |   await expect(page.getByRole('tab', { name: 'Quantities', exact: true })).toHaveCount(0)
  48  |   await page.screenshot({ path: testInfo.outputPath('sales.png'), fullPage: true })
  49  |   await openDashboardPage(page,'products')
  50  |   await page.locator('#productLookupDetails > summary').click()
  51  |   await expect(page.locator('#productPriorityScope')).toContainText('Recorded net sales: ₱638,015,352', { timeout: 60000 })
  52  |   await expect(page.locator('#productTable tbody tr')).toHaveCount(10)
  53  |   await expect(page.locator('#productTableStatus')).toContainText('Showing 1–10')
  54  |   await expect(page.locator('#productPriorityScope')).toContainText('ABC policy candidate — CEO approval pending')
  55  |   await expect(page.locator('#productTable thead th')).toHaveCount(6)
  56  |   await expect(page.locator('#productTable tbody details').first()).toContainText('Negative adjustments')
  57  |   await expect(page.locator('#productTable tbody details').first()).toContainText('Product provenance')
  58  |   const downloadPromise = page.waitForEvent('download')
  59  |   await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  60  |   await page.getByRole('button', {name:'Selected product rows CSV',exact:true}).click()
  61  |   const download = await downloadPromise
  62  |   const exported = await readFile((await download.path())!, 'utf8')
  63  |   // This exporter quotes every field; normalized source labels have no newlines.
  64  |   const records = exported.trim().split('\r\n').map(line => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replace(/""/g,'"')))
  65  |   const headers = records.shift()!
  66  |   const csv = records.map(record => { expect(record.length).toBe(headers.length); return Object.fromEntries(headers.map((key,i)=>[key,record[i]])) })
  67  |   expect(csv.length).toBeGreaterThan(100)
  68  |   expect(csv.every(row=>row['Fact Delta version']===expectedFactVersion)).toBeTruthy()
  69  |   const sum = (key: string) => csv.reduce((total,row)=>total+Number(row[key]),0)
  70  |   expect(sum('Net sales PHP')).toBeCloseTo(638015351.53,2)
  71  |   expect(sum('Positive sales PHP')+sum('Returns PHP')).toBeCloseTo(sum('Net sales PHP'),2)
  72  |   expect(csv.every(row=>row['Policy status']==='positive_sales_crossing_inclusive_v2_candidate')).toBeTruthy()
  73  |   await expect(page.locator('#page-products')).not.toContainText(/WHO VEN|Zero-Stockout|Surge Multiplier|Expand stock presence|Hospital demand similarity/)
  74  |   await expect(page.locator('#productPublicationLimits')).toContainText('Product-region recommendations are not published')
  75  |   await expect(page.locator('#page-products')).not.toContainText('Class A (70%)')
  76  |   await page.screenshot({ path: testInfo.outputPath('products.png'), fullPage: true })
  77  |   expect(errors).toEqual([])
  78  | })
  79  | 
  80  | test('descriptive API rejects broadened filters and preserves future empty years', async ({page, request}) => {
  81  |   test.setTimeout(150000)
  82  |   const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  83  |   await signInToReadyDashboard(page)
  84  |   const liveRequest = await credentials
  85  |   const authorization = (await liveRequest.allHeaders()).authorization
  86  |   const gateway = new URL('/api',liveRequest.url()).href
  87  |   expect(authorization).toBeTruthy()
  88  |   for (const path of ['/sales/summary?year=2024&year=2025','/sales/summary?year=2.025e3','/sales/transactions?search[x]=a','/weather/effects?year=2024&year=2025']) {
  89  |     const response = await request.get(gateway+path,{headers:{Authorization:authorization}})
  90  |     expect(response.status(),path).toBe(400)
  91  |   }
  92  |   const future=await request.get(gateway+'/sales/summary?year=2100',{headers:{Authorization:authorization}})
  93  |   expect(future.status()).toBe(200)
  94  |   const data=await future.json()
  95  |   expect(data.counts.rows).toBe(0)
  96  | })
  97  | 
  98  | test('authenticated descriptive endpoints identify the selected candidate', async ({ page, request }, testInfo) => {
  99  |   test.setTimeout(150000)
  100 |   const expectedVersion = process.env.MEDSHIELD_E2E_FACT_VERSION
  101 |   const expectedPolicy = process.env.MEDSHIELD_E2E_POLICY_VERSION
  102 |   expect(expectedVersion).toMatch(/^\d+$/)
  103 |   expect(expectedPolicy).toBeTruthy()
  104 |   const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  105 |   await signInToReadyDashboard(page)
  106 |   const liveRequest = await credentials
  107 |   const authorization = (await liveRequest.allHeaders()).authorization
  108 |   const gateway = new URL('/api',liveRequest.url()).href
  109 |   expect(authorization).toBeTruthy()
  110 |   const evidence: Record<string, unknown> = {}
  111 |   let dataset = ''
  112 |   for (const endpoint of ['/dashboard_status', '/sales/status', '/sales/sectors', '/sales/heatmap', '/seasonality/stl', '/products']) {
  113 |     const response = await request.get(gateway + endpoint, { headers: { Authorization: authorization } })
  114 |     expect(response.status(), endpoint).toBe(200)
  115 |     const identities: any[] = []
  116 |     const visit = (value: any) => {
  117 |       if (!value || typeof value !== 'object') return
  118 |       if (value.fact_delta_version !== undefined && value.dataset_id && value.policy_version) identities.push(value)
  119 |       else Object.values(value).forEach(visit)
  120 |     }
  121 |     visit(await response.json())
  122 |     expect(identities.length, endpoint + ' must expose release identity').toBeGreaterThan(0)
  123 |     for (const release of identities) {
```