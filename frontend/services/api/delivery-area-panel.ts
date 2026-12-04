import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {areaDisplayName} from './area-names'
import {DELIVERY_AREAS,CAVITE_ROLLUP,areaRows,validDeliveryAreaData,deliveryAreaView,deliveryAreaCsv,deliveryAreaOverview,deliveryAreaCoverageCsv,type DeliveryAreaData} from './delivery-area-model'

const pesos=new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'})
const compactPesos=new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',notation:'compact',maximumFractionDigits:2})
const monthName=new Intl.DateTimeFormat('en-PH',{month:'short',timeZone:'UTC'})
const monthLabel=(month:number)=>monthName.format(Date.UTC(2000,month-1,1))
const money=(v:string|null)=>v===null?'Unavailable':pesos.format(Number(v))
const pct=(v:number|null)=>v===null?'Unavailable':v.toFixed(2)+'%'
export function installDeliveryAreaPanel(root:HTMLElement){
  const host=root.querySelector<HTMLElement>('[data-sales-output-panel="so1"]');if(!host)return()=>{}
  const panel=document.createElement('section');panel.className='chart-card delivery-area-review';panel.setAttribute('aria-label','Delivery area sales comparison')
  panel.innerHTML=`<style>.delivery-area-review{min-width:0;overflow-wrap:anywhere}.delivery-area-review select,.delivery-area-review button{padding:8px;border:1px solid var(--border,#cad2da);border-radius:6px;background:var(--bg-card,#fff);color:inherit;max-width:100%}.delivery-area-review :focus-visible{outline:2px solid #335f78;outline-offset:3px}.delivery-area-review :disabled{opacity:.55}.delivery-area-review .da-header-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.delivery-area-review .da-summary-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px;margin:12px 0 14px}.delivery-area-review .da-stat-card{border:1px solid var(--border,#e2e8f0);border-radius:9px;padding:11px 14px;background:#f8fafc;display:flex;flex-direction:column;gap:3px}.delivery-area-review .da-stat-head{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700;color:#526477}.delivery-area-review .da-swatch{width:10px;height:10px;border-radius:2px;flex-shrink:0}.delivery-area-review .da-stat-val{font-size:19px;font-weight:800;color:#0f2a44;font-variant-numeric:tabular-nums;line-height:1.2}.delivery-area-review .da-stat-sub{font-size:12px;color:#64748b;line-height:1.35}.delivery-area-review .area-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.delivery-area-review .area-kpis article{padding:14px;border:1px solid var(--border,#cad2da);border-radius:6px}.delivery-area-review dl{display:grid;grid-template-columns:1fr 1fr;gap:8px}.delivery-area-review dd{margin:0}.delivery-area-review .area-scroll{overflow-x:auto}.delivery-area-review th,.delivery-area-review td{padding:10px;white-space:nowrap;text-align:left}.delivery-area-review .area-chart{height:320px;position:relative}.delivery-area-review .territory-status{margin:8px 0 4px}.delivery-area-review .territory-status p{margin:0;font-size:12.5px;color:#526477}.delivery-area-review p{line-height:1.6}html[data-theme="dark"] .delivery-area-review .da-stat-card{background:#14283b;border-color:#223848}html[data-theme="dark"] .delivery-area-review .da-stat-val{color:#edf6fb}html[data-theme="dark"] .delivery-area-review .da-stat-head,html[data-theme="dark"] .delivery-area-review .da-stat-sub{color:#bdd1dc}@media(max-width:600px){.delivery-area-review .area-kpis{grid-template-columns:1fr}.delivery-area-review .area-chart{height:260px}}</style>
    <div class="territory-card-heading"><div><h2>Compare delivery areas</h2><p id="deliveryAreaSelection">Recorded net sales · All buyers</p></div><div class="da-header-actions"><button id="deliveryAreaReload" class="btn btn-secondary" type="button">Reload areas</button><button id="deliveryAreaExport" class="btn btn-secondary" type="button" disabled>Export area monthly CSV</button></div></div>
    <div class="territory-filter-grid" role="group" aria-label="Delivery area filters">
      <label>Delivery area <select id="deliveryArea" disabled></select></label>
      <label>Compare with <select id="deliveryAreaPeer" disabled></select></label>
      <label>Sales period <select id="deliveryAreaPeriod" disabled><option value="ytd">Year to date</option><option value="month">Single month</option><option value="range">Month range</option><option value="history">Full history</option></select></label>
      <label>Sales year <select id="deliveryAreaYear" disabled></select></label>
      <label>Comparison year <select id="deliveryAreaBase" disabled></select></label>
      <label id="deliveryAreaStartField" hidden>From month <select id="deliveryAreaStart" disabled></select></label>
      <label id="deliveryAreaEndField"><span id="deliveryAreaEndLabel">Through month</span> <select id="deliveryAreaEnd" disabled></select></label>
    </div>
    <div class="territory-status"><p id="deliveryAreaStatus" role="status">Open Territory baseline to load delivery areas.</p></div>
    <div id="deliveryAreaChartWrap" hidden>
      <div id="deliveryAreaSummaryStrip" class="da-summary-strip" aria-label="Delivery area comparison totals"></div>
      <section class="territory-change-section" id="deliveryAreaChangeSection">
        <h3>How did sales change?</h3>
        <p id="deliveryAreaTakeaway"></p>
        <dl id="deliveryAreaChanges" class="territory-changes"></dl>
      </section>
      <section class="territory-area-chart">
        <h3 id="deliveryAreaChartTitle">Monthly net sales</h3><p id="deliveryAreaChartPeriod"></p>
        <div class="area-chart"><canvas id="deliveryAreaChart" role="img" aria-label="Recorded delivery area net sales in pesos. Gaps are unavailable."></canvas></div>
        <p id="deliveryAreaChartNote"></p>
      </section>
    </div>
    <details><summary>Sales, profit, margin and exact comparison months</summary><p id="deliveryAreaBasis"></p><p id="deliveryAreaBasisMonths"></p><div id="deliveryAreaKpis" class="area-kpis"></div><div class="area-scroll"><table id="deliveryAreaTable" aria-label="Common-period delivery area comparison"></table></div></details>
    <details id="deliveryAreaCoverageDetails"><summary>Coverage across all delivery areas</summary><p>Coverage shows available sales records. Cavite province combines Cavite and Lower Cavite.</p><p id="deliveryAreaOverviewStatus" role="status">Coverage unavailable until source validation completes.</p><button id="deliveryAreaCoverageExport" type="button" disabled>Export all-area coverage CSV</button><div class="area-scroll"><table id="deliveryAreaOverview" aria-label="All nine supported delivery areas and analysis availability"></table></div></details>
    <details><summary>Monthly observations and coverage</summary><div class="area-scroll"><table id="deliveryAreaMonths" aria-label="Delivery area monthly observations"></table></div></details>
    <details><summary>Historical patterns and methods</summary><p>This historical analysis needs 36 continuous months. It leaves gaps blank. Pattern measures use the full fitted window.</p><button id="deliveryAreaStlLoad" type="button" disabled>Load area STL</button><button id="deliveryAreaStlExport" type="button" disabled>Export selected area STL</button><p id="deliveryAreaStl" role="status">Load area sales first. Regional STL remains a separate experiment.</p><div class="area-scroll"><table id="deliveryAreaStlTable" aria-label="Full-window area STL strengths"></table></div><div class="area-scroll"><table id="deliveryAreaStlPoints" aria-label="Selected area STL components"></table></div></details>
    <details><summary>Source and excluded labels</summary><p>Only confirmed delivery labels count toward an area. Sales are measured in pesos.</p><p id="deliveryAreaSource"></p><p id="deliveryAreaExcluded"></p></details>`
  host.prepend(panel)
  for(const wrapper of panel.querySelectorAll<HTMLElement>('.area-scroll')){
    wrapper.tabIndex=0;wrapper.setAttribute('role','region')
    wrapper.setAttribute('aria-label',wrapper.querySelector('table')?.getAttribute('aria-label')??'Delivery area table')
  }
  const el=<T extends HTMLElement>(id:string)=>panel.querySelector<T>('#deliveryArea'+id)!
  const area=el<HTMLSelectElement>(''),peer=el<HTMLSelectElement>('Peer'),year=el<HTMLSelectElement>('Year'),base=el<HTMLSelectElement>('Base'),end=el<HTMLSelectElement>('End'),download=el<HTMLButtonElement>('Export')
  const period=el<HTMLSelectElement>('Period'),start=el<HTMLSelectElement>('Start'),reload=el<HTMLButtonElement>('Reload')
  for(const select of [area,peer])for(const label of [...DELIVERY_AREAS,CAVITE_ROLLUP])select.add(new Option(label===CAVITE_ROLLUP?'Cavite province (Cavite + Lower Cavite)':areaDisplayName(label),label))
  area.value='QUEZON';peer.value='BATANGAS'
  for(const select of [start,end])for(let m=1;m<=12;m++)select.add(new Option(monthLabel(m),String(m)))
  type StlPoint={period:string;observed_net_sales_php:string;trend_php:number;seasonal_php:number;residual_php:number;segment_start:string;segment_end:string}
  type AreaStl={status:string;source:DeliveryAreaData['regional']['source'];artifact_sha256:string;candidate_table:string;candidate_version:number;series:Array<{area:string;maximum_contiguous_months:number;components:StlPoint[];fitted_segments:Array<{start:string;end:string;months:number;trend_strength:number|null;seasonal_strength:number|null}>}>}
  let data:DeliveryAreaData|null=null,chart:Chart|null=null,disposed=false,sequence=0,controller:AbortController|null=null,loaded=false,stl:AreaStl|null=null,stlController:AbortController|null=null,stlSequence=0
  const controls=[area,peer,period,year,base,start,end,download,el<HTMLButtonElement>('CoverageExport')]
  const table=(target:HTMLTableElement,headers:string[],rows:unknown[][])=>{target.replaceChildren();const head=target.createTHead().insertRow();for(const label of headers){const th=document.createElement('th');th.scope='col';th.textContent=label;head.append(th)}for(const row of rows){const tr=(target.tBodies[0]??target.createTBody()).insertRow();for(const value of row)tr.insertCell().textContent=String(value??'Unavailable')}}
  const clear=()=>{data=null;chart?.destroy();chart=null;stl=null;stlController?.abort();++stlSequence;el<HTMLButtonElement>('StlLoad').disabled=true;el<HTMLButtonElement>('StlExport').disabled=true;el('StlTable').replaceChildren();el('StlPoints').replaceChildren();el('Stl').textContent='Area STL unavailable until current source is revalidated.';el('ChartWrap').hidden=true;el('Selection').textContent='Recorded net sales · All buyers';for(const id of ['Basis','BasisMonths','Kpis','Table','Months','Source','Excluded','Overview'])el(id).replaceChildren();el('OverviewStatus').textContent='Coverage unavailable until source validation completes.';controls.forEach(c=>c.disabled=true)}
  const viewYear=()=>period.value==='history'?'history':year.value
  const fromMonth=()=>period.value==='month'?Number(end.value):period.value==='range'?Number(start.value):1
  const view=()=>deliveryAreaView(data!,[...new Set([area.value,peer.value])],viewYear(),base.value,Number(end.value),fromMonth())
  const commonPeriods=()=>{
    if(!data)return [] as string[]
    const selected=[...new Set([area.value,peer.value])]
    const sets=selected.map(name=>new Set(areaRows(data!,name).filter(r=>r.net_sales_php!==null).map(r=>r.period)))
    if(!sets.length)return [] as string[]
    return [...sets[0]].filter(p=>sets.every(s=>s.has(p))).sort()
  }
  const syncPeriodFilters=(yearSelected=false)=>{
    if(!data)return
    if((area.value===CAVITE_ROLLUP&&['CAVITE','LOWER CAVITE'].includes(peer.value))||(peer.value===CAVITE_ROLLUP&&['CAVITE','LOWER CAVITE'].includes(area.value)))peer.value=area.value
    const periods=commonPeriods()
    const years=[...new Set(periods.map(p=>p.slice(0,4)))].sort()
    const prevYear=year.value,prevBase=base.value,prevStart=start.value,prevEnd=end.value
    year.replaceChildren(...(years.length?years.map(y=>new Option(y,y)):[new Option('Unavailable','')]))
    year.value=years.includes(prevYear)?prevYear:years.at(-1)??''
    const yearChanged=yearSelected||year.value!==prevYear
    const baseYears=years.filter(y=>y!==year.value)
    base.replaceChildren(...(baseYears.length?baseYears.map(y=>new Option(y,y)):[new Option('Unavailable','')]))
    const yearMonths=year.value?periods.filter(p=>p.startsWith(year.value+'-')).map(p=>Number(p.slice(5))).sort((a,b)=>a-b):[]
    const bestBase=baseYears.filter(y=>y<year.value&&yearMonths.some(m=>periods.includes(`${y}-${String(m).padStart(2,'0')}`))).at(-1)
      ??baseYears.filter(y=>y<year.value).at(-1)??baseYears[0]??''
    base.value=!yearChanged&&baseYears.includes(prevBase)?prevBase:bestBase
    for(const select of [start,end]){
      select.replaceChildren(...(yearMonths.length?yearMonths.map(m=>new Option(monthLabel(m),String(m))):[new Option('Unavailable','')]))
    }
    const monthStrings=yearMonths.map(String)
    start.value=!yearChanged&&monthStrings.includes(prevStart)?prevStart:monthStrings[0]??''
    end.value=!yearChanged&&monthStrings.includes(prevEnd)?prevEnd:monthStrings.at(-1)??''
    if(period.value==='range'&&Number(start.value)>Number(end.value))start.value=end.value
  }
  const selectedStl=()=>stl?.series.filter(s=>[area.value,peer.value].includes(s.area))??[]
  const selectedPoints=()=>selectedStl().flatMap(s=>s.components.filter(p=>viewYear()==='history'||p.period.startsWith(year.value+'-')&&Number(p.period.slice(5))>=fromMonth()&&Number(p.period.slice(5))<=Number(end.value)).map(p=>({area:s.area,...p})))
  const renderStl=()=>{
    el<HTMLButtonElement>('StlExport').disabled=!selectedPoints().length
    if(!stl)return
    table(el<HTMLTableElement>('StlTable'),['Area','Full fitted window','Months','Trend strength','Seasonal strength'],selectedStl().flatMap(s=>s.fitted_segments.length?s.fitted_segments.map(f=>[areaDisplayName(s.area),f.start+' – '+f.end,f.months,f.trend_strength?.toFixed(4)??'Unavailable',f.seasonal_strength?.toFixed(4)??'Unavailable']):[[areaDisplayName(s.area),'Unavailable: maximum continuous history '+s.maximum_contiguous_months+' months','—','Unavailable','Unavailable']]))
    table(el<HTMLTableElement>('StlPoints'),['Area','Month','Recorded net','Trend','Seasonal','Residual','Full fitted window'],selectedPoints().map(p=>[areaDisplayName(p.area),p.period,money(p.observed_net_sales_php),money(String(p.trend_php)),money(String(p.seasonal_php)),money(String(p.residual_php)),p.segment_start+' – '+p.segment_end]))
    el('Stl').textContent=`${selectedPoints().length} fitted components in selected display period. No components are substituted for unfitted areas/years. Warehouse candidate ${stl.candidate_table} @ ${stl.candidate_version}; artifact ${stl.artifact_sha256}. Forecast/publication approval remains false.`
  }
  const render=()=>{
    if(!data)return
    // A rollup replaces its members; never present duplicate populations as additive areas.
    if((area.value===CAVITE_ROLLUP&&['CAVITE','LOWER CAVITE'].includes(peer.value))||(peer.value===CAVITE_ROLLUP&&['CAVITE','LOWER CAVITE'].includes(area.value)))peer.value=area.value
    const history=period.value==='history'
    if(!history&&(!year.value||!end.value)){
      year.disabled=base.disabled=start.disabled=end.disabled=download.disabled=true
      year.closest('label')!.hidden=base.closest('label')!.hidden=el('EndField').hidden=false
      el('StartField').hidden=period.value!=='range'
      chart?.destroy();chart=null;el('ChartWrap').hidden=true
      el('Status').textContent='0 months with sales records in every selected area.'
      el('Takeaway').textContent='No overlapping recorded years across the selected areas.'
      el('Changes').replaceChildren()
      return
    }
    download.disabled=false
    const v=view(),single=v.calendar.length===1,range=period.value==='range'
    year.disabled=end.disabled=history
    base.disabled=history||!base.value
    year.closest('label')!.hidden=base.closest('label')!.hidden=el('EndField').hidden=history
    start.disabled=el('StartField').hidden=!range
    el('EndLabel').textContent=period.value==='month'?'Month':range?'To month':'Through month'
    const months=v.startMonth===v.endMonth?monthLabel(v.endMonth):monthLabel(v.startMonth)+'–'+monthLabel(v.endMonth)
    const scope=history?'Full recorded history':months+' '+v.year
    const shown=(v:string)=>v===CAVITE_ROLLUP?'Cavite province':areaDisplayName(v)
    const selection=area.value===peer.value?shown(area.value):shown(area.value)+' vs '+shown(peer.value)
    const comparison=history||!base.value?scope:`${scope} vs ${months} ${base.value}`
    el('Selection').textContent=`${selection} · ${comparison} · All buyers`
    const overview=deliveryAreaOverview(data,v.year,v.baseYear,v.endMonth,v.startMonth)
    el('OverviewStatus').textContent=`${overview.length} confirmed delivery labels · ${new Set(overview.map(r=>r.province)).size} provinces · ${scope}. Matching months in this table are counted separately for each area.`
    table(el<HTMLTableElement>('Overview'),['Delivery area','Explore','Province','First eligible month','Latest eligible month','Observed history months','Longest continuous months','Selected observed / calendar','Own matched YoY months','STL history'],overview.map(r=>[areaDisplayName(r.area),'',r.province,r.first,r.latest,r.observed_months,r.longest_contiguous_months,`${r.selected_observed_months}/${r.selected_calendar_months}`,r.own_matched_yoy_months,r.stl_history_eligible?'Eligible ≥36 months; load STL results':'Below 36 continuous months']))
    for(const [i,row] of [...el<HTMLTableElement>('Overview').tBodies[0].rows].entries()){const button=document.createElement('button');button.type='button';button.textContent='View history';button.setAttribute('aria-label','View '+overview[i].area+' historical sales');button.dataset.areaHistory=overview[i].area;row.cells[1].append(button)}
    el('Status').textContent=`${v.common.length} ${v.common.length===1?'month':'months'} with sales records in every selected area.`
    el('ChangeSection').hidden=history
    el('Takeaway').textContent=history?'Choose a sales period to compare years.':!base.value?'A comparison year is unavailable.':v.matched.length?`${v.matched.length} of ${v.calendar.length} selected ${single?'month':'months'} with records across the selected areas in both ${base.value} and ${v.year}.`:'No months with records across all selected areas in both years.'
    // Head-to-head headline KPI comparison strip above the chart
    const strip=el('SummaryStrip')
    strip.replaceChildren()
    const seriesColors=['#0f2a44','#2f6db5']
    const areaTotals=v.areas.map((a,i)=>{
      const total=a.summary.net_sales_php===null?null:Number(a.summary.net_sales_php)
      const avg=total!==null&&v.common.length>0?total/v.common.length:null
      return {label:areaDisplayName(a.area),total,avg,margin:a.margin_pct,color:seriesColors[i]??'#64748b'}
    })
    const addStat=(title:string,val:string,sub:string,swatch?:string,tooltip?:string)=>{
      const card=document.createElement('div');card.className='da-stat-card'
      const head=document.createElement('div');head.className='da-stat-head'
      if(swatch){const dot=document.createElement('span');dot.className='da-swatch';dot.style.background=swatch;head.append(dot)}
      const t=document.createElement('span');t.textContent=title;head.append(t)
      const vEl=document.createElement('div');vEl.className='da-stat-val';vEl.textContent=val;if(tooltip)vEl.title=tooltip
      const sEl=document.createElement('div');sEl.className='da-stat-sub';sEl.textContent=sub
      card.append(head,vEl,sEl);strip.append(card)
    }
    for(const item of areaTotals){
      addStat(
        item.label,
        item.total===null?'Unavailable':compactPesos.format(item.total),
        `${item.avg===null?'Avg unavailable':compactPesos.format(item.avg)+'/mo'} · ${item.margin===null?'Margin unavailable':item.margin.toFixed(1)+'% margin'}`,
        item.color,
        item.total===null?undefined:pesos.format(item.total),
      )
    }
    if(areaTotals.length===2&&areaTotals[0].total!==null&&areaTotals[1].total!==null){
      const [a0,a1]=areaTotals
      const diff=a0.total!-a1.total!
      const leader=diff>0?a0.label:diff<0?a1.label:'Tie'
      const absDiff=Math.abs(diff)
      const baseAmt=Math.min(Math.abs(a0.total!),Math.abs(a1.total!))
      const relPct=baseAmt>0?` (${((absDiff/baseAmt)*100).toFixed(0)}% higher)`:''
      addStat(
        'Comparison gap',
        diff===0?'Even':`${leader} +${compactPesos.format(absDiff)}`,
        diff===0?`Equal over ${v.common.length} common months`:`Ahead over ${v.common.length} common months${relPct}`,
        undefined,
        pesos.format(absDiff),
      )
    }
    el('Changes').replaceChildren()
    if(v.matched.length)for(const a of v.areas){
      const card=document.createElement('div'),label=document.createElement('dt'),value=document.createElement('dd')
      label.textContent=a.area
      const change=Number(a.change)
      card.dataset.direction=change>0?'up':change<0?'down':'flat'
      label.append(change>0?' sales rose':change<0?' sales fell':' sales unchanged')
      const amount=document.createElement('strong')
      amount.textContent=a.change===null?'Unavailable':(change>0?'+':'')+compactPesos.format(change)
      if(a.change!==null)amount.title=money(a.change)
      value.append(amount)
      if(a.growth_pct!==null){const percent=document.createElement('span');percent.textContent=(a.growth_pct>0?'+':'')+pct(a.growth_pct);value.append(' ',percent)}
      card.append(label,value)
      el('Changes').append(card)
    }
    el('Basis').textContent=`Sales totals use ${v.common.length} months with sales records across all selected areas. ${history||!base.value?'':`Year-over-year changes use the ${v.matched.length} months also recorded in ${base.value} for all selected areas.`}`.trim()
    el('BasisMonths').textContent=`Common months: ${v.common.join(', ')||'Unavailable'}. Excluded months: ${v.excluded.join(', ')||'none'}. Matched YoY months: ${v.matched.join(', ')||'Unavailable'}; excluded YoY months: ${v.excludedYoy.join(', ')||'none'}.`
    el('Kpis').replaceChildren()
    for(const a of v.areas){const card=document.createElement('article'),h=document.createElement('h3'),dl=document.createElement('dl');h.textContent=areaDisplayName(a.area);card.append(h,dl);for(const [name,value] of [['Common-period net sales',money(a.summary.net_sales_php)],['Supported gross profit',money(a.summary.gross_profit_php)],['Paired gross margin',pct(a.margin_pct)],['Cost-supported records',`${a.summary.margin_eligible_records}/${a.summary.records} (${pct(a.financial_support_pct)})`],['Net-eligible records',`${a.summary.net_eligible_records}/${a.summary.records}`]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=value;dl.append(dt,dd)}el('Kpis').append(card)}
    table(el<HTMLTableElement>('Table'),['Area','First / latest eligible','Observed history months','Selected observed / calendar','Common net sales','Paired margin','Base matched net','Target matched net','YoY change','YoY %'],v.areas.map(a=>[areaDisplayName(a.area),a.first+' / '+a.latest,a.observed,`${a.selectedObserved}/${v.calendar.length}`,money(a.summary.net_sales_php),pct(a.margin_pct),money(a.previous),money(a.current),money(a.change),pct(a.growth_pct)]))
    table(el<HTMLTableElement>('Months'),['Area','Month','Status','Common KPI month','Records','Net sales','Supported gross profit','Paired revenue'],v.areas.flatMap(a=>a.months.map(m=>[areaDisplayName(a.area),m.period,m.status,v.common.includes(m.period)?'Yes':'No',m.row?.records??null,money(m.row?.net_sales_php??null),money(m.row?.gross_profit_php??null),money(m.row?.margin_revenue_basis_php??null)])))
    el('ChartTitle').textContent=single?'Net sales for '+monthLabel(v.endMonth):'Monthly net sales'
    el('ChartPeriod').textContent=single&&base.value?`${scope} vs ${monthLabel(v.endMonth)} ${base.value}`:scope
    const points=v.areas.flatMap(a=>a.months.flatMap(m=>m.row?.net_sales_php!=null?[{area:a.area,period:m.period,value:Number(m.row.net_sales_php)}]:[]))
    const peak=points.reduce<(typeof points)[number]|null>((max,point)=>!max||point.value>max.value?point:max,null)
    el('ChartNote').textContent=!peak?'No eligible sales records for this selection.':single&&!base.value?'':single&&!v.matched.length?'The comparison month is unavailable for at least one selected area.':single?'Both years use the same month.':history?'Blank months have no eligible sales figure.':`${peak.area} peaked in ${monthLabel(Number(peak.period.slice(5)))} at ${compactPesos.format(peak.value)}.`
    chart?.destroy();el('ChartWrap').hidden=false
    const formatHistoryLabel=(p:string)=>`${monthLabel(Number(p.slice(5)))} ${p.slice(0,4)}`
    chart=new Chart(el<HTMLCanvasElement>('Chart'),{
      type:single?'bar':'line',
      data:{labels:single?[v.year,...(base.value?[v.baseYear]:[])]:history?v.calendar.map(formatHistoryLabel):v.calendar.map(p=>monthLabel(Number(p.slice(5)))),datasets:v.areas.map((a,i)=>{
        const color=i?'#2f6db5':'#0f2a44'
        const current=a.months.map(m=>m.row?.net_sales_php==null?null:Number(m.row.net_sales_php))
        return {
          label:areaDisplayName(a.area),
          data:single&&base.value?[current[0],a.previous===null?null:Number(a.previous)]:current,
          spanGaps:false,
          borderColor:color,
          backgroundColor:single?color:i?'rgba(47, 109, 181, 0.08)':'rgba(15, 42, 68, 0.08)',
          fill:!single&&i===0,
          borderWidth:single?0:2.2,
          borderDash:i?[6,4]:[],
          tension:single?0:0.2,
          pointRadius:single?0:history?0:3.5,
          pointHoverRadius:5,
          pointHitRadius:12,
        }
      })},
      options:{
        responsive:true,
        maintainAspectRatio:false,
        animation:false,
        interaction:{mode:'index',intersect:false},
        scales:{
          x:{grid:{display:false},ticks:{maxTicksLimit:history?10:12,maxRotation:0}},
          y:{beginAtZero:true,grid:{color:'#eef2f6'},ticks:{callback:value=>compactPesos.format(Number(value))}},
        },
        plugins:{
          legend:{position:'top',align:'end',labels:{usePointStyle:true,boxWidth:10,padding:14}},
          tooltip:{callbacks:{label:item=>item.parsed.y===null?'Unavailable':item.dataset.label+' · '+pesos.format(item.parsed.y)}},
        },
      }
    })
    const sourceSummary=Object.entries(data.regional.source).map(([key,val])=>`${key.replaceAll('_',' ')}: ${Array.isArray(val)?val.join(', '):String(val)}`).join(' · ')
    el('Source').textContent=sourceSummary+' · Paired margin = supported gross profit / its paired eligible revenue; gross profit is before operating expenses. Candidate only; source completeness unknown.'
    el('Excluded').textContent='Separate unallocated source categories (not delivery areas): '+data.regional.unallocated_labels.join(', ')+'. No inferred Bicol/Mindoro/East territory assignment. Cavite province is a replacement rollup, never added to constituent totals.'
    el<HTMLButtonElement>('StlLoad').disabled=false;renderStl()
  }
  const load=async()=>{
    controller?.abort();controller=new AbortController()
    const request=++sequence
    loaded=true;clear();reload.disabled=true;el('Status').textContent='Loading delivery area sales…'
    try{
      const value=await getJson<DeliveryAreaData>('/api/sales/delivery-area-review',{signal:controller.signal})
      if(disposed||request!==sequence)return
      if(!validDeliveryAreaData(value))throw Error('Invalid area contract')
      data=value
      syncPeriodFilters(true)
      controls.forEach(c=>c.disabled=false);render()
    }catch{
      if(!disposed&&request===sequence){clear();el('Status').textContent='Delivery area source unavailable. Reload to try again.'}
    }finally{if(!disposed&&request===sequence)reload.disabled=false}
  }
  for(const select of [area,peer,period,year,base,start,end])select.addEventListener('change',()=>{
    if(select===area||select===peer)syncPeriodFilters(false)
    else if(select===year)syncPeriodFilters(true)
    if(period.value==='range'&&Number(start.value)>Number(end.value)){
      if(select===start)end.value=start.value
      else start.value=end.value
    }
    render()
  })
  el('Reload').addEventListener('click',load)
  el('Overview').addEventListener('click',event=>{const target=(event.target as Element).closest<HTMLButtonElement>('button[data-area-history]');if(!data||!target)return;area.value=target.dataset.areaHistory!;peer.value=area.value;period.value='history';syncPeriodFilters(false);render();area.focus()})
  el('CoverageExport').addEventListener('click',()=>{if(!data||el<HTMLButtonElement>('CoverageExport').disabled)return;const records=deliveryAreaCoverageCsv(data,viewYear(),base.value,Number(end.value),fromMonth()),url=URL.createObjectURL(new Blob(['\uFEFF'+records.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=`medshield-all-area-coverage-${viewYear()}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)})
  download.addEventListener('click',()=>{if(!data||download.disabled)return;const records=deliveryAreaCsv(data,view()),quote=(v:unknown)=>'"'+String(v??'').replace(/"/g,'""')+'"';const url=URL.createObjectURL(new Blob(['\uFEFF'+records.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=`medshield-delivery-areas-${area.value}-${peer.value}-${viewYear()}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)})
  el('StlLoad').addEventListener('click',async()=>{if(!data)return;stlController?.abort();stlController=new AbortController();const current=data,request=++stlSequence;stl=null;el('StlTable').replaceChildren();el('StlPoints').replaceChildren();el<HTMLButtonElement>('StlExport').disabled=true;el('Stl').textContent='Loading verified area STL…';try{const value=await getJson<AreaStl>('/api/sales/delivery-area-stl',{signal:stlController.signal});if(disposed||request!==stlSequence||data!==current)return;if(value.status!=='delivery_area_stl_review'||JSON.stringify(value.source)!==JSON.stringify(current.regional.source))throw Error('Source mismatch');stl=value;renderStl()}catch{if(!disposed&&request===stlSequence)el('Stl').textContent='Area STL unavailable. No local files or regional components substituted.'}})
  el('StlExport').addEventListener('click',()=>{if(!data||!stl||el<HTMLButtonElement>('StlExport').disabled)return;const records:unknown[][]=[['area','period','observed_net_sales_php','trend_php','seasonal_php','residual_php','segment_start','segment_end','dataset_id','mapping_sha256','artifact_sha256','forecast_approved'],...selectedPoints().map(p=>[areaDisplayName(p.area),p.period,p.observed_net_sales_php,p.trend_php,p.seasonal_php,p.residual_php,p.segment_start,p.segment_end,data!.regional.source.dataset_id,data!.regional.source.mapping_sha256,stl!.artifact_sha256,false])];const url=URL.createObjectURL(new Blob([records.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=`medshield-area-stl-${area.value}-${peer.value}-${year.value}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)})
  const activate=(event:Event)=>{if((event as CustomEvent).detail?.name==='so1'&&!loaded)void load()}
  root.addEventListener('medshield:sales-output-change',activate)
  if(!host.hidden)void load()
  return()=>{disposed=true;++sequence;++stlSequence;controller?.abort();stlController?.abort();chart?.destroy();root.removeEventListener('medshield:sales-output-change',activate);panel.remove()}
}
