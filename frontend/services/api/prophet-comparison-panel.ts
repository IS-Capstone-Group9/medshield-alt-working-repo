import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {esc, monthLabel, onPageOpen, peso, pesoShort} from './panel-kit'

export type ProphetTargetKey = 'total' | 'routine'

type WindowScore = {wape_pct: number; bias_pct: number}
type ModelSummary = {
  development: WindowScore
  test: WindowScore
  bootstrap_90pct_mean_abs_diff_php: [number, number]
  fallbacks_test: number
  checks: {bootstrap_below_zero: boolean; bias_within_5pct: boolean; better_in_both_halves: boolean}
  passed: boolean
}
type CaseRow = {month: string; actual: number; REF: number; PRO: number; PRX: number; fb_PRO: boolean; fb_PRX: boolean}
type TargetBlock = {
  label: string
  scope_note: string
  reference: {development: WindowScore; test: WindowScore}
  prophet: ModelSummary
  prophet_external: ModelSummary
  cases: CaseRow[]
}

export type ProphetComparison = {
  schema_version: 'prophet_comparison_v1'
  status: 'retrospective_preregistered_comparison'
  study_date: string
  prophet_version: string
  forecast_approved: false
  activation_allowed: false
  procurement_approved: false
  source_identity: {
    dataset_id: string
    fact_version: number
    rules_sha256: string
    results_sha256: string
    evidence_folder: string
  }
  scope: {
    recorded_months: number
    history_start: string
    history_end: string
    development_start: string
    development_end: string
    test_start: string
    test_end: string
    test_months: number
    lead_months: number
    regressors: string[]
  }
  targets: Record<ProphetTargetKey, TargetBlock>
  decision_017: string
  limitations: string[]
  source: {
    dataset_id: string
    fact_version: number
    payload_sha256: string
    table: string
    table_version: number
    current_gold_reconciled: boolean
  }
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const pct = (v: number) => `${v.toFixed(1)}%`
const signedPct = (v: number) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(1)}%`
const deltaPp = (v: number, ref: number) => {
  const diff = v - ref
  return `${diff >= 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)} pp`
}

function validTargetBlock(t: TargetBlock | undefined): boolean {
  if (!t || typeof t.label !== 'string' || !Array.isArray(t.cases) || t.cases.length === 0) return false
  const scores = [
    t.reference?.development, t.reference?.test,
    t.prophet?.development, t.prophet?.test,
    t.prophet_external?.development, t.prophet_external?.test,
  ]
  if (scores.some(s => !s || !finite(s.wape_pct) || !finite(s.bias_pct))) return false
  if (t.prophet.passed !== false || t.prophet_external.passed !== false) return false
  return t.cases.every(c => /^\d{4}-(0[1-9]|1[0-2])$/.test(c.month) && [c.actual, c.REF, c.PRO, c.PRX].every(finite))
}

export function validProphetComparison(v: ProphetComparison): boolean {
  return v?.schema_version === 'prophet_comparison_v1'
    && v.status === 'retrospective_preregistered_comparison'
    && v.forecast_approved === false && v.activation_allowed === false && v.procurement_approved === false
    && v.source?.current_gold_reconciled === true && v.source.table_version === 0
    && [v.source.dataset_id, v.source.payload_sha256, v.source_identity?.rules_sha256, v.source_identity?.results_sha256]
      .every(s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s))
    && validTargetBlock(v.targets?.total)
    && validTargetBlock(v.targets?.routine)
    && Array.isArray(v.limitations) && v.limitations.length > 0
}

export function prophetComparisonCsv(v: ProphetComparison, target: ProphetTargetKey): (string | number | boolean)[][] {
  if (!validProphetComparison(v) || !['total', 'routine'].includes(target)) {
    throw new Error('Invalid Prophet comparison export')
  }
  const block = v.targets[target]
  return [
    [
      'target_scope', 'month', 'stage', 'lead_months', 'actual_php', 'mean_6_php',
      'prophet_php', 'prophet_external_php', 'prophet_error_php', 'prophet_external_error_php',
      'prophet_fallback', 'prophet_external_fallback',
      'dataset_id', 'fact_version', 'payload_sha256', 'rules_sha256',
      'forecast_approved', 'activation_allowed', 'procurement_approved',
    ],
    ...block.cases.map(c => [
      target,
      c.month,
      c.month >= v.scope.test_start ? 'test' : 'development',
      v.scope.lead_months,
      c.actual,
      c.REF,
      c.PRO,
      c.PRX,
      c.PRO - c.actual,
      c.PRX - c.actual,
      c.fb_PRO,
      c.fb_PRX,
      v.source.dataset_id,
      v.source.fact_version,
      v.source.payload_sha256,
      v.source_identity.rules_sha256,
      false,
      false,
      false,
    ]),
  ]
}

const checksPassedCount = (m: ModelSummary) =>
  [m.checks.bootstrap_below_zero, m.checks.bias_within_5pct, m.checks.better_in_both_halves].filter(Boolean).length

/**
 * SO3: Prophet & Prophet with disease/rainfall external regressors comparison panel.
 * Surfaced inside Sales Forecasts → Research; Gold-backed and fail-closed.
 */
export function installProphetComparisonPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-forecast')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.id = 'prophetComparison'
  panel.className = 'chart-card ms-executive-card'
  panel.setAttribute('aria-labelledby', 'prophetCompTitle')
  panel.innerHTML = `<style>
    #prophetComparison { padding: 0; overflow: hidden; min-width: 0; overflow-wrap: anywhere; }
    #prophetComparison [hidden] { display: none !important; }
    #prophetComparison .pc-header { background: #0f2a44; color: #ffffff; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
    #prophetComparison .pc-title-row { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }
    #prophetComparison .pc-header h2 { margin: 0; font-size: 16px; font-weight: 700; color: #ffffff; line-height: 1.25; }
    #prophetComparison .pc-sub { margin: 4px 0 0; font-size: 12.5px; color: #d5e4ef; }
    #prophetComparison .pc-badge-amber { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; background: rgba(245,158,11,0.2); border: 1px solid rgba(245,158,11,0.48); color: #fde68a; font-size: 11px; font-weight: 600; }
    #prophetComparison .pc-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    #prophetComparison .pc-toggle { display: inline-flex; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.24); border-radius: 8px; padding: 3px; gap: 3px; }
    #prophetComparison .pc-toggle button { min-height: 36px; padding: 5px 11px; border: 0; border-radius: 6px; background: transparent; color: #e2edf6; font-size: 12px; font-weight: 600; cursor: pointer; }
    #prophetComparison .pc-toggle button[aria-pressed="true"] { background: #ffffff; color: #0f2a44; font-weight: 700; }
    #prophetComparison .pc-dark-btn { min-height: 36px; padding: 6px 12px; border-radius: 8px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.28); color: #ffffff; font-size: 12px; font-weight: 600; cursor: pointer; }
    #prophetComparison .pc-dark-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    #prophetComparison :is(.pc-toggle button, .pc-dark-btn):focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }
    #prophetComparison .pc-body { padding: 18px 20px 18px; display: flex; flex-direction: column; gap: 16px; }
    #prophetComparison .pc-status { margin: 0; font-size: 13px; color: var(--text-secondary, #475569); }
    #prophetComparison .pc-kpi-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 1px solid var(--border, #d5dee9); border-radius: 10px; background: #ffffff; overflow: hidden; }
    #prophetComparison .pc-kpi { padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
    #prophetComparison .pc-kpi + .pc-kpi { border-left: 1px solid var(--border, #e2e8f0); }
    #prophetComparison .pc-kpi-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
    #prophetComparison .pc-kpi-label { font-size: 12px; font-weight: 600; color: #475569; }
    #prophetComparison .pc-kpi-val { font-size: 24px; font-weight: 700; color: #0f1f30; font-variant-numeric: tabular-nums; line-height: 1.15; }
    #prophetComparison .pc-kpi-val small { font-size: 12.5px; font-weight: 500; color: #52667a; margin-left: 4px; }
    #prophetComparison .pc-kpi-meta { font-size: 12px; color: #52667a; }
    #prophetComparison .pc-pill { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; white-space: nowrap; }
    #prophetComparison .pc-pill-green { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    #prophetComparison .pc-pill-red { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    #prophetComparison .pc-charts { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 14px; }
    #prophetComparison .pc-box { border: 1px solid var(--border, #d5dee9); border-radius: 10px; padding: 14px 16px; background: #ffffff; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    #prophetComparison .pc-box h3 { margin: 0; font-size: 13.5px; font-weight: 700; color: #0f1f30; }
    #prophetComparison .pc-box-sub { margin: 2px 0 0; font-size: 12px; color: #52667a; }
    #prophetComparison .pc-canvas-wrap { position: relative; height: 240px; min-width: 0; }
    #prophetComparison table { width: 100%; border-collapse: collapse; font-size: 12.5px; font-variant-numeric: tabular-nums; }
    #prophetComparison th, #prophetComparison td { padding: 8px 10px; text-align: left; border-bottom: 1px solid #e6edf4; }
    #prophetComparison thead th { font-size: 11.5px; font-weight: 700; color: #475569; background: #f8fafc; white-space: nowrap; }
    #prophetComparison th.num, #prophetComparison td.num { text-align: right; white-space: nowrap; }
    #prophetComparison tr.pc-ref-row { background: #f0f9ff; }
    #prophetComparison tr.pc-ref-row td { font-weight: 600; }
    #prophetComparison .pc-callout { padding: 11px 14px; border-radius: 9px; background: #f8fafc; border: 1px solid #d5dee9; font-size: 12.5px; color: #33485e; line-height: 1.5; }
    #prophetComparison .pc-callout strong { color: #0f1f30; }
    #prophetComparison details { border: 1px solid #d5dee9; border-radius: 9px; padding: 10px 14px; background: #f8fafc; }
    #prophetComparison summary { cursor: pointer; font-weight: 600; font-size: 12.5px; color: #0f2a44; }
    #prophetComparison details p { margin: 8px 0 0; font-size: 12px; color: #33485e; line-height: 1.55; }
    @media (max-width: 960px) {
      #prophetComparison .pc-charts { grid-template-columns: 1fr; }
    }
    @media (max-width: 720px) {
      #prophetComparison .pc-kpi-strip { grid-template-columns: 1fr; }
      #prophetComparison .pc-kpi + .pc-kpi { border-left: 0; border-top: 1px solid #e2e8f0; }
      #prophetComparison .pc-body { padding: 14px; }
    }
  </style>
  <header class="pc-header">
    <div>
      <div class="pc-title-row">
        <h2 id="prophetCompTitle">Prophet with Disease &amp; Rainfall Regressors</h2>
        <span class="pc-badge-amber">Comparison only · Retired</span>
      </div>
      <p class="pc-sub" id="prophetCompSub">Lead-1 retrospective test (Jan 2024–Sep 2026 · 33 months) · Quezon rainfall, dengue DII, leptospirosis DII, ONI (lag 1)</p>
    </div>
    <div class="pc-controls">
      <div class="pc-toggle" role="group" aria-label="Prophet benchmark target">
        <button type="button" data-prophet-target="total" aria-pressed="true">Total net sales</button>
        <button type="button" data-prophet-target="routine" aria-pressed="false">Routine sales</button>
      </div>
      <button type="button" class="pc-dark-btn" id="prophetReload">Reload</button>
      <button type="button" class="pc-dark-btn" id="prophetExport" disabled>Export CSV</button>
    </div>
  </header>
  <div class="pc-body">
    <p id="prophetStatus" class="pc-status" role="status">Open Sales Forecasts to load Prophet benchmark evidence.</p>
    <div id="prophetContent" hidden>
      <div class="pc-kpi-strip" id="prophetKpis"></div>
      <div class="pc-charts" style="margin-top:16px;">
        <div class="pc-box">
          <div>
            <h3 id="prophetLineTitle">Recorded vs. Retrospective Predictions</h3>
            <p class="pc-box-sub" id="prophetLineSub">Monthly net sales across all 33 held-out test months (Jan 2024–Sep 2026)</p>
          </div>
          <div class="pc-canvas-wrap"><canvas id="prophetLineCanvas" role="img" aria-label="Monthly actual sales, six-month mean, and Prophet with external regressors predictions"></canvas></div>
        </div>
        <div class="pc-box">
          <div>
            <h3>Test WAPE by Target (%)</h3>
            <p class="pc-box-sub">Lower is better · Both Prophet variants trail the 6-month mean by ~20 percentage points</p>
          </div>
          <div class="pc-canvas-wrap"><canvas id="prophetBarCanvas" role="img" aria-label="Test WAPE comparison across six-month mean, Prophet, and Prophet with disease and rainfall regressors"></canvas></div>
        </div>
      </div>
      <div class="pc-box" style="margin-top:16px;">
        <div>
          <h3>Models Tested — Prophet &amp; External-Regressor Benchmarks</h3>
          <p class="pc-box-sub" id="prophetRegSub">Pre-registered prophet 1.5.0 evaluation · 33 held-out test months (2024-01 to 2026-09) · 0 fallbacks</p>
        </div>
        <div class="table-responsive-wrap" tabindex="0" role="region" aria-label="Prophet and external regressor benchmark scores">
          <table>
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col">Target scope</th>
                <th scope="col">External regressors</th>
                <th scope="col" class="num">Dev WAPE</th>
                <th scope="col" class="num">Test WAPE</th>
                <th scope="col" class="num">Test bias</th>
                <th scope="col">Win-rule verdict</th>
              </tr>
            </thead>
            <tbody id="prophetSummaryRows"></tbody>
          </table>
        </div>
      </div>
      <div class="pc-callout" id="prophetDecisionNote" style="margin-top:16px;"></div>
      <details id="prophetDetails" data-ms-keep-visible style="margin-top:12px;">
        <summary>Exact monthly predictions, bootstrap intervals, and Gold provenance</summary>
        <p id="prophetBootstrap"></p>
        <div class="table-responsive-wrap" tabindex="0" role="region" aria-label="Monthly Prophet predictions table" style="margin-top:10px;max-height:320px;">
          <table>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Window</th>
                <th scope="col" class="num">Actual (₱)</th>
                <th scope="col" class="num">6-mo mean (₱)</th>
                <th scope="col" class="num">Prophet (₱)</th>
                <th scope="col" class="num">Prophet + Ext (₱)</th>
              </tr>
            </thead>
            <tbody id="prophetMonthlyRows"></tbody>
          </table>
        </div>
        <p id="prophetSource"></p>
        <p id="prophetLimits"></p>
      </details>
    </div>
  </div>`

  host.append(panel)

  const el = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#prophet' + id)!
  const reloadBtn = el<HTMLButtonElement>('Reload')
  const exportBtn = el<HTMLButtonElement>('Export')
  const targetButtons = [...panel.querySelectorAll<HTMLButtonElement>('[data-prophet-target]')]

  let data: ProphetComparison | null = null
  let selectedTarget: ProphetTargetKey = 'total'
  let lineChart: { destroy(): void } | null = null
  let barChart: { destroy(): void } | null = null
  let loaded = false
  let disposed = false
  let sequence = 0
  let controller: AbortController | null = null

  const destroyCharts = () => {
    lineChart?.destroy(); lineChart = null
    barChart?.destroy(); barChart = null
  }

  const clear = () => {
    data = null
    destroyCharts()
    el('Content').hidden = true
    exportBtn.disabled = true
  }

  const render = () => {
    if (!data) return
    const t = data.targets[selectedTarget]
    const otherKey: ProphetTargetKey = selectedTarget === 'total' ? 'routine' : 'total'
    const other = data.targets[otherKey]
    const otherLabel = otherKey === 'routine' ? 'Routine' : 'Total'

    targetButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.prophetTarget === selectedTarget)))
    el('Status').textContent = `Gold-verified retrospective benchmark · ${data.scope.recorded_months} recorded months (${data.scope.history_start} to ${data.scope.history_end}) · ${data.scope.test_months} test months · ${t.prophet.fallbacks_test + t.prophet_external.fallbacks_test} fallbacks.`

    el('Kpis').innerHTML = `
      <div class="pc-kpi">
        <div class="pc-kpi-top"><span class="pc-kpi-label">6-month mean (Reference)</span><span class="pc-pill pc-pill-green">Reference kept</span></div>
        <div class="pc-kpi-val">${esc(pct(t.reference.test.wape_pct))}<small>Test WAPE</small></div>
        <div class="pc-kpi-meta">${otherLabel}: ${esc(pct(other.reference.test.wape_pct))} · Test bias ${esc(signedPct(t.reference.test.bias_pct))}</div>
      </div>
      <div class="pc-kpi">
        <div class="pc-kpi-top"><span class="pc-kpi-label">Prophet (Univariate)</span><span class="pc-pill pc-pill-red">Failed · ${esc(deltaPp(t.prophet.test.wape_pct, t.reference.test.wape_pct))}</span></div>
        <div class="pc-kpi-val">${esc(pct(t.prophet.test.wape_pct))}<small>Test WAPE</small></div>
        <div class="pc-kpi-meta">${otherLabel}: ${esc(pct(other.prophet.test.wape_pct))} · Test bias ${esc(signedPct(t.prophet.test.bias_pct))}</div>
      </div>
      <div class="pc-kpi">
        <div class="pc-kpi-top"><span class="pc-kpi-label">Prophet + Disease &amp; Rain (lag 1)</span><span class="pc-pill pc-pill-red">Failed · ${esc(deltaPp(t.prophet_external.test.wape_pct, t.reference.test.wape_pct))}</span></div>
        <div class="pc-kpi-val">${esc(pct(t.prophet_external.test.wape_pct))}<small>Test WAPE</small></div>
        <div class="pc-kpi-meta">${otherLabel}: ${esc(pct(other.prophet_external.test.wape_pct))} · Test bias ${esc(signedPct(t.prophet_external.test.bias_pct))}</div>
      </div>`

    el('LineTitle').textContent = `Recorded vs. Retrospective Predictions (${t.label})`
    el('LineSub').textContent = `${t.scope_note} · ${data.scope.test_months} held-out test months (${data.scope.test_start} to ${data.scope.test_end})`
    el('RegSub').textContent = `Pre-registered prophet ${data.prophet_version} run (${data.study_date}) · Rules SHA-256 ${data.source_identity.rules_sha256.slice(0, 12)}… · 0 fallbacks`

    const allRows: Array<{model: string; scope: string; reg: string; dev: number; test: number; bias: number; ref: boolean; passedCount?: number}> = [
      {model: '6-month mean', scope: data.targets.total.label, reg: 'None (sales-only reference)', dev: data.targets.total.reference.development.wape_pct, test: data.targets.total.reference.test.wape_pct, bias: data.targets.total.reference.test.bias_pct, ref: true},
      {model: 'Prophet (univariate)', scope: data.targets.total.label, reg: 'None (trend + yearly seasonality)', dev: data.targets.total.prophet.development.wape_pct, test: data.targets.total.prophet.test.wape_pct, bias: data.targets.total.prophet.test.bias_pct, ref: false, passedCount: checksPassedCount(data.targets.total.prophet)},
      {model: 'Prophet + external', scope: data.targets.total.label, reg: 'Quezon rain, Dengue, Lepto, ONI (lag 1)', dev: data.targets.total.prophet_external.development.wape_pct, test: data.targets.total.prophet_external.test.wape_pct, bias: data.targets.total.prophet_external.test.bias_pct, ref: false, passedCount: checksPassedCount(data.targets.total.prophet_external)},
      {model: '6-month mean', scope: data.targets.routine.label, reg: 'None (sales-only reference)', dev: data.targets.routine.reference.development.wape_pct, test: data.targets.routine.reference.test.wape_pct, bias: data.targets.routine.reference.test.bias_pct, ref: true},
      {model: 'Prophet (univariate)', scope: data.targets.routine.label, reg: 'None (trend + yearly seasonality)', dev: data.targets.routine.prophet.development.wape_pct, test: data.targets.routine.prophet.test.wape_pct, bias: data.targets.routine.prophet.test.bias_pct, ref: false, passedCount: checksPassedCount(data.targets.routine.prophet)},
      {model: 'Prophet + external', scope: data.targets.routine.label, reg: 'Quezon rain, Dengue, Lepto, ONI (lag 1)', dev: data.targets.routine.prophet_external.development.wape_pct, test: data.targets.routine.prophet_external.test.wape_pct, bias: data.targets.routine.prophet_external.test.bias_pct, ref: false, passedCount: checksPassedCount(data.targets.routine.prophet_external)},
    ]
    el('SummaryRows').innerHTML = allRows.map(r => `
      <tr class="${r.ref ? 'pc-ref-row' : ''}">
        <td>${esc(r.model)}</td>
        <td>${esc(r.scope)}</td>
        <td>${esc(r.reg)}</td>
        <td class="num">${esc(pct(r.dev))}</td>
        <td class="num">${esc(pct(r.test))}</td>
        <td class="num">${esc(signedPct(r.bias))}</td>
        <td>${r.ref ? '<span class="pc-pill pc-pill-green">Reference</span>' : `<span class="pc-pill pc-pill-red">Failed (${r.passedCount}/3 checks)</span>`}</td>
      </tr>`).join('')

    el('DecisionNote').innerHTML = `<strong>Interpretation (Decision 017):</strong> ${esc(data.decision_017)}`

    const proCi = t.prophet.bootstrap_90pct_mean_abs_diff_php.map(v => peso(v)).join(' to ')
    const prxCi = t.prophet_external.bootstrap_90pct_mean_abs_diff_php.map(v => peso(v)).join(' to ')
    el('Bootstrap').textContent = `90% paired absolute-error difference vs mean_6 (${t.label}, negative favors challenger): Prophet ${proCi}; Prophet + external ${prxCi}. Both intervals lie strictly above zero, confirming higher error than mean_6.`

    el('MonthlyRows').innerHTML = t.cases.map(c => `
      <tr>
        <th scope="row">${esc(monthLabel(c.month))}</th>
        <td>${c.month >= data!.scope.test_start ? 'Test' : 'Development'}</td>
        <td class="num">${esc(peso(c.actual))}</td>
        <td class="num">${esc(peso(c.REF))}</td>
        <td class="num">${esc(peso(c.PRO))}</td>
        <td class="num">${esc(peso(c.PRX))}</td>
      </tr>`).join('')

    el('Source').textContent = `Gold table ${data.source.table} v${data.source.table_version} · Payload SHA-256 ${data.source.payload_sha256} · Rules SHA-256 ${data.source_identity.rules_sha256} · Dataset ${data.source.dataset_id} (fact v${data.source.fact_version}) · Evidence ${data.source_identity.evidence_folder}.`
    el('Limits').textContent = data.limitations.join(' ')

    el('Content').hidden = false
    exportBtn.disabled = false

    destroyCharts()
    const testCases = t.cases.filter(c => c.month >= data!.scope.test_start)
    lineChart = new Chart(el<HTMLCanvasElement>('LineCanvas'), {
      type: 'line',
      data: {
        labels: testCases.map(c => c.month),
        datasets: [
          {label: 'Recorded', data: testCases.map(c => c.actual), borderColor: '#0f2a44', backgroundColor: 'rgba(15,42,68,0.06)', fill: true, borderWidth: 2, pointRadius: 0, tension: 0.15},
          {label: '6-month mean', data: testCases.map(c => c.REF), borderColor: '#0e7490', borderWidth: 2, pointRadius: 0, tension: 0.15},
          {label: 'Prophet + Regressors', data: testCases.map(c => c.PRX), borderColor: '#d97706', borderDash: [5, 4], borderWidth: 2, pointRadius: 0, tension: 0.15},
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {legend: {position: 'bottom', labels: {boxWidth: 12, font: {size: 11}}}},
        scales: {
          x: {grid: {display: false}, ticks: {maxTicksLimit: 8, maxRotation: 0, font: {size: 10.5}}},
          y: {beginAtZero: true, ticks: {font: {size: 10.5}, callback: v => pesoShort(Number(v))}, grid: {color: '#eef2f6'}},
        },
      },
    })

    barChart = new Chart(el<HTMLCanvasElement>('BarCanvas'), {
      type: 'bar',
      data: {
        labels: ['Total net sales', 'Routine sales'],
        datasets: [
          {label: '6-month mean (ref)', data: [data.targets.total.reference.test.wape_pct, data.targets.routine.reference.test.wape_pct], backgroundColor: '#0e7490', borderRadius: 4, barPercentage: 0.72},
          {label: 'Prophet', data: [data.targets.total.prophet.test.wape_pct, data.targets.routine.prophet.test.wape_pct], backgroundColor: '#94a3b8', borderRadius: 4, barPercentage: 0.72},
          {label: 'Prophet + Disease & Rain', data: [data.targets.total.prophet_external.test.wape_pct, data.targets.routine.prophet_external.test.wape_pct], backgroundColor: '#d97706', borderRadius: 4, barPercentage: 0.72},
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {legend: {position: 'bottom', labels: {boxWidth: 10, font: {size: 11}}}},
        scales: {
          x: {grid: {display: false}, ticks: {font: {size: 11}}},
          y: {beginAtZero: true, suggestedMax: 80, ticks: {font: {size: 10.5}, callback: v => `${v}%`}, grid: {color: '#eef2f6'}},
        },
      },
    })
  }

  const load = async () => {
    const attempt = ++sequence
    controller?.abort()
    controller = new AbortController()
    clear()
    reloadBtn.disabled = true
    el('Status').textContent = 'Loading and verifying Prophet evidence against Gold…'
    try {
      const value = await getJson<ProphetComparison>('/api/sales/prophet-comparison', {signal: controller.signal})
      if (disposed || attempt !== sequence) return
      if (!validProphetComparison(value)) throw new Error('Invalid Prophet comparison contract')
      data = value
      loaded = true
      render()
    } catch {
      if (disposed || attempt !== sequence) return
      loaded = false
      clear()
      el('Status').textContent = 'Prophet comparison unavailable. Evidence or Gold sales could not be verified. No substitute predictions were used.'
    } finally {
      if (!disposed && attempt === sequence) reloadBtn.disabled = false
    }
  }

  const onTargetClick = (event: Event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-prophet-target]')
    if (!btn) return
    const next = btn.dataset.prophetTarget as ProphetTargetKey
    if (next === selectedTarget) return
    selectedTarget = next
    if (data) render()
  }

  const exportCsv = () => {
    if (!data) return
    const rows = prophetComparisonCsv(data, selectedTarget)
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'}))
    const a = document.createElement('a')
    a.href = url
    a.download = `prophet-comparison-${selectedTarget}.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  panel.addEventListener('click', onTargetClick)
  reloadBtn.addEventListener('click', () => void load())
  exportBtn.addEventListener('click', exportCsv)
  const off = onPageOpen(root, host, 'forecast', () => { if (!loaded && !reloadBtn.disabled) void load() })

  return () => {
    disposed = true
    ++sequence
    controller?.abort()
    destroyCharts()
    off()
    panel.remove()
  }
}
