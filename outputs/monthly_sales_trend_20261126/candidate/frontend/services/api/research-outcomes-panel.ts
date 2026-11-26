import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {esc, onPageOpen, PANEL_CSS} from './panel-kit'
import {MODEL_WORKAROUNDS, followModelWorkaround, modelWorkaroundButton} from './model-workarounds'

type Scalar = string | number | boolean | null
type View = {title: string; unit: string; labels: string[]; observed: number[]; reference: number[]; observed_label: string; reference_label: string; caption: string}
export type OutcomeMethod = {id: string; name: string; status: string; scope: string; finding: string; activation_allowed: boolean;
  metrics: {label: string; value: number; unit: string}[]; views: View[]; detail: {columns: string[]; rows: Scalar[][]};
  evidence: {source_path: string; selectors: string[]}[]; limitations: string[];
  reproduction?: {status: string; detail: string}; improvement: {status: string; assessment: string; next_action: string; requires: string[]; owner: string; new_fit_performed: boolean}}
export type ResearchOutcomes = {schema_version: string; status: string; forecast_approved: boolean; activation_allowed: boolean; procurement_approved: boolean; new_models_fitted?: number; new_model_specifications?: number;
  source: {dataset_id: string; fact_version: number; latest_month: string; external_scope: string}; sources: {path: string; sha256: string}[]; methods: OutcomeMethod[];
  binding: {table: string; version: number; payload_sha256: string; current_gold_reconciled: boolean}; improvement_review: {new_accepted_months_after_202609: number; conclusion: string; decision_017: string}}
const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const format = (v: number, unit: string) => unit === 'PHP' ? '₱' + v.toLocaleString('en-PH', {maximumFractionDigits: 0})
  : unit === 'count' ? String(v) : unit === '%' ? v.toFixed(1) + '%' : v.toLocaleString('en-PH', {maximumFractionDigits: 4})
export function validResearchOutcomes(v: ResearchOutcomes) {
  const full = v?.schema_version === 'model_review_v2' && v.status === 'full_model_research_review'
  return (full || v?.schema_version === 'research_outcomes_v1' && v.status === 'historical_research_comparisons')
    && v.forecast_approved === false && v.activation_allowed === false && v.procurement_approved === false && (full ? v.new_model_specifications === 0 : v.new_models_fitted === 0)
    && v.binding?.current_gold_reconciled === true && v.binding.version === 0
    && [v.source?.dataset_id, v.binding.payload_sha256].every(s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s))
    && Array.isArray(v.methods) && v.methods.length === (full ? 36 : 10) && new Set(v.methods.map(m => m.id)).size === v.methods.length
    && Array.isArray(v.sources) && v.sources.length > 0 && v.sources.every(s => typeof s.path === 'string' && /^[a-f0-9]{64}$/.test(s.sha256))
    && v.methods.every(m => /^[a-z][a-z0-9_]+$/.test(m.id) && (full ? /^(kept|failed|waiting|benchmark)_historical_test$/.test(m.status) : m.status === 'failed_historical_test') && m.activation_allowed === false
      && typeof m.finding === 'string' && typeof m.scope === 'string' && m.improvement?.new_fit_performed === false
      && Array.isArray(m.improvement.requires) && Array.isArray(m.limitations)
      && (full || m.metrics.length > 0) && m.metrics.length <= 4 && m.metrics.every(x => finite(x.value) && typeof x.unit === 'string')
      && (full || m.views.length > 0) && m.views.every(x => x.labels.length > 0 && x.labels.length === x.observed.length && x.labels.length === x.reference.length && [...x.observed, ...x.reference].every(finite))
      && m.detail.columns.length > 0 && m.detail.rows.length > 0 && m.detail.rows.every(r => r.length === m.detail.columns.length && r.every(x => x === null || typeof x === 'string' || typeof x === 'boolean' || finite(x))))
}
export function researchOutcomeCsv(v: ResearchOutcomes, id: string, kind: 'comparison' | 'evidence') {
  if (!validResearchOutcomes(v)) throw new Error('Invalid research outcome export')
  const m = v.methods.find(m => m.id === id)
  if (!m || !['comparison', 'evidence'].includes(kind)) throw new Error('Unsupported research method')
  const provenance = ['method_id', 'scope', 'evidence_role', 'dataset_id', 'fact_version', 'payload_sha256', 'source_artifact_hashes', 'forecast_approved', 'activation_allowed', 'procurement_approved']
  const metadata = [m.id, m.scope, v.schema_version === 'model_review_v2' ? 'historical_result_fresh_test_status_in_details' : 'retained_historical_evaluation_not_new_fit', v.source.dataset_id, v.source.fact_version, v.binding.payload_sha256,
    m.evidence.map(e => `${e.source_path}:${v.sources.find(s => s.path === e.source_path)?.sha256 ?? 'unavailable'}`).join(' | '), false, false, false]
  if (kind === 'evidence') return [[...m.detail.columns, ...provenance], ...m.detail.rows.map(r => [...r, ...metadata])]
  return [['Comparison', 'Label', 'Unit', 'Evaluated series', 'Evaluated value', 'Reference series', 'Reference value', ...provenance],
    ...m.views.flatMap(x => x.labels.map((label, i) => [x.title, label, x.unit, x.observed_label, x.observed[i], x.reference_label, x.reference[i], ...metadata]))]
}

export function installResearchOutcomesPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-forecast'), anchor = host?.querySelector<HTMLElement>('[data-forecast-validation]')
  if (!host || !anchor) return () => {}
  const panel = document.createElement('section')
  panel.id = 'researchOutcomes'; panel.className = 'chart-card outcomes-research'; panel.setAttribute('aria-label', 'Tested methods and improvement review')
  panel.innerHTML = `<style>${PANEL_CSS('researchOutcomes')}#researchOutcomes{overflow-wrap:anywhere}
    #researchOutcomes .ro-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin:12px 0}#researchOutcomes label{font-size:12px;font-weight:600;max-width:100%}
    #researchOutcomes select{display:block;max-width:min(100%,36rem);margin-top:4px}#researchOutcomes .ro-chart{height:340px;position:relative;min-width:0}
    #researchOutcomes .pk-scroll{max-height:380px}#researchOutcomes .ro-next{border-left:3px solid var(--accent);padding-left:12px;margin:16px 0}
    @media(max-width:600px){#researchOutcomes label{width:100%}#researchOutcomes select{width:100%}#researchOutcomes .ro-chart{height:390px}}</style>
    <h2 class="chart-title">Model results and test review</h2><p id="outcomesStatus" role="status">Open Forecast to load the original study outcomes.</p>
    <div class="ro-controls"><label>Method<select id="outcomesMethod" disabled></select></label><button type="button" class="btn btn-secondary" id="outcomesReload">Reload research</button><button type="button" class="btn btn-secondary" id="outcomesExport" disabled>Export comparison CSV</button></div>
    <div id="outcomesBody" hidden><h3 id="outcomesName"></h3><p id="outcomesVerdict" class="pk-lead" hidden>Original test failed</p><p id="outcomesScope" class="pk-lead"></p><p id="outcomesFinding" class="pk-lead"></p><div class="pk-cards" id="outcomesMetrics"></div>
      <div id="outcomesWorkaround" class="ro-next" hidden><h3>What to use now</h3><p id="outcomesWorkaroundUse" class="pk-lead"></p><div id="outcomesWorkaroundAction"></div></div>
      <h3 id="outcomesChartTitle"></h3><div class="ro-chart" id="outcomesChartWrap"><canvas id="outcomesChart" role="img" aria-label="Selected method historical comparison"></canvas></div><p id="outcomesCaption" class="pk-lead"></p>
      <div class="ro-next"><h3>Next supported step</h3><p id="outcomesNext" class="pk-lead"></p></div>
      <p class="pk-lead">Historical research · Original verdicts retained · Fresh backtests are retrospective · No forecast activation or purchase approval.</p>
      <details id="outcomesDetails"><summary>Exact evidence, improvement review and source</summary>
        <h3>Fresh test status</h3><p id="outcomesReproduction" class="pk-lead"></p><h3>Improvement assessment</h3><p id="outcomesAssessment" class="pk-lead"></p><p id="outcomesRequires" class="pk-lead"></p>
        <button type="button" class="btn btn-secondary" id="outcomesEvidenceExport" disabled>Export exact evidence CSV</button>
        <div class="pk-scroll" tabindex="0" role="region" aria-label="Original method evaluation values"><table id="outcomesTable"></table></div>
        <p id="outcomesLimits" class="pk-lead"></p><p id="outcomesSources" class="pk-lead"></p><p id="outcomesIdentity" class="pk-lead"></p>
      </details></div>`
  anchor.before(panel)
  const el = <T extends HTMLElement>(id: string) => panel.querySelector<T>('#outcomes' + id)!
  const select = el<HTMLSelectElement>('Method'), reload = el<HTMLButtonElement>('Reload'), download = el<HTMLButtonElement>('Export'), exact = el<HTMLButtonElement>('EvidenceExport')
  let data: ResearchOutcomes | null = null, chart: Chart | null = null, desired = 'split_total', loaded = false, disposed = false, sequence = 0, controller: AbortController | null = null
  const clear = () => {data = null; chart?.destroy(); chart = null; el('Body').hidden = true; select.disabled = true; download.disabled = true; exact.disabled = true
    for (const id of ['Name', 'Scope', 'Finding', 'Metrics', 'ChartTitle', 'Caption', 'Next', 'WorkaroundUse', 'WorkaroundAction', 'Reproduction', 'Assessment', 'Requires', 'Table', 'Limits', 'Sources', 'Identity']) el(id).replaceChildren()
    el('Workaround').hidden = true}
  const render = () => {
    if (!data) return
    const m = data.methods.find(m => m.id === select.value)!
    desired = m.id
    const x = m.views[0]
    el('Status').textContent = 'Historical research · Gold source controls verified'
    el('Name').textContent = m.name; el('Scope').textContent = m.scope; el('Finding').textContent = m.finding
    const failed = m.status === 'failed_historical_test'
    el('Verdict').hidden = !failed
    const workaround = failed ? MODEL_WORKAROUNDS.get(m.id) : undefined
    el('Workaround').hidden = !workaround
    el('WorkaroundUse').textContent = workaround?.use ?? ''
    el('WorkaroundAction').innerHTML = workaround ? modelWorkaroundButton(m.id, workaround) : ''
    el('Metrics').innerHTML = m.metrics.map(metric => {
      const label = x && [x.observed_label, x.reference_label].includes(metric.label) ? `${metric.label} · ${x.labels[0]}` : metric.label
      return `<div class="pk-card"><span>${esc(label)}</span><strong>${esc(format(metric.value, metric.unit))}</strong><small>${esc(metric.unit)}</small></div>`
    }).join('')
    el('Next').textContent = m.improvement.next_action
    el('Reproduction').textContent = m.reproduction ? `${m.reproduction.status.replaceAll('_', ' ')} · ${m.reproduction.detail}` : 'Retained historical result; no fresh fitting in the original ten-method review.'
    el('Assessment').textContent = `${m.improvement.status.replaceAll('_', ' ')} · ${m.improvement.assessment} Owner: ${m.improvement.owner}. No new challenger specification selected.`
    el('Requires').textContent = 'Requires: ' + m.improvement.requires.join('; ') + '. ' + data.improvement_review.decision_017
    const table = el<HTMLTableElement>('Table'); table.replaceChildren()
    const head = table.createTHead().insertRow()
    m.detail.columns.forEach(label => {const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; head.append(th)})
    const body = table.createTBody()
    m.detail.rows.forEach(row => {const tr = body.insertRow(); row.forEach(value => {tr.insertCell().textContent = value === null ? 'Unavailable' : String(value)})})
    el('Limits').textContent = m.limitations.join(' ')
    el('Sources').textContent = m.evidence.map(e => `${e.source_path} · ${data!.sources.find(s => s.path === e.source_path)?.sha256} · ${e.selectors.join(', ')}`).join(' | ')
    el('Identity').textContent = `Stored study payload ${data.binding.payload_sha256}, ${data.binding.table} v0. Original Gold dataset ${data.source.dataset_id}, fact v${data.source.fact_version}; controls through ${data.source.latest_month}. ${data.source.external_scope}`
    el('ChartTitle').hidden = !x; el('ChartWrap').hidden = !x; el('Caption').hidden = !x
    if (!x) {chart?.destroy(); chart = null; el('Body').hidden = false; select.disabled = false; download.disabled = true; exact.disabled = false; return}
    el('ChartTitle').textContent = x.title
    el('Caption').textContent = `Source: retained study, ${m.scope}. ${x.caption}`
    el<HTMLCanvasElement>('Chart').setAttribute('aria-label', `${x.title}. ${x.observed_label} versus ${x.reference_label}, units ${x.unit}. Exact source rows in Details.`)
    chart?.destroy(); el('Body').hidden = false
    const styles = getComputedStyle(panel), accent = styles.getPropertyValue('--accent').trim() || '#296489', neutral = styles.getPropertyValue('--text-secondary').trim() || '#657989'
    const horizontal = x.labels.length > 6
    el('Chart').parentElement!.style.height = `${Math.max(340, horizontal ? x.labels.length * 26 + 100 : 340)}px`
    chart = new Chart(el<HTMLCanvasElement>('Chart'), {type: 'bar', data: {labels: x.labels.map(label => label.length > (horizontal ? 27 : 38) ? label.slice(0, horizontal ? 24 : 35) + '…' : label), datasets: [
      {label: x.observed_label, data: x.observed, backgroundColor: accent}, {label: x.reference_label, data: x.reference, backgroundColor: neutral},
    ]}, options: {indexAxis: horizontal ? 'y' : 'x', responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'}, tooltip: {callbacks: {title: items => x.labels[items[0]?.dataIndex ?? 0]}}},
      scales: {x: {title: {display: true, text: horizontal ? x.unit : 'Evaluation group (full labels in CSV)'}, beginAtZero: horizontal, ticks: {maxRotation: 60, minRotation: 0, autoSkip: false, font: {size: 10}}},
        y: {title: {display: true, text: horizontal ? 'Evaluation group' : x.unit}, beginAtZero: !horizontal, ticks: {font: {size: 10}}}}}})
    select.disabled = false; download.disabled = false; exact.disabled = false
  }
  const load = async () => {
    const attempt = ++sequence; controller?.abort(); controller = new AbortController(); clear(); reload.disabled = true
    el('Status').textContent = 'Loading and checking retained study outcomes…'
    try {
      const value = await getJson<ResearchOutcomes>('/api/sales/research-outcomes', {signal: controller.signal})
      if (disposed || attempt !== sequence) return
      if (!validResearchOutcomes(value)) throw new Error('Invalid research outcomes')
      data = value; select.replaceChildren()
      for (const m of value.methods) {const option = document.createElement('option'); option.value = m.id; option.textContent = m.name; select.append(option)}
      select.value = value.methods.some(m => m.id === desired) ? desired : value.methods[0].id
      loaded = true; render()
    } catch {
      if (disposed || attempt !== sequence) return
      loaded = false; clear(); el('Status').textContent = 'Study outcomes unavailable. Stored evidence or Gold controls could not be verified. No substitute results were used.'
    } finally {if (!disposed && attempt === sequence) reload.disabled = false}
  }
  const exportCsv = (kind: 'comparison' | 'evidence') => {
    if (!data) return
    const rows = researchOutcomeCsv(data, select.value, kind), csv = rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'})), a = document.createElement('a')
    a.href = url; a.download = `research-${select.value}-${kind}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  const openMethod = (event: Event) => {
    const id = (event as CustomEvent<{id: string}>).detail?.id
    if (typeof id !== 'string') return
    desired = id
    if (data?.methods.some(m => m.id === id)) {select.value = id; render()}
  }
  select.addEventListener('change', render); reload.addEventListener('click', load)
  const openWorkaround = (event: Event) => followModelWorkaround(root, event)
  el('WorkaroundAction').addEventListener('click', openWorkaround)
  download.addEventListener('click', () => exportCsv('comparison')); exact.addEventListener('click', () => exportCsv('evidence'))
  root.addEventListener('medshield:open-research-method', openMethod)
  const off = onPageOpen(root, host, 'forecast', () => {if (!loaded && !reload.disabled) void load()})
  return () => {disposed = true; ++sequence; controller?.abort(); chart?.destroy(); off(); el('WorkaroundAction').removeEventListener('click', openWorkaround); root.removeEventListener('medshield:open-research-method', openMethod); panel.remove()}
}
