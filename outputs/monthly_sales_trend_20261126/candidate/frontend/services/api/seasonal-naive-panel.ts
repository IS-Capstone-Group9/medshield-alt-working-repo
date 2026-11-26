import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {esc, monthLabel, onPageOpen, PANEL_CSS, pesoShort} from './panel-kit'

type Stage = 'development' | 'retrospective'
type Metric = {n: number; expected: number; wape: number | null; mae: number | null; rmse: number | null; bias: number | null; normalized_bias: number | null}
export type SeasonalPoint = {period: string; origin_period: string; lag_period: string; stage: Stage; lead_months: number; actual: number | null;
  seasonal_naive: number | null; mean_6: number | null; common_case: boolean; missing_reason: string | null}
export type SeasonalComparison = {schema_version: string; status: string; forecast_approved: boolean; activation_allowed: boolean; procurement_approved: boolean;
  source: {dataset_id: string; fact_version: number; history_sha256: string; policy_sha256: string; current_gold_validated: boolean; calculation: string};
  points: SeasonalPoint[]; limitations: string[]; summaries: Record<Stage, {seasonal_naive: Metric; mean_6_common: Metric; mean_6_all: Metric;
    months_seasonal_better: number; common_cases: number; expected_cases: number; missing_actual_cases: number; missing_seasonal_cases: number; missing_reference_cases: number}>}
const money = (v: number | null) => v === null ? 'Unavailable' : '₱' + v.toLocaleString('en-PH', {minimumFractionDigits: 2, maximumFractionDigits: 2})
const pct = (v: number | null) => v === null ? 'Unavailable' : v.toFixed(1) + '%'
const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const index = (p: string) => Number(p.slice(0, 4)) * 12 + Number(p.slice(5, 7)) - 1
const period = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)

export function validSeasonalComparison(v: SeasonalComparison) {
  if (v?.schema_version !== 'seasonal_naive_comparison_v1' || v.status !== 'retrospective_benchmark_comparison'
    || v.forecast_approved !== false || v.activation_allowed !== false || v.procurement_approved !== false
    || v.source?.current_gold_validated !== true || v.source.calculation !== 'gateway_from_gold'
    || !Number.isSafeInteger(v.source.fact_version) || v.source.fact_version < 0
    || ![v.source.dataset_id, v.source.history_sha256, v.source.policy_sha256].every(x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x))
    || !Array.isArray(v.points) || v.points.length !== 57 || new Set(v.points.map(p => p.period)).size !== v.points.length
    || !Array.isArray(v.limitations) || !v.limitations.every(x => typeof x === 'string')) return false
  if (!v.points.every((p, i) => period(p.period) && index(p.period) === index('2022-01') + i
    && p.stage === (p.period < '2024-01' ? 'development' : 'retrospective')
    && period(p.origin_period) && period(p.lag_period) && index(p.period) - index(p.origin_period) === 1
    && index(p.period) - index(p.lag_period) === 12 && p.lead_months === 1 && ['development', 'retrospective'].includes(p.stage)
    && [p.actual, p.seasonal_naive, p.mean_6].every(x => x === null || finite(x))
    && p.common_case === [p.actual, p.seasonal_naive, p.mean_6].every(x => x !== null)
    && (p.common_case ? p.missing_reason === null : typeof p.missing_reason === 'string' && p.missing_reason.length > 0))) return false
  return (['development', 'retrospective'] as const).every(stage => {
    const rows = v.points.filter(p => p.stage === stage), s = v.summaries?.[stage]
    return s && s.expected_cases === rows.length && s.common_cases === rows.filter(p => p.common_case).length
      && s.seasonal_naive?.n === s.common_cases && s.mean_6_common?.n === s.common_cases
      && s.mean_6_all?.n === rows.filter(p => p.actual !== null && p.mean_6 !== null).length
      && [s.seasonal_naive, s.mean_6_common, s.mean_6_all].every(m => m.expected === rows.length
        && [m.mae, m.wape, m.rmse, m.bias, m.normalized_bias].every(x => x === null || finite(x)))
  })
}

export function seasonalCsvRecords(v: SeasonalComparison, stage: Stage) {
  if (!validSeasonalComparison(v) || !['development', 'retrospective'].includes(stage)) throw new Error('Invalid seasonal comparison export')
  return [['target_month', 'origin_month', 'same_month_last_year', 'stage', 'lead_months', 'actual_routine_php', 'seasonal_naive_php', 'mean_6_php', 'seasonal_signed_error_php', 'mean_6_signed_error_php', 'common_case', 'missing_reason', 'dataset_id', 'fact_version', 'history_sha256', 'policy_sha256', 'forecast_approved', 'activation_allowed', 'procurement_approved'],
    ...v.points.filter(p => p.stage === stage).map(p => [p.period, p.origin_period, p.lag_period, p.stage, p.lead_months, p.actual, p.seasonal_naive, p.mean_6,
      p.actual === null || p.seasonal_naive === null ? null : p.seasonal_naive - p.actual,
      p.actual === null || p.mean_6 === null ? null : p.mean_6 - p.actual, p.common_case, p.missing_reason,
      v.source.dataset_id, v.source.fact_version, v.source.history_sha256, v.source.policy_sha256, false, false, false])]
}

export function installSeasonalNaivePanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-forecast'), anchor = host?.querySelector<HTMLElement>('[data-forecast-validation]')
  if (!host || !anchor) return () => {}
  const panel = document.createElement('section')
  panel.id = 'seasonalComparison'; panel.className = 'chart-card seasonal-research'; panel.setAttribute('aria-label', 'Seasonal-naive routine-sales comparison')
  panel.innerHTML = `<style>${PANEL_CSS('seasonalComparison')}#seasonalComparison{overflow-wrap:anywhere}
    #seasonalComparison .sn-controls{display:flex;flex-wrap:wrap;align-items:end;gap:12px;margin:12px 0}
    #seasonalComparison label{font-weight:600;font-size:12px}#seasonalComparison select{display:block;margin-top:4px}
    #seasonalComparison .sn-chart{height:300px;position:relative;min-width:0;margin:18px 0}
    @media(max-width:600px){#seasonalComparison .sn-controls label{width:100%}#seasonalComparison .sn-chart{height:260px}}</style>
    <h2 class="chart-title">Does repeating last year help?</h2><p id="seasonalStatus" role="status">Open Forecast to load the comparison.</p>
    <div class="sn-controls"><label>Historical window<select id="seasonalStage" disabled><option value="retrospective">Jan 2024–Sep 2026 · Assessment</option><option value="development">Jan 2022–Dec 2023 · Development</option></select></label>
      <button type="button" id="seasonalReload" class="btn btn-secondary">Reload comparison</button><button type="button" id="seasonalExport" class="btn btn-secondary" disabled>Export comparison CSV</button></div>
    <div id="seasonalBody" hidden><p id="seasonalFinding" class="pk-lead"></p><div id="seasonalCards" class="pk-cards"></div>
      <h3>Monthly routine sales and predictions</h3><div class="sn-chart"><canvas id="seasonalChart" role="img" aria-label="Actual routine sales, seasonal naive and six-month mean predictions in pesos"></canvas></div>
      <p id="seasonalCaption" class="pk-lead"></p><p class="pk-lead">Retrospective research · Fixed all-buyer routine sales, independent of dashboard filters · No forecast activation or purchase approval.</p>
      <details id="seasonalDetails"><summary>Details, errors and source</summary><p id="seasonalMetrics" class="pk-lead"></p>
        <h3>Largest seasonal-naive misses</h3><p id="seasonalMisses" class="pk-lead"></p>
        <div class="pk-scroll" tabindex="0" role="region" aria-label="Seasonal-naive monthly predictions and errors"><table><thead><tr><th scope="col">Target month</th><th scope="col">Origin</th><th scope="col">Same month last year</th><th scope="col">Actual (₱)</th><th scope="col">Seasonal naive (₱)</th><th scope="col">Mean_6 (₱)</th><th scope="col">Seasonal error (₱)</th><th scope="col">Mean_6 error (₱)</th><th scope="col">Availability</th></tr></thead><tbody id="seasonalRows"></tbody></table></div>
        <h3>Method</h3><p class="pk-lead">Seasonal naive repeats the recorded value exactly 12 calendar months earlier. Each prediction is one month ahead and uses only earlier history. Mean_6 averages the last six recorded observations before the target. Missing target months or historical lags remain unavailable; no reference prediction replaces a missing seasonal value. Positive error or bias means overprediction. Metrics compare the same available cases; reference-only metrics are separate. No new promotion verdict or prediction interval is claimed.</p>
        <p id="seasonalSource" class="pk-lead"></p><p id="seasonalLimits" class="pk-lead"></p></details></div>`
  anchor.before(panel)
  const el = <T extends HTMLElement>(id: string) => panel.querySelector<T>('#seasonal' + id)!
  const stage = el<HTMLSelectElement>('Stage'), download = el<HTMLButtonElement>('Export'), reload = el<HTMLButtonElement>('Reload')
  let data: SeasonalComparison | null = null, chart: Chart | null = null, loaded = false, disposed = false, sequence = 0, controller: AbortController | null = null
  const clear = () => {data = null; chart?.destroy(); chart = null; el('Body').hidden = true; stage.disabled = true; download.disabled = true
    for (const id of ['Finding', 'Cards', 'Metrics', 'Misses', 'Rows', 'Source', 'Limits', 'Caption']) el(id).replaceChildren()}
  const render = () => {
    if (!data) return
    const rows = data.points.filter(p => p.stage === stage.value), s = data.summaries[stage.value as Stage], candidate = s.seasonal_naive, reference = s.mean_6_common
    if (!rows.length) throw new Error('No expected historical targets')
    const range = `${monthLabel(rows[0].period)}–${monthLabel(rows.at(-1)!.period)}`
    el('Status').textContent = `Gold-derived research · ${range}`
    el('Finding').textContent = candidate.wape === null || reference.wape === null ? 'A comparable percentage error is unavailable for this window.'
      : `Repeating last year has ${candidate.wape < reference.wape ? 'lower' : candidate.wape > reference.wape ? 'higher' : 'equal'} overall error. It beats the six-month mean in ${s.months_seasonal_better} of ${s.common_cases} comparable months.`
    const card = (label: string, value: string, note: string) => `<div class="pk-card"><span>${label}</span><strong>${esc(value)}</strong><small>${esc(note)}</small></div>`
    el('Cards').innerHTML = card('Seasonal-naive error', pct(candidate.wape), 'WAPE · lower is better') + card('Six-month mean error', pct(reference.wape), 'Same comparable months')
      + card('Seasonal-naive bias', pct(candidate.normalized_bias), 'Negative = underprediction') + card('Comparable months', `${s.common_cases} / ${s.expected_cases}`, 'Missing values stay unavailable')
    el('Metrics').textContent = `Matched cases: seasonal naive MAE ${money(candidate.mae)}, RMSE ${money(candidate.rmse)}, signed mean error ${money(candidate.bias)}; mean_6 MAE ${money(reference.mae)}, RMSE ${money(reference.rmse)}, bias ${pct(reference.normalized_bias)}. Reference-only WAPE ${pct(s.mean_6_all.wape)} on ${s.mean_6_all.n} cases. Missing targets: ${s.missing_actual_cases}; missing seasonal lags: ${s.missing_seasonal_cases}; missing references: ${s.missing_reference_cases}.`
    el('Misses').textContent = rows.filter(p => p.actual !== null && p.seasonal_naive !== null).sort((a, b) => Math.abs(b.seasonal_naive! - b.actual!) - Math.abs(a.seasonal_naive! - a.actual!)).slice(0, 3)
      .map(p => `${monthLabel(p.period)}: ${money(p.seasonal_naive! - p.actual!)} signed error`).join('; ') || 'No scored seasonal predictions in this window.'
    el('Rows').innerHTML = rows.map(p => `<tr><th scope="row">${esc(monthLabel(p.period))}</th><td>${esc(p.origin_period)}</td><td>${esc(p.lag_period)}</td>
      <td class="num">${money(p.actual)}</td><td class="num">${money(p.seasonal_naive)}</td><td class="num">${money(p.mean_6)}</td>
      <td class="num">${money(p.actual === null || p.seasonal_naive === null ? null : p.seasonal_naive - p.actual)}</td><td class="num">${money(p.actual === null || p.mean_6 === null ? null : p.mean_6 - p.actual)}</td><td>${esc(p.missing_reason ?? 'Comparable')}</td></tr>`).join('')
    el('Source').textContent = `Dataset ${data.source.dataset_id}; fact v${data.source.fact_version}; monthly-history SHA-256 ${data.source.history_sha256}; policy SHA-256 ${data.source.policy_sha256}. Source: validated original Gold. Routine excludes delivery documents of at least ₱500,000; months below 50 eligible lines remain missing. Gateway arithmetic, no training or new stored forecast.`
    el('Limits').textContent = data.limitations.join(' ')
    el('Caption').textContent = `Source: pinned itemized Gold · ${range} · Lead 1 · Seasonal prediction = same calendar month last year. Gaps mean unavailable values.`
    chart?.destroy(); el('Body').hidden = false
    const styles = getComputedStyle(panel), color = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback
    chart = new Chart(el<HTMLCanvasElement>('Chart'), {type: 'line', data: {labels: rows.map(p => monthLabel(p.period)), datasets: [
      {label: 'Actual routine sales', data: rows.map(p => p.actual), borderColor: color('--text-primary', '#18344f'), borderWidth: 2, pointRadius: 2, spanGaps: false},
      {label: 'Seasonal naive (same month last year)', data: rows.map(p => p.seasonal_naive), borderColor: color('--accent', '#b97617'), borderWidth: 2, pointRadius: 2, spanGaps: false},
      {label: 'Six-month mean (mean_6)', data: rows.map(p => p.mean_6), borderColor: color('--text-secondary', '#637585'), borderWidth: 2, borderDash: [5, 4], pointRadius: 0, spanGaps: false},
    ]}, options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'}}, scales: {
      x: {title: {display: true, text: 'Target month'}, ticks: {maxTicksLimit: 8}}, y: {title: {display: true, text: 'Routine net sales (PHP)'}, ticks: {callback: v => pesoShort(Number(v))}},
    }}})
    stage.disabled = false; download.disabled = false
  }
  const load = async () => {
    const attempt = ++sequence; controller?.abort(); controller = new AbortController(); clear(); reload.disabled = true
    el('Status').textContent = 'Loading seasonal-naive comparison from Gold…'
    try {
      const value = await getJson<SeasonalComparison>('/api/sales/seasonal-naive-comparison', {signal: controller.signal})
      if (disposed || attempt !== sequence) return
      if (!validSeasonalComparison(value)) throw new Error('Invalid seasonal comparison')
      data = value; loaded = true; render()
    } catch {
      if (disposed || attempt !== sequence) return
      loaded = false; clear(); el('Status').textContent = 'Seasonal-naive comparison unavailable. Gold evidence could not be verified. No substitute predictions were used.'
    } finally {if (!disposed && attempt === sequence) reload.disabled = false}
  }
  const exportCsv = () => {
    if (!data) return
    const csv = seasonalCsvRecords(data, stage.value as Stage).map(row => row.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'})), anchor = document.createElement('a')
    anchor.href = url; anchor.download = `seasonal-naive-${stage.value}.csv`; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  stage.addEventListener('change', render); reload.addEventListener('click', load); download.addEventListener('click', exportCsv)
  const off = onPageOpen(root, host, 'forecast', () => {if (!loaded && !reload.disabled) void load()})
  return () => {disposed = true; ++sequence; controller?.abort(); chart?.destroy(); off(); panel.remove()}
}
