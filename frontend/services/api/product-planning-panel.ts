import {getJson} from './api-client'

type Count = {flag: string; labels: number; net_php_24m: number}
type Item = {product: string; business_category: string | null; generic: string | null; abc: string; months_sold: number; net_php_24m: number; last_sold: string | null; flag: string; reason: string}
type Family = {family: string; business_category: string | null; months_sold_last_6: number; probability: number; outlook: string; net_php_12m: number}
type Ingredient = {ingredient: string; atc_group: string | null; point_php: number; low_php: number; high_php: number}
type Planning = {latest_month: string; target_month: string
  reduce: {counts: Count[]; items: Item[]; list_limit_per_flag: number}
  predict: {families: Family[]; validated: {auc_candidate: number; brier_candidate: number; brier_baseline: number; cases: number}}
  forecast: {ingredients: Ingredient[]; total_point_php: number; backtest: {test_wape_pct: number; test_bias_pct: number; test_inside_range_pct: number; cases_test: number}}}
type Pillar = 'reduce' | 'predict' | 'forecast'

const peso = (v: number) => '₱' + Math.round(v).toLocaleString('en-PH')
const mPeso = (v: number) => Math.abs(v) >= 1e6 ? '₱' + (v / 1e6).toFixed(1) + 'M' : peso(v)
const month = (k: string) => new Date(k + '-01T00:00:00Z').toLocaleDateString('en-PH', {month: 'short', year: 'numeric', timeZone: 'UTC'})
const csvCell = (v: unknown) => /[",\r\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? '')
const FLAG: Record<string, [string, string]> = {
  consolidate: ['Consolidate', 'Same generic, strength and form as a better-selling label'],
  slow_mover: ['Slow mover', 'Class C, sold in 3 or fewer of the last 24 months'],
  non_core: ['Non-core', 'Non-medical goods and services'],
  dormant: ['Dormant', 'No sale since before January 2025'],
  keep: ['Keep', 'Active pharmacy, hospital and medical lines'],
}
const FLAG_ORDER = ['keep', 'consolidate', 'slow_mover', 'non_core', 'dormant'] as const
const FLAG_COLOR: Record<string, { bg: string; text: string }> = {
  keep: { bg: '#0f2a44', text: '#ffffff' },
  consolidate: { bg: '#1e4066', text: '#ffffff' },
  slow_mover: { bg: '#3b5b7a', text: '#ffffff' },
  non_core: { bg: '#64748b', text: '#ffffff' },
  dormant: { bg: '#cbd5e1', text: '#334155' },
}

const STYLE = `.plan-panel{min-width:0}
  #planPanel .plan-headline{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:4px;margin:10px 0 12px;list-style:none;border:1px solid #cbd2d9;border-radius:10px;background:#f8fafc}
  @media (max-width:720px){#planPanel .plan-headline{grid-template-columns:minmax(0,1fr)}}
  #planPanel .plan-headline li{padding:0!important;border:0!important;background:transparent!important;display:flex!important}
  #planPanel .plan-pillar-btn{width:100%!important;height:auto!important;min-height:46px!important;flex:1 1 auto;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:2px!important;text-align:left!important;white-space:normal!important;padding:8px 12px!important;border:1px solid transparent!important;border-radius:7px!important;background:transparent!important;color:#334e68!important;cursor:pointer;line-height:1.25!important;transition:background-color 180ms ease,color 180ms ease,border-color 180ms ease}
  #planPanel .plan-pillar-btn:hover:not([aria-pressed="true"]){border-color:rgba(15,42,68,0.28)!important;color:#0f2a44!important}
  #planPanel .plan-pillar-btn[aria-pressed="true"]{background:#0f2a44!important;border-color:#0f2a44!important;color:#ffffff!important}
  #planPanel .plan-pillar-kicker{font-size:11px;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;opacity:0.78}
  #planPanel .plan-pillar-val{display:block;font-size:14px;font-weight:700;line-height:1.25}
  #planPanel .plan-pillar-section{margin-top:0}
  #planPanel .plan-pillar-section[hidden]{display:none!important}
  @keyframes planSplitIn{from{opacity:0;transform:translate3d(8px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}
  .plan-split-enter{animation:planSplitIn 220ms cubic-bezier(0.22,1,0.36,1) both}
  @media (prefers-reduced-motion:reduce){.plan-split-enter{animation:none!important}}
  .plan-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:stretch}
  @media (max-width:860px){.plan-split{grid-template-columns:minmax(0,1fr)}}
  .plan-split-chart{border:1px solid var(--border,#e2e8f0);border-radius:10px;padding:14px;background:#f8fafc;display:flex;flex-direction:column;justify-content:space-between;gap:12px}
  .plan-split-list{border:1px solid var(--border,#e2e8f0);border-radius:10px;padding:14px;background:#ffffff;display:flex;flex-direction:column;justify-content:space-between;gap:10px}
  .plan-box-kicker{font-size:11.5px;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;color:#526477;margin:0}
  .plan-box-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
  .plan-vis-rows{display:flex;flex-direction:column;gap:10px}
  .plan-vis-row{display:flex;flex-direction:column;gap:4px}
  .plan-vis-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:600;color:#0f2a44}
  .plan-vis-head span:last-child{color:#526477;font-weight:500}
  .plan-stack-bar{height:18px;width:100%;border-radius:5px;overflow:hidden;display:flex;background:#e2e8f0}
  .plan-stack-seg{height:100%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;min-width:0}
  .plan-vis-legend{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;color:#475569}
  .plan-vis-chip{display:inline-flex;align-items:center;gap:5px;font:inherit;color:inherit;background:transparent;border:0;padding:2px 4px;border-radius:4px}
  .plan-vis-chip[data-flag-pick]{cursor:pointer}.plan-vis-chip[data-flag-pick]:hover{background:#e8f1fc;color:#0f2a44}
  .plan-vis-dot{width:9px;height:9px;border-radius:2px;flex-shrink:0}
  .plan-hbar-list{display:flex;flex-direction:column;gap:10px}
  .plan-hbar-row{display:grid;grid-template-columns:72px minmax(0,1fr) 44px;align-items:center;gap:10px;font-size:12.5px}
  .plan-hbar-track{height:10px;border-radius:999px;background:#e2e8f0;overflow:hidden}
  .plan-hbar-fill{display:block;height:100%;border-radius:999px}
  .plan-hbar-num{font-weight:700;text-align:right;font-variant-numeric:tabular-nums;color:#0f2a44}
  .plan-fbar-row{display:grid;grid-template-columns:minmax(0,98px) minmax(0,1fr) 68px;align-items:center;gap:10px;font-size:12.5px}
  .plan-fbar-name{font-weight:600;color:#0f2a44;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .plan-range-track{position:relative;width:100%;height:14px;display:flex;align-items:center}
  .plan-range-rail{width:100%;height:2px;background:#cbd5e1;border-radius:2px}
  .plan-range-band{position:absolute;height:7px;border-radius:999px;background:#64748b}
  .plan-range-point{position:absolute;width:10px;height:10px;border-radius:999px;background:#0f2a44;border:2px solid #ffffff;box-shadow:0 0 0 1px rgba(15,42,68,0.25);transform:translateX(-50%)}
  .plan-top-list{list-style:none;margin:0;padding:0;border-top:1px solid #eef2f6}
  .plan-top-list li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #eef2f6;font-size:12.5px}
  .plan-top-main{min-width:0;display:flex;flex-direction:column;gap:2px}
  .plan-top-name{font-weight:700;color:#0f2a44;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .plan-top-sub{font-size:11.5px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .plan-top-val{font-weight:700;color:#0f2a44;font-variant-numeric:tabular-nums;white-space:nowrap;flex-shrink:0}
  .plan-list-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:#64748b}
  .plan-link-btn{background:transparent!important;border:0!important;padding:2px 0!important;height:auto!important;color:#0f2a44!important;font-size:12px!important;font-weight:700!important;text-decoration:underline;cursor:pointer}
  .plan-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .plan-controls select,.plan-controls button{padding:5px 9px;height:auto;font-size:12px;border:1px solid var(--border,#cad2da);border-radius:6px;background:var(--bg-card,#fff);color:inherit;max-width:100%;cursor:pointer}
  .plan-full-wrap{margin-top:12px;border:1px solid var(--border,#e2e8f0);border-radius:10px;padding:12px;background:#ffffff}
  .plan-full-wrap[hidden]{display:none!important}
  .plan-scroll{max-height:380px;overflow:auto}.plan-panel table{width:100%;border-collapse:collapse;font-size:12.5px}
  .plan-panel th,.plan-panel td{padding:6px 8px;text-align:left;border-top:1px solid var(--border,#e3e8ee);overflow-wrap:anywhere}
  .plan-panel .num{text-align:right;font-variant-numeric:tabular-nums}.plan-note{font-size:12px;color:var(--text-secondary,#526477);margin:8px 0 0}
  .plan-prob-cell{display:inline-flex;align-items:center;justify-content:flex-end;gap:8px;min-width:104px}
  .plan-prob-track{width:52px;height:6px;border-radius:999px;background:#cbd5e1;overflow:hidden;flex-shrink:0;display:block}
  .plan-prob-fill{display:block;height:100%;border-radius:999px}
  .plan-outlook-text{font-weight:600;text-transform:capitalize;color:#0f2a44}
  .plan-outlook-unlikely{color:#64748b;font-weight:500}
  .plan-panel :focus-visible{outline:2px solid #2f6db5;outline-offset:2px}
  html[data-theme="dark"] #planPanel .plan-headline{background:#111f2b;border-color:#294253}
  html[data-theme="dark"] #planPanel .plan-pillar-btn{color:#bdd1dc!important}
  html[data-theme="dark"] #planPanel .plan-pillar-btn[aria-pressed="true"]{background:#1c4e74!important;border-color:#1c4e74!important;color:#ffffff!important}
  html[data-theme="dark"] .plan-split-chart{background:#14283b;border-color:#223848}
  html[data-theme="dark"] .plan-split-list,html[data-theme="dark"] .plan-full-wrap{background:#102131;border-color:#223848}
  html[data-theme="dark"] .plan-vis-head,html[data-theme="dark"] .plan-top-name,html[data-theme="dark"] .plan-top-val,html[data-theme="dark"] .plan-hbar-num,html[data-theme="dark"] .plan-fbar-name,html[data-theme="dark"] .plan-outlook-text,html[data-theme="dark"] .plan-link-btn{color:#edf6fb!important}
  html[data-theme="dark"] .plan-vis-head span:last-child,html[data-theme="dark"] .plan-vis-legend,html[data-theme="dark"] .plan-top-sub,html[data-theme="dark"] .plan-list-foot,html[data-theme="dark"] .plan-outlook-unlikely{color:#bdd1dc}
  html[data-theme="dark"] .plan-stack-bar,html[data-theme="dark"] .plan-hbar-track,html[data-theme="dark"] .plan-prob-track,html[data-theme="dark"] .plan-range-rail{background:#223848}
  html[data-theme="dark"] .plan-range-band{background:#2f6db5}
  html[data-theme="dark"] .plan-range-point{background:#63a4db;border-color:#102131}`

function fill(table: HTMLTableElement, head: [string, boolean][], rows: (string | number)[][]) {
  table.replaceChildren(); const tr = table.createTHead().insertRow()
  for (const [h, n] of head) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = h; if (n) th.className = 'num'; tr.append(th) }
  const body = table.createTBody()
  for (const row of rows) { const r = body.insertRow(); row.forEach((v, i) => { const td = r.insertCell(); td.textContent = String(v); if (head[i][1]) td.className = 'num' }) }
}

function download(name: string, head: string[], rows: unknown[][]) {
  const url = URL.createObjectURL(new Blob(['\ufeff' + [head, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n')], {type: 'text/csv;charset=utf-8'}))
  const a = Object.assign(document.createElement('a'), {href: url, download: name}); a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Products → Planning studies: Option 3 (Chart + Top 4 Split) for reduce, predict, and forecast.
 * Keeps full tables expandable on demand and preserves CSV exports and explicit unavailable states.
 */
export function installProductPlanningPanel(root: HTMLElement) {
  const products = root.querySelector<HTMLElement>('#page-products')
  if (!products || products.querySelector('#planPanel')) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card plan-panel'; panel.id = 'planPanel'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Product planning: reduce, predict, forecast</h2>
    <p id="planStatus" role="status">Loading product planning…</p>
    <p id="planSummary" class="analytical-finding" data-summary-keep hidden></p>
    <ul class="plan-headline" id="planHeadline" data-summary-keep></ul>

    <section class="plan-pillar-section" id="planReduceSection" data-plan-section="reduce" data-summary-keep aria-label="Reduce: products to review">
      <div class="plan-split">
        <div class="plan-split-chart" id="planReduceVisual"></div>
        <div class="plan-split-list">
          <div class="plan-box-head">
            <span class="plan-box-kicker">Top 4 to review</span>
            <div class="plan-controls">
              <label for="planFlag" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden">Flag filter</label>
              <select id="planFlag"><option value="consolidate">Consolidate</option><option value="slow_mover">Slow movers</option><option value="non_core">Non-core</option></select>
              <button type="button" id="planReduceExport" class="btn btn-secondary" disabled>Export CSV</button>
            </div>
          </div>
          <ul class="plan-top-list" id="planReduceTop"></ul>
          <div class="plan-list-foot">
            <span id="planReduceFoot"></span>
            <button type="button" class="plan-link-btn" id="planReduceToggle" aria-expanded="false" aria-controls="planReduceFull">View full table</button>
          </div>
        </div>
      </div>
      <div class="plan-full-wrap" id="planReduceFull" hidden>
        <div class="plan-scroll" tabindex="0" role="region" aria-label="Products to review"><table id="planReduceTable"></table></div>
        <p class="plan-note" id="planReduceNote"></p>
      </div>
    </section>

    <section class="plan-pillar-section" id="planPredictSection" data-plan-section="predict" data-summary-keep hidden aria-label="Predict: top product families">
      <div class="plan-split">
        <div class="plan-split-chart" id="planPredictVisual"></div>
        <div class="plan-split-list">
          <div class="plan-box-head">
            <span class="plan-box-kicker">Top 4 likely to sell</span>
            <div class="plan-controls">
              <button type="button" id="planPredictExport" class="btn btn-secondary" disabled>Export CSV</button>
            </div>
          </div>
          <ul class="plan-top-list" id="planPredictTop"></ul>
          <div class="plan-list-foot">
            <span id="planPredictFoot"></span>
            <button type="button" class="plan-link-btn" id="planPredictToggle" aria-expanded="false" aria-controls="planPredictFull">View full table</button>
          </div>
        </div>
      </div>
      <div class="plan-full-wrap" id="planPredictFull" hidden>
        <div class="plan-scroll" tabindex="0" role="region" aria-label="Chance each top family sells next month"><table id="planPredictTable"></table></div>
        <p class="plan-note" id="planPredictNote"></p>
      </div>
    </section>

    <section class="plan-pillar-section" id="planForecastSection" data-plan-section="forecast" data-summary-keep hidden aria-label="Forecast: steady medicines">
      <div class="plan-split">
        <div class="plan-split-chart" id="planForecastVisual"></div>
        <div class="plan-split-list">
          <div class="plan-box-head">
            <span class="plan-box-kicker">Top 4 steady medicines</span>
            <div class="plan-controls">
              <button type="button" id="planForecastExport" class="btn btn-secondary" disabled>Export CSV</button>
            </div>
          </div>
          <ul class="plan-top-list" id="planForecastTop"></ul>
          <div class="plan-list-foot">
            <span id="planForecastFoot"></span>
            <button type="button" class="plan-link-btn" id="planForecastToggle" aria-expanded="false" aria-controls="planForecastFull">View full table</button>
          </div>
        </div>
      </div>
      <div class="plan-full-wrap" id="planForecastFull" hidden>
        <div class="plan-scroll" tabindex="0" role="region" aria-label="Routine sales forecast for steady medicines"><table id="planForecastTable"></table></div>
        <p class="plan-note" id="planForecastNote"></p>
      </div>
    </section>

    <p class="plan-note" data-summary-keep>Review prompts and planning figures only. They do not approve delisting, purchases or stock levels; check stock, lead times and expiry first.</p>`
  products.append(panel)

  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, data: Planning | null = null
  let activePillar: Pillar = 'reduce'

  const wireFullToggle = (btnId: string, wrapId: string) => {
    const btn = q<HTMLButtonElement>(btnId)
    const wrap = q(wrapId)
    btn.addEventListener('click', () => {
      const opening = wrap.hidden
      wrap.hidden = !opening
      btn.setAttribute('aria-expanded', String(opening))
      btn.textContent = opening ? 'Hide full table' : 'View full table'
    })
  }
  wireFullToggle('planReduceToggle', 'planReduceFull')
  wireFullToggle('planPredictToggle', 'planPredictFull')
  wireFullToggle('planForecastToggle', 'planForecastFull')

  const selectPillar = (pillar: Pillar, animate = true) => {
    activePillar = pillar
    for (const btn of panel.querySelectorAll<HTMLButtonElement>('[data-plan-pillar]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.planPillar === pillar))
    }
    for (const sec of panel.querySelectorAll<HTMLElement>('[data-plan-section]')) {
      const show = sec.dataset.planSection === pillar
      sec.hidden = !show
      if (show && animate) {
        sec.classList.remove('plan-split-enter')
        void sec.offsetWidth
        sec.classList.add('plan-split-enter')
      }
    }
  }

  const renderTopList = (listEl: HTMLElement, rows: Array<{ name: string; sub: string; val: string }>) => {
    listEl.replaceChildren(...rows.map(r => {
      const li = document.createElement('li')
      li.innerHTML = '<div class="plan-top-main"><span class="plan-top-name"></span><span class="plan-top-sub"></span></div><span class="plan-top-val"></span>'
      li.querySelector('.plan-top-name')!.textContent = r.name
      li.querySelector('.plan-top-sub')!.textContent = r.sub
      li.querySelector('.plan-top-val')!.textContent = r.val
      return li
    }))
  }

  const renderReduce = () => {
    if (!data) return
    const flag = q<HTMLSelectElement>('planFlag').value
    const rows = data.reduce.items.filter(i => i.flag === flag)
    renderTopList(q('planReduceTop'), rows.slice(0, 4).map(i => ({
      name: i.product,
      sub: i.reason,
      val: peso(i.net_php_24m),
    })))
    const total = data.reduce.counts.find(c => c.flag === flag)?.labels ?? 0
    q('planReduceFoot').textContent = `${FLAG[flag]?.[0] ?? flag}: ${total.toLocaleString('en-PH')} labels`
    fill(q<HTMLTableElement>('planReduceTable'), [['Product', false], ['Category', false], ['Class (24 mo)', false], ['Months sold', true], ['Sales, 24 months', true], ['Last sold', false], ['Why', false]],
      rows.map(i => [i.product, i.business_category ?? '–', i.abc, i.months_sold, peso(i.net_php_24m), i.last_sold ? month(i.last_sold) : '–', i.reason]))
    q('planReduceNote').textContent = `${FLAG[flag][1]}. Showing ${rows.length.toLocaleString()} of ${total.toLocaleString()} labels, highest sales first. Flags are prompts for owner review.`
  }

  const renderReduceVisual = (counts: Count[]) => {
    const host = q('planReduceVisual')
    const byFlag = new Map(counts.map(c => [c.flag, c]))
    const ordered = FLAG_ORDER.map(flag => byFlag.get(flag)).filter((c): c is Count => Boolean(c))
    const totalLabels = ordered.reduce((s, c) => s + Math.max(0, c.labels), 0)
    const totalSales = ordered.reduce((s, c) => s + Math.max(0, c.net_php_24m), 0)
    host.replaceChildren()
    if (totalLabels <= 0) return

    const keepCount = byFlag.get('keep')?.labels ?? 0
    const keepSales = Math.max(0, byFlag.get('keep')?.net_php_24m ?? 0)
    const flaggedPct = Math.round(((totalLabels - keepCount) / totalLabels) * 100)
    const keepSalesPct = totalSales > 0 ? Math.round((keepSales / totalSales) * 100) : 0

    const title = document.createElement('p')
    title.className = 'plan-box-kicker'
    title.textContent = 'Catalog vs. 24-month sales share'
    host.append(title)

    const buildBar = (values: Array<{ flag: string; share: number; tip: string }>) => {
      const bar = document.createElement('div'); bar.className = 'plan-stack-bar'
      for (const seg of values) {
        if (seg.share <= 0) continue
        const el = document.createElement('div'); el.className = 'plan-stack-seg'
        const palette = FLAG_COLOR[seg.flag] ?? { bg: '#64748b', text: '#fff' }
        el.style.width = `${seg.share.toFixed(2)}%`; el.style.background = palette.bg; el.style.color = palette.text
        el.title = seg.tip
        if (seg.share >= 10) el.textContent = `${Math.round(seg.share)}%`
        bar.append(el)
      }
      return bar
    }

    const rowsWrap = document.createElement('div'); rowsWrap.className = 'plan-vis-rows'
    const row1 = document.createElement('div'); row1.className = 'plan-vis-row'
    row1.innerHTML = `<div class="plan-vis-head"><span>SKU labels (${totalLabels.toLocaleString('en-PH')})</span><span>${flaggedPct}% flagged</span></div>`
    row1.append(buildBar(ordered.map(c => ({ flag: c.flag, share: (Math.max(0, c.labels) / totalLabels) * 100, tip: `${FLAG[c.flag]?.[0] ?? c.flag}: ${c.labels.toLocaleString('en-PH')} labels` }))))
    rowsWrap.append(row1)

    if (totalSales > 0) {
      const row2 = document.createElement('div'); row2.className = 'plan-vis-row'
      row2.innerHTML = `<div class="plan-vis-head"><span>24m net sales (${mPeso(totalSales)})</span><span>${keepSalesPct}% from Keep</span></div>`
      row2.append(buildBar(ordered.map(c => ({ flag: c.flag, share: (Math.max(0, c.net_php_24m) / totalSales) * 100, tip: `${FLAG[c.flag]?.[0] ?? c.flag}: ${mPeso(c.net_php_24m)}` }))))
      rowsWrap.append(row2)
    }
    host.append(rowsWrap)

    const legend = document.createElement('div'); legend.className = 'plan-vis-legend'
    for (const c of ordered) {
      const pickable = c.flag === 'consolidate' || c.flag === 'slow_mover' || c.flag === 'non_core'
      const chip = document.createElement(pickable ? 'button' : 'span')
      if (chip instanceof HTMLButtonElement) {
        chip.type = 'button'; chip.dataset.flagPick = c.flag
        chip.addEventListener('click', () => { q<HTMLSelectElement>('planFlag').value = c.flag; renderReduce() })
      }
      chip.className = 'plan-vis-chip'
      const dot = document.createElement('span'); dot.className = 'plan-vis-dot'; dot.style.background = (FLAG_COLOR[c.flag] ?? { bg: '#64748b' }).bg
      const label = document.createElement('span'); label.textContent = `${FLAG[c.flag]?.[0] ?? c.flag} (${c.labels.toLocaleString('en-PH')})`
      chip.append(dot, label); legend.append(chip)
    }
    host.append(legend)
  }

  const renderPredictVisual = (d: Planning, target: string) => {
    const host = q('planPredictVisual')
    const total = Math.max(d.predict.families.length, 1)
    const counts = [
      { label: 'Likely', n: d.predict.families.filter(f => f.outlook === 'likely').length, color: '#0f2a44' },
      { label: 'Possible', n: d.predict.families.filter(f => f.outlook === 'possible').length, color: '#3b5b7a' },
      { label: 'Unlikely', n: d.predict.families.filter(f => f.outlook === 'unlikely').length, color: '#94a3b8' },
    ]
    host.innerHTML = `<p class="plan-box-kicker">Class-A outlook for ${target} (${d.predict.families.length} families)</p>
      <div class="plan-hbar-list">
        ${counts.map(c => `<div class="plan-hbar-row"><span>${c.label}</span><div class="plan-hbar-track"><span class="plan-hbar-fill" style="width:${((c.n / total) * 100).toFixed(1)}%;background:${c.color}"></span></div><span class="plan-hbar-num">${c.n}</span></div>`).join('')}
      </div>
      <p class="plan-note">Out-of-sample AUC ${d.predict.validated.auc_candidate.toFixed(2)} across ${d.predict.validated.cases.toLocaleString('en-PH')} family-months (2024–2026).</p>`
  }

  const renderForecastVisual = (d: Planning, target: string) => {
    const host = q('planForecastVisual')
    const top = d.forecast.ingredients.slice(0, 5)
    const maxHigh = Math.max(...top.map(i => Math.max(i.high_php, i.point_php, 0)), 1)
    host.innerHTML = `<p class="plan-box-kicker">Top steady medicines · ${target} point &amp; likely range</p>
      <div class="plan-hbar-list">
        ${top.map(i => {
          const lowPct = Math.max(0, Math.min(100, (Math.max(0, i.low_php) / maxHigh) * 100))
          const highPct = Math.max(lowPct, Math.min(100, (Math.max(0, i.high_php) / maxHigh) * 100))
          const ptPct = Math.max(0, Math.min(100, (Math.max(0, i.point_php) / maxHigh) * 100))
          return `<div class="plan-fbar-row"><span class="plan-fbar-name" title="${i.ingredient}">${i.ingredient}</span><span class="plan-range-track" aria-hidden="true"><span class="plan-range-rail"></span><span class="plan-range-band" style="left:${lowPct.toFixed(1)}%;width:${Math.max(2, highPct - lowPct).toFixed(1)}%"></span><span class="plan-range-point" style="left:${ptPct.toFixed(1)}%"></span></span><span class="plan-hbar-num">${mPeso(i.point_php)}</span></div>`
        }).join('')}
      </div>
      <p class="plan-note">Total ${peso(d.forecast.total_point_php)} across ${d.forecast.ingredients.length} steady medicines · ${d.forecast.backtest.test_inside_range_pct.toFixed(0)}% of actuals fell inside range.</p>`
  }

  const render = (d: Planning) => {
    data = d; const target = month(d.target_month)
    renderReduceVisual(d.reduce.counts)
    renderReduce()

    renderPredictVisual(d, target)
    renderTopList(q('planPredictTop'), d.predict.families.slice(0, 4).map(f => ({
      name: f.family,
      sub: `${f.business_category ?? 'Other'} · ${f.months_sold_last_6} of 6 months · ${f.outlook}`,
      val: `${Math.round(f.probability * 100)}%`,
    })))
    q('planPredictFoot').textContent = `${d.predict.families.length} Class-A families`
    const predictTable = q<HTMLTableElement>('planPredictTable')
    fill(predictTable, [['Product family', false], ['Category', false], ['Months sold of last 6', true], [`Chance of a sale in ${target}`, true], ['Outlook', false], ['Sales, 12 months', true]],
      d.predict.families.map(f => [f.family, f.business_category ?? '–', f.months_sold_last_6, Math.round(f.probability * 100) + '%', f.outlook, peso(f.net_php_12m)]))
    const predictRows = predictTable.tBodies[0]?.rows ?? []
    d.predict.families.forEach((f, idx) => {
      const row = predictRows[idx]; if (!row) return
      const pct = Math.max(0, Math.min(100, Math.round(f.probability * 100)))
      const barColor = f.outlook === 'likely' ? '#0f2a44' : f.outlook === 'possible' ? '#3b5b7a' : '#64748b'
      if (row.cells[3]) row.cells[3].innerHTML = `<span class="plan-prob-cell"><span class="plan-prob-track" aria-hidden="true"><span class="plan-prob-fill" style="width:${pct}%;background:${barColor}"></span></span><span>${pct}%</span></span>`
      if (row.cells[4]) {
        const label = document.createElement('span')
        label.className = `plan-outlook-text${f.outlook === 'unlikely' ? ' plan-outlook-unlikely' : ''}`
        label.textContent = f.outlook
        row.cells[4].replaceChildren(label)
      }
    })
    const v = d.predict.validated
    q('planPredictNote').textContent = `Class-A families only. Chance = share of the last six months with a sale. Tested on ${v.cases.toLocaleString()} family-months (2024–2026): AUC ${v.auc_candidate.toFixed(2)}, Brier ${v.brier_candidate.toFixed(3)} vs ${v.brier_baseline.toFixed(3)} for "sold last month". It says whether a family sells, not how much.`

    renderForecastVisual(d, target)
    renderTopList(q('planForecastTop'), d.forecast.ingredients.slice(0, 4).map(i => ({
      name: i.ingredient,
      sub: `${i.atc_group ?? 'Routine medicine'} · Range ${peso(i.low_php)} – ${peso(i.high_php)}`,
      val: peso(i.point_php),
    })))
    q('planForecastFoot').textContent = `${d.forecast.ingredients.length} steady medicines`
    fill(q<HTMLTableElement>('planForecastTable'), [['Ingredient', false], ['Group', false], [`Routine forecast, ${target}`, true], ['Likely range', true]],
      d.forecast.ingredients.map(i => [i.ingredient, i.atc_group ?? '–', peso(i.point_php), `${peso(i.low_php)} – ${peso(i.high_php)}`]))
    const b = d.forecast.backtest
    q('planForecastNote').textContent = `Only steady, routine-led ingredients (class A or B, smooth demand) get a peso forecast: ${d.forecast.ingredients.length} ingredients, ${peso(d.forecast.total_point_php)} in total. Six-month average; range from 2022–2023 errors. Backtest 2024–2026 (${b.cases_test} cases): ${b.test_wape_pct.toFixed(1)}% error, bias ${b.test_bias_pct.toFixed(1)}%, ${b.test_inside_range_pct.toFixed(0)}% of actuals inside the range. Other products sell too irregularly for a reliable peso forecast; use part 2.`

    for (const id of ['planReduceExport', 'planPredictExport', 'planForecastExport']) q<HTMLButtonElement>(id).disabled = false
    const flagged = d.reduce.counts.filter(c => c.flag !== 'keep')
    const likelyCount = d.predict.families.filter(f => f.outlook === 'likely').length
    const headline: [Pillar, string, string][] = [
      ['reduce', '1. Reduce', `${flagged.reduce((n, c) => n + c.labels, 0).toLocaleString()} labels to review`],
      ['predict', '2. Predict', `${likelyCount} of ${d.predict.families.length} top families likely to sell`],
      ['forecast', '3. Forecast', `${peso(d.forecast.total_point_php)} routine (${d.forecast.ingredients.length} medicines)`],
    ]
    q('planHeadline').innerHTML = ''
    for (const [id, kicker, val] of headline) {
      const li = document.createElement('li')
      const btn = document.createElement('button')
      btn.type = 'button'; btn.className = 'plan-pillar-btn'; btn.dataset.planPillar = id
      btn.setAttribute('aria-pressed', String(id === activePillar))
      btn.innerHTML = '<span class="plan-pillar-kicker"></span><strong class="plan-pillar-val"></strong>'
      btn.querySelector('.plan-pillar-kicker')!.textContent = kicker
      btn.querySelector('.plan-pillar-val')!.textContent = val
      btn.addEventListener('click', () => selectPillar(id))
      li.append(btn); q('planHeadline').append(li)
    }
    selectPillar(activePillar, false)
    q('planStatus').textContent = `Live data · sales through ${month(d.latest_month)} · checked against the stored summary`
  }

  q('planFlag').addEventListener('change', renderReduce)
  q('planReduceExport').addEventListener('click', () => data && download('medshield_product_review.csv', ['product', 'category', 'generic', 'class_24m', 'months_sold_24m', 'net_php_24m', 'last_sold', 'flag', 'reason'],
    data.reduce.items.map(i => [i.product, i.business_category, i.generic, i.abc, i.months_sold, i.net_php_24m.toFixed(2), i.last_sold, i.flag, i.reason])))
  q('planPredictExport').addEventListener('click', () => data && download(`medshield_sell_outlook_${data.target_month}.csv`, ['family', 'category', 'months_sold_last_6', 'probability', 'outlook', 'net_php_12m'],
    data.predict.families.map(f => [f.family, f.business_category, f.months_sold_last_6, f.probability, f.outlook, f.net_php_12m.toFixed(2)])))
  q('planForecastExport').addEventListener('click', () => data && download(`medshield_steady_medicine_forecast_${data.target_month}.csv`, ['ingredient', 'group', 'routine_forecast_php', 'range_low_php', 'range_high_php'],
    data.forecast.ingredients.map(i => [i.ingredient, i.atc_group, i.point_php.toFixed(2), i.low_php.toFixed(2), i.high_php.toFixed(2)])))

  getJson<Planning>('/api/sales/product-planning', {signal: controller.signal}).then(d => { if (!disposed) render(d) })
    .catch(() => { if (!disposed && !controller.signal.aborted) q('planStatus').textContent = 'Product planning unavailable. No substitute values are shown. Reload the page to retry.' })
  return () => { disposed = true; controller.abort(); panel.remove() }
}
