import {test,expect} from '@playwright/test'
import {readFile,writeFile} from 'node:fs/promises'
import {openDashboardPage,signInToReadyDashboard} from './helpers/dashboard'
import {createHash} from 'node:crypto'

test.use({trace:'off',video:'off'})
for(const width of [1440,390])test(`delivery area live parity, keyboard, export, gaps and recovery ${width}`,async({page},info)=>{
 test.setTimeout(180000)
 await page.setViewportSize({width,height:1000})
 const responses:any[]=[]
 page.on('response',async response=>{if(response.url().includes('/api/sales/delivery-area-review')&&response.ok())responses.push(await response.json())})
 await signInToReadyDashboard(page)
 await openDashboardPage(page,'revenue')
 await page.getByRole('tab',{name:'Territory baseline',exact:true}).click()
 await expect(page.locator('#deliveryArea')).toBeEnabled({timeout:90000})
 await page.locator('#deliveryAreaPeriod').selectOption('ytd')
 await page.locator('#deliveryAreaYear').selectOption('2026')
 await page.locator('#deliveryAreaBase').selectOption('2025')
 await page.locator('#deliveryAreaEnd').selectOption('9')
 const panel=page.locator('.delivery-area-review')
 await expect(page.locator('#deliveryAreaStatus')).toContainText('9 months with sales records',{timeout:90000})
 await expect(page.locator('#deliveryArea')).toHaveValue('QUEZON');await expect(page.locator('#deliveryAreaPeer')).toHaveValue('BATANGAS')
 expect(responses.length).toBeGreaterThan(0)
 const data=responses.at(-1)
 const expected=data.area_months.filter((r:any)=>r.area==='BATANGAS'&&r.period>='2026-01'&&r.period<='2026-09').reduce((s:number,r:any)=>s+Number(r.net_sales_php),0)
 expect(expected).toBeCloseTo(1602265.3,2)
 await expect(page.locator('#deliveryAreaKpis')).toContainText('1,602,265.30')
 await expect(page.locator('#deliveryAreaTable')).toContainText('4,176,874.21')
 await expect(page.locator('#deliveryAreaTable')).toContainText('2,869,780.21')
 await expect(page.locator('#deliveryAreaKpis')).toContainText('61.04%')
 const plotted=await page.locator('#deliveryAreaChart').evaluate(canvas=>(window as any).Chart.getChart(canvas).data.datasets.map((d:any)=>d.data))
 for(const [i,area] of ['QUEZON','BATANGAS'].entries())expect(plotted[i]).toEqual(Array.from({length:9},(_,m)=>Number(data.area_months.find((r:any)=>r.area===area&&r.period==='2026-'+String(m+1).padStart(2,'0')).net_sales_php)))
 await page.locator('#deliveryArea').focus();await page.keyboard.press('b');await page.keyboard.press('Enter');await expect(page.locator('#deliveryArea')).toHaveValue('BATANGAS')
 await page.locator('#deliveryArea').selectOption('QUEZON')
 const months=Array.from({length:9},(_,index)=>String(index+1).padStart(2,'0'))
 const quezon=(year:number)=>months.map(month=>data.area_months.find((row:any)=>row.area==='QUEZON'&&row.period===`${year}-${month}`))
 const target=quezon(2026),base=quezon(2025)
 const sum=(rows:any[])=>rows.reduce((total,row)=>total+Number(row.net_sales_php),0)
 expect(sum(target)).toBeCloseTo(4176874.21,2)
 expect(sum(base)).toBeCloseTo(2869780.21,2)
 const growth=(sum(target)/sum(base)-1)*100
 const details=panel.locator('details').filter({has:page.locator('#deliveryAreaTable')})
 await details.locator('summary').click()
 const quezonRow=page.locator('#deliveryAreaTable tbody tr').filter({hasText:'QUEZON'})
 await expect(quezonRow.locator('td').nth(3)).toHaveText('9/9')
 await expect(quezonRow.locator('td').nth(6)).toHaveText('₱2,869,780.21')
 await expect(quezonRow.locator('td').nth(7)).toHaveText('₱4,176,874.21')
 await expect(quezonRow.locator('td').nth(9)).toHaveText(`${growth.toFixed(2)}%`)
 const matchedExport=page.waitForEvent('download')
 await page.locator('#deliveryAreaExport').click()
 const matchedFile=await matchedExport
 const matchedBytes=await readFile((await matchedFile.path())!)
 const selectedAreaRows=(bytes:Buffer)=>bytes.toString('utf8').split('\r\n').slice(1)
   .map(line=>[...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(field=>field[1].replace(/""/g,'"')))
   .filter(row=>row[0]==='QUEZON')
 const quezonCsv=selectedAreaRows(matchedBytes)
 expect(quezonCsv).toHaveLength(9)
 for(const [i,row] of quezonCsv.entries()){
   expect(row.slice(0,5)).toEqual(['QUEZON',target[i].period,'observed','true','true'])
   expect(Number(row[7])).toBeCloseTo(Number(target[i].net_sales_php),2)
   expect(row.slice(11,14)).toEqual([data.regional.source.dataset_id,String(data.regional.source.fact_version),data.regional.source.policy_version])
   expect(row.slice(17,20)).toEqual(['2026','2025','9'])
 }
 await page.locator('#deliveryAreaYear').selectOption('2025')
 await page.locator('#deliveryAreaBase').selectOption('2026')
 await page.locator('#deliveryAreaEnd').selectOption('9')
 const priorExport=page.waitForEvent('download')
 await page.locator('#deliveryAreaExport').click()
 const priorBytes=await readFile((await (await priorExport).path())!)
 const priorCsv=selectedAreaRows(priorBytes)
 expect(priorCsv).toHaveLength(9)
 for(const [i,row] of priorCsv.entries()){
   expect(row.slice(0,5)).toEqual(['QUEZON',base[i].period,'observed','true','true'])
   expect(Number(row[7])).toBeCloseTo(Number(base[i].net_sales_php),2)
   expect(row.slice(11,14)).toEqual([data.regional.source.dataset_id,String(data.regional.source.fact_version),data.regional.source.policy_version])
   expect(row.slice(17,20)).toEqual(['2025','2026','9'])
 }
 await page.locator('#deliveryAreaYear').selectOption('2026')
 await page.locator('#deliveryAreaBase').selectOption('2025')
 await writeFile(info.outputPath('quezon-parity.json'),JSON.stringify({width,area:'QUEZON',months,coverage:'9/9',
   base_php:sum(base),target_php:sum(target),growth_pct:growth,dataset_id:data.regional.source.dataset_id,
   csv_rows:{base:priorCsv.length,target:quezonCsv.length},csv_sha256:{base:createHash('sha256').update(priorBytes).digest('hex'),
     target:createHash('sha256').update(matchedBytes).digest('hex')}},null,2))
 await page.locator('#deliveryAreaEnd').selectOption('12')
 await expect(page.locator('#deliveryAreaBasisMonths')).toContainText('2026-10, 2026-11, 2026-12')
 const chart=await page.locator('#deliveryAreaChart').evaluate(canvas=>{const c=(window as any).Chart.getChart(canvas);return c.data.datasets.map((d:any)=>({data:d.data,spanGaps:d.spanGaps}))})
 for(const series of chart){expect(series.data.slice(-3)).toEqual([null,null,null]);expect(series.spanGaps).toBe(false)}
 const event=page.waitForEvent('download');await page.locator('#deliveryAreaExport').click();const file=await event
 const bytes=await readFile((await file.path())!);const text=bytes.toString('utf8')
 expect(text).toContain('"QUEZON","2026-10","no_source_records","false","false","","",""')
 expect(text.split('\r\n')).toHaveLength(25)
 await writeFile(info.outputPath('area-monthly.csv'),bytes)
 await panel.locator('details').filter({has:page.locator('#deliveryAreaStlLoad')}).locator('summary').click()
 await page.locator('#deliveryAreaStlLoad').click()
 await expect(page.locator('#deliveryAreaStl')).toContainText('18 fitted components',{timeout:90000})
 await expect(page.locator('#deliveryAreaStlTable')).toContainText('0.0000')
 const stlEvent=page.waitForEvent('download');await page.locator('#deliveryAreaStlExport').click();const stlFile=await stlEvent;const stlBytes=await readFile((await stlFile.path())!);expect(stlBytes.toString('utf8').split('\r\n')).toHaveLength(19);await writeFile(info.outputPath('area-stl.csv'),stlBytes)
 await page.route('**/api/sales/delivery-area-stl',route=>route.fulfill({status:503,json:{code:'DELIVERY_AREA_STL_UNAVAILABLE'}}));await page.locator('#deliveryAreaStlLoad').click();await expect(page.locator('#deliveryAreaStl')).toContainText('Area STL unavailable');await expect(page.locator('#deliveryAreaStlExport')).toBeDisabled();await expect(page.locator('#deliveryAreaStlPoints')).toBeEmpty();await page.unroute('**/api/sales/delivery-area-stl')
 await page.locator('#deliveryAreaPeer').selectOption('ALBAY');await expect(page.locator('#deliveryAreaStatus')).toContainText('0 months with sales records');await expect(page.locator('#deliveryAreaKpis')).toContainText('Unavailable')
 await page.locator('#deliveryAreaPeriod').selectOption('history');await expect(page.locator('#deliveryAreaTable')).toContainText('2018-03 / 2022-02')
 await page.locator('#deliveryArea').selectOption('CAVITE PROVINCE');await page.locator('#deliveryAreaPeer').selectOption('CAVITE');await expect(page.locator('#deliveryAreaPeer')).toHaveValue('CAVITE PROVINCE')
 expect(await panel.evaluate(el=>el.getBoundingClientRect().right<=innerWidth+1)).toBe(true)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await panel.screenshot({path:info.outputPath(`delivery-area-${width}.png`)})
 await page.route('**/api/sales/delivery-area-review',route=>route.fulfill({status:503,json:{code:'DELIVERY_AREA_UNAVAILABLE'}}))
 await page.locator('#deliveryAreaReload').click();await expect(page.locator('#deliveryAreaStatus')).toContainText('source unavailable');await expect(page.locator('#deliveryAreaExport')).toBeDisabled();await expect(page.locator('#deliveryAreaKpis')).toBeEmpty();await expect(page.locator('#deliveryAreaStlPoints')).toBeEmpty()
 await page.unroute('**/api/sales/delivery-area-review');await page.locator('#deliveryAreaReload').click();await expect(page.locator('#deliveryAreaStatus')).toContainText('months with sales records',{timeout:90000})
})

test('SO2 confirmed-area CALABARZON ranking, cutoff and coverage agree with gateway and native CSV', async ({page}, info) => {
 test.setTimeout(240000)
 await signInToReadyDashboard(page)
 const pending=page.waitForResponse(response=>new URL(response.url()).pathname==='/api/sales/confirmed-area-priority' && response.ok(),{timeout:120000})
 await openDashboardPage(page,'territory')
 const data=await (await pending).json()
 const source=data.regional.source
 expect(source.fact_version).toBe(0)
 await expect(page.locator('#areaReviewYear')).toBeEnabled({timeout:90000})
 await page.locator('#areaReviewYear').selectOption('2026')
 await page.locator('#areaReviewRegion').selectOption('CALABARZON')
 const areaMonths=data.area_months as Array<{area:string;region:string;period:string;net_sales_php:string|null;records:number}>
 const selected=areaMonths.filter(row=>row.period.startsWith('2026-'))
 const sum=(rows:typeof selected)=>rows.reduce((amount,row)=>amount+Number(row.net_sales_php),0)
 const mapped=selected.filter(row=>row.region!=='UNALLOCATED')
 const coverage=100*sum(mapped)/sum(selected)
 expect(selected.map(row=>row.period).sort().at(-1)).toBe('2026-09')
 const ranked=data.regional.mappings.filter((row:{region:string})=>row.region==='CALABARZON')
   .map((row:{recorded_label:string})=>{
     const observed=selected.filter(month=>month.area===row.recorded_label && month.net_sales_php!==null)
     const matched=observed.filter(month=>areaMonths.some(prior=>prior.area===month.area &&
       prior.period==='2025'+month.period.slice(4) && prior.net_sales_php!==null)).map(month=>month.period.slice(5)).sort()
     return {area:row.recorded_label,net:observed.length?sum(observed):null,matched}
   }).sort((a:{net:number|null;area:string},b:{net:number|null;area:string})=>
     (b.net??-Infinity)-(a.net??-Infinity) || a.area.localeCompare(b.area)) as Array<{area:string;net:number|null;matched:string[]}>
 expect(ranked.length).toBeGreaterThan(0)
 const details=page.locator('#confirmedAreaReviewDetails')
 await details.locator(':scope > summary').click()
 await expect(page.locator('#areaReviewSourceStatus')).toContainText(source.calendar_end)
 await expect(page.locator('#areaReviewShare')).toHaveText(`${coverage.toFixed(2)}%`)
 await expect(page.locator('#areaReviewTable tbody tr td:first-child')).toHaveText(ranked.map(row=>row.area))
 await details.getByText('Unallocated labels and evidence limits',{exact:true}).click()
 const excluded=[...new Set(selected.filter(row=>row.region==='UNALLOCATED').map(row=>row.area))]
 expect(excluded.length).toBeGreaterThan(0)
 expect((await page.locator('#areaReviewUnallocated tbody tr td:first-child').allTextContents()).sort()).toEqual(excluded.sort())
 const download=page.waitForEvent('download')
 await page.locator('#areaReviewExport').click()
 const file=await download,bytes=await readFile((await file.path())!)
 const [columns,...values]=bytes.toString('utf8').trim().split('\r\n').map(line=>
   [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(field=>field[1].replace(/""/g,'')))
 expect(values).toHaveLength(ranked.length)
 for(const [index,fields] of values.entries()){
   const csv=Object.fromEntries(columns.map((column,i)=>[column,fields[i]]))
   const expected=ranked[index]
   expect(csv).toMatchObject({raw_area:expected.area,year:'2026',region_filter:'CALABARZON',
     matched_months:expected.matched.join(';'),dataset_id:source.dataset_id,source_delta_version:'0'})
   if(expected.net===null) expect(csv.net_sales_php).toBe('')
   else expect(Number(csv.net_sales_php)).toBeCloseTo(expected.net,2)
 }
 await writeFile(info.outputPath('area-filter-parity.json'),JSON.stringify({region:'CALABARZON',year:2026,
   source_through:source.calendar_end,confirmed_sale_share_pct:coverage,ranked_areas:ranked.length,
   unallocated_labels:excluded.length,dataset_id:source.dataset_id,csv_sha256:createHash('sha256').update(bytes).digest('hex')},null,2))
})
