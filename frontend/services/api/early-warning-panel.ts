import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type Disease = {month: string; dii: number | null; normal_dii: number | null; ratio: number | null}
type Point = {month: string; rsi: number | null; rain_mm: number | null; dengue_dii: number | null; leptospirosis_dii: number | null}
type Territory = {territory: string; rain_month: string; rsi: number | null; rain_mm: number | null; rsi_threshold: number | null; rain_flag: boolean
  history_years: number; disease: {Dengue: Disease; Leptospirosis: Disease}; series: Point[]}
type Enso = {month: string; season: string; oni: number; phase: string; strength: string} | null
type EarlyWarning = {latest_rain_month: string; latest_disease_month: string; territories: Territory[]; enso?: Enso}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthName = (p: string) => `${MONTHS[Number(p.slice(5)) - 1]} ${p.slice(0, 4)}`
const nextMonth = (p: string) => { const [y, m] = p.split('-').map(Number); return monthName(m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`) }
const f1 = (v: number | null) => v === null || !Number.isFinite(v) ? '–' : v.toFixed(1)
const vsNormal = (d: Disease) => d.ratio === null ? '–' : d.ratio >= 1.25 ? 'Above normal' : d.ratio <= 0.8 ? 'Below normal' : 'Near normal'
const STYLE = `.ew-panel .ew-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .ew-panel dt{font-size:12px;color:var(--text-secondary)}.ew-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .ew-panel .ew-controls{display:flex;gap:var(--space-3,12px);align-items:center;flex-wrap:wrap;margin:var(--space-2,8px) 0}.ew-panel select{min-height:32px}
  .ew-panel .ew-scroll{overflow:auto;max-width:100%}.ew-panel th,.ew-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

/** Area Prioritization: rain and disease early warning per territory (planning context only; decision 017). */
export function installEarlyWarningPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-territory')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card ew-panel'; panel.id = 'ewWarning'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Rain and disease early warning</h2>
    <p id="ewStatus" role="status">Open Area Prioritization to load the early warning.</p>
    <p id="ewFinding" class="analytical-finding"></p>
    <dl class="ew-metrics"><div><dt>Territories with heavy rain</dt><dd id="ewFlagged">–</dd></div><div><dt>Latest rain month</dt><dd id="ewRainMonth">–</dd></div>
      <div><dt>Dengue above normal</dt><dd id="ewDengue">–</dd></div><div><dt>Leptospirosis above normal</dt><dd id="ewLepto">–</dd></div>
      <div><dt>Climate (ENSO)</dt><dd id="ewEnso">–</dd></div></dl>
    <p id="ewEnsoNote" data-summary-keep style="font-size:13px;margin:0"></p>
    <div class="ew-controls" data-summary-keep><label for="ewTerritory">Territory</label><select id="ewTerritory"></select></div>
    <div style="position:relative;height:280px"><canvas id="ewChart" role="img" aria-label="Rainfall severity and disease per 100,000 people, last 24 months"></canvas></div>
    <div class="ew-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Rain and disease by territory"><table id="ewTable" class="product-table"></table></div>
    <p class="chart-subtitle">Heavy rain means this month's rainfall severity (NASA POWER) is in the top quarter for the same month since 2018. In a pre-registered test, heavy rain was followed by more leptospirosis and dengue in the same territory one to two months later. ENSO is NOAA's Oceanic Niño Index (3-month mean); El Niño at +0.5 or more, La Niña at −0.5 or less. Disease is DOH reported cases per 100,000 people; "normal" is the median for the same month in earlier years, and the latest month may still rise as late reports arrive. Planning context only: not a sales forecast or a purchase instruction.</p>`
  page.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, data: EarlyWarning | null = null, chart: Chart | null = null

  const renderChart = () => {
    const t = data?.territories.find(x => x.territory === q<HTMLSelectElement>('ewTerritory').value); if (!t) return
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('ewChart'), {type: 'bar', data: {labels: t.series.map(p => monthName(p.month)), datasets: [
      {type: 'bar', label: 'Rainfall severity', data: t.series.map(p => p.rsi), backgroundColor: 'rgba(30,58,95,0.35)', yAxisID: 'rain', order: 2},
      {type: 'line', label: 'Leptospirosis per 100,000', data: t.series.map(p => p.leptospirosis_dii), borderColor: '#B45309', backgroundColor: '#B45309', yAxisID: 'lepto', pointRadius: 2, order: 1},
      {type: 'line', label: 'Dengue per 100,000', data: t.series.map(p => p.dengue_dii), borderColor: '#1E3A5F', backgroundColor: '#1E3A5F', yAxisID: 'dengue', pointRadius: 2, order: 0}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, interaction: {mode: 'index', intersect: false}, plugins: {legend: {position: 'bottom'}},
        scales: {x: {ticks: {maxTicksLimit: 8}}, rain: {position: 'left', min: 0, max: 1, title: {display: true, text: 'Rain severity'}},
          dengue: {position: 'right', min: 0, title: {display: true, text: 'Dengue'}, grid: {drawOnChartArea: false}},
          lepto: {display: false, min: 0}}}})
  }
  const render = (d: EarlyWarning) => {
    data = d; const ts = d.territories, flagged = ts.filter(t => t.rain_flag)
    const above = (k: 'Dengue' | 'Leptospirosis') => ts.filter(t => (t.disease[k].ratio ?? 0) >= 1.25).map(t => t.territory)
    q('ewFlagged').textContent = `${flagged.length} of ${ts.length}`; q('ewRainMonth').textContent = monthName(d.latest_rain_month)
    q('ewDengue').textContent = `${above('Dengue').length} of ${ts.length}`; q('ewLepto').textContent = `${above('Leptospirosis').length} of ${ts.length}`
    q('ewFinding').textContent = flagged.length
      ? `Heavy rain in ${monthName(d.latest_rain_month)} in ${flagged.map(t => t.territory).join(', ')}: leptospirosis and dengue usually rise there in ${nextMonth(d.latest_rain_month)}. Check stock for those areas.`
      : `Rainfall in ${monthName(d.latest_rain_month)} was within the usual range in all ${ts.length} territories, so no rain-driven disease rise is expected in ${nextMonth(d.latest_rain_month)}.`
    const sel = q<HTMLSelectElement>('ewTerritory'); sel.replaceChildren(...ts.map(t => new Option(t.territory + (t.rain_flag ? ' (heavy rain)' : ''), t.territory)))
    sel.value = (flagged[0] ?? ts[0]).territory; renderChart()
    const tb = q<HTMLTableElement>('ewTable'); tb.replaceChildren()
    const head = tb.createTHead().insertRow()
    for (const [l, n] of [['Territory', false], [`Rain severity ${monthName(d.latest_rain_month)}`, true], ['Heavy-rain line', true], ['Heavy rain', false],
      [`Dengue ${monthName(d.latest_disease_month)}`, true], ['Normal', true], ['', false], [`Leptospirosis ${monthName(d.latest_disease_month)}`, true], ['Normal', true], ['', false]] as const) {
      const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', n); head.append(th) }
    const body = tb.createTBody()
    for (const t of ts) { const r = body.insertRow(); [t.territory, t.rsi === null ? '–' : t.rsi.toFixed(2), t.rsi_threshold === null ? '–' : t.rsi_threshold.toFixed(2), t.rain_flag ? 'Yes' : 'No',
      f1(t.disease.Dengue.dii), f1(t.disease.Dengue.normal_dii), vsNormal(t.disease.Dengue), f1(t.disease.Leptospirosis.dii), f1(t.disease.Leptospirosis.normal_dii), vsNormal(t.disease.Leptospirosis)]
      .forEach((v, i) => { const td = r.insertCell(); td.textContent = v; td.classList.toggle('num', [1, 2, 4, 5, 7, 8].includes(i)) }) }
    const e = d.enso
    if (e) {
      const label = e.phase === 'Neutral' ? 'Neutral' : `${e.strength ? e.strength.charAt(0).toUpperCase() + e.strength.slice(1) + ' ' : ''}${e.phase === 'El Nino' ? 'El Niño' : 'La Niña'}`
      q('ewEnso').textContent = `${label} (${e.oni > 0 ? '+' : ''}${e.oni.toFixed(1)})`
      q('ewEnsoNote').textContent = e.phase === 'El Nino' ? `El Niño is under way (${e.season} ${e.month.slice(0, 4)}); it usually brings below-normal rainfall to the Philippines in the following months.`
        : e.phase === 'La Nina' ? `La Niña is under way (${e.season} ${e.month.slice(0, 4)}); it usually brings above-normal rainfall to the Philippines in the following months.` : ''
    }
    q('ewStatus').textContent = `Live data · rain to ${monthName(d.latest_rain_month)} · DOH cases to ${monthName(d.latest_disease_month)} · 7 territories`
  }
  q('ewTerritory').addEventListener('change', renderChart)
  const load = () => {
    const el = q('ewStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<EarlyWarning>('/api/external/early-warning', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Early warning unavailable. Reopen the page to retry; no substitute values were used.' })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'territory') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
