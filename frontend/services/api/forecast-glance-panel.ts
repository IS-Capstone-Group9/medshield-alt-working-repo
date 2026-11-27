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
  government_range: {for_period: string; p10_php: number; p90_php: number; months_with_large_order: number; window_months: number}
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
const QUARTER_NAMES = ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec']
const recordedQuarters = (months: StreamMonth[]) => {
  const quarters = new Map<string, StreamMonth[]>()
  for (const row of months) {
    const quarter = Math.floor((Number(row.period.slice(5)) - 1) / 3)
    const key = `${QUARTER_NAMES[quarter]} ${row.period.slice(0, 4)}`
    const group = quarters.get(key) ?? []
    group.push(row)
    quarters.set(key, group)
  }
  return [...quarters.entries()].filter(([, rows]) => rows.length === 3 && new Set(rows.map(row => row.period)).size === 3)
    .slice(-3).map(([period, rows]) => ({
      period,
      base_php: rows.reduce((sum, row) => sum + row.base_php, 0),
      large_php: rows.reduce((sum, row) => sum + row.large_php, 0),
    }))
}
const STYLE = `.fg-panel .fg-scroll{overflow:auto;max-width:100%}.fg-panel th,.fg-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

export function installForecastGlancePanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'fg-panel'; panel.id = 'fgGlance'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style>
    <div class="forecast-lead-card forecast-ledger-wrap">
    <div class="forecast-heading forecast-heading-between forecast-ledger-head">
      <div class="forecast-heading"><h2 class="chart-title">Routine sales &amp; large orders</h2><span id="fgCandidate" class="forecast-candidate" hidden>Unpublished candidate</span></div>
      <p id="fgStatus" role="status">Open Forecast to load the outlook.</p>
    </div>
    <p id="fgFinding" class="analytical-finding"></p>
    <dl class="fg-metrics forecast-metrics forecast-ledger-strip forecast-ledger-r" id="fgMetrics" hidden>
      <div class="forecast-ledger-cell"><dt>Routine sales estimate <span class="forecast-tag">Itemized</span></dt><dd><span id="fgRoutine">–</span><small>Excludes ₱500k+ large orders</small></dd></div>
      <div class="forecast-ledger-cell"><dt>Past sales-weighted error</dt><dd><span id="fgError">–</span><small id="fgErrorScope"></small></dd></div>
      <div class="forecast-ledger-cell forecast-ledger-subtle"><dt>Months with a large order</dt><dd><span id="fgChance">–</span><small id="fgChanceScope"></small></dd><dd id="fgChanceTicks" class="forecast-scale-block" hidden></dd></div>
    </dl></div>
    <div class="forecast-split forecast-unified-split" id="fgContents" hidden>
      <div class="forecast-pane forecast-chart-card" id="fgPlot" hidden>
        <div class="forecast-heading forecast-heading-between">
          <div><h3 class="chart-title" id="fgChartHeading">Recorded sales mix</h3><p class="forecast-card-sub">Routine sales vs. ₱500k+ large orders</p></div>
          <div class="qr-controls">
            <div class="forecast-seg" role="group" aria-label="Group by">
              <button type="button" data-fg-group="quarter" aria-pressed="true">Quarter</button>
              <button type="button" data-fg-group="month" aria-pressed="false">Month</button>
            </div>
            <label class="dashboard-visually-hidden" for="fgGroup">Group by</label>
            <select id="fgGroup" class="dashboard-visually-hidden" tabindex="-1"><option value="quarter">Quarter</option><option value="month">Month</option></select>
          </div>
        </div>
        <div class="forecast-chart-key"><span><i class="forecast-key-bar" aria-hidden="true"></i>Recorded routine sales</span><span><i class="forecast-key-stone" aria-hidden="true"></i>Recorded large orders (₱500k+)</span></div>
        <div class="forecast-plot"><canvas id="fgChart" role="img"></canvas></div>
        <div class="forecast-card-footer">
          <details class="chart-method" id="fgGlanceDetails"><summary>Monthly breakdown &amp; method</summary>
          <div id="fgEvidence" class="fg-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Routine sales and large orders by month" hidden><table id="fgTable" class="product-table"></table></div>
          <p class="chart-subtitle">Routine estimates average the latest six months, excluding delivery documents of ₱500,000 or more. Sales-weighted error divides total absolute error by total absolute recorded routine sales. The large-order rate is the share of recorded months with a large order.</p></details>
        </div>
      </div>
      <div class="forecast-pane forecast-side-card forecast-tender" id="fgTender">
        <div>
          <h3 class="chart-title">Government large-order range</h3>
          <p id="fgRangeScope" class="forecast-card-sub"></p>
          <strong id="fgRange">–</strong>
          <div id="fgRangeTrack" class="forecast-open-track" hidden>
            <div class="forecast-open-hairline" aria-hidden="true"><span class="is-solid"></span><span class="is-dashed"></span></div>
            <div class="forecast-scale-caption"><span>₱0</span><span id="fgRangeCapNote">Orders can exceed this range</span></div>
          </div>
          <div id="fgFreqWrap" class="forecast-kv-block" hidden>
            <p id="fgRangeFrequency"></p>
            <div class="forecast-thin-track" aria-hidden="true"><div id="fgFreqFill" class="forecast-thin-fill is-stone"></div></div>
          </div>
          <p id="fgRangeLimit" hidden>Orders can exceed this range.</p>
        </div>
        <button type="button" class="forecast-link" data-forecast-detail="readinessPanelContext">Recorded orders &amp; method <span aria-hidden="true">→</span></button>
      </div>
    </div>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null, loading = false

  let recentMonths: StreamMonth[] = [], estimate: {period: string; value: number} | null = null
  const syncGroupButtons = (value: string) => {
    panel.querySelectorAll<HTMLButtonElement>('[data-fg-group]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.fgGroup === value))
    })
  }
  const drawChart = () => {
    if (!recentMonths.length) return
    const selectedGroup = q<HTMLSelectElement>('fgGroup').value
    syncGroupButtons(selectedGroup)
    const quarters = selectedGroup === 'quarter' ? recordedQuarters(recentMonths) : []
    const grouped = quarters.length > 0
    const rows = grouped ? quarters : recentMonths
    const candidate = grouped ? null : estimate
    q('fgChartHeading').textContent = grouped ? 'Recorded sales mix by quarter' : 'Sales mix by month'
    const canvas = q<HTMLCanvasElement>('fgChart')
    canvas.setAttribute('aria-label', grouped ? `Recorded routine sales and large orders by quarter, ${rows[0].period} to ${rows.at(-1)!.period}`
      : `Recorded routine sales and large orders in pesos, ${monthName(rows[0].period)}–${monthName(rows.at(-1)!.period)}${candidate ? `, with a candidate routine estimate for ${monthName(candidate.period)}` : ''}`)
    const stackLabels = {
      id: 'fgStackTotals',
      afterDatasetsDraw(c: Chart) {
        if (!grouped) return
        const {ctx} = c
        const topMeta = c.getDatasetMeta(1)
        const botMeta = c.getDatasetMeta(0)
        ctx.save()
        ctx.textAlign = 'center'
        rows.forEach((row, i) => {
          const topBar = topMeta.data[i], botBar = botMeta.data[i]
          if (!topBar || !botBar) return
          const total = row.base_php + row.large_php
          ctx.font = '700 11.5px Inter, system-ui, sans-serif'; ctx.fillStyle = '#112233'
          ctx.fillText(pesoShort(total), topBar.x, topBar.y - 8)
          ctx.font = '500 10.5px Inter, system-ui, sans-serif'; ctx.fillStyle = '#ffffff'
          if (botBar.y - topBar.y > 22 && row.large_php > 0) ctx.fillText(pesoShort(row.large_php), topBar.x, (topBar.y + botBar.y) / 2 + 4)
          const botBase = c.scales.y.getPixelForValue(0)
          if (botBase - botBar.y > 22 && row.base_php > 0) ctx.fillText(pesoShort(row.base_php), botBar.x, (botBar.y + botBase) / 2 + 4)
        })
        ctx.restore()
      },
    }
    chart?.destroy()
    chart = new Chart(canvas, {type: 'bar', plugins: [stackLabels], data: {
        labels: [...rows.map(row => grouped ? row.period : monthName(row.period)), ...(candidate ? [monthName(candidate.period)] : [])],
        datasets: [
          {label: 'Recorded routine sales', data: rows.map(m => m.base_php), backgroundColor: '#1b3650', stack: 's', maxBarThickness: 78},
          {label: 'Recorded large orders', data: rows.map(m => m.large_php), backgroundColor: '#9a7b4f', borderRadius: {topLeft: 5, topRight: 5}, stack: 's', maxBarThickness: 78},
          ...(candidate ? [{label: 'Candidate routine estimate', data: [...rows.map(() => null), candidate.value], backgroundColor: 'rgba(47,93,138,0.22)', borderColor: '#2f5d8a', borderWidth: 1.5, borderRadius: {topLeft: 5, topRight: 5}, stack: 's', maxBarThickness: 78}] : []),
        ]},
        options: {responsive: true, maintainAspectRatio: false, animation: false, layout: {padding: {top: grouped ? 22 : 8}}, plugins: {legend: {display: !grouped, position: 'bottom'}, tooltip: {callbacks: {
          label: c => c.parsed.y === null ? '' : `${c.dataset.label}: ${exactPeso.format(c.parsed.y)}`,
        }}},
          scales: {x: {stacked: true, title: {display: false, text: grouped ? 'Quarter' : 'Month'}, grid: {display: false}, border: {color: '#cbd5e1'}, ticks: {maxRotation: 0, maxTicksLimit: 8}}, y: {beginAtZero: true, stacked: true, border: {display: false}, grid: {color: '#eef2f6'}, ticks: {callback: v => pesoShort(Number(v))}}}}})
  }
  q('fgGroup').addEventListener('change', drawChart)
  panel.addEventListener('click', event => {
    const btn = (event.target as Element).closest<HTMLButtonElement>('[data-fg-group]')
    if (!btn?.dataset.fgGroup) return
    const select = q<HTMLSelectElement>('fgGroup')
    if (select.value !== btn.dataset.fgGroup) { select.value = btn.dataset.fgGroup; drawChart() }
  })

  const load = async () => {
    const st = q('fgStatus'); if (loading || st.dataset.loaded === 'true') return
    loading = true; st.textContent = 'Loading from Gold…'
    q('fgMetrics').hidden = true
    q('fgContents').hidden = true
    q('fgCandidate').hidden = true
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
    q('fgContents').hidden = false
    q('fgCandidate').hidden = routine === null && !range
    q('fgRoutine').textContent = displayPeso(routine)
    q('fgError').textContent = scored ? `${percent.format(error.wape_pct)}%` : '–'
    q('fgErrorScope').textContent = scored ? `${monthName(errorStart)}–${monthName(cutoff)} · ${error.cases} scored months` : ''
    q('fgChance').textContent = rate === null ? '–' : `${percent.format(rate)}%`
    q('fgChanceScope').textContent = rate === null ? '' : frequency?.selected_rule === 'share_of_last_12_months'
      ? 'Last 12 recorded months' : 'Recorded months since 2020'
    const ticksHost = q('fgChanceTicks')
    if (rate !== null && rate >= 0 && rate <= 100) {
      const filled = Math.round((rate / 100) * 12)
      const row = document.createElement('div'); row.className = 'forecast-tick-row'; row.setAttribute('aria-hidden', 'true')
      row.style.gridTemplateColumns = 'repeat(12, minmax(0, 1fr))'
      for (let i = 0; i < 12; i++) row.append(Object.assign(document.createElement('i'), {className: i < filled ? 'is-stone' : 'is-off'}))
      ticksHost.replaceChildren(row); ticksHost.hidden = false
    } else { ticksHost.replaceChildren(); ticksHost.hidden = true }
    const lower = range ? displayPeso(range.p10_php) : '–'
    const upper = range ? displayPeso(range.p90_php) : '–'
    q('fgRange').textContent = range && range.p10_php !== range.p90_php ? `${lower}–${upper}` : upper
    q('fgRangeScope').textContent = range && r
      ? `${monthName(range.for_period)}${range.for_period < currentPeriod ? ' · Past target' : ''} · Sales through ${monthName(r.latest_period)}` : ''
    q('fgRangeTrack').hidden = !range
    if (range) q('fgRangeCapNote').textContent = `Orders can exceed ${upper}`
    q('fgRangeLimit').hidden = !range
    const hasFrequency = !!range && Number.isFinite(range.months_with_large_order) && range.window_months > 0
    q('fgFreqWrap').hidden = !hasFrequency
    q('fgRangeFrequency').textContent = hasFrequency ? `${range.months_with_large_order} of ${range.window_months} months had a government large order` : ''
    if (hasFrequency) q('fgFreqFill').style.width = `${Math.max(0, Math.min(100, (range.months_with_large_order / range.window_months) * 100)).toFixed(1)}%`
    q('fgFinding').textContent = target && cutoff
      ? `${elapsed ? 'Past target · ' : ''}${monthName(target)} ${routine === null ? 'estimate unavailable' : 'estimate'} · Sales recorded through ${monthName(cutoff)}${elapsed ? ' · Target-month sales unavailable' : ''}`
      : ''

    if (months.length) {
      estimate = target && routine !== null ? {period: target, value: routine} : null
      recentMonths = months
      q('fgPlot').hidden = false
      drawChart()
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
