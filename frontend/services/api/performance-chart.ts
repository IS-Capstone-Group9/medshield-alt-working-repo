import Chart from 'chart.js/auto'
import { getContractTotals, isAllSectors, type ContractTotals } from './contract-totals.service'

export type PerformanceMonth = { period: string; recorded: boolean; open: boolean; observedMonths?: number; net: number | null; profit: number | null; basis: number | null
  priorPeriod: string; priorNet: number | null; priorProfit: number | null; priorBasis: number | null }
export type PerformancePayload = { active: boolean; interval?: 'monthly' | 'yearly'; scopeLabel?: string; years?: PerformanceMonth[]; months?: PerformanceMonth[]; coverage?: { recorded: number; elapsed: number }; sector?: string; approved?: boolean; periodMode?: string }
type Measure = 'net' | 'profit' | 'margin'

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const TEAL = '#0F766E', TEAL_FILL = 'rgba(15, 118, 110, 0.22)', NAVY = '#0F2A44', BLUE = '#2F6DB5', BLUE_DARK = '#1F4E8C', SLATE = '#52637A', AMBER = '#D97706', GRID = '#E6ECF3'
const createHatchPattern = (canvas: HTMLCanvasElement | null) => {
  const ctx = canvas?.getContext('2d')
  if (!ctx) return 'rgba(217, 119, 6, 0.22)'
  const tile = document.createElement('canvas')
  tile.width = 8; tile.height = 8
  const tctx = tile.getContext('2d')
  if (!tctx) return 'rgba(217, 119, 6, 0.22)'
  tctx.fillStyle = 'rgba(217, 119, 6, 0.14)'
  tctx.fillRect(0, 0, 8, 8)
  tctx.strokeStyle = 'rgba(217, 119, 6, 0.65)'
  tctx.lineWidth = 1.5
  tctx.beginPath()
  tctx.moveTo(-2, 8); tctx.lineTo(8, -2)
  tctx.moveTo(0, 10); tctx.lineTo(10, 0)
  tctx.stroke()
  return ctx.createPattern(tile, 'repeat') ?? 'rgba(217, 119, 6, 0.22)'
}
const estimateMissingMonths = (months: PerformanceMonth[], values: Array<number | null>) =>
  months.map((m, i) => {
    if (m.recorded) return null
    let prev = i - 1; while (prev >= 0 && (!months[prev].recorded || values[prev] == null)) prev--
    let next = i + 1; while (next < months.length && (!months[next].recorded || values[next] == null)) next++
    if (prev < 0 || next >= months.length) return null
    return values[prev]! + (values[next]! - values[prev]!) * ((i - prev) / (next - prev))
  })
const monthName = (period: string) => NAMES[Number(period.slice(5, 7)) - 1]
const monthYear = (period: string) => `${monthName(period)} ${period.slice(0, 4)}`
const MEASURES: Record<Measure, { label: string; axis: (unit: string) => string }> = {
  net: { label: 'Net sales', axis: unit => `Net sales (${unit})` },
  profit: { label: 'Gross profit', axis: unit => `Gross profit (${unit})` },
  margin: { label: 'Gross margin', axis: () => 'Gross margin (%)' },
}
const rate = (profit: number | null, basis: number | null) => profit != null && basis != null && basis > 0 ? profit / basis * 100 : null
const current = (m: PerformanceMonth, measure: Measure) => !m.recorded ? null : measure === 'net' ? m.net : measure === 'profit' ? m.profit : rate(m.profit, m.basis)
const before = (m: PerformanceMonth, measure: Measure) => measure === 'net' ? m.priorNet : measure === 'profit' ? m.priorProfit : rate(m.priorProfit, m.priorBasis)
const peso = (v: number, digits = 1) => {
  const abs = Math.abs(v), sign = v < 0 ? '−' : ''
  return abs >= 1e9 ? `${sign}₱${(abs / 1e9).toFixed(digits)}B` : abs >= 1e6 ? `${sign}₱${(abs / 1e6).toFixed(digits)}M` : abs >= 1e3 ? `${sign}₱${(abs / 1e3).toFixed(digits)}K` : `${sign}₱${abs.toFixed(0)}`
}
const fmt = (v: number | null, measure: Measure, digits = 2) => v == null ? 'No record' : measure === 'margin' ? `${v.toFixed(1)}%` : peso(v, digits)
const exact = (v: number) => (v < 0 ? '−' : '') + '₱' + Math.abs(v).toLocaleString('en-PH', { maximumFractionDigits: 2 })
/** One renderer for the Overview and Sales trend, with independent controls and unique DOM IDs. */
export function createPerformanceChart(prefix = 'ovm', measures: readonly [Measure, ...Measure[]] = ['net', 'profit', 'margin'], presentation: { metricTitle?: boolean } = {}) {
  const box = document.createElement('section')
  box.className = 'ovm-card ovm-chartcard'
  box.id = prefix + 'Performance'
  box.setAttribute('aria-labelledby', prefix + 'ChartTitle')
  box.innerHTML = `        <div class="ovm-cardhead"><div><h2 id="ovmChartTitle">Monthly performance</h2><p id="ovmChartSub"></p></div>
          <div class="ovm-seg" role="group" aria-label="Measure" id="ovmMeasure">
            ${measures.map((key, index) => `<button type="button" data-m="${key}" aria-pressed="${index === 0}">${MEASURES[key].label}</button>`).join('')}</div></div>
        <p class="ovm-legend" id="ovmLegend"></p>
        <section class="chart-business-answer" data-summary-keep id="ovmBusinessAnswer"><h4></h4><p class="cba-finding"></p><p class="cba-scope"></p><p class="cba-limit"></p></section>
        <p class="ovm-unavailable" id="ovmUnavailable" hidden>Monthly performance is unavailable for this selection.</p>
        <div class="ovm-chart" id="ovmChartWrap"><canvas id="ovmChart" role="img" aria-label="Monthly performance chart; exact values in the table below"></canvas><div class="ovm-hits" id="ovmHits" role="group" aria-label="Exact values by month. Use the arrow keys to move between months."></div></div>
        <div class="ovm-foot"><details class="ovm-values" id="ovmValues"><summary>View monthly values</summary><div class="ovm-tablescroll"><table id="ovmTable" class="ovm-table"></table></div></details>
          <span class="ovm-hint">Hover, or focus a month and use the arrow keys, for its exact value. Missing months stay blank; real zeros sit on the zero line.</span></div>
`.replace(/ovm(?=[A-Z])/g, prefix)
  const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = box) => root.querySelector<T>(selector.replace(/#ovm/g, '#' + prefix))
  const h = (tag: string, props: Record<string, string> = {}) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); return e }
  let chart: Chart | null = null, measure: Measure = measures[0], data: PerformancePayload = { active: false }
  let highlight = -1, hitIndex = 0
  // Contract totals (decision 073): amount and recorded month only; shown for net sales across all sectors.
  let contracts: ContractTotals | null = null, contractState: 'idle' | 'loading' | 'ready' | 'unavailable' = 'idle'
  const loadContracts = () => {
    if (contractState !== 'idle') return
    contractState = 'loading'
    getContractTotals().then(d => { contracts = d; contractState = 'ready' }, () => { contractState = 'unavailable' }).finally(() => { if (box.isConnected && data.active !== false) renderChart() })
  }
  const contractScope = () => measure === 'net' && isAllSectors(data.sector)
  const contractValues = (months: PerformanceMonth[]) => {
    if (!contracts || !contractScope()) return null
    const source = new Map((yearly() ? contracts.years.map(y => [y.year, y.net]) : contracts.months.map(m => [m.period, m.net])) as Array<[string, number]>)
    const out = months.map(m => source.get(m.period) ?? 0)
    return out.some(v => v > 0) ? out : null
  }
  const statedValues = (months: PerformanceMonth[]) => {
    if (!contracts || !contractScope() || !yearly()) return null
    const source = new Map(contracts.stated.map(y => [y.year, y.stated_net]))
    const out = months.map(m => source.get(m.period) ?? null)
    return out.some(v => v != null) ? out : null
  }
  const yearly = () => data.interval === 'yearly'
  const plotRows = () => yearly() ? data.years ?? [] : data.months ?? []
  const pointLabel = (m: PerformanceMonth) => !yearly() ? monthYear(m.period) : m.period +
    ((m.observedMonths ?? 0) < 12 ? (Number(m.period) === new Date().getFullYear() ? ' YTD' : ` · ${m.observedMonths ?? 0}/12 months`) : '')
  const axisYear = (m: PerformanceMonth) => m.period + (pointLabel(m).endsWith('YTD') ? ' YTD' : '')
  $('#ovmMeasure')!.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-m]')
    if (!button) return
    measure = button.dataset.m as Measure
    renderChart()
  })
  /* ---------- chart ---------- */
  const narrow = () => (box?.clientWidth ?? 1000) < 560
  const renderChart = () => {
    if (!box) return
    const months = plotRows(), values = months.map(m => current(m, measure)), priors = months.map(m => before(m, measure))
    const estimates = yearly() ? months.map(() => null) : estimateMissingMonths(months, values)
    const hasEstimates = estimates.some(v => v != null)
    loadContracts()
    const contractVals = contractValues(months), stated = statedValues(months)
    const withContracts = contractVals ? values.map((v, i) => v == null && !contractVals[i] ? null : (v ?? 0) + contractVals[i]) : null
    const decRows = contracts?.totals.rows_dated_dec_31 ?? 0
    $('#ovmChartTitle', box)!.textContent = (yearly() ? 'Yearly ' : 'Monthly ') + (presentation.metricTitle ? MEASURES[measure].label.toLowerCase() : 'performance')
    $('#ovmValues summary', box)!.textContent = yearly() ? 'View yearly values' : 'View monthly values'
    $('.ovm-hint', box)!.textContent = hasEstimates
      ? 'Hover, or focus a month and use the arrow keys, for its exact value. Hatched bars are illustrative gap estimates (not recorded and excluded from totals); real zeros sit on the zero line.'
      : `Hover, or focus a ${yearly() ? 'year' : 'month'} and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.`
    $('#ovmUnavailable', box)!.textContent = `${yearly() ? 'Yearly' : 'Monthly'} performance is unavailable for this selection.`
    $('#ovmChart', box)!.setAttribute('aria-label', `${yearly() ? 'Yearly line' : 'Monthly column'} performance chart; exact values in the table below`)
    $('#ovmHits')!.setAttribute('aria-label', `Exact values by ${yearly() ? 'year' : 'month'}. Use the arrow keys to move between ${yearly() ? 'years' : 'months'}.`)
    const any = values.some(v => v != null)
    const reading = $('#ovmBusinessAnswer')!
    const observed = months.flatMap((m,i) => values[i] == null ? [] : [{m,value:values[i]!}])
    const matched = months.flatMap((m,i) => !m.open && values[i] != null && priors[i] != null ? [{value:values[i]!,prior:priors[i]!}] : [])
    reading.querySelector('h4')!.textContent = measure === 'margin' ? 'What gross margin is supported by the recorded costs?' : `How much ${MEASURES[measure].label.toLowerCase()} was recorded, and how does it compare?`
    if (!observed.length) reading.querySelector('.cba-finding')!.textContent = 'Business Answer · Unavailable: no recorded values support this selection.'
    else {
      const total = observed.reduce((sum,p) => sum + p.value,0)
      const peak = observed.reduce((a,b) => b.value > a.value ? b : a)
      const last = observed.at(-1)!
      let answer = measure === 'margin' ? `${pointLabel(last.m)} gross margin is ${fmt(last.value,measure)} on its matching eligible sales basis.` : `${MEASURES[measure].label} totals ${exact(total)} across ${observed.length} recorded ${yearly() ? 'years':'months'}.`
      answer += ` Highest: ${fmt(peak.value,measure)} in ${pointLabel(peak.m)}.`
      if (measure !== 'margin' && matched.length) {
        const now = matched.reduce((s,p)=>s+p.value,0), prior = matched.reduce((s,p)=>s+p.prior,0)
        answer += ` For ${matched.length} matched closed ${yearly()?'years':'months'}, ${exact(now)} versus ${exact(prior)} in the prior year${prior > 0 ? ` (${now-prior>=0?'+':''}${((now-prior)/prior*100).toFixed(1)}%)`: '; percentage change unavailable on a nonpositive base'}.`
      }
      if (contractVals) {
        const c = contractVals.reduce((a, b) => a + b, 0)
        answer += ` Contract sales (totals only) add ${exact(c)} in this selection, for ${exact(total + c)} with contracts.`
      }
      reading.querySelector('.cba-finding')!.textContent = `Business Answer · ${answer}`
    }
    reading.querySelector('.cba-scope')!.textContent = `${data.scopeLabel || (months.length ? pointLabel(months[0]) + ' – ' + pointLabel(months.at(-1)!) : 'Selected period')} · ${data.sector || 'Selected buyer group'} · ${measure==='margin'?'Percent of matching eligible sales':'PHP'} · ${months.filter(m=>!m.recorded).length} missing periods excluded${months.length-observed.length>months.filter(m=>!m.recorded).length?' · additional recorded periods lack a usable matching cost basis':''}${months.some(m=>m.open)?' · includes an open / partial period':''}.`
    reading.querySelector('.cba-limit')!.textContent = `${measure==='margin' || measure==='profit'?'Gross profit and margin exclude operating expenses. ':''}Gap estimates are illustrative and excluded from this answer. Partial-year totals can differ in coverage. Use recorded changes to focus commercial review; stock, lead times and expiry need separate evidence.` +
      (contractVals ? ` Contracts are client-approved totals only (no product, area or buyer detail) and stay out of forecasts and stock planning${yearly() ? '' : `; ${decRows} contract rows are dated 31 December (year-end posting), so monthly placement is as recorded`}.${stated ? ' Company-stated totals are unverified workbook figures.' : ''}`
        : measure === 'net' && contractState === 'unavailable' ? ' Contract totals are unavailable; itemized sales only.'
        : measure === 'net' && !isAllSectors(data.sector) ? ' Contracts have no buyer sector, so they are shown only for All sectors.' : '')
    $('#ovmUnavailable', box)!.hidden = any; $('#ovmChartWrap', box)!.hidden = !any
    $('#ovmLegend', box)!.hidden = !any
    for (const b of $('#ovmMeasure')!.querySelectorAll<HTMLButtonElement>('button')) b.setAttribute('aria-pressed', String(b.dataset.m === measure))
    const first = months[0]?.period, last = months.at(-1)?.period, latestYear = last?.slice(0, 4) ?? ''
    const recordedLast = [...months].reverse().find(m => m.recorded)
    const partial = Boolean(recordedLast) && Number(recordedLast!.period.slice(5, 7)) < 12 && recordedLast!.period.slice(0, 4) === latestYear
    const unit = Math.max(...values.map(v => Math.abs(v ?? 0))) >= 1e6 || measure === 'margin' ? '₱ millions' : '₱ thousands'
    $('#ovmChartSub', box)!.textContent = `${MEASURES[measure].label} (${measure === 'margin' ? '%' : unit}) · recorded months only${partial ? ` · ${latestYear} is a partial year, ${monthName(first!)}–${monthName(recordedLast!.period)} recorded` : ''}`
    if (yearly()) $('#ovmChartSub', box)!.textContent = `${MEASURES[measure].label} · recorded months only · partial years are labelled; missing records are not zero`
    if (presentation.metricTitle && data.scopeLabel) $('#ovmChartSub')!.textContent = `${data.scopeLabel} · Recorded months only${yearly() ? ' · Partial years are labelled; compare matching periods below.' : ' · Missing records stay blank.'}`
    const showPrior = !yearly() && months.length <= 24 && priors.some(v => v != null)
    const curLabel = measure === 'margin' ? 'margin' : MEASURES[measure].label.toLowerCase()
    $('#ovmLegend', box)!.innerHTML = `<span><i class="ovm-sw-col"></i><span class="ovm-lg-cur"></span></span>` +
      (hasEstimates ? `<span><i class="ovm-sw-est"></i><span class="ovm-lg-est"></span></span>` : '') +
      (showPrior ? `<span><i class="ovm-sw-line"></i><span class="ovm-lg-prior"></span></span>` : '') +
      (contractVals ? `<span><i class="ovm-sw-contract" style="display:inline-block;width:14px;height:10px;border-radius:2px;background:${yearly() ? TEAL_FILL : TEAL};border:1.5px solid ${TEAL};vertical-align:middle;margin-right:6px"></i><span class="ovm-lg-contract">${yearly() ? 'Contract sales (band above itemized; totals only)' : 'Contract sales (totals only, stacked)'}</span></span>` : '') +
      (stated ? `<span><i style="display:inline-block;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:10px solid ${NAVY};vertical-align:middle;margin-right:6px"></i><span class="ovm-lg-stated">Company-stated total (unverified)</span></span>` : '')
    const years = [...new Set(months.map(m => m.period.slice(0, 4)))]
    $('.ovm-lg-cur', box)!.textContent = years.length === 1 ? `${years[0]} ${curLabel} (recorded)` : `${MEASURES[measure].label}, selected months (recorded)`
    const estEl = $('.ovm-lg-est', box); if (estEl) estEl.textContent = 'Estimated gap (not recorded · excluded from totals)'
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
    const scale = Math.max(...values.map(v => Math.abs(v ?? 0)), ...priors.map(v => Math.abs(v ?? 0)), ...(withContracts ?? []).map(v => Math.abs(v ?? 0)), ...(stated ?? []).map(v => Math.abs(v ?? 0)), 1)
    const divisor = measure === 'margin' ? 1 : scale >= 1e6 ? 1e6 : 1e3, tickSuffix = measure === 'margin' ? '%' : scale >= 1e6 ? 'M' : 'K'
    const datasets: any[] = [{ type: 'bar', label: 'Current', data: values, backgroundColor: values.map((_, i) => i === idx ? BLUE_DARK : BLUE), borderRadius: 3, maxBarThickness: long ? 8 : 56, categoryPercentage: long ? 0.9 : 0.62, barPercentage: 1, grouped: false, order: 3 }]
    if (hasEstimates) {
      datasets.push({
        type: 'bar', label: 'Estimated gap (not recorded)', data: estimates,
        backgroundColor: createHatchPattern($('#ovmChart', box) as HTMLCanvasElement),
        borderColor: AMBER, borderWidth: 1.5, borderRadius: 3,
        maxBarThickness: long ? 8 : 56, categoryPercentage: long ? 0.9 : 0.62, barPercentage: 1, grouped: false, order: 4,
      })
    }
    if (yearly()) {
      const partialFlags = months.map(m => (m.observedMonths ?? 12) < 12)
      datasets[0] = {
        type: 'line', label: 'Current', data: values, borderColor: BLUE, backgroundColor: BLUE,
        borderWidth: 3, pointRadius: 4.5, pointHoverRadius: 6, pointBorderColor: BLUE, pointBorderWidth: 2.2,
        pointBackgroundColor: partialFlags.map(isPartial => isPartial ? '#ffffff' : BLUE),
        segment: { borderDash: (ctx: any) => partialFlags[ctx.p1DataIndex] && ctx.p1DataIndex === months.length - 1 ? [6, 4] : undefined },
        tension: 0, spanGaps: false, fill: false,
      }
    }
    if (showPrior) {
      datasets.push({ type: 'line', label: 'halo', data: priors, borderColor: '#fff', borderWidth: 6, pointRadius: 0, tension: 0, spanGaps: false, order: 2 })
      datasets.push({ type: 'line', label: 'Prior year', data: priors, borderColor: SLATE, borderWidth: 2.25, borderDash: [7, 5], pointBackgroundColor: '#fff', pointBorderColor: SLATE, pointBorderWidth: 2, pointRadius: narrow() ? 3.5 : 4.5, tension: 0, spanGaps: false, order: 1 })
    }
    if (contractVals && withContracts) {
      if (yearly()) datasets.push({ type: 'line', label: 'With contracts', data: withContracts, borderColor: TEAL, backgroundColor: TEAL_FILL, borderWidth: 2.5,
        pointRadius: contractVals.map(c => c > 0 ? 4 : 0), pointBackgroundColor: TEAL, fill: { target: 0 }, tension: 0, spanGaps: false, order: 5 })
      else datasets.push({ type: 'bar', label: 'Contracts', data: contractVals.map((c, i) => c > 0 ? [values[i] ?? 0, (values[i] ?? 0) + c] : null),
        backgroundColor: TEAL, borderRadius: 3, maxBarThickness: long ? 8 : 56, categoryPercentage: long ? 0.9 : 0.62, barPercentage: 1, grouped: false, order: 2 })
    }
    if (stated) datasets.push({ type: 'line', label: 'Company-stated', data: stated, showLine: false, pointStyle: 'triangle', pointRadius: 7, pointHoverRadius: 8,
      pointBackgroundColor: NAVY, pointBorderColor: '#fff', pointBorderWidth: 1.5, order: 0 })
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
        tooltip: {
          filter: (item: any) => item.dataset.label !== 'halo' &&
            !(item.dataset.label === 'Contracts' && !contractVals?.[item.dataIndex]) &&
            !(item.dataset.label === 'Company-stated' && stated?.[item.dataIndex] == null) &&
            !(item.dataset.label === 'Estimated gap (not recorded)' && estimates[item.dataIndex] == null) &&
            !(item.dataset.label === 'Current' && estimates[item.dataIndex] != null),
          callbacks: {
            title: (items: any[]) => items.length ? labels[items[0].dataIndex] : '',
            label: (item: any) => item.dataset.label === 'Contracts' ? `Contract sales (totals only): ${fmt(contractVals![item.dataIndex], measure, 2)}`
              : item.dataset.label === 'With contracts' ? `Itemized + contracts: ${fmt(withContracts![item.dataIndex], measure, 2)}${contractVals![item.dataIndex] ? ` (contracts ${fmt(contractVals![item.dataIndex], measure, 2)})` : ''}`
              : item.dataset.label === 'Company-stated' ? `Company-stated total (unverified): ${fmt(stated![item.dataIndex], measure, 2)}`
              : item.dataset.label === 'Current'
              ? `${MEASURES[measure].label}: ${fmt(values[item.dataIndex], measure, 2)}`
              : item.dataset.label === 'Estimated gap (not recorded)'
                ? `Estimated gap (not recorded): ${fmt(estimates[item.dataIndex], measure, 2)}`
                : `${(months[item.dataIndex].priorPeriod || '').slice(0, 4) || 'Prior year'}: ${fmt(priors[item.dataIndex], measure, 2)}`,
            afterBody: (items: any[]) => {
              const i = items[0]?.dataIndex
              const notes: string[] = []
              if (i != null && estimates[i] != null) notes.push('Illustrative gap estimate · excluded from totals')
              if (i != null && months[i]?.open) notes.push('Open month: not yet complete')
              return notes
            },
          },
        } },
      scales: {
        x: { grid: { display: false }, border: { display: true, color: '#334155', width: 1.5 }, title: { display: true, text: long ? 'Year (every month plotted; labels sit at January)' : 'Month', color: NAVY, font: { size: narrow() ? 13 : 14, weight: 700 } },
          ticks: { autoSkip: false, maxRotation: 0, minRotation: 0, color: '#334155', font: { size: narrow() ? 12 : 14 }, callback: (_: unknown, i: number) => labelFor(i) } },
        y: { beginAtZero: true, grid: { color: (ctx: any) => ctx.tick.value === 0 ? '#334155' : GRID, lineWidth: (ctx: any) => ctx.tick.value === 0 ? 2 : 1 }, border: { display: true, color: '#334155', width: 1.5 },
          title: { display: true, text: MEASURES[measure].axis(measure === 'margin' ? '%' : unit), color: NAVY, font: { size: narrow() ? 13 : 14, weight: 700 } },
          ticks: { color: '#334155', maxTicksLimit: narrow() ? 5 : 6, font: { size: narrow() ? 12 : 14 }, callback: (v: number | string) => measure === 'margin' ? `${Number(v)}%` : Number(v) === 0 ? '₱0' : `₱${Number((Number(v) / divisor).toFixed(1))}${tickSuffix}` } },
      },
    }
    if (yearly()) options.scales.x.title.text = 'Year · partial years contain recorded months only'
    if (yearly()) {
      const step = Math.max(1, Math.ceil(months.length / (narrow() ? 4 : 12)))
      options.scales.x.ticks.autoSkip = false
      options.scales.x.ticks.callback = (_: unknown, i: number) => i === months.length - 1 || i % step === 0 && months.length - 1 - i >= step ? labelFor(i) : ''
    }
    chart?.destroy()
    chart = new Chart($('#ovmChart', box) as HTMLCanvasElement, { type: 'bar', data: { labels, datasets }, options, plugins: [peakPlugin, layoutPlugin] })
    renderTable(values, priors, unit, contractVals, stated)
    buildHits(values, priors, estimates)
  }
  const renderTable = (values: Array<number | null>, priors: Array<number | null>, unit: string, contractVals: number[] | null = null, stated: Array<number | null> | null = null) => {
    const months = plotRows(), hasPrior = priors.some(v => v != null)
    const rows = months.map((m, i) => {
      const v = values[i], p = priors[i]
      const change = v != null && p != null ? (measure === 'margin' ? `${v - p >= 0 ? '+' : '−'}${Math.abs(v - p).toFixed(1)} pts` : p !== 0 ? `${v - p >= 0 ? '+' : '−'}${Math.abs((v - p) / Math.abs(p) * 100).toFixed(1)}%` : '–') : '–'
      const shown = (x: number | null) => x == null ? 'No record' : measure === 'margin' ? `${x.toFixed(2)}%` : exact(x)
      return `<tr><th scope="row">${pointLabel(m)}${m.open ? ' <small>(open month)</small>' : ''}</th><td>${shown(v)}</td>${hasPrior ? `<td>${shown(p)}</td><td class="${v != null && p != null ? (v - p >= 0 ? 'up' : 'down') : ''}">${change}</td>` : ''}${contractVals ? `<td>${contractVals[i] ? exact(contractVals[i]) : '–'}</td><td>${v == null && !contractVals[i] ? 'No record' : exact((v ?? 0) + contractVals[i])}</td>` : ''}${stated ? `<td>${stated[i] == null ? '–' : exact(stated[i]!)}</td>` : ''}</tr>`
    }).join('')
    $('#ovmTable', box!)!.innerHTML = `<thead><tr><th scope="col">${yearly() ? 'Year' : 'Month'}</th><th scope="col">${MEASURES[measure].label}</th>${hasPrior ? '<th scope="col">Same month last year</th><th scope="col">Change</th>' : ''}${contractVals ? '<th scope="col">Contract sales (totals only)</th><th scope="col">Itemized + contracts</th>' : ''}${stated ? '<th scope="col">Company-stated (unverified)</th>' : ''}</tr></thead><tbody>${rows}</tbody><caption class="ovm-cap">${MEASURES[measure].label}, ${measure === 'margin' ? '%' : unit}. ${yearly() ? 'Years' : 'Months'} without records read “No record”.${contractVals ? ' Contract sales are client-approved totals by recorded date (decision 073).' : ''}</caption>`
  }
  /* keyboard- and hover-reachable month layer over the plot */
  const buildHits = (values: Array<number | null>, priors: Array<number | null>, estimates: Array<number | null>) => {
    const layer = $('#ovmHits', box!)!, months = plotRows()
    layer.replaceChildren(...months.map((m, i) => {
      const b = h('button', { type: 'button', class: 'ovm-hit', tabindex: i === hitIndex ? '0' : '-1', 'aria-label': `${pointLabel(m)}: ${fmt(values[i], measure, 2)}${estimates[i] != null ? ` (illustrative gap estimate: ${fmt(estimates[i], measure, 2)}; excluded from totals)` : ''}${priors[i] != null || m.priorPeriod ? `; ${m.priorPeriod ? monthYear(m.priorPeriod) : 'prior year'}: ${fmt(priors[i], measure, 2)}` : ''}${m.open ? '. Open month, not yet complete' : ''}` })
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


  return {
    element: box,
    render(next: PerformancePayload) {
      if (next.interval !== data.interval) hitIndex = 0
      data = next
      hitIndex = Math.min(hitIndex, Math.max(0, plotRows().length - 1))
      renderChart()
    },
    destroy() { chart?.destroy(); chart = null; box.remove() },
  }
}
