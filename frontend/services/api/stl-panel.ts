import Chart from 'chart.js/auto'
import type { Plugin } from 'chart.js'
import { getJson } from './api-client'
import { onPageOpen } from './panel-kit'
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
  const revenuePage = root.querySelector<HTMLElement>('#page-revenue')
  const section = document.createElement('section')
  section.className = 'seasonality-workspace'; section.id = 'descriptiveStlPanel'
  const title = document.createElement('h2'); title.textContent = 'Understand the ups and downs in sales'
  const status = document.createElement('p'); status.setAttribute('role', 'status'); status.textContent = 'Open Sales Analysis to load historical sales patterns.'
  section.append(title, status); host.append(section)
  const controller = new AbortController()
  let disposed = false
  let loaded = false
  const charts: Chart[] = []
  const load = () => {
    if (disposed || loaded) return
    loaded = true
    status.textContent = 'Loading historical sales patterns…'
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
    const money = (value: number) => value.toLocaleString('en-PH', {style:'currency',currency:'PHP',minimumFractionDigits:2,maximumFractionDigits:2})
    const month = (period: string, full = false) => /^\d{4}-\d{2}$/.test(period) ? new Intl.DateTimeFormat('en-PH', { month: full ? 'long' : 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(period + '-01T00:00:00Z')) : period
    const compact = (value: number) => (value < 0 ? '−' : '') + '₱' + Math.abs(value).toLocaleString('en-PH', { notation: 'compact', maximumFractionDigits: 2 })
    let selectedPeriod = view.latest.period
    const selectedPoint = (context: { dataIndex: number }) => view.labels[context.dataIndex] === selectedPeriod ? 5 : 0
    const selectedMonthHighlight: Plugin = {
      id: 'stlSelectedMonth',
      beforeDatasetsDraw(chart) {
        const index = view.labels.indexOf(selectedPeriod)
        const x = chart.scales.x.getPixelForValue(index)
        const { ctx, chartArea: area } = chart
        if (index < 0 || !area.width || !area.height) return
        const halfWidth = Math.max(4, area.width / view.labels.length / 2)
        ctx.save()
        ctx.beginPath(); ctx.rect(area.left, area.top, area.width, area.height); ctx.clip()
        ctx.fillStyle = 'rgba(183, 121, 31, 0.14)'
        ctx.fillRect(x - halfWidth, area.top, halfWidth * 2, area.height)
        ctx.strokeStyle = '#B7791F'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3])
        ctx.beginPath(); ctx.moveTo(x, area.top); ctx.lineTo(x, area.bottom); ctx.stroke()
        ctx.restore()
      },
      afterDatasetsDraw(chart) {
        const index = view.labels.indexOf(selectedPeriod)
        const { ctx, chartArea: area } = chart
        if (index < 0 || !area.width || !area.height) return
        const label = month(selectedPeriod)
        ctx.save(); ctx.font = '600 12px Inter, sans-serif'
        const width = ctx.measureText(label).width + 12
        const x = Math.max(area.left, Math.min(chart.scales.x.getPixelForValue(index) - width / 2, area.right - width))
        ctx.fillStyle = '#FFF1D1'; ctx.fillRect(x, area.top + 2, width, 22)
        ctx.fillStyle = '#785311'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        ctx.fillText(label, x + width / 2, area.top + 13); ctx.restore()
      },
    }
    const scope = document.createElement('p'); scope.className = 'stl-scope'; scope.id = 'stlScope'
    scope.textContent = data.candidate?'Itemized sales · Contracts excluded · Full qualifying history · Independent of date and financial filters':'Full qualifying history · Independent of the date filter'
    section.insertBefore(scope, status)
    status.id = 'stlStatus'
    status.textContent = `${view.rows.length} months analyzed · ${month(view.rows[0].period)}–${month(view.latest.period)}. Missing months are not filled.`+(data.coverage?.missing_source_months.length?` ${data.coverage.missing_source_months.length} gaps in the source history.`:'')
    const evidence = document.createElement('p'); evidence.className = 'stl-evidence'; evidence.textContent = 'Historical estimate · Under review · Not a forecast'
    section.append(evidence)
    const methodology = document.createElement('details'); methodology.className = 'chart-method'
    const methodologyHeading = document.createElement('summary'); methodologyHeading.textContent = 'Seasonal-trend decomposition (STL) scope and method'
    const methodologyText = document.createElement('p')
    methodologyText.textContent = `Only contiguous segments meeting the minimum history are included. Fact version ${data.release.fact_delta_version}. Period ${data.parameters.period}, seasonal window ${data.parameters.seasonal_window}, robust ${data.parameters.robust}. Missing months are not filled. This decomposition uses the full qualifying history independently of the date filter. Revenue seasonality does not establish disease causality or medicine quantities.`+(data.candidate?` Itemized sales only; contracts excluded. Retrospective fitting uses later observations, so these components are not forecast-origin features. Forecast and financial publication remain unapproved. Candidate ${data.candidate.release_id}, Gold Delta${data.candidate.delta_version}.`:'')
    methodology.append(methodologyHeading, methodologyText)
    methodologyText.textContent += ' Breaks separate missing months or independently fitted segments; no change across a break is inferred.'
    const intro = document.createElement('p'); intro.id = 'stlReadingGuide'
    intro.textContent = 'Recorded sales are split into three parts: the long-term direction, a repeating seasonal pattern, and the remaining difference. Together, they add back to recorded sales.'
    section.append(intro)
    const example = document.createElement('section'); example.id = 'stlMonthExample'; example.className = 'stl-card'
    example.setAttribute('aria-label', 'See how the three parts add up for one recorded month')
    example.innerHTML = '<div class="stl-example-head"><h3>See how the parts add up</h3><label for="stlExampleMonth">Explain a month <select id="stlExampleMonth"></select></label></div><div class="stl-equation" aria-live="polite"><div><h4>Long-term direction</h4><strong data-stl-part="trend"></strong></div><span data-stl-operator="seasonal">+</span><div><h4>Repeating pattern</h4><strong data-stl-part="seasonal"></strong></div><span data-stl-operator="residual">+</span><div><h4>Remaining difference</h4><strong data-stl-part="residual"></strong></div><span>=</span><div><h4>Recorded sales</h4><strong data-stl-part="observed"></strong></div></div><p class="stl-example-help">A minus sign means subtract that part. Figures are rounded for display; exact amounts are available below. The selected month is highlighted on each chart; the full-history values stay the same.</p>'
    const monthSelect = example.querySelector<HTMLSelectElement>('#stlExampleMonth')!
    let investigationMonth: HTMLSelectElement | undefined
    let investigationButton: HTMLButtonElement | undefined
    view.rows.forEach(row => monthSelect.add(new Option(month(row.period, true), row.period)))
    const explain = (period: string) => {
      const row = view.rows.find(item => item.period === period)
      if (!row) return
      monthSelect.value = period
      selectedPeriod = period
      if (investigationMonth) investigationMonth.value = period
      if (investigationButton) investigationButton.textContent = 'Investigate ' + period
      for (const key of ['trend', 'seasonal', 'residual', 'observed'] as const) {
        const node = example.querySelector<HTMLElement>('[data-stl-part="' + key + '"]')!
        const contribution = key === 'seasonal' || key === 'residual'
        node.textContent = compact(contribution ? Math.abs(row[key]) : row[key])
        node.title = money(row[key])
        if (contribution) example.querySelector('[data-stl-operator="' + key + '"]')!.textContent = row[key] < 0 ? '−' : '+'
      }
      charts.forEach(chart => {
        chart.canvas.dataset.selectedMonth = period
        const description = chart.canvas.getAttribute('aria-label')!.split(' · Selected month:')[0]
        chart.canvas.setAttribute('aria-label', description + ' · Selected month: ' + month(period, true))
        chart.update('none')
      })
    }
    monthSelect.addEventListener('change', () => explain(monthSelect.value))
    explain(view.latest.period); section.append(example)
    const trendMain = document.createElement('section'); trendMain.className = 'stl-card'; trendMain.id = 'stlTrendCard'
    const trendHeading = document.createElement('h3'); trendHeading.textContent = '1. Long-term sales direction'
    const trendNote = document.createElement('p'); trendNote.className = 'chart-subtitle'
    trendNote.textContent = 'The gray line shows recorded monthly sales. The blue line smooths the ups and downs to show the longer-term direction.'
    trendMain.append(trendHeading, trendNote); section.append(trendMain)
    const compactMoney = (value: string | number) => compact(Number(value))
    const chartOptions = {
      responsive: true, maintainAspectRatio: false, animation: false as const,
      interaction: { mode: 'index' as const, intersect: false },
      onClick: (_: unknown, elements: { index: number }[]) => { if (elements[0]) explain(view.labels[elements[0].index]) },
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
    const canvas = document.createElement('canvas'); canvas.id = 'stlTrendChart'; canvas.setAttribute('aria-label', 'Recorded sales and long-term direction over the full qualifying history; exact values in Exact values and calculation'); canvas.setAttribute('role', 'img'); wrapper.append(canvas); trendMain.append(wrapper)
    charts.push(new Chart(canvas, { type: 'line', data: { labels: view.labels, datasets: [
      { label: 'Recorded sales', data: view.observed, borderColor: '#8094AA', borderWidth: 1.3, pointRadius: selectedPoint, pointBackgroundColor: '#fff', pointBorderWidth: 2, pointHoverRadius: 4, spanGaps: false, tension: 0 },
      { label: 'Long-term direction', data: view.trend, borderColor: '#1E5AA8', borderWidth: 2.5, pointRadius: selectedPoint, pointBackgroundColor: '#fff', pointBorderWidth: 2, pointHoverRadius: 4, spanGaps: false, tension: 0 },
    ] }, options: chartOptions, plugins: [selectedMonthHighlight] }))
    const pattern = document.createElement('section'); pattern.className = 'stl-card'; pattern.id = 'stlPatternCard'
    pattern.innerHTML = '<h3>2. Repeating seasonal pattern</h3><p>The repeating part estimated from past sales, after allowing for the long-term direction.</p><div class="stl-zero-guide"><span>Above ₱0: adds to the long-term direction</span><span>Below ₱0: subtracts from it</span></div><p class="stl-component-warning">These amounts are one part of sales, not monthly sales totals or changes from last year.</p>'
    section.append(pattern)
    const exact = document.createElement('details'); exact.id = 'stlComponentDetails'; exact.className = 'stl-more'
    const exactHeading = document.createElement('summary'); exactHeading.textContent = 'Exact values & calculation'
    exact.append(exactHeading)
    exact.addEventListener('toggle', () => { if (exact.open) charts.forEach(chart => chart.resize()) })
    for (const [key, label, color] of [['seasonal', 'Seasonal component (₱)', '#0F766E'], ['residual', 'Residual (₱)', '#64748B']] as const) {
      const note = document.createElement('p'); note.className = 'analytical-finding'
      note.textContent = key === 'seasonal'
        ? 'Full qualifying history · Select a month in the example above to see its exact parts.'
        : `Largest unusual difference: ${compact(view.unusual.residual)} in ${month(view.unusual.period, true)}. Review that month’s records; this difference alone does not prove a cause or an error.`
      let target: HTMLElement = pattern
      if (key === 'residual') {
        const residual = document.createElement('section'); residual.id = 'stlUnusualCard'; residual.className = 'stl-card'
        residual.innerHTML = '<h3>3. Remaining differences</h3><p>What is left after the long-term direction and repeating pattern are removed from recorded sales. This is also called the residual.</p><p class="stl-component-warning">Above ₱0: recorded sales were higher than those two parts combined. Below ₱0: they were lower.</p>'
        residual.append(note)
        const controls = document.createElement('div'); controls.className = 'stl-example-head'
        const monthLabel = document.createElement('label'); monthLabel.htmlFor = 'stlInvestigationMonth'; monthLabel.textContent = 'Month to investigate '
        investigationMonth = document.createElement('select'); investigationMonth.id = 'stlInvestigationMonth'
        view.rows.forEach(row => investigationMonth!.add(new Option(month(row.period, true), row.period)))
        investigationMonth.addEventListener('change', () => explain(investigationMonth!.value))
        monthLabel.append(investigationMonth)
        investigationButton = document.createElement('button'); investigationButton.type = 'button'; investigationButton.className = 'btn btn-secondary'
        investigationButton.onclick = () => investigate(monthSelect.value)
        controls.append(monthLabel, investigationButton); residual.append(controls)
        const available = document.createElement('p'); available.className = 'stl-component-warning'
        available.textContent = 'Latest analyzed month: ' + month(view.latest.period, true) + '. Choose any analyzed month to review its sales records.'
        residual.append(available)
        explain(monthSelect.value)
        const detail = document.createElement('details'); detail.id = 'stlResidualDetail'
        const summary = document.createElement('summary'); summary.textContent = 'See unusual differences over time'
        detail.append(summary); residual.append(detail); section.append(residual); target = detail
        detail.addEventListener('toggle', () => { if (detail.open) charts.forEach(chart => chart.resize()) })
      }
      const wrap = document.createElement('div'); wrap.className = 'chart-wrap stl-component-wrap'
      const componentCanvas = document.createElement('canvas'); componentCanvas.id = key === 'seasonal' ? 'stlSeasonalChart' : 'stlResidualChart'; componentCanvas.setAttribute('role', 'img'); componentCanvas.setAttribute('aria-label', label + ' over the full qualifying history; zero means no contribution; exact values in the component table')
      wrap.append(componentCanvas)
      target.append(wrap)
      if (key === 'seasonal') target.append(note)
      charts.push(new Chart(componentCanvas, {type:'line', data:{labels:view.labels, datasets:[
        {label: key === 'seasonal' ? 'Repeating pattern' : 'Remaining difference', data:view[key], borderColor:color, borderWidth:2, pointRadius:selectedPoint, pointBackgroundColor:'#fff', pointBorderWidth:2, pointHoverRadius:4, spanGaps:false, tension:0},
        {label:'₱0 · No contribution', data:view.labels.map(()=>0), borderColor:'#64748B',borderDash:[4,4],borderWidth:1,pointRadius:0},
      ]}, options:{...chartOptions,scales:{...chartOptions.scales,y:{beginAtZero:true,ticks:{callback:compactMoney,maxTicksLimit:5},title:{display:true,text:key === 'seasonal'?'Seasonal contribution (₱)':'Remaining difference (₱)'}}}}, plugins:[selectedMonthHighlight]}))
    }
    explain(monthSelect.value)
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
    table.id = 'stlExactValues'
    scroll.append(table); details.append(summary, scroll); exact.append(details); section.append(exact)
  }).catch(() => {
    if (disposed) return
    loaded = false
    charts.forEach(chart => chart.destroy()); charts.length = 0
    section.replaceChildren(title, status)
    status.textContent = 'Seasonal analysis is unavailable for this dataset. Sales reporting is still available; no substitute pattern is shown.'
  })
  }
  const off = revenuePage ? onPageOpen(root, revenuePage, 'revenue', load) : () => {}
  const observer = revenuePage ? new MutationObserver(() => { if (revenuePage.classList.contains('active')) load() }) : null
  if (revenuePage && observer) observer.observe(revenuePage, { attributes: true, attributeFilter: ['class'] })
  if (!revenuePage) load()
  return () => { disposed = true; controller.abort(); observer?.disconnect(); off(); charts.forEach(chart => chart.destroy()); section.remove() }
}
