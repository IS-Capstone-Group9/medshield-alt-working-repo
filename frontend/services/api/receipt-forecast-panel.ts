import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

type Point = {period: string; actual: number; forecast: number; low: number; high: number; covered: boolean}
type Window = {window: string; scored: number; wape_pct: number; bias_pct: number; coverage_pct: number; covered: number; mean_range_width_pct: number; under_forecast_periods: number; low_count: boolean}
type Series = {test: Point[]; backtest: {wape_pct: number; bias_pct: number; coverage_pct: number; covered: number; scored: number}
  reliability?: {windows: Window[]; note: string}
  next: {period: string; forecast: number; low: number; high: number}}
type Segment = {id: string; label: string; study_rule_passed: boolean; backtest: {wape_pct: number; coverage_pct: number; covered: number; scored: number}
  next: {period: string; forecast: number; low: number; high: number}}
type SegmentForecast = {latest_period: string; segments: Segment[]; notes: {method: string; approval: string; limits: string}}
type ReceiptForecast = {latest_period: string; month: Series; quarter: Series; notes: {method: string; evidence: string; limits: string}}

const QUARTER_MONTHS = ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec']
const quarterName = (q: string) => `${QUARTER_MONTHS[Number(q.slice(5)) - 1]} ${q.slice(0, 4)}`
const quarterShort = (q: string) => `Q${q.slice(5)} ${q.slice(0, 4)}`
const n0 = (v: number) => Math.round(v).toLocaleString('en-PH')

/** True when a YYYY-MM target month is earlier than the current calendar month. */
export function isPastTargetMonth(period: string, now = new Date()): boolean {
  const m = /^(\d{4})-(\d{2})$/.exec(period)
  if (!m) return false
  const targetIdx = Number(m[1]) * 12 + (Number(m[2]) - 1)
  const nowIdx = now.getFullYear() * 12 + now.getMonth()
  return targetIdx < nowIdx
}

/** True when a YYYYQ# target quarter has already started or ended relative to `now`. */
export function isCurrentOrPastQuarter(quarter: string, now = new Date()): boolean {
  const m = /^(\d{4})Q([1-4])$/.exec(quarter)
  if (!m) return false
  const targetQ = Number(m[1]) * 4 + (Number(m[2]) - 1)
  const nowQ = now.getFullYear() * 4 + Math.floor(now.getMonth() / 3)
  return targetQ <= nowQ
}

export function formatReceiptMonthHeading(targetPeriod: string, latestPeriod: string, now = new Date()): string {
  const target = monthLabel(targetPeriod)
  const cutoff = monthLabel(latestPeriod)
  return isPastTargetMonth(targetPeriod, now)
    ? `${target} stored projection (from ${cutoff} sales)`
    : `${target} outlook (from ${cutoff} sales)`
}

export function formatReceiptQuarterHeading(targetQuarter: string, latestPeriod: string, now = new Date()): string {
  const qTitle = `${quarterShort(targetQuarter)} (${quarterName(targetQuarter)})`
  const cutoff = monthLabel(latestPeriod)
  return isCurrentOrPastQuarter(targetQuarter, now)
    ? `${qTitle} outlook · issued from ${cutoff} sales`
    : `${qTitle} outlook · from ${cutoff} sales`
}

const STYLE = `.rf-panel .rf-scroll{overflow:auto;max-width:100%}.rf-panel th,.rf-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}.rf-status-wrap{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}`

/** Forecast page: routine delivery receipts target month and quarter with 80% ranges (decision 031). */
export function installReceiptForecastPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'rf-panel'; panel.id = 'rfReceipts'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><div class="chart-card forecast-activity-card" data-summary-keep>
    <div class="forecast-heading forecast-heading-between">
      <div>
        <div class="forecast-heading" style="margin-block-end:2px"><h2 class="chart-title">Order activity outlook</h2><span id="rfCandidate" class="forecast-tag" hidden>Planning figure</span></div>
        <p class="chart-subtitle">Routine delivery receipts, for workload, staffing and delivery planning</p>
      </div>
      <div class="rf-status-wrap">
        <p id="rfStatus" class="forecast-status-inline" role="status">Open Forecast to load the receipt forecast.</p>
        <button id="rfRetry" type="button" class="btn btn-secondary" hidden>Retry</button>
      </div>
    </div>
    <dl id="rfMetrics" class="rf-metrics forecast-metrics forecast-inline-strip" hidden>
      <div><dt id="rfMonthLabel">Target month</dt><dd id="rfMonth">–</dd></div>
      <div><dt id="rfQuarterLabel">Target quarter</dt><dd id="rfQuarter">–</dd></div>
      <div><dt>Past error</dt><dd id="rfError">–</dd></div></dl>
    <div class="forecast-seg-section">
      <div class="forecast-heading forecast-heading-between" style="margin-block-end:4px">
        <h3 class="forecast-sublabel" id="rfSegHeading">Quarterly outlook by segment</h3>
        <div class="rf-status-wrap">
          <p id="rfSegStatus" class="forecast-status-inline" role="status">Open Forecast to load the segment forecast.</p>
          <button id="rfSegRetry" type="button" class="btn btn-secondary" hidden>Retry</button>
        </div>
      </div>
      <dl id="rfSegments" class="rf-metrics forecast-metrics forecast-inline-strip" aria-labelledby="rfSegHeading" hidden></dl>
      <p class="chart-subtitle" id="rfSegNote" hidden></p>
    </div>
    <div class="forecast-card-footer forecast-activity-footer">
      <details class="chart-method" id="rfDetails" hidden><summary>Monthly values &amp; method</summary>
      <div class="rf-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Monthly receipt forecast, range and actual receipts"><table id="rfTable" class="product-table"></table></div>
      <p class="chart-subtitle" id="rfNote"></p></details>
      <details class="chart-method" id="rfReliability" hidden><summary>Past error by year</summary>
      <div class="rf-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Receipt forecast error, bias and range coverage by year"><table id="rfReliabilityTable" class="product-table"></table></div>
      <p class="chart-subtitle" id="rfReliabilityNote"></p></details>
    </div></div>`
  const anchor = page.querySelector('#qrRange')
  if (anchor) anchor.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false
  const small = (text: string) => Object.assign(document.createElement('small'), {textContent: text})

  const render = (d: ReceiptForecast) => {
    const m = d.month, qt = d.quarter
    q('rfMonthLabel').textContent = formatReceiptMonthHeading(m.next.period, d.latest_period)
    q('rfQuarterLabel').textContent = formatReceiptQuarterHeading(qt.next.period, d.latest_period)
    q('rfMonth').replaceChildren(`${n0(m.next.low)}–${n0(m.next.high)} receipts`, small(`Estimate ${m.next.forecast.toFixed(1)} · 80% range`))
    q('rfQuarter').replaceChildren(`${n0(qt.next.low)}–${n0(qt.next.high)} receipts`, small(`Estimate ${qt.next.forecast.toFixed(1)} · 80% range`))
    q('rfError').replaceChildren(`${m.backtest.wape_pct.toFixed(1)}% · ${qt.backtest.wape_pct.toFixed(1)}%`,
      small(`Monthly · quarterly; range held ${m.backtest.covered} of ${m.backtest.scored} months`))
    const tb = q<HTMLTableElement>('rfTable'); tb.replaceChildren()
    const h = tb.createTHead().insertRow()
    ;['Month', 'Forecast', '80% range', 'Actual'].forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 0); h.append(th) })
    const body = tb.createTBody()
    for (const p of m.test) { const row = body.insertRow()
      ;[monthLabel(p.period), p.forecast.toFixed(1), `${n0(p.low)}–${n0(p.high)}`, `${n0(p.actual)}${p.covered ? '' : ' (outside)'}`]
        .forEach((v, i) => { const td = row.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) }) }
    const targetSuffix = isPastTargetMonth(m.next.period) ? 'stored projection' : 'target'
    const nx = body.insertRow(); [`${monthLabel(m.next.period)} (${targetSuffix})`, m.next.forecast.toFixed(1), `${n0(m.next.low)}–${n0(m.next.high)}`, 'Not yet recorded']
      .forEach((v, i) => { const td = nx.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) })
    q('rfNote').textContent = `${d.notes.method} ${d.notes.evidence} ${d.notes.limits}`
    // G10: time-local reliability from the same backtest; hidden when the gateway does not supply it.
    const rt = q<HTMLTableElement>('rfReliabilityTable'); rt.replaceChildren()
    const rows = [['Monthly', m] as const, ['Quarterly', qt] as const].flatMap(([k, s]) => (s.reliability?.windows ?? []).map(w => ({k, w, unit: k === 'Monthly' ? 'months' : 'quarters'})))
    if (rows.length) {
      const rh = rt.createTHead().insertRow()
      ;['Forecast', 'Year', 'Average error', 'Bias', 'Range held', 'Under-forecast'].forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 1); rh.append(th) })
      const rb = rt.createTBody()
      for (const {k, w, unit} of rows) { const row = rb.insertRow()
        ;[k, w.window + (w.low_count ? ' (few periods)' : ''), `${w.wape_pct.toFixed(1)}%`, `${w.bias_pct > 0 ? '+' : ''}${w.bias_pct.toFixed(1)}%`, `${w.covered} of ${w.scored} ${unit}`, `${w.under_forecast_periods} of ${w.scored}`]
          .forEach((v, i) => { const td = row.insertCell(); td.textContent = v; td.classList.toggle('num', i > 1) }) }
      q('rfReliabilityNote').textContent = `${m.reliability?.note ?? ''} Negative bias means the forecast was below actual receipts.`
    }
    q('rfReliability').hidden = !rows.length
    q('rfMetrics').hidden = false; q('rfDetails').hidden = false; q('rfCandidate').hidden = false
    q('rfStatus').textContent = `Sales through ${monthLabel(d.latest_period)}`
    q<HTMLButtonElement>('rfRetry').hidden = true
  }
  const renderSegments = (d: SegmentForecast) => {
    const list = q('rfSegments'); list.replaceChildren()
    const segQuarter = d.segments[0]?.next.period
    if (segQuarter) q('rfSegHeading').textContent = `${quarterShort(segQuarter)} (${quarterName(segQuarter)}) by segment`
    for (const s of d.segments) {
      const item = document.createElement('div'); item.dataset.segment = s.id
      const dt = document.createElement('dt'); dt.textContent = `${s.label} · ${quarterName(s.next.period)}`
      const dd = document.createElement('dd')
      dd.replaceChildren(`${n0(s.next.low)}–${n0(s.next.high)} receipts`,
        small(`Estimate ${s.next.forecast.toFixed(1)} · past error ${s.backtest.wape_pct.toFixed(1)}% · range held ${s.backtest.covered} of ${s.backtest.scored} quarters`))
      item.append(dt, dd); list.append(item)
    }
    q('rfSegNote').textContent = `${d.notes.method} ${d.notes.approval} ${d.notes.limits}`
    list.hidden = false; q('rfSegNote').hidden = false
    q('rfSegStatus').textContent = `Sales through ${monthLabel(d.latest_period)}`
    q<HTMLButtonElement>('rfSegRetry').hidden = true
  }
  const loadSegments = (force = false) => {
    const el = q('rfSegStatus'); if ((!force && el.dataset.loaded === 'true') || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading segment forecast…'
    q<HTMLButtonElement>('rfSegRetry').hidden = true
    getJson<SegmentForecast>('/api/sales/segment-receipt-forecast', {signal: controller.signal}).then(d => { if (disposed) return; renderSegments(d); el.dataset.loaded = 'true' })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        q('rfSegments').hidden = true; q('rfSegNote').hidden = true
        el.textContent = 'Segment forecast unavailable. No substitute figures shown.'
        q<HTMLButtonElement>('rfSegRetry').hidden = false
      })
      .finally(() => { delete el.dataset.loading })
  }
  const load = (force = false) => {
    loadSegments(force)
    const el = q('rfStatus'); if ((!force && el.dataset.loaded === 'true') || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading receipt forecast…'
    q<HTMLButtonElement>('rfRetry').hidden = true
    getJson<ReceiptForecast>('/api/sales/receipt-forecast', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        q('rfMetrics').hidden = true; q('rfDetails').hidden = true
        el.textContent = 'Receipt forecast unavailable. No substitute figures shown.'
        q<HTMLButtonElement>('rfRetry').hidden = false
      })
      .finally(() => { delete el.dataset.loading })
  }
  q('rfRetry').addEventListener('click', () => load(true))
  q('rfSegRetry').addEventListener('click', () => loadSegments(true))
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'forecast') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
