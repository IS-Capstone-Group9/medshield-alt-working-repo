import {getJson} from './api-client'
import {diseaseLabel, esc, onPageOpen, peso, pesoShort as kitShort} from './panel-kit'
import {monthOutlook, type SurgeData} from './surge-preparedness-panel'
import type {ReadinessData} from './readiness-panel'

type Policy = {origin_period: string; lead_days: number; totals: {families: number; monthly_demand_php: number; safety_stock_php: number; order_up_to_php: number}
  families: {family: string; xyz_class: string; order_up_to_php: number}[]}
const CATEGORY: Record<string, string> = {ANTIBACTERIAL: 'Antibacterials', ANALGESIC_ANTIPYRETIC: 'Fever and pain', RESPIRATORY: 'Respiratory', CRITICAL_CARE: 'Critical care', ANTIPROTOZOAL: 'Antiprotozoals'}
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const LEVEL = {high: 'High risk', medium: 'Watch', low: 'Low risk'} as const
const SOURCE_NOTE = 'Sources: MedShield Gold sales, DOH and PAGASA. Disease and weather inform preparation; forecasts use sales history (six-month average, mean_6).'
const pesoShort = (v: number | null | undefined) => kitShort(v).replace(/k$/, 'K')
const exactPeso = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP'})
const period = (p: string) => `${MONTH[Number(p.slice(5, 7)) - 1]} ${p.slice(0, 4)}`
const andList = (items: string[]) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

/** Common peso axis for the scenario bars: a rounded maximum split into about five steps. */
function scale(max: number) {
  if (!(max > 0)) return {top: 1, ticks: [0]}
  const raw = max / 5, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(f => f * mag).find(s => s >= raw)!
  const top = Math.ceil(max / step) * step
  return {top, ticks: Array.from({length: Math.round(top / step) + 1}, (_, i) => i * step)}
}
const axisLabel = (v: number) => v >= 1e6 ? `₱${+(v / 1e6).toFixed(2)}M` : v >= 1e3 ? `₱${+(v / 1e3).toFixed(1)}K` : `₱${v}`

const CSS = `
  #mgmtSummary{--ms-ink:#0f172a;--ms-line:#dbe4ee;--ms-hair:#e2e8f0;--ms-accent:#1e3a5f;--ms-bar:#1e3a5f;--ms-bar2:#7c9cbe;--ms-stone:#64748b;--ms-muted:#526477;--ms-soft:#f8fafc;
    padding:0!important;border:1px solid var(--ms-line);border-radius:12px;background:#fff;color:var(--ms-ink);min-width:0;overflow:hidden}
  #mgmtSummary p{margin:0;line-height:1.5}
  #mgmtSummary .ms-banner{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px 24px;padding:16px 20px;border-bottom:0;background:#0f2a44;color:#fff}
  #mgmtSummary .ms-banner>div{flex:1;min-width:0}
  #mgmtSummary .ms-title-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
  #mgmtSummary .ms-banner h2{margin:0;font-size:17px;line-height:1.4;font-weight:700;letter-spacing:-.015em;color:#fff!important}
  #mgmtSummary .ms-tag{display:inline-flex;align-items:center;padding:2px 9px;border:1px solid rgba(255,255,255,.24);border-radius:999px;background:rgba(255,255,255,.12);color:#e2ecf5;font-size:11px;font-weight:600;line-height:1.4;white-space:nowrap}
  #mgmtSummary .ms-purpose{margin-top:6px;max-width:74ch;font-size:13px;color:#d5e4ef}
  #mgmtSummary .ms-date{margin-top:5px;font-size:12px;color:#b8cfe3}
  #mgmtSummary .ms-print{min-height:38px;padding:8px 14px;border:1px solid rgba(255,255,255,.28);border-radius:8px;background:rgba(255,255,255,.12);color:#fff;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .15s ease,border-color .15s ease}
  #mgmtSummary .ms-print:hover:not(:disabled){background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.45)}
  #mgmtSummary :is(button,summary):focus-visible{outline:3px solid #2f6db5;outline-offset:3px}
  #mgmtSummary .ms-print:disabled{opacity:.55;cursor:not-allowed}
  #mgmtSummary .ms-body{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;padding:18px 20px 20px;margin-top:0;min-width:0}
  #mgmtSummary [hidden]{display:none!important}
  #mgmtSummary .ms-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;min-width:0}
  #mgmtSummary .ms-strip,#mgmtSummary .ms-card{display:block;border:1px solid var(--ms-line);border-radius:10px;padding:16px 18px;min-width:0;background:#fff}
  #mgmtSummary .ms-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}
  #mgmtSummary h3{margin:0!important;font-size:12.5px!important;line-height:1.45;font-weight:600;color:#475569;letter-spacing:.005em}
  #mgmtSummary .ms-label{font-size:12.5px;font-weight:600;color:#475569}
  #mgmtSummary .ms-sub{font-size:12.5px;color:var(--ms-muted);line-height:1.45}
  #mgmtSummary .ms-big{display:block;margin-top:6px;font-size:clamp(22px,1.9vw,28px);line-height:1.18;font-weight:700;letter-spacing:-.025em;color:var(--ms-ink);font-variant-numeric:tabular-nums;white-space:nowrap}
  #mgmtSummary .ms-mid{display:block;font-size:clamp(20px,1.6vw,24px);line-height:1.2;font-weight:700;letter-spacing:-.02em;color:var(--ms-ink);font-variant-numeric:tabular-nums;white-space:nowrap}
  #mgmtSummary .ms-missing{font-size:13px;color:var(--ms-muted);margin-top:8px}
  #mgmtSummary .ms-season{display:grid;grid-template-columns:minmax(180px,.85fr) minmax(0,2.15fr);align-items:center;gap:12px 24px}
  #mgmtSummary .ms-season>div{min-width:0}
  #mgmtSummary .ms-season>div+div{border-left:1px solid var(--ms-hair);padding-left:24px}
  #mgmtSummary .ms-badge{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid transparent}
  #mgmtSummary .ms-badge::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}
  #mgmtSummary .lv-high{background:#f1f5f9;border-color:#94a3b8;color:#0f2a44}#mgmtSummary .lv-medium{background:#f8fafc;border-color:#cbd5e1;color:#334155}#mgmtSummary .lv-low{background:#e8eff6;border-color:#cbd9e6;color:#1e3a5f}
  #mgmtSummary .ms-peaks{font-size:15.5px;font-weight:700;color:var(--ms-ink);margin-top:3px;letter-spacing:-.01em}
  #mgmtSummary .ms-season .ms-sub{margin-top:4px}
  #mgmtSummary .ms-cards{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1.15fr);gap:16px;min-width:0;align-items:stretch}
  #mgmtSummary .ms-headline{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin:0 0 14px}
  #mgmtSummary .ms-bars{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content;align-items:center;gap:10px 12px;margin:0;height:auto;border-bottom:0}
  #mgmtSummary .ms-bars dt{font-size:12.5px;font-weight:500;color:var(--ms-ink);white-space:nowrap}
  #mgmtSummary .ms-bars dd{margin:0;min-width:0}
  #mgmtSummary .ms-track{height:10px;border-left:1px solid #cbd5e1;border-radius:0 999px 999px 0;background:var(--ms-grid),#f1f5f9;overflow:hidden}
  #mgmtSummary .ms-bar{display:block;height:100%;border-radius:0 999px 999px 0;background:var(--ms-bar2)}
  #mgmtSummary .ms-bar.ms-lead{background:var(--ms-bar)}
  #mgmtSummary .ms-amt{font-size:12.5px;font-weight:600;color:var(--ms-ink);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  #mgmtSummary .ms-axis{position:relative;height:16px;margin-top:-2px!important;font-size:11px;color:#64748b;font-variant-numeric:tabular-nums}
  #mgmtSummary .ms-axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
  #mgmtSummary .ms-axis span:first-child{transform:none}
  #mgmtSummary .ms-axis span:last-child{transform:translateX(-100%)}
  #mgmtSummary .ms-for{display:block;margin:6px 0 12px;font-size:12.5px;font-weight:500;color:#475569}
  #mgmtSummary .ms-range-viz{margin:10px 0 12px}
  #mgmtSummary .ms-range-line{display:flex;align-items:center;gap:4px;height:8px}
  #mgmtSummary .ms-range-bar{display:block;flex:0 1 78%;height:4px;border-radius:999px;background:var(--ms-stone)}
  #mgmtSummary .ms-range-open{display:block;flex:1;height:0;border-top:2px dashed #b69a70;position:relative}
  #mgmtSummary .ms-range-open::after{content:'→';position:absolute;right:-2px;top:-9px;font-size:11px;color:var(--ms-stone);line-height:1}
  #mgmtSummary .ms-range-caps{display:flex;justify-content:space-between;gap:8px;margin-top:4px;font-size:11px;color:#64748b;font-variant-numeric:tabular-nums}
  #mgmtSummary .ms-freq-bar{height:4px;border-radius:999px;background:#e2e8f0;overflow:hidden;margin:10px 0 6px}
  #mgmtSummary .ms-freq-fill{display:block;height:100%;border-radius:999px;background:var(--ms-stone)}
  #mgmtSummary .ms-tender .ms-sub+.ms-sub{margin-top:6px}
  #mgmtSummary .ms-stock{display:grid;grid-template-columns:minmax(0,1.35fr) repeat(2,minmax(0,1fr));gap:16px 0;align-items:start}
  #mgmtSummary .ms-stock>div{min-width:0;padding:0 20px}
  #mgmtSummary .ms-stock>div:first-child{padding-left:0}
  #mgmtSummary .ms-stock>div+div{border-left:1px solid var(--ms-hair)}
  #mgmtSummary .ms-stock .ms-sub{margin-top:6px}
  #mgmtSummary .ms-stock .ms-mid{margin-top:6px}
  #mgmtSummary .ms-stock-bar{display:flex;height:4px;border-radius:999px;background:#e2e8f0;overflow:hidden;margin-top:10px;gap:2px}
  #mgmtSummary .ms-stock-base{display:block;height:100%;background:var(--ms-bar);border-radius:999px 0 0 999px}
  #mgmtSummary .ms-stock-buf{display:block;height:100%;background:var(--ms-bar2);border-radius:0 999px 999px 0}
  #mgmtSummary .ms-details{border-top:1px solid var(--ms-hair);padding-top:10px;min-width:0}
  #mgmtSummary .ms-details>summary{cursor:pointer;color:var(--ms-accent);font-size:13px;font-weight:600;min-height:36px;align-content:center}
  #mgmtSummary .ms-explanation{display:grid;gap:16px;padding-top:12px;min-width:0;font-size:13px;color:var(--ms-muted)}
  #mgmtSummary .ms-explanation h3{color:var(--ms-ink);margin-bottom:6px!important}
  #mgmtSummary .ms-explanation ul{margin:8px 0 0;padding-left:20px;display:grid;gap:6px}
  #mgmtSummary .ms-example{border-left:3px solid #94a3b8;padding:4px 0 4px 14px;background:var(--ms-soft);border-radius:0 6px 6px 0}
  #mgmtSummary .ms-table-wrap{overflow-x:auto;max-width:100%}
  #mgmtSummary table{width:100%;border-collapse:collapse;font-size:12px;font-variant-numeric:tabular-nums}
  #mgmtSummary th,#mgmtSummary td{padding:9px 8px;text-align:right;border-bottom:1px solid var(--ms-hair);vertical-align:top}
  #mgmtSummary :is(th,td):first-child{text-align:left}
  #mgmtSummary .ms-notes{font-size:12px;color:#64748b;padding-top:4px}
  #mgmtSummary .ms-print-source{display:none}
  @media(max-width:960px){
    #mgmtSummary .ms-cards,#mgmtSummary .ms-stock,#mgmtSummary .ms-season{grid-template-columns:minmax(0,1fr)}
    #mgmtSummary .ms-season>div+div,#mgmtSummary .ms-stock>div+div{border-left:0;padding-left:0;border-top:1px solid var(--ms-hair);padding-top:12px}
    #mgmtSummary .ms-stock>div{padding:0}
  }
  @media(max-width:600px){
    #mgmtSummary{padding:16px!important}
    #mgmtSummary .ms-print{width:100%}
    #mgmtSummary .ms-banner>div{flex-basis:100%}
    #mgmtSummary .ms-big{white-space:normal;overflow-wrap:anywhere}
    #mgmtSummary .ms-bars{grid-template-columns:minmax(0,1fr) max-content;gap:4px 12px}
    #mgmtSummary .ms-bars dt{grid-column:1/-1;margin-top:6px;white-space:normal}
    #mgmtSummary .ms-bars dt.ms-pad{display:none}
    #mgmtSummary .ms-axis span:not(:first-child):not(:last-child){display:none}
  }
  @media print{
    body:has(#page-overview.active > #mgmtSummary) *{visibility:hidden!important}
    body:has(#page-overview.active > #mgmtSummary) :is(#mgmtSummary,#mgmtSummary *){visibility:visible!important}
    #mgmtSummary{position:absolute;inset:0 auto auto 0;width:100%;box-shadow:none!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    #mgmtSummary :is(button,a,input,select,.ms-details),#mgmtSummaryPrint{display:none!important}
    #mgmtSummary .ms-print-source{display:block;margin-top:6px}
    #mgmtSummary .ms-strip,#mgmtSummary .ms-card{break-inside:avoid}
  }`

/** Overview planning review: historical seasonal context, assumed buffers and source-dated readiness/stock targets. */
export function installManagementSummaryPanel(root: HTMLElement, now = () => new Date()) {
  const host = root.querySelector<HTMLElement>('#page-overview')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card'; panel.id = 'mgmtSummary'; panel.setAttribute('aria-labelledby', 'mgmtSummaryTitle')
  panel.innerHTML = `<style>${CSS}</style>
    <header class="ms-banner"><div><div class="ms-title-row"><h2 class="chart-title" id="mgmtSummaryTitle">Planning brief</h2><span class="ms-tag">Planning review</span></div>
      <p class="ms-purpose" id="mgmtSummaryPurpose">A quick review of seasonal patterns, possible extra stock and cash readiness. Use it to decide what to check before ordering.</p>
      <p class="ms-date"><span id="mgmtSummaryDate"></span> · Independent of Overview filters</p></div>
      <button type="button" class="ms-print" id="mgmtSummaryPrint" disabled>Print or save as PDF</button></header>
    <div class="ms-body">
      <p id="mgmtSummaryStatus" class="ms-sub" role="status"></p>
      <div class="ms-grid" id="mgmtSummaryGrid" hidden>
        <section class="ms-strip ms-season" id="mgmtSummarySeason" aria-label="Season watch"></section>
        <div class="ms-cards">
          <section class="ms-card" id="mgmtSummaryMonth" aria-label="Season readiness"></section>
          <section class="ms-card ms-tender" id="mgmtSummaryTender" aria-label="Government order range"></section>
        </div>
        <section class="ms-strip ms-stock" id="mgmtSummaryStock" aria-label="Candidate stock target"></section>
        <details class="ms-details" id="mgmtSummaryDetails"><summary>Details and simple example</summary>
          <div class="ms-explanation">
            <section><h3>What does this brief do?</h3><p>It brings together seasonal context, season readiness and stock targets for a planning discussion. Each section keeps its own source period.</p>
              <ul><li><strong>Season watch:</strong> historical disease and weather patterns help you decide when to prepare; they are not a live outbreak alert.</li>
                <li><strong>Season readiness:</strong> usual routine sales of the linked categories in their disease-peak months compared with their other months. Past sales did not rise in disease seasons, so this is a readiness check, not extra stock.</li>
                <li><strong>Government order range:</strong> historical large-order totals help you review cash readiness. They do not confirm a tender or guarantee an upper limit.</li>
                <li><strong>Stock target:</strong> a candidate level covering one month plus an assumed lead time, with a safety buffer. Check stock on hand and expiry before deciding on purchases.</li></ul></section>
            <section class="ms-example" aria-labelledby="mgmtSummaryExampleTitle"><h3 id="mgmtSummaryExampleTitle">Example only</h3>
              <p>If a category usually sells ₱100,000 a month in its peak months and ₱100,000 in other months, the comparison is 1.00×: the season does not change how much it sells. Use the peak months to confirm supplier stock, lead time and expiry before deciding what to buy.</p>
              <p>These example amounts explain the rule; they are not your stock recommendation or purchase budget.</p></section>
            <section id="mgmtSummaryScenarioDetails"></section>
            <section id="mgmtSummaryReadinessDetails"></section>
            <section id="mgmtSummaryStockDetails"></section>
            <p>${SOURCE_NOTE}</p>
          </div>
        </details>
        <div class="ms-notes" id="mgmtSummaryFoot"><p>For planning review only · Amounts show sales value, not a purchase budget.</p><p class="ms-print-source">${SOURCE_NOTE}</p></div>
      </div>
    </div>`

  host.append(panel)
  const el = (id: string) => panel.querySelector<HTMLElement>('#mgmtSummary' + id)!
  let loaded = false, disposed = false, controller: AbortController | null = null
  const missing = (title: string) => `<div><h3>${title}</h3><p class="ms-missing">Unavailable right now; no substitute values shown.</p></div>`
  const load = async () => {
    if (disposed || loaded) return
    loaded = true; controller = new AbortController(); const signal = controller.signal
    el('Status').textContent = 'Loading planning brief…'
    const [surge, ready, policy] = await Promise.allSettled([getJson<SurgeData>('/api/sales/surge-preparedness', {signal}), getJson<ReadinessData>('/api/sales/readiness', {signal}), getJson<Policy>('/api/sales/prescriptive-policy?lead_days=14', {signal})])
    if (disposed || signal.aborted) return
    const m = now().getMonth() + 1
    el('Date').textContent = `Prepared ${now().toLocaleDateString('en-PH', {year: 'numeric', month: 'long', day: 'numeric'})}`

    if (surge.status === 'fulfilled') {
      const o = monthOutlook(surge.value, 'Territory', m)
      const extras = [o.wet ? 'Rainy month' : '', o.stormy ? `Typhoon season (${o.typhoons} entered PAR in this month, 2021–2024)` : ''].filter(Boolean).join(' · ')
      el('Season').innerHTML = `<div><h3>${MONTH[m - 1]} season watch</h3><span class="ms-badge lv-${o.level}">${LEVEL[o.level]}</span></div>
        <div><p class="ms-label">Typical seasonal peaks</p><p class="ms-peaks">${o.peaks.length ? esc(andList(o.peaks.map(p => diseaseLabel(p.disease)))) : 'No seasonal peak identified'}</p><p class="ms-sub">Historical patterns, not a live outbreak alert.${extras ? ' '+esc(extras) : ''}</p></div>`
      const rows = o.products.map(s => ({label: CATEGORY[s.category] ?? s.category, value: s.mean_routine_php ?? null, other: s.other_months_mean_routine_php ?? null, ratio: s.peak_vs_other_ratio ?? null}))
        .sort((a, b) => (b.value ?? -1) - (a.value ?? -1))
      const ratioText = (r: number | null) => r === null ? 'no comparison' : `${r.toFixed(2)}× other months`
      if (!rows.length) el('Month').innerHTML = `<h3>Season readiness</h3><p class="ms-missing">No linked product category in ${MONTH[m - 1]}.</p>`
      else {
        const {top, ticks} = scale(Math.max(...rows.map(r => r.value ?? 0)))
        const at = (v: number) => `${(v / top) * 100}%`
        const grid = `linear-gradient(to right,${ticks.slice(1).map(t => `transparent calc(${at(t)} - 1px),var(--ms-line) calc(${at(t)} - 1px),var(--ms-line) ${at(t)},transparent ${at(t)}`).join(',')})`
        const higher = rows.filter(r => (r.ratio ?? 0) >= 1.2).length
        el('Month').innerHTML = `<div class="ms-card-head"><h3>Season readiness</h3><span class="ms-tag">Observed sales</span></div>
          <div class="ms-headline"><strong class="ms-big">${higher} of ${rows.length}</strong><span class="ms-sub">linked categories sell 20%+ more in their peak months. Check supplier stock and lead times; past sales did not rise in disease seasons.</span></div>
          <dl class="ms-bars" style="--ms-grid:${grid}">${rows.map((r, i) => `<dt>${esc(r.label)}</dt><dd class="ms-track"><span class="ms-bar${i ? '' : ' ms-lead'}" style="width:${r.value ? at(r.value) : '0%'}"></span></dd><dd class="ms-amt">${r.value === null ? 'Unavailable' : peso(r.value)}</dd>`).join('')}
            <dt class="ms-pad" aria-hidden="true"></dt><dd class="ms-axis" aria-hidden="true">${ticks.map(t => `<span style="left:${at(t)}">${axisLabel(t)}</span>`).join('')}</dd><dd aria-hidden="true"></dd></dl>`
      }
      el('ScenarioDetails').innerHTML = `<h3>Usual sales in peak vs other months</h3><div class="ms-table-wrap" role="region" tabindex="0" aria-label="Usual routine sales in peak and other months"><table>
        <thead><tr><th scope="col">Category</th><th scope="col">Peak months, per month</th><th scope="col">Other months, per month</th><th scope="col">Comparison</th></tr></thead>
        <tbody>${rows.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${r.value === null ? 'Unavailable' : exactPeso.format(r.value)}</td><td>${r.other === null ? 'Unavailable' : exactPeso.format(r.other)}</td><td>${ratioText(r.ratio)}</td></tr>`).join('')}</tbody></table></div>
        <p>Routine sales (large orders excluded), 2021–2025. Observed history for readiness review, not a forecast or a purchase quantity.</p>`
    } else { el('Season').innerHTML = missing('Season watch'); el('Month').innerHTML = missing('Season readiness'); el('ScenarioDetails').innerHTML = missing('Usual sales in peak vs other months') }

    if (ready.status === 'fulfilled') {
      const r = ready.value, last = r.day20.track.at(-1), g = r.government_range, pct = (v: number | null | undefined) => typeof v === 'number' ? v.toFixed(1) + '%' : '—'
      const freqPct = g.window_months > 0 ? Math.max(0, Math.min(100, (g.months_with_large_order / g.window_months) * 100)) : 0
      el('Tender').innerHTML = `<div class="ms-card-head"><h3>Government order range</h3><span class="ms-tag">P10–P90</span></div>
        <strong class="ms-big">${pesoShort(g.p10_php)}–${pesoShort(g.p90_php)}</strong><span class="ms-for">Range for ${period(g.for_period)}</span>
        <div class="ms-range-viz" aria-hidden="true"><div class="ms-range-line"><span class="ms-range-bar"></span><span class="ms-range-open"></span></div>
          <div class="ms-range-caps"><span>${pesoShort(g.p10_php)}</span><span>Can exceed ${pesoShort(g.p90_php)}</span></div></div>
        <p class="ms-sub">Historical large orders; actual orders can exceed this range.</p>
        <div class="ms-freq-bar" aria-hidden="true"><span class="ms-freq-fill" style="width:${freqPct.toFixed(1)}%"></span></div>
        <p class="ms-sub">Large government orders in ${g.months_with_large_order} of ${g.window_months} months</p>`
      el('ReadinessDetails').innerHTML = `<h3>Government range and sales checks</h3><p>10th–90th percentile of ${g.window_months} months' large government-order totals, using sales through ${period(r.latest_period)}.</p>
        <ul>${last ? `<li>${period(last.period)} · ${pesoShort(last.actual_php)} recorded</li><li>Day-20 estimate ${pesoShort(last.estimate_php)}</li>` : '<li>No recorded month in the readiness track</li>'}
        <li>12-month error · ${pct(r.day20.wape_pct)} vs ${pct(r.day20.reference_wape_pct)} for six-month average</li><li>Large government orders in ${g.months_with_large_order} of ${g.window_months} months</li></ul>`
    } else { el('Tender').innerHTML = missing('Government order range'); el('ReadinessDetails').innerHTML = missing('Government range and sales checks') }

    if (policy.status === 'fulfilled') {
      const p = policy.value, top = [...p.families].sort((a, b) => b.order_up_to_php - a.order_up_to_php).slice(0, 3)
      const totalTarget = p.totals.order_up_to_php > 0 ? p.totals.order_up_to_php : 0
      const basePct = totalTarget > 0 ? Math.min(100, Math.max(0, (p.totals.monthly_demand_php / totalTarget) * 100)) : 0
      const bufPct = totalTarget > 0 ? Math.min(100 - basePct, Math.max(0, (p.totals.safety_stock_php / totalTarget) * 100)) : 0
      el('Stock').innerHTML = `<div><h3>Candidate stock target</h3><strong class="ms-big">${pesoShort(p.totals.order_up_to_php)}</strong><p class="ms-sub">${p.totals.families} product families · Assumed ${p.lead_days}-day lead time</p>${totalTarget > 0 ? `<div class="ms-stock-bar" aria-hidden="true"><span class="ms-stock-base" style="width:${basePct.toFixed(1)}%"></span><span class="ms-stock-buf" style="width:${bufPct.toFixed(1)}%"></span></div>` : ''}</div>
        <div><p class="ms-label">Monthly sales base</p><strong class="ms-mid">${pesoShort(p.totals.monthly_demand_php)}</strong><p class="ms-sub">At sales value · ${period(p.origin_period)}</p></div>
        <div><p class="ms-label">Safety buffer</p><strong class="ms-mid">${pesoShort(p.totals.safety_stock_php)}</strong><p class="ms-sub">Allowance for sales variability</p></div>`
      el('StockDetails').innerHTML = `<h3>Stock target details</h3><p>Candidate for planning review, not a purchase order. Target = (${p.lead_days} ÷ 30 + 1) × monthly sales base + safety buffer. Values use the source period ${period(p.origin_period)}.</p>
        <p>Largest family estimates: ${top.length ? esc(top.map(f => f.family).join(', ')) : 'No family estimates'}.</p>`
    } else { el('Stock').innerHTML = missing('Candidate stock target'); el('StockDetails').innerHTML = missing('Stock target details') }

    el('Grid').hidden = false; el('Status').hidden = true; (el('Print') as HTMLButtonElement).disabled = false
  }
  el('Print').addEventListener('click', () => window.print())
  const startWhenReady = () => {
    if (root.dataset.sourceState === 'ready') void load()
  }
  const onSourceReady = () => {
    if (host.classList.contains('active')) void load()
  }
  root.addEventListener('medshield:source-ready', onSourceReady)
  const off = onPageOpen(root, host, 'overview', startWhenReady)
  return () => {
    disposed = true
    controller?.abort()
    root.removeEventListener('medshield:source-ready', onSourceReady)
    off()
    panel.remove()
  }
}
