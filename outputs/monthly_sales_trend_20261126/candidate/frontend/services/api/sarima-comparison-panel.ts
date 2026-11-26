import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {esc, monthLabel, onPageOpen, PANEL_CSS, peso, pesoShort} from './panel-kit'

type Stage = 'development' | 'retrospective'
type Point = {period: string; origin_period: string; stage: Stage; lead_months: number; actual: number; mean_6: number; sarima: number | null;
  missing_reason: string | null; safe_fit: {converged: boolean; warnings: string[]}}
type Score = {n: number; expected: number; wape_pct: number | null; mae_php: number | null; rmse_php: number | null; mean_error_php: number | null; bias_pct: number | null}
export type SarimaComparison = {schema_version: string; status: string; forecast_approved: false; procurement_approved: false; activation_allowed: false;
  scope: string; points: Point[]; limitations: string[]; identity: {protocol_sha256: string; script_sha256: string; input_manifest: {cells_sha256: string}};
  source: {dataset_id: string; fact_version: number; payload_sha256: string; table: string; table_version: number; current_gold_reconciled: boolean};
  summaries: Record<Stage, {sarima: Score; mean_6_common: Score; mean_6_all: Score; passed: boolean; checks: Record<string, boolean>;
    months_sarima_better: number; unavailable_months: string[]; bootstrap_90pct_mean_abs_diff_php: number[] | null}>}
const pct = (v: number | null) => v === null ? 'Unavailable' : v.toFixed(1) + '%'
const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
export function validSarimaComparison(v: SarimaComparison) {
  return v?.schema_version === 'sarima_comparison_v1' && v.status === 'exploratory_evaluated_unpublished'
    && v.forecast_approved === false && v.procurement_approved === false && v.activation_allowed === false
    && v.scope === 'company_routine_itemized_net_sales_php_lead1_fixed_all_buyers'
    && v.source?.current_gold_reconciled === true && v.source.table_version === 0
    && [v.source.dataset_id, v.source.payload_sha256, v.identity?.protocol_sha256, v.identity?.script_sha256, v.identity?.input_manifest?.cells_sha256].every(s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s))
    && Array.isArray(v.points) && v.points.length > 0 && new Set(v.points.map(p => p.period)).size === v.points.length
    && v.points.every(p => /^\d{4}-(0[1-9]|1[0-2])$/.test(p.period) && /^\d{4}-(0[1-9]|1[0-2])$/.test(p.origin_period)
      && ['development', 'retrospective'].includes(p.stage) && p.lead_months === 1 && finite(p.actual) && finite(p.mean_6)
      && (p.sarima === null ? !!p.missing_reason : finite(p.sarima) && p.safe_fit?.converged === true && p.missing_reason === null)
      && Array.isArray(p.safe_fit?.warnings))
    && (['development', 'retrospective'] as const).every(stage => {
      const s = v.summaries?.[stage], rows = v.points.filter(p => p.stage === stage), common = rows.filter(p => p.sarima !== null)
      return s && s.sarima.n === common.length && s.mean_6_common.n === common.length && s.mean_6_all.n === rows.length
        && [s.sarima, s.mean_6_common, s.mean_6_all].every(score => [score.wape_pct, score.mae_php, score.rmse_php, score.mean_error_php, score.bias_pct].every(x => x === null || finite(x)))
    }) && Array.isArray(v.limitations)
}

export function sarimaCsvRecords(v: SarimaComparison, stage: Stage) {
  if (!validSarimaComparison(v) || !['development', 'retrospective'].includes(stage)) throw new Error('Invalid SARIMA export')
  return [['target_month', 'origin_month', 'stage', 'lead_months', 'actual_routine_php', 'sarima_php', 'mean_6_php', 'sarima_signed_error_php', 'mean_6_signed_error_php', 'sarima_available', 'missing_reason', 'converged', 'warnings', 'dataset_id', 'fact_version', 'payload_sha256', 'protocol_sha256', 'input_cells_sha256', 'forecast_approved', 'activation_allowed', 'procurement_approved'],
    ...v.points.filter(p => p.stage === stage).map(p => [p.period, p.origin_period, p.stage, p.lead_months, p.actual, p.sarima, p.mean_6,
      p.sarima === null ? null : p.sarima - p.actual, p.mean_6 - p.actual, p.sarima !== null, p.missing_reason, p.safe_fit.converged, p.safe_fit.warnings.join(' | '),
      v.source.dataset_id, v.source.fact_version, v.source.payload_sha256, v.identity.protocol_sha256, v.identity.input_manifest.cells_sha256, false, false, false])]
}

/** Historical comparison is separate from the operational outlook and global filters. */
export function installSarimaComparisonPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-forecast'), anchor = host?.querySelector<HTMLElement>('[data-forecast-validation]')
  if (!host || !anchor) return () => {}
  const panel = document.createElement('section')
  panel.id = 'sarimaComparison'; panel.className = 'chart-card sarima-research'; panel.setAttribute('aria-label', 'SARIMA routine-sales comparison')
  panel.innerHTML = `<style>${PANEL_CSS('sarimaComparison')}
    #sarimaComparison .sar-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin:12px 0}
    #sarimaComparison label{font-size:12px;font-weight:600}#sarimaComparison select{display:block;margin-top:4px}
    #sarimaComparison .sar-chart{position:relative;height:300px;min-width:0;margin:18px 0}#sarimaComparison{overflow-wrap:anywhere}
    @media(max-width:600px){#sarimaComparison .sar-chart{height:260px}#sarimaComparison .sar-controls label{width:100%}}</style>
    <h2 class="chart-title">Does SARIMA improve routine forecasts?</h2>
    <p id="sarimaStatus" role="status">Open Forecast to load the comparison.</p>
    <div class="sar-controls"><label>Historical window<select id="sarimaStage" disabled><option value="retrospective">Jan 2024–Sep 2026 · Assessment</option><option value="development">Jan 2022–Dec 2023 · Development</option></select></label>
      <button type="button" class="btn btn-secondary" id="sarimaReload">Reload comparison</button><button type="button" class="btn btn-secondary" id="sarimaExport" disabled>Export comparison CSV</button></div>
    <div id="sarimaBody" hidden><p id="sarimaFinding" class="pk-lead"></p><div id="sarimaCards" class="pk-cards"></div>
      <h3 id="sarimaChartTitle">Monthly routine sales and predictions</h3><div class="sar-chart"><canvas id="sarimaChart" role="img" aria-label="Monthly actual routine sales, SARIMA and six-month mean predictions in pesos"></canvas></div>
      <p id="sarimaCaption" class="pk-lead"></p><p class="pk-lead">Retrospective research only · Fixed all-buyer routine sales, independent of dashboard filters · No purchase or forecast activation approval.</p>
      <details id="sarimaDetails"><summary>Details, errors and source</summary>
        <p id="sarimaMetrics" class="pk-lead"></p><p id="sarimaGate" class="pk-lead"></p>
        <h3>Largest SARIMA misses</h3><p id="sarimaMisses" class="pk-lead"></p>
        <div class="pk-scroll" tabindex="0" role="region" aria-label="SARIMA exact monthly predictions and errors"><table><thead><tr><th scope="col">Target month</th><th scope="col">Origin</th><th scope="col">Actual (₱)</th><th scope="col">SARIMA (₱)</th><th scope="col">Mean_6 (₱)</th><th scope="col">SARIMA error (₱)</th><th scope="col">Mean_6 error (₱)</th><th scope="col">Fit status</th></tr></thead><tbody id="sarimaRows"></tbody></table></div>
        <h3>Method and reliability</h3><p class="pk-lead">One month ahead, refitted using only earlier observations. SARIMA (0,1,1)(0,1,1,12), training-only scaling, invertibility/stationarity enforced. Missing months stay missing. Nonconverged or nonfinite fits stay unavailable; the reference never replaces them. Mean_6 uses the last six recorded months. Positive error or bias means overprediction.</p>
        <p class="pk-lead">The earlier unconstrained implementation produced extreme development predictions even when its optimizer reported convergence. This view uses the single fixed safer specification; it is a diagnostic comparison on already inspected months.</p>
        <p id="sarimaWarnings" class="pk-lead"></p><p id="sarimaSource" class="pk-lead"></p><p id="sarimaLimits" class="pk-lead"></p>
      </details></div>`
  anchor.before(panel)
  const el = <T extends HTMLElement>(suffix: string) => panel.querySelector<T>('#sarima' + suffix)!
  const stage = el<HTMLSelectElement>('Stage'), download = el<HTMLButtonElement>('Export'), reload = el<HTMLButtonElement>('Reload')
  let data: SarimaComparison | null = null, chart: Chart | null = null, disposed = false, loaded = false, sequence = 0, controller: AbortController | null = null
  const clear = () => {data = null; chart?.destroy(); chart = null; el('Body').hidden = true; download.disabled = true; stage.disabled = true
    for (const id of ['Finding', 'Cards', 'Metrics', 'Gate', 'Misses', 'Rows', 'Warnings', 'Source', 'Limits', 'Caption']) el(id).replaceChildren()}
  const render = () => {
    if (!data) return
    const selected = stage.value as Stage, rows = data.points.filter(p => p.stage === selected), summary = data.summaries[selected]
    const s = summary.sarima, b = summary.mean_6_common
    el('Status').textContent = `Gold-verified research · ${monthLabel(rows[0].period)}–${monthLabel(rows.at(-1)!.period)}`
    el('Finding').textContent = s.wape_pct === null || b.wape_pct === null ? 'No matched SARIMA predictions are available for this window.'
      : `SARIMA has ${s.wape_pct < b.wape_pct ? 'lower' : 'higher'} overall error than the six-month mean. It is more accurate in ${summary.months_sarima_better} of ${s.n} comparable months.`
    const card = (label: string, value: string, note: string) => `<div class="pk-card"><span>${label}</span><strong>${esc(value)}</strong><small>${esc(note)}</small></div>`
    el('Cards').innerHTML = card('SARIMA error', pct(s.wape_pct), 'WAPE · lower is better') + card('Six-month mean error', pct(b.wape_pct), 'Same comparable months')
      + card('SARIMA bias', pct(s.bias_pct), 'Negative = underprediction') + card('Available fits', `${s.n} / ${rows.length}`, 'Missing fits stay unavailable')
    el('Metrics').textContent = `Matched cases: SARIMA average absolute error ${peso(s.mae_php)}, RMSE ${peso(s.rmse_php)}, signed average error ${peso(s.mean_error_php)}; mean_6 average absolute error ${peso(b.mae_php)}, RMSE ${peso(b.rmse_php)}, bias ${pct(b.bias_pct)}. Full-reference WAPE ${pct(summary.mean_6_all.wape_pct)} across ${summary.mean_6_all.n} months.`
    const ci = summary.bootstrap_90pct_mean_abs_diff_php
    el('Gate').textContent = `${summary.passed ? 'Met' : 'Did not meet'} the retrospective diagnostic rule. Paired absolute-error difference 90% block-bootstrap interval: ${ci ? ci.map(peso).join(' to ') : 'Unavailable'}. Passing requires full coverage, an interval below zero, bias within ±5%, and improvement in both halves. This window cannot approve activation.`
    el('Misses').textContent = rows.filter(p => p.sarima !== null).sort((a, b) => Math.abs(b.sarima! - b.actual) - Math.abs(a.sarima! - a.actual)).slice(0, 3)
      .map(p => `${monthLabel(p.period)}: ${peso(p.sarima! - p.actual)} signed error`).join('; ')
    el('Rows').innerHTML = rows.map(p => `<tr><th scope="row">${esc(monthLabel(p.period))}</th><td>${esc(p.origin_period)}</td><td class="num">${peso(p.actual)}</td><td class="num">${p.sarima === null ? 'Unavailable' : peso(p.sarima)}</td><td class="num">${peso(p.mean_6)}</td><td class="num">${p.sarima === null ? 'Unavailable' : peso(p.sarima - p.actual)}</td><td class="num">${peso(p.mean_6 - p.actual)}</td><td>${esc(p.missing_reason ?? (p.safe_fit.warnings.length ? `Converged · ${p.safe_fit.warnings.length} warning(s)` : 'Converged'))}</td></tr>`).join('')
    const warnings = [...new Set(rows.flatMap(p => p.safe_fit.warnings))]
    el('Warnings').textContent = `${rows.filter(p => p.safe_fit.warnings.length).length} fits retained warnings. ${warnings.join(' ')}`
    el('Source').textContent = `Dataset ${data.source.dataset_id}; fact v${data.source.fact_version}; candidate ${data.source.table} v0; payload ${data.source.payload_sha256}; input ${data.identity.input_manifest.cells_sha256}; protocol ${data.identity.protocol_sha256}. Routine excludes delivery documents of at least ₱500,000; months with fewer than 50 eligible lines remain missing.`
    el('Limits').textContent = data.limitations.join(' ')
    el('Caption').textContent = `Source: pinned itemized Gold · ${monthLabel(rows[0].period)}–${monthLabel(rows.at(-1)!.period)} · Lead 1 · Gaps mean unavailable fits; each prediction uses only earlier months.`
    chart?.destroy(); el('Body').hidden = false
    const styles = getComputedStyle(panel), color = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback
    chart = new Chart(el<HTMLCanvasElement>('Chart'), {type: 'line', data: {labels: rows.map(p => monthLabel(p.period)), datasets: [
      {label: 'Actual routine sales', data: rows.map(p => p.actual), borderColor: color('--text-primary', '#18344f'), borderWidth: 2, pointRadius: 2},
      {label: 'SARIMA', data: rows.map(p => p.sarima), borderColor: color('--accent', '#b97617'), borderWidth: 2, pointRadius: 2, spanGaps: false},
      {label: 'Six-month mean (mean_6)', data: rows.map(p => p.mean_6), borderColor: color('--text-secondary', '#637585'), borderDash: [5, 4], borderWidth: 2, pointRadius: 0},
    ]}, options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'}}, scales: {
      x: {title: {display: true, text: 'Target month'}, ticks: {maxTicksLimit: 8}}, y: {title: {display: true, text: 'Routine net sales (PHP)'}, ticks: {callback: v => pesoShort(Number(v))}},
    }}})
    download.disabled = false; stage.disabled = false
  }
  const load = async () => {
    const attempt = ++sequence; controller?.abort(); controller = new AbortController(); clear(); reload.disabled = true
    el('Status').textContent = 'Loading and verifying SARIMA evidence against Gold…'
    try {
      const result = await getJson<SarimaComparison>('/api/sales/sarima-comparison', {signal: controller.signal})
      if (disposed || attempt !== sequence) return
      if (!validSarimaComparison(result)) throw new Error('Invalid research contract')
      data = result; loaded = true; render()
    } catch {
      if (disposed || attempt !== sequence) return
      loaded = false; clear(); el('Status').textContent = 'SARIMA comparison unavailable. Evidence or Gold sales could not be verified. No substitute predictions were used.'
    } finally {if (!disposed && attempt === sequence) reload.disabled = false}
  }
  const exportCsv = () => {
    if (!data) return
    const text = sarimaCsvRecords(data, stage.value as Stage).map(row => row.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', text], {type: 'text/csv;charset=utf-8'})), a = document.createElement('a')
    a.href = url; a.download = `sarima-comparison-${stage.value}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  stage.addEventListener('change', render); reload.addEventListener('click', load); download.addEventListener('click', exportCsv)
  const off = onPageOpen(root, host, 'forecast', () => {if (!loaded && !reload.disabled) void load()})
  return () => {disposed = true; ++sequence; controller?.abort(); chart?.destroy(); off(); panel.remove()}
}
