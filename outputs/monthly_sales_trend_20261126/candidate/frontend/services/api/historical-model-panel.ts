import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {esc, onPageOpen, PANEL_CSS, peso} from './panel-kit'

type Point = {period: string; origin_period: string; actual: number; reference: number; prediction: number}
type Contribution = {label: string; contribution_php: number}
type Method = {id: string; name: string; wape_pct: number; bias_pct: number; mae_php: number; development_wape_pct: number; selection: string; role: string; source_path: string;
  guard: null | {passes: boolean; paired_difference_90_pct_interval_php: number[]; bias_guard: boolean; paired_guard: boolean; both_halves_guard: boolean}; points: Point[]}
export type HistoricalReview = {
  schema_version: string; status: string; forecast_approved: boolean; activation_allowed: boolean; procurement_approved: boolean; new_models_fitted: number;
  source: {dataset_id: string; fact_version: number; latest_month: string}; sources: {path: string; sha256: string}[];
  scope: {target: string; start: string; end: string; cases: number; lead_months: number; definition: string};
  availability: {october_2026: string; reported_date: string; new_accepted_months: number}; overall_development_choice: string;
  methods: Method[]; adaptation_grid: {id: string; family: string; family_selected: boolean; development_wape_pct: number; wape_pct: number; bias_pct: number; n: number}[];
  diagnosis: {reference_wape_pct: number; reference_bias_pct: number; top_five_absolute_error_share_pct: number; source_path: string;
    misses: {period: string; actual_php: number; reference_php: number; underforecast_php: number; share_of_absolute_error_pct: number; buyer_contributions: Contribution[]; product_contributions: Contribution[]; leading_day: string; leading_day_share_pct: number; routine_lines: number; unreviewed_lines: number}[]};
  limitations: string[]; binding: {table: string; version: number; payload_sha256: string; current_gold_reconciled: boolean}
}
const ids = ['mean_6', 'recent_weighted_6', 'ses_0.2', 'bias_mean6_6', 'local_ridge_100', 'sarima', 'theta', 'sarimax', 'seasonal_naive']
const finite = (n: unknown) => typeof n === 'number' && Number.isFinite(n)
export function validHistoricalReview(v: HistoricalReview) {
  return v?.schema_version === 'historical_model_closeout_v1' && v.status === 'exploratory_historical_review'
    && v.forecast_approved === false && v.activation_allowed === false && v.procurement_approved === false && v.new_models_fitted === 0
    && v.binding?.current_gold_reconciled === true && v.binding.version === 0
    && [v.source?.dataset_id, v.binding.payload_sha256].every(x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x))
    && v.scope?.start === '2024-01' && v.scope.end === '2026-09' && v.scope.cases === 33 && v.scope.lead_months === 1
    && v.availability?.october_2026 === 'unavailable_user_report' && v.availability.new_accepted_months === 0
    && v.overall_development_choice === 'recent_weighted_6' && v.source.latest_month === '2026-09' && v.source.fact_version === 0
    && Array.isArray(v.methods) && v.methods.length === ids.length && ids.every((id, i) => v.methods[i].id === id)
    && v.methods.every(m => [m.wape_pct, m.bias_pct, m.mae_php, m.development_wape_pct].every(finite)
      && m.role === (m.id === 'mean_6' ? 'reference' : 'research_only') && Array.isArray(m.points) && m.points.length === 33
      && m.points.every((r, i) => r.period === `${2024 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}` && [r.actual, r.reference, r.prediction].every(finite))
      && (['mean_6', 'seasonal_naive'].includes(m.id) || m.guard?.passes === false && m.guard.paired_difference_90_pct_interval_php.length === 2 && m.guard.paired_difference_90_pct_interval_php.every(finite)))
    && v.adaptation_grid?.length === 10 && v.adaptation_grid.every(r => r.n === 33 && [r.wape_pct, r.bias_pct, r.development_wape_pct].every(finite))
    && v.diagnosis?.misses.length === 5 && finite(v.diagnosis.top_five_absolute_error_share_pct)
    && v.diagnosis.misses.every(m => [m.actual_php, m.reference_php, m.underforecast_php, m.share_of_absolute_error_pct, m.leading_day_share_pct].every(finite)
      && [m.buyer_contributions, m.product_contributions].every(rows => Array.isArray(rows) && rows.length > 0 && rows.every(r => finite(r.contribution_php) && typeof r.label === 'string')))
    && Array.isArray(v.sources) && v.sources.length > 0 && v.sources.every(s => typeof s.path === 'string' && /^[a-f0-9]{64}$/.test(s.sha256))
    && Array.isArray(v.limitations) && v.limitations.length >= 6
}
type ExportKind = 'models' | 'monthly' | 'misses' | 'contributions' | 'settings'
export function historicalReviewCsv(v: HistoricalReview, kind: ExportKind, methodId = 'mean_6') {
  if (!validHistoricalReview(v)) throw new Error('Invalid historical review export')
  let rows: (string | number | boolean)[][]
  if (kind === 'models') rows = [['method_id', 'method', 'wape_pct', 'bias_pct', 'development_wape_pct', 'role', 'selection', 'full_guard', 'paired_low_php', 'paired_high_php', 'source_path'],
    ...v.methods.map(m => [m.id, m.name, m.wape_pct, m.bias_pct, m.development_wape_pct, m.role, m.selection,
      m.id === 'mean_6' ? 'reference' : m.guard ? String(m.guard.passes) : 'benchmark_lost', m.guard?.paired_difference_90_pct_interval_php[0] ?? '', m.guard?.paired_difference_90_pct_interval_php[1] ?? '', m.source_path])]
  else if (kind === 'monthly') {
    const m = v.methods.find(m => m.id === methodId)
    if (!m) throw new Error('Unknown historical method')
    rows = [['method_id', 'target_month', 'origin_month', 'lead_months', 'actual_php', 'mean_6_php', 'prediction_php', 'prediction_minus_actual_php', 'absolute_error_php', 'source_path'],
      ...m.points.map(r => [m.id, r.period, r.origin_period, 1, r.actual, r.reference, r.prediction, r.prediction - r.actual, Math.abs(r.prediction - r.actual), m.source_path])]
  } else if (kind === 'misses') rows = [['month', 'actual_php', 'mean_6_php', 'underforecast_php', 'share_of_all_absolute_error_pct', 'leading_day', 'leading_day_share_pct', 'routine_lines', 'unreviewed_lines'],
    ...v.diagnosis.misses.map(m => [m.period, m.actual_php, m.reference_php, m.underforecast_php, m.share_of_absolute_error_pct, m.leading_day, m.leading_day_share_pct, m.routine_lines, m.unreviewed_lines])]
  else if (kind === 'contributions') rows = [['month', 'dimension', 'recorded_label', 'signed_contribution_to_underforecast_php'], ...v.diagnosis.misses.flatMap(m =>
    (['buyer', 'product'] as const).flatMap(dim => (dim === 'buyer' ? m.buyer_contributions : m.product_contributions).map(c => [m.period, dim, c.label, c.contribution_php])))]
  else if (kind === 'settings') rows = [['configuration', 'family', 'family_selected', 'development_wape_pct', 'assessment_wape_pct', 'bias_pct'],
    ...v.adaptation_grid.map(r => [r.id, r.family, r.family_selected, r.development_wape_pct, r.wape_pct, r.bias_pct])]
  else throw new Error('Unknown historical export')
  const metadata = [v.source.dataset_id, v.source.fact_version, v.binding.payload_sha256, v.scope.target, 'previously_inspected_history', false, false, v.availability.october_2026,
    v.sources.map(s => `${s.path}:${s.sha256}`).join(' | ')]
  return rows.map((r, i) => [...r, ...(i === 0 ? ['dataset_id', 'fact_version', 'payload_sha256', 'target', 'evidence_status', 'activation_allowed', 'procurement_approved', 'october_2026', 'source_hashes'] : metadata)])
}

export function installHistoricalModelPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-forecast'), anchor = host?.querySelector<HTMLElement>('[data-forecast-validation]')
  if (!host || !anchor) return () => {}
  const panel = document.createElement('section')
  panel.id = 'historicalModelReview'; panel.className = 'chart-card historical-review'; panel.setAttribute('aria-label', 'Historical model comparison and largest misses')
  panel.innerHTML = `<style>${PANEL_CSS('historicalModelReview')}#historicalModelReview{overflow-wrap:anywhere;min-width:0}
    #historicalModelReview .hm-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin:12px 0}#historicalModelReview label{font-size:12px;font-weight:600;max-width:100%}
    #historicalModelReview select{display:block;width:100%}#historicalModelReview .hm-chart{height:390px;position:relative;min-width:0}#historicalModelReview .pk-scroll{max-height:380px}
    @media(max-width:600px){#historicalModelReview label{width:100%}#historicalModelReview .pk-cards{grid-template-columns:1fr}}</style>
    <h2 class="chart-title">Historical forecast comparison</h2><p id="hmStatus" role="status">Open Forecast to load historical results.</p>
    <button type="button" class="btn btn-secondary" id="hmReload">Reload comparison</button>
    <div id="hmBody" hidden><p id="hmFinding" class="pk-lead"></p><div class="pk-cards" id="hmMetrics"></div>
      <div class="hm-chart"><canvas id="hmChart" role="img" aria-label="Historical WAPE for nine methods; exact values in Details"></canvas></div>
      <p class="pk-lead">Previously inspected history · October sales unavailable · Research candidates; mean_6 remains the reference.</p>
      <details id="hmDetails"><summary>Exact comparisons, largest misses and source</summary>
        <p id="hmScope" class="pk-lead"></p><p id="hmSelection" class="pk-lead"></p>
        <button type="button" class="btn btn-secondary" data-hm-export="models">Export model comparison CSV</button>
        <div class="pk-scroll" tabindex="0" role="region" aria-label="Historical model comparison values"><table id="hmModels"></table></div>
        <h3>Why Ridge remains a candidate</h3><p id="hmGuard" class="pk-lead"></p>
        <h3>Monthly forecast errors</h3><div class="hm-controls"><label>Forecast method<select id="hmMethod" disabled></select></label><button type="button" class="btn btn-secondary" data-hm-export="monthly">Export monthly errors CSV</button></div>
        <div class="pk-scroll" tabindex="0" role="region" aria-label="Selected method monthly errors"><table id="hmMonthly"></table></div>
        <h3>Five largest mean_6 misses</h3><p id="hmDiagnosis" class="pk-lead"></p>
        <button type="button" class="btn btn-secondary" data-hm-export="misses">Export largest misses CSV</button>
        <div class="pk-scroll" tabindex="0" role="region" aria-label="Five largest routine forecast misses"><table id="hmMisses"></table></div>
        <div class="hm-controls"><label>Miss month<select id="hmMonth" disabled></select></label><label>Contribution by<select id="hmDimension"><option value="buyer">Recorded buyer label</option><option value="product">Recorded product label</option></select></label><button type="button" class="btn btn-secondary" data-hm-export="contributions">Export all contributions CSV</button></div>
        <div class="pk-scroll" tabindex="0" role="region" aria-label="Signed contributions to selected forecast miss"><table id="hmContributions"></table></div>
        <p class="pk-lead">Contributions sum to actual minus mean_6. Negative values offset the miss. These are recorded labels, not verified accounts or causes. Product labels include a net remainder.</p>
        <h3>All adaptation settings</h3><button type="button" class="btn btn-secondary" data-hm-export="settings">Export all settings CSV</button>
        <div class="pk-scroll" tabindex="0" role="region" aria-label="All nine tested adaptation settings and reference"><table id="hmSettings"></table></div>
        <p id="hmLimits" class="pk-lead"></p><p id="hmSource" class="pk-lead"></p>
      </details></div>`
  anchor.before(panel)
  const el = <T extends HTMLElement>(id: string) => panel.querySelector<T>('#hm' + id)!
  const method = el<HTMLSelectElement>('Method'), month = el<HTMLSelectElement>('Month'), dimension = el<HTMLSelectElement>('Dimension'), reload = el<HTMLButtonElement>('Reload')
  let data: HistoricalReview | null = null, chart: Chart | null = null, loaded = false, disposed = false, sequence = 0, controller: AbortController | null = null
  const table = (id: string, columns: string[], rows: (string | number)[][]) => {
    const target = el<HTMLTableElement>(id); target.replaceChildren()
    const header = target.createTHead().insertRow()
    columns.forEach(c => {const th = document.createElement('th'); th.scope = 'col'; th.textContent = c; header.append(th)})
    const body = target.createTBody(); rows.forEach(row => {const tr = body.insertRow(); row.forEach(v => {tr.insertCell().textContent = String(v)})})
  }
  const renderMonthly = () => {if (!data) return; const selected = data.methods.find(m => m.id === method.value)!
    table('Monthly', ['Month', 'Actual PHP', 'mean_6 PHP', 'Prediction PHP', 'Prediction − actual PHP'], selected.points.map(p => [p.period, peso(p.actual), peso(p.reference), peso(p.prediction), peso(p.prediction - p.actual)]))}
  const renderContributions = () => {if (!data) return; const miss = data.diagnosis.misses.find(m => m.period === month.value)!
    table('Contributions', ['Recorded label', 'Signed contribution PHP'], (dimension.value === 'buyer' ? miss.buyer_contributions : miss.product_contributions).map(c => [c.label, peso(c.contribution_php)]))}
  const clear = () => {data = null; chart?.destroy(); chart = null; el('Body').hidden = true; method.replaceChildren(); month.replaceChildren(); method.disabled = month.disabled = true
    for (const id of ['Finding', 'Metrics', 'Scope', 'Selection', 'Models', 'Guard', 'Monthly', 'Diagnosis', 'Misses', 'Contributions', 'Settings', 'Limits', 'Source']) el(id).replaceChildren()}
  const render = () => {
    if (!data) return
    const v = data, ref = v.methods[0], ridge = v.methods.find(m => m.id === 'local_ridge_100')!
    el('Status').textContent = `Historical research · ${v.scope.start}–${v.scope.end} · Gold controls verified`
    el('Finding').textContent = `Ridge scored ${ridge.wape_pct.toFixed(2)}% WAPE versus ${ref.wape_pct.toFixed(2)}% for mean_6, but failed replacement checks. Five misses explain ${v.diagnosis.top_five_absolute_error_share_pct.toFixed(2)}% of reference error.`
    el('Metrics').innerHTML = [[ 'Reference WAPE', ref.wape_pct.toFixed(2) + '%' ], ['Ridge WAPE', ridge.wape_pct.toFixed(2) + '%'], ['Historical difference', (ref.wape_pct - ridge.wape_pct).toFixed(2) + ' pp']].map(([label, value]) => `<div class="pk-card"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')
    el('Scope').textContent = `${v.scope.target}; ${v.scope.cases} identical one-month targets. ${v.scope.definition} Bias is prediction minus actual, divided by total absolute actual sales.`
    el('Selection').textContent = 'Settings were chosen using 2022–2023 development WAPE. Recent-weighted mean was the overall development choice. Ridge was selected only within its family; assessment scores do not change that selection.'
    table('Models', ['Method', 'WAPE %', 'Bias %', 'Development WAPE %', 'Role'], v.methods.map(m => [m.name, m.wape_pct.toFixed(4), m.bias_pct.toFixed(4), m.development_wape_pct.toFixed(4), m.id === 'mean_6' ? 'Reference' : 'Research only']))
    const interval = ridge.guard!.paired_difference_90_pct_interval_php
    el('Guard').textContent = `Ridge bias is ${ridge.bias_pct.toFixed(2)}%. Its 90% paired absolute-error difference interval is ${peso(interval[0])} to ${peso(interval[1])} per month, crossing zero. Bias, paired-error and both-halves checks fail. The ${(ref.wape_pct - ridge.wape_pct).toFixed(2)}-point historical reduction does not establish better future accuracy.`
    method.replaceChildren(...v.methods.map(m => new Option(m.name, m.id))); method.value = 'mean_6'; method.disabled = false; renderMonthly()
    el('Diagnosis').textContent = `Five months contribute ${v.diagnosis.top_five_absolute_error_share_pct.toFixed(2)}% of mean_6 absolute error. Government and Hospital increases dominate the signed underforecasts; other labels supply offsets. Genuine peaks remain scored.`
    table('Misses', ['Month', 'Actual PHP', 'mean_6 PHP', 'Underforecast PHP', 'Error share %', 'Leading day', 'Day sales share %', 'Unreviewed / lines'], v.diagnosis.misses.map(m => [m.period, peso(m.actual_php), peso(m.reference_php), peso(m.underforecast_php), m.share_of_absolute_error_pct.toFixed(2), m.leading_day, m.leading_day_share_pct.toFixed(2), `${m.unreviewed_lines} / ${m.routine_lines}`]))
    month.replaceChildren(...v.diagnosis.misses.map(m => new Option(m.period, m.period))); month.disabled = false; renderContributions()
    table('Settings', ['Setting', 'Family choice', 'Development WAPE %', 'Assessment WAPE %', 'Bias %'], v.adaptation_grid.map(r => [r.id, r.family_selected ? 'Yes' : 'No', r.development_wape_pct.toFixed(4), r.wape_pct.toFixed(4), r.bias_pct.toFixed(4)]))
    el('Limits').textContent = v.limitations.join(' ')
    el('Source').textContent = `Dataset ${v.source.dataset_id}; fact v${v.source.fact_version}. ${v.binding.table} v0; payload ${v.binding.payload_sha256}. ` + v.sources.map(s => `${s.path} · ${s.sha256}`).join(' | ')
    el('Body').hidden = false
    chart = new Chart(el<HTMLCanvasElement>('Chart'), {type: 'bar', data: {labels: v.methods.map(m => m.name), datasets: [{label: 'Historical WAPE (%) · lower is better', data: v.methods.map(m => m.wape_pct), backgroundColor: v.methods.map(m => m.id === 'mean_6' ? '#27628a' : '#879aa9')}]},
      options: {indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {display: false}}, scales: {x: {beginAtZero: true, title: {display: true, text: 'WAPE (%)'}}, y: {ticks: {font: {size: 10}}}}}})
  }
  const load = async () => {
    const request = ++sequence; controller?.abort(); controller = new AbortController(); clear(); reload.disabled = true
    el('Status').textContent = 'Loading historical comparison and checking Gold controls…'
    try {const v = await getJson<HistoricalReview>('/api/sales/historical-model-review', {signal: controller.signal})
      if (disposed || request !== sequence) return
      if (!validHistoricalReview(v)) throw new Error('Invalid historical review')
      data = v; render(); loaded = true
    } catch {if (!disposed && request === sequence) {loaded = false; clear(); el('Status').textContent = 'Historical comparison unavailable. Evidence or Gold controls could not be verified. No substitute results were used.'}}
    finally {if (!disposed && request === sequence) reload.disabled = false}
  }
  const exportCsv = (event: Event) => {
    const kind = (event.target as HTMLElement).closest<HTMLElement>('[data-hm-export]')?.dataset.hmExport as ExportKind | undefined
    if (!data || !kind) return
    const rows = historicalReviewCsv(data, kind, method.value), csv = rows.map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'})), link = document.createElement('a')
    link.href = url; link.download = `historical-${kind}-${kind === 'monthly' ? method.value : '2024-2026'}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  reload.addEventListener('click', load); method.addEventListener('change', renderMonthly); month.addEventListener('change', renderContributions); dimension.addEventListener('change', renderContributions); panel.addEventListener('click', exportCsv)
  const off = onPageOpen(root, host, 'forecast', () => {if (!loaded && !reload.disabled) void load()})
  return () => {disposed = true; ++sequence; controller?.abort(); chart?.destroy(); off(); panel.remove()}
}
