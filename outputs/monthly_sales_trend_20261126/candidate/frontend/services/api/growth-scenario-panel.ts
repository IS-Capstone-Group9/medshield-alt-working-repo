import {authenticatedJson} from './api-client'

const ENDPOINT = '/api/planning/growth-scenario'
const SEGMENTS = {government: 'Government', hospital: 'Hospital', private_accounts: 'Private accounts'} as const
const OPTIONS = {cash_first: 'Cash or credit first', stock: 'Stock', staged: 'Staged stock'} as const
type Range = {point: number; low: number; high: number}
type Baseline = {receipts: Range; routine_php: Range; readiness_reserve_php: number}
type Downside = {extra_stock_php: number; carrying_php: number; expiry_php: number; total_stock_cost_php: number; reserve_held_php: number}
type Shortfall = {shortfall_php: number; shortfall_receipts: number; reserve_gap_php: number}
type Result = {
  status: 'growth_scenario'
  input: {growth_pct: number; segments: (keyof typeof SEGMENTS)[]; prepare: keyof typeof OPTIONS; stage_pct?: number; acknowledged: true}
  quarter: string; baseline: Baseline; scenario: Baseline; multiplier: number; share: number
  costs: {prepared_no_growth: Downside; not_prepared_growth: Shortfall; staged: null | {
    stage_pct: number; multiplier: number; scenario: Baseline; prepared_no_growth: Downside; not_prepared_growth: Shortfall; remainder: Shortfall
  }}
  context: {
    government_hospital_change_pct: number; recent_start: string; recent_end: string; comparison_start: string; comparison_end: string
    last_quarter_receipts: {period: string; actual: number; forecast: number; low: number; high: number; covered: boolean}
  }
  assumptions: {
    cost_share: number; cost_share_basis: string; holding_rate: number; months_held: number; shelf_life_months: number
    expiry_rate: number; expiry_basis: string; assumption_reference: string; reserve_basis: string; reserve_period: string
    share_start: string; share_end: string; coverage_pct: number
  }
  source_release: {dataset_id: string; fact_version: number; segment_view: string}
  scenario_only: true; procurement_execution_approved: false
}

const STYLE = `
  #growthScenario{min-width:0;padding:16px;display:grid;gap:16px}
  #growthScenario [hidden]{display:none!important}
  #growthScenario h2,#growthScenario h3,#growthScenario p{margin:0}
  #growthScenario .growth-header,#growthScenario .growth-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px}
  #growthScenario form,#growthScenario [data-result]{display:grid;gap:16px;min-width:0}
  #growthScenario .growth-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:16px}
  #growthScenario fieldset{min-width:0;margin:0;padding:8px 12px 12px;border:1px solid var(--border-strong);border-radius:8px}
  #growthScenario legend{font-weight:650;padding:0 4px}
  #growthScenario label{display:flex;align-items:center;gap:8px;min-height:30px}
  #growthScenario input[type=number]{width:100%;max-width:145px;min-height:40px;padding:6px 8px;color:var(--text-primary);background:var(--bg-card);border:1px solid var(--border-strong);border-radius:6px}
  #growthScenario .growth-muted{color:var(--text-secondary);font-size:var(--text-sm);line-height:1.55}
  #growthScenario .growth-badge{font-weight:650;padding:3px 8px;border-radius:6px;background:var(--amber-light)}
  #growthScenario .growth-card{border:1px solid var(--border);border-radius:8px;padding:12px;min-width:0;overflow-wrap:anywhere}
  #growthScenario .growth-card strong{display:block;margin:4px 0;font-variant-numeric:tabular-nums;font-size:1.15rem}
  #growthScenario .growth-group{display:grid;gap:8px;min-width:0}
  #growthScenario .growth-track{height:8px;background:var(--border);border-radius:4px;position:relative;overflow:hidden}
  #growthScenario .growth-track span{position:absolute;inset-block:0;border-radius:4px;background:var(--text-secondary)}
  #growthScenario .growth-track--scenario span{background:var(--accent)}
  #growthScenario .growth-matrix{width:100%;border-collapse:collapse;table-layout:fixed}
  #growthScenario .growth-matrix th,#growthScenario .growth-matrix td{text-align:left;vertical-align:top;padding:10px;border:1px solid var(--border);overflow-wrap:anywhere}
  #growthScenario .growth-matrix th[scope=row]{width:25%}
  #growthScenario .growth-warning{border-inline-start:3px solid var(--amber);padding-inline-start:8px;font-weight:650}
  #growthScenario .growth-mobile{display:none}
  #growthScenario :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  @media(max-width:640px){
    #growthScenario .growth-grid{grid-template-columns:minmax(0,1fr)}
    #growthScenario .growth-matrix{display:none}
    #growthScenario .growth-mobile{display:grid;gap:8px}
  }`

const esc = (value: string) => value.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]!))
const label = (value: string, name: string, type: 'radio' | 'checkbox', text: string) =>
  `<label><input type="${type}" name="${name}" value="${value}" ${type === 'radio' ? 'required' : ''}> ${text}</label>`
const money = (n: number) => `₱${n.toLocaleString('en-PH', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`
const count = (n: number) => n.toLocaleString('en-PH', {maximumFractionDigits: 1})
const pct = (n: number) => `${n.toLocaleString('en-PH', {maximumFractionDigits: 2})}%`
const interval = (low: number, high: number, format = count) => `${format(low)}–${format(high)}`
const csvCell = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`

function csvRows(value: unknown, path = ''): [string, unknown][] {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value).flatMap(([key, cell]) => csvRows(cell, path ? `${path}.${key}` : key))
  }
  return [[path, Array.isArray(value) ? value.join('; ') : value]]
}

function exportResult(result: Result, calculatedAt: string) {
  const csv = [['field', 'value'], ...csvRows(result), ['calculated_at', calculatedAt]]
    .map(row => row.map(csvCell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv, '\r\n'], {type: 'text/csv;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'medshield-growth-scenario.csv'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const stockCosts = (cost: Downside) => `${money(cost.total_stock_cost_php)} carrying and simulated expiry
  (${money(cost.carrying_php)} carrying, ${money(cost.expiry_php)} expiry) on ${money(cost.extra_stock_php)} extra stock.`
const gap = (cost: Shortfall) => `${count(cost.shortfall_receipts)} receipts and ${money(cost.shortfall_php)} in routine sales value above preparation.`

function render(r: Result) {
  const {baseline: b, scenario: s, context: c, costs, assumptions: a} = r
  const last = c.last_quarter_receipts
  const scale = Math.max(b.receipts.high, s.receipts.high) || 1
  const track = (x: Range) => `<span style="left:${x.low / scale * 100}%;width:${(x.high - x.low) / scale * 100}%"></span>`
  const card = (title: string, value: string, baseline: string) =>
    `<article class="growth-card"><h3>${title}</h3><strong>${value}</strong><p class="growth-muted">Baseline ${baseline}</p></article>`
  const fullPreparation = r.input.prepare === 'cash_first' ? 'Prepare cash or credit' : 'Prepare stock for full growth'
  const covered = `Plan for ${count(s.receipts.point)} receipts and ${money(s.routine_php.point)} in routine sales value.`
  const unused = r.input.prepare === 'cash_first'
    ? `${money(costs.prepared_no_growth.reserve_held_php)} in additional reserve held. Stock carrying and expiry cost ${money(0)}.`
    : stockCosts(costs.prepared_no_growth)
  const uncovered = gap(costs.not_prepared_growth)
  const noGrowth = 'No additional preparation cost.'
  const staged = costs.staged
  const mobile = (title: string, growth: string, noGrowth: string) =>
    `<article class="growth-card"><h4>${title}</h4><p><b>Growth happens</b><br>${growth}</p><p><b>No growth</b><br>${noGrowth}</p></article>`

  return `<div class="growth-group">
    <h3>Recent change</h3>
    <p>Context · Government and hospital recorded net sales changed ${c.government_hospital_change_pct > 0 ? '+' : ''}${pct(c.government_hospital_change_pct)}
      in ${esc(c.recent_start)} to ${esc(c.recent_end)} versus ${esc(c.comparison_start)} to ${esc(c.comparison_end)}.
      In ${esc(last.period)}, ${count(last.actual)} receipts fell ${last.covered ? 'inside' : 'outside'} the normal ${a.coverage_pct}% range
      (${interval(last.low, last.high)}).</p>
    </div>
    <div class="growth-group" aria-label="Receipt range comparison">
      <p>Normal ${a.coverage_pct}% receipts range · ${interval(b.receipts.low, b.receipts.high)}</p>
      <div class="growth-track" aria-hidden="true">${track(b.receipts)}</div>
      <p>Scenario receipts range · ${interval(s.receipts.low, s.receipts.high)}</p>
      <div class="growth-track growth-track--scenario" aria-hidden="true">${track(s.receipts)}</div>
      ${s.receipts.high > b.receipts.high ? `<p class="growth-warning">The scenario range extends above the normal high.${s.receipts.point > b.receipts.high ? ' The scenario point also exceeds it.' : ''}</p>` : ''}
    </div>
    <div class="growth-group">
      <h3>What it would take</h3>
      <div class="growth-grid">
        ${card('Routine delivery receipts', `${count(s.receipts.point)} (${interval(s.receipts.low, s.receipts.high)})`, `${count(b.receipts.point)} (${interval(b.receipts.low, b.receipts.high)})`)}
        ${card('Routine sales value', `${money(s.routine_php.point)} (${interval(s.routine_php.low, s.routine_php.high, money)})`, `${money(b.routine_php.point)} (${interval(b.routine_php.low, b.routine_php.high, money)})`)}
        ${card(`Readiness reserve proxy · ${esc(a.reserve_period)}`, money(s.readiness_reserve_php), money(b.readiness_reserve_php))}
      </div>
    </div>
    <div class="growth-group">
      <h3 id="growth-costs-title">Cost of being wrong</h3>
      <table class="growth-matrix" aria-labelledby="growth-costs-title">
        <thead><tr><th scope="col">Preparation</th><th scope="col">Growth happens</th><th scope="col">No growth</th></tr></thead>
        <tbody>
          <tr><th scope="row">${fullPreparation}</th><td>${covered}</td><td>${unused}</td></tr>
          <tr><th scope="row">Stay at baseline</th><td>${uncovered}</td><td>${noGrowth}</td></tr>
        </tbody>
      </table>
      <div class="growth-mobile">${mobile(fullPreparation, covered, unused)}${mobile('Stay at baseline', uncovered, noGrowth)}</div>
      ${staged ? `<p><b>Stage at +${pct(staged.stage_pct)}.</b> This prepares for ${count(staged.not_prepared_growth.shortfall_receipts)} additional receipts
        and ${money(staged.not_prepared_growth.shortfall_php)} in additional routine sales value.
        With no growth, the cost is ${stockCosts(staged.prepared_no_growth)}
        At full growth, the gap is ${gap(staged.remainder)}</p>` : ''}
    </div>
    <div class="growth-group growth-muted">
      <p>Assumptions · +${pct(r.input.growth_pct)} for ${r.input.segments.map(segment => SEGMENTS[segment]).join(', ')}.
        Those segments account for ${pct(r.share * 100)} of eligible recorded net sales (${esc(a.share_start)} to ${esc(a.share_end)}).
        The scenario scales every baseline by ${Number(r.multiplier.toFixed(6))}×.</p>
      <p>Stock uses a ${pct(a.cost_share * 100)} acquisition-cost share (${esc(a.cost_share_basis)}) and a
        ${pct(a.holding_rate * 100)} annual holding rate for ${a.months_held} months. The replay used a
        ${a.shelf_life_months}-month shelf life and yielded ${pct(a.expiry_rate * 100)} simulated expiry (${esc(a.expiry_basis)}).
        Cost assumptions follow decision 019.</p>
      <p>${esc(a.reserve_basis)}. Source · ${esc(r.source_release.dataset_id)}, Gold v${r.source_release.fact_version}.</p>
    </div>`
}

export function installGrowthScenarioPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-inventory')
  if (!page || page.querySelector('#growthScenario')) return () => {}
  const panel = document.createElement('section')
  panel.id = 'growthScenario'
  panel.className = 'chart-card'
  panel.setAttribute('aria-labelledby', 'growth-scenario-title')
  panel.innerHTML = `<style>${STYLE}</style>
    <div class="growth-header"><h2 class="chart-title" id="growth-scenario-title">Growth scenario</h2><span class="growth-badge">Scenario · not a forecast</span></div>
    <form>
      <p data-quarter>Planning quarter · Next quarter after the recorded baseline</p>
      <div class="growth-grid">
        <fieldset><legend>Growth assumption</legend>
          ${[20, 50, 100].map(g => label(String(g), 'growth', 'radio', `+${g}%`)).join('')}
          ${label('custom', 'growth', 'radio', 'Custom')}
          <label data-custom hidden>Custom growth (%) <input type="number" name="custom" step="any" max="200" required disabled></label>
        </fieldset>
        <fieldset><legend>Buyer segments</legend>
          ${Object.entries(SEGMENTS).map(([key, text]) => label(key, 'segments', 'checkbox', text)).join('')}
        </fieldset>
        <fieldset><legend>Prepare with</legend>
          ${Object.entries(OPTIONS).map(([key, text]) => label(key, 'prepare', 'radio', text)).join('')}
          <label data-stage hidden>Stage growth (%) <input type="number" name="stage" step="any" required disabled></label>
        </fieldset>
      </div>
      <label><input type="checkbox" name="acknowledged" required> I acknowledge that these inputs are scenario assumptions.</label>
      <div class="growth-actions"><button class="btn btn-primary" type="submit">Calculate</button>
        <button class="btn btn-secondary" type="button" data-export disabled>Export CSV</button></div>
    </form>
    <p role="status" aria-live="polite" hidden></p>
    <div data-result hidden></div>
    <p class="growth-muted">Scenario only. Authorizes no purchase. Growth % is the planner’s input, not a prediction.</p>`
  page.append(panel)

  const form = panel.querySelector('form')!
  const status = panel.querySelector<HTMLElement>('[role=status]')!
  const quarter = form.querySelector<HTMLElement>('[data-quarter]')!
  const custom = form.querySelector<HTMLInputElement>('[name=custom]')!
  const stage = form.querySelector<HTMLInputElement>('[name=stage]')!
  const calculate = form.querySelector<HTMLButtonElement>('[type=submit]')!
  const exportButton = form.querySelector<HTMLButtonElement>('[data-export]')!
  const resultElement = panel.querySelector<HTMLElement>('[data-result]')!
  let request: AbortController | undefined
  let current: {result: Result; timestamp: string} | undefined

  function setStatus(text: string) {
    status.textContent = text
    status.hidden = !text
  }

  function resetResult() {
    request?.abort()
    request = undefined
    current = undefined
    resultElement.replaceChildren()
    resultElement.hidden = true
    exportButton.disabled = true
    calculate.disabled = false
    calculate.textContent = 'Calculate'
    quarter.textContent = 'Planning quarter · Next quarter after the recorded baseline'
    setStatus('')
  }

  function edit() {
    resetResult()
    const selected = new FormData(form)
    custom.disabled = selected.get('growth') !== 'custom'
    custom.closest('label')!.hidden = custom.disabled
    stage.disabled = selected.get('prepare') !== 'staged'
    stage.closest('label')!.hidden = stage.disabled
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(form)
    const growth_pct = Number(data.get('growth') === 'custom' ? data.get('custom') : data.get('growth'))
    const segments = data.getAll('segments')
    const prepare = data.get('prepare')
    const stage_pct = Number(data.get('stage'))
    resetResult()
    if (!(growth_pct > 0 && growth_pct <= 200)) return setStatus('Enter growth above 0% and up to 200%.')
    if (!segments.length) return setStatus('Select at least one buyer segment.')
    if (prepare === 'staged' && !(stage_pct > 0 && stage_pct < growth_pct)) return setStatus('Enter staged growth above 0% and below full growth.')
    const pending = new AbortController()
    request = pending
    calculate.disabled = true
    setStatus('Calculating growth scenario…')
    try {
      const result = await authenticatedJson<Result>(ENDPOINT, {
        method: 'POST', headers: {'Content-Type': 'application/json'}, signal: pending.signal,
        body: JSON.stringify({growth_pct, segments, prepare, ...(prepare === 'staged' ? {stage_pct} : {}), acknowledged: data.has('acknowledged')}),
      })
      if (request !== pending) return
      if (result.status !== 'growth_scenario' || !result.scenario_only || result.procurement_execution_approved !== false) throw new Error('Invalid scenario')
      resultElement.innerHTML = render(result)
      resultElement.hidden = false
      current = {result, timestamp: new Date().toISOString()}
      quarter.textContent = `Planning quarter · ${result.quarter}`
      exportButton.disabled = false
      setStatus('Growth scenario calculated.')
    } catch {
      if (request !== pending) return
      resetResult()
      calculate.textContent = 'Retry'
      setStatus('Growth scenario unavailable. Retry.')
    } finally {
      if (request === pending) {
        request = undefined
        calculate.disabled = false
      }
    }
  }

  form.addEventListener('input', edit)
  form.addEventListener('change', edit)
  form.addEventListener('submit', submit)
  exportButton.addEventListener('click', () => {
    if (current) exportResult(current.result, current.timestamp)
  })
  return () => {
    request?.abort()
    request = undefined
    panel.remove()
  }
}
