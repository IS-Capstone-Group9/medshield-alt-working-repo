import {getJson} from './api-client'

type PolicyFamily = {family: string; xyz_class: string; service_target: number; monthly_demand_php: number; safety_stock_php: number
  order_up_to_php: number; months_of_cover: number}
type ClassSummary = {family_months: number; cycle_service: number; fill_rate: number | null}
type PolicyData = {origin_period: string; class_year: number; lead_days: number; families: PolicyFamily[]
  totals: {families: number; monthly_demand_php: number; safety_stock_php: number; order_up_to_php: number}
  backtest: ClassSummary & {first_origin: string; last_origin: string; pooled_target: number; by_class: Record<string, ClassSummary>
    uniform_rule: {months_of_cover: number; stock_saving: number} | null}
  mapping: {sha256: string}}

const peso = (value: number) => '₱' + Math.round(value).toLocaleString('en-PH')
const pct = (value: number | null) => value === null ? '—' : (100 * value).toFixed(1) + '%'
const CLASS_NAME: Record<string, string> = {X: 'steady', Y: 'variable', Z: 'erratic'}
const csvCell = (value: string | number) => { const s = String(value); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }

/** O4 candidate: stock levels from tested models (queued re-test R6). Pesos at sales value, never purchase orders. */
export function installPrescriptivePolicyPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-inventory')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card'
  panel.id = 'stockPolicy'
  panel.innerHTML = `<style>
    #stockPolicy{min-width:0}#stockPolicy .policy-scroll{overflow:auto;max-width:100%;margin:var(--space-3) 0}
    #stockPolicy th,#stockPolicy td{padding:var(--space-2) var(--space-3);font-size:12px;white-space:nowrap}
    #stockPolicy th:first-child,#stockPolicy td:first-child{min-width:180px;max-width:260px;white-space:normal;overflow-wrap:anywhere}
    #stockPolicy p{line-height:1.5;margin:var(--space-2) 0}
    #stockPolicy .policy-controls,#stockPolicy .policy-pagination{display:flex;gap:var(--space-3);flex-wrap:wrap;align-items:center;margin:var(--space-3) 0}
    #stockPolicy label{display:inline-grid;gap:var(--space-1);font-size:12px;font-weight:600;color:var(--text-secondary);max-width:100%}
    #stockPolicy select{height:var(--control-h);max-width:100%;padding:var(--space-1) var(--space-2);border:1px solid var(--border);border-radius:var(--radius-control);background:var(--bg-card,#fff);color:var(--text-primary)}
    #stockPolicy .policy-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-3);margin:var(--space-3) 0}
    #stockPolicy .policy-card{padding:var(--space-3) var(--space-4);border:1px solid var(--border);border-radius:var(--radius-card);min-width:0}
    #stockPolicy .policy-card span{display:block;font-size:12px;font-weight:600;color:var(--text-secondary)}
    #stockPolicy .policy-card strong{display:block;font-size:20px;margin-top:var(--space-1);color:var(--text-primary);overflow-wrap:anywhere}
    #stockPolicy details{margin:var(--space-3) 0}#stockPolicy summary{cursor:pointer;font-weight:600;padding:var(--space-2) 0}
    #stockPolicy :is(button,select,summary):focus-visible{outline:2px solid var(--accent);outline-offset:2px}
    @media(max-width:900px){#stockPolicy .policy-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:650px){#stockPolicy .policy-cards{grid-template-columns:1fr}}</style>
    <h2 class="chart-title">Recommended stock levels from sales history</h2>
    <p>Candidate for review · not a purchase order. Suggested stock levels for high-value product families, in pesos, not packs.</p>
    <details><summary>How these levels are set</summary><p>Expected demand is the six-month average (the forecast no other model beat). Safety stock covers the family's own past forecast misses: 95% of months for steady and variable families, 90% for erratic ones. The supplier lead time is an assumption until the company confirms it.</p></details>
    <div class="policy-controls">
      <label>Supplier lead time (assumption)<select id="stockPolicyLead"><option value="7">7 days</option><option value="14" selected>14 days</option><option value="30">30 days</option></select></label>
      <button type="button" class="btn btn-secondary" id="stockPolicyExport" disabled>Export CSV</button>
    </div>
    <p id="stockPolicyStatus" role="status">Open Prescriptive Planning to load recommended stock levels.</p>
    <div class="policy-cards" id="stockPolicyCards" hidden></div>
    <p id="stockPolicyBacktest" hidden></p>
    <details id="stockPolicyBacktestMore" hidden><summary>How the past-months test worked</summary><p id="stockPolicyBacktestDetail"></p></details>
    <details id="stockPolicyFamilyDetails" hidden><summary>Stock levels by family</summary>
      <div class="policy-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Recommended stock level per product family"><table id="stockPolicyTable" class="product-table"></table></div>
      <div class="policy-pagination"><p id="stockPolicyFamilyStatus" role="status" aria-live="polite"></p><button type="button" class="btn btn-secondary" id="stockPolicyFamilyPrevious" aria-controls="stockPolicyTable" disabled>Previous families</button><button type="button" class="btn btn-secondary" id="stockPolicyFamilyNext" aria-controls="stockPolicyTable" disabled>Next families</button></div>
    </details>`
  const anchor = host.querySelector(':scope > [data-planning]')
  if (anchor) anchor.before(panel); else host.prepend(panel)
  const el = <T extends HTMLElement>(id: string) => panel.querySelector<T>('#stockPolicy' + id)!
  const lead = el<HTMLSelectElement>('Lead'), exportButton = el<HTMLButtonElement>('Export')
  let data: PolicyData | null = null, loadedLead = '', disposed = false, controller: AbortController | null = null
  const pageSize = 10
  let familyPage = 0

  const renderFamilies = () => {
    if (!data) return
    const start = familyPage * pageSize, end = Math.min(start + pageSize, data.families.length)
    const table = el<HTMLTableElement>('Table'); table.replaceChildren()
    const head = table.createTHead().insertRow()
    for (const [label, num] of [['Family', false], ['Steadiness', false], ['Target', true], ['Expected monthly demand', true], ['Safety stock', true], ['Stock to hold', true], ['Months of cover', true]] as const) {
      const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; th.classList.toggle('num', num); head.append(th)
    }
    const body = table.createTBody()
    for (const f of data.families.slice(start, end)) {
      const tr = body.insertRow()
      ;[[f.family, false], [`${f.xyz_class} (${CLASS_NAME[f.xyz_class]})`, false], [pct(f.service_target), true], [peso(f.monthly_demand_php), true],
        [peso(f.safety_stock_php), true], [peso(f.order_up_to_php), true], [f.months_of_cover.toFixed(1), true]].forEach(([text, num]) => {
        const td = tr.insertCell(); td.textContent = String(text); td.classList.toggle('num', Boolean(num))
      })
    }
    el('FamilyStatus').textContent = data.families.length ? `Showing ${start + 1}–${end} of ${data.families.length} families` : 'No families available.'
    el<HTMLButtonElement>('FamilyPrevious').disabled = familyPage === 0
    el<HTMLButtonElement>('FamilyNext').disabled = end >= data.families.length
  }
  const clear = () => {
    data = null; familyPage = 0; exportButton.disabled = true
    for (const id of ['Cards', 'Backtest', 'BacktestMore', 'FamilyDetails']) el(id).hidden = true
    for (const id of ['Cards', 'Backtest', 'BacktestDetail', 'Table', 'FamilyStatus']) el(id).replaceChildren()
    el<HTMLButtonElement>('FamilyPrevious').disabled = true; el<HTMLButtonElement>('FamilyNext').disabled = true
  }
  const render = (value: PolicyData) => {
    data = value
    const t = value.totals, b = value.backtest
    const cards = el('Cards')
    cards.replaceChildren(...([['Families', String(t.families)], ['Expected monthly demand', peso(t.monthly_demand_php)],
      ['Safety stock', peso(t.safety_stock_php)], ['Stock to hold (order up to)', peso(t.order_up_to_php)]] as const).map(([label, val]) => {
      const card = document.createElement('div'); card.className = 'policy-card'
      const span = document.createElement('span'); span.textContent = label
      const strong = document.createElement('strong'); strong.textContent = val
      card.append(span, strong); return card
    }))
    cards.hidden = false
    const classes = Object.entries(b.by_class).map(([x, s]) => `${CLASS_NAME[x] ?? x} families ${pct(s.fill_rate)}`).join(', ')
    const uniform = b.uniform_rule ? ` A single "keep k months of stock" rule would need ${b.uniform_rule.months_of_cover.toFixed(1)} months of stock for the same coverage; these levels hold ${pct(b.uniform_rule.stock_saving)} less.` : ''
    el('Backtest').textContent = `Tested on past months: these levels covered ${pct(b.cycle_service)} of months (target ${pct(b.pooled_target)}). Exploratory; to be re-tested on new months.`; el('BacktestDetail').textContent = `Checked ${b.first_origin} to ${b.last_origin}, ${b.family_months.toLocaleString('en-PH')} family-months, using only data known at each date. Share of demand value covered: ${classes}.${uniform} Erratic families are often driven by large institutional orders that stock cannot cover; plan those from advance notice and the large-order signal on the Forecast page.`
    el('Backtest').hidden = false; el('BacktestMore').hidden = false; el('FamilyDetails').hidden = false
    renderFamilies()
    exportButton.disabled = false
    el('Status').textContent = `As of ${value.origin_period} · classes from ${value.class_year} · ${value.lead_days}-day lead time · family mapping ${value.mapping.sha256.slice(0, 12)}… (candidate, not yet confirmed by the catalog owner).`
  }
  const load = async () => {
    if (disposed || loadedLead === lead.value) return
    controller?.abort(); controller = new AbortController(); const signal = controller.signal, wanted = lead.value
    loadedLead = wanted; clear(); el('Status').textContent = 'Loading recommended stock levels…'
    try { const value = await getJson<PolicyData>(`/api/sales/prescriptive-policy?lead_days=${wanted}`, {signal}); if (!disposed && !signal.aborted) render(value) }
    catch {
      if (disposed || signal.aborted) return
      loadedLead = ''; clear()
      el('Status').textContent = 'Recommended stock levels unavailable (the family mapping or Gold sales could not be verified). No substitute values were used.'
    }
  }
  const exportCsv = () => {
    if (!data || exportButton.disabled) return
    const header = ['family', 'steadiness_class', 'service_target', 'expected_monthly_demand_php', 'safety_stock_php', 'order_up_to_php', 'months_of_cover', 'as_of', 'lead_days_assumption', 'status']
    const lines = [header.join(','), ...data.families.map(f => [f.family, f.xyz_class, f.service_target, f.monthly_demand_php.toFixed(2), f.safety_stock_php.toFixed(2),
      f.order_up_to_php.toFixed(2), f.months_of_cover.toFixed(2), data!.origin_period, data!.lead_days, 'candidate_not_a_purchase_order'].map(csvCell).join(','))]
    const url = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], {type: 'text/csv;charset=utf-8'}))
    const a = document.createElement('a'); a.href = url; a.download = `medshield_stock_levels_${data.origin_period}_${data.lead_days}d.csv`; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  lead.addEventListener('change', () => void load())
  exportButton.addEventListener('click', exportCsv)
  el('FamilyPrevious').addEventListener('click', () => { if (familyPage > 0) { familyPage--; renderFamilies() } })
  el('FamilyNext').addEventListener('click', () => { if (data && (familyPage + 1) * pageSize < data.families.length) { familyPage++; renderFamilies() } })
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page="inventory"]')) void load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (host.classList.contains('active')) void load()
  return () => { disposed = true; controller?.abort(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
