import {getJson} from './api-client'
import {PANEL_CSS, esc, onPageOpen} from './panel-kit'
import {MODEL_WORKAROUNDS, followModelWorkaround, modelWorkaroundButton} from './model-workarounds'

type Status = 'kept' | 'failed' | 'waiting' | 'benchmark'
type Filter = Exclude<Status, 'failed'> | 'all' | 'focus'
type Model = {name: string; layer: string; status: Status; result: string; use: string; evidence: string; research_method_id?: string
  study_date?: string | null; status_authority?: string; planning_use_approved?: boolean}
type Register = {version: string; models: Model[]; note: string; reviewed?: {date: string; against: string; sales_cutoff: string}}
type FocusResult = {name: string; layer: string; status: string; result: string}
const LABEL: Record<Status, string> = {kept: 'Retained method', failed: 'Failed test', waiting: 'Waiting for new months', benchmark: 'Benchmark (lost)'}
const FILTER: Record<Filter, string> = {focus: 'Study focus', all: 'All', kept: 'Retained', waiting: 'Waiting', benchmark: 'Benchmarks'}
const TAG: Record<Status, string> = {kept: 'pk-pass', failed: 'pk-fail', waiting: 'pk-wait', benchmark: ''}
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
const PAGE_SIZE = 6

/** Study focus and remaining methods, with results in context. Archived test evidence is in Research. */
export function installModelRegisterPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-forecast')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card'; panel.id = 'modelRegister'
  panel.innerHTML = `<style>${PANEL_CSS('modelRegister')}
    #modelRegister .mr-focus{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 45%,transparent);background:color-mix(in srgb,var(--accent) 7%,transparent)}</style>
    <div class="forecast-heading forecast-heading-between"><h2 class="chart-title">Model research</h2><p id="modelRegisterVersion"></p></div>
    <div class="forecast-reference-note"><strong>Six-month average remains the sales reference</strong><p>Disease and weather inform planning.</p></div>
    <p id="modelRegisterStatus" role="status">Open Sales Forecasts to load the model list.</p>
    <div id="modelRegisterBody" hidden>
      <div class="forecast-split forecast-register-layout"><div>
      <div class="forecast-heading forecast-heading-between forecast-register-controls"><h3 class="chart-title">Methods tested</h3>
        <label>Search methods <input type="search" id="modelRegisterSearch"></label>
        <button type="button" class="btn btn-secondary" data-open-test-archive>Open test archive</button></div>
      <div class="pk-seg" id="modelRegisterFilter" role="group" aria-label="Filter models"></div>
      <div class="pk-scroll" tabindex="0" role="region" aria-label="Models tested table"><table><thead><tr><th scope="col" id="modelRegisterNameHeading">Method</th><th scope="col">Status</th><th scope="col" id="modelRegisterResultHeading">Result</th></tr></thead><tbody id="modelRegisterRows"></tbody></table></div>
      <div class="forecast-card-footer"><p id="modelRegisterShown" class="pk-lead" aria-live="polite"></p><div class="forecast-pagination"><button type="button" class="btn btn-secondary" id="modelRegisterPrev" aria-label="Previous methods">‹</button><button type="button" class="btn btn-secondary" id="modelRegisterNext" aria-label="Next methods">›</button></div></div>
      </div><aside class="forecast-side-card" id="modelRegisterDetail" aria-label="Selected method details" hidden></aside></div>
      <details class="chart-method"><summary>Register source and limits</summary><p class="pk-lead" id="modelRegisterNote"></p></details>
    </div>`
  ;(host.querySelector<HTMLElement>('#forecastAccuracy') ?? host).append(panel)
  const el = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#modelRegister' + id)!
  const search = el<HTMLInputElement>('Search')
  const reviewRow = (model: Model) => {
    const id = model.research_method_id ?? ''
    const studyId = id || LEGACY_REVIEW_IDS.get(model.name) || ''
    const outcome = model.status === 'failed' ? STUDY_FOCUS.get(studyId) : undefined
    const archived = model.status === 'failed' && ARCHIVED_TESTS.has(studyId)
    const workaround = outcome ? MODEL_WORKAROUNDS.get(studyId) : undefined
    return {model, id, studyId, outcome, archived, workaround, display: outcome ?? model, status: outcome?.status ?? LABEL[model.status], use: workaround?.use ?? model.use}
  }
  type Row = ReturnType<typeof reviewRow>
  let listed: Row[] = [], filter: Filter = 'focus', loaded = false, disposed = false, controller: AbortController | null = null
  let pageIndex = 0, selected: Row | undefined
  const tag = (row: Row) => `<span class="pk-tag ${row.outcome ? 'mr-focus' : TAG[row.model.status]}">${esc(row.status)}</span>`
  const action = ({model, id, studyId, outcome, workaround}: Row) => {
    const benchmark = model.name === 'SARIMA' ? 'data-open-sarima'
      : model.name === 'Seasonal naive' ? 'data-open-seasonal'
      : model.name.startsWith('Prophet') ? 'data-open-prophet' : ''
    return (workaround ? modelWorkaroundButton(studyId, workaround) : '')
      + (benchmark ? `<button type="button" class="forecast-link" ${benchmark}>View comparison</button>` : '')
      + (id ? `<button type="button" class="forecast-link" data-open-research-method="${esc(id)}">${outcome ? 'View original test' : 'View results and next step'}</button>` : '')
  }
  const renderDetail = () => {
    const detail = el('Detail')
    detail.hidden = !selected
    if (!selected) { detail.replaceChildren(); return }
    const {display, use} = selected
    detail.innerHTML = `<div class="forecast-heading forecast-heading-between"><h3 class="chart-title">${esc(display.name)}</h3><button type="button" class="btn btn-secondary" data-register-close aria-label="Close method details">×</button></div>
      <p>${tag(selected)}</p>
      <dl><dt>Used for</dt><dd>${esc(use)}</dd><dt>Historical result</dt><dd>${esc(display.result)}</dd><dt>Analysis type</dt><dd>${esc(display.layer)}</dd>`
      + `<dt>Study date</dt><dd>${esc(selected.model.study_date ?? 'Undated register entry')}</dd>`
      + `<dt>Status authority</dt><dd>${esc(selected.model.status_authority ?? '—')}</dd>`
      + `<dt>Planning use</dt><dd>${selected.model.planning_use_approved ? 'Permitted for planning (not forecast or purchase approval)' : 'Not approved for planning'}</dd></dl>
      <p class="forecast-candidate">Historical evidence · Separate approval required</p>`
  }
  const renderRows = () => {
    const focusView = filter === 'focus'
    el('NameHeading').textContent = focusView ? 'Study result' : 'Method or study result'
    el('ResultHeading').textContent = focusView ? 'Current result' : 'Result'
    const term = search.value.trim().toLowerCase()
    const rows = listed.filter(({model, outcome, workaround, display, status, use}) =>
      (filter === 'all' || model.status === filter || (focusView && outcome))
      && (!term || `${model.name} ${display.name} ${display.layer} ${display.result} ${use} ${status} ${workaround?.label ?? ''}`.toLowerCase().includes(term)))
    const start = pageIndex * PAGE_SIZE
    const visible = rows.slice(start, start + PAGE_SIZE)
    if (!selected || !visible.includes(selected)) selected = visible[0]
    el('Rows').innerHTML = visible.map(row => `<tr class="${row === selected ? 'forecast-register-selected' : ''}">
      <th scope="row"><button type="button" class="forecast-link" data-register-model="${listed.indexOf(row)}" aria-controls="modelRegisterDetail" aria-pressed="${row === selected}">${esc(row.display.name)}</button></th>
      <td>${tag(row)}</td>
      <td>${esc(row.display.result)}<div class="forecast-register-actions">${action(row)}</div></td></tr>`).join('')
      || '<tr><td colspan="3">No models match.</td></tr>'
    el('Shown').textContent = rows.length <= PAGE_SIZE ? `Showing ${rows.length} of ${listed.length} models.` : `Showing ${start + 1}–${start + visible.length} of ${rows.length} matching methods.`
    el<HTMLButtonElement>('Prev').disabled = pageIndex === 0
    el<HTMLButtonElement>('Next').disabled = start + PAGE_SIZE >= rows.length
    el('Filter').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)))
    renderDetail()
  }
  const render = (v: Register) => {
    listed = v.models.map(reviewRow).filter(row => !row.archived)
    const counts = {all: listed.length, focus: 0, kept: 0, benchmark: 0, waiting: 0}
    for (const {model, outcome} of listed) {
      if (outcome) counts.focus++
      else if (model.status !== 'failed') counts[model.status]++
    }
    if (!counts.focus && filter === 'focus') filter = 'all'
    el('Version').textContent = `Recorded tests · Register ${v.version}${v.reviewed ? ` · reviewed ${v.reviewed.date} against ${v.reviewed.against} · sales through ${v.reviewed.sales_cutoff}` : ''}`
    el('Filter').innerHTML = (['focus', 'all', 'kept', 'benchmark', 'waiting'] as const).map(s =>
      `<button type="button" data-filter="${s}">${FILTER[s]} ${counts[s]}</button>`).join('')
    const archived = v.models.length - listed.length
    el('Note').textContent = `${archived ? `${archived} original tests are in the test archive. ` : ''}${v.note} Register version ${v.version}; full evidence in docs/MODEL_REGISTER.md.`
    renderRows(); el('Body').hidden = false; el('Status').hidden = true
  }
  el('Filter').addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]')
    if (!button) return
    filter = button.dataset.filter as Filter
    pageIndex = 0
    renderRows()
  })
  search.addEventListener('input', () => { pageIndex = 0; renderRows() })
  const turnPage = (by: number) => {
    pageIndex += by
    renderRows()
    const same = el<HTMLButtonElement>(by > 0 ? 'Next' : 'Prev')
    if (same.disabled) el<HTMLButtonElement>(by > 0 ? 'Prev' : 'Next').focus()
  }
  el('Prev').addEventListener('click', () => turnPage(-1))
  el('Next').addEventListener('click', () => turnPage(1))
  const rowButton = (index: number) => el('Rows').querySelector<HTMLElement>(`[data-register-model="${index}"]`)
  el('Rows').addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-register-model]')
    if (!button) return
    const index = Number(button.dataset.registerModel)
    selected = listed[index]
    renderRows()
    rowButton(index)?.focus()
  })
  el('Detail').addEventListener('click', event => {
    if (!(event.target as HTMLElement).closest('[data-register-close]')) return
    el('Detail').hidden = true
    if (selected) rowButton(listed.indexOf(selected))?.focus()
  })
  const openComparison = (event: Event) => {
    const trigger = (event.target as HTMLElement).closest('[data-open-sarima], [data-open-seasonal], [data-open-prophet], [data-open-research-method], [data-open-test-archive]')
    if (!trigger) return
    root.querySelector<HTMLButtonElement>('#forecastTask-2')?.click()
    const study = trigger.getAttribute('data-open-research-method')
    const comparison = root.querySelector<HTMLElement>(
      study || trigger.hasAttribute('data-open-test-archive') ? '#researchOutcomes'
      : trigger.hasAttribute('data-open-prophet') ? '#prophetComparison'
      : trigger.hasAttribute('data-open-seasonal') ? '#seasonalComparison' : '#sarimaComparison',
    )
    if (study) root.dispatchEvent(new CustomEvent('medshield:open-research-method', {detail: {id: study}}))
    for (let closed = comparison?.closest<HTMLDetailsElement>('details:not([open])'); closed; closed = comparison?.closest<HTMLDetailsElement>('details:not([open])')) closed.open = true
    const heading = comparison?.querySelector<HTMLElement>('h2')
    if (heading) { heading.tabIndex = -1; heading.focus() }
  }
  panel.addEventListener('click', openComparison)
  el('Rows').addEventListener('click', event => followModelWorkaround(root, event))
  const load = async () => {
    if (disposed || loaded) return
    loaded = true; controller = new AbortController(); el('Status').hidden = false; el('Status').textContent = 'Loading the model list…'
    try { const v = await getJson<Register>('/api/models/register', {signal: controller.signal}); if (!disposed) render(v) }
    catch { if (disposed || controller.signal.aborted) return; loaded = false; el('Status').textContent = 'Model list unavailable. Please try again.' }
  }
  const off = onPageOpen(root, host, 'forecast', () => void load())
  return () => { disposed = true; controller?.abort(); off(); panel.remove() }
}
