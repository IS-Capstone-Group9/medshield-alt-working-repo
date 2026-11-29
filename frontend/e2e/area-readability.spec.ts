import {test,expect,type Page} from '@playwright/test'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import {sumRegional} from '../services/api/regional-sales-model'
import {areaFixture} from './helpers/area-review-fixture'
import {readFile} from 'node:fs/promises'
import {parseCsvRecords} from '../lib/utils/csv-parser'

const classification={source:{total_php:1000,view:'fixture.area_v2',decision:'022'},years:[{year:2026,net_php:1000,quezon_pct:60,government_hospital_pct:30,unresolved_pct:10,provinces:{Quezon:600,Batangas:300,Unresolved:100},buyers:{government:300,private_accounts:700}}],provinces_all_years:[{province:'Quezon'},{province:'Batangas'},{province:'Unresolved'}],province_known_pct:90,notes:{basis:'Synthetic classification.',scope:'Interpreted province labels.'}}
async function open(page:Page,width=1440){
  await page.setViewportSize({width,height:1000})
  await mountDashboardHarness(page,{'/api/sales/confirmed-area-priority':areaFixture(),'/api/sales/area-classification':classification})
  if(width<=1024)await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="territory"]').click()
  await expect(page.locator('#areaReviewBars li')).toHaveCount(9)
}

test('area CSV matches the selected region, observed year and source identity',async({page},info)=>{
  await open(page)
  await page.locator('#areaReviewYear').selectOption('2026')
  await page.locator('#areaReviewRegion').selectOption('CALABARZON')
  await expect(page.locator('#areaReviewBars li')).toHaveCount(5)
  const pending=page.waitForEvent('download');await page.locator('#areaReviewExport').click()
  const csvPath=info.outputPath('synthetic-area-2026-calabarzon.csv')
  await(await pending).saveAs(csvPath)
  const cells=parseCsvRecords(await readFile(csvPath,'utf8'))
  const records=cells.slice(1).map(row=>Object.fromEntries(cells[0].map((name,index)=>[name,row[index]])))
  expect(records.map(row=>row.raw_area).sort()).toEqual(['BATANGAS','CAVITE','LAGUNA','QUEZON','RIZAL'])
  for(const row of records){
    expect(row.year).toBe('2026');expect(row.region_filter).toBe('CALABARZON')
    // Each synthetic area has exactly two recorded 2026 months, each worth ₱1.
    expect(Number(row.net_sales_php)).toBe(2);expect(Number(row.records)).toBe(2)
    expect(row.dataset_id).toBe('a'.repeat(64))
  }
})

test('names are unchanged and the ranking is visible before details',async({page})=>{
  await open(page)
  await expect(page.locator('#topbar-title')).toHaveText('Sales by Area')
  await expect(page.locator('[data-dashboard-page="territory"]')).toContainText('Sales by Area')
  await expect(page.locator('#areaReviewRanking')).toBeVisible()
  await expect(page.locator('#areaReviewTable')).toBeHidden()
  const bar=page.locator('#areaReviewBars li').first()
  await expect(bar).toContainText('Batangas') // alphabetical ties in the latest synthetic year
  await expect(page.locator('#acWhere')).toBeHidden()
  await expect(page.locator('#ewWarning')).toBeHidden()
  await expect(page.locator('#areaReviewCoverage')).toContainText('Rankings cover those sales only')
  await page.getByRole('tab',{name:'Sales history',exact:true}).click()
  await expect(page.locator('#acCoverageContext')).toContainText('interpreted labels')
  await expect(page.locator('#confirmedAreaReview')).toBeHidden()
  await page.getByRole('tab',{name:'Sales summary',exact:true}).click()
  await expect(page.locator('#acBuyerMetric')).toBeHidden()
  await page.screenshot({path:test.info().outputPath('area-desktop.png'),fullPage:true})
})

test('ranking follows the selected region and keeps exact amounts available',async({page})=>{
  await open(page)
  await page.selectOption('#areaReviewRegion','BICOL')
  await expect(page.locator('#areaReviewBars li')).toHaveCount(2)
  await expect(page.locator('#areaReviewBars')).toContainText('Camarines Norte')
  await expect(page.locator('#areaReviewBars')).not.toContainText('Quezon')
  await page.selectOption('#areaReviewYear','all')
  await expect(page.locator('#areaReviewCompany')).toHaveText('₱638.02M')
  await expect(page.locator('#areaReviewCompany')).toHaveAttribute('title','₱638,015,351.53')
  await page.selectOption('#areaReviewRegion','ALL')
  await expect(page.locator('#areaReviewBars li').first()).toContainText('Quezon')
})

test('advanced weights start closed and remain separate from confirmed sales',async({page})=>{
  await open(page)
  const advanced=page.locator('#areaAdvancedSettings')
  await expect(advanced).not.toHaveAttribute('open','')
  await expect(page.locator('#mcdaWeightSalesValue')).toBeHidden()
  await expect(page.locator('#areaPanel-summary #areaAdvancedSettings')).toBeVisible()
  await expect(page.locator('#ewWarning')).toBeHidden()
  const before=await page.locator('#areaReviewBars').textContent()
  await advanced.locator(':scope > summary').click()
  await expect(page.locator('#mcdaWeightSalesValue')).toBeVisible()
  await expect(advanced).toContainText('does not change the confirmed-area sales above')
  await page.locator('#mcdaWeightSalesValue').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight')
  await expect(page.locator('#mcdaWeightSalesValueLabel')).toHaveText('1%')
  await expect(page.locator('#mcdaWeightCoverageLabel')).toHaveText('99%')
  expect(await page.locator('#areaReviewBars').textContent()).toBe(before)
})

test('source failure clears the visible ranking without substitute amounts',async({page})=>{
  await open(page)
  await page.route('http://fixture.gateway/api/sales/confirmed-area-priority*',route=>route.fulfill({status:503,body:'{}',contentType:'application/json'}))
  await page.locator('#areaReviewReload').click()
  await expect(page.locator('#areaReviewStatus')).toContainText('unavailable')
  await expect(page.locator('#areaReviewBars')).toBeEmpty()
  await expect(page.locator('#areaReviewCompany')).toHaveText('Unavailable')
  await expect(page.locator('#areaReviewCompany')).toHaveAttribute('title','Unavailable')
})

test('phone uses balanced insets and has no page overflow',async({page})=>{
  await open(page,390)
  await expect(page.locator('#areaReviewRanking')).toBeVisible()
  const padding=await page.locator('#confirmedAreaReview').evaluate(el=>[getComputedStyle(el).paddingLeft,getComputedStyle(el).paddingRight])
  expect(padding).toEqual(['16px','16px'])
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({path:test.info().outputPath('area-phone.png'),fullPage:true})
})


test('signed bars preserve negative sales and real zero without changing totals',async({page})=>{
  const data=areaFixture()
  data.area_months.find(r=>r.area==='BATANGAS'&&r.period==='2026-01')!.net_sales_php='-5.000000'
  data.area_months.find(r=>r.area==='RIZAL'&&r.period==='2026-01')!.net_sales_php='-1.000000'
  data.area_months[0].net_sales_php='638014328.530000' // offset eight synthetic pesos; validator envelope unchanged
  data.regional.months=data.regional.months.map(m=>sumRegional(data.area_months.filter(r=>r.region===m.region&&r.period===m.period),m.region,m.period))
  data.regional.summaries=data.regional.summaries.map(m=>sumRegional(data.regional.months.filter(r=>r.region===m.region),m.region))
  data.regional.company=sumRegional(data.regional.months)
  await mountDashboardHarness(page,{'/api/sales/confirmed-area-priority':data})
  await page.locator('[data-dashboard-page="territory"]').click()
  await expect(page.locator('#areaReviewBars li')).toHaveCount(9)
  const negative=page.locator('#areaReviewBars li').filter({hasText:'BATANGAS'})
  await expect(negative).toContainText('-₱4.00')
  await expect(negative.locator('i.negative')).toHaveCount(1)
  const zero=page.locator('#areaReviewBars li').filter({hasText:'RIZAL'})
  await expect(zero).toContainText('₱0.00')
  expect(await zero.locator('i').evaluate(el=>(el as HTMLElement).style.width)).toBe('0%')
})

test('tabs support keyboard navigation and retain the summary selection',async({page})=>{
  await open(page)
  await page.selectOption('#areaReviewRegion','BICOL')
  const amount=await page.locator('#areaReviewCompany').textContent()
  const summary=page.getByRole('tab',{name:'Sales summary',exact:true})
  await summary.focus();await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab',{name:'Sales history',exact:true})).toBeFocused()
  await expect(page.locator('#acWhere')).toBeVisible()
  await expect(page.locator('#areaPanel-summary')).toBeHidden()
  await expect(page.locator('#acTable')).toBeHidden()
  // Seasonal context is a tab only when no separate Seasonality page exists (00fff42); End goes to the last tab present.
  const tabs=page.getByRole('tablist',{name:'Area Prioritization views'}).getByRole('tab')
  await page.keyboard.press('End')
  await expect(tabs.last()).toBeFocused()
  if(await page.getByRole('tab',{name:'Seasonal context',exact:true}).count())await expect(page.locator('#ewWarning')).toBeVisible()
  if(await tabs.count()>2)await expect(page.locator('#areaPanel-history')).toBeHidden()
  await page.keyboard.press('Home')
  await expect(summary).toBeFocused()
  await expect(page.locator('#areaReviewRegion')).toHaveValue('BICOL')
  await expect(page.locator('#areaReviewCompany')).toHaveText(amount!)
  await expect(page.locator('#areaReviewBars li')).toHaveCount(2)
  await expect(page.locator('#confirmedAreaReviewDetails')).not.toHaveAttribute('open','')
  await expect(page.locator('#areaReviewActions')).toBeVisible()
})

test('each tab fits desktop and phone without page overflow',async({page})=>{
  await open(page)
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:1000})
    // Only the tabs present on this build (Seasonal context moves to its own page when that page exists).
    const present=await page.getByRole('tablist',{name:'Area Prioritization views'}).getByRole('tab').evaluateAll(nodes=>nodes.map(n=>[n.textContent?.trim()??'',n.getAttribute('aria-controls')?.replace('areaPanel-','')??'']))
    expect(present.length).toBeGreaterThanOrEqual(2)
    for(const [name,id] of present){
      await page.getByRole('tab',{name,exact:true}).click()
      await expect(page.locator('#areaPanel-'+id)).toBeVisible()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1)
      await page.screenshot({path:test.info().outputPath(`area-${id}-${width}.png`),fullPage:true})
    }
  }
})

test('tabs and two-area summary sections have visible compact boundaries',async({page})=>{
  await open(page)
  await page.selectOption('#areaReviewRegion','BICOL')
  const tabs=page.getByRole('tablist',{name:'Area Prioritization views'})
  const borders=await tabs.getByRole('tab').evaluateAll(nodes=>nodes.map(node=>{
    const style=getComputedStyle(node)
    return {width:parseFloat(style.borderTopWidth),style:style.borderTopStyle,background:style.backgroundColor}
  }))
  expect(borders.every(border=>border.width>=1&&border.style==='solid')).toBe(true)
  expect(borders[0].background).not.toBe(borders[1].background)
  const ranking=page.locator('.area-summary-grid > section').first()
  const inset=await ranking.evaluate(node=>parseFloat(getComputedStyle(node).borderBottomWidth))
  expect(inset).toBeGreaterThanOrEqual(1)
  const box=(await ranking.boundingBox())!, note=(await page.locator('#areaReviewRankNote').boundingBox())!
  expect(box.y+box.height-(note.y+note.height)).toBeLessThanOrEqual(24)
  await page.screenshot({path:test.info().outputPath('area-two-areas-bounded.png'),fullPage:true})
})
