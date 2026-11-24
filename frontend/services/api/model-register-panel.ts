import {getJson} from './api-client'
import {PANEL_CSS, esc, onPageOpen} from './panel-kit'
import {MODEL_WORKAROUNDS, followModelWorkaround, modelWorkaroundButton} from './model-workarounds'

type Status = 'kept' | 'failed' | 'waiting' | 'benchmark'
type Filter = Exclude<Status, 'failed'> | 'all' | 'focus'
type Model = {name: string; layer: string; status: Status; result: string; use: string; evidence: string; research_method_id?: string}
type Register = {version: string; models: Model[]; note: string}
type FocusResult = {name: string; layer: string; status: string; result: string}
const LABEL: Record<Status, string> = {kept: 'Retained method', failed: 'Failed test', waiting: 'Waiting for new months', benchmark: 'Benchmark (lost)'}
const TAG: Record<Status, string> = {kept: 'pk-pass', failed: 'pk-fail', waiting: 'pk-wait', benchmark: ''}
const FILTER_LABEL: Record<Filter, string> = {...LABEL, all: 'All', focus: 'Study focus'}
const STUDY_FOCUS: ReadonlyMap<string, FocusResult> = new Map([
  ['split_total', {
    name: 'Sales by delivery size', layer: 'Descriptive', status: 'SO1 · Recorded breakdown',
    result: 'Recorded totals for routine and large deliveries.',
  }],
  ['abc_classifiers', {
    name: 'Prior-year ABC versus XGBoost', layer: 'Evaluation', status: 'SO2 · ABC comparison',
    result: 'The prior-year class performed better in validation.',
  }],
  ['surge_alerts', {
    name: 'Disease and weather preparedness calendar', layer: 'Planning', status: 'SO3 · Seasonal preparedness',
    result: 'Observed seasonal patterns for preparedness review.',
  }],
])
const ARCHIVED_TESTS: ReadonlySet<string> = new Set([
  'day15', 'signals', 'category_link', 'weather_ranges', 'typhoon_disruption', 'segment_chance',
  'product_survival', 'readiness_reserve', 'calendar_timing', 'demand_profile', 'volatility_ranges',
])
// Earlier gateway registers shipped these four entries before assigning research links.
const LEGACY_REVIEW_IDS: ReadonlyMap<string, string> = new Map([
  ['Calendar timing of large orders', 'calendar_timing'],
  ['Demand profile as a planning guide', 'demand_profile'],
  ['ABC classifiers (XGBoost, logistic)', 'abc_classifiers'],
  ['Volatility-scaled ranges (PD3)', 'volatility_ranges'],
])

/** Forecast page: selected study results and the remaining methods. Full test evidence is in Research. */
export function installModelRegisterPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-forecast')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card'; panel.id = 'modelRegister'
  panel.innerHTML = `<style>${PANEL_CSS('modelRegister')}
    #modelRegister .mr-controls{display:flex;flex-wrap:wrap;gap:var(--space-3);align-items:center;margin:var(--space-3) 0}
    #modelRegister td:first-child{min-width:12rem;font-weight:600}#modelRegister td.mr-use{color:var(--text-secondary)}
    #modelRegister .mr-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
    #modelRegister .mr-focus{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 45%,transparent);background:color-mix(in srgb,var(--accent) 7%,transparent)}
    #modelRegister .mr-count{font-variant-numeric:tabular-nums;opacity:.85;margin-left:4px}</style>
    <h2 class="chart-title">Models tested</h2>
    <p class="pk-lead">Study focus shows the current results for SO1–SO3. Open the test archive to review the original tests.</p>
    <p id="modelRegisterStatus" role="status">Open Forecast Modeling to load the model list.</p>
    <div id="modelRegisterBody" hidden>
      <div class="pk-cards" id="modelRegisterCards"></div>
      <div class="mr-controls"><div class="pk-seg" id="modelRegisterFilter" role="group" aria-label="Filter models"></div>
        <label style="font-size:12px;font-weight:600;color:var(--text-secondary)">Search <input type="search" id="modelRegisterSearch" placeholder="e.g. forecast, weather"></label>
        <button type="button" class="btn btn-secondary" data-open-test-archive>Open test archive</button></div>
      <p id="modelRegisterShown" class="pk-lead" aria-live="polite"></p>
      <div class="pk-scroll" tabindex="0" role="region" aria-label="Models tested table"><table><thead><tr><th scope="col" id="modelRegisterNameHeading">Model</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col" id="modelRegisterResultHeading">Result against its rule</th><th scope="col">Used for</th></tr></thead><tbody id="modelRegisterRows"></tbody></table></div>
      <p class="pk-lead" id="modelRegisterNote" style="font-size:11px"></p>
    </div>`
  ;(host.querySelector<HTMLElement>('#forecastAccuracy') ?? host).append(panel)
  const el = (id: string) => panel.querySelector<HTMLElement>('#modelRegister' + id)!
  const search = el('Search') as HTMLInputElement
  const reviewRow = (model: Model) => {
    const id = model.research_method_id ?? ''
    const studyId = id || LEGACY_REVIEW_IDS.get(model.name) || ''
    const outcome = model.status === 'failed' ? STUDY_FOCUS.get(studyId) : undefined
    const archived = model.status === 'failed' && ARCHIVED_TESTS.has(studyId)
    const workaround = outcome ? MODEL_WORKAROUNDS.get(studyId) : undefined
    return {model, id, studyId, outcome, archived, workaround, display: outcome ?? model, status: outcome?.status ?? LABEL[model.status], use: workaround?.use ?? model.use}
  }
  let listed: ReturnType<typeof reviewRow>[] = [], filter: Filter = 'focus', loaded = false, disposed = false, controller: AbortController | null = null
  const renderRows = () => {
    const focusView = filter === 'focus'
    el('NameHeading').textContent = focusView ? 'Study result' : 'Model or study result'
    el('ResultHeading').textContent = focusView ? 'Current result' : 'Result'
    const term = search.value.trim().toLowerCase()
    const rows = listed.filter(({model, outcome, workaround, display, status, use}) =>
      (filter === 'all' || model.status === filter || (focusView && outcome))
      && (!term || `${model.name} ${display.name} ${display.layer} ${display.result} ${use} ${status} ${workaround?.label ?? ''}`.toLowerCase().includes(term)))
    el('Rows').innerHTML = rows.map(({model: m, id, studyId, outcome, workaround, display, status, use}) => {
      const comparison = m.name === 'SARIMA' ? '<button type="button" class="btn btn-secondary" data-open-sarima>View comparison</button>'
        : m.name === 'Seasonal naive' ? '<button type="button" class="btn btn-secondary" data-open-seasonal>View comparison</button>' : ''
      const evidence = id ? `<button type="button" class="btn btn-secondary" data-open-research-method="${esc(id)}">${outcome ? 'View original test' : 'View results and next step'}</button>` : ''
      const action = workaround ? modelWorkaroundButton(studyId, workaround) : ''
      const buttons = action + comparison + evidence
      const tag = outcome ? 'mr-focus' : TAG[m.status]
      return `<tr><td>${esc(display.name)}</td><td>${esc(display.layer)}</td><td><span class="pk-tag ${tag}">${esc(status)}</span></td><td><span class="mr-result">${esc(display.result)}</span></td><td class="mr-use">${esc(use)}${buttons ? `<div class="mr-actions">${buttons}</div>` : ''}</td></tr>`
    }).join('')
      || '<tr><td colspan="5">No models match.</td></tr>'
    el('Shown').textContent = `Showing ${rows.length} of ${listed.length} models.`
    el('Filter').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)))
  }
  const render = (v: Register) => {
    listed = v.models.map(reviewRow).filter(row => !row.archived)
    const counts = {all: listed.length, focus: 0, kept: 0, benchmark: 0, waiting: 0}
    for (const {model, outcome} of listed) {
      if (outcome) counts.focus++
      else if (model.status !== 'failed') counts[model.status]++
    }
    if (!counts.focus && filter === 'focus') filter = 'all'
    const card = (label: string, n: number, note: string) => `<div class="pk-card"><span>${label}</span><strong>${n}</strong><small>${note}</small></div>`
    el('Cards').innerHTML = card('Study focus', counts.focus, 'Results selected for SO1–SO3')
      + card('Moved to Research', v.models.length - listed.length, 'Original tests in the archive')
    el('Filter').innerHTML = (['focus', 'all', 'kept', 'benchmark', 'waiting'] as const).map(s =>
      `<button type="button" data-filter="${s}">${FILTER_LABEL[s]}<span class="mr-count">${counts[s]}</span></button>`).join('')
    el('Note').textContent = `${v.note} Register version ${v.version}; full evidence in docs/MODEL_REGISTER.md.`
    renderRows(); el('Body').hidden = false; el('Status').hidden = true
  }
  el('Filter').addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]'); if (b) { filter = b.dataset.filter as Filter; renderRows() } })
  search.addEventListener('input', renderRows)
  const openComparison = (event: Event) => {
    const trigger = (event.target as HTMLElement).closest('[data-open-sarima], [data-open-seasonal], [data-open-research-method], [data-open-test-archive]')
    if (!trigger) return
    root.querySelector<HTMLButtonElement>('#forecastTask-2')?.click()
    const study = trigger.getAttribute('data-open-research-method')
    const comparison = root.querySelector<HTMLElement>(study || trigger.hasAttribute('data-open-test-archive') ? '#researchOutcomes' : trigger.hasAttribute('data-open-seasonal') ? '#seasonalComparison' : '#sarimaComparison')
    if (study) root.dispatchEvent(new CustomEvent('medshield:open-research-method', {detail: {id: study}}))
    const details = comparison?.closest('details')
    if (details) details.open = true
    const heading = comparison?.querySelector<HTMLElement>('h2')
    if (heading) {heading.tabIndex = -1; heading.focus()}
  }
  panel.addEventListener('click', openComparison)
  const openWorkaround = (event: Event) => followModelWorkaround(root, event)
  el('Rows').addEventListener('click', openWorkaround)
  const load = async () => {
    if (disposed || loaded) return
    loaded = true; controller = new AbortController(); el('Status').hidden = false; el('Status').textContent = 'Loading the model list…'
    try { const v = await getJson<Register>('/api/models/register', {signal: controller.signal}); if (!disposed) render(v) }
    catch { if (disposed || controller.signal.aborted) return; loaded = false; el('Status').textContent = 'Model list unavailable. Please try again.' }
  }
  const off = onPageOpen(root, host, 'forecast', () => void load())
  return () => { disposed = true; controller?.abort(); off(); panel.removeEventListener('click', openComparison); el('Rows').removeEventListener('click', openWorkaround); panel.remove() }
}
