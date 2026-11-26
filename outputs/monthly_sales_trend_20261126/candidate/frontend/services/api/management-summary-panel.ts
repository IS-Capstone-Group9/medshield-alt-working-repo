import {getJson} from './api-client'
import {esc, onPageOpen, peso, pesoShort as kitShort} from './panel-kit'
import {monthOutlook, type SurgeData} from './surge-preparedness-panel'
import type {ReadinessData} from './readiness-panel'

type Policy = {origin_period: string; lead_days: number; totals: {families: number; monthly_demand_php: number; safety_stock_php: number; order_up_to_php: number}
  families: {family: string; xyz_class: string; order_up_to_php: number}[]}
const CATEGORY: Record<string, string> = {ANTIBACTERIAL: 'Antibacterials', ANALGESIC_ANTIPYRETIC: 'Fever and pain', RESPIRATORY: 'Respiratory', CRITICAL_CARE: 'Critical care', ANTIPROTOZOAL: 'Antiprotozoals'}
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const LEVEL = {high: 'High risk', medium: 'Watch', low: 'Low risk'} as const
const UPLIFT = '40'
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
  #mgmtSummary{--ms-ink:#0f2a44;--ms-line:#d5dee9;--ms-accent:#1f4e8c;--ms-bar:#2f6db5;--ms-bar2:#7c9cbe;--ms-muted:#526477;
    padding:20px!important;border:1px solid var(--ms-line);border-radius:12px;background:#fff;color:var(--ms-ink);min-width:0}
  #mgmtSummary p{margin:0;line-height:1.45}
  #mgmtSummary .ms-banner{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px 24px;background:#fff;color:var(--ms-ink)}
  #mgmtSummary .ms-banner>div{flex:1;min-width:0}
  #mgmtSummary .ms-banner h2{margin:0;font-size:17px;line-height:1.4;font-weight:700;color:var(--ms-ink)}
  #mgmtSummary .ms-purpose{margin-top:6px;max-width:76ch;font-size:13px;color:var(--ms-muted)}
  #mgmtSummary .ms-date{margin-top:8px;font-size:12px;color:var(--ms-muted)}
  #mgmtSummary .ms-print{min-height:40px;padding:8px 14px;border:1px solid var(--ms-line);border-radius:8px;background:#fff;color:var(--ms-accent);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
  #mgmtSummary .ms-print:hover:not(:disabled){background:#f3f6fa;border-color:#9bafc5}
  #mgmtSummary :is(button,summary):focus-visible{outline:3px solid #2f6db5;outline-offset:3px}
  #mgmtSummary .ms-print:disabled{opacity:.6;cursor:not-allowed}
  #mgmtSummary .ms-body{display:grid;gap:20px;margin-top:20px;min-width:0}
  #mgmtSummary [hidden]{display:none!important}
  #mgmtSummary .ms-grid{display:grid;gap:16px;min-width:0}
  #mgmtSummary .ms-strip,#mgmtSummary .ms-card{border:1px solid var(--ms-line);border-radius:10px;padding:16px;min-width:0;background:#fff}
  #mgmtSummary h3{margin:0!important;font-size:13px!important;line-height:1.5;font-weight:600;color:var(--ms-muted)}
  #mgmtSummary .ms-label{font-size:13px;font-weight:600;color:var(--ms-muted)}
  #mgmtSummary .ms-sub{font-size:13px;color:var(--ms-muted)}
  #mgmtSummary .ms-big{display:block;margin-top:8px;font-size:clamp(21px,1.8vw,28px);line-height:1.2;font-weight:700;letter-spacing:-.025em;color:var(--ms-ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
  #mgmtSummary .ms-mid{display:block;font-size:24px;line-height:1.2;font-weight:700;color:var(--ms-ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
  #mgmtSummary .ms-missing{font-size:13px;color:var(--ms-muted);margin-top:8px}
  #mgmtSummary .ms-season{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);align-items:center;gap:12px 24px}
  #mgmtSummary .ms-season>div+div{border-left:1px solid var(--ms-line);padding-left:24px}
  #mgmtSummary .ms-badge{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:600}
  #mgmtSummary .ms-badge::before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}
  #mgmtSummary .lv-high{background:#fbe7e7;color:#8f2525}#mgmtSummary .lv-medium{background:#fdf0d2;color:#7a4f08}#mgmtSummary .lv-low{background:#e1f2ea;color:#1f6146}
  #mgmtSummary .ms-peaks{font-size:16px;font-weight:600;color:var(--ms-ink);margin-top:4px}
  #mgmtSummary .ms-season .ms-sub{margin-top:6px}
  #mgmtSummary .ms-cards{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1.2fr);gap:20px;min-width:0}
  #mgmtSummary .ms-headline{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 16px;margin:0 0 16px}
  #mgmtSummary .ms-bars{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content;align-items:center;gap:10px 12px;margin:0}
  #mgmtSummary .ms-bars dt{font-size:13px;font-weight:500;color:var(--ms-ink)}
  #mgmtSummary .ms-bars dd{margin:0}
  #mgmtSummary .ms-track{height:18px;border-left:1px solid var(--ms-line);background:var(--ms-grid)}
  #mgmtSummary .ms-bar{display:block;height:100%;border-radius:0 3px 3px 0;background:var(--ms-bar2)}
  #mgmtSummary .ms-bar.ms-lead{background:var(--ms-bar)}
  #mgmtSummary .ms-amt{font-size:13px;font-weight:600;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  #mgmtSummary .ms-axis{position:relative;height:18px;margin-top:-4px!important;font-size:11px;color:var(--ms-muted);font-variant-numeric:tabular-nums}
  #mgmtSummary .ms-axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
  #mgmtSummary .ms-axis span:first-child{transform:none}
  #mgmtSummary .ms-for{display:block;margin:8px 0 12px;font-size:13px;font-weight:500;color:var(--ms-muted)}
  #mgmtSummary .ms-tender .ms-sub+.ms-sub{margin-top:8px}
  #mgmtSummary .ms-stock{display:grid;grid-template-columns:minmax(0,1.4fr) repeat(2,minmax(0,1fr));gap:16px 0;align-items:start}
  #mgmtSummary .ms-stock>div{min-width:0;padding:0 20px}
  #mgmtSummary .ms-stock>div:first-child{padding-left:0}
  #mgmtSummary .ms-stock>div+div{border-left:1px solid var(--ms-line)}
  #mgmtSummary .ms-stock .ms-sub{margin-top:8px}
  #mgmtSummary .ms-stock .ms-mid{margin-top:8px}
  #mgmtSummary .ms-details{border-top:1px solid var(--ms-line);padding-top:12px;min-width:0}
  #mgmtSummary .ms-details>summary{cursor:pointer;color:var(--ms-accent);font-size:13px;font-weight:600;min-height:40px;align-content:center}
  #mgmtSummary .ms-explanation{display:grid;gap:16px;padding-top:12px;min-width:0;font-size:13px;color:var(--ms-muted)}
  #mgmtSummary .ms-explanation h3{color:var(--ms-ink);margin-bottom:6px!important}
  #mgmtSummary .ms-explanation ul{margin:8px 0 0;padding-left:20px;display:grid;gap:6px}
  #mgmtSummary .ms-example{border-left:3px solid #9bafc5;padding:4px 0 4px 14px}
  #mgmtSummary .ms-table-wrap{overflow-x:auto;max-width:100%}
  #mgmtSummary table{width:100%;border-collapse:collapse;font-size:12px}
  #mgmtSummary th,#mgmtSummary td{padding:10px 8px;text-align:right;border-bottom:1px solid var(--ms-line);vertical-align:top}
  #mgmtSummary :is(th,td):first-child{text-align:left}
  #mgmtSummary .ms-notes{font-size:12px;color:var(--ms-muted)}
  #mgmtSummary .ms-print-source{display:none}
  @media(max-width:900px){
    #mgmtSummary .ms-cards,#mgmtSummary .ms-stock,#mgmtSummary .ms-season{grid-template-columns:minmax(0,1fr)}
    #mgmtSummary .ms-season>div+div,#mgmtSummary .ms-stock>div+div{border-left:0;padding-left:0;border-top:1px solid var(--ms-line);padding-top:12px}
    #mgmtSummary .ms-stock>div{padding:0}
  }
  @media(max-width:600px){
    #mgmtSummary .ms-print{width:100%}
    #mgmtSummary .ms-banner>div{flex-basis:100%}
    #mgmtSummary .ms-bars{grid-template-columns:minmax(0,1fr) max-content;gap:4px 12px}
    #mgmtSummary .ms-bars dt{grid-column:1/-1;margin-top:6px}
    #mgmtSummary .ms-bars dt.ms-pad{display:none}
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
    <header class="ms-banner"><div><h2 class="chart-title" id="mgmtSummaryTitle">Planning brief</h2>
      <p class="ms-purpose" id="mgmtSummaryPurpose">A quick review of seasonal patterns, possible extra stock and cash readiness. Use it to decide what to check before ordering.</p>
      <p class="ms-date"><span id="mgmtSummaryDate"></span> · Independent of Overview filters</p></div>
      <button type="button" class="ms-print" id="mgmtSummaryPrint" disabled>Print or save as PDF</button></header>
    <div class="ms-body">
      <p id="mgmtSummaryStatus" class="ms-sub" role="status"></p>
      <div class="ms-grid" id="mgmtSummaryGrid" hidden>
        <section class="ms-strip ms-season" id="mgmtSummarySeason" aria-label="Season watch"></section>
        <div class="ms-cards">
          <section class="ms-card" id="mgmtSummaryMonth" aria-label="Extra-stock scenario"></section>
          <section class="ms-card ms-tender" id="mgmtSummaryTender" aria-label="Government order range"></section>
        </div>
        <section class="ms-strip ms-stock" id="mgmtSummaryStock" aria-label="Candidate stock target"></section>
        <details class="ms-details" id="mgmtSummaryDetails"><summary>Details and simple example</summary>
          <div class="ms-explanation">
            <section><h3>What does this brief do?</h3><p>It brings together seasonal context, extra-stock scenarios and stock targets for a planning discussion. Each section keeps its own source period.</p>
              <ul><li><strong>Season watch:</strong> historical disease and weather patterns help you decide when to prepare; they are not a live outbreak alert.</li>
                <li><strong>Extra-stock scenario:</strong> a fixed +40% assumption applied to the linked categories' historical monthly sales base.</li>
                <li><strong>Government order range:</strong> historical large-order totals help you review cash readiness. They do not confirm a tender or guarantee an upper limit.</li>
                <li><strong>Stock target:</strong> a candidate level covering one month plus an assumed lead time, with a safety buffer. Check stock on hand and expiry before deciding on purchases.</li></ul></section>
            <section class="ms-example" aria-labelledby="mgmtSummaryExampleTitle"><h3 id="mgmtSummaryExampleTitle">Example only</h3>
              <p>If a category has a ₱100,000 historical monthly sales base, a +40% scenario shows ₱40,000 extra at sales value. Review existing stock, expiry and supplier lead time before deciding what to buy.</p>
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
        <div><p class="ms-label">Typical seasonal peaks</p><p class="ms-peaks">${o.peaks.length ? esc(andList(o.peaks.map(p => p.disease))) : 'No seasonal peak identified'}</p><p class="ms-sub">Historical patterns, not a live outbreak alert.${extras ? ' '+esc(extras) : ''}</p></div>`
      const rows = o.products.map(s => ({label: CATEGORY[s.category] ?? s.category, base: s.mean_routine_php, value: s.extra_stock_php[UPLIFT] ?? null}))
        .sort((a, b) => (b.value ?? -1) - (a.value ?? -1))
      if (!rows.length) el('Month').innerHTML = `<h3>Extra-stock scenario</h3><p class="ms-missing">No linked product category in ${MONTH[m - 1]}; no scenario to show.</p>`
      else {
        const total = rows.every(r => r.value !== null) ? rows.reduce((n, r) => n + r.value!, 0) : null
        const {top, ticks} = scale(Math.max(...rows.map(r => r.value ?? 0)))
        const at = (v: number) => `${(v / top) * 100}%`
        const grid = `linear-gradient(to right,${ticks.slice(1).map(t => `transparent calc(${at(t)} - 1px),var(--ms-line) calc(${at(t)} - 1px),var(--ms-line) ${at(t)},transparent ${at(t)}`).join(',')})`
        el('Month').innerHTML = `<h3>Extra-stock scenario</h3>
          <div class="ms-headline"><strong class="ms-big">${total === null ? 'Unavailable' : pesoShort(total)}</strong><span class="ms-sub">+${UPLIFT}% scenario assumption</span></div>
          <dl class="ms-bars" style="--ms-grid:${grid}">${rows.map((r, i) => `<dt>${esc(r.label)}</dt><dd class="ms-track"><span class="ms-bar${i ? '' : ' ms-lead'}" style="width:${r.value ? at(r.value) : '0%'}"></span></dd><dd class="ms-amt">${r.value === null ? 'Unavailable' : '+' + peso(r.value)}</dd>`).join('')}
            <dt class="ms-pad" aria-hidden="true"></dt><dd class="ms-axis" aria-hidden="true">${ticks.map(t => `<span style="left:${at(t)}">${axisLabel(t)}</span>`).join('')}</dd><dd aria-hidden="true"></dd></dl>
          ${total === null ? '<p class="ms-missing">Some category values are missing; a complete extra-stock total is unavailable.</p>' : ''}`
      }
      el('ScenarioDetails').innerHTML = `<h3>Extra-stock values</h3><div class="ms-table-wrap" role="region" tabindex="0" aria-label="Exact extra-stock scenario values"><table>
        <thead><tr><th scope="col">Category</th><th scope="col">Historical monthly base</th><th scope="col">Extra at +${UPLIFT}%</th></tr></thead>
        <tbody>${rows.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${r.base === null ? 'Unavailable' : exactPeso.format(r.base)}</td><td>${r.value === null ? 'Unavailable' : exactPeso.format(r.value)}</td></tr>`).join('')}</tbody></table></div>
        <p>The buffer is an assumption for review, not a disease-driven sales forecast. The chart uses the same category values.</p>`
    } else { el('Season').innerHTML = missing('Season watch'); el('Month').innerHTML = missing('Extra-stock scenario'); el('ScenarioDetails').innerHTML = missing('Extra-stock values') }

    if (ready.status === 'fulfilled') {
      const r = ready.value, last = r.day20.track.at(-1), g = r.government_range, pct = (v: number | null | undefined) => typeof v === 'number' ? v.toFixed(1) + '%' : '—'
      el('Tender').innerHTML = `<h3>Government order range</h3><strong class="ms-big">${pesoShort(g.p10_php)}–${pesoShort(g.p90_php)}</strong><span class="ms-for">Range for ${period(g.for_period)}</span>
        <p class="ms-sub">Historical large orders; actual orders can exceed this range.</p><p class="ms-sub">Large government orders in ${g.months_with_large_order} of ${g.window_months} months</p>`
      el('ReadinessDetails').innerHTML = `<h3>Government range and sales checks</h3><p>10th–90th percentile of ${g.window_months} months' large government-order totals, using sales through ${period(r.latest_period)}.</p>
        <ul>${last ? `<li>${period(last.period)} · ${pesoShort(last.actual_php)} recorded</li><li>Day-20 estimate ${pesoShort(last.estimate_php)}</li>` : '<li>No recorded month in the readiness track</li>'}
        <li>12-month error · ${pct(r.day20.wape_pct)} vs ${pct(r.day20.reference_wape_pct)} for six-month average</li><li>Large government orders in ${g.months_with_large_order} of ${g.window_months} months</li></ul>`
    } else { el('Tender').innerHTML = missing('Government order range'); el('ReadinessDetails').innerHTML = missing('Government range and sales checks') }

    if (policy.status === 'fulfilled') {
      const p = policy.value, top = [...p.families].sort((a, b) => b.order_up_to_php - a.order_up_to_php).slice(0, 3)
      el('Stock').innerHTML = `<div><h3>Candidate stock target</h3><strong class="ms-big">${pesoShort(p.totals.order_up_to_php)}</strong><p class="ms-sub">${p.totals.families} product families · Assumed ${p.lead_days}-day lead time</p></div>
        <div><p class="ms-label">Monthly sales base</p><strong class="ms-mid">${pesoShort(p.totals.monthly_demand_php)}</strong><p class="ms-sub">At sales value · ${period(p.origin_period)}</p></div>
        <div><p class="ms-label">Safety buffer</p><strong class="ms-mid">${pesoShort(p.totals.safety_stock_php)}</strong><p class="ms-sub">Allowance for sales variability</p></div>`
      el('StockDetails').innerHTML = `<h3>Stock target details</h3><p>Candidate for planning review, not a purchase order. Target = (${p.lead_days} ÷ 30 + 1) × monthly sales base + safety buffer. Values use the source period ${period(p.origin_period)}.</p>
        <p>Largest family estimates: ${top.length ? esc(top.map(f => f.family).join(', ')) : 'No family estimates'}.</p>`
    } else { el('Stock').innerHTML = missing('Candidate stock target'); el('StockDetails').innerHTML = missing('Stock target details') }

    el('Grid').hidden = false; el('Status').hidden = true; (el('Print') as HTMLButtonElement).disabled = false
  }
  el('Print').addEventListener('click', () => window.print())
  const off = onPageOpen(root, host, 'overview', () => void load())
  return () => {
    disposed = true
    controller?.abort()
    off()
    panel.remove()
  }
}
