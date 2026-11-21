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
const pesoShort = (v: number | null | undefined) => kitShort(v).replace(/k$/, 'K')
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
  #mgmtSummary{--ms-navy:#0b2c44;--ms-ink:#0f2a3f;--ms-pale:#f2f7fc;--ms-line:#d3e1ee;--ms-accent:#1570a6;--ms-bar:#156ea6;--ms-bar2:#5a95bd;--ms-muted:#3f5b70;
    padding:0!important;overflow:hidden;border:1px solid var(--ms-line);border-radius:16px;background:#fff;color:var(--ms-ink);min-width:0}
  #mgmtSummary p{margin:0;line-height:1.45}
  #mgmtSummary .ms-banner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 24px;padding:18px 28px;background:var(--ms-navy);color:#fff}
  #mgmtSummary .ms-banner h2{margin:0;font-size:clamp(26px,3.4vw,40px);line-height:1.15;font-weight:700;color:#fff}
  #mgmtSummary .ms-date{margin-top:6px;font-size:15px;color:#d5e3ef}
  #mgmtSummary .ms-print{min-height:44px;padding:8px 36px;border:1px solid #6d8fab;border-radius:8px;background:#163f5e;color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  #mgmtSummary .ms-print:hover:not(:disabled){background:#1d4f75}
  #mgmtSummary .ms-print:focus-visible{outline:2px solid #fff;outline-offset:2px}
  #mgmtSummary .ms-print:disabled{opacity:.6;cursor:not-allowed}
  #mgmtSummary .ms-body{display:grid;gap:16px;padding:16px 22px 18px;min-width:0}
  #mgmtSummary .ms-body>[hidden]{display:none}
  #mgmtSummary .ms-grid{display:grid;gap:16px;min-width:0}
  #mgmtSummary .ms-strip,#mgmtSummary .ms-card{border:1px solid var(--ms-line);border-radius:12px;padding:14px 24px;min-width:0}
  #mgmtSummary .ms-strip{background:var(--ms-pale)}
  #mgmtSummary .ms-card{background:#fff;padding:18px 24px}
  #mgmtSummary h3{margin:0!important;font-size:20px!important;line-height:1.3;font-weight:700;color:var(--ms-ink)}
  #mgmtSummary .ms-label{font-size:14px;font-weight:600;color:var(--ms-muted)}
  #mgmtSummary .ms-sub{font-size:15px;color:var(--ms-muted)}
  #mgmtSummary .ms-big{display:block;font-size:clamp(28px,3.4vw,40px);line-height:1.15;font-weight:800;color:var(--ms-ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
  #mgmtSummary .ms-mid{display:block;font-size:26px;line-height:1.2;font-weight:800;color:var(--ms-ink);font-variant-numeric:tabular-nums}
  #mgmtSummary .ms-missing{font-size:14px;color:var(--ms-muted);margin-top:6px}
  #mgmtSummary .ms-season{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);align-items:center;gap:8px 28px}
  #mgmtSummary .ms-season>div+div{border-left:1px solid var(--ms-line);padding-left:28px}
  #mgmtSummary .ms-season h3{font-weight:500!important}
  #mgmtSummary .ms-badge{display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:700}
  #mgmtSummary .ms-badge::before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor}
  #mgmtSummary .lv-high{background:#fbe7e7;color:#8f2525}#mgmtSummary .lv-medium{background:#fdf0d2;color:#7a4f08}#mgmtSummary .lv-low{background:#e1f2ea;color:#1f6146}
  #mgmtSummary .ms-peaks{font-size:20px;color:var(--ms-ink);margin-top:4px}
  #mgmtSummary .ms-season .ms-sub{margin-top:4px;font-size:14px}
  #mgmtSummary .ms-cards{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1.2fr);gap:16px;min-width:0}
  #mgmtSummary .ms-headline{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 28px;margin:4px 0 14px}
  #mgmtSummary .ms-bars{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content;align-items:center;gap:12px 16px;margin:0}
  #mgmtSummary .ms-bars dt{font-size:16px;font-weight:500;color:var(--ms-ink)}
  #mgmtSummary .ms-bars dd{margin:0}
  #mgmtSummary .ms-track{height:24px;border-left:1px solid var(--ms-line);background:var(--ms-grid)}
  #mgmtSummary .ms-bar{display:block;height:100%;border-radius:0 3px 3px 0;background:var(--ms-bar2)}
  #mgmtSummary .ms-bar.ms-lead{background:var(--ms-bar)}
  #mgmtSummary .ms-amt{font-size:16px;font-weight:600;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  #mgmtSummary .ms-axis{position:relative;height:18px;margin-top:-4px!important;font-size:12px;color:var(--ms-muted);font-variant-numeric:tabular-nums}
  #mgmtSummary .ms-axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
  #mgmtSummary .ms-axis span:first-child{transform:none}
  #mgmtSummary .ms-tender .ms-big{margin-top:4px}
  #mgmtSummary .ms-for{display:block;margin-top:6px;font-size:17px;font-weight:600;color:var(--ms-accent)}
  #mgmtSummary .ms-tender hr{border:0;border-top:1px solid var(--ms-line);margin:14px 0 12px}
  #mgmtSummary .ms-tender ul{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:15px;color:var(--ms-muted)}
  #mgmtSummary .ms-tender li:first-child{font-size:17px;font-weight:600;color:var(--ms-ink)}
  #mgmtSummary .ms-stock{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1.3fr) minmax(0,1.2fr);gap:12px 0}
  #mgmtSummary .ms-stock>div{min-width:0;padding:0 24px}
  #mgmtSummary .ms-stock>div:first-child{padding-left:0}
  #mgmtSummary .ms-stock>div+div{border-left:1px solid var(--ms-line)}
  #mgmtSummary .ms-pair{display:flex;flex-wrap:wrap;gap:8px 64px}
  #mgmtSummary .ms-stock .ms-sub{margin-top:8px}
  #mgmtSummary .ms-stock .ms-mid{margin-top:6px}
  #mgmtSummary .ms-fam{margin-top:6px;font-size:16px;font-weight:600;letter-spacing:.02em;overflow-wrap:anywhere}
  #mgmtSummary .ms-notes{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 24px;margin-top:-6px;padding:0 2px;font-size:13px;color:var(--ms-muted)}
  #mgmtSummary .ms-notes p:first-child{font-weight:600}
  @media(max-width:900px){
    #mgmtSummary .ms-cards,#mgmtSummary .ms-stock,#mgmtSummary .ms-season{grid-template-columns:minmax(0,1fr)}
    #mgmtSummary .ms-season>div+div,#mgmtSummary .ms-stock>div+div{border-left:0;padding-left:0;border-top:1px solid var(--ms-line);padding-top:12px}
    #mgmtSummary .ms-stock>div{padding:0}
  }
  @media(max-width:600px){
    #mgmtSummary .ms-banner{padding:16px}
    #mgmtSummary .ms-print{width:100%}
    #mgmtSummary .ms-body{padding:12px}
    #mgmtSummary .ms-strip,#mgmtSummary .ms-card{padding:14px 16px}
    #mgmtSummary .ms-bars{grid-template-columns:minmax(0,1fr) max-content;gap:4px 12px}
    #mgmtSummary .ms-bars dt{grid-column:1/-1;font-size:15px;margin-top:6px}
    #mgmtSummary .ms-bars dt.ms-pad{display:none}
    #mgmtSummary .ms-pair{gap:8px 32px}
  }
  @media print{
    body:has(#page-overview.active > #mgmtSummary) *{visibility:hidden!important}
    body:has(#page-overview.active > #mgmtSummary) :is(#mgmtSummary,#mgmtSummary *){visibility:visible!important}
    #mgmtSummary{position:absolute;inset:0 auto auto 0;width:100%;box-shadow:none!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    #mgmtSummary :is(button,a,input,select,summary),#mgmtSummaryPrint{display:none!important}
    #mgmtSummary .ms-strip,#mgmtSummary .ms-card{break-inside:avoid}
  }`

/** Overview page: one printable page for management combining season risk, readiness and stock levels. */
export function installManagementSummaryPanel(root: HTMLElement, now = () => new Date()) {
  const host = root.querySelector<HTMLElement>('#page-overview')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card'; panel.id = 'mgmtSummary'; panel.setAttribute('aria-labelledby', 'mgmtSummaryTitle')
  panel.innerHTML = `<style>${CSS}</style>
    <header class="ms-banner"><div><h2 id="mgmtSummaryTitle">Planning brief</h2><p class="ms-date" id="mgmtSummaryDate"></p></div>
      <button type="button" class="ms-print" id="mgmtSummaryPrint" disabled>Print or save as PDF</button></header>
    <div class="ms-body">
      <p id="mgmtSummaryStatus" class="ms-sub" role="status"></p>
      <div class="ms-grid" id="mgmtSummaryGrid" hidden>
        <section class="ms-strip ms-season" id="mgmtSummarySeason" aria-label="Season watch"></section>
        <div class="ms-cards">
          <section class="ms-card" id="mgmtSummaryMonth" aria-label="Extra-stock scenario"></section>
          <section class="ms-card ms-tender" id="mgmtSummaryTender" aria-label="Government tender estimate"></section>
        </div>
        <section class="ms-strip ms-stock" id="mgmtSummaryStock" aria-label="Candidate stock estimate"></section>
        <div class="ms-notes" id="mgmtSummaryFoot"><p>For planning review only. Sources include MedShield Gold sales, DOH and PAGASA.</p>
          <p>Disease and weather inform preparation. Forecasts use sales history (six-month average, mean_6).</p></div>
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
        <div><p class="ms-label">Typical seasonal peaks</p><p class="ms-peaks">${o.peaks.length ? esc(andList(o.peaks.map(p => p.disease))) : 'No outbreak usually peaks now'}</p>${extras ? `<p class="ms-sub">${esc(extras)}</p>` : ''}</div>`
      const rows = o.products.map(s => ({label: CATEGORY[s.category] ?? s.category, value: s.extra_stock_php[UPLIFT] ?? null}))
        .sort((a, b) => (b.value ?? -1) - (a.value ?? -1))
      if (!rows.length) el('Month').innerHTML = `<h3>Extra-stock scenario</h3><p class="ms-missing">No linked product category in ${MONTH[m - 1]}; no scenario to show.</p>`
      else {
        const total = rows.reduce((n, r) => n + (r.value ?? 0), 0)
        const {top, ticks} = scale(Math.max(...rows.map(r => r.value ?? 0)))
        const at = (v: number) => `${(v / top) * 100}%`
        const grid = `linear-gradient(to right,${ticks.slice(1).map(t => `transparent calc(${at(t)} - 1px),var(--ms-line) calc(${at(t)} - 1px),var(--ms-line) ${at(t)},transparent ${at(t)}`).join(',')})`
        el('Month').innerHTML = `<h3>Extra-stock scenario</h3>
          <div class="ms-headline"><strong class="ms-big">${pesoShort(total)}</strong><span class="ms-sub">+${UPLIFT}% scenario assumption</span></div>
          <dl class="ms-bars" style="--ms-grid:${grid}">${rows.map((r, i) => `<dt>${esc(r.label)}</dt><dd class="ms-track"><span class="ms-bar${i ? '' : ' ms-lead'}" style="width:${r.value ? at(r.value) : '0%'}"></span></dd><dd class="ms-amt">${r.value === null ? 'Unavailable' : '+' + peso(r.value)}</dd>`).join('')}
            <dt class="ms-pad" aria-hidden="true"></dt><dd class="ms-axis" aria-hidden="true">${ticks.map(t => `<span style="left:${at(t)}">${axisLabel(t)}</span>`).join('')}</dd><dd aria-hidden="true"></dd></dl>`
      }
    } else { el('Season').innerHTML = missing('Season watch'); el('Month').innerHTML = missing('Extra-stock scenario') }

    if (ready.status === 'fulfilled') {
      const r = ready.value, last = r.day20.track.at(-1), g = r.government_range, pct = (v: number | null | undefined) => typeof v === 'number' ? v.toFixed(1) + '%' : '—'
      el('Tender').innerHTML = `<h3>Government tender estimate</h3><strong class="ms-big">Up to ${pesoShort(g.p90_php)}</strong><span class="ms-for">${period(g.for_period)} estimate</span><hr>
        <ul>${last ? `<li>${period(last.period)} · ${pesoShort(last.actual_php)} recorded</li><li>Day-20 estimate ${pesoShort(last.estimate_php)}</li>` : '<li>No recorded month in the readiness track</li>'}
        <li>12-month error · ${pct(r.day20.wape_pct)} vs ${pct(r.day20.reference_wape_pct)} for six-month average</li><li>Large government orders in ${g.months_with_large_order} of ${g.window_months} months</li></ul>`
    } else el('Tender').innerHTML = missing('Government tender estimate')

    if (policy.status === 'fulfilled') {
      const p = policy.value, top = [...p.families].sort((a, b) => b.order_up_to_php - a.order_up_to_php).slice(0, 3)
      el('Stock').innerHTML = `<div><h3>Candidate stock estimate</h3><strong class="ms-big">${pesoShort(p.totals.order_up_to_php)}</strong><p class="ms-sub">${p.totals.families} product families · ${p.lead_days}-day lead time</p></div>
        <div><div class="ms-pair"><div><p class="ms-label">Expected monthly demand</p><strong class="ms-mid">${pesoShort(p.totals.monthly_demand_php)}</strong></div><div><p class="ms-label">Safety stock</p><strong class="ms-mid">${pesoShort(p.totals.safety_stock_php)}</strong></div></div><p class="ms-sub">At sales value · ${period(p.origin_period)}</p></div>
        <div><p class="ms-label">Largest family estimates</p><p class="ms-fam">${top.length ? esc(top.map(f => f.family).join(', ')) : 'No family estimates'}</p><p class="ms-sub">Candidate for planning review, not a purchase order</p></div>`
    } else el('Stock').innerHTML = missing('Candidate stock estimate')

    el('Grid').hidden = false; el('Status').hidden = true; (el('Print') as HTMLButtonElement).disabled = false
  }
  el('Print').addEventListener('click', () => window.print())
  const off = onPageOpen(root, host, "overview", () => void load())
  return () => {
    disposed = true
    controller?.abort()
    off()
    panel.remove()
  }
}
