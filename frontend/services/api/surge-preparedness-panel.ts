import {getJson} from './api-client'

type CalendarRow = {disease: string; geography: string; seasonal_index: (number | null)[]; surge_months: number[]; total_cases_2021_2025: number; pandemic_flag: boolean}
type AlertRow = {alert: string; hit_rate_alert: number | null; hit_rate_no_alert: number | null; p_holm: number; useful: boolean; alert_months: number}
type Scenario = {category: string; diseases: string[]; surge_months: number[]; months_used: number; mean_routine_php: number | null; extra_stock_php: Record<string, number | null>}
export type SurgeData = {preparedness_window_months: number[]; surge_index_rule: number; calendar: CalendarRow[]; alerts: AlertRow[]; alert_note: string; scenarios: Scenario[]; uplifts: number[]
  weather: {cyclones_entering_par_by_month: number[]; cyclones_total: number; rainfall_mm_mean_by_month: (number | null)[]; wet_months: number[]; rainfall_stations: string
    // Set from /api/external/early-warning: provinces (of 7) in their own wettest 3-month window, per calendar month.
    province_peak_counts?: number[]; province_count?: number}
  source: {payload_sha256: string; dataset_id: string}}
type Level = 'high' | 'medium' | 'low'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const CATEGORY: Record<string, string> = {ANTIBACTERIAL: 'Antibacterials', ANALGESIC_ANTIPYRETIC: 'Fever and pain', RESPIRATORY: 'Respiratory', CRITICAL_CARE: 'Critical care', ANTIPROTOZOAL: 'Antiprotozoals'}
const GEOS: [string, string][] = [['Territory', 'All three regions'], ['CALABARZON', 'CALABARZON'], ['MIMAROPA', 'MIMAROPA'], ['Bicol', 'Bicol']]
const LEVEL_TEXT: Record<Level, string> = {high: 'High risk', medium: 'Watch', low: 'Low risk'}
const MAJOR_CASES = 5000
const peso = (v: number | null | undefined) => v === null || v === undefined ? '—' : '₱' + Math.round(v).toLocaleString('en-PH')
const pct = (v: number | null) => v === null ? '—' : (100 * v).toFixed(0) + '%'
const list = (ms: number[]) => ms.length ? ms.map(m => MON[m - 1]).join(', ') : 'none'
const csvCell = (value: string | number) => { const s = String(value); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]!))

/** Pure: what peaks in month m (1-12) for one area, and how risky the month is. */
export function monthOutlook(data: SurgeData, geo: string, m: number) {
  const rule = data.surge_index_rule
  const peaks = data.calendar.filter(c => c.geography === geo && !c.pandemic_flag && (c.seasonal_index[m - 1] ?? 0) >= rule)
    .map(c => ({disease: c.disease, index: c.seasonal_index[m - 1]!, major: c.total_cases_2021_2025 >= MAJOR_CASES}))
    .sort((a, b) => b.index - a.index)
  const typhoons = data.weather.cyclones_entering_par_by_month[m - 1] ?? 0, rain = data.weather.rainfall_mm_mean_by_month[m - 1] ?? null
  // Rainy = at least 4 of the 7 provinces in their own wettest window (NASA POWER); Metro Manila proxy only if unavailable.
  const pc = data.weather.province_peak_counts, wet = pc ? (pc[m - 1] ?? 0) >= 4 : data.weather.wet_months.includes(m), stormy = typhoons >= 8
  const major = peaks.some(p => p.major)
  const level: Level = major && (wet || stormy) ? 'high' : peaks.length || wet || stormy ? 'medium' : 'low'
  const products = data.scenarios.filter(s => s.surge_months.includes(m))
  return {peaks, typhoons, rain, wet, stormy, level, products}
}

/** Disease- and weather-informed preparedness: observed calendar, retrospective alert results, assumed uplift scenario. */
export function installSurgePreparednessPanel(root: HTMLElement, now = () => new Date()) {
  const host = root.querySelector<HTMLElement>('#page-inventory')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.className = 'surge-prep'; panel.id = 'surgePrep'; panel.setAttribute('aria-labelledby', 'surgePrepTitle')
  panel.innerHTML = `<style>
    #surgePrep{--hi:#b23b3b;--md:#a06a12;--lo:#2f7d5b;min-width:0}
    #surgePrep [hidden]{display:none!important}
    #surgePrep .sp-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--space-3);align-items:end}
    #surgePrep .sp-lead{font-size:var(--text-sm);color:var(--text-secondary)}
    #surgePrep .sp-controls{display:grid;gap:var(--space-2);margin-top:var(--space-4)}
    #surgePrep .sp-controls > span{font-weight:650}
    #surgePrep .seg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(5.5rem,100%),1fr));gap:var(--space-2)}
    #surgePrep .seg button{display:grid;gap:var(--space-1);height:auto;min-height:48px;padding:var(--space-2);border:1px solid var(--border);border-radius:var(--radius-control);background:var(--bg-card);color:var(--text-primary);font:inherit;line-height:1.3;white-space:normal;cursor:pointer;overflow-wrap:anywhere}
    #surgePrep .seg button[aria-checked=true]{border-color:var(--accent);background:var(--accent-light)}
    #surgePrep .seg button strong{font-size:var(--text-lg)}
    #surgePrep .seg button small{font-variant-numeric:tabular-nums;color:var(--text-secondary)}
    #surgePrep .sp-actions{display:flex;flex-wrap:wrap;gap:var(--space-2);margin-top:var(--space-3)}
    #surgePrep .sp-status{padding:var(--space-3);border-radius:var(--radius-control);border-left:3px solid var(--border)}
    #surgePrep .sp-status[data-level=high]{border-color:var(--hi);background:color-mix(in srgb,var(--hi) 10%,var(--bg-card))}
    #surgePrep .sp-status[data-level=medium]{border-color:var(--md);background:var(--amber-light)}
    #surgePrep .sp-status[data-level=low]{border-color:var(--lo);background:color-mix(in srgb,var(--lo) 10%,var(--bg-card))}
    #surgePrep .sp-status small{display:block;color:var(--text-secondary)}
    #surgePrep .sp-months{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:var(--space-1);margin:var(--space-3) 0}
    #surgePrep .sp-month{display:grid;gap:2px;justify-items:center;align-content:center;height:auto;min-height:44px;padding:var(--space-1);border:1px solid var(--border);border-radius:var(--radius-control);background:var(--bg-card);color:var(--text-primary);font:inherit;font-weight:650;line-height:1.3;white-space:normal;cursor:pointer}
    #surgePrep .sp-month[data-level=high]{background:color-mix(in srgb,var(--hi) 10%,var(--bg-card))}
    #surgePrep .sp-month[data-level=medium]{background:var(--amber-light)}
    #surgePrep .sp-month[data-level=low]{background:color-mix(in srgb,var(--lo) 10%,var(--bg-card))}
    #surgePrep .sp-month:is(:hover,[aria-pressed=true]){border-color:var(--accent)}
    #surgePrep .sp-month[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--accent)}
    #surgePrep .sp-month small{font-size:11px;line-height:1.15}
    #surgePrep .sp-detail{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-2);margin-top:var(--space-3)}
    #surgePrep .sp-card{padding:var(--space-3);border:1px solid var(--border);border-radius:var(--radius-control);min-width:0}
    #surgePrep .sp-card h4{margin:0 0 var(--space-2);font-size:var(--text-sm);color:var(--text-secondary)}
    #surgePrep .sp-card ul{list-style:none;margin:0;padding:0;display:grid;gap:var(--space-1)}
    #surgePrep .sp-card li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 var(--space-2)}
    #surgePrep .sp-card li span:last-child{color:var(--text-secondary);font-variant-numeric:tabular-nums}
    #surgePrep .sp-empty{margin:0;color:var(--text-secondary)}
    #surgePrep .tag-obs{font-weight:500;color:var(--text-secondary)}
    #surgePrep .sp-bars{margin-top:var(--space-3)}
    #surgePrep .sp-bar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:var(--space-2);padding:var(--space-3) 0;border-bottom:1px solid var(--border)}
    #surgePrep .track{grid-column:1/-1;height:9px;border-radius:3px;background:color-mix(in srgb,var(--text-secondary) 12%,transparent);overflow:hidden}
    #surgePrep .fill{display:block;height:100%;border-radius:3px;background:var(--accent)}
    #surgePrep .val{text-align:right;font-variant-numeric:tabular-nums;font-weight:650}
    #surgePrep .sp-scroll{overflow:auto;margin:var(--space-2) 0}
    #surgePrep table{border-collapse:collapse;font-size:var(--text-sm)}
    #surgePrep th,#surgePrep td{padding:var(--space-1) var(--space-2);white-space:nowrap;border-bottom:1px solid var(--border)}
    #surgePrep td.hot{background:color-mix(in srgb,var(--hi) 30%,transparent);font-weight:700}
    #surgePrep td.warm{background:color-mix(in srgb,var(--md) 14%,transparent)}
    #surgePrep td.sel,#surgePrep th.sel{outline:2px solid var(--accent);outline-offset:-2px}
    @media(max-width:530px){#surgePrep .sp-months{grid-template-columns:repeat(4,minmax(0,1fr))}#surgePrep .sp-detail{grid-template-columns:1fr}}
  </style>
    <div id="surgePrepLoading" class="chart-card planning-card">
      <p id="surgePrepStatus" role="status">Open Inventory Planning to load the season calendar.</p>
    </div>
    <div id="surgePrepBody" class="planning-grid planning-grid--stack" hidden>
      <section class="chart-card planning-card planning-main">
        <div class="planning-heading"><h2 class="chart-title" id="surgePrepTitle">Seasonal plan</h2><span class="planning-label planning-label--review">Draft plan</span></div>
        <p class="planning-meta">Choose extra stock as a share of usual sales during each category’s peak months.</p>
        <div class="sp-controls">
          <span id="surgePrepUpliftLabel">Extra-stock options</span>
          <div class="seg" role="radiogroup" aria-labelledby="surgePrepUpliftLabel" id="surgePrepUplift"></div>
        </div>
        <div class="sp-actions">
          <button type="button" class="btn btn-secondary" id="surgePrepExport" disabled>Export CSV</button>
          <button type="button" class="btn btn-secondary" id="surgePrepApplyScenario" disabled>Use buffer in Scenario Builder</button>
        </div>
      </section>
      <section class="chart-card planning-card planning-result">
        <h2 class="chart-title">Extra stock by category</h2>
        <p class="planning-meta">Company-wide sales value in pesos</p>
        <div class="planning-hero" id="surgePrepTotal" role="status" aria-atomic="true"></div>
        <div class="sp-bars" id="surgePrepBars" role="list" aria-label="Extra stock by product category"></div>
        <details><summary>How this estimate is worked out</summary>
          <p>The selected percentage applies to one month of usual sales during each category’s outbreak months. Large institutional orders are excluded. The area filter controls the calendar. Stock values use company-wide sales.</p>
          <p class="sp-lead" id="surgePrepSource"></p>
        </details>
      </section>
      <section class="chart-card planning-card planning-detail">
        <div class="sp-head"><div><h2 class="chart-title">Seasonal calendar</h2><p class="planning-meta">Typical outbreak and weather patterns from past years</p></div>
          <label class="planning-field">Area<select id="surgePrepGeo">${GEOS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
        </div>
        <div class="sp-months" id="surgePrepMonths" role="group" aria-label="Months"></div>
        <div class="sp-status" id="surgePrepNow" data-level="low" role="status" aria-atomic="true"><div><strong id="surgePrepNowTitle"></strong><small id="surgePrepNowText"></small></div></div>
        <div class="sp-detail" id="surgePrepDetail"></div>
        <details id="surgePrepCalDetails"><summary>Full outbreak and weather calendar</summary>
          <div class="sp-scroll" tabindex="0" role="region" aria-label="Seasonal disease and weather calendar"><table id="surgePrepCalendar"></table></div>
          <p class="sp-lead">Each cell compares the month with an average month (1.0 = average). DOH weekly cases 2021–2025. <span id="surgePrepWeatherNote"></span> COVID-19 follows pandemic waves and is left out of the risk levels.</p>
        </details>
        <details id="surgePrepAlertDetails"><summary>Did past alerts come before sales rose?</summary>
          <div class="sp-scroll" tabindex="0" role="region" aria-label="Historical weather alert comparison"><table id="surgePrepAlerts"></table></div><p class="sp-lead" id="surgePrepAlertNote"></p>
        </details>
      </section>
    </div>`
  const anchor = host.querySelector(':scope > [data-planning]')
  if (anchor) anchor.before(panel)
  else host.append(panel)
  const el = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#surgePrep' + id)!
  const geo = el<HTMLSelectElement>('Geo'), exportButton = el<HTMLButtonElement>('Export'), applyScenarioButton = el<HTMLButtonElement>('ApplyScenario')
  const current = Number(new Intl.DateTimeFormat('en-PH', {month: 'numeric', timeZone: 'Asia/Manila'}).format(now()))
  let data: SurgeData | null = null, loaded = false, disposed = false, controller: AbortController | null = null, month = current, uplift = ''

  const renderNow = () => {
    if (!data) return
    const o = monthOutlook(data, geo.value, month), box = el('Now')
    box.dataset.level = o.level
    const peaks = o.peaks.map(p => p.disease).join(', ')
    const label = MONTH[month - 1]
    el('NowTitle').textContent = month === current ? `This month (${label}): ${LEVEL_TEXT[o.level]}` : `${label} · ${LEVEL_TEXT[o.level]}`
    el('NowText').textContent = (peaks ? `${peaks} usually peak${o.peaks.length === 1 ? 's' : ''} in ${label}.` : 'No outbreak usually peaks this month.')
      + (o.wet ? ' Typically rainy.' : '') + (o.stormy ? ` ${o.typhoons} typhoons entered the Philippine Area of Responsibility in ${label} across 2021–2024.` : '')
  }
  const renderMonths = () => {
    if (!data) return
    el('Months').replaceChildren(...MON.map((name, i) => {
      const m = i + 1, o = monthOutlook(data!, geo.value, m), b = document.createElement('button')
      b.type = 'button'; b.className = 'sp-month'; b.dataset.month = String(m); b.dataset.level = o.level
      b.setAttribute('aria-pressed', String(m === month))
      b.setAttribute('aria-label', `${MONTH[i]}: ${LEVEL_TEXT[o.level]}${m === current ? ', this month' : ''}`)
      b.title = `${MONTH[i]} · ${LEVEL_TEXT[o.level]}${o.peaks.length ? ' · ' + o.peaks.map(p => p.disease).join(', ') : ''}`
      b.innerHTML = `<span>${name}</span><small>${LEVEL_TEXT[o.level]}</small>`
      return b
    }))
  }
  const renderDetail = () => {
    if (!data) return
    const o = monthOutlook(data, geo.value, month)
    const card = (title: string, tag: string, body: string) => `<div class="sp-card"><h4>${title} ${tag}</h4>${body}</div>`
    const peaks = o.peaks.length ? `<ul>${o.peaks.map(p => `<li><span>${esc(p.disease)}</span><span>${p.index.toFixed(1)}× usual</span></li>`).join('')}</ul>` : '<p class="sp-empty">No outbreak usually peaks this month.</p>'
    const weather = `<ul><li><span>Typhoons</span><span>${o.typhoons} entered PAR, 2021–24${o.stormy ? ' · peak' : ''}</span></li><li><span>Rainfall</span><span>${o.rain === null ? '—' : Math.round(o.rain) + ' mm'}${o.wet ? ' · rainy' : ''}</span></li></ul>`
    el('Detail').innerHTML = card(`${MONTH[month - 1]} · outbreaks usually peaking`, '<span class="tag tag-obs">Observed</span>', peaks)
      + card('Weather', '<span class="tag tag-obs">Observed</span>', weather)
  }
  const totalFor = (rows: Scenario[], option: string) => {
    const amounts = rows.map(row => row.extra_stock_php[option])
    return amounts.some(amount => amount == null) ? null : amounts.reduce<number>((sum, amount) => sum + (amount ?? 0), 0)
  }
  const renderBars = () => {
    if (!data) return
    const u = uplift, label = MONTH[month - 1]
    const rows = data.scenarios.filter(s => s.surge_months.includes(month)).sort((a, b) => (b.extra_stock_php[u] ?? -1) - (a.extra_stock_php[u] ?? -1))
    const total = totalFor(rows, u)
    const reference = String(data.uplifts.includes(40) ? 40 : data.uplifts[1] ?? data.uplifts[0])
    const baseline = totalFor(rows, reference)
    el('Title').textContent = `How much extra stock for ${label}?`
    for (const option of el('Uplift').querySelectorAll<HTMLButtonElement>('button')) {
      const value = totalFor(rows, option.dataset.uplift!)
      option.querySelector('small')!.textContent = rows.length ? value === null ? 'Unavailable' : peso(value) : 'No categories'
    }
    el('Bars').replaceChildren(...rows.map(s => {
      const v = s.extra_stock_php[u] ?? null, row = document.createElement('div')
      row.className = 'sp-bar'; row.setAttribute('role', 'listitem')
      const name = CATEGORY[s.category] ?? s.category
      const track = total !== null && total > 0 && v !== null ? `<span class="track" aria-hidden="true"><span class="fill" style="width:${(100 * v / total).toFixed(1)}%"></span></span>` : ''
      row.innerHTML = `<span>${esc(name)}</span><span class="val">${v === null ? 'Unavailable' : peso(v)}</span>${track}`
      row.setAttribute('aria-label', `${name} · ${v === null ? 'Value unavailable' : peso(v)} at +${u}%`)
      return row
    }))
    const amount = document.createElement('strong'), note = document.createElement('p')
    amount.textContent = rows.length ? total === null ? 'Total unavailable' : peso(total) : 'No linked categories'
    note.textContent = `${label} · +${u}% extra stock at selling prices`
    const difference = total === null || baseline === null ? 0 : Math.round(total - baseline)
    if (difference !== 0) note.textContent += ` · ${peso(Math.abs(difference))} ${difference < 0 ? 'less' : 'more'} than +${reference}%`
    el('Total').replaceChildren(amount, note)
  }
  const renderCalendar = () => {
    if (!data) return
    const head = `<thead><tr><th scope="col">Disease</th>${MON.map((m, i) => `<th scope="col" class="${i + 1 === month ? 'sel' : ''}">${m}</th>`).join('')}</tr></thead>`
    const rows = data.calendar.filter(c => c.geography === geo.value).sort((a, b) => b.total_cases_2021_2025 - a.total_cases_2021_2025)
    const cell = (cls: string, i: number, v: string) => `<td class="${cls}${i + 1 === month ? ' sel' : ''}">${v}</td>`
    const w = data.weather
    el('Calendar').innerHTML = head + '<tbody>' + rows.map(c => `<tr><th scope="row">${esc(c.disease)}${c.pandemic_flag ? ' (pandemic)' : ''}</th>${c.seasonal_index.map((v, i) =>
      cell(v !== null && v >= data!.surge_index_rule ? 'hot' : v !== null && v >= 1 ? 'warm' : '', i, v === null ? '—' : v.toFixed(1))).join('')}</tr>`).join('')
      + `<tr><th scope="row">Typhoons (count)</th>${w.cyclones_entering_par_by_month.map((n, i) => cell(n >= 8 ? 'hot' : n >= 4 ? 'warm' : '', i, String(n))).join('')}</tr>`
      + (w.province_peak_counts ? `<tr><th scope="row">Provinces in wettest window (of ${w.province_count})</th>${w.province_peak_counts.map((n, i) => cell(n >= 4 ? 'hot' : n >= 1 ? 'warm' : '', i, String(n))).join('')}</tr>` : '')
      + `<tr><th scope="row">Rainfall, Metro Manila proxy (mm)</th>${w.rainfall_mm_mean_by_month.map((r, i) => cell(!w.province_peak_counts && w.wet_months.includes(i + 1) ? 'hot' : '', i, r === null ? '—' : String(Math.round(r)))).join('')}</tr></tbody>`
  }
  const renderAll = () => { renderNow(); renderMonths(); renderDetail(); renderBars(); renderCalendar() }
  const select = (m: number, focus = false) => {
    month = m; renderAll()
    if (focus) el('Months').querySelector<HTMLButtonElement>(`[data-month="${m}"]`)?.focus()
  }
  const render = (v: SurgeData) => {
    data = v; uplift = String(v.uplifts[1] ?? v.uplifts[0])
    el('Uplift').replaceChildren(...v.uplifts.map(u => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.uplift = String(u)
      const label = document.createElement('strong'); label.textContent = `+${u}%`
      b.append(label, document.createElement('small')); return b
    }))
    const syncUplift = () => el('Uplift').querySelectorAll<HTMLButtonElement>('button').forEach(b => { const on = b.dataset.uplift === uplift; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1 })
    syncUplift(); (el('Uplift') as HTMLElement & {sync?: () => void}).sync = syncUplift
    el('WeatherNote').textContent = `${v.weather.cyclones_total} tropical cyclones entered PAR in 2021–2024 (PAGASA). Rainfall from ${v.weather.rainfall_stations}, an approximation for the regions.`
    el('Alerts').innerHTML = `<thead><tr><th scope="col">Alert</th><th scope="col">Alert months</th><th scope="col">Sales rose after alert</th><th scope="col">Sales rose otherwise</th><th scope="col">Reliable signal?</th></tr></thead><tbody>`
      + v.alerts.map(a => `<tr><th scope="row">${esc(a.alert)}</th><td>${a.alert_months}</td><td>${pct(a.hit_rate_alert)}</td><td>${pct(a.hit_rate_no_alert)}</td><td>${a.useful ? 'No: rule passed but trend-driven' : 'No'}</td></tr>`).join('') + '</tbody>'
    el('AlertNote').textContent = v.alert_note
    renderAll(); el('Body').hidden = false; exportButton.disabled = false; applyScenarioButton.disabled = false
    el('Status').textContent = ''; el('Loading').hidden = true
    el('Source').textContent = `Source: candidate calendar ${v.source.payload_sha256.slice(0, 12)}… · sales dataset ${v.source.dataset_id}. Planning aid, not a purchase order.`
  }
  // Item 1: replace the Metro Manila wet season with each province's own wettest window.
  const provinceSeasons = async (signal: AbortSignal) => {
    try {
      const ew = await getJson<{territories: {climate?: {observed_season: {peak_months: string[]} | null}}[]}>('/api/external/early-warning', {signal})
      if (disposed || signal.aborted || !data) return
      const seasons = ew.territories.map(t => t.climate?.observed_season?.peak_months).filter((p): p is string[] => Array.isArray(p))
      if (!seasons.length) return
      data.weather.province_peak_counts = MON.map(m => seasons.filter(p => p.includes(m)).length)
      data.weather.province_count = seasons.length
      el('WeatherNote').textContent = `${data.weather.cyclones_total} tropical cyclones entered PAR in 2021–2024 (PAGASA). "Rainy" now means at least 4 of ${seasons.length} provinces are in their own wettest three months (NASA POWER); Metro Manila station rainfall is kept only as a proxy row.`
      renderAll()
    } catch { /* keep the labelled Metro Manila proxy */ }
  }
  const load = async () => {
    if (disposed || loaded) return
    controller?.abort(); controller = new AbortController(); const signal = controller.signal
    loaded = true; el('Loading').hidden = false; el('Status').textContent = 'Loading the season calendar…'
    try { const v = await getJson<SurgeData>('/api/sales/surge-preparedness', {signal}); if (!disposed && !signal.aborted) { render(v); void provinceSeasons(signal) } }
    catch {
      if (disposed || signal.aborted) return
      loaded = false; data = null; el('Body').hidden = true; exportButton.disabled = true; applyScenarioButton.disabled = true
      el('Status').textContent = 'Season calendar unavailable (the saved calendar, mappings or Gold sales could not be verified). No substitute values were used.'
    }
  }
  const exportCsv = () => {
    if (!data) return
    const lines = [['category', 'outbreak_months', 'linked_diseases', 'months_used', 'base_routine_php_per_month', ...data.uplifts.map(u => `extra_stock_php_plus_${u}pct`), 'evidence_type'].join(','),
      ...data.scenarios.map(s => [s.category, list(s.surge_months), s.diseases.join(' '), s.months_used, s.mean_routine_php === null ? '' : s.mean_routine_php.toFixed(2),
        ...data!.uplifts.map(u => { const x = s.extra_stock_php[String(u)]; return x === null || x === undefined ? '' : x.toFixed(2) }), 'scenario_assumed_uplift_not_a_purchase_order'].map(csvCell).join(','))]
    const url = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], {type: 'text/csv;charset=utf-8'}))
    const a = document.createElement('a'); a.href = url; a.download = 'medshield_surge_preparedness_scenario.csv'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  el('Months').addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-month]'); if (b) select(Number(b.dataset.month), true) })
  el('Months').addEventListener('keydown', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-month]'); if (!b) return
    const step = {ArrowRight: 1, ArrowLeft: -1, Home: 0, End: 0}[e.key]; if (step === undefined) return
    e.preventDefault(); const m = e.key === 'Home' ? 1 : e.key === 'End' ? 12 : (Number(b.dataset.month) - 1 + step + 12) % 12 + 1; select(m, true)
  })
  const pickUplift = (b: HTMLButtonElement | null, focus = false) => {
    if (!b?.dataset.uplift) return
    uplift = b.dataset.uplift; (el('Uplift') as HTMLElement & {sync?: () => void}).sync?.(); renderBars(); if (focus) b.focus()
  }
  el('Uplift').addEventListener('click', e => pickUplift((e.target as HTMLElement).closest('button')))
  el('Uplift').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return
    e.preventDefault(); const bs = [...el('Uplift').querySelectorAll<HTMLButtonElement>('button')], i = bs.findIndex(b => b.dataset.uplift === uplift)
    pickUplift(bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length], true)
  })
  const applyToScenario = () => {
    if (!data) return
    const pctNum = Number(uplift) || 0
    const win = window as unknown as {__medshieldScenarioSurgeMultiplier?: number; setPrescriptivePreset?: (preset: string) => void}
    win.__medshieldScenarioSurgeMultiplier = 1 + pctNum / 100
    const builder = host.querySelector<HTMLDetailsElement>('#planningScenarioBuilder')
    if (builder) builder.open = true
    const details = host.querySelector<HTMLDetailsElement>('#planningExampleInputs')
    if (details) details.open = true
    win.setPrescriptivePreset?.('source')
    builder?.querySelector('summary')?.focus()
  }
  geo.addEventListener('change', renderAll); exportButton.addEventListener('click', exportCsv); applyScenarioButton.addEventListener('click', applyToScenario)
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page="inventory"]')) void load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (host.classList.contains('active')) void load()
  return () => { disposed = true; controller?.abort(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
