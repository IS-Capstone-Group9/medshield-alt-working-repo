import Chart from 'chart.js/auto'
import { getJson } from './api-client'
import { stlViewModel, type StlRow } from './stl-view-model'
import { analyticalScopeCsv } from './analytical-scope-csv'

type StlCandidate = {release_id:string;table:string;delta_version:number;package_sha256:string;records_sha256:string;monthly_sha256:string}
export type StlResponse = { release: { fact_delta_version: number; dataset_id: string; policy_version: string; analytical_integrity?: { id: string; manifest_sha256?: string; serving_table?: string; serving_version?: number } }; parameters: { period: number; seasonal_window: number; robust: boolean; missing_policy: string; statsmodels_version?:string; numpy_version?:string }; rows: StlRow[];candidate?:StlCandidate;coverage?:{observed_months:number;calendar_months:number;fitted_months:number;missing_source_months:string[];outside_observed_source_months:string[]} }

/** Chart and download use the same checked response; the Financial scope toggle does not alter STL. */
export function stlCsvRecords(data:StlResponse):unknown[][] {
  const candidate=data.candidate
  const header=['Month','Observed PHP','Trend PHP','Seasonal PHP','Residual PHP','Segment start','Segment end','Dataset ID','Fact Delta version','Policy','Status']
  const metadata=candidate?['STL candidate release','STL Gold table','STL Delta version','STL package SHA256','STL records SHA256','Monthly input SHA256','STL population','Period scope','Retrospective diagnostic','Forecast publication approved','Financial release approved','Statsmodels version','NumPy version','Missing internal months','Outside observed source months']:[]
  const values=candidate?[candidate.release_id,candidate.table,candidate.delta_version,candidate.package_sha256,candidate.records_sha256,candidate.monthly_sha256,
    'original_itemized_sales_contracts_excluded','full_qualifying_history_independent_of_financial_and_date_filters',true,false,false,
    data.parameters.statsmodels_version??'',data.parameters.numpy_version??'',data.coverage?.missing_source_months.join('; ')??'',data.coverage?.outside_observed_source_months.join('; ')??'']:[]
  const records:unknown[][]=[[...header,...metadata],...data.rows.map(row=>[row.period,row.observed,row.trend,row.seasonal,row.residual,row.segment_start,row.segment_end,data.release.dataset_id,data.release.fact_delta_version,data.release.policy_version,'candidate_not_approved',...values])]
  return analyticalScopeCsv(records,data.release)
}

/** Optional warehouse capability: errors never substitute offline artifacts. */
export function installStlPanel(root: HTMLElement): () => void {
  const host = root.querySelector('[data-sales-output-panel="seasonality"]') || root.querySelector('#page-revenue')
  if (!host) return () => {}
  const section = document.createElement('section')
  section.className = 'seasonality-workspace'; section.id = 'descriptiveStlPanel'
  const title = document.createElement('h2'); title.textContent = 'Understand the seasonal pattern'
  const status = document.createElement('p'); status.setAttribute('role', 'status'); status.textContent = 'Loading historical sales patterns…'
  section.append(title, status); host.append(section)
  const controller = new AbortController()
  let disposed = false
  const charts: Chart[] = []
  void getJson<StlResponse>('/api/seasonality/stl',{signal:controller.signal}).then(data => {
    if (disposed) return
    const view = stlViewModel(data.rows)
    if (data.rows.some(row => [row.observed, row.trend, row.seasonal, row.residual].some(value => typeof value !== 'number' || !Number.isFinite(value)))) throw new Error('Invalid historical component')
    const investigate = (period: string) => {
      const row = data.rows.find(item => item.period === period)
      if (!row) return
      const end = new Date(Date.UTC(Number(period.slice(0,4)), Number(period.slice(5,7)), 0)).toISOString().slice(0,10)
      window.dispatchEvent(new CustomEvent('medshield:diagnostic-open', { detail: { start_date: period + '-01', end_date: end, label: 'STL residual period ' + period, expected_release: data.release } }))
    }
    const money = (value: number) => value.toLocaleString('en-PH', {style:'currency',currency:'PHP',maximumFractionDigits:0})
    const month = (period: string, full = false) => /^\d{4}-\d{2}$/.test(period) ? new Intl.DateTimeFormat('en-PH', { month: full ? 'long' : 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(period + '-01T00:00:00Z')) : period
    const compact = (value: number) => (value < 0 ? '−' : '') + '₱' + Math.abs(value).toLocaleString('en-PH', { notation: 'compact', maximumFractionDigits: 2 })
    const scope = document.createElement('p'); scope.className = 'stl-scope'; scope.id = 'stlScope'
    scope.textContent = data.candidate?'Itemized sales · Contracts excluded · Full fitted history · Independent of date and financial filters':'Full fitted history · Independent of the date filter'
    section.insertBefore(scope, status)
    status.id = 'stlStatus'
    status.textContent = `${view.rows.length} months analyzed · ${month(view.rows[0].period)}–${month(view.latest.period)}. Missing months are not filled.`+(data.coverage?.missing_source_months.length?` ${data.coverage.missing_source_months.length} gaps in the source history.`:'')
    const evidence = document.createElement('p'); evidence.className = 'stl-evidence'; evidence.textContent = 'Historical estimate · Under review · Not a forecast'
    section.append(evidence)
    const methodology = document.createElement('details'); methodology.className = 'chart-method'
    const methodologyHeading = document.createElement('summary'); methodologyHeading.textContent = 'STL scope and method'
    const methodologyText = document.createElement('p')
    methodologyText.textContent = `Only contiguous segments meeting the minimum history are included. Fact version ${data.release.fact_delta_version}. Period ${data.parameters.period}, seasonal window ${data.parameters.seasonal_window}, robust ${data.parameters.robust}. Missing months are not filled. This decomposition uses the full qualifying history independently of the date filter. Revenue seasonality does not establish disease causality or medicine quantities.`+(data.candidate?` Itemized sales only; contracts excluded. Retrospective fitting uses later observations, so these components are not forecast-origin features. Forecast and financial publication remain unapproved. Candidate ${data.candidate.release_id}, Gold Delta${data.candidate.delta_version}.`:'')
    methodology.append(methodologyHeading, methodologyText)
    methodologyText.textContent += ' Breaks separate missing months or independently fitted segments; no change across a break is inferred.'
    const overview = document.createElement('div'); overview.className = 'stl-summary'
    overview.innerHTML = '<div class="stl-summary-card"><h3>Underlying monthly sales</h3><strong id="stlLatestTrend"></strong><p id="stlLatestMonth"></p><small>Smoothed sales direction, without seasonal ups and downs.</small></div><div class="stl-summary-card"><h3>Largest seasonal lift</h3><strong id="stlHighValue"></strong><p id="stlHighMonth"></p></div><div class="stl-summary-card"><h3>Largest seasonal dip</h3><strong id="stlLowValue"></strong><p id="stlLowMonth"></p></div>'
    overview.querySelector('#stlLatestTrend')!.textContent = compact(view.latest.trend)
    overview.querySelector<HTMLElement>('#stlLatestTrend')!.title = money(view.latest.trend)
    overview.querySelector('#stlLatestMonth')!.textContent = month(view.latest.period, true) + ' · Latest fitted month'
    section.append(overview)
    const trendMain = document.createElement('section'); trendMain.className = 'stl-card'; trendMain.id = 'stlTrendCard'
    const trendHeading = document.createElement('h3'); trendHeading.textContent = 'How have sales changed over time?'
    const trendNote = document.createElement('p'); trendNote.className = 'chart-subtitle'
    trendNote.textContent = 'Recorded sales show the monthly ups and downs. The underlying direction smooths them out.'
    trendMain.append(trendHeading, trendNote); section.append(trendMain)
    const compactMoney = (value: string | number) => '₱' + Number(value).toLocaleString('en-PH', { notation: 'compact', maximumFractionDigits: 1 })
    const chartOptions = {
      responsive: true, maintainAspectRatio: false, animation: false as const,
      interaction: { mode: 'index' as const, intersect: false },
      onClick: (_: unknown, elements: { index: number }[]) => { if (elements[0]) investigate(view.labels[elements[0].index]) },
      plugins: { legend: { align: 'start' as const, labels: { boxWidth: 16, padding: 16, font: { size: 12 } } },
        tooltip: { callbacks: { title: (items: { label: string }[]) => month(items[0]?.label ?? ''), label: (context: { dataset: { label?: string }; raw: unknown }) => (context.dataset.label || '') + ': ' + (context.raw == null ? 'No fitted value' : money(Number(context.raw))) } } },
      scales: { x: { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 0, minRotation: 0,
        callback: function(this: { chart: { width: number }; getLabelForValue: (value: number) => string }, value: string | number, index: number) {
          const step = Math.max(1, Math.ceil(view.labels.length / (this.chart.width < 600 ? 4 : 10)))
          return index === view.labels.length - 1 || (index % step === 0 && view.labels.length - 1 - index >= step) ? month(this.getLabelForValue(Number(value))).replace(/20(\d{2})$/, '$1') : null
        } } },
        y: { beginAtZero: true, ticks: { callback: compactMoney, maxTicksLimit: 5 }, title: { display: true, text: 'Net sales (₱)' } } },
    }
    const wrapper = document.createElement('div'); wrapper.className = 'chart-wrap stl-trend-wrap'
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-label', 'Recorded sales and underlying direction over the full fitted history; exact values in Exact values and calculation'); canvas.setAttribute('role', 'img'); wrapper.append(canvas); trendMain.append(wrapper)
    charts.push(new Chart(canvas, { type: 'line', data: { labels: view.labels, datasets: [
      { label: 'Recorded sales', data: view.observed, borderColor: '#8094AA', borderWidth: 1.3, pointRadius: 0, pointHoverRadius: 4, spanGaps: false, tension: 0 },
      { label: 'Underlying direction', data: view.trend, borderColor: '#1E5AA8', borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 4, spanGaps: false, tension: 0 },
    ] }, options: chartOptions }))
    const pattern = document.createElement('section'); pattern.className = 'stl-card'; pattern.id = 'stlPatternCard'
    pattern.innerHTML = '<div class="stl-pattern-head"><h3>How does the monthly pattern affect sales?</h3><label for="stlPatternYear">Pattern year <select id="stlPatternYear"></select></label></div><p id="stlPatternScope" aria-live="polite"></p><p class="stl-pattern-guide">Plus (+) means a seasonal lift. Minus (−) means a seasonal dip. These are estimates of past patterns.</p><ul id="stlMonthlyPattern" aria-label="Estimated seasonal effect by calendar month"></ul>'
    const yearSelect = pattern.querySelector<HTMLSelectElement>('#stlPatternYear')!
    const years = [...new Set(view.rows.map(row => row.period.slice(0, 4)))].reverse()
    years.forEach(year => yearSelect.add(new Option(year, year)))
    const renderPattern = () => {
      const rows = view.rows.filter(row => row.period.startsWith(yearSelect.value + '-'))
      const high = rows.reduce((best, row) => row.seasonal > best.seasonal ? row : best)
      const low = rows.reduce((best, row) => row.seasonal < best.seasonal ? row : best)
      for (const [key, row, present] of [['High', high, high.seasonal > 0], ['Low', low, low.seasonal < 0]] as const) {
        const value = overview.querySelector<HTMLElement>('#stl' + key + 'Value')!
        value.textContent = present ? (row.seasonal > 0 ? '+' : '') + compact(row.seasonal) : 'None'
        value.title = present ? money(row.seasonal) : 'No seasonal ' + (key === 'High' ? 'lift' : 'dip') + ' in ' + yearSelect.value
        overview.querySelector('#stl' + key + 'Month')!.textContent = present ? month(row.period, true) : yearSelect.value + ' · Fitted months only'
      }
      pattern.querySelector('#stlPatternScope')!.textContent = yearSelect.value + ' · ' + rows.length + ' of 12 months fitted · Estimated effect on net sales (₱)'
      const list = pattern.querySelector('#stlMonthlyPattern')!; list.replaceChildren()
      const minimum = Math.min(0, ...rows.map(row => row.seasonal)), maximum = Math.max(0, ...rows.map(row => row.seasonal)), span = maximum - minimum || 1
      for (let index = 1; index <= 12; index++) {
        const period = yearSelect.value + '-' + String(index).padStart(2, '0'), row = rows.find(item => item.period === period)
        const item = document.createElement('li'); item.dataset.period = period
        const label = document.createElement('span'); label.textContent = month(period, true).replace(/ \d{4}$/, '')
        const amount = document.createElement('strong'); amount.textContent = row ? (row.seasonal > 0 ? '+' : '') + compact(row.seasonal) : 'No fitted value'
        if (row) amount.title = money(row.seasonal)
        const track = document.createElement('span'); track.className = 'stl-pattern-track'; track.setAttribute('aria-hidden', 'true')
        track.style.setProperty('--zero', `${100 * -minimum / span}%`)
        item.dataset.state = !row ? 'missing' : row.seasonal === 0 ? 'zero' : row.seasonal < 0 ? 'negative' : 'positive'
        if (row) {
          const fill = document.createElement('i'); fill.style.left = `${100 * (Math.min(0, row.seasonal) - minimum) / span}%`; fill.style.width = `${100 * Math.abs(row.seasonal) / span}%`; track.append(fill)
        }
        item.append(label, track, amount); list.append(item)
      }
    }
    yearSelect.addEventListener('change', renderPattern); renderPattern(); section.append(pattern)
    const exact = document.createElement('details'); exact.id = 'stlComponentDetails'; exact.className = 'stl-more'
    const exactHeading = document.createElement('summary'); exactHeading.textContent = 'Exact values & calculation'
    exact.append(exactHeading)
    exact.addEventListener('toggle', () => { if (exact.open) charts.forEach(chart => chart.resize()) })
    section.append(exact)
    for (const [key, label, color] of [['seasonal', 'Seasonal component (₱)', '#0F766E'], ['residual', 'Residual (₱)', '#64748B']] as const) {
      const heading = document.createElement('h3'); heading.textContent = key === 'seasonal'
        ? 'Repeating monthly pattern'
        : 'Unusual periods — residual component'
      const note = document.createElement('p'); note.className = 'analytical-finding'
      note.textContent = key === 'seasonal'
        ? `Monthly pattern ranges from ${money(view.low.seasonal)} (${view.low.period}) to ${money(view.high.seasonal)} (${view.high.period}). Above zero adds to the fitted trend. Below zero subtracts from it.`
        : `Largest unusual difference: ${money(view.unusual.residual)} in ${view.unusual.period}, selected by absolute residual size. Review source transactions and business context; a residual alone establishes neither a cause nor an error.`
      let target: HTMLElement = exact
      if (key === 'seasonal') {
        heading.textContent = 'Monthly pattern across the full fitted history'
        exact.append(heading, note)
      }
      if (key === 'residual') {
        const detail = document.createElement('details'); detail.id = 'stlResidualDetail'; detail.className = 'stl-more'
        const summary = document.createElement('summary'); summary.textContent = 'Review unusual months'
        detail.append(summary); section.append(detail); target = detail
        detail.addEventListener('toggle', () => { if (detail.open) charts.forEach(chart => chart.resize()) })
        const inspect = document.createElement('button'); inspect.type = 'button'; inspect.className = 'btn btn-secondary'
        inspect.textContent = 'Investigate ' + view.unusual.period; inspect.onclick = () => investigate(view.unusual.period); target.append(inspect)
      }
      const wrap = document.createElement('div'); wrap.className = 'chart-wrap stl-component-wrap'
      const componentCanvas = document.createElement('canvas'); componentCanvas.setAttribute('role', 'img'); componentCanvas.setAttribute('aria-label', label + '; exact values in the component table')
      wrap.append(componentCanvas)
      if (key === 'seasonal') target.append(wrap)
      else target.append(heading, note, wrap)
      charts.push(new Chart(componentCanvas, {type:'line', data:{labels:view.labels, datasets:[
        {label, data:view[key], borderColor:color, pointRadius:2, spanGaps:false},
        {label:'Zero deviation', data:view.labels.map(()=>0), borderColor:'#94A3B8',borderDash:[4,4],borderWidth:1,pointRadius:0},
      ]}, options:{...chartOptions,scales:{...chartOptions.scales,y:{ticks:{callback:compactMoney},title:{display:true,text:'Deviation (₱)'}}}}}))
    }
    const exportButton = document.createElement('button'); exportButton.type = 'button'; exportButton.className = 'btn btn-secondary'; exportButton.textContent = 'Export STL components'
    exportButton.onclick = () => {
      const csv = stlCsvRecords(data).map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(',')).join('\r\n')
      const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
      const link = document.createElement('a'); link.href = url; link.download = 'medshield-stl-components.csv'; link.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
    }
    exact.append(methodology, exportButton)
    const details = document.createElement('details'); const summary = document.createElement('summary'); summary.textContent = 'View observed, trend, seasonal and residual components'
    const scroll = document.createElement('div'); scroll.style.cssText = 'max-height:360px;overflow:auto'
    const table = document.createElement('table'); const head = table.createTHead().insertRow()
    for (const name of ['Month', 'Observed (₱)', 'Trend (₱)', 'Seasonal (₱)', 'Residual (₱)']) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = name; head.append(th) }
    const body = table.createTBody()
    for (const row of data.rows) { const tr = body.insertRow(); for (const value of [row.period, row.observed, row.trend, row.seasonal, row.residual]) tr.insertCell().textContent = typeof value === 'number' ? value.toLocaleString('en-PH', { maximumFractionDigits: 2 }) : value }
    scroll.className = 'table-responsive-wrap'; scroll.tabIndex = 0; scroll.setAttribute('role', 'region'); scroll.setAttribute('aria-label', 'Exact historical component values')
    scroll.append(table); details.append(summary, scroll); exact.append(details)
  }).catch(() => {
    if (disposed) return
    charts.forEach(chart => chart.destroy()); charts.length = 0
    section.replaceChildren(title, status)
    status.textContent = 'Seasonal analysis is unavailable for this dataset. Sales reporting is still available; no substitute pattern is shown.'
  })
  return () => { disposed = true; controller.abort(); charts.forEach(chart => chart.destroy()); section.remove() }
}
