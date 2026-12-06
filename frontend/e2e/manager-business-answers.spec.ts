import {test,expect} from '@playwright/test'
import {mountDashboardHarness} from './helpers/dashboard-harness'

test('charts do not auto-inject .chart-business-answer cards',async({page})=>{
  await mountDashboardHarness(page)
  await page.evaluate(()=>{
    const app=window as any
    const host=document.createElement('section');host.className='chart-card';host.id='readingTest'
    host.innerHTML='<div style="height:240px"><canvas id="managerProbeChart" role="img" aria-label="Net sales comparison"></canvas></div>'
    document.querySelector('.medshield-root')!.prepend(host)
    app.managerProbe=new app.Chart(document.getElementById('managerProbeChart'),{type:'bar',data:{labels:['Jan 2025','Feb 2025','Mar 2025','Apr 2025'],datasets:[{label:'Recorded net sales',data:[100,0,null,-25]}]},options:{animation:false,scales:{y:{title:{display:true,text:'Net sales (PHP)'}}}}})
  })
  await expect(page.locator('#managerProbeChartBusinessAnswer')).toHaveCount(0)
  await expect(page.locator('.medshield-root .chart-business-answer')).toHaveCount(0)
  await page.evaluate(()=>(window as any).managerProbe.destroy())
})

for(const width of [1440,390,320]) test(`performance chart omits .chart-business-answer while keeping measures and values table at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1000})
  await mountDashboardHarness(page)
  await page.evaluate(()=>{
    const app=window as any, monthly=[{period:'2025-01',revenue:100,income:20,margin_revenue_basis:100},{period:'2025-02',revenue:0,income:0,margin_revenue_basis:0},{period:'2025-04',revenue:300,income:90,margin_revenue_basis:300}]
    const release={dataset_id:'fixture-dataset',fact_delta_version:0,policy_version:'fixture-policy',financial_scope:{id:'itemized',label:'Exclude Contracts',note:'Synthetic fixture amounts.'}}
    app.setOverviewSectorData({daily:monthly.map(r=>({...r,date:r.period+'-15',sector:'All'})),source:{release},observations:{start:'2025-01-01',end:'2025-04-30'}})
    app.applyDatasetPatch({monthly,year_summary:[]});app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-04-30');app.setDescriptiveGranularity('monthly');app.buildCharts()
  })
  await expect(page.locator('#ovmBusinessAnswer')).toHaveCount(0)
  await expect(page.locator('.medshield-root .chart-business-answer')).toHaveCount(0)
  await expect(page.locator('#ovmTable')).toContainText('₱300')
  await page.locator('#ovmMeasure [data-m="profit"]').click()
  await expect(page.locator('#ovmTable')).toContainText('₱90')
  await page.locator('#ovmMeasure [data-m="margin"]').click()
  await expect(page.locator('#ovmTable')).toContainText('30.00%')
  await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-01-31');app.buildCharts()})
  await expect(page.locator('#ovmTable')).toContainText('20.00%')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
})
