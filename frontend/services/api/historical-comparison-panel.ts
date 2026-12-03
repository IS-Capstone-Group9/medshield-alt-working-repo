import Chart from 'chart.js/auto'
import {getJson} from './api-client'

const metrics=[
  {key:'sales',label:'Recorded Quezon net sales',unit:'PHP',color:'#335f78'},
  {key:'disease',label:'DOH Dengue surveillance cases',unit:'reported cases',color:'#b45309'},
  {key:'tayabas',label:'PAGASA Tayabas station rainfall',unit:'mm',color:'#0e7490'},
  {key:'alabat',label:'PAGASA Alabat station rainfall',unit:'mm',color:'#6d6990'},
  {key:'nasa',label:'NASA POWER rainfall proxy',unit:'mm',color:'#4d7c0f'},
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
  .historical-comparison{min-width:0;display:flex;flex-direction:column;padding:0!important;border-radius:var(--ms-card-radius,12px);border:1px solid var(--ms-card-border,#d5dee9);background:var(--ms-card-bg,#fff);overflow:hidden;overflow-wrap:anywhere;box-shadow:0 2px 6px rgba(15,42,68,.045)}
  .historical-comparison :is(h2,h3,h4,p){margin:0}
  .historical-comparison p{line-height:1.48}
  .historical-comparison .history-header{background:var(--ms-navy,#0f2a44);color:#fff;padding:16px 22px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px}
  .historical-comparison .history-header h2{font-size:16.5px;font-weight:700;letter-spacing:-.01em;line-height:1.25;color:#fff}
  .historical-comparison .history-header-sub{margin-top:3px;font-size:12.5px;color:#d5e4ef}
  .historical-comparison .history-controls{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .historical-comparison .history-period-wrap{display:inline-flex;align-items:center;gap:8px;padding:4px 10px;border-radius:8px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);font-size:12px;font-weight:500;color:#b8cfe3}
  .historical-comparison .history-period-wrap select{min-height:28px;border:0;background:transparent;color:#fff;font-size:12.5px;font-weight:600;padding:2px 4px;cursor:pointer}
  .historical-comparison .history-period-wrap select option{color:#0f1f30;background:#fff}
  .historical-comparison #historicalContextExport{min-height:36px;padding:7px 13px;border-radius:8px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);color:#fff;font-size:12.5px;font-weight:600;cursor:pointer}
  .historical-comparison #historicalContextExport:hover:not(:disabled){background:rgba(255,255,255,.22)}
  .historical-comparison #historicalContextExport:disabled{opacity:.5;cursor:not-allowed}
  .historical-comparison .history-body{padding:20px 22px 18px;display:flex;flex-direction:column;gap:16px}
  .historical-comparison .history-note{color:#607387;font-size:12.5px}
  .historical-comparison #historicalContextResult{display:flex;flex-direction:column;gap:16px}
  .historical-comparison .history-kpi-grid{display:grid;grid-template-columns:2fr 1fr;border:1px solid #e6edf4;border-radius:10px;background:#fff;overflow:hidden}
  .historical-comparison .history-coverage{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:0}
  .historical-comparison .history-coverage>div,.historical-comparison .history-peak-tile{padding:15px 18px;display:flex;flex-direction:column;gap:6px;min-width:0}
  .historical-comparison .history-coverage>div+div,.historical-comparison .history-peak-tile{border-left:1px solid #e6edf4}
  .historical-comparison .history-kpi-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .historical-comparison .history-coverage dt,.historical-comparison .history-peak-label{font-size:12px;font-weight:650;color:#607387}
  .historical-comparison .history-coverage dd{margin:0;display:flex;flex-direction:column;gap:4px}
  .historical-comparison .history-count{display:block;font-size:24px;font-weight:750;color:#0f1f30;letter-spacing:-.02em;line-height:1.15;font-variant-numeric:tabular-nums}
  .historical-comparison .history-pill{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:650;white-space:nowrap}
  .historical-comparison .history-pill-slate{background:#f1f5f9;color:#334155;border:1px solid #cbd5e1}
  .historical-comparison .history-pill-amber{background:#fffbeb;color:#b45309;border:1px solid #fde68a}
  .historical-comparison .history-chart-area{min-width:0;padding:18px 20px;border:1px solid #e6edf4;border-radius:10px;background:#fff;display:flex;flex-direction:column;gap:16px}
  .historical-comparison .history-sync-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid #e6edf4}
  .historical-comparison .history-sync-head h3{font-size:15px;font-weight:700;color:#0f1f30}
  .historical-comparison .history-rain{border:0;padding:0;margin:0;display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}
  .historical-comparison .history-rain legend{float:left;font-size:12px;font-weight:600;color:#607387;margin:0}
  .historical-comparison .history-options{display:inline-flex;flex-wrap:wrap;gap:3px;background:#f1f5f9;border:1px solid #d5dee9;border-radius:8px;padding:3px}
  .historical-comparison .history-options label{position:relative;cursor:pointer;margin:0}
  .historical-comparison .history-options input{position:absolute;width:1px;height:1px;opacity:0}
  .historical-comparison .history-options span{display:block;border-radius:6px;padding:5px 11px;font-size:12px;font-weight:600;color:#33485e;transition:background .15s,color .15s}
  .historical-comparison .history-options input:checked+span{background:#0e7490;color:#fff;box-shadow:0 1px 2px rgba(14,116,144,.25)}
  .historical-comparison .history-plot{min-width:0}
  .historical-comparison #historicalRainfallChart{padding-top:14px;border-top:1px dashed #e6edf4}
  .historical-comparison .history-plot-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px}
  .historical-comparison .history-plot h4{font-size:13.5px;font-weight:700;color:#0f1f30}
  .historical-comparison .history-canvas{height:clamp(165px,20vw,210px);min-width:0;margin-top:6px}
  .historical-comparison .history-disclosures{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .historical-comparison details{border:1px solid #d5dee9;border-radius:9px;padding:11px 14px;background:#f8fafc}
  .historical-comparison summary{cursor:pointer;font-size:13px;font-weight:650;color:#0f2a44}
  .historical-comparison details p,.historical-comparison details button{margin-top:8px}
  .historical-comparison .history-table-wrap{overflow:auto;max-height:420px;max-width:100%;margin-top:10px}
  .historical-comparison table{white-space:nowrap;font-size:12px;width:100%}
  .historical-comparison .history-status{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
  .historical-comparison .history-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #e6edf4;font-size:12px;color:#607387}
  .historical-comparison :is(button,select,summary):focus-visible,.historical-comparison .history-options input:focus-visible+span{outline:2px solid #2563eb;outline-offset:2px}
  .historical-comparison [hidden]{display:none!important}
  @media(max-width:820px){
    .historical-comparison .history-kpi-grid,.historical-comparison .history-coverage,.historical-comparison .history-disclosures{grid-template-columns:1fr}
    .historical-comparison .history-coverage>div+div,.historical-comparison .history-peak-tile{border-left:0;border-top:1px solid #e6edf4}
    .historical-comparison .history-header,.historical-comparison .history-body{padding:14px 16px}
  }
  </style>
  <header class="history-header">
    <div>
      <h2 id="historicalContextTitle">Historical Disease &amp; Rainfall Patterns</h2>
      <p class="history-header-sub">Quezon 9-year seasonal reference · Aligns rainy-season cycles with stock planning</p>
    </div>
    <div class="history-controls">
      <label class="history-period-wrap">Study period
        <select id="historicalContextYear"><option value="all">2017–2025</option>${Array.from({length:9},(_,i)=>'<option>'+String(2017+i)+'</option>').join('')}</select>
      </label>
      <button type="button" class="btn btn-secondary" id="historicalContextExport" disabled>Export comparison CSV</button>
    </div>
  </header>
  <div class="history-body">
    <div class="history-status" id="historicalContextStatusRow" hidden>
      <p id="historicalContextStatus" class="history-note" role="status"></p>
      <button type="button" class="btn btn-secondary" id="historicalContextRetry" hidden>Retry loading sources</button>
    </div>
    <div id="historicalContextResult" hidden>
      <div class="history-kpi-grid">
        <dl class="history-coverage" id="historicalContextCoverage" aria-label="Records available in the selected period"></dl>
        <div class="history-peak-tile" aria-live="polite">
          <div class="history-kpi-top">
            <span class="history-peak-label">Highest recorded dengue surge</span>
            <span id="historicalPeakMonth" class="history-pill history-pill-amber" hidden></span>
          </div>
          <strong id="historicalPeakCount" class="history-count">–</strong>
          <p id="historicalContextPeak" class="history-note"></p>
        </div>
      </div>
      <section class="history-chart-area" aria-labelledby="historicalChartsTitle">
        <div class="history-sync-head">
          <div>
            <h3 id="historicalChartsTitle">Dengue &amp; Rainfall Over Time</h3>
            <p class="history-note">Synchronized monthly calendar · Gaps mark months without published records.</p>
          </div>
          <fieldset class="history-rain"><legend>Rainfall source</legend><div class="history-options">${rainfallOptions.map(({key,label},index)=>
            '<label><input type="radio" name="historicalRainfallSource" value="'+key+'"'+(index===0?' checked':'')+'><span>'+label+'</span></label>').join('')}</div></fieldset>
        </div>
        <div id="historicalContextCharts"></div>
        <div id="historicalRainfallChart"></div>
      </section>
      <details id="historicalSalesTrend" hidden><summary>Recorded net sales trend</summary><div id="historicalSalesChart"></div></details>
      <div class="history-disclosures">
        <details>
          <summary>Exact monthly values</summary>
          <p id="historicalRainfallPeak" class="history-note" hidden></p>
          <div class="history-table-wrap" role="region" aria-label="Scrollable monthly values" tabindex="0"><table class="product-table" id="historicalContextTable" aria-label="Historical sales disease and weather values"></table></div>
        </details>
        <details>
          <summary>Sources, coverage &amp; limitations</summary>
          <p id="historicalContextSummary" class="history-note"></p>
          <p class="history-note">Topbar filters do not change this reference study. The CSV includes all sources for the selected period.</p>
          <p id="historicalContextNotes"></p>
          <div id="historicalContextSources"></div>
          <button type="button" class="btn btn-secondary" id="historicalContextReload">Reload sources</button>
        </details>
      </div>
      <div class="history-footer">
        <span>Use recurring multi-year seasonal peaks to time buffer reviews ahead of rainy-season demand.</span>
        <span id="historicalContextScope">Quezon pilot · All buyer groups · Jan 2017–Dec 2025</span>
      </div>
    </div>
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
    element('historicalPeakCount').textContent='–'
    element('historicalPeakMonth').hidden=true
    element('historicalContextResult').hidden=true
    exportButton.disabled=true
  }
  const formatted=(value:number|null,money=false)=>value==null?'Unavailable':(money?'₱':'')+value.toLocaleString('en-PH',{minimumFractionDigits:money?2:0,maximumFractionDigits:2})
  const selectedRows = () => data?.rows.filter(row=>select.value==='all'||row.period.startsWith(select.value+'-')) ?? []
  const peakRow = (rows:Row[],key:Key) => rows.reduce<Row|null>((peak,row) =>
    row[key]!==null && (!peak || row[key]!>peak[key]!) ? row : peak,null)

  function plot(container:HTMLElement,metric:Metric,rows:Row[],heading:string,detail:string,badgeText?:string) {
    const card=document.createElement('section')
    card.className='history-plot'
    card.setAttribute('aria-label',metric.label)
    const head=document.createElement('div')
    head.className='history-plot-head'
    const left=document.createElement('div')
    const title=document.createElement('h4')
    title.textContent=heading
    const note=document.createElement('p')
    note.className='history-note'
    note.textContent=detail
    left.append(title,note)
    head.append(left)
    if(badgeText){
      const badge=document.createElement('span')
      badge.className=metric.key==='disease'?'history-pill history-pill-amber':'history-pill history-pill-slate'
      badge.textContent=badgeText
      head.append(badge)
    }
    card.append(head)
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
    const ctx=canvas.getContext('2d')
    let fillColor:string|CanvasGradient=metric.color
    if(ctx){
      const grad=ctx.createLinearGradient(0,0,0,190)
      const rgb=metric.key==='disease'?'180,83,9':metric.key==='sales'?'51,95,120':'14,116,144'
      grad.addColorStop(0,`rgba(${rgb},0.16)`)
      grad.addColorStop(1,`rgba(${rgb},0.0)`)
      fillColor=grad
    }
    const missingGapPlugin={
      id:'missingGapBand',
      beforeDatasetsDraw(c:Chart){
        const {ctx:g,chartArea:area,scales:{x}}=c
        if(!area||!x)return
        let runStart=-1
        const drawBand=(start:number,end:number)=>{
          if(end-start+1<3)return
          const x1=Math.max(area.left,x.getPixelForValue(start))
          const x2=Math.min(area.right,x.getPixelForValue(end))
          if(x2-x1<14)return
          g.save()
          g.fillStyle='rgba(148,163,184,0.14)'
          g.fillRect(x1,area.top,x2-x1,area.bottom-area.top)
          g.strokeStyle='#cbd5e1'
          g.setLineDash([3,3])
          g.strokeRect(x1,area.top,x2-x1,area.bottom-area.top)
          g.setLineDash([])
          if(x2-x1>=46){
            g.fillStyle='#64748b'
            g.font='600 10px Inter, system-ui, sans-serif'
            g.textAlign='center'
            g.fillText('No report',(x1+x2)/2,(area.top+area.bottom)/2+3)
          }
          g.restore()
        }
        values.forEach((v,i)=>{
          if(v===null){if(runStart===-1)runStart=i}
          else if(runStart!==-1){drawBand(runStart,i-1);runStart=-1}
        })
        if(runStart!==-1)drawBand(runStart,values.length-1)
      },
    }
    charts.push(new Chart(canvas,{
      type:'line',
      plugins:[missingGapPlugin],
      data:{labels:rows.map(row=>monthLabel(row.period)),datasets:[{
        label:metric.label,data:values,borderColor:metric.color,backgroundColor:fillColor,fill:true,borderWidth:2,tension:0.22,spanGaps:false,
        pointRadius:({dataIndex}: {dataIndex: number})=>rows.length<=12||values[dataIndex-1]==null&&values[dataIndex+1]==null?2:0,
      }]},
      options:{responsive:true,maintainAspectRatio:false,animation:false,
        plugins:{legend:{display:false},tooltip:{callbacks:{label:context=>formatted(context.parsed.y,metric.key==='sales')+(metric.key==='sales'?'':' '+metric.unit)}}},
        scales:{x:{grid:{display:false},ticks:{maxTicksLimit:6,maxRotation:0}},y:{afterFit:scale=>{scale.width=70},grid:{color:'#eef2f6'},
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
    const matched=rows.filter(row=>row.disease!==null&&row[key]!==null)
    const diseasePct=rows.length?Math.round((diseaseCount/rows.length)*100):0
    for(const [label,count,sourceLabel,pill] of [
      ['Dengue reports',diseaseCount,'DOH surveillance',`${diseasePct}% complete`],
      [rain.label+' rainfall',rainCount,rain.source,`${matched.length} paired months`],
    ] as const) {
      const cell=document.createElement('div')
      const top=document.createElement('div')
      top.className='history-kpi-top'
      const title=document.createElement('dt')
      title.textContent=label
      const badge=document.createElement('span')
      badge.className='history-pill history-pill-slate'
      badge.textContent=pill
      top.append(title,badge)
      const values=document.createElement('dd')
      const total=document.createElement('strong')
      const note=document.createElement('span')
      total.className='history-count'
      total.textContent=count?`${count} of ${rows.length} months`:'Unavailable'
      note.className='history-note'
      note.textContent=count?sourceLabel:`0 of ${rows.length} months · ${sourceLabel}`
      values.append(total,note)
      cell.append(top,values)
      coverage.append(cell)
    }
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
    const peakCountEl=element('historicalPeakCount')
    const peakMonthEl=element('historicalPeakMonth')
    if(denguePeak){
      peakCountEl.textContent=`${formatted(denguePeak.disease)} cases`
      peakMonthEl.textContent=monthLabel(denguePeak.period)
      peakMonthEl.hidden=false
      element('historicalContextPeak').textContent=
        `In ${monthLabel(denguePeak.period)}, the highest reported dengue count was ${formatted(denguePeak.disease)} cases. `
        +(denguePeak[key]===null?`Rainfall from ${rain.label} is unavailable for that month.`
          :`That month had ${formatted(denguePeak[key])} mm of rainfall from ${rain.label}${key==='nasa'?' (estimate)':''}.`)
    }else{
      peakCountEl.textContent='Unavailable'
      peakMonthEl.hidden=true
      element('historicalContextPeak').textContent='Dengue reports are unavailable for this period.'
    }
    plot(element('historicalContextCharts'),metrics[1],rows,'Reported dengue cases',
      diseaseCount?'DOH surveillance · Reported cases per month':'No observations from this source in the selected period.',
      denguePeak?`Peak: ${formatted(denguePeak.disease)} (${monthLabel(denguePeak.period)})`:undefined)
    plot(element('historicalRainfallChart'),rainMetric,rows,'Monthly rainfall',
      rainPeak?`${rain.source} · Millimetres per month`
        :'No observations from this source in the selected period.',
      rainPeak?`Peak: ${formatted(rainPeak[key])} mm (${monthLabel(rainPeak.period)})`:undefined)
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
