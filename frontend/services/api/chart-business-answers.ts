import type {Chart, Plugin} from 'chart.js'

/** Presentation contracts only. Never changes a dataset, metric, model or approval. */
type Contract = {question: string; limit: string; use: string}
const sales: Contract = {question:'How do recorded sales compare across the displayed periods?', limit:'Recorded sales are not complete demand or verified stock availability. Gaps are unknown.', use:'Use the change to choose periods for commercial review.'}
const product: Contract = {question:'Which product labels contribute most to the displayed sales?', limit:'Source labels are not verified SKUs or comparable medicine units. Display limits may exclude other labels.', use:'Prioritize commercial review of the leading labels; verify stock and units separately.'}
const forecast: Contract = {question:'What sales estimates are available, and how do they compare with recorded history?', limit:'Candidate or retrospective estimates retain their source status. mean_6 remains the reference; past errors do not guarantee future accuracy.', use:'Review the dated range and validation evidence before using it for planning.'}
const weather: Contract = {question:'When were the displayed disease or weather signals highest?', limit:'Historical observations and provider proxies inform planning. They do not cause or drive the sales forecast.', use:'Review seasonal readiness with the stated geography and source vintage.'}
const contracts: Record<string, Contract> = {}
const add = (ids: string, base: Contract, question = base.question, limit = base.limit) => {
  for (const id of ids.split(' ')) contracts[id] = {...base, question, limit}
}
add('overviewBaselineChart revenueDetailChart salesMonthlyChart ovmChart overview-descriptive-chart so1MonthlyChart salesTrendChart', sales)
add('overviewMarginChart marginChart', sales, 'How has gross margin changed on sales with matching cost evidence?', 'Gross margin uses eligible profit and its matching sales basis; operating expenses are excluded. Missing or nonpositive bases do not supply a rate.')
add('overviewMonthAverageChart seasonalityChart', sales, 'Which calendar months have the highest average recorded sales?', 'Means exclude missing months and estimates. Unequal samples and partial months can affect the ranking; this does not establish recurring seasonality.')
add('overviewCoverageChart overview-prescriptive-chart', sales, 'How much of the selected sales history has recorded months?', 'A recorded month can contain zero or negative sales. Month presence does not prove complete reporting within that month.')
add('growthChart salesMovementChart overview-diagnostic-chart', sales, 'Where are the largest recorded sales increases and decreases?', 'Compare only the chart’s eligible periods. Missing months and unequal coverage cannot establish growth; contribution is not causation.')
add('productBarChart aiChart caAreaChart topProductsChart productChart', product)
add('productAbcDonutChart productAbcShareChart abcChart', product, 'How concentrated are positive sales across ABC groups?', 'ABC uses positive-sales contribution before the displayed Top-N filter. Product-name share is a separate denominator; signed adjustments remain in net sales.')
add('segChart', product, 'How is recorded medicine sales value split across planning readings?', 'Derived planning readings are descriptive groupings, not approved SKU demand or purchasing instructions.')
add('acChart territoryChart areaChart deliveryAreaChart', sales, 'How do delivery areas compare within the displayed periods?', 'Delivery labels require mapping evidence. Compare common or matched months; missing areas are not zero-sales areas.')
add('dcChart mdChart', sales, 'Which recorded contributions account for the displayed sales or margin change?', 'Decompositions localize arithmetic contributions, not verified business causes. Margin changes are percentage points on matching eligible sales.')
add('forecastChart overviewForecastChart qrChart fgChart currentResearchChart rollingResearchChart meChart sarimaChart seasonalChart regPredictionChart unitResearchChart', forecast)
add('forecastAccuracyChart forecastGapDriversChart hmChart meComparison', forecast, 'Where were historical forecast errors largest?', 'Use the stated held-out dates, actual leads, method and scored population. Lower error is better only on comparable tests; no model activation is implied.')
add('ewRainChart ewChart ewLeptoChart dsChart regContextSales regContextSignal0 regContextSignal1', weather)
add('regCoefficientChart', weather, 'What associations were estimated in the historical research?', 'Coefficient sign or size is not a causal effect. Reviewed joins, uncertainty, units and issue-time evidence are required.')
add('so1TrendChart stlChart stlTrendChart stlSeasonalChart stlResidualChart', sales, 'What fitted historical pattern remains after separating the components?', 'A fitted historical component is derived, not an observation or future forecast. Missing periods and fit coverage limit interpretation.')
add('so1DailyChart', sales, 'How sensitive is the historical pattern to missing-day assumptions?', 'Assumed zeros and missed-sales stress are scenarios, not recovered sales observations.')
add('regionalChart sectorRevenueChart', sales, 'Which mapped regions contribute the displayed recorded sales?', 'Mapped delivery areas only; unresolved sales and unequal periods limit comparisons. Region totals do not measure disease risk.')
add('sectorBuyerChart', sales, 'Which buyer groups contribute the displayed sales?', 'Buyer classification is derived from source labels; it does not verify accounts or delivery geography.')
add('sectorParetoChart', sales, 'How concentrated are sales across mapped regions?', 'The cumulative percentage uses mapped regional sales only. Check signed amounts and the supported denominator.')
add('regionalStlChart', sales, 'How do fitted trend, seasonal and residual components differ?', 'Derived historical components have a fixed qualifying scope. They are not forecasts or evidence of a disease effect.')
add('quantityTrendChart', product, 'How have recorded quantities changed within the reviewed unit scope?', 'Counts retain their source presentation. Do not sum incompatible packs or interpret labels as verified SKU demand.')
add('outcomesChart', forecast, 'How did the selected research method perform in the stated historical test?', 'Retrospective research with original verdicts retained. Check matched test cases and units; no operational model activation.')
add('abcChart', product, 'How many source product names belong to each ABC class?', 'These are label counts, not medicine units. ABC classification uses positive sales and does not establish stock requirements.')
add('paretoCurveChart', product, 'How quickly do ranked labels accumulate the selected population’s positive sales?', 'The full selected-population denominator is retained. A smaller displayed cohort may stop below a reference threshold; 80% and 95% are ABC references, not service targets.')

export const chartQuestionContracts = contracts
const label = (value: unknown): string => Array.isArray(value) ? value.map(String).join(' ') : String(value ?? '')
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const text = (node: Element | null) => node?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
function unitFor(chart: Chart, dataset: Record<string, any>) {
  const horizontal = chart.options.indexAxis === 'y'
  const axis = dataset[horizontal ? 'xAxisID' : 'yAxisID'] ?? (horizontal ? 'x' : 'y')
  const title = label((chart.options.scales as any)?.[axis]?.title?.text)
  const basis = `${title} ${dataset.label ?? ''}`
  if (/₱|PHP|peso/i.test(title)) return 'PHP'
  if (/₱|PHP|peso|sales|revenue|profit/i.test(basis) && !/share|%|margin|growth|error|WAPE/i.test(basis)) return 'PHP'
  if (/%|percent|WAPE|MAPE|share|coverage rate/i.test(basis)) return '%'
  if (/points|\bpts\b/i.test(basis)) return 'percentage points'
  if (/100.?000|100k/i.test(basis)) return 'cases per 100,000 people'
  if (/\bmm\b|rainfall/i.test(basis)) return 'mm'
  if (/ampoule/i.test(basis)) return 'recorded ampoules'
  if (/cases/i.test(basis)) return 'reported cases'
  if (/months/i.test(basis)) return 'months'
  if (/product names|label counts/i.test(basis)) return 'product names'
  if (/index|indicator|coefficient/i.test(basis)) return 'index / coefficient (see axis)'
  // A missing unit must remain explicit rather than being guessed from a number.
  return title || 'unit not specified by this series'
}
function amount(value: number, unit: string) {
  const n = new Intl.NumberFormat('en-PH', {maximumFractionDigits:2}).format(value)
  return unit === 'PHP' ? `₱${n}` : unit === '%' ? `${n}%` : `${n} ${unit}`
}
function contractFor(chart: Chart): Contract {
  const id = chart.canvas.id
  if (contracts[id]) return contracts[id]
  if (id.startsWith('historicalChart-')) return id.includes('sales') ? {...sales, question:'What recorded sales are available for this historical pilot?'} : weather
  if (chart.canvas.hasAttribute('data-tournament-chart')) return forecast
  const name = chart.canvas.getAttribute('aria-label') || 'this comparison'
  return {question:`What are the displayed values for ${name.replace(/[.;].*$/, '')}?`, limit:'Interpret only the displayed series, units and source scope. Missing evidence is unavailable, not zero.', use:'Check the source-specific evidence and limitations before making a decision.'}
}

const nodes = new WeakMap<Chart, HTMLElement>()
/** Rebuilt by Chart.js after every data/control update, including legend visibility. */
function render(chart: Chart) {
  const canvas = chart.canvas
  if (!canvas?.isConnected || !canvas.closest('.medshield-root')) return
  // Renderers that already present exact KPI cards, tables, and interpretation
  // directly alongside their charts opt out of the generic auto-summary block.
  if (
    ['ovmChart', 'salesMonthlyChart', 'qrChart', 'forecastChart', 'meComparison', 'forecastAccuracyChart', 'forecastGapDriversChart', 'prophetLineCanvas', 'prophetBarCanvas', 'so4ExpiryCanvas', 'so4ValueCanvas', 'so4EoqCanvas'].includes(canvas.id)
    || canvas.hasAttribute('data-no-business-answer')
  ) return
  const contract = contractFor(chart)
  const labels = (chart.data.labels ?? []).map(label)
  const series = chart.data.datasets.flatMap((d, i) => {
    // Decorative halo and interval edges are not independent business findings.
    if (!chart.isDatasetVisible(i) || /halo|lower|upper|bound/i.test(d.label ?? '')) return []
    const unit = unitFor(chart, d)
    const ranges = d.data.flatMap((v,j) => Array.isArray(v) && v.length===2 && v.every(finite) ? [{at:labels[j] || `Point ${j+1}`,low:v[0] as number,high:v[1] as number}] : [])
    const points = d.data.map((v, j) => ({value: v, at: labels[j] || `Point ${j + 1}`})).filter((p): p is {value:number; at:string} => finite(p.value))
    return [{name:d.label || 'Displayed series', unit, points, ranges, raw:d.data, missing:d.data.length - points.length - ranges.length}]
  })
  const lines = series.map(s => {
    if (s.ranges.length) { const r=s.ranges.at(-1)!; return `${s.name}: ${r.at} range ${amount(r.low,s.unit)} to ${amount(r.high,s.unit)}. ${s.missing ? s.missing+' unavailable points.':''}` }
    if (!s.points.length) return `${s.name}: unavailable; no numeric observations supplied.`
    const high = s.points.reduce((a,b) => b.value > a.value ? b : a)
    const low = s.points.reduce((a,b) => b.value < a.value ? b : a)
    const last=s.points.at(-1)!
    const dated=labels.length>0 && labels.every(v=>/\d{4}|^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(v))
    return `${s.name}: ${dated ? `latest supplied ${amount(last.value,s.unit)} (${last.at}); `:''}highest ${amount(high.value,s.unit)} (${high.at})${high.value !== low.value ? `; lowest ${amount(low.value,s.unit)} (${low.at})` : '; all displayed values equal'}.${s.missing ? ` ${s.missing} unavailable point(s); see the source table.` : ''}`
  })
  let node = nodes.get(chart)
  if (!node || !node.isConnected) {
    node = document.createElement('section')
    node.className = 'chart-business-answer'
    node.dataset.summaryKeep = ''
    node.id = `${canvas.id || 'chart-' + chart.id}BusinessAnswer`
    node.innerHTML = '<h4></h4><p class="cba-finding"></p><p class="cba-scope"></p><p class="cba-limit"></p><p class="cba-use"></p><details><summary>Read exact chart values</summary><div class="cba-values" tabindex="0"><table></table></div></details>'
    // Outside the fixed-height canvas wrapper, inside its owning result card.
    const wrap = canvas.parentElement!
    wrap.after(node)
    nodes.set(chart,node)
    const described = canvas.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []
    if (!described.includes(node.id)) canvas.setAttribute('aria-describedby',[...described,node.id].join(' '))
  }
  node.querySelector('h4')!.textContent = contract.question
  node.querySelector('.cba-finding')!.textContent = `Business Answer · ${lines.join(' ') || 'Unavailable: the chart has no visible numeric series.'}`
  const card = node.closest('.chart-card,[data-runtime-panel],.ovm-chartcard')
  const subtitle = card?.querySelector('.chart-subtitle,.forecast-card-sub,[id$="Period"],[id$="Sub"]') ?? null
  const controls = card ? [...card.querySelectorAll<HTMLSelectElement>('select')].map(s => text(s.selectedOptions[0])).filter(Boolean).join(' · ') : ''
  const sharedScopeIds = ['productBarChart','abcChart','paretoCurveChart','productAbcDonutChart','productAbcShareChart','sectorRevenueChart','sectorBuyerChart','sectorParetoChart','overviewMonthAverageChart','overviewCoverageChart','overviewMarginChart','growthChart','marginChart','salesMovementChart']
  const sharedScope = sharedScopeIds.includes(canvas.id) ? text(canvas.closest('.medshield-root')?.querySelector('#dashboardFilterSummary') ?? null) : ''
  node.querySelector('.cba-scope')!.textContent = `Displayed scope · ${sharedScope ? sharedScope+' · ':''}${labels.length ? labels[0] + (labels.length > 1 ? ' – ' + labels.at(-1) : '') : 'No categories'}${text(subtitle) ? ' · ' + text(subtitle) : ''}${controls ? ' · ' + controls : ''}. Comparisons use only visible series; units are stated with each value.`
  node.querySelector('.cba-limit')!.textContent = contract.limit
  node.querySelector('.cba-use')!.textContent = contract.use
  const table = node.querySelector('table')!
  table.replaceChildren()
  const row = (cells:string[], header=false) => { const tr=document.createElement('tr'); for (const [i,v] of cells.entries()) {const c=document.createElement(header || i===0 ? 'th':'td'); c.textContent=v; if(c.tagName==='TH')c.setAttribute('scope',header?'col':'row');tr.append(c)} return tr }
  const head=document.createElement('thead'),body=document.createElement('tbody')
  head.append(row(['Series','Period / category','Value'],true))
  for (const s of series) for (const [i,v] of s.raw.entries()) {
    const range=s.ranges.find(r=>r.at===(labels[i] || `Point ${i+1}`))
    body.append(row([s.name,labels[i] || `Point ${i+1}`, finite(v) ? amount(v,s.unit) : range ? `${amount(range.low,s.unit)} to ${amount(range.high,s.unit)}` : 'Unavailable (not zero)']))
  }
  table.append(head,body)
}
export const chartBusinessAnswers: Plugin = {
  id:'medshieldBusinessAnswers',
  afterUpdate: chart => render(chart),
  afterDestroy: chart => { nodes.get(chart)?.remove(); nodes.delete(chart) },
}
