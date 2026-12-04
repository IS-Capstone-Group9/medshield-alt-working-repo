import { API_BASE_URL, authHeaders, getJson } from './api-client'

/**
 * Sales by Area — Regional Health Market (2026 Minimalist v3).
 * Additive, read-only external public market proxy (PhilGEPS · PSA · HDX; decision 040).
 * Loaded on demand when Sales by Area (#page-territory) is opened; fails closed on 503.
 */

type RegionCode = 'ALL' | 'IV-A' | 'IV-B' | 'V'
type MedicalScope = 'strict' | 'broad'

interface ProvinceRow {
  region: string
  region_code: string
  province: string
  medshield_mapped: boolean
  expansion_tier: string
  pop_2024: number
  pop_growth_2020_2024_pct: number
  hospitals_2026: number
  primary_hc_2026: number
  line_items: number
  unique_awards: number
  item_budget_php: number
  drugs_pct: number
  supplies_pct: number
  php_per_capita_yr: number
  php_m_per_hospital: number
  weather_season?: {
    wettest_3mo_window: string
    wet_peak_share_pct: number
    rain_prepare_by: string
    latest_month: string
    temp_anomaly_c: number | null
    dengue_watch: boolean
    dengue_peak_window: string
    leptospirosis_peak_window: string
    ili_peak_window: string
  } | null
}

interface FiscalMonth {
  region: string
  region_code: string
  calendar_month: number
  month_label: string
  years_included: string
  total_awards_4yr: number
  avg_monthly_awards: number
  total_budget_php_4yr: number
  avg_monthly_budget_php: number
  share_pct: number
  fiscal_peak_flag: boolean
}

interface CpiSummary {
  region: string
  region_code: string
  latest_month: string
  medicines_cpi: number
  all_items_cpi: number
  medicines_cum_change_vs_2021_01_pct: number | null
  all_items_cum_change_vs_2021_01_pct: number | null
  medicines_yoy_pct: number | null
}

interface RegionalMarketPayload {
  status: 'external_public_proxy'
  approval_status: 'candidate_planning_context'
  guardrail: string
  filters: { region: RegionCode; medical_scope: MedicalScope }
  source: {
    scorecard_sha256: string
    loaded_at_manila: string
    philgeps_period: string
    psa_census_year: number
    psa_cpi_period: string
    hdx_facilities_vintage: string
  }
  summary: {
    provinces_count: number
    total_pop_2024: number
    total_hospitals_2026: number
    total_primary_hc_2026: number
    total_item_budget_php: number
    total_unique_awards: number
    total_line_items: number
  }
  provinces: ProvinceRow[]
  fiscal_calendar: FiscalMonth[]
  medicines_cpi_summary: CpiSummary[]
  caveats: string[]
}

const STYLE = `
#regionalMarketContext { margin-top: 20px; overflow: hidden; }
#regionalMarketContext > .ms-rmc-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; background: #0f2a44; color: #ffffff; width: calc(100% + 40px); box-sizing: border-box; margin: -20px -20px 16px !important; padding: 16px 20px; }
#regionalMarketContext .ms-rmc-title { margin: 0 0 4px; font-size: 14.5px; font-weight: 700; letter-spacing: -0.015em; color: #ffffff !important; line-height: 1.35; }
#regionalMarketContext .ms-rmc-sub { margin: 0; font-size: 12px; color: #d5e4ef; line-height: 1.4; }
#regionalMarketContext .ms-rmc-head-controls { display: flex; align-items: flex-end; gap: 10px; flex-wrap: wrap; margin: 0; }
#regionalMarketContext .ms-rmc-field { display: grid; gap: 4px; font-size: 11px; font-weight: 500; color: #d5e4ef; margin: 0; }
#regionalMarketContext .ms-rmc-select { height: var(--control-h, 34px); padding: 4px 10px; font-size: 12.5px; font-weight: 500; border-radius: var(--radius-control, 7px); background: rgba(255, 255, 255, 0.12); border: 1px solid rgba(255, 255, 255, 0.28); color: #ffffff; cursor: pointer; }
#regionalMarketContext .ms-rmc-select option { background: #ffffff; color: #0f172a; }
#regionalMarketContext .ms-rmc-btn { height: var(--control-h, 34px); padding: 0 13px; font-size: 12.5px; font-weight: 600; border-radius: var(--radius-control, 7px); background: rgba(255, 255, 255, 0.12); border: 1px solid rgba(255, 255, 255, 0.28); color: #ffffff; cursor: pointer; transition: background .15s, border-color .15s; white-space: nowrap; }
#regionalMarketContext .ms-rmc-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.22); border-color: rgba(255, 255, 255, 0.45); }
#regionalMarketContext .ms-rmc-btn:disabled { opacity: .45; cursor: not-allowed; }
#regionalMarketContext .ms-rmc-inner { padding: 0; }
.ms-rmc .ms-rmc-status { margin: 14px 0 0; font-size: 12.5px; color: #475569; }
.ms-rmc .ms-rmc-status[hidden] { display: none; }
.ms-rmc .ms-rmc-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; padding: 18px 0; border-bottom: 1px solid #e2e8f0; }
.ms-rmc .ms-rmc-kpi { padding: 0 20px; border-left: 1px solid #e2e8f0; }
.ms-rmc .ms-rmc-kpi:first-child { padding-left: 0; border-left: 0; }
.ms-rmc .ms-rmc-kpi dt { font-size: 12px; font-weight: 500; color: #475569; margin: 0; }
.ms-rmc .ms-rmc-kpi dd { font-size: 26px; font-weight: 700; color: #0f172a; margin: 4px 0 3px; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; line-height: 1.15; }
.ms-rmc .ms-rmc-kpi small { font-size: 12px; color: #64748b; }
.ms-rmc .ms-rmc-mid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 24px; padding: 20px 0; border-bottom: 1px solid #e2e8f0; }
.ms-rmc .ms-rmc-sec-title { margin: 0; font-size: 14px; font-weight: 700; color: #0f172a; }
.ms-rmc .ms-rmc-sec-sub { margin: 3px 0 14px; font-size: 12px; color: #64748b; }
.ms-rmc .ms-rmc-bars { display: grid; grid-template-columns: repeat(12, minmax(22px, 1fr)); gap: 6px; align-items: end; height: 128px; padding-top: 20px; }
.ms-rmc .ms-rmc-bar-col { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 4px; }
.ms-rmc .ms-rmc-bar-val { font-size: 10px; font-weight: 600; color: #475569; font-variant-numeric: tabular-nums; line-height: 1; }
.ms-rmc .ms-rmc-bar-fill { width: 100%; max-width: 30px; border-radius: 5px 5px 2px 2px; background: #cbd5e1; transition: height .2s; min-height: 8px; }
.ms-rmc .ms-rmc-bar-col.peak .ms-rmc-bar-fill { background: #335c81; }
.ms-rmc .ms-rmc-bar-col.peak .ms-rmc-bar-val { color: #0f2a44; }
.ms-rmc .ms-rmc-bar-col.dec .ms-rmc-bar-fill { background: #0f2a44; }
.ms-rmc .ms-rmc-bar-col.dec .ms-rmc-bar-val { color: #0f2a44; }
.ms-rmc .ms-rmc-bar-lbl { font-size: 11px; color: #475569; line-height: 1; }
.ms-rmc .ms-rmc-cpi-panel { border-left: 1px solid #e2e8f0; padding-left: 24px; }
.ms-rmc .ms-rmc-cpi-list { display: flex; flex-direction: column; gap: 14px; }
.ms-rmc .ms-rmc-cpi-row { display: grid; grid-template-columns: 110px minmax(0, 1fr); gap: 12px; align-items: center; }
.ms-rmc .ms-rmc-cpi-reg { font-size: 11.5px; color: #475569; line-height: 1.25; }
.ms-rmc .ms-rmc-cpi-pct { font-size: 18px; font-weight: 700; color: #0f172a; font-variant-numeric: tabular-nums; line-height: 1.2; }
.ms-rmc .ms-rmc-cpi-track { height: 6px; border-radius: 999px; background: #e2e8f0; overflow: hidden; margin-bottom: 4px; }
.ms-rmc .ms-rmc-cpi-fill { height: 100%; border-radius: 999px; background: #1e3a5f; }
.ms-rmc .ms-rmc-cpi-note { font-size: 11px; color: #64748b; font-variant-numeric: tabular-nums; }
.ms-rmc .ms-rmc-tbl-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; margin: 18px 0 10px; }
.ms-rmc .ms-rmc-toggle-all { border: 0; background: transparent; color: #1e3a5f; font-size: 12px; font-weight: 600; cursor: pointer; padding: 2px 4px; }
.ms-rmc .ms-rmc-toggle-all:hover { text-decoration: underline; }
.ms-rmc .ms-rmc-scroll { overflow-x: auto; max-width: 100%; }
.ms-rmc table { width: 100%; border-collapse: collapse; font-size: 12.5px; font-variant-numeric: tabular-nums; }
.ms-rmc th { padding: 8px 10px; border-bottom: 1px solid #cbd5e1; text-align: left; font-size: 11.5px; font-weight: 600; color: #64748b; white-space: nowrap; }
.ms-rmc td { padding: 10px; border-bottom: 1px solid #f1f5f9; text-align: left; color: #0f172a; white-space: nowrap; }
.ms-rmc th.num, .ms-rmc td.num { text-align: right; }
.ms-rmc tbody tr[data-province] { cursor: pointer; }
.ms-rmc tbody tr.is-selected { background: #f1f5f9; }
.ms-rmc tbody tr.is-selected td:first-child { font-weight: 700; color: #0f2a44; }
.ms-rmc .ms-rmc-tier { display: inline-block; font-size: 11px; font-weight: 600; padding: 2px 9px; border-radius: 999px; background: #f8fafc; color: #475569; border: 1px solid #e2e8f0; }
.ms-rmc .ms-rmc-tier.core { background: #e8eff6; color: #0f2a44; border-color: #cbd9e6; }
.ms-rmc .ms-rmc-tier.t1 { background: #f1f5f9; color: #334155; border-color: #cbd5e1; }
.ms-rmc .ms-rmc-watch { display: inline-block; margin-left: 6px; font-size: 10.5px; font-weight: 600; padding: 1px 6px; border-radius: 999px; background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
.ms-rmc .ms-rmc-climate-note { margin: 0 0 10px; font-size: 12px; color: #475569; }
.ms-rmc .ms-rmc-bud-cell { display: inline-flex; align-items: center; gap: 10px; justify-content: flex-end; min-width: 155px; }
.ms-rmc .ms-rmc-bud-bar { width: 78px; height: 6px; border-radius: 999px; background: #f1f5f9; overflow: hidden; flex-shrink: 0; }
.ms-rmc .ms-rmc-bud-fill { height: 100%; border-radius: 999px; background: #1e3a5f; }
.ms-rmc .ms-rmc-foot { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; margin-top: 14px; padding-top: 10px; border-top: 1px solid #f1f5f9; font-size: 11.5px; color: #64748b; }
.ms-rmc .ms-rmc-foot details { margin: 0; }
.ms-rmc .ms-rmc-foot summary { cursor: pointer; font-weight: 600; color: #334155; }
@media (max-width: 860px) {
  .ms-rmc .ms-rmc-head { padding: 14px 16px; align-items: stretch; }
  .ms-rmc .ms-rmc-head-controls { width: 100%; }
  .ms-rmc .ms-rmc-inner { padding: 4px 16px 16px; }
  .ms-rmc .ms-rmc-kpis { grid-template-columns: 1fr; gap: 12px; }
  .ms-rmc .ms-rmc-kpi { border-left: 0; border-top: 1px solid #e2e8f0; padding: 12px 0 0; }
  .ms-rmc .ms-rmc-kpi:first-child { border-top: 0; padding-top: 0; }
  .ms-rmc .ms-rmc-mid { grid-template-columns: 1fr; }
  .ms-rmc .ms-rmc-cpi-panel { border-left: 0; border-top: 1px solid #e2e8f0; padding-left: 0; padding-top: 16px; }
  .ms-rmc .ms-rmc-bars { overflow-x: auto; padding-bottom: 4px; }
  .ms-rmc .ms-rmc-bud-bar { display: none; }
  .ms-rmc .ms-rmc-bud-cell { min-width: 0; }
}
`

const fmtCompactPhp = (v: number) =>
  v >= 1e9 ? `₱${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `₱${(v / 1e6).toFixed(1)}M` : `₱${Math.round(v).toLocaleString('en-US')}`

const fmtPop = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : `${Math.round(v / 1e3).toLocaleString('en-US')}k`)

const shortRegion = (code: string) =>
  code === 'IV-A' ? 'CALABARZON' : code === 'IV-B' ? 'MIMAROPA' : code === 'V' ? 'Bicol' : code

const shortTier = (tier: string): [string, string] => {
  if (tier.startsWith('Core')) return ['Core', 'core']
  if (tier.startsWith('Tier 1')) return ['Priority', 't1']
  return ['Watch', '']
}

export function installRegionalMarketContextPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-territory')
  if (!page) return () => {}

  const panel = document.createElement('section')
  panel.className = 'chart-card ms-rmc'
  panel.id = 'regionalMarketContext'
  panel.setAttribute('data-runtime-panel', '')
  panel.dataset.summaryLayout = 'done'

  panel.innerHTML = `<style>${STYLE}</style>
    <header class="ms-rmc-head">
      <div>
        <h2 class="ms-rmc-title">Regional Health Market</h2>
        <p class="ms-rmc-sub" data-summary-keep>Market context · 2022–2026 (Not MedShield sales)</p>
      </div>
      <div class="ms-rmc-head-controls" data-summary-keep>
        <label class="ms-rmc-field">Region
          <select id="rmcRegionSelect" class="ms-rmc-select">
            <option value="ALL">All 16 provinces</option>
            <option value="IV-A">CALABARZON</option>
            <option value="IV-B">MIMAROPA</option>
            <option value="V">Bicol</option>
          </select>
        </label>
        <label class="ms-rmc-field">Scope
          <select id="rmcScopeSelect" class="ms-rmc-select">
            <option value="strict">Core medical</option>
            <option value="broad">All health items</option>
          </select>
        </label>
        <button type="button" id="rmcRefreshBtn" class="ms-rmc-btn">Refresh</button>
        <button type="button" id="rmcExportCsv" class="ms-rmc-btn" disabled>Export CSV</button>
      </div>
    </header>
    <div class="ms-rmc-inner">
    <p id="rmcStatus" class="ms-rmc-status" role="status">Open Sales by Area to load regional market context.</p>
    <div id="rmcBody" hidden>
      <dl class="ms-rmc-kpis">
        <div class="ms-rmc-kpi"><dt>Public medical budget</dt><dd id="rmcBudget">–</dd><small id="rmcAwards">–</small></div>
        <div class="ms-rmc-kpi"><dt>People served (2024)</dt><dd id="rmcPop">–</dd><small id="rmcProvCount">–</small></div>
        <div class="ms-rmc-kpi"><dt>Healthcare network</dt><dd id="rmcHosp">–</dd><small id="rmcPhc">–</small></div>
      </dl>
      <div class="ms-rmc-mid">
        <div>
          <h3 class="ms-rmc-sec-title">When Public Buying Peaks</h3>
          <p id="rmcPeakNote" class="ms-rmc-sec-sub">Highest in Jan &amp; Mar (budget release) and Dec (year-end)</p>
          <div id="rmcCalendar" class="ms-rmc-bars" role="region" aria-label="Monthly public medical procurement share"></div>
        </div>
        <div class="ms-rmc-cpi-panel">
          <h3 class="ms-rmc-sec-title">Medicine Price Growth (since 2021)</h3>
          <p class="ms-rmc-sec-sub">Official regional medicine inflation</p>
          <div id="rmcCpi" class="ms-rmc-cpi-list"></div>
        </div>
      </div>
      <div class="ms-rmc-tbl-head">
        <h3 id="rmcTableTitle" class="ms-rmc-sec-title">Top Provinces by Public Medical Market</h3>
        <button type="button" id="rmcToggleAll" class="ms-rmc-toggle-all" hidden>Show all 16 provinces ›</button>
      </div>
      <p id="rmcClimateNote" class="ms-rmc-climate-note" hidden></p>
      <div class="ms-rmc-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Regional medical market scorecard by province">
        <table id="rmcTable" class="product-table"></table>
      </div>
      <div class="ms-rmc-foot">
        <details>
          <summary>Data sources &amp; notes (PhilGEPS · PSA · DOH)</summary>
          <p id="rmcProvenance" class="chart-subtitle" style="margin:6px 0 4px;"></p>
          <ul id="rmcCaveats" class="chart-subtitle" style="margin:0;padding-left:18px;"></ul>
        </details>
        <span>External planning context only — does not change sales forecasts</span>
      </div>
    </div>
    </div>`

  page.append(panel)

  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  let region: RegionCode = 'ALL'
  let scope: MedicalScope = 'strict'
  let showAllProvinces = false
  let lastData: RegionalMarketPayload | null = null
  let disposed = false
  let controller: AbortController | null = null

  let selectedProvince = 'Quezon'

  const highlightTableRow = (prov: string) => {
    selectedProvince = prov
    q<HTMLTableElement>('rmcTable')
      .querySelectorAll<HTMLTableRowElement>('tbody tr[data-province]')
      .forEach((tr) => {
        tr.classList.toggle('is-selected', tr.dataset.province === prov)
      })
  }

  const clearBody = (msg: string) => {
    lastData = null
    q('rmcStatus').textContent = msg
    q('rmcStatus').hidden = false
    q('rmcBody').hidden = true
    q<HTMLButtonElement>('rmcExportCsv').disabled = true
    q('rmcCalendar').replaceChildren()
    q('rmcCpi').replaceChildren()
    q('rmcTable').replaceChildren()
  }

  const renderTable = (d: RegionalMarketPayload) => {
    const allProvs = d.provinces
    const canCollapse = allProvs.length > 7
    let visible = allProvs
    if (canCollapse && !showAllProvinces) {
      const top6 = allProvs.slice(0, 6)
      const qz = allProvs.find((p) => p.province === 'Quezon')
      visible = qz && !top6.some((p) => p.province === 'Quezon') ? [...top6, qz] : allProvs.slice(0, 7)
    }

    const toggleBtn = q<HTMLButtonElement>('rmcToggleAll')
    toggleBtn.hidden = !canCollapse
    toggleBtn.textContent = showAllProvinces ? 'Show top provinces ‹' : `Show all ${allProvs.length} provinces ›`
    q('rmcTableTitle').textContent = showAllProvinces || !canCollapse
      ? `All ${allProvs.length} Provinces by Public Medical Market`
      : 'Top Provinces by Public Medical Market'

    const withWeather = allProvs.filter((p) => p.weather_season)
    const watchCount = withWeather.filter((p) => p.weather_season?.dengue_watch).length
    const climateNote = q('rmcClimateNote')
    if (withWeather.length) {
      climateNote.textContent = `NASA POWER wet seasons: ${watchCount} of ${withWeather.length} provinces warmer than usual (+0.5 °C+ dengue watch) · Planning context only.`
      climateNote.hidden = false
    } else {
      climateNote.hidden = true
    }

    const maxBudget = Math.max(...allProvs.map((p) => p.item_budget_php), 1)
    const tb = q<HTMLTableElement>('rmcTable')
    tb.replaceChildren()
    const head = tb.createTHead().insertRow()
    const cols: Array<[string, boolean]> = [
      ['Province', false], ['Focus', false], ['Wet Season', false], ['Hospitals', true], ['Public Budget', true], ['Drugs Share', true], ['Per Person/Yr', true],
    ]
    for (const [label, isNum] of cols) {
      const th = document.createElement('th')
      th.scope = 'col'
      th.textContent = label
      th.classList.toggle('num', isNum)
      head.append(th)
    }
    const body = tb.createTBody()
    visible.forEach((p, idx) => {
      const row = body.insertRow()
      row.dataset.province = p.province
      if (p.province === selectedProvince) row.classList.add('is-selected')
      const [tierLabel, tierCls] = shortTier(p.expansion_tier)
      const pctWidth = Math.max(8, Math.round((p.item_budget_php / maxBudget) * 100))

      const cProv = row.insertCell()
      cProv.textContent = `${idx + 1}. ${p.province} (${p.region_code})`

      const cTier = row.insertCell()
      cTier.innerHTML = `<span class="ms-rmc-tier ${tierCls}">${tierLabel}</span>`

      const cWet = row.insertCell()
      const ws = p.weather_season
      if (ws) {
        cWet.title = `Prepare by ${ws.rain_prepare_by} · Dengue peak: ${ws.dengue_peak_window} · Leptospirosis peak: ${ws.leptospirosis_peak_window}`
        cWet.innerHTML = `${ws.wettest_3mo_window} <span style="color:#64748b;font-size:11px;">(prep ${ws.rain_prepare_by})</span>${ws.dengue_watch ? '<span class="ms-rmc-watch">Watch</span>' : ''}`
      } else {
        cWet.textContent = '–'
      }

      const cHosp = row.insertCell()
      cHosp.className = 'num'
      cHosp.textContent = String(p.hospitals_2026)

      const cBud = row.insertCell()
      cBud.className = 'num'
      cBud.innerHTML = `<span class="ms-rmc-bud-cell"><span>${fmtCompactPhp(p.item_budget_php)}</span><span class="ms-rmc-bud-bar"><span class="ms-rmc-bud-fill" style="width:${pctWidth}%"></span></span></span>`

      const cDrugs = row.insertCell()
      cDrugs.className = 'num'
      cDrugs.textContent = `${Math.round(p.drugs_pct)}% drugs`

      const cCap = row.insertCell()
      cCap.className = 'num'
      cCap.textContent = `₱${Math.round(p.php_per_capita_yr).toLocaleString('en-US')}`
    })
  }

  const render = (d: RegionalMarketPayload) => {
    lastData = d
    q('rmcBudget').textContent = fmtCompactPhp(d.summary.total_item_budget_php)
    q('rmcAwards').textContent = `${d.summary.total_unique_awards.toLocaleString('en-US')} public awards`
    q('rmcPop').textContent = fmtPop(d.summary.total_pop_2024)
    q('rmcProvCount').textContent = `Across ${d.summary.provinces_count} provinces`
    q('rmcHosp').textContent = d.summary.total_hospitals_2026.toLocaleString('en-US')
    q('rmcPhc').textContent = `Hospitals · ${d.summary.total_primary_hc_2026.toLocaleString('en-US')} clinics`

    const peakNames = d.fiscal_calendar.filter((m) => m.fiscal_peak_flag).map((m) => m.month_label)
    q('rmcPeakNote').textContent = peakNames.length
      ? `Highest in ${peakNames.join(' & ')} (budget release) and Dec (year-end)`
      : 'Monthly share of public medical awards (2022–2025)'

    const maxShare = Math.max(...d.fiscal_calendar.map((m) => m.share_pct), 1)
    const calEl = q('rmcCalendar')
    calEl.replaceChildren(...d.fiscal_calendar.map((m) => {
      const col = document.createElement('div')
      const isDec = !m.fiscal_peak_flag && m.calendar_month === 12
      col.className = `ms-rmc-bar-col${m.fiscal_peak_flag ? ' peak' : isDec ? ' dec' : ''}`
      col.title = `${m.month_label} (${m.years_included}): ${fmtCompactPhp(m.total_budget_php_4yr)} (${m.share_pct.toFixed(1)}%)`
      const barPx = Math.max(14, Math.round((m.share_pct / maxShare) * 76))
      col.innerHTML = `<span class="ms-rmc-bar-val">${m.share_pct.toFixed(1)}%</span><span class="ms-rmc-bar-fill" style="height:${barPx}px"></span><span class="ms-rmc-bar-lbl">${m.month_label}</span>`
      return col
    }))

    const cpiEl = q('rmcCpi')
    const cpiLegend = document.createElement('div')
    cpiLegend.className = 'ms-rmc-cpi-legend'
    cpiLegend.innerHTML = '<span><i style="background:#0f2a44"></i>Medicine prices</span><span><i style="background:#cbd5e1"></i>General inflation (CPI)</span>'
    cpiEl.replaceChildren(cpiLegend, ...d.medicines_cpi_summary.map((c) => {
      const row = document.createElement('div')
      row.className = 'ms-rmc-cpi-pair'
      const medVal = c.medicines_cum_change_vs_2021_01_pct ?? 0
      const allVal = c.all_items_cum_change_vs_2021_01_pct
      const maxVal = Math.max(30, medVal, allVal ?? 0)
      const medPct = Math.min(100, Math.max(10, Math.round((medVal / maxVal) * 100)))
      const allPct = allVal !== null ? Math.min(100, Math.max(10, Math.round((allVal / maxVal) * 100))) : 0
      const medText = c.medicines_cum_change_vs_2021_01_pct !== null ? `+${medVal.toFixed(1)}%` : '–'
      const allText = allVal !== null ? `+${allVal.toFixed(1)}%` : `CPI ${c.medicines_cpi.toFixed(1)}`
      const delta = allVal !== null && c.medicines_cum_change_vs_2021_01_pct !== null ? medVal - allVal : null
      const deltaHtml = delta !== null
        ? `<span class="ms-rmc-cpi-delta ${delta <= 0 ? 'is-slower' : 'is-faster'}">${delta <= 0 ? '−' : '+'}${Math.abs(delta).toFixed(1)} pts ${delta <= 0 ? 'slower' : 'faster'}</span>`
        : ''
      row.innerHTML = `<div class="ms-rmc-cpi-head"><span class="ms-rmc-cpi-reg">${shortRegion(c.region_code)}</span>${deltaHtml}</div>
        <div class="ms-rmc-cpi-bars">
          <div class="ms-rmc-cpi-line"><div class="ms-rmc-cpi-track"><div class="ms-rmc-cpi-fill" style="width:${medPct}%"></div></div><span class="ms-rmc-cpi-val">${medText}</span></div>
          ${allVal !== null ? `<div class="ms-rmc-cpi-line is-cpi"><div class="ms-rmc-cpi-track is-sm"><div class="ms-rmc-cpi-fill is-cpi" style="width:${allPct}%"></div></div><span class="ms-rmc-cpi-val is-muted">${allText}</span></div>` : ''}
        </div>`
      return row
    }))

    if (!d.provinces.some((p) => p.province === selectedProvince)) {
      selectedProvince = d.provinces.some((p) => p.province === 'Quezon')
        ? 'Quezon'
        : (d.provinces[0]?.province ?? '')
    }
    renderTable(d)

    q('rmcProvenance').textContent = `PhilGEPS ${d.source.philgeps_period} · PSA Census ${d.source.psa_census_year} · PSA Medicines CPI ${d.source.psa_cpi_period} · HDX/DOH ${d.source.hdx_facilities_vintage} · SHA-256 ${d.source.scorecard_sha256.slice(0, 12)}…`
    const cav = q('rmcCaveats')
    cav.replaceChildren(...d.caveats.map((c) => {
      const li = document.createElement('li')
      li.textContent = c
      return li
    }))

    q('rmcBody').hidden = false
    q('rmcStatus').hidden = true
    q<HTMLButtonElement>('rmcExportCsv').disabled = false
  }

  const load = () => {
    controller?.abort()
    controller = new AbortController()
    q('rmcStatus').textContent = 'Loading regional market context…'
    q('rmcStatus').hidden = false
    q<HTMLButtonElement>('rmcExportCsv').disabled = true
    const qs = `?region=${encodeURIComponent(region)}&medical_scope=${encodeURIComponent(scope)}`
    getJson<RegionalMarketPayload>(`/api/external/regional-market-context${qs}`, { signal: controller.signal })
      .then((d) => { if (!disposed) render(d) })
      .catch(() => {
        if (!disposed && !controller?.signal.aborted) {
          clearBody('Regional market context is currently unavailable. No substitute values are shown.')
        }
      })
  }

  q<HTMLSelectElement>('rmcRegionSelect').addEventListener('change', (e) => {
    region = (e.target as HTMLSelectElement).value as RegionCode
    showAllProvinces = false
    load()
  })
  q<HTMLSelectElement>('rmcScopeSelect').addEventListener('change', (e) => {
    scope = (e.target as HTMLSelectElement).value as MedicalScope
    load()
  })

  panel.addEventListener('click', (e) => {
    const tr = (e.target as HTMLElement)?.closest<HTMLTableRowElement>('#rmcTable tbody tr[data-province]')
    if (tr?.dataset.province) {
      highlightTableRow(tr.dataset.province)
      return
    }
    const btn = (e.target as HTMLElement)?.closest<HTMLButtonElement>('button')
    if (!btn) return
    if (btn.id === 'rmcRefreshBtn') {
      load()
    } else if (btn.id === 'rmcToggleAll' && lastData) {
      showAllProvinces = !showAllProvinces
      renderTable(lastData)
    } else if (btn.id === 'rmcExportCsv') {
      const qs = `?region=${encodeURIComponent(region)}&medical_scope=${encodeURIComponent(scope)}&format=csv`
      void authHeaders()
        .then((headers) => fetch(`${API_BASE_URL}/api/external/regional-market-context${qs}`, { cache: 'no-store', headers }))
        .then(async (res) => {
          if (!res.ok) throw new Error('Export failed')
          const blob = await res.blob()
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `medshield-regional-market-${region.toLowerCase()}-${scope}.csv`
          document.body.append(a)
          a.click()
          a.remove()
          URL.revokeObjectURL(url)
        })
        .catch(() => {
          q('rmcStatus').textContent = 'CSV export unavailable. Retry after reloading.'
          q('rmcStatus').hidden = false
        })
    }
  })

  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    const navPage = (event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page')
    if (navPage === 'seasonal-outlook' || navPage === 'territory') {
      if (q('rmcBody').hidden) load()
    }
  }
  root.addEventListener('click', activate)
  root.addEventListener('keydown', activate)
  if (page.classList.contains('active') || root.querySelector('#page-seasonal-outlook')?.classList.contains('active')) load()

  return () => {
    disposed = true
    controller?.abort()
    root.removeEventListener('click', activate)
    root.removeEventListener('keydown', activate)
    panel.remove()
  }
}
