import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

type Disease = {month: string; dii: number | null; normal_dii: number | null; ratio: number | null}
type Point = {month: string; rsi: number | null; rain_mm: number | null; dengue_dii: number | null; leptospirosis_dii: number | null}
type Territory = {territory: string; rain_month: string; rsi: number | null; rsi_threshold: number | null;
  disease: {Dengue: Disease; Leptospirosis: Disease}; series: Point[]
  temperature?: {month: string; mean_c: number; normal_c: number | null; anomaly_c: number | null; watch_dengue_from: string | null} | null
  climate?: {pagasa_type: string | null; observed_season: {years: number; peak_label: string; prepare_by: string; peak_share_pct: number} | null}}
type Enso = {month: string; season: string; oni: number; phase: string; strength: string; context?: string} | null
type EarlyWarning = {latest_rain_month: string; latest_disease_month: string; territories: Territory[]; enso?: Enso}

const isReading = (value: number | null): value is number => value !== null && Number.isFinite(value)
const reading = (value: number | null, digits = 1) => isReading(value) ? value.toFixed(digits) : '–'
const rainfallStatus = (territory: Territory, period: string) =>
  territory.rain_month !== period || !isReading(territory.rsi) || !isReading(territory.rsi_threshold)
    ? 'Unavailable' : territory.rsi >= territory.rsi_threshold ? 'At or above threshold' : 'Below threshold'
const diseaseRatio = (disease: Disease, period: string) => disease.month === period ? disease.ratio : null
const vsNormal = (ratio: number | null) => !isReading(ratio) ? 'Unavailable' : ratio >= 1.25 ? 'Above normal' : ratio <= 0.8 ? 'Below normal' : 'Near normal'
const STYLE = `.ew-panel .ew-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .ew-panel dt{font-size:12px;color:var(--text-secondary)}.ew-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .ew-panel .ew-controls{display:flex;gap:var(--space-3,12px);align-items:center;flex-wrap:wrap;margin:var(--space-2,8px) 0}.ew-panel select{min-height:32px}
  .ew-panel .ew-scroll{overflow:auto;max-width:100%}.ew-panel th,.ew-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

/** Area Prioritization: recorded rain and disease indicators for planning (decision 017). */
export function installEarlyWarningPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-territory')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card ew-panel'; panel.id = 'ewWarning'; panel.setAttribute('data-runtime-panel', ''); panel.dataset.summaryLayout = 'done'
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Rain and disease indicators</h2><p class="area-coverage-note" data-summary-keep>Helps with seasonal planning; does not predict sales.</p>
    <p id="ewStatus" role="status">Open Area Prioritization to load the indicators.</p>
    <dl class="ew-metrics"><div><dt>Unusually high rain</dt><dd id="ewFlagged">–</dd><small id="ewRainPeriod"></small></div>
      <div><dt>Dengue above normal</dt><dd id="ewDengue">–</dd><small class="ew-disease-period"></small></div><div><dt>Leptospirosis above normal</dt><dd id="ewLepto">–</dd><small class="ew-disease-period"></small></div></dl>
    <p>Counts cover areas with usable comparisons.</p>
    <div class="ew-controls" data-summary-keep><label for="ewTerritory">Area</label><select id="ewTerritory" disabled></select></div>
    <p id="ewSeason" class="area-coverage-note" data-summary-keep hidden></p>
    <div id="ewPlot" class="ew-charts" hidden>
      <figure><figcaption>Rainfall indicator</figcaption><p>NASA POWER estimate · 0–1 scale</p><div class="ew-chart"><canvas id="ewRainChart" role="img" aria-label="NASA POWER rainfall indicator, zero to one scale"></canvas></div></figure>
      <figure><figcaption>Reported disease cases</figcaption><p>Cases per 100,000 people</p><div class="ew-chart"><canvas id="ewChart" role="img" aria-label="Dengue and leptospirosis cases per 100,000 people on a shared scale"></canvas></div></figure>
      <p>Missing readings remain gaps.</p>
    </div>
    <details id="ewWarningDetails" class="summary-layout-details"><summary>Details</summary>
    <p id="ewFinding"></p>
    <div class="ew-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Rain and disease by territory"><table id="ewTable" class="product-table"></table></div>
    <p id="ewEnsoNote" class="chart-subtitle" hidden><span id="ewEnso"></span><span id="ewEnsoPeriod"></span></p>
    <p class="chart-subtitle">The NASA POWER rainfall indicator uses the 75th percentile for the same calendar month in earlier years since 2018. DOH cases are reported per 100,000 people and compared with the historical median for the same month. Counts above normal use territories with a usable comparison. Historical associations inform seasonal planning. A province-month with no DOH report shows as unavailable, not zero. Albay, a delivery area, is not covered yet: its DOH mapping and weather series are not approved (decision 020).</p></details>`
  page.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, data: EarlyWarning | null = null, chart: Chart | null = null, rainChart: Chart | null = null

  const renderChart = () => {
    const t = data?.territories.find(x => x.territory === q<HTMLSelectElement>('ewTerritory').value); if (!t) return
    // Items 5–6: this area's own rain season (NASA POWER), the cited PAGASA type where named, and ENSO context.
    const season = t.climate?.observed_season, enso = data?.enso?.context
    q('ewSeason').textContent = season
      ? `Rain season here: wettest ${season.peak_label} (${season.peak_share_pct.toFixed(0)}% of yearly rain, ${season.years} years) · prepare by ${season.prepare_by}${t.climate?.pagasa_type ? ` · PAGASA ${t.climate.pagasa_type}` : ''}${enso ? ` · ${enso}` : ''}`
      : enso ?? ''
    const tp = t.temperature
    if (tp && tp.anomaly_c !== null) q('ewSeason').textContent += ` · Temperature ${tp.mean_c.toFixed(1)} °C (${tp.anomaly_c >= 0 ? '+' : '−'}${Math.abs(tp.anomaly_c).toFixed(1)} °C vs usual for ${monthLabel(tp.month)})${tp.watch_dengue_from ? `; warmer than usual has preceded more dengue about two months later, so watch from ${monthLabel(tp.watch_dengue_from)}` : ''}`
    q('ewSeason').hidden = !q('ewSeason').textContent
    chart?.destroy(); rainChart?.destroy()
    const labels = t.series.map(p => monthLabel(p.month))
    rainChart = new Chart(q<HTMLCanvasElement>('ewRainChart'), {type: 'bar', data: {labels, datasets: [
      {label: 'Rainfall indicator', data: t.series.map(p => p.rsi), backgroundColor: 'rgba(30,58,95,0.4)'}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {display: false}},
        scales: {x: {ticks: {maxTicksLimit: 6}}, y: {min: 0, max: 1}}}})
    chart = new Chart(q<HTMLCanvasElement>('ewChart'), {type: 'line', data: {labels, datasets: [
      {label: 'Dengue', data: t.series.map(p => p.dengue_dii), borderColor: '#1E3A5F', backgroundColor: '#1E3A5F', pointRadius: 2, spanGaps: false},
      {label: 'Leptospirosis', data: t.series.map(p => p.leptospirosis_dii), borderColor: '#B45309', backgroundColor: '#B45309', pointRadius: 2, spanGaps: false}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, interaction: {mode: 'index', intersect: false}, plugins: {legend: {position: 'bottom'}},
        scales: {x: {ticks: {maxTicksLimit: 6}}, y: {min: 0, title: {display: true, text: 'Cases per 100,000'}}}}})
  }
  const render = (d: EarlyWarning) => {
    if (!d.territories.length) throw new Error('No territory indicators')
    data = d
    const rows = d.territories.map(territory => ({territory, rain: rainfallStatus(territory, d.latest_rain_month)}))
    const flagged = rows.filter(row => row.rain === 'At or above threshold')
    const below = rows.filter(row => row.rain === 'Below threshold').length
    const unknown = rows.length - flagged.length - below
    const compared = rows.length - unknown
    const countAbove = (disease: 'Dengue' | 'Leptospirosis') => {
      const ratios = d.territories.map(t => diseaseRatio(t.disease[disease], d.latest_disease_month)).filter(isReading)
      return ratios.length ? `${ratios.filter(ratio => ratio >= 1.25).length} of ${ratios.length}` : '–'
    }
    q('ewRainPeriod').textContent = monthLabel(d.latest_rain_month)
    panel.querySelectorAll('.ew-disease-period').forEach(el => { el.textContent = monthLabel(d.latest_disease_month) })
    q('ewFlagged').textContent = compared ? `${flagged.length} of ${compared}` : '–'
    q('ewDengue').textContent = countAbove('Dengue')
    q('ewLepto').textContent = countAbove('Leptospirosis')
    q('ewFinding').textContent = `Rainfall indicator: ${flagged.length} at or above threshold · ${below} below · ${unknown} unavailable. Seasonal planning context.`
    const sel = q<HTMLSelectElement>('ewTerritory')
    sel.replaceChildren(...rows.map(({territory, rain}) => new Option(`${territory.territory} (${rain.toLowerCase()})`, territory.territory)))
    sel.value = (flagged[0] ?? rows[0]).territory.territory
    sel.disabled = false
    q('ewPlot').hidden = false
    renderChart()
    const tb = q<HTMLTableElement>('ewTable'); tb.replaceChildren()
    const head = tb.createTHead().insertRow()
    for (const [l, n] of [['Territory', false], [`Rain indicator ${monthLabel(d.latest_rain_month)}`, true], ['Historical threshold', true], ['Rain status', false],
      [`Dengue ${monthLabel(d.latest_disease_month)}`, true], ['Normal', true], ['Dengue comparison', false], [`Leptospirosis ${monthLabel(d.latest_disease_month)}`, true], ['Normal', true], ['Leptospirosis comparison', false]] as const) {
      const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', n); head.append(th) }
    const body = tb.createTBody()
    for (const {territory: t, rain} of rows) {
      const row = body.insertRow()
      const rainPeriodMatches = t.rain_month === d.latest_rain_month
      const values = [t.territory, reading(rainPeriodMatches ? t.rsi : null, 2), reading(rainPeriodMatches ? t.rsi_threshold : null, 2), rain]
      for (const disease of [t.disease.Dengue, t.disease.Leptospirosis]) {
        const periodMatches = disease.month === d.latest_disease_month
        values.push(reading(periodMatches ? disease.dii : null), reading(periodMatches ? disease.normal_dii : null), vsNormal(diseaseRatio(disease, d.latest_disease_month)))
      }
      values.forEach((value, index) => { const td = row.insertCell(); td.textContent = value; td.classList.toggle('num', [1, 2, 4, 5, 7, 8].includes(index)) })
    }
    const e = d.enso
    if (e) {
      const label = e.phase === 'Neutral' ? 'Neutral' : `${e.strength ? e.strength.charAt(0).toUpperCase() + e.strength.slice(1) + ' ' : ''}${e.phase === 'El Nino' ? 'El Niño' : 'La Niña'}`
      q('ewEnso').textContent = `${label} (${e.oni > 0 ? '+' : ''}${e.oni.toFixed(1)})`
      q('ewEnsoPeriod').textContent = ` · NOAA Oceanic Niño Index · ${e.season} ${e.month.slice(0, 4)}`
      q('ewEnsoNote').hidden = false
    }
    q('ewStatus').textContent = `NASA POWER rainfall · ${monthLabel(d.latest_rain_month)} · DOH reported cases · ${monthLabel(d.latest_disease_month)}`
  }
  q('ewTerritory').addEventListener('change', renderChart)
  const load = () => {
    const el = q('ewStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<EarlyWarning>('/api/external/early-warning', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Rain and disease indicators unavailable. Reopen Area Prioritization to retry.' })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    const navPage = (event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page')
    if (navPage === 'seasonal-outlook' || navPage === 'territory') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active') || root.querySelector('#page-seasonal-outlook')?.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); rainChart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
