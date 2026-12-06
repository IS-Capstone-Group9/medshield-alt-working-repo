import {test,expect} from '@playwright/test'
import {mountDashboardHarness} from './helpers/dashboard-harness'

test('chart reading follows visible data, signed values, zero, missing, ranges and keyboard disclosure',async({page})=>{
  await mountDashboardHarness(page)
  await page.evaluate(()=>{
    const app=window as any
    const host=document.createElement('section');host.className='chart-card';host.id='readingTest'
    host.innerHTML='<div style="height:240px"><canvas id="managerProbeChart" role="img" aria-label="Net sales comparison"></canvas></div>'
    document.querySelector('.medshield-root')!.prepend(host)
    app.managerProbe=new app.Chart(document.getElementById('managerProbeChart'),{type:'bar',data:{labels:['Jan 2025','Feb 2025','Mar 2025','Apr 2025'],datasets:[{label:'Recorded net sales',data:[100,0,null,-25]}]},options:{animation:false,scales:{y:{title:{display:true,text:'Net sales (PHP)'}}}}})
  })
  const answer=page.locator('#managerProbeChartBusinessAnswer')
  await expect(answer).toContainText('highest ₱100 (Jan 2025); lowest ₱-25 (Apr 2025)')
  await expect(answer).toContainText('1 unavailable point')
  await answer.locator('summary').focus();await page.keyboard.press('Enter')
  await expect(answer.locator('details')).toHaveJSProperty('open',true)
  await expect(answer.locator('table')).toContainText('₱0')
  await expect(answer.locator('table')).toContainText('Unavailable (not zero)')
  await page.evaluate(()=>{const c=(window as any).managerProbe;c.data.datasets[0].data=[null,null,null,null];c.update()})
  await expect(answer).toContainText('no numeric observations supplied')
  await expect(answer).not.toContainText('₱100')
  await page.evaluate(()=>{const c=(window as any).managerProbe;c.data.datasets[0].label='Candidate range (PHP)';c.data.datasets[0].data=[[10,20],null,null,[30,40]];c.update()})
  await expect(answer).toContainText('Apr 2025 range ₱30 to ₱40')
  await page.evaluate(()=>{const c=(window as any).managerProbe;c.hide(0)})
  await expect(answer).toContainText('no visible numeric series')
  await page.evaluate(()=>(window as any).managerProbe.destroy())
  await expect(answer).toHaveCount(0)
})

for(const width of [1440,390,320]) test(`selected-scope answers update for measures, years and gaps at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1000})
  await mountDashboardHarness(page)
  await page.evaluate(()=>{
    const app=window as any, monthly=[{period:'2025-01',revenue:100,income:20,margin_revenue_basis:100},{period:'2025-02',revenue:0,income:0,margin_revenue_basis:0},{period:'2025-04',revenue:300,income:90,margin_revenue_basis:300}]
    const release={dataset_id:'fixture-dataset',fact_delta_version:0,policy_version:'fixture-policy',financial_scope:{id:'itemized',label:'Exclude Contracts',note:'Synthetic fixture amounts.'}}
    app.setOverviewSectorData({daily:monthly.map(r=>({...r,date:r.period+'-15',sector:'All'})),source:{release},observations:{start:'2025-01-01',end:'2025-04-30'}})
    app.applyDatasetPatch({monthly,year_summary:[]});app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-04-30');app.setDescriptiveGranularity('monthly');app.buildCharts()
  })
  const answer=page.locator('#ovmBusinessAnswer')
  await expect(answer).toContainText('₱400 across 3 recorded months')
  await expect(answer).toContainText('1 missing periods excluded')
  await page.locator('#ovmMeasure [data-m="profit"]').click()
  await expect(answer).toContainText('Gross profit totals ₱110')
  await page.locator('#ovmMeasure [data-m="margin"]').click()
  await expect(answer).toContainText('30.0% on its matching eligible sales basis')
  await expect(answer.locator('.cba-finding')).not.toContainText('totals')
  await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-01-31');app.buildCharts()})
  await expect(answer).toContainText('20.0%')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
})
