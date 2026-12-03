import {test,expect,type Page} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import ts from 'typescript'
import {MEDSHIELD_STYLE} from '../lib/medshieldReference'

const evidencePath=path.resolve('../outputs/workflow_completion_20261025/gateway-current-research.json')
async function research(page:Page,width=1440){
  const data=JSON.parse(await readFile(evidencePath,'utf8'))
  await page.route('http://workflow.test/**',(r:any)=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}))
  await page.goto('http://workflow.test/');await page.setViewportSize({width,height:1000})
  const css=await readFile('app/overrides.css','utf8')
  await page.setContent('<style>'+MEDSHIELD_STYLE+css+'</style><main class="medshield-root"><div class="page active"><div data-forecast-validation></div></div></main>')
  await page.addScriptTag({path:path.resolve('node_modules/chart.js/dist/chart.umd.js')})
  const script=ts.transpileModule(await readFile('services/api/current-research-panel.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  await page.evaluate(({script,data}:any)=>{const w=window as any;w.__data=data;w.__fail=false;w.__invalid=false;const exports:any={};new Function('require','exports',script)((id:string)=>id==='chart.js/auto'?{default:w.Chart}:{getJson:async()=>{if(w.__fail)throw Error('warehouse unavailable');return w.__invalid?{...w.__data,publication_approved:true}:w.__data}},exports);w.__dispose=exports.installCurrentResearchPanel(document.querySelector('.medshield-root'))},{script,data})
  await expect(page.locator('#currentResearchMetrics')).toContainText('56.96%')
  return data
}
test('Gold replay preserves all model cases, frozen selection, errors, exact chart/table/CSV and future nulls',async({page})=>{
  const data=await research(page)
  await expect(page.locator('#currentResearchSelection')).toContainText('last_value')
  await page.locator('summary').filter({hasText:'Exact monthly values'}).click()
  for(const model of data.comparisons){
    await page.selectOption('#currentResearchModel',model.model_id)
    for(const stage of ['retrospective_audit','retrospective_extension_2026']){
      await page.selectOption('#currentResearchStage',stage)
      const expected=data.points.filter((p:any)=>p.model_id===model.model_id&&p.stage===stage)
      await expect(page.locator('#currentResearchPoints tbody tr')).toHaveCount(expected.length)
      const table=await page.locator('#currentResearchPoints tbody tr').evaluateAll(rows=>rows.map(row=>Array.from(row.querySelectorAll('td'),cell=>cell.textContent)))
      const money=(v:number|null)=>v===null?'Unavailable':'₱'+v.toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2})
      expect(table).toEqual(expected.map((p:any)=>[p.target_period,p.origin_period,String(p.lead_months),money(p.actual),money(p.prediction),money(p.prediction===null?null:p.prediction-p.actual)]))
      const plotted=await page.evaluate(()=>{const w=window as any;const c=w.Chart.getChart(document.querySelector('#currentResearchChart'));return {labels:c.data.labels,values:c.data.datasets.map((d:any)=>d.data)}})
      expect(plotted.labels).toEqual(expected.map((p:any)=>p.target_period));expect(plotted.values).toEqual([expected.map((p:any)=>p.actual),expected.map((p:any)=>p.prediction)])
      const dl=page.waitForEvent('download');await page.locator('#currentResearchExport').click();const csv=await readFile((await(await dl).path())!,'utf8')
      const cells=csv.trim().replace(/^\uFEFF/,'').split('\r\n').map(row=>[...row.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"')))
      expect(cells.length).toBe(expected.length+1)
      for(let i=0;i<expected.length;i++){expect(cells[i+1][2]).toBe(expected[i].target_period);expect(Number(cells[i+1][5])).toBe(expected[i].actual);expect(cells[i+1][6]===''?null:Number(cells[i+1][6])).toBe(expected[i].prediction);expect(cells[i+1][13]).toBe(data.source.artifact_sha256)}
    }
  }
  await page.selectOption('#currentResearchStage','future');await expect(page.locator('#currentResearchModel')).toBeDisabled()
  await expect(page.locator('#currentResearchMetrics')).toContainText('errors are unavailable')
  const future=await page.evaluate(()=>(window as any).Chart.getChart(document.querySelector('#currentResearchChart')).data.datasets[0].data)
  expect(future).toEqual(Array(12).fill(null))
  await page.selectOption('#currentResearchStage','retrospective_extension_2026');await expect(page.locator('#currentResearchModel')).toBeEnabled()
  await page.screenshot({path:'../outputs/workflow_completion_20261025/research-desktop.png',fullPage:true})
})
test('narrow research view clears stale values on warehouse or publication mismatch, recovers and disposes',async({page})=>{
  await research(page,490)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  await page.screenshot({path:'../outputs/workflow_completion_20261025/research-side-panel.png',fullPage:true})
  for(const kind of ['__fail','__invalid']){
    await page.evaluate(k=>{(window as any)[k]=true},kind);await page.locator('#currentResearchReload').click()
    await expect(page.locator('#currentResearchStatus')).toContainText('unavailable');await expect(page.locator('#currentResearchExport')).toBeDisabled();await expect(page.locator('#currentResearchPoints')).toBeEmpty()
    expect(await page.evaluate(()=>(window as any).Chart.getChart(document.querySelector('#currentResearchChart'))??null)).toBeNull()
    await page.evaluate(k=>{(window as any)[k]=false},kind);await page.locator('#currentResearchReload').click();await expect(page.locator('#currentResearchMetrics')).toContainText('56.96%')
  }
  await page.evaluate(()=>(window as any).__dispose());await expect(page.locator('.current-research')).toHaveCount(0)
})
