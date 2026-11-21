import Chart from 'chart.js/auto'

/** Shared Overview shell: monthly columns or the existing annual aggregation as a line.
 * The event name and DOM IDs are retained for the dashboard runtime. Daily detail falls
 * back to the original view. Supporting history and planning content stay visible in both intervals.
 */
type Month = { period: string; recorded: boolean; open: boolean; observedMonths?: number; net: number | null; profit: number | null; basis: number | null
  priorPeriod: string; priorNet: number | null; priorProfit: number | null; priorBasis: number | null }
type Payload = { active: boolean; interval?: 'monthly' | 'yearly'; years?: Month[]; months?: Month[]; coverage?: { recorded: number; elapsed: number }; sector?: string; approved?: boolean; periodMode?: string }
type Measure = 'net' | 'profit' | 'margin'

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const NAVY = '#0F2A44', BLUE = '#2F6DB5', BLUE_DARK = '#1F4E8C', SLATE = '#52637A', GRID = '#E6ECF3'
const monthName = (period: string) => NAMES[Number(period.slice(5, 7)) - 1]
const monthYear = (period: string) => `${monthName(period)} ${period.slice(0, 4)}`
const MEASURES: Record<Measure, { label: string; axis: (unit: string) => string }> = {
  net: { label: 'Net sales', axis: unit => `Net sales (${unit})` },
  profit: { label: 'Gross profit', axis: unit => `Gross profit (${unit})` },
  margin: { label: 'Gross margin', axis: () => 'Gross margin (%)' },
}
const rate = (profit: number | null, basis: number | null) => profit != null && basis != null && basis > 0 ? profit / basis * 100 : null
const current = (m: Month, measure: Measure) => !m.recorded ? null : measure === 'net' ? m.net : measure === 'profit' ? m.profit : rate(m.profit, m.basis)
const before = (m: Month, measure: Measure) => measure === 'net' ? m.priorNet : measure === 'profit' ? m.priorProfit : rate(m.priorProfit, m.priorBasis)
const peso = (v: number, digits = 1) => {
  const abs = Math.abs(v), sign = v < 0 ? '−' : ''
  return abs >= 1e9 ? `${sign}₱${(abs / 1e9).toFixed(digits)}B` : abs >= 1e6 ? `${sign}₱${(abs / 1e6).toFixed(digits)}M` : abs >= 1e3 ? `${sign}₱${(abs / 1e3).toFixed(digits)}K` : `${sign}₱${abs.toFixed(0)}`
}
const fmt = (v: number | null, measure: Measure, digits = 2) => v == null ? 'No record' : measure === 'margin' ? `${v.toFixed(1)}%` : peso(v, digits)
const exact = (v: number) => (v < 0 ? '−' : '') + '₱' + Math.abs(v).toLocaleString('en-PH', { maximumFractionDigits: 2 })
const span = (first: string, last: string) => first.slice(0, 4) === last.slice(0, 4)
  ? (first === last ? monthYear(first) : `${monthName(first)}–${monthName(last)} ${last.slice(0, 4)}`) : `${monthYear(first)}–${monthYear(last)}`

const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)
const h = (tag: string, props: Record<string, string> = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); e.innerHTML = html; return e }

export function installOverviewMonthlyLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-overview')
  if (!page) return () => {}
  let box: HTMLElement | null = null, chart: Chart | null = null, measure: Measure = 'net', data: Payload = { active: false }, narrowQuery: MediaQueryList | null = null
  let highlight = -1, hitIndex = 0, frame = 0
  const yearly = () => data.interval === 'yearly'
  const plotRows = () => yearly() ? data.years ?? [] : data.months ?? []
  const pointLabel = (m: Month) => !yearly() ? monthYear(m.period) : m.period +
    ((m.observedMonths ?? 0) < 12 ? (Number(m.period) === new Date().getFullYear() ? ' YTD' : ` · ${m.observedMonths ?? 0}/12 months`) : '')
  const axisYear = (m: Month) => m.period + (pointLabel(m).endsWith('YTD') ? ' YTD' : '')
  const moved: Array<() => void> = []
  const mirror = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; refreshMirrors() }) })
  const move = (node: Element | null, target: Element, where: 'append' | 'prepend' = 'append') => {
    if (!node || node.parentElement === target) return
    const parent = node.parentElement, next = node.nextSibling
    if (where === 'prepend') target.prepend(node); else target.append(node)
    moved.push(() => { if (parent && node.isConnected) parent.insertBefore(node, next && next.parentNode === parent ? next : null) })
  }

  /* ---------- structure ---------- */
  const build = () => {
    const el = h('section', { id: 'overviewMonthly', 'aria-label': 'Monthly overview' })
    el.innerHTML = `
      <div class="ovm-kpis" id="ovmKpis" role="group" aria-label="Headline metrics"></div>
      <section class="ovm-card ovm-chartcard" aria-labelledby="ovmChartTitle">
        <div class="ovm-cardhead"><div><h2 id="ovmChartTitle">Monthly performance</h2><p id="ovmChartSub"></p></div>
          <div class="ovm-seg" role="group" aria-label="Measure" id="ovmMeasure">
            <button type="button" data-m="net" aria-pressed="true">Net sales</button><button type="button" data-m="profit" aria-pressed="false">Gross profit</button><button type="button" data-m="margin" aria-pressed="false">Gross margin</button></div></div>
        <p class="ovm-legend" id="ovmLegend"></p>
        <p class="ovm-unavailable" id="ovmUnavailable" hidden>Monthly performance is unavailable for this selection.</p>
        <div class="ovm-chart" id="ovmChartWrap"><canvas id="ovmChart" role="img" aria-label="Monthly performance chart; exact values in the table below"></canvas><div class="ovm-hits" id="ovmHits" role="group" aria-label="Exact values by month. Use the arrow keys to move between months."></div></div>
        <div class="ovm-foot"><details class="ovm-values" id="ovmValues"><summary>View monthly values</summary><div class="ovm-tablescroll"><table id="ovmTable"></table></div></details>
          <span class="ovm-hint">Hover, or focus a month and use the arrow keys, for its exact value. Missing months stay blank; real zeros sit on the zero line.</span></div>
      </section>
      <div class="ovm-lower" id="ovmLower">
        <div class="ovm-stack" id="ovmStack">
          <button type="button" class="ovm-row" id="ovmRowOutlook"><span><strong>Sales outlook</strong><small class="ovm-status" id="ovmOutlook">Estimates unavailable</small><em id="ovmOutlookContext">Forecast evidence · open for details</em></span><i aria-hidden="true">›</i></button>
        </div>
      </div>
      <section class="ovm-history" id="ovmHistory" aria-labelledby="ovmHistoryTitle"><h2 id="ovmHistoryTitle">Sales history</h2><div class="ovm-historybody" id="ovmHistoryBody"></div></section>`
    $('#ovmMeasure', el)!.addEventListener('click', event => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-m]'); if (!button) return
      measure = button.dataset.m as Measure; renderChart()
    })
    $('#ovmRowOutlook', el)!.addEventListener('click', () => root.querySelector<HTMLElement>('[data-dashboard-page="forecast"]')?.click())
    return el
  }
  /* ---------- headline strip ---------- */
  const renderKpis = () => {
    const months = data.months ?? [], rec = months.filter(m => m.recorded && m.net != null)
    const total = rec.reduce((s, m) => s + (m.net ?? 0), 0)
    const first = months[0]?.period, last = months.at(-1)?.period
    const scope = first && last ? span(first, last) : 'Selected period'
    const latestYear = rec.length ? rec.at(-1)!.period.slice(0, 4) : ''
    const pairs = months.filter(m => m.recorded && !m.open && m.net != null && m.priorNet != null && (data.periodMode !== 'all' || m.period.startsWith(latestYear)))
    const cur = pairs.reduce((s, m) => s + (m.net ?? 0), 0), prev = pairs.reduce((s, m) => s + (m.priorNet ?? 0), 0)
    const growth = pairs.length && prev > 0 ? (cur - prev) / prev * 100 : null
    const pairText = pairs.length ? span(pairs[0].period, pairs.at(-1)!.period) : ''
    const priorText = pairs.length ? span(pairs[0].priorPeriod, pairs.at(-1)!.priorPeriod) : ''
    const marginMonth = [...months].reverse().find(m => m.recorded && rate(m.profit, m.basis) != null)
    const cov = data.coverage ?? { recorded: 0, elapsed: 0 }
    const cards = [
      { label: 'Net sales', value: rec.length ? peso(total) : 'Unavailable', ctx: rec.length ? scope : 'No recorded months', title: rec.length ? exact(total) : '' },
      { label: 'Sales growth', value: growth == null ? 'Unavailable' : `${growth > 0 ? '▲ +' : growth < 0 ? '▼ −' : ''}${Math.abs(growth).toFixed(1)}%`, cls: growth == null ? '' : growth >= 0 ? 'pos' : 'neg',
        ctx: growth == null ? 'No matched prior-year months' : `vs ${priorText}${pairs.length < rec.filter(m => !m.open).length ? ` · ${pairs.length} matched months` : ''}`, title: pairText ? `${pairText} vs ${priorText}` : '' },
      { label: 'Latest gross margin', value: marginMonth ? `≈${Math.round(rate(marginMonth.profit, marginMonth.basis)!)}%` : 'Unavailable', ctx: marginMonth ? LONG[Number(marginMonth.period.slice(5, 7)) - 1] + ' ' + marginMonth.period.slice(0, 4) : 'No interpretable margin', title: marginMonth ? `${rate(marginMonth.profit, marginMonth.basis)!.toFixed(1)}%` : '' },
      { label: 'Sales records', value: cov.elapsed ? `${cov.recorded} of ${cov.elapsed}` : 'Unavailable', ctx: cov.elapsed ? `months recorded · ${scope}` : 'No elapsed months', meter: cov.elapsed ? cov.recorded / cov.elapsed : null, title: '' },
    ]
    $('#ovmKpis', box!)!.replaceChildren(...cards.map(card => {
      const e = h('div', { class: 'ovm-kpi', ...(card.title ? { title: card.title } : {}) })
      e.innerHTML = `<div class="ovm-kpilabel"></div><div class="ovm-kpivalue ${card.cls ?? ''}"></div><div class="ovm-kpictx"></div>` + (card.meter != null ? '<div class="ovm-meter"><i></i></div>' : '')
      e.children[0].textContent = card.label; e.children[1].textContent = card.value; e.children[2].textContent = card.ctx
      if (card.meter != null) ($('.ovm-meter i', e) as HTMLElement).style.width = `${Math.round(card.meter * 100)}%`
      return e
    }))
  }

  /* ---------- chart ---------- */
  const narrow = () => (box?.clientWidth ?? 1000) < 560
  const renderChart = () => {
    if (!box) return
    const months = plotRows(), values = months.map(m => current(m, measure)), priors = months.map(m => before(m, measure))
    $('#ovmChartTitle', box)!.textContent = yearly() ? 'Yearly performance' : 'Monthly performance'
    $('#ovmValues summary', box)!.textContent = yearly() ? 'View yearly values' : 'View monthly values'
    $('.ovm-hint', box)!.textContent = `Hover, or focus a ${yearly() ? 'year' : 'month'} and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.`
    $('#ovmUnavailable', box)!.textContent = `${yearly() ? 'Yearly' : 'Monthly'} performance is unavailable for this selection.`
    $('#ovmChart', box)!.setAttribute('aria-label', `${yearly() ? 'Yearly line' : 'Monthly column'} performance chart; exact values in the table below`)
    const any = values.some(v => v != null)
    $('#ovmUnavailable', box)!.hidden = any; $('#ovmChartWrap', box)!.hidden = !any
    $('#ovmLegend', box)!.hidden = !any
    for (const b of box.querySelectorAll<HTMLButtonElement>('#ovmMeasure button')) b.setAttribute('aria-pressed', String(b.dataset.m === measure))
    const first = months[0]?.period, last = months.at(-1)?.period, latestYear = last?.slice(0, 4) ?? ''
    const recordedLast = [...months].reverse().find(m => m.recorded)
    const partial = Boolean(recordedLast) && Number(recordedLast!.period.slice(5, 7)) < 12 && recordedLast!.period.slice(0, 4) === latestYear
    const unit = Math.max(...values.map(v => Math.abs(v ?? 0))) >= 1e6 || measure === 'margin' ? '₱ millions' : '₱ thousands'
    $('#ovmChartSub', box)!.textContent = `${MEASURES[measure].label} (${measure === 'margin' ? '%' : unit}) · recorded months only${partial ? ` · ${latestYear} is a partial year, ${monthName(first!)}–${monthName(recordedLast!.period)} recorded` : ''}`
    if (yearly()) $('#ovmChartSub', box)!.textContent = `${MEASURES[measure].label} · recorded months only · partial years are labelled; missing records are not zero`
    const showPrior = !yearly() && months.length <= 24 && priors.some(v => v != null)
    const curLabel = measure === 'margin' ? 'margin' : MEASURES[measure].label.toLowerCase()
    $('#ovmLegend', box)!.innerHTML = `<span><i class="ovm-sw-col"></i><span class="ovm-lg-cur"></span></span>` + (showPrior ? `<span><i class="ovm-sw-line"></i><span class="ovm-lg-prior"></span></span>` : '')
    const years = [...new Set(months.map(m => m.period.slice(0, 4)))]
    $('.ovm-lg-cur', box)!.textContent = years.length === 1 ? `${years[0]} ${curLabel} (recorded)` : `${MEASURES[measure].label}, selected months (recorded)`
    const priorEl = $('.ovm-lg-prior', box); if (priorEl) priorEl.textContent = (years.length === 1 ? `${Number(years[0]) - 1} ${curLabel}` : `Prior-year ${curLabel}`) + ' (same months)'
    // the peak month for money measures, the latest month for margin
    let idx = -1
    values.forEach((v, i) => { if (v != null && (idx < 0 || measure === 'margin' || v > (values[idx] ?? -Infinity))) idx = i })
    highlight = idx
    const long = months.length > 24, labelFor = (i: number) => {
      if (yearly()) return axisYear(months[i])
      const p = months[i]?.period ?? ''
      if (long) return p.slice(5) === '01' ? p.slice(0, 4) : ''
      // phones: every third month, plus the last one unless it would sit next to a shown label
      if (narrow() && !(i % 3 === 0 && (months.length - 1 - i >= 2 || i === months.length - 1)) && i !== months.length - 1) return ''
      return p.slice(5) === '01' || i === 0 ? [monthName(p), p.slice(0, 4)] : monthName(p)
    }
    const scale = Math.max(...values.map(v => Math.abs(v ?? 0)), ...priors.map(v => Math.abs(v ?? 0)), 1)
    const divisor = measure === 'margin' ? 1 : scale >= 1e6 ? 1e6 : 1e3, tickSuffix = measure === 'margin' ? '%' : scale >= 1e6 ? 'M' : 'K'
    const datasets: any[] = [{ type: 'bar', label: 'Current', data: values, backgroundColor: values.map((_, i) => i === idx ? BLUE_DARK : BLUE), borderRadius: 3, maxBarThickness: long ? 8 : 56, categoryPercentage: long ? 0.9 : 0.62, barPercentage: 1, order: 3 }]
    if (yearly()) datasets[0] = {type:'line', label:'Current', data:values, borderColor:BLUE, backgroundColor:BLUE,
      borderWidth:3, pointRadius:4, pointHoverRadius:6, tension:0, spanGaps:false, fill:false}
    if (showPrior) {
      datasets.push({ type: 'line', label: 'halo', data: priors, borderColor: '#fff', borderWidth: 6, pointRadius: 0, tension: 0, spanGaps: false, order: 2 })
      datasets.push({ type: 'line', label: 'Prior year', data: priors, borderColor: SLATE, borderWidth: 2.25, borderDash: [7, 5], pointBackgroundColor: '#fff', pointBorderColor: SLATE, pointBorderWidth: 2, pointRadius: narrow() ? 3.5 : 4.5, tension: 0, spanGaps: false, order: 1 })
    }
    const labels = months.map(pointLabel)
    const peakPlugin = { id: 'ovmPeak', afterDatasetsDraw: (c: Chart) => {
      if (highlight < 0) return
      const bar = c.getDatasetMeta(0).data[highlight]; if (!bar) return
      const ctx = c.ctx, text = `${labels[highlight]} · ${fmt(values[highlight], measure, 2)}`
      ctx.save(); ctx.font = `800 ${narrow() ? 13 : 15}px Inter, system-ui, sans-serif`
      const w = ctx.measureText(text).width + 22, x = Math.min(Math.max(bar.x - w / 2, c.chartArea.left), c.chartArea.right - w), y = Math.max(bar.y - 44, 2)
      ctx.fillStyle = NAVY; ctx.beginPath(); ctx.roundRect(x, y, w, 28, 7); ctx.fill()
      ctx.beginPath(); ctx.moveTo(bar.x - 6, y + 28); ctx.lineTo(bar.x, y + 35); ctx.lineTo(bar.x + 6, y + 28); ctx.fill()
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + w / 2, y + 14.5); ctx.restore()
    } }
    const layoutPlugin = { id: 'ovmHitsLayout', afterRender: (c: Chart) => layoutHits(c) }
    const options: any = {
      responsive: true, maintainAspectRatio: false, animation: false, layout: { padding: { top: 46 } },
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { display: false },
        tooltip: { filter: (item: any) => item.dataset.label !== 'halo', callbacks: {
          title: (items: any[]) => items.length ? labels[items[0].dataIndex] : '',
          label: (item: any) => item.dataset.label === 'Current' ? `${MEASURES[measure].label}: ${fmt(values[item.dataIndex], measure, 2)}` : `${(months[item.dataIndex].priorPeriod || '').slice(0, 4) || 'Prior year'}: ${fmt(priors[item.dataIndex], measure, 2)}`,
          afterBody: (items: any[]) => months[items[0]?.dataIndex]?.open ? ['Open month: not yet complete'] : [] } } },
      scales: {
        x: { grid: { display: false }, border: { display: true, color: '#334155', width: 1.5 }, title: { display: true, text: long ? 'Year (every month plotted; labels sit at January)' : 'Month', color: NAVY, font: { size: narrow() ? 13 : 14, weight: 700 } },
          ticks: { autoSkip: false, maxRotation: 0, minRotation: 0, color: '#334155', font: { size: narrow() ? 12 : 14 }, callback: (_: unknown, i: number) => labelFor(i) } },
        y: { beginAtZero: true, grid: { color: (ctx: any) => ctx.tick.value === 0 ? '#334155' : GRID, lineWidth: (ctx: any) => ctx.tick.value === 0 ? 2 : 1 }, border: { display: true, color: '#334155', width: 1.5 },
          title: { display: true, text: MEASURES[measure].axis(measure === 'margin' ? '%' : unit), color: NAVY, font: { size: narrow() ? 13 : 14, weight: 700 } },
          ticks: { color: '#334155', maxTicksLimit: narrow() ? 5 : 6, font: { size: narrow() ? 12 : 14 }, callback: (v: number | string) => measure === 'margin' ? `${Number(v)}%` : Number(v) === 0 ? '₱0' : `₱${Number((Number(v) / divisor).toFixed(1))}${tickSuffix}` } },
      },
    }
    if (yearly()) options.scales.x.title.text = 'Year · partial years contain recorded months only'
    if (yearly()) { options.scales.x.ticks.autoSkip = true; options.scales.x.ticks.maxTicksLimit = narrow() ? 5 : 12 }
    chart?.destroy()
    chart = new Chart($('#ovmChart', box) as HTMLCanvasElement, { type: 'bar', data: { labels, datasets }, options, plugins: [peakPlugin, layoutPlugin] })
    renderTable(values, priors, unit)
    buildHits(values, priors)
  }
  const renderTable = (values: Array<number | null>, priors: Array<number | null>, unit: string) => {
    const months = plotRows(), hasPrior = priors.some(v => v != null)
    const rows = months.map((m, i) => {
      const v = values[i], p = priors[i]
      const change = v != null && p != null ? (measure === 'margin' ? `${v - p >= 0 ? '+' : '−'}${Math.abs(v - p).toFixed(1)} pts` : p !== 0 ? `${v - p >= 0 ? '+' : '−'}${Math.abs((v - p) / Math.abs(p) * 100).toFixed(1)}%` : '–') : '–'
      const shown = (x: number | null) => x == null ? 'No record' : measure === 'margin' ? `${x.toFixed(2)}%` : exact(x)
      return `<tr><th scope="row">${pointLabel(m)}${m.open ? ' <small>(open month)</small>' : ''}</th><td>${shown(v)}</td>${hasPrior ? `<td>${shown(p)}</td><td class="${v != null && p != null ? (v - p >= 0 ? 'up' : 'down') : ''}">${change}</td>` : ''}</tr>`
    }).join('')
    $('#ovmTable', box!)!.innerHTML = `<thead><tr><th scope="col">${yearly() ? 'Year' : 'Month'}</th><th scope="col">${MEASURES[measure].label}</th>${hasPrior ? '<th scope="col">Same month last year</th><th scope="col">Change</th>' : ''}</tr></thead><tbody>${rows}</tbody><caption class="ovm-cap">${MEASURES[measure].label}, ${measure === 'margin' ? '%' : unit}. ${yearly() ? 'Years' : 'Months'} without records read “No record”.</caption>`
  }
  /* keyboard- and hover-reachable month layer over the plot */
  const buildHits = (values: Array<number | null>, priors: Array<number | null>) => {
    const layer = $('#ovmHits', box!)!, months = plotRows()
    layer.replaceChildren(...months.map((m, i) => {
      const b = h('button', { type: 'button', class: 'ovm-hit', tabindex: i === hitIndex ? '0' : '-1', 'aria-label': `${pointLabel(m)}: ${fmt(values[i], measure, 2)}${priors[i] != null || m.priorPeriod ? `; ${m.priorPeriod ? monthYear(m.priorPeriod) : 'prior year'}: ${fmt(priors[i], measure, 2)}` : ''}${m.open ? '. Open month, not yet complete' : ''}` })
      b.addEventListener('focus', () => { hitIndex = i; showTooltip(i) })
      b.addEventListener('mouseenter', () => showTooltip(i))
      b.addEventListener('blur', () => clearTooltip())
      b.addEventListener('mouseleave', () => clearTooltip())
      b.addEventListener('keydown', event => {
        const key = (event as KeyboardEvent).key, to = key === 'ArrowRight' ? Math.min(i + 1, months.length - 1) : key === 'ArrowLeft' ? Math.max(i - 1, 0) : key === 'Home' ? 0 : key === 'End' ? months.length - 1 : -1
        if (to < 0) return
        event.preventDefault(); const next = layer.children[to] as HTMLElement; layer.querySelectorAll('button').forEach(x => x.setAttribute('tabindex', '-1')); next.setAttribute('tabindex', '0'); next.focus()
      })
      return b
    }))
    if (chart) layoutHits(chart)
  }
  const layoutHits = (c: Chart) => {
    const layer = $('#ovmHits', box!); if (!layer || !c.chartArea) return
    const months = plotRows(), x = c.scales.x, area = c.chartArea
    const bandWidth = months.length > 1 ? Math.abs(x.getPixelForValue(1) - x.getPixelForValue(0)) : area.right - area.left
    ;(layer.children as HTMLCollectionOf<HTMLElement>).length === months.length && Array.from(layer.children).forEach((node, i) => {
      const e = node as HTMLElement, cx = x.getPixelForValue(i)
      e.style.setProperty('--ovm-x', `${cx - bandWidth / 2}px`); e.style.setProperty('--ovm-y', `${area.top}px`); e.style.setProperty('--ovm-w', `${bandWidth}px`); e.style.setProperty('--ovm-h', `${area.bottom - area.top}px`)
    })
  }
  const showTooltip = (i: number) => {
    if (!chart) return
    const active = chart.data.datasets.map((d, di) => ({ d, di })).filter(({ d }) => d.label !== 'halo').map(({ di }) => ({ datasetIndex: di, index: i }))
    chart.setActiveElements(active); chart.tooltip?.setActiveElements(active, { x: 0, y: 0 }); chart.update('none')
  }
  const clearTooltip = () => { if (!chart || $('#ovmHits', box!)?.contains(document.activeElement)) return; chart.setActiveElements([]); chart.tooltip?.setActiveElements([], { x: 0, y: 0 }); chart.update('none') }

  /* ---------- mirrors of existing sections ---------- */
  const text = (selector: string) => document.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() || ''
  const refreshMirrors = () => {
    if (!box || !data.active) return
    const set = (id: string, v: string) => { const e = $(id, box!); if (e && e.textContent !== v) e.textContent = v }
    const outlook = document.getElementById('overview-predictive-result')?.dataset
    const value = Number(outlook?.outlookValue)
    const hasEstimate = outlook?.outlookValue != null && Number.isFinite(value) && outlook.outlookPeriod
    set('#ovmOutlook', hasEstimate ? (/₱|PHP/i.test(outlook?.outlookUnit || '') ? peso(value, 2) : `${value.toLocaleString('en-PH')} ${outlook?.outlookUnit || ''}`) : text('#overview-predictive-result') || 'Estimates unavailable')
    set('#ovmOutlookContext', hasEstimate ? `${outlook?.outlookPeriod} · ${outlook?.outlookStatus} · Forecast scope: ${outlook?.outlookScope || 'selected forecast'}` : 'Forecast evidence · open for details')
    set('#ovmBrief', text('#mgmtSummarySeason h3') || 'Open to load the brief')
    const total = text('#overviewContributionVisual .contribution-total strong')
    const slot = $('#ovmSectorTotal'); if (slot && slot.textContent !== total) { slot.textContent = total; slot.hidden = !total }
    const positive = !total.startsWith('−') && !total.startsWith('-'); slot?.classList.toggle('neg', !positive)
  }

  /* ---------- header: title, status line and filters ---------- */
  let titleBackup = '', topbarBackup = '', filtersHome: Array<() => void> = []
  // Keep the existing selects as state adapters, with visible button choices instead of dropdowns.
  const syncFilterButtons = () => {
    for (const select of root.querySelectorAll<HTMLSelectElement>('#filterBar select')) {
      if (!select.id || select.id === 'chartGranularitySelect') continue
      let choices = document.getElementById('choices-' + select.id)
      if (!choices) {
        const label = Array.from(select.labels?.[0]?.childNodes ?? []).filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()
        choices = h('div', {id: 'choices-' + select.id, class:'overview-filter-choices', role:'group', 'aria-label':label || select.getAttribute('aria-label') || 'Filter options'})
        ;(select.closest('label') ?? select).after(choices)
        choices.addEventListener('click', event => {
          const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-value]')
          if (!button || button.disabled) return
          select.value = button.dataset.value!
          select.dispatchEvent(new Event('change', {bubbles:true}))
          syncFilterButtons()
        })
      }
      const options = Array.from(select.options)
      const signature = JSON.stringify(options.map(o => [o.value, o.label, o.disabled]))
      if (choices.dataset.options !== signature) {
        choices.replaceChildren(...options.map(option => {
          const button = h('button', {type:'button', 'data-value':option.value}) as HTMLButtonElement
          button.textContent = option.label
          return button
        }))
        choices.dataset.options = signature
      }
      for (const button of choices.querySelectorAll<HTMLButtonElement>('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.value === select.value))
        button.disabled = select.disabled || Boolean(options.find(o => o.value === button.dataset.value)?.disabled)
      }
    }
  }
  const placeFilters = () => {
    filtersHome.forEach(undo => undo()); filtersHome = []
    const actions = $('#overviewPageHeader .overview-page-actions'), seg = $('#ovmInterval')
    if (!actions || !seg) return
    const group = $('#ovmFilterGroup')!
    if (seg.parentElement !== group) group.append(seg)
    group.hidden = false
    const summary = $('#ovmFilterSummary')
    if (summary) summary.hidden = false
    syncFilterButtons()
    updateSummary()
  }
  const updateSummary = () => {
    const months = data.months ?? [], first = months[0]?.period, last = months.at(-1)?.period
    const s = $('#ovmFilterSummary'); if (s) s.textContent = `${first && last ? span(first, last) : 'Selected period'} · ${yearly() ? 'Yearly' : 'Monthly'} · ${data.sector === 'All' || !data.sector ? 'All sectors' : data.sector}`
    const status = $('#ovmStatus')
    if (status) status.innerHTML = `<span>${text('#overviewScopeSummary').includes('Contracts only') ? 'Contracts only' : 'Contracts excluded'}</span><span class="ovm-chip ${data.approved ? 'ok' : ''}">${data.approved ? 'Sales approved' : 'Candidate data · Approval pending'}</span>`
  }
  const ensureHeader = () => {
    const header = $('#overviewPageHeader'); if (!header) return false
    if (!$('#ovmStatus')) {
      const heading = $('.overview-page-heading', header); heading?.append(h('div', { id: 'ovmStatus', class: 'ovm-status-line' }))
      const actions = $('.overview-page-actions', header)!
      const group = h('div', { id: 'ovmFilterGroup', class: 'ovm-filters', role: 'group', 'aria-label': 'Filters' })
      const seg = h('div', { id: 'ovmInterval', class: 'ovm-field' }, '<span class="ovm-fieldlabel">Interval</span><div class="ovm-seg" role="group" aria-label="Interval"><button type="button" data-g="yearly" aria-pressed="false">Yearly</button><button type="button" data-g="monthly" aria-pressed="true">Monthly</button></div>')
      seg.addEventListener('click', event => {
        const b = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-g]'); const select = document.getElementById('chartGranularitySelect') as HTMLSelectElement | null
        if (!b || !select) return
        select.value = b.dataset.g!; select.dispatchEvent(new Event('change', { bubbles: true }))
      })
      actions.prepend(group); group.append(seg)
      actions.prepend(h('p', { id: 'ovmFilterSummary', class: 'ovm-summary', hidden: '' }))
      // Picking Custom needs the date inputs, which live in the Filters panel
      document.getElementById('descriptivePeriodSelect')?.addEventListener('change', event => {
        if ((event.target as HTMLSelectElement).value === 'custom' && data.active) { const open = document.getElementById('overviewFiltersButton') as HTMLButtonElement | null; if (open?.getAttribute('aria-expanded') !== 'true') open?.click() }
      })
    }
    return true
  }
  const markInterval = (value: 'monthly' | 'yearly' | 'none') => {
    for (const b of document.querySelectorAll<HTMLButtonElement>('#ovmInterval button')) b.setAttribute('aria-pressed', String(b.dataset.g === value))
  }

  /* ---------- activate / deactivate ---------- */
  const activate = () => {
    if (!box) { box = build(); narrowQuery = window.matchMedia('(max-width: 700px)'); narrowQuery.addEventListener('change', () => data.active && (placeFilters(), renderChart())) }
    if (!box.isConnected) page.prepend(box)
    const interval = yearly() ? 'yearly' : 'monthly'
    if (page.dataset.overviewInterval !== interval) {
      hitIndex = 0
    }
    page.dataset.overviewInterval = interval
    const topbar = root.querySelector<HTMLElement>('#topbar-title')
    if (topbar && topbar.textContent !== 'Overview') { topbarBackup ||= topbar.textContent || ''; topbar.textContent = 'Overview' }
    const title = document.getElementById('overviewWelcomeHeading'); if (title && title.textContent !== 'Sales overview') { titleBackup ||= title.textContent || ''; title.textContent = 'Sales overview' }
    if (ensureHeader()) placeFilters()
    // existing sector section and history charts live inside the Monthly layout while it is active
    const sector = document.getElementById('overviewSectorComparison')
    const lower = $('#ovmLower', box)!
    if (sector && sector.parentElement !== lower) {
      move(sector, lower, 'prepend')
      const head = $('.overview-comparison-head', sector)
      if (head && !$('.ovm-sector-title', sector)) {
        const t = h('h2', { class: 'ovm-sector-title' }, 'Sales change by buyer sector'); head.prepend(t)
        const total = h('div', { id: 'ovmSectorTotal', class: 'ovm-sector-total', hidden: '' }); head.append(total)
        moved.push(() => { t.remove(); total.remove() })
      }
      const footer = $('.overview-comparison-footer', sector)
      if (footer && !$('.ovm-sector-more', sector)) {
        const more = h('details', { class: 'ovm-sector-more' }, '<summary>View sector details</summary>'); sector.append(more); move(footer, more)
        moved.push(() => more.remove())
      }
    }
    const history = document.getElementById('overviewAnalyticalViews')
    if (history) move(history, $('#ovmHistoryBody', box)!)
    mirror.observe(page, { childList: true, characterData: true, subtree: true })
    markInterval(interval)
    renderKpis(); renderChart(); updateSummary(); refreshMirrors()
  }
  const deactivate = () => {
    mirror.disconnect()
    delete page.dataset.overviewInterval
    chart?.destroy(); chart = null
    box?.remove()
    while (moved.length) moved.pop()!()
    filtersHome.forEach(undo => undo()); filtersHome = []
    const title = document.getElementById('overviewWelcomeHeading'); if (title && titleBackup) { title.textContent = titleBackup }
    const topbar = root.querySelector<HTMLElement>('#topbar-title')
    if (topbar?.textContent === 'Overview' && topbarBackup) topbar.textContent = topbarBackup
    const group = $('#ovmFilterGroup'), seg = $('#ovmInterval'), actions = $('#overviewPageHeader .overview-page-actions')
    if (group && seg) { actions?.prepend(group); group.append(seg); group.hidden = false }
    const summary = $('#ovmFilterSummary'); if (summary) summary.hidden = true
    document.getElementById('mgmtSummaryDisclosure')?.classList.remove('ovm-open'); document.getElementById('mgmtSummary')?.classList.remove('ovm-open')
    markInterval(effectiveInterval())
  }
  // With the Monthly layout off, light Yearly when the effective interval is yearly (Automatic over all history counts).
  function effectiveInterval(): 'yearly' | 'none' {
    const select = document.getElementById('chartGranularitySelect') as HTMLSelectElement | null
    const period = document.getElementById('descriptivePeriodSelect') as HTMLSelectElement | null
    return select?.value === 'yearly' || (select?.value === 'auto' && period?.value === 'all') ? 'yearly' : 'none'
  }
  const onData = (event: Event) => {
    const next = (event as CustomEvent<Payload>).detail
    if (next.active && data.active && JSON.stringify(next) === JSON.stringify(data)) { refreshMirrors(); return }
    const was = data.active; data = next
    if (next.active) { activate(); return }
    if (was) deactivate()
    if (ensureHeader()) markInterval(effectiveInterval())
  }
  window.addEventListener('medshield:overview-monthly', onData)
  return () => { window.removeEventListener('medshield:overview-monthly', onData); mirror.disconnect(); cancelAnimationFrame(frame); chart?.destroy(); data = { active: false }; deactivate(); $('#ovmFilterGroup')?.remove(); $('#ovmStatus')?.remove(); $('#ovmFilterSummary')?.remove(); root.querySelectorAll('.overview-filter-choices').forEach(el => el.remove()) }
}
