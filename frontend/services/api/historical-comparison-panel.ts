import Chart from 'chart.js/auto'
import {getJson} from './api-client'

const metrics=[
  {key:'sales',label:'Recorded Quezon net sales',unit:'PHP',color:'#335f78'},
  {key:'disease',label:'DOH Dengue surveillance cases',unit:'reported cases',color:'#95632d'},
  {key:'tayabas',label:'PAGASA Tayabas station rainfall',unit:'mm',color:'#287f8d'},
  {key:'alabat',label:'PAGASA Alabat station rainfall',unit:'mm',color:'#6d6990'},
  {key:'nasa',label:'NASA POWER rainfall proxy',unit:'mm',color:'#668442'},
] as const
type Key=typeof metrics[number]['key']
type Metric=typeof metrics[number]
type RainfallKey='tayabas'|'alabat'|'nasa'
const rainfallOptions = [
  {key:'tayabas', label:'Tayabas', source:'PAGASA station'},
  {key:'alabat', label:'Alabat', source:'PAGASA station'},
  {key:'nasa', label:'NASA POWER', source:'Gridded rainfall estimate'},
] as const
const monthLabel = (period:string) => new Date(period+'-01T00:00:00Z').toLocaleDateString('en-PH', {
  month:'short', year:'numeric', timeZone:'UTC',
})

type Row={period:string}&Record<Key,number|null>
type Coverage={key:Key;observed_months:number;total_months:number;first_period:string|null;last_period:string|null}
export type HistoricalComparison={scope:{territory:string;buyer_scope:string;start:string;end:string;alignment:string};rows:Row[];coverage:Coverage[];
  coobserved_months:number;checksum:string;loaded_at:string;interpretation:string;limitations:string[];
  release:{dataset_id:string;fact_delta_version:number;policy_version:string;financial_publication?:{publication_id:string;manifest_sha256:string}};
  sources:{sales:{table:string;version:number;dataset_id:string};doh:{table:string;checksum:string;identities:string[]};pagasa:{table:string;version:number;checksum:string};nasa:{table:string;checksum:string;last_fetched_at:string|null}}}

export function historicalComparisonCsv(data:HistoricalComparison,year:string) {
  const rows=data.rows.filter(row=>year==='all'||row.period.startsWith(year+'-'))
  const fields=['period','quezon_net_sales_php','doh_dengue_reported_cases','pagasa_tayabas_rainfall_mm','pagasa_alabat_rainfall_mm','nasa_power_proxy_rainfall_mm',
    'territory','buyer_scope','selected_year','alignment','dataset_id','source_fact_version','financial_publication_id','financial_manifest_sha256',
    'sales_serving_table','sales_serving_version','doh_source','doh_checksum','pagasa_source','pagasa_version','pagasa_checksum','nasa_source','nasa_checksum','nasa_last_fetched_at','context_checksum','model_use']
  const quote=(value:unknown)=>'"'+String(value==null?'':value).replace(/"/g,'""')+'"'
  return '\uFEFF'+[fields,...rows.map(row=>[row.period,...metrics.map(m=>row[m.key]),data.scope.territory,data.scope.buyer_scope,year,data.scope.alignment,
    data.release.dataset_id,data.release.fact_delta_version,data.release.financial_publication?.publication_id??'',data.release.financial_publication?.manifest_sha256??'',
    data.sources.sales.table,data.sources.sales.version,data.sources.doh.table,data.sources.doh.checksum,data.sources.pagasa.table,data.sources.pagasa.version,
    data.sources.pagasa.checksum,data.sources.nasa.table,data.sources.nasa.checksum,data.sources.nasa.last_fetched_at,data.checksum,'historical_context_only'])].map(r=>r.map(quote).join(',')).join('\r\n')
}

export function installHistoricalComparisonPanel(root:HTMLElement):()=>void {
  const host=root.querySelector<HTMLElement>('[data-sales-output-panel="external"]')
  if(!host)return()=>{}
  const section=document.createElement('section');section.id='historicalComparisonPanel';section.className='chart-card historical-comparison'
  section.setAttribute('aria-labelledby','historicalContextTitle')
  section.innerHTML=`<style>
  .historical-comparison{min-width:0;display:grid;gap:16px;padding:clamp(14px,2.2vw,28px);overflow-wrap:anywhere}
  .historical-comparison :is(h2,h3,h4,p){margin:0}
  .historical-comparison h2{font-size:clamp(22px,3vw,32px);line-height:1.15}
  .historical-comparison h3{font-size:var(--text-lg,16px)}
  .historical-comparison h4{font-size:var(--text-md,14px)}
  .historical-comparison p{line-height:1.5}
  .historical-comparison .history-header{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:16px}
  .historical-comparison .history-header p{margin-top:6px}
  .historical-comparison .history-controls{display:flex;gap:8px;align-items:end;flex-wrap:wrap}
  .historical-comparison label,.historical-comparison legend{font-size:var(--text-sm,13px);font-weight:600}
  .historical-comparison select{display:block;min-height:38px;padding:6px 10px;margin-top:4px;border:1px solid var(--border);border-radius:8px;background:var(--bg-card);color:var(--text-primary)}
  .historical-comparison .history-note{color:var(--text-secondary);font-size:var(--text-sm,13px)}
  .historical-comparison #historicalContextResult{display:grid;gap:14px}
  .historical-comparison .history-coverage{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0}
  .historical-comparison .history-coverage>div{padding:12px;border:1px solid var(--border);border-radius:10px}
  .historical-comparison .history-coverage dt{font-size:var(--text-sm,13px);font-weight:600}
  .historical-comparison .history-coverage dd{margin:4px 0 0}
  .historical-comparison .history-count{display:block;font-size:var(--text-lg,16px);font-weight:700}
  .historical-comparison .history-takeaway{border-inline-start:3px solid var(--accent,#1e5aa8);padding:10px 14px;background:var(--bg-main,var(--bg-card));border-radius:6px}
  .historical-comparison .history-takeaway p{margin-top:4px}
  .historical-comparison .history-chart-area{min-width:0;padding:clamp(12px,2vw,20px);border:1px solid var(--border);border-radius:12px}
  .historical-comparison .history-plot{margin-top:14px}
  .historical-comparison .history-plot .history-note{margin-top:4px}
  .historical-comparison .history-canvas{height:clamp(160px,21vw,225px);min-width:0;margin-top:6px}
  .historical-comparison .history-rain{border:0;padding:0;margin:14px 0 0;min-width:0}
  .historical-comparison .history-options{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .historical-comparison .history-options label{position:relative;cursor:pointer}
  .historical-comparison .history-options input{position:absolute;width:1px;height:1px;opacity:0}
  .historical-comparison .history-options span{display:block;border:1px solid var(--border);border-radius:8px;padding:7px 10px}
  .historical-comparison .history-options input:checked+span{background:#175b64;color:#fff;border-color:#175b64}
  .historical-comparison :is(button,select,summary):focus-visible,.historical-comparison .history-options input:focus-visible+span{outline:2px solid var(--accent,#1e5aa8);outline-offset:2px}
  .historical-comparison .history-table-wrap{overflow:auto;max-height:440px;max-width:100%;margin-top:10px}
  .historical-comparison table{white-space:nowrap;font-size:12px;width:100%}
  .historical-comparison details{border:1px solid var(--border);border-radius:10px;padding:12px}
  .historical-comparison summary{cursor:pointer;font-weight:650}
  .historical-comparison details p,.historical-comparison details button{margin-top:8px}
  .historical-comparison .history-status{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
  .historical-comparison [hidden]{display:none!important}
  @media(max-width:620px){.historical-comparison .history-coverage{grid-template-columns:1fr}}
  </style>
  <header class="history-header">
    <div><h2 id="historicalContextTitle">Disease &amp; weather</h2>
    <p>Review past dengue reports and rainfall in Quezon for seasonal planning.</p>
    <p id="historicalContextScope" class="history-note">Quezon pilot · All buyer groups · Jan 2017–Dec 2025</p></div>
    <div class="history-controls"><label>Study period<select id="historicalContextYear"><option value="all">2017–2025</option>${Array.from({length:9},(_,i)=>'<option>'+String(2017+i)+'</option>').join('')}</select></label>
    <button type="button" class="btn btn-secondary" id="historicalContextExport" disabled>Export comparison CSV</button></div>
  </header>
  <div class="history-status" id="historicalContextStatusRow" hidden>
    <p id="historicalContextStatus" class="history-note" role="status"></p>
    <button type="button" class="btn btn-secondary" id="historicalContextRetry" hidden>Retry loading sources</button>
  </div>
  <div id="historicalContextResult" hidden>
    <dl class="history-coverage" id="historicalContextCoverage" aria-label="Records available in the selected period"></dl>
    <section class="history-takeaway" aria-labelledby="historicalTakeawayTitle">
      <h3 id="historicalTakeawayTitle">What can we compare?</h3>
      <div id="historicalContextFinding" aria-live="polite">
        <p id="historicalContextSummary"></p>
        <p id="historicalContextPeak"></p>
      </div>
    </section>
    <section class="history-chart-area" aria-labelledby="historicalChartsTitle">
      <h3 id="historicalChartsTitle">Dengue and rainfall over time</h3>
      <p class="history-note">The charts share a calendar. Each source has its own scale, and gaps mark missing records.</p>
      <div id="historicalContextCharts"></div>
      <fieldset class="history-rain"><legend>Rainfall source</legend><div class="history-options">${rainfallOptions.map(({key,label},index)=>
        '<label><input type="radio" name="historicalRainfallSource" value="'+key+'"'+(index===0?' checked':'')+'><span>'+label+'</span></label>').join('')}</div></fieldset>
      <div id="historicalRainfallChart"></div>
    </section>
    <details id="historicalSalesTrend" hidden><summary>Recorded net sales trend</summary><div id="historicalSalesChart"></div></details>
    <details><summary>Exact monthly values</summary><p id="historicalRainfallPeak" class="history-note" hidden></p><div class="history-table-wrap" role="region" aria-label="Scrollable monthly values" tabindex="0"><table class="product-table" id="historicalContextTable" aria-label="Historical sales disease and weather values"></table></div></details>
    <details><summary>Sources, coverage &amp; limitations</summary><p class="history-note">Topbar filters do not change this pilot. The CSV includes all sources for the selected period.</p><p id="historicalContextNotes"></p><div id="historicalContextSources"></div><button type="button" class="btn btn-secondary" id="historicalContextReload">Reload sources</button></details>
    <p class="history-note">Use the historical patterns to guide seasonal stock review. These records do not establish cause or predict sales.</p>
  </div>`
  host.append(section)
  const element=<T extends HTMLElement>(id:string)=>section.querySelector<T>('#'+id)!
  const select=element<HTMLSelectElement>('historicalContextYear'),exportButton=element<HTMLButtonElement>('historicalContextExport')
  const charts:Chart[]=[]
  const rainfall=section.querySelector<HTMLFieldSetElement>('.history-rain')!
  const salesTrend=element<HTMLDetailsElement>('historicalSalesTrend')
  const rainfallPeak=element('historicalRainfallPeak')
  const statusRow=element('historicalContextStatusRow')
  const status=element('historicalContextStatus')
  const reloadButton=element<HTMLButtonElement>('historicalContextReload')
  const retryButton=element<HTMLButtonElement>('historicalContextRetry')
  let disposed=false,sequence=0,data:HistoricalComparison|null=null
  const clearPlots=()=>{
    charts.splice(0).forEach(chart=>chart.destroy())
    for(const id of ['historicalContextCharts','historicalRainfallChart','historicalSalesChart']) element(id).replaceChildren()
  }
  const clear=()=>{
    clearPlots()
    for(const id of ['historicalContextCoverage','historicalContextTable','historicalContextSources']) element(id).replaceChildren()
    for(const id of ['historicalContextSummary','historicalContextPeak','historicalContextNotes','historicalRainfallPeak']) element(id).textContent=''
    element('historicalContextResult').hidden=true
    exportButton.disabled=true
  }
  const formatted=(value:number|null,money=false)=>value==null?'Unavailable':(money?'₱':'')+value.toLocaleString('en-PH',{minimumFractionDigits:money?2:0,maximumFractionDigits:2})
  const selectedRows = () => data?.rows.filter(row=>select.value==='all'||row.period.startsWith(select.value+'-')) ?? []
  const peakRow = (rows:Row[],key:Key) => rows.reduce<Row|null>((peak,row) =>
    row[key]!==null && (!peak || row[key]!>peak[key]!) ? row : peak,null)

  function plot(container:HTMLElement,metric:Metric,rows:Row[],heading:string,detail:string) {
    const card=document.createElement('section')
    card.className='history-plot'
    card.setAttribute('aria-label',metric.label)
    const title=document.createElement('h4')
    title.textContent=heading
    const note=document.createElement('p')
    note.className='history-note'
    note.textContent=detail
    card.append(title,note)
    container.append(card)
    const values=rows.map(row=>row[metric.key])
    if(!values.some(value=>value!==null))return
    const wrap=document.createElement('div')
    wrap.className='history-canvas'
    const canvas=document.createElement('canvas')
    canvas.id='historicalChart-'+metric.key
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label',metric.label+' by month in '+metric.unit+'. Exact monthly values are below.')
    wrap.append(canvas)
    card.append(wrap)
    charts.push(new Chart(canvas,{
      type:'line',
      data:{labels:rows.map(row=>monthLabel(row.period)),datasets:[{
        label:metric.label,data:values,borderColor:metric.color,backgroundColor:metric.color,borderWidth:2,spanGaps:false,
        pointRadius:({dataIndex})=>rows.length<=12||values[dataIndex-1]==null&&values[dataIndex+1]==null?2:0,
      }]},
      options:{responsive:true,maintainAspectRatio:false,animation:false,
        plugins:{legend:{display:false},tooltip:{callbacks:{label:context=>formatted(context.parsed.y,metric.key==='sales')+(metric.key==='sales'?'':' '+metric.unit)}}},
        scales:{x:{ticks:{maxTicksLimit:6,maxRotation:0}},y:{afterFit:scale=>{scale.width=70},
          title:{display:true,text:metric.unit},ticks:{callback:value=>Number(value).toLocaleString('en-PH',{notation:'compact',maximumFractionDigits:1})}}},
      },
    }))
  }

  function renderComparison(rows:Row[]) {
    clearPlots()
    const source=rainfall.querySelector<HTMLInputElement>('input:checked')?.value
    const rain=rainfallOptions.find(option=>option.key===source)??rainfallOptions[0]
    const key:RainfallKey=rain.key
    const rainMetric=metrics.find(metric=>metric.key===key)!
    const coverage=element('historicalContextCoverage')
    coverage.replaceChildren()
    const salesCount=rows.filter(row=>row.sales!==null).length
    const diseaseCount=rows.filter(row=>row.disease!==null).length
    const rainCount=rows.filter(row=>row[key]!==null).length
    for(const [label,count,source] of [
      ['Dengue reports',diseaseCount,'DOH surveillance'],
      [rain.label+' rainfall',rainCount,rain.source],
    ] as const) {
      const cell=document.createElement('div')
      const title=document.createElement('dt')
      const values=document.createElement('dd')
      const total=document.createElement('strong')
      const note=document.createElement('span')
      title.textContent=label
      total.className='history-count'
      total.textContent=count?`${count} of ${rows.length} months`:'Unavailable'
      note.className='history-note'
      note.textContent=count?source:`0 of ${rows.length} months · ${source}`
      values.append(total,note)
      cell.append(title,values)
      coverage.append(cell)
    }
    const matched=rows.filter(row=>row.disease!==null&&row[key]!==null)
    const triple=matched.filter(row=>row.sales!==null).length
    const pairText=matched.length===1?'1 month has':matched.length+' months have'
    const tripleText=triple===1?'1 month also has':triple+' months also have'
    const rainfallRecord=rain.label+(key==='nasa'?' rainfall estimates':' rainfall readings')
    const salesContext=salesCount===0
      ? 'The Quezon pilot has no recorded net sales for this period.'
      : triple===0
        ? 'A three-way comparison is unavailable because sales do not overlap with both sources in any month.'
        : `${tripleText} recorded net sales. Compare all three only in those months.`
    element('historicalContextSummary').textContent=`${pairText} both dengue reports and ${rainfallRecord}. ${salesContext}`
    const denguePeak=peakRow(rows,'disease')
    const rainPeak=peakRow(rows,key)
    rainfallPeak.hidden=rainPeak===null
    rainfallPeak.textContent=rainPeak
      ? `${rain.label} · Highest monthly rainfall ${key==='nasa'?'estimate':'reading'} in this selection was ${formatted(rainPeak[key])} mm in ${monthLabel(rainPeak.period)}.`
      : ''
    element('historicalContextPeak').textContent=denguePeak
      ? `In ${monthLabel(denguePeak.period)}, the highest reported dengue count was ${formatted(denguePeak.disease)} cases. `
        +(denguePeak[key]===null?`Rainfall from ${rain.label} is unavailable for that month.`
          :`That month had ${formatted(denguePeak[key])} mm of rainfall from ${rain.label}${key==='nasa'?' (estimate)':''}.`)
      : 'Dengue reports are unavailable for this period.'
    plot(element('historicalContextCharts'),metrics[1],rows,'Reported dengue cases',
      diseaseCount?'DOH surveillance · reported cases per month':'No observations from this source in the selected period.')
    plot(element('historicalRainfallChart'),rainMetric,rows,'Monthly rainfall',
      rainPeak?`${rain.source} · Millimetres per month`
        :'No observations from this source in the selected period.')
    salesTrend.hidden=salesCount===0
    if(salesCount)plot(element('historicalSalesChart'),metrics[0],rows,'Monthly net sales','Quezon · Recorded net sales in pesos')
    if(salesCount&&salesTrend.open)resizePlots()
  }

  const resizePlots=()=>charts.forEach(chart=>chart.resize())
  function render() {
    clear();if(!data)return
    const rows=selectedRows()
    element('historicalContextResult').hidden=false
    status.textContent=''
    statusRow.hidden=true
    element('historicalContextScope').textContent=`Quezon pilot · All buyer groups · ${monthLabel(rows[0].period)}–${monthLabel(rows.at(-1)!.period)}`
    element('historicalContextNotes').textContent=data.interpretation+' '+data.limitations.join(' ')
    renderComparison(rows)
    const table=element<HTMLTableElement>('historicalContextTable'),head=table.createTHead().insertRow()
    for(const label of ['Month',...metrics.map(m=>m.label+' ('+m.unit+')')]){const th=document.createElement('th');th.scope='col';th.textContent=label;head.append(th)}
    const body=table.createTBody()
    for(const row of rows){const tr=body.insertRow();tr.insertCell().textContent=row.period;for(const m of metrics)tr.insertCell().textContent=formatted(row[m.key],m.key==='sales')}
    const sources=element('historicalContextSources')
    for(const metric of metrics){const coverage=data.coverage.find(c=>c.key===metric.key);const p=document.createElement('p');p.textContent=metric.label+': '+(coverage?.first_period??'Unavailable')+' to '+(coverage?.last_period??'Unavailable')+' · '+(coverage?.observed_months??0)+'/108 observed study months.';sources.append(p)}
    const identity=document.createElement('p');identity.textContent='Sales dataset '+data.release.dataset_id+' · source fact '+data.release.fact_delta_version+' · financial release '+(data.release.financial_publication?.publication_id??'candidate')+'. PAGASA version '+data.sources.pagasa.version+'. Context checksum '+data.checksum+'. NASA last fetched '+(data.sources.nasa.last_fetched_at??'Unavailable')+'.';sources.append(identity)
    exportButton.disabled=false
  }
  let loadController: AbortController | null = null
  async function refresh(){
    if(disposed)return
    loadController?.abort();loadController=new AbortController()
    const request=++sequence;data=null;clear()
    retryButton.hidden=true
    statusRow.hidden=false
    status.textContent='Loading historical sources from Databricks…'
    try{
      const value=await getJson<HistoricalComparison>('/api/sales/historical-context',{signal:loadController.signal})
      if(disposed||request!==sequence)return
      if(value.scope?.territory!=='Quezon'||value.scope.buyer_scope!=='All'||value.scope.start!=='2017-01'||value.scope.end!=='2025-12'||value.scope.alignment!=='same_calendar_month'||value.rows?.length!==108||!value.sources||!value.release)throw new Error('Invalid historical contract')
      const expected=Array.from({length:108},(_,i)=>(2017+Math.floor(i/12))+'-'+String(i%12+1).padStart(2,'0'))
      if(value.rows.some((row,i)=>row.period!==expected[i]||metrics.some(m=>row[m.key]!==null&&(typeof row[m.key]!=='number'||!Number.isFinite(row[m.key])))))throw new Error('Invalid historical values')
      data=value;render()
    }catch{
      if(disposed||request!==sequence)return
      data=null;clear()
      status.textContent='Historical comparison unavailable from Databricks.'
      retryButton.hidden=false
    }
  }
  const onYear=()=>render(),onReload=()=>{void refresh()},onTab=(event:Event)=>{if((event as CustomEvent).detail?.name!=='external')return;if(data)resizePlots();else void refresh()}
  const onRainfall=()=>{if(data)renderComparison(selectedRows())}
  const onSalesToggle=()=>{if(salesTrend.open)resizePlots()}
  const onExport=()=>{if(!data)return;const url=URL.createObjectURL(new Blob([historicalComparisonCsv(data,select.value)],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='medshield-historical-Quezon-'+select.value+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  select.addEventListener('change',onYear);exportButton.addEventListener('click',onExport);reloadButton.addEventListener('click',onReload)
  retryButton.addEventListener('click',onReload)
  rainfall.addEventListener('change',onRainfall)
  salesTrend.addEventListener('toggle',onSalesToggle)
  root.addEventListener('medshield:sales-output-change',onTab)
  return()=>{disposed=true;loadController?.abort();++sequence;clear();select.removeEventListener('change',onYear);exportButton.removeEventListener('click',onExport);reloadButton.removeEventListener('click',onReload);retryButton.removeEventListener('click',onReload);rainfall.removeEventListener('change',onRainfall);salesTrend.removeEventListener('toggle',onSalesToggle);root.removeEventListener('medshield:sales-output-change',onTab);section.remove()}
}
