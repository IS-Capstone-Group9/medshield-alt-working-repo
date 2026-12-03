import {areaDisplayName} from './area-names'
import {getJson} from './api-client'
import { appendTableSkeletonRows } from './dashboard-loading'
import {areaPriorityView,areaPriorityCsv,areaRecommendation,validAreaPriority,type AreaPriorityData} from './area-priority-model'
import {REGION_NAMES} from './regional-sales-model'

const money=(value:string|null)=>{if(value===null)return 'Unavailable';const n=Number(value);return (n<0?'-':'')+'₱'+Math.abs(n).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2})}
const shortMoney=(value:string|null)=>{if(value===null)return 'Unavailable';const n=Number(value),abs=Math.abs(n),sign=n<0?'-':'';return abs>=1e6?`${sign}₱${(abs/1e6).toFixed(2)}M`:abs>=1e3?`${sign}₱${(abs/1e3).toFixed(1)}K`:money(value)}
const percent=(value:number|null)=>value===null?'Unavailable':value.toFixed(2)+'%'
export function installAreaPriorityPanel(root:HTMLElement){
  const host=root.querySelector<HTMLElement>('#page-territory')
  if(!host)return()=>{}
  const legacy=host.querySelector<HTMLElement>('[data-sector-analysis]'),wasHidden=legacy?.hidden
  const previousDisplay=legacy?.style.getPropertyValue('display')??'',previousPriority=legacy?.style.getPropertyPriority('display')??''
  if(legacy){legacy.hidden=true;legacy.style.setProperty('display','none','important')}
  const panel=document.createElement('section');panel.className='chart-card';panel.id='confirmedAreaReview';panel.dataset.summaryLayout='done'
  panel.innerHTML=`<style>
    #confirmedAreaReview{min-width:0}#confirmedAreaReview .area-review-controls{display:flex;gap:var(--space-3);flex-wrap:wrap;align-items:end;margin:var(--space-4) 0}
    #confirmedAreaReview label{display:grid;gap:var(--space-1);max-width:100%}#confirmedAreaReview select{height:var(--control-h);max-width:100%;padding:var(--space-1) var(--space-2);background:var(--bg-card,#fff);color:var(--text-primary);border:1px solid var(--border);border-radius:var(--radius-control)}
    #confirmedAreaReview .area-review-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-3)}#confirmedAreaReview dt{font-size:12px;color:var(--text-secondary)}#confirmedAreaReview dd{margin:var(--space-1) 0;font-size:20px;font-weight:600;overflow-wrap:anywhere}
    #confirmedAreaReview .area-review-scroll{overflow:auto;max-width:100%;margin:var(--space-3) 0}#confirmedAreaReview th,#confirmedAreaReview td{padding:var(--space-2) var(--space-3);font-size:12px;white-space:nowrap}
    #confirmedAreaReview th:first-child,#confirmedAreaReview td:first-child{min-width:120px;max-width:260px;white-space:normal;overflow-wrap:anywhere}
    #confirmedAreaReview p{margin:var(--space-2) 0;line-height:1.5}#confirmedAreaReview h3{margin:var(--space-4) 0 var(--space-2)}
    #confirmedAreaReview details{margin:var(--space-4) 0}#confirmedAreaReview summary{cursor:pointer;font-weight:600;padding:var(--space-2) 0}#confirmedAreaReview :is(button,select,summary):focus-visible{outline:2px solid var(--accent);outline-offset:2px}
    #confirmedAreaReview .area-review-actions{display:grid;gap:var(--space-3);grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));margin:var(--space-3) 0}#confirmedAreaReview .area-review-actions article{border:1px solid var(--border);border-radius:var(--radius-card);padding:var(--space-4);min-width:0;overflow-wrap:anywhere}#confirmedAreaReview .area-review-actions h4{margin:0 0 var(--space-2)}#confirmedAreaReview .area-review-actions p{margin:var(--space-2) 0;line-height:1.5}
    @media(max-width:650px){#confirmedAreaReview .area-review-metrics{grid-template-columns:1fr}}
    </style><header class="area-review-head"><div><h2 class="chart-title">Sales by confirmed area</h2>
    <p id="areaReviewStatus" role="status">Open Area Prioritization to load confirmed delivery evidence.</p></div>
    <div class="area-review-controls"><label>Panel year<select id="areaReviewYear" disabled></select></label><label>Panel region<select id="areaReviewRegion" disabled><option value="ALL">All confirmed regions</option><option value="CALABARZON">CALABARZON</option><option value="MIMAROPA">MIMAROPA</option><option value="BICOL">Bicol</option></select></label><button id="areaReviewReload" type="button" class="btn btn-secondary">Retry</button><button id="areaReviewExport" type="button" class="btn btn-secondary" disabled>Export CSV</button></div>
    </header><dl class="area-review-metrics"><div><dt>Recorded net sales (all labels)</dt><dd id="areaReviewCompany">Unavailable</dd></div><div><dt>Confirmed delivery-area sales</dt><dd id="areaReviewConfirmed">Unavailable</dd></div><div><dt>Area not confirmed (source labels)</dt><dd id="areaReviewUnassigned">Unavailable</dd></div></dl>
    <p class="area-totals-scope">Year totals cover all regions. Region filters the confirmed-area ranking only.</p>
    <p id="areaReviewCoverage" class="area-coverage-note" data-summary-keep></p>
    <div class="area-summary-grid"><section aria-labelledby="areaRankingHeading"><h3 id="areaRankingHeading">Area ranking</h3><p id="areaReviewTakeaway" class="analytical-finding"></p>
    <figure id="areaReviewRanking" class="area-ranking" data-summary-keep aria-label="Confirmed area sales ranking"><figcaption class="sr-only">Recorded sales by confirmed delivery area</figcaption><ol id="areaReviewBars"></ol><p id="areaReviewRankNote"></p></figure></section>
    <section aria-labelledby="areaReviewActionsHeading"><h3 id="areaReviewActionsHeading">Suggested follow-ups</h3><div id="areaReviewActions" class="area-review-actions"></div><p class="area-action-note">Sales review only. Check stock before any purchase commitment.</p></section></div>
    <details id="confirmedAreaReviewDetails" class="summary-layout-details"><summary>Details</summary>
    <p>Recorded sales · All buyers and products. Only confirmed delivery labels are ranked.</p>
    <p id="areaReviewSourceStatus"></p><p id="areaReviewAllocation"></p>
    <p>Share linked to a confirmed area: <span id="areaReviewShare">Unavailable</span></p>
    <div class="area-review-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Confirmed delivery area ranking"><table id="areaReviewTable" class="product-table"></table></div>
    <details id="areaReviewSignalsDetails"><summary id="areaReviewSignalsHeading">Estimated rainfall by area</summary><p>Estimated from NASA POWER data (RSI). Use as background only: it is not measured rainfall, demand or a forecast input.</p><details><summary>About this measure</summary><p>RSI is the NASA POWER rainfall severity proxy approved on 10 November 2026. Disease intensity (DII) is withheld until its DOH territory mapping is approved.</p></details><p id="areaReviewSignalStatus" role="status">Loads with the area source.</p><div class="area-review-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Rainfall severity by delivery area"><table id="areaReviewSignals" class="product-table"></table></div></details>
    <details><summary>Matching-month growth and cost support</summary><p>Each area compares its own matching observed months. Different month sets cannot be combined into a company growth figure or a like-for-like regional ranking. Missing records are not zero demand. Gross profit is before operating expenses and uses its matching supported revenue.</p><div class="area-review-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Matching-month growth and cost support"><table id="areaReviewChanges" class="product-table"></table></div></details>
    <details><summary>Unallocated labels and evidence limits</summary><p>Allocation cards cover all labels in the selected year, independently of the region ranking filter. Signed shares may exceed 100% with offsetting returns.</p><p>These amounts remain outside the confirmed-area ranks. A channel or label resembling a region does not establish delivery geography.</p><div class="area-review-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Unallocated delivery labels"><table id="areaReviewUnallocated" class="product-table"></table></div><p id="areaReviewSource"></p><p>Observed ABC uses each area's positive selected-period signed net total, sorted descending with label ties in alphabetical order. The row crossing 80% stays A; the row crossing 95% stays B. Negative and zero totals remain visible but are not assigned A/B/C. Returns are retained in signed net; this concentration basis is not positive transaction sales. ABC is descriptive, not the XGBoost research classifier. Reporting completeness, client identities, stocking availability and business causes are unknown. No clinical, procurement or forecast approval follows.</p></details></details>`
  const guide = host.querySelector(':scope > [data-analytics-reading]')
  if (guide) guide.after(panel)
  else host.prepend(panel)
  const el=<T extends HTMLElement>(id:string)=>panel.querySelector<T>('#areaReview'+id)!
  const year=el<HTMLSelectElement>('Year'),region=el<HTMLSelectElement>('Region'),download=el<HTMLButtonElement>('Export')
  let data:AreaPriorityData|null=null,disposed=false,loading=false,sequence=0
  const table = (target: HTMLTableElement, headers: string[], rows: string[][], numericColumns: number[]) => {
    target.replaceChildren()
    const head = target.createTHead().insertRow()
    headers.forEach((label, index) => {
      const th = document.createElement('th')
      th.scope = 'col'
      th.textContent = label
      th.classList.toggle('num', numericColumns.includes(index))
      head.append(th)
    })
    const body = target.createTBody()
    for (const row of rows) {
      const tr = body.insertRow()
      row.forEach((value, index) => {
        const td = tr.insertCell()
        td.textContent = value
        td.classList.toggle('num', numericColumns.includes(index))
      })
    }
  }
  const clear=()=>{data=null;year.disabled=true;region.disabled=true;download.disabled=true;for(const id of ['Company','Confirmed','Unassigned','Share']){el(id).textContent='Unavailable';el(id).title='Unavailable';el(id).setAttribute('aria-label','Unavailable')}for(const id of ['Coverage','Bars','RankNote','Allocation','Takeaway','Table','Changes','Unallocated','Source','SourceStatus','Actions'])el(id).replaceChildren()}
  const render=()=>{
    if(!data)return
    const view=areaPriorityView(data,year.value,region.value),positiveRows=view.rows.filter(row=>['A','B','C'].includes(row.abc))
    el('Status').textContent=`Recorded sales · ${year.value==='all'?'All years':year.value}`
    el('SourceStatus').textContent=`Source through ${data.regional.source.calendar_end}. Recorded sales only; no forecast or purchase recommendation.`
    for (const [id,amount] of [['Company',view.company.net_sales_php],['Confirmed',view.confirmed.net_sales_php],['Unassigned',view.unallocated.net_sales_php]] as const) {
      el(id).textContent=shortMoney(amount); el(id).title=money(amount); el(id).setAttribute('aria-label',money(amount))
    }
    el('Share').textContent=percent(view.confirmed_share_pct)
    el('Coverage').textContent = view.confirmed_share_pct === null
      ? 'Confirmed delivery-area coverage is unavailable. No share is assumed.'
      : `Confirmed delivery-area labels: ${percent(view.confirmed_share_pct)} of recorded sales (source-confirmed delivery labels only; rankings cover this cohort). Province-level summaries below use interpreted delivery-label rules (~99% province assigned), which is a broader derived mapping basis than source-confirmed delivery areas.`
    el('Allocation').textContent = `${view.confirmed.records.toLocaleString()} of ${view.company.records.toLocaleString()} sales records have a confirmed area. These year totals cover all regions; the chart follows the Region filter. Unassigned sales remain in company totals.`
    const bars=el('Bars'); bars.replaceChildren()
    const ranked=view.rows.filter(row=>row.net_sales_php!==null)
    const shown=ranked.slice(0,10), amounts=shown.map(row=>Number(row.net_sales_php))
    const low=Math.min(0,...amounts), high=Math.max(0,...amounts), range=high-low || 1, zero=100*(0-low)/range
    for (const row of shown) {
      const amount=Number(row.net_sales_php), end=100*(amount-low)/range
      const item=document.createElement('li'), name=document.createElement('span'), value=document.createElement('strong')
      name.className='area-rank-name'; name.textContent=areaDisplayName(row.area)
      value.className='area-rank-value'; value.textContent=money(row.net_sales_php)
      const track=document.createElement('span'), bar=document.createElement('i')
      track.className='area-rank-track'; track.setAttribute('aria-hidden','true'); track.style.setProperty('--area-zero',zero+'%')
      bar.style.left=Math.min(zero,end)+'%'; bar.style.width=Math.abs(end-zero)+'%'; bar.className=amount<0?'negative':''
      track.append(bar); item.append(name,track,value); bars.append(item)
    }
    el('RankNote').textContent=ranked.length
      ? `${shown.length} areas shown · Net sales includes returns. Exact amounts and missing areas are in Details.`
      : 'No recorded amounts for this selection. Missing records are not zero demand.'
    const first=positiveRows[0], tied=first?positiveRows.filter(row=>row.net_sales_php===first.net_sales_php):[]
    el('Takeaway').textContent=first ? tied.length>1
      ? `${tied.length} confirmed areas tie for the highest recorded sales (${money(first.net_sales_php)} each).`
      : `${first.area} leads confirmed-area sales: ${money(first.net_sales_php)}.`
      : 'No confirmed area has positive recorded sales in this selection. Review missing records, returns and adjustments before setting targets.'
    table(el<HTMLTableElement>('Table'),['Delivery label','Region','Recorded net sales','Positive-area share','Observed ABC'],view.rows.map(row=>[areaDisplayName(row.area),REGION_NAMES[row.region],money(row.net_sales_php),percent(row.share_pct),row.abc]),[2,3])
    const actions=el('Actions');actions.replaceChildren()
    const leading=view.rows.filter(row=>row.net_sales_php!==null&&Number(row.net_sales_php)>0).slice(0,3)
    for(const row of leading){
      const recommendation=areaRecommendation(row,year.value),card=document.createElement('article'),title=document.createElement('h4')
      const shortActions:Record<string,string>={protect_service:'Review customer needs',investigate_decline:'Review the sales decline',review_opportunities:'Check customer requirements'}
      title.textContent=row.area+' — '+(shortActions[recommendation.code]??recommendation.action);card.append(title)
      const next=document.createElement('p')
      next.textContent=recommendation.code==='investigate_decline'?'Check invoices and delivery records.':'Confirm requirements with the sales lead.'
      card.append(next)
      const evidence=document.createElement('details'),evidenceTitle=document.createElement('summary'),reason=document.createElement('p')
      evidenceTitle.textContent='Why this follow-up?'
      reason.textContent=[recommendation.reason,'Recorded net sales: '+money(row.net_sales_php),'Suggested owner: '+recommendation.owner,'Next check: '+recommendation.follow_up].join(' ')
      evidence.append(evidenceTitle,reason);card.append(evidence)
      actions.append(card)
    }
    if(!leading.length)actions.textContent='Confirm reporting and eligible sales before recommending an area sales target. Missing observations are not zero demand.'
    table(el<HTMLTableElement>('Changes'),['Delivery label','Supported gross profit','Matching margin revenue','Supported / retained records','Matched months','Prior net','Current net','Change','Growth','Last recorded month'],view.rows.map(row=>[row.area,money(row.gross_profit_php),money(row.margin_revenue_basis_php),row.margin_eligible_records+' / '+row.records,year.value==='all'?'Select a year':row.matched.map(pair=>pair.month).join(', ')||'Unavailable',money(row.previous),money(row.current),money(row.change),percent(row.growth_pct),row.lastRecordedMonth??'Unavailable']),[1,2,3,5,6,7,8])
    table(el<HTMLTableElement>('Unallocated'),['Raw label','Recorded net sales','Retained records'],view.unresolved.map(row=>[row.area,money(row.net_sales_php),String(row.records)]),[1,2])
    const source=data.regional.source
    el('Source').textContent=`Gold ${source.fact_table} @ ${source.fact_version}; dataset ${source.dataset_id}; mapping ${source.mapping_sha256}; monthly controls ${source.current_monthly_sha256}. Nine delivery-label confirmations are retained; channel labels are not promoted to geography. Financial publication and forecasting remain unapproved.`
    year.disabled=false;region.disabled=false;download.disabled=false
    renderSignals()
  }
  type SignalData={release_id:string;rsi:{area:string;month:string;rsi:number}[];dii_pending:{area:string}[]}
  let signals:SignalData|null=null,signalError=false
  const renderSignals=()=>{
    const target=el<HTMLTableElement>('Signals'),status=el('SignalStatus')
    if(signalError){target.replaceChildren();status.textContent='Rainfall severity unavailable. No substitute values were used.';return}
    if(!signals||!data)return
    // RSI uses full province names (CAMARINES NORTE); delivery labels can be abbreviated (CAM NORTE), so match on province.
    const regionOf=new Map(data.regional.mappings.map((row:{recorded_label:string;region:string;province?:string})=>[(row.province??row.recorded_label).toUpperCase(),row.region]))
    const areas=[...new Set(signals.rsi.map(row=>row.area))].filter(area=>region.value==='ALL'||regionOf.get(area)===region.value).sort()
    const rows=areas.map(area=>{
      const all=signals!.rsi.filter(row=>row.area===area),picked=year.value==='all'?all:all.filter(row=>row.month.startsWith(year.value))
      const mean=(list:typeof all)=>list.reduce((sum,row)=>sum+row.rsi,0)/list.length
      if(!picked.length)return [area,REGION_NAMES[regionOf.get(area)??'']??'Unconfirmed','0','Unavailable','Unavailable','Unavailable',mean(all).toFixed(3)]
      const peak=picked.reduce((top,row)=>row.rsi>top.rsi?row:top)
      return [area,REGION_NAMES[regionOf.get(area)??'']??'Unconfirmed',String(picked.length),mean(picked).toFixed(3),peak.rsi.toFixed(3),peak.month,mean(all).toFixed(3)]
    })
    // Own table build so this section does not depend on the shared helper's signature.
    target.replaceChildren();const signalHead=target.createTHead().insertRow()
    ;['Delivery label','Region','Months with RSI','Average RSI','Peak RSI','Peak month','All-years average'].forEach((label,index)=>{const th=document.createElement('th');th.scope='col';th.textContent=label;th.classList.toggle('num',[2,3,4,6].includes(index));signalHead.append(th)})
    const signalBody=target.createTBody();for(const row of rows){const tr=signalBody.insertRow();row.forEach((value,index)=>{const td=tr.insertCell();td.textContent=value;td.classList.toggle('num',[2,3,4,6].includes(index))})}
    const months=signals.rsi.map(row=>row.month).sort()
    status.textContent=`Warehouse release ${signals.release_id} · RSI ${months[0]} to ${months.at(-1)} · ${areas.length} areas. Areas without a mapped territory show no RSI. DII withheld for ${signals.dii_pending.length} areas pending mapping approval.`
  }
  const loadSignals=async(signal:AbortSignal)=>{
    signals=null;signalError=false;el('Signals').replaceChildren();el('SignalStatus').textContent='Loading rainfall severity…'
    try{signals=await getJson<SignalData>('/api/sales/territory-signals',{signal});if(!Array.isArray(signals?.rsi)||!signals.rsi.length)throw Error('Invalid signals')}
    catch{if(signal.aborted)return;signals=null;signalError=true}
    if(!disposed)renderSignals()
  }
  let loadController: AbortController | null = null
  const load=async()=>{
    if(disposed||loading)return
    loading=true;loadController?.abort();loadController=new AbortController();const request=++sequence,previousYear=year.value;clear();el('Status').textContent='Loading confirmed area source…'
    panel.setAttribute('aria-busy', 'true')
    const metrics = panel.querySelectorAll('.area-review-metrics dd')
    metrics.forEach(metric => metric.classList.add('skeleton', 'skeleton-value'))
    appendTableSkeletonRows(el<HTMLTableElement>('Table'), 1)
    void loadSignals(loadController.signal)
    try{
      const value=await getJson<AreaPriorityData>('/api/sales/confirmed-area-priority',{signal:loadController.signal})
      if(disposed||request!==sequence)return
      if(!validAreaPriority(value))throw Error('Invalid area source')
      data=value;year.replaceChildren();year.add(new Option('Full recorded history','all'))
      const years=[...new Set(value.area_months.map(row=>row.period.slice(0,4)))].sort();for(const value of years)year.add(new Option(value,value))
      year.value=previousYear==='all'||years.includes(previousYear)?previousYear:years.at(-1)!
      render()
    }catch{if(!disposed&&request===sequence){clear();el('Status').textContent='Area sales unavailable. Select Refresh to retry.'}}
    finally {
      if (!disposed && request === sequence) {
        loading = false
        panel.removeAttribute('aria-busy')
        metrics.forEach(metric => metric.classList.remove('skeleton', 'skeleton-value'))
      }
    }
  }
  year.addEventListener('change',render);region.addEventListener('change',render);el('Reload').addEventListener('click',()=>void load())
  download.addEventListener('click',()=>{if(!data||download.disabled)return;const url=URL.createObjectURL(new Blob([areaPriorityCsv(data,year.value,region.value)],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=`medshield-confirmed-areas-${region.value}-${year.value}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)})
  const activate=(event:Event)=>{if(event.type==='keydown'&&!['Enter',' '].includes((event as KeyboardEvent).key))return;if((event.target as HTMLElement)?.closest?.('[data-dashboard-page="territory"]')&&!data)void load()}
  root.addEventListener('click',activate)
  root.addEventListener('keydown',activate)
  if(host.classList.contains('active'))void load()
  return()=>{disposed=true;loadController?.abort();sequence++;root.removeEventListener('click',activate);root.removeEventListener('keydown',activate);panel.remove();if(legacy){legacy.hidden=wasHidden??false;if(previousDisplay)legacy.style.setProperty('display',previousDisplay,previousPriority);else legacy.style.removeProperty('display')}}
}
