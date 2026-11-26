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
  section.className = 'chart-card'; section.id = 'descriptiveStlPanel'
  const title = document.createElement('h2'); title.className = 'chart-title'; title.textContent = 'Sales patterns across the full history'
  const status = document.createElement('p'); status.setAttribute('role', 'status'); status.textContent = 'Checking validated Databricks STL…'
  section.append(title, status); host.append(section)
  const controller = new AbortController()
  let disposed = false
  const charts: Chart[] = []
  void getJson<StlResponse>('/api/seasonality/stl',{signal:controller.signal}).then(data => {
    if (disposed) return
    const view = stlViewModel(data.rows)
    const investigate = (period: string) => {
      const row = data.rows.find(item => item.period === period)
      if (!row) return
      const end = new Date(Date.UTC(Number(period.slice(0,4)), Number(period.slice(5,7)), 0)).toISOString().slice(0,10)
      window.dispatchEvent(new CustomEvent('medshield:diagnostic-open', { detail: { start_date: period + '-01', end_date: end, label: 'STL residual period ' + period, expected_release: data.release } }))
    }
    const money = (value: number) => value.toLocaleString('en-PH', {style:'currency',currency:'PHP',maximumFractionDigits:0})
    const scope = document.createElement('p'); scope.className = 'chart-badge'
    scope.textContent = data.candidate?'Itemized-only · Contracts excluded · Full qualifying history · Independent of date and Financial scope filters':'Full qualifying history · Independent of the date filter'
    section.insertBefore(scope, status)
    status.textContent = `${data.rows.length} qualifying months · ${data.rows[0].period}–${data.rows[data.rows.length - 1].period} · Candidate decomposition. Missing months remain blank.`+(data.coverage?` ${data.coverage.missing_source_months.length} internal gaps; earlier short observed segments are not fitted.`:'')
    const methodology = document.createElement('details'); methodology.className = 'chart-method'
    const methodologyHeading = document.createElement('summary'); methodologyHeading.textContent = 'STL scope and method'
    const methodologyText = document.createElement('p')
    methodologyText.textContent = `Only contiguous segments meeting the minimum history are included. Fact version ${data.release.fact_delta_version}. Period ${data.parameters.period}, seasonal window ${data.parameters.seasonal_window}, robust ${data.parameters.robust}. Missing months are not filled. This decomposition uses the full qualifying history independently of the date filter. Revenue seasonality does not establish disease causality or medicine quantities.`+(data.candidate?` Itemized sales only; contracts excluded. Retrospective fitting uses later observations, so these components are not forecast-origin features. Forecast and financial publication remain unapproved. Candidate ${data.candidate.release_id}, Gold Delta${data.candidate.delta_version}.`:'')
    methodology.append(methodologyHeading, methodologyText)
    const trendPair = document.createElement('div'); trendPair.className = 'sales-feature-pair'
    const trendMain = document.createElement('div'); trendMain.className = 'sales-feature-panel'
    const trendHeading = document.createElement('h3'); trendHeading.textContent = 'Recorded sales and the underlying trend'
    const trendAside = document.createElement('aside'); trendAside.className = 'sales-feature-panel sales-feature-insight'
    const trendTitle = document.createElement('h3'); trendTitle.textContent = 'Underlying monthly sales'
    trendAside.append(trendTitle)
    for (const row of view.first === view.latest ? [view.first] : [view.first, view.latest]) {
      const amount = document.createElement('p'); amount.className = 'sales-feature-value'; amount.textContent = money(row.trend)
      const period = document.createElement('p'); period.textContent = row.period
      trendAside.append(amount, period)
    }
    const trendNote = document.createElement('p'); trendNote.className = 'chart-subtitle'
    trendNote.textContent = 'Fitted from past sales in the latest segment. Missing months stay blank.'
    trendAside.append(trendNote)
    trendMain.append(trendHeading)
    trendPair.append(trendMain, trendAside)
    section.append(trendPair)
    const compactMoney = (value: string | number) => '₱' + Number(value).toLocaleString('en-PH', { notation: 'compact', maximumFractionDigits: 1 })
    const chartOptions = {
      responsive: true, maintainAspectRatio: false, animation: false as const,
      interaction: { mode: 'index' as const, intersect: false },
      onClick: (_: unknown, elements: { index: number }[]) => { if (elements[0]) investigate(view.labels[elements[0].index]) },
      plugins: { legend: { labels: { boxWidth: 10, padding: 12 } },
        tooltip: { callbacks: { label: (context: { dataset: { label?: string }; raw: unknown }) => (context.dataset.label || '') + ': ' + money(Number(context.raw)) } } },
      scales: { x: { ticks: { autoSkip: true, maxTicksLimit: window.innerWidth < 600 ? 5 : 12, maxRotation: 0 } },
        y: { ticks: { callback: compactMoney }, title: { display: true, text: 'Revenue (₱)' } } },
    }
    const wrapper = document.createElement('div'); wrapper.className = 'chart-wrap stl-trend-wrap'
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-label', 'Observed revenue and STL trend; component values are in the table below'); canvas.setAttribute('role', 'img'); wrapper.append(canvas); trendMain.append(wrapper)
    charts.push(new Chart(canvas, { type: 'line', data: { labels: view.labels, datasets: [
      { label: 'Observed revenue (₱)', data: view.observed, borderColor: '#1E3A5F', pointRadius: 2, spanGaps: false },
      { label: 'Underlying direction — STL trend (₱)', data: view.trend, borderColor: '#D97706', pointRadius: 1, spanGaps: false },
    ] }, options: chartOptions }))
    for (const [key, label, color] of [['seasonal', 'Seasonal component (₱)', '#0F766E'], ['residual', 'Residual (₱)', '#64748B']] as const) {
      const heading = document.createElement('h3'); heading.textContent = key === 'seasonal'
        ? 'Seasonal lift or dip'
        : 'Unusual periods — residual component'
      const note = document.createElement('p'); note.className = 'chart-subtitle'
      note.textContent = key === 'seasonal'
        ? 'Above zero adds to the fitted trend. Below zero subtracts from it.'
        : `Largest unusual difference: ${money(view.unusual.residual)} in ${view.unusual.period}, selected by absolute residual size. Review source transactions and business context; a residual alone establishes neither a cause nor an error.`
      let target: HTMLElement = section
      if (key === 'seasonal') {
        const extremes = document.createElement('ul')
        extremes.className = 'sales-seasonal-extremes'
        const minimum = Math.min(0, view.low.seasonal), maximum = Math.max(0, view.high.seasonal)
        const span = maximum - minimum || 1
        for (const row of view.low === view.high ? [view.low] : [view.low, view.high]) {
          const item = document.createElement('li')
          const period = document.createElement('span'); period.textContent = row.period
          const amount = document.createElement('strong'); amount.textContent = (row.seasonal > 0 ? '+' : '') + money(row.seasonal)
          const track = document.createElement('span'); track.className = 'sales-seasonal-track'; track.setAttribute('aria-hidden', 'true')
          track.style.setProperty('--zero', `${100 * -minimum / span}%`)
          const fill = document.createElement('span')
          fill.dataset.direction = row.seasonal < 0 ? 'negative' : 'positive'
          fill.style.left = `${100 * (Math.min(0, row.seasonal) - minimum) / span}%`
          fill.style.width = `${100 * Math.abs(row.seasonal) / span}%`
          track.append(fill); item.append(period, track, amount); extremes.append(item)
        }
        const detail = document.createElement('details')
        const summary = document.createElement('summary'); summary.textContent = 'See all monthly effects'
        detail.append(summary)
        detail.addEventListener('toggle', () => { if (detail.open) charts.forEach(chart => chart.resize()) })
        section.append(heading, note, extremes, detail)
        target = detail
      }
      if (key === 'residual') {
        const detail = document.createElement('details'); detail.id = 'stlResidualDetail'
        const summary = document.createElement('summary'); summary.textContent = 'Inspect unusual periods — residual detail'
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
    section.append(methodology, exportButton)
    const details = document.createElement('details'); const summary = document.createElement('summary'); summary.textContent = 'View observed, trend, seasonal and residual components'
    const scroll = document.createElement('div'); scroll.style.cssText = 'max-height:360px;overflow:auto'
    const table = document.createElement('table'); const head = table.createTHead().insertRow()
    for (const name of ['Month', 'Observed (₱)', 'Trend (₱)', 'Seasonal (₱)', 'Residual (₱)']) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = name; head.append(th) }
    const body = table.createTBody()
    for (const row of data.rows) { const tr = body.insertRow(); for (const value of [row.period, row.observed, row.trend, row.seasonal, row.residual]) tr.insertCell().textContent = typeof value === 'number' ? value.toLocaleString('en-PH', { maximumFractionDigits: 2 }) : value }
    scroll.append(table); details.append(summary, scroll); section.append(details)
  }).catch(() => { if (!disposed) status.textContent = 'STL is unavailable for this dataset version. Calendar-month averages are not STL. Financial reporting remains available; an authorized operator must publish validated components in Databricks.' })
  return () => { disposed = true; controller.abort(); charts.forEach(chart => chart.destroy()); section.remove() }
}
