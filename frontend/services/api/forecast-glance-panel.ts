import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {pesoShort} from './panel-kit'

type Source = {dataset_id: string; fact_version: number}
type StreamMonth = {period: string; base_php: number; large_php: number}
type Streams = {
  source: Source
  months: StreamMonth[]
  base_next_month_reference_php: number | null
  retrospective_lead1: {base: {cases: number; wape_pct: number} | null}
}
type Breakdowns = {source: Source; large_orders: {chance: {next_month_pct: number; selected_rule: string}}}
type Readiness = {
  source: Source
  latest_period: string
  next_period: string
  government_range: {for_period: string; p10_php: number; p90_php: number}
}

const PERIOD = /^\d{4}-(0[1-9]|1[0-2])$/
const monthFormat = new Intl.DateTimeFormat('en-PH', {month: 'long', year: 'numeric', timeZone: 'UTC'})
const manilaMonth = new Intl.DateTimeFormat('en-CA', {month: '2-digit', year: 'numeric', timeZone: 'Asia/Manila'})
const exactPeso = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP'})
const smallPeso = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 2})
const percent = new Intl.NumberFormat('en-PH', {maximumFractionDigits: 1})
const displayPeso = (value: number | null) => value !== null && Math.abs(value) < 1000 ? smallPeso.format(value) : pesoShort(value)
const monthName = (period: string) => monthFormat.format(new Date(period + '-01T00:00:00Z'))
const nextPeriod = (period: string) => {
  const date = new Date(period + '-01T00:00:00Z')
  date.setUTCMonth(date.getUTCMonth() + 1)
  return date.toISOString().slice(0, 7)
}
const sameSource = (a: Source | undefined, b: Source | undefined) =>
  !!a?.dataset_id && a.dataset_id === b?.dataset_id && Number.isInteger(a.fact_version) && a.fact_version === b?.fact_version
const STYLE = `.fg-panel .fg-metrics:not([hidden]){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .fg-panel dt{font-size:12px;color:var(--text-secondary)}.fg-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .fg-panel dd small{display:block;font-size:12px;font-weight:400;color:var(--text-secondary)}
  .fg-panel .fg-scroll{overflow:auto;max-width:100%}.fg-panel th,.fg-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

export function installForecastGlancePanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card fg-panel'; panel.id = 'fgGlance'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Routine sales outlook</h2>
    <p id="fgStatus" role="status">Open Forecast to load the outlook.</p>
    <p id="fgFinding" class="analytical-finding"></p>
    <dl class="fg-metrics" id="fgMetrics" hidden>
      <div><dt>Routine sales estimate</dt><dd><span id="fgRoutine">–</span></dd></div>
      <div><dt>Past sales-weighted error</dt><dd><span id="fgError">–</span><small id="fgErrorScope"></small></dd></div>
      <div><dt>Past large-order rate</dt><dd><span id="fgChance">–</span><small id="fgChanceScope"></small></dd></div>
      <div><dt>Government large-order range</dt><dd><span id="fgRange">–</span><small id="fgRangeScope"></small></dd></div>
    </dl>
    <div id="fgPlot" style="position:relative;height:260px" hidden><canvas id="fgChart" role="img"></canvas></div>
    <div id="fgEvidence" class="fg-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Routine sales and large orders by month" hidden><table id="fgTable" class="product-table"></table></div>
    <p class="chart-subtitle">The routine estimate uses the six-month average of recorded itemized sales excluding delivery documents of ₱500,000 or more. The six-month average remains the reference. Past sales-weighted error divides total absolute error by total absolute recorded routine sales across scored months. Each test predicts the next recorded month. The large-order rate is the share of recorded months with a large order. The government large-order range uses 24 months and can be exceeded. Candidate figures support planning only.</p>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null, loading = false

  const load = async () => {
    const st = q('fgStatus'); if (loading || st.dataset.loaded === 'true') return
    loading = true; st.textContent = 'Loading from Gold…'
    q('fgMetrics').hidden = true
    q('fgPlot').hidden = true
    q('fgEvidence').hidden = true
    q('fgFinding').textContent = ''
    chart?.destroy()
    chart = null
    const opts = {signal: controller.signal}
    const [streams, breakdowns, readiness] = await Promise.allSettled([getJson<Streams>('/api/sales/sales-streams', opts),
      getJson<Breakdowns>('/api/sales/diagnostic-breakdowns', opts), getJson<Readiness>('/api/sales/readiness', opts)])
    loading = false; if (disposed) return
    const s = streams.status === 'fulfilled' ? streams.value : null, b = breakdowns.status === 'fulfilled' ? breakdowns.value : null, r = readiness.status === 'fulfilled' ? readiness.value : null
    if (!s && !b && !r) { st.textContent = 'Sales outlook unavailable. Reopen Forecast to retry.'; return }

    const history = s?.months ?? []
    const months = history.slice(-12)
    const cutoff = history.at(-1)?.period
    const target = cutoff && PERIOD.test(cutoff) ? nextPeriod(cutoff) : null
    const reference = s?.base_next_month_reference_php ?? null
    const routine = target && reference !== null && Number.isFinite(reference) ? reference : null
    const error = s?.retrospective_lead1?.base
    const errorStart = history[6]?.period
    const scored = error && Number.isFinite(error.wape_pct) && error.cases === history.length - 6 && errorStart && cutoff
    const referenceFeed = s ?? r
    const chanceMatches = b && (!referenceFeed || sameSource(referenceFeed.source, b.source))
    const frequency = chanceMatches ? b.large_orders?.chance : null
    const rate = frequency && Number.isFinite(frequency.next_month_pct) ? frequency.next_month_pct : null
    const governmentRange = r?.government_range
    const readinessMatches = r && PERIOD.test(r.latest_period) && r.next_period === nextPeriod(r.latest_period) &&
      governmentRange?.for_period === r.next_period && (!s || (sameSource(s.source, r.source) && r.next_period === target))
    const range = readinessMatches && governmentRange && Number.isFinite(governmentRange.p10_php) && Number.isFinite(governmentRange.p90_php)
      ? governmentRange : null
    const calendar = Object.fromEntries(manilaMonth.formatToParts(new Date()).map(part => [part.type, part.value]))
    const currentPeriod = `${calendar.year}-${calendar.month}`
    const elapsed = target !== null && target < currentPeriod

    q('fgMetrics').hidden = false
    q('fgRoutine').textContent = displayPeso(routine)
    q('fgError').textContent = scored ? `${percent.format(error.wape_pct)}%` : '–'
    q('fgErrorScope').textContent = scored ? `${monthName(errorStart)}–${monthName(cutoff)} · ${error.cases} scored months` : ''
    q('fgChance').textContent = rate === null ? '–' : `${percent.format(rate)}%`
    q('fgChanceScope').textContent = rate === null ? '' : frequency?.selected_rule === 'share_of_last_12_months'
      ? 'Last 12 recorded months' : 'Recorded months since 2020'
    const lower = range ? displayPeso(range.p10_php) : '–'
    const upper = range ? displayPeso(range.p90_php) : '–'
    q('fgRange').textContent = range && range.p10_php !== range.p90_php ? `${lower}–${upper}` : upper
    q('fgRangeScope').textContent = range && r
      ? `${monthName(range.for_period)}${range.for_period < currentPeriod ? ' · Past target' : ''} · Sales through ${monthName(r.latest_period)}` : ''
    q('fgFinding').textContent = target && cutoff
      ? `${elapsed ? 'Past target · ' : ''}${monthName(target)} ${routine === null ? 'estimate unavailable' : 'estimate'} · Sales recorded through ${monthName(cutoff)}${elapsed ? ' · Target-month sales unavailable' : ''}`
      : ''

    if (months.length) {
      const estimate = target && routine !== null ? {period: target, value: routine} : null
      const canvas = q<HTMLCanvasElement>('fgChart')
      canvas.setAttribute('aria-label', `Recorded routine sales and large orders in pesos, ${monthName(months[0].period)}–${monthName(months.at(-1)!.period)}${estimate ? `, with a candidate routine estimate for ${monthName(estimate.period)}` : ''}`)
      q('fgPlot').hidden = false
      chart = new Chart(canvas, {type: 'bar', data: {
        labels: [...months.map(m => m.period), ...(estimate ? [estimate.period] : [])],
        datasets: [
          {label: 'Recorded routine sales', data: months.map(m => m.base_php), backgroundColor: '#1E3A5F', stack: 's'},
          {label: 'Recorded large orders', data: months.map(m => m.large_php), backgroundColor: '#B45309', stack: 's'},
          ...(estimate ? [{label: 'Candidate routine estimate', data: [...months.map(() => null), estimate.value], backgroundColor: 'rgba(30,58,95,0.35)', borderColor: '#1E3A5F', borderWidth: 1, stack: 's'}] : []),
        ]},
        options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'}, tooltip: {callbacks: {
          label: c => c.parsed.y === null ? '' : `${c.dataset.label}: ${exactPeso.format(c.parsed.y)}`,
        }}},
          scales: {x: {stacked: true, ticks: {maxRotation: 0}}, y: {stacked: true, ticks: {callback: v => pesoShort(Number(v))}}}}})
      const t = q<HTMLTableElement>('fgTable'); t.replaceChildren()
      const h = t.createTHead().insertRow()
      for (const [i, label] of ['Month', 'Evidence', 'Routine sales', 'Large orders'].entries()) {
        const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; th.classList.toggle('num', i >= 2); h.append(th)
      }
      const body = t.createTBody()
      const rows = [...months].reverse().map(m => [m.period, 'Recorded', exactPeso.format(m.base_php), exactPeso.format(m.large_php)])
      if (estimate) rows.unshift([estimate.period, 'Candidate estimate', exactPeso.format(estimate.value), 'Unavailable'])
      for (const values of rows) {
        const row = body.insertRow()
        values.forEach((value, i) => { const cell = row.insertCell(); cell.textContent = value; cell.classList.toggle('num', i >= 2) })
      }
      q('fgEvidence').hidden = false
    }
    const mismatch = (b && !chanceMatches) || (r && !readinessMatches)
    const missing = [!s && 'routine sales', rate === null && 'large-order rate', !range && 'government large-order range'].filter(Boolean)
    st.textContent = `Candidate · Itemized sales${missing.length ? ` · Unavailable: ${missing.join(', ')}` : ''}${mismatch ? ' · Sources or periods differ' : ''}`
    st.dataset.loaded = missing.length ? 'partial' : 'true'
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'forecast') void load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) void load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
