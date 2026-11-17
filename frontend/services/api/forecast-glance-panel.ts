import Chart from 'chart.js/auto'
import {getJson} from './api-client'

/**
 * Forecast page lead card: the four registered, passed predictions in one place (MODEL_REGISTER).
 * Routine sales next month (6-month mean of sales without large orders), the chance of a large order (a floor),
 * the government tender readiness range, and the usual routine error. Reads existing gateway outputs only; any
 * failed source leaves its number unavailable. Nothing here is a purchase instruction.
 */
type StreamMonth = {period: string; base_php: number; large_php: number}
type Streams = {threshold_php: number; months: StreamMonth[]; base_next_month_reference_php: number | null; retrospective_lead1: {base: {wape_pct: number} | null}}
type Breakdowns = {large_orders: {chance: {next_month_pct: number}}}
type Readiness = {next_period: string; government_range: {p10_php: number; p90_php: number}}

const mPeso = (v: number | null | undefined) => v === null || v === undefined || !Number.isFinite(v) ? '–' : '₱' + (v / 1e6).toFixed(1) + 'M'
const monthName = (p: string) => { const [y, m] = p.split('-').map(Number); return new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-PH', {month: 'long', year: 'numeric', timeZone: 'UTC'}) }
const nextPeriod = (p: string) => { const [y, m] = p.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}` }
const STYLE = `.fg-panel .fg-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .fg-panel dt{font-size:12px;color:var(--text-secondary)}.fg-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .fg-panel .fg-scroll{overflow:auto;max-width:100%}.fg-panel th,.fg-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

export function installForecastGlancePanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card fg-panel'; panel.id = 'fgGlance'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Next month at a glance</h2>
    <p id="fgStatus" role="status">Open Forecast Modeling to load next month's outlook.</p>
    <p id="fgFinding" class="analytical-finding"></p>
    <dl class="fg-metrics"><div><dt>Routine sales</dt><dd id="fgRoutine">–</dd></div><div><dt>Usual error</dt><dd id="fgError">–</dd></div>
      <div><dt>Chance of a big order</dt><dd id="fgChance">–</dd></div><div><dt>Government tender range</dt><dd id="fgRange">–</dd></div></dl>
    <div style="position:relative;height:260px"><canvas id="fgChart" role="img" aria-label="Last 12 months of routine sales and big orders, with next month's routine estimate"></canvas></div>
    <div class="fg-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Routine sales and big orders by month"><table id="fgTable" class="product-table"></table></div>
    <p class="chart-subtitle">Routine sales are all sales except big orders (deliveries of ₱500,000 or more). Their estimate is the average of the last six months, the reference that no tested model beat. Big orders cannot be predicted in timing or size; the chance is a floor and the tender range covered about 78% of past months. Estimates for planning only; not purchase orders.</p>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null, loading = false

  const load = async () => {
    const st = q('fgStatus'); if (loading || st.dataset.loaded === 'true') return
    loading = true; st.textContent = 'Loading from Gold…'
    const opts = {signal: controller.signal}
    const [streams, breakdowns, readiness] = await Promise.allSettled([getJson<Streams>('/api/sales/sales-streams', opts),
      getJson<Breakdowns>('/api/sales/diagnostic-breakdowns', opts), getJson<Readiness>('/api/sales/readiness', opts)])
    loading = false; if (disposed) return
    const s = streams.status === 'fulfilled' ? streams.value : null, b = breakdowns.status === 'fulfilled' ? breakdowns.value : null, r = readiness.status === 'fulfilled' ? readiness.value : null
    if (!s && !b && !r) { st.textContent = 'Next month\'s outlook is unavailable. Reopen the page to retry; no substitute values were used.'; return }
    const months = s?.months.slice(-12) ?? [], period = r?.next_period ?? (months.length ? nextPeriod(months.at(-1)!.period) : null)
    const routine = s?.base_next_month_reference_php ?? null, err = s?.retrospective_lead1.base?.wape_pct ?? null
    const chance = b?.large_orders.chance.next_month_pct ?? null, range = r?.government_range ?? null
    q('fgRoutine').textContent = mPeso(routine); q('fgError').textContent = err === null ? '–' : `±${Math.round(err)}%`
    q('fgChance').textContent = chance === null ? '–' : `${Math.round(chance)}%`
    q('fgRange').textContent = range ? (range.p10_php < 50_000 ? `Up to ${mPeso(range.p90_php)}` : `${mPeso(range.p10_php)}–${mPeso(range.p90_php)}`) : '–'
    q('fgFinding').textContent = [
      routine !== null && period ? `${monthName(period)}: expect about ${mPeso(routine)} in routine sales${err !== null ? ` (usually within ±${Math.round(err)}%)` : ''}.` : '',
      chance !== null ? `A big order is ${chance >= 60 ? 'likely' : chance >= 40 ? 'about as likely as not' : 'less likely'} (${Math.round(chance)}%)${range ? `; be ready for up to ${mPeso(range.p90_php)} in government tenders` : ''}.` : '',
    ].filter(Boolean).join(' ')
    if (months.length) {
      chart?.destroy()
      const labels = [...months.map(m => m.period), ...(period ? [period] : [])]
      chart = new Chart(q<HTMLCanvasElement>('fgChart'), {type: 'bar', data: {labels, datasets: [
        {label: 'Routine sales', data: [...months.map(m => m.base_php), null], backgroundColor: '#1E3A5F', stack: 's'},
        {label: 'Big orders', data: [...months.map(m => m.large_php), null], backgroundColor: '#B45309', stack: 's'},
        {label: 'Next month, routine estimate', data: [...months.map(() => null), routine], backgroundColor: 'rgba(30,58,95,0.35)', borderColor: '#1E3A5F', borderWidth: 1, stack: 's'}]},
        options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'}, tooltip: {callbacks: {label: c => `${c.dataset.label}: ${mPeso(Number(c.raw))}`}}},
          scales: {x: {stacked: true}, y: {stacked: true, ticks: {callback: v => '₱' + (Number(v) / 1e6).toFixed(0) + 'M'}}}}})
      const t = q<HTMLTableElement>('fgTable'); t.replaceChildren()
      const h = t.createTHead().insertRow(); for (const [l, n] of [['Month', false], ['Routine sales', true], ['Big orders', true]] as const) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', n); h.append(th) }
      const body = t.createTBody(); for (const m of [...months].reverse()) { const row = body.insertRow(); [m.period, mPeso(m.base_php), mPeso(m.large_php)].forEach((v, i) => { const td = row.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) }) }
    }
    const missing = [!s && 'routine sales', !b && 'big-order chance', !r && 'tender range'].filter(Boolean)
    st.textContent = `Live data · next month ${period ?? '–'}${missing.length ? ` · unavailable: ${missing.join(', ')}` : ''}`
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
