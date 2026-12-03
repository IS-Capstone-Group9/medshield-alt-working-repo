import {getJson} from './api-client'

type UnitReference = {
  tier: string; badge: string; presentation: string; reference_price_php: number | null; units_per_pack: number | null
  implied_order_up_to_units: number | null; reference_only?: boolean; limitation?: string
}
type ProductScenarioReference = {
  monthly_recorded_qty: number | null; observed_months_12m: number; median_tp_php: number | null; median_cp_php: number | null
  assumed_units_per_pack: number; assumed_pack_cost_php: number; assumed_unit_label: string; reference_basis: string
}
type PolicyFamily = {family: string; xyz_class: string; service_target: number; monthly_demand_php: number; safety_stock_php: number
  order_up_to_php: number; months_of_cover: number; cost_share?: number | null; cost_basis?: string; safety_stock_cost_php?: number | null
  order_up_to_cost_php?: number | null; monthly_demand_recorded_qty?: number | null; unit_reference?: UnitReference}
type ClassSummary = {family_months: number; cycle_service: number; fill_rate: number | null}
type Crosswalk = {studies: {study: string; claim: string; differences: string[]; claim_status: string}[]; transferable_claims: string[]; note: string}
type PolicyData = {origin_period: string; class_year: number; lead_days: number; families: PolicyFamily[]; validation_crosswalk?: Crosswalk
  totals: {families: number; monthly_demand_php: number; safety_stock_php: number; order_up_to_php: number
    safety_stock_cost_php?: number | null; order_up_to_cost_php?: number | null}
  backtest: ClassSummary & {first_origin: string; last_origin: string; pooled_target: number; by_class: Record<string, ClassSummary>
    uniform_rule: {months_of_cover: number; stock_saving: number} | null}
  mapping: {sha256: string}
  mapping_coverage?: {status: string; unmapped_net_php: number; unmapped_products: {product: string; net_php: number; observed_months: number}[]; limited_history_families: {family: string}[]}
  unit_cost_reference?: {sha256: string; product_references: Record<string, ProductScenarioReference>}}
export type StockPolicyState =
  | {status: 'loading' | 'unavailable'}
  | {status: 'ready'; data: Pick<PolicyData, 'origin_period' | 'lead_days' | 'totals'>}
export const STOCK_POLICY_STATE_EVENT = 'medshield:stock-policy-state'

const peso = (value: number) => '₱' + Math.round(value).toLocaleString('en-PH')
const pct = (value: number | null) => value === null ? '—' : (100 * value).toFixed(1) + '%'
const CLASS_NAME: Record<string, string> = {X: 'steady', Y: 'variable', Z: 'erratic'}
const SALES_PATTERN: Record<string, string> = {X: 'Steady sales', Y: 'Sales with some swings', Z: 'Hard to predict'}
const csvCell = (value: string | number) => { const s = String(value); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }

/** O4 candidate: stock levels from tested models (queued re-test R6). Pesos at sales value, never purchase orders. */
export function installPrescriptivePolicyPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-inventory')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.className = 'planning-grid planning-grid--stack'
  panel.id = 'stockPolicy'
  panel.innerHTML = `<style>
    #stockPolicy [hidden]{display:none!important}#stockPolicy .policy-scroll{overflow:auto;margin:var(--space-3) 0}
    #stockPolicy th,#stockPolicy td{padding:var(--space-2) var(--space-3);font-size:12px;white-space:nowrap}
    #stockPolicy th:first-child,#stockPolicy td:first-child{min-width:180px;max-width:260px;white-space:normal;overflow-wrap:anywhere}
    #stockPolicy .policy-controls,#stockPolicy .policy-pagination{display:flex;gap:var(--space-3);flex-wrap:wrap;align-items:end;margin-top:var(--space-3)}
    #stockPolicy .policy-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:var(--space-3);margin-top:var(--space-3)}
    #stockPolicy .policy-card strong,#stockPolicy .policy-card small,#stockPolicy .policy-card span{display:block}
    #stockPolicy .policy-card strong{font-size:var(--text-xl);overflow-wrap:anywhere}
    #stockPolicy .policy-hero{margin-top:var(--space-3)}
    #stockPolicy .policy-charts{display:contents}
    #stockPolicy .bar-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) 7rem;gap:var(--space-2);align-items:center;margin-top:var(--space-3)}
    #stockPolicy .bar-label{overflow-wrap:anywhere;font-weight:600}
    #stockPolicy .bar-value{font-variant-numeric:tabular-nums;text-align:right;overflow-wrap:anywhere}
    #stockPolicy .policy-patterns{display:grid;gap:var(--space-2);margin-top:var(--space-3)}
    #stockPolicy .policy-pattern{display:grid;gap:var(--space-2);width:100%;height:auto;min-height:44px;padding:var(--space-3);border:1px solid var(--border);border-radius:var(--radius-control);background:var(--bg-card);color:var(--text-primary);text-align:start;font:inherit;line-height:1.4;white-space:normal;cursor:pointer}
    #stockPolicy .policy-pattern:is(:hover,[aria-pressed=true]){border-color:var(--accent);background:var(--bg-surface)}
    #stockPolicy .policy-pattern .planning-track{position:relative;overflow:visible}
    #stockPolicy .bar-target{position:absolute;inset-block:-2px;width:2px;background:var(--text-primary)}
    #stockPolicy .policy-pattern-head,#stockPolicy .policy-pattern-note{display:flex;justify-content:space-between;flex-wrap:wrap;gap:var(--space-1) var(--space-2)}
    #stockPolicy .policy-insight{margin-top:var(--space-3);padding:var(--space-3);border-left:3px solid var(--accent);border-radius:var(--radius-control);background:var(--accent-light)}
    #stockPolicy .policy-insight[data-priority=true]{background:var(--amber-light);border-color:var(--amber)}
    @media(max-width:500px){#stockPolicy .bar-row{grid-template-columns:minmax(0,1fr) auto}#stockPolicy .bar-row .planning-track{grid-column:1/-1;grid-row:2}}</style>
    <section class="chart-card planning-card planning-main">
      <div class="planning-heading"><h2 class="chart-title">Estimated stock value</h2><span class="planning-label planning-label--review">Draft estimate</span></div>
      <p id="stockPolicyStatus" class="planning-meta" role="status">Open Inventory Planning to load stock estimates.</p>
      <div class="policy-hero" id="stockPolicyHeroRow" hidden>
        <div class="policy-hero-main" id="stockPolicyHero"></div>
        <div class="policy-cards" id="stockPolicyCards" hidden></div>
      </div>
      <div class="policy-controls">
        <label class="planning-field">Assumed supplier delivery time<select id="stockPolicyLead"><option value="7">7 days</option><option value="14" selected>14 days</option><option value="30">30 days</option></select></label>
        <button type="button" class="btn btn-secondary" id="stockPolicyExport" disabled>Export family stock CSV</button>
      </div>
    </section>
    <div class="policy-charts" id="stockPolicyCharts" hidden>
      <section class="chart-card planning-card planning-result">
        <h2 class="chart-title">Would it have covered past sales?</h2>
        <p class="planning-meta" id="stockPolicyPatternPrompt">Select a sales pattern to see what the result means.</p>
        <div class="policy-insight" id="stockPolicyInsight" role="status" aria-atomic="true"></div>
        <div class="policy-patterns" id="stockPolicyClassBars" role="group" aria-label="Past sales value covered by sales pattern"></div>
        <details id="stockPolicyBacktestMore" hidden><summary>What do the bars and marks mean?</summary>
          <p>The bar shows past sales value covered. The vertical mark is the reference target used to set stock levels.</p>
          <p id="stockPolicyBacktest" hidden></p><p id="stockPolicyBacktestDetail"></p>
        </details>
        <details id="stockPolicyCrosswalk" hidden><summary>Which earlier studies apply to these levels?</summary>
          <p id="stockPolicyCrosswalkNote"></p><ul id="stockPolicyCrosswalkList"></ul>
        </details>
      </section>
      <section class="chart-card planning-card planning-detail">
        <h2 class="chart-title">Largest product families</h2>
        <p class="planning-meta" id="stockPolicyFamilyNote"></p>
        <div id="stockPolicyFamilyBars" role="list" aria-label="Estimated stock value by product family"></div>
        <details id="stockPolicyFamilyDetails" hidden><summary>Stock levels by family</summary>
          <div class="policy-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Estimated stock value per product family"><table id="stockPolicyTable" class="product-table"></table></div>
          <div class="policy-pagination"><p id="stockPolicyFamilyStatus" role="status" aria-live="polite"></p><button type="button" class="btn btn-secondary" id="stockPolicyFamilyPrevious" aria-controls="stockPolicyTable" disabled>Previous families</button><button type="button" class="btn btn-secondary" id="stockPolicyFamilyNext" aria-controls="stockPolicyTable" disabled>Next families</button></div>
        </details>
      </section>
    </div>`
  const anchor = host.querySelector(':scope > [data-planning]')
  if (anchor) anchor.before(panel); else host.prepend(panel)
  const el = <T extends HTMLElement>(id: string) => panel.querySelector<T>('#stockPolicy' + id)!
  const publish = (detail: StockPolicyState) => host.dispatchEvent(new CustomEvent(STOCK_POLICY_STATE_EVENT, {detail}))
  const lead = el<HTMLSelectElement>('Lead'), exportButton = el<HTMLButtonElement>('Export')
  let data: PolicyData | null = null, loadedLead = '', disposed = false, controller: AbortController | null = null
  const pageSize = 10
  let familyPage = 0

  const renderFamilies = () => {
    if (!data) return
    const start = familyPage * pageSize, end = Math.min(start + pageSize, data.families.length)
    const hasUnitCost = data.families.some(f => typeof f.order_up_to_cost_php === 'number' || Boolean(f.unit_reference))
    const table = el<HTMLTableElement>('Table'); table.replaceChildren()
    const head = table.createTHead().insertRow()
    const columns: ReadonlyArray<readonly [string, boolean]> = hasUnitCost
      ? [['Family', false], ['Steadiness', false], ['Target', true], ['Expected monthly demand', true], ['Safety stock', true], ['Stock to hold', true], ['Est. stock cost (TP)', true], ['Months of cover', true], ['Pack / unit reference', false]]
      : [['Family', false], ['Steadiness', false], ['Target', true], ['Expected monthly demand', true], ['Safety stock', true], ['Stock to hold', true], ['Months of cover', true]]
    for (const [label, num] of columns) {
      const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; th.classList.toggle('num', num); head.append(th)
    }
    const body = table.createTBody()
    for (const f of data.families.slice(start, end)) {
      const tr = body.insertRow()
      const u = f.unit_reference
      const unitText = u
        ? (u.reference_only ? `${u.badge} (${u.presentation}) · Reference only` : u.implied_order_up_to_units !== null ? `~${u.implied_order_up_to_units.toLocaleString('en-PH')} · ${u.badge} (${u.presentation})` : `${u.badge} (${u.presentation})`)
        : 'Peso value only'
      const cells: ReadonlyArray<readonly [string, boolean]> = hasUnitCost
        ? [[f.family, false], [`${f.xyz_class} (${CLASS_NAME[f.xyz_class]})`, false], [pct(f.service_target), true], [peso(f.monthly_demand_php), true],
            [peso(f.safety_stock_php), true], [peso(f.order_up_to_php), true], [typeof f.order_up_to_cost_php === 'number' ? peso(f.order_up_to_cost_php) : '—', true],
            [f.months_of_cover.toFixed(1), true], [unitText, false]]
        : [[f.family, false], [`${f.xyz_class} (${CLASS_NAME[f.xyz_class]})`, false], [pct(f.service_target), true], [peso(f.monthly_demand_php), true],
            [peso(f.safety_stock_php), true], [peso(f.order_up_to_php), true], [f.months_of_cover.toFixed(1), true]]
      cells.forEach(([text, num]) => {
        const td = tr.insertCell(); td.textContent = String(text); td.classList.toggle('num', Boolean(num))
      })
    }
    el('FamilyStatus').textContent = data.families.length ? `Showing ${start + 1}–${end} of ${data.families.length} families` : 'No families available.'
    el<HTMLButtonElement>('FamilyPrevious').disabled = familyPage === 0
    el<HTMLButtonElement>('FamilyNext').disabled = end >= data.families.length
  }
  const clear = () => {
    data = null; familyPage = 0; exportButton.disabled = true
    for (const id of ['HeroRow', 'Cards', 'Charts', 'Backtest', 'BacktestMore', 'FamilyDetails']) el(id).hidden = true
    for (const id of ['Hero', 'Cards', 'FamilyBars', 'ClassBars', 'Backtest', 'BacktestDetail', 'Table', 'FamilyStatus']) el(id).replaceChildren()
    el<HTMLButtonElement>('FamilyPrevious').disabled = true; el<HTMLButtonElement>('FamilyNext').disabled = true
  }
  const render = (value: PolicyData) => {
    data = value
    if (typeof window !== 'undefined' && value.unit_cost_reference?.product_references) {
      (window as unknown as {__medshieldProductScenarioReference?: Record<string, ProductScenarioReference>}).__medshieldProductScenarioReference = value.unit_cost_reference.product_references
    }
    const t = value.totals, b = value.backtest
    const node = (tag: string, cls = '', text = '') => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
    const counts = ['X', 'Y', 'Z'].map(x => `${value.families.filter(f => f.xyz_class === x).length} ${CLASS_NAME[x]}`).join(' · ')
    const cover = t.monthly_demand_php > 0 ? t.order_up_to_php / t.monthly_demand_php : null
    const hero = el('Hero'), total = node('div', 'planning-hero')
    total.append(node('strong', '', peso(t.order_up_to_php)), node('p', '', cover === null ? 'Months of sales value unavailable.' : `Similar in value to ${cover.toFixed(1)} months of recent sales`))
    hero.replaceChildren(total)
    const assumptions = node('details')
    assumptions.append(node('summary', '', 'See assumptions and purchase-cost estimate'),
      node('p', '', `Recent sales averaged ${peso(t.monthly_demand_php)} per month over six months. Reserve stock uses past forecast misses.`),
      node('p', 'planning-meta', `Classes from ${value.class_year} · Catalog owner review pending`))
    if (typeof t.order_up_to_cost_php === 'number') {
      const safetyCost = typeof t.safety_stock_cost_php === 'number' ? peso(t.safety_stock_cost_php) : 'Unavailable'
      assumptions.append(node('p', 'policy-cost-summary', `Estimated acquisition cost is ${peso(t.order_up_to_cost_php)} at recorded trade price. Reserve stock at trade price is ${safetyCost}.`))
    }
    if (t.order_up_to_cost_php == null) assumptions.append(node('p', '', 'Estimated acquisition cost unavailable.'))
    const coverage = value.mapping_coverage
    if (coverage?.unmapped_products.length) hero.append(node('small', '', `${coverage.unmapped_products.length} sales product names (${peso(coverage.unmapped_net_php)} across the history) await family mapping. They remain in sales totals and are outside these stock estimates.`))
    if (coverage?.limited_history_families.length) hero.append(node('small', '', `${coverage.limited_history_families.length} mapped families need more history before stock estimates can be calculated.`))
    hero.append(assumptions)
    const cards = el('Cards')
    const cardItems: Array<readonly [string, string, string]> = [
      ['Product families included', String(t.families), counts],
      ['Reserve stock included', peso(t.safety_stock_php), 'Extra stock for sales swings'],
      ...(typeof t.order_up_to_cost_php === 'number' ? [['Est. purchase cost (TP)', peso(t.order_up_to_cost_php), 'At recorded trade price'] as const] : []),
    ]
    cards.replaceChildren(...cardItems.map(([label, val, note]) => {
      const card = node('div', 'policy-card'); card.append(node('span', '', label), node('strong', '', val), node('small', '', note)); return card
    }))
    cards.hidden = false; el('HeroRow').hidden = false

    const top = [...value.families].sort((a, c) => c.order_up_to_php - a.order_up_to_php).slice(0, 4)
    const max = top[0]?.order_up_to_php || 1
    el('FamilyNote').textContent = top[0] && t.order_up_to_php > 0
      ? `${top[0].family} accounts for ${(100 * top[0].order_up_to_php / t.order_up_to_php).toFixed(0)}% of the estimate. Top ${top.length} of ${value.families.length} families.`
      : 'No positive stock value to rank.'
    el('FamilyBars').replaceChildren(...top.map(f => {
      const row = node('div', 'bar-row'); row.setAttribute('role', 'listitem')
      const track = node('span', 'planning-track'), fill = node('span'); fill.style.width = `${100 * f.order_up_to_php / max}%`
      track.append(fill); track.setAttribute('aria-hidden', 'true')
      row.append(node('span', 'bar-label', f.family), track, node('span', 'bar-value', peso(f.order_up_to_php)))
      row.setAttribute('aria-label', `${f.family}, ${CLASS_NAME[f.xyz_class]}: stock to hold ${peso(f.order_up_to_php)}, safety stock ${peso(f.safety_stock_php)}`)
      return row
    }))
    const patterns = Object.entries(b.by_class).map(([x, s]) => {
      const target = value.families.find(f => f.xyz_class === x)?.service_target ?? null
      const label = SALES_PATTERN[x] ?? x
      const gap = s.fill_rate === null || target === null ? null : s.fill_rate - target
      const button = document.createElement('button')
      button.type = 'button'; button.className = 'policy-pattern'; button.setAttribute('aria-controls', 'stockPolicyInsight')
      const headline = node('span', 'policy-pattern-head')
      headline.append(node('strong', '', label), node('strong', '', s.fill_rate === null ? 'Coverage unavailable' : `${pct(s.fill_rate)} covered`))
      const track = node('span', 'planning-track'); track.setAttribute('aria-hidden', 'true'); track.hidden = s.fill_rate === null
      const fill = node('span'); fill.style.width = `${100 * (s.fill_rate ?? 0)}%`; track.append(fill)
      if (target !== null) { const mark = node('i', 'bar-target'); mark.style.left = `calc(${100 * target}% - 1px)`; track.append(mark) }
      const note = node('span', 'policy-pattern-note planning-meta')
      note.append(node('span', '', gap === null ? '' : gap < 0 ? 'Below reference' : gap > 0 ? 'Above reference' : 'At reference'),
        node('span', '', target === null ? 'Reference unavailable' : `${pct(target)} reference`))
      button.append(headline, track, note)
      return {button, label, gap, rate: s.fill_rate}
    })
    const first = [...patterns].filter(pattern => pattern.rate !== null).sort((a, c) => (a.gap ?? Infinity) - (c.gap ?? Infinity))[0] ?? patterns[0]
    const showPattern = (selected: typeof first | undefined) => {
      for (const item of patterns) item.button.setAttribute('aria-pressed', String(selected === item))
      const insight = el('Insight')
      if (!selected) { insight.replaceChildren(node('p', '', 'Coverage by sales pattern is unavailable.')); return }
      const {label, gap, rate} = selected
      const priority = selected === first && gap !== null && gap < 0
      insight.dataset.priority = String(priority)
      insight.replaceChildren(node('strong', '', priority ? `Review first · ${label}` : label),
        node('p', '', rate === null ? 'Past sales coverage is unavailable for this pattern.' : `About ${peso(rate * 100)} of every ₱100 in past sales value would have been covered.`))
      if (gap !== null && gap < 0) insight.append(node('p', '', 'Check upcoming orders and stock on hand before using this estimate.'))
    }
    el('ClassBars').replaceChildren(...patterns.map(pattern => {
      pattern.button.addEventListener('click', () => showPattern(pattern))
      return pattern.button
    }))
    el('PatternPrompt').hidden = !patterns.length
    showPattern(first)
    el('Charts').hidden = false
    const classes = Object.entries(b.by_class).map(([x, s]) => `${CLASS_NAME[x] ?? x} families ${pct(s.fill_rate)}`).join(', ')
    const uniform = b.uniform_rule ? ` A single "keep k months of stock" rule would need ${b.uniform_rule.months_of_cover.toFixed(1)} months of stock for the same coverage; these levels hold ${pct(b.uniform_rule.stock_saving)} less.` : ''
    el('Backtest').textContent = `Tested on past months: these levels covered ${pct(b.cycle_service)} of months (target ${pct(b.pooled_target)}). Exploratory; to be re-tested on new months.`; el('BacktestDetail').textContent = `Checked ${b.first_origin} to ${b.last_origin}, ${b.family_months.toLocaleString('en-PH')} family-months, using only data known at each date. Share of demand value covered: ${classes}.${uniform} Erratic families are often driven by large institutional orders that stock cannot cover; plan those from advance notice and the large-order signal on the Forecast page.`
    el('Backtest').hidden = false; el('BacktestMore').hidden = false; el('FamilyDetails').hidden = false
    // G05: earlier study results apply only when their population matches the families served here.
    const cw = value.validation_crosswalk, list = el('CrosswalkList'); list.replaceChildren()
    if (cw) {
      for (const r of cw.studies) {
        const li = document.createElement('li'), strong = document.createElement('strong')
        strong.textContent = r.claim_status === 'evaluated_on_matching_population' ? 'Applies: ' : 'Not evaluated for these families: '
        li.append(strong, `${r.claim} (${r.study.replace('outputs/', '')})`)
        if (r.differences.length) li.append(Object.assign(document.createElement('small'), {textContent: ` Differs in ${r.differences.join('; ')}.`}))
        list.append(li)
      }
      el('CrosswalkNote').textContent = `${cw.transferable_claims.length ? '' : 'No earlier benefit figure carries over to the current families. '}${cw.note}`
    }
    el('Crosswalk').hidden = !cw
    renderFamilies()
    exportButton.disabled = false
    el('Status').textContent = `As of ${value.origin_period} · Sales value in pesos · ${value.lead_days}-day lead time`
  }
  const load = async () => {
    if (disposed || loadedLead === lead.value) return
    controller?.abort(); controller = new AbortController(); const signal = controller.signal, wanted = lead.value
    loadedLead = wanted; clear(); el('Status').textContent = 'Loading recommended stock levels…'
    publish({status: 'loading'})
    try {
      const value = await getJson<PolicyData>(`/api/sales/prescriptive-policy?lead_days=${wanted}`, {signal})
      if (disposed || signal.aborted) return
      render(value)
      publish({status: 'ready', data: value})
    }
    catch {
      if (disposed || signal.aborted) return
      loadedLead = ''; clear()
      publish({status: 'unavailable'})
      el('Status').textContent = 'Recommended stock levels unavailable (the family mapping or Gold sales could not be verified). No substitute values were used.'
    }
  }
  const exportCsv = () => {
    if (!data || exportButton.disabled) return
    const hasUnitCost = data.families.some(f => typeof f.order_up_to_cost_php === 'number' || Boolean(f.unit_reference))
    const baseHeader = ['family', 'steadiness_class', 'service_target', 'expected_monthly_demand_php', 'safety_stock_php', 'order_up_to_php', 'months_of_cover', 'as_of', 'lead_days_assumption', 'status']
    const header = hasUnitCost
      ? [...baseHeader, 'order_up_to_cost_php', 'safety_stock_cost_php', 'cost_share', 'cost_basis', 'unit_reference_tier', 'unit_reference_badge', 'unit_reference_price_php', 'implied_order_up_to_units', 'reference_only', 'unit_reference_limitation', 'mapping_status', 'unmapped_net_php']
      : baseHeader
    const lines = [header.join(','), ...data.families.map(f => {
      const base = [f.family, f.xyz_class, f.service_target, f.monthly_demand_php.toFixed(2), f.safety_stock_php.toFixed(2),
        f.order_up_to_php.toFixed(2), f.months_of_cover.toFixed(2), data!.origin_period, data!.lead_days, 'candidate_not_a_purchase_order']
      if (!hasUnitCost) return base.map(csvCell).join(',')
      const u = f.unit_reference
      return [...base,
        typeof f.order_up_to_cost_php === 'number' ? f.order_up_to_cost_php.toFixed(2) : '',
        typeof f.safety_stock_cost_php === 'number' ? f.safety_stock_cost_php.toFixed(2) : '',
        typeof f.cost_share === 'number' ? f.cost_share.toFixed(4) : '',
        f.cost_basis ?? '',
        u?.tier ?? '',
        u?.badge ?? '',
        typeof u?.reference_price_php === 'number' ? u.reference_price_php.toFixed(2) : '',
        typeof u?.implied_order_up_to_units === 'number' ? String(u.implied_order_up_to_units) : '',
        u?.reference_only === true ? 'true' : '',
        u?.limitation ?? '',
        data!.mapping_coverage?.status ?? '',
        '',
      ].map(csvCell).join(',')
    })]
    if (hasUnitCost) for (const p of data.mapping_coverage?.unmapped_products ?? []) {
      const row = Array<string>(header.length).fill('')
      row[0] = p.product; row[7] = data.origin_period; row[8] = String(data.lead_days); row[9] = 'candidate_not_a_purchase_order'
      row[header.indexOf('mapping_status')] = 'unmapped_review_required'; row[header.indexOf('unmapped_net_php')] = String(p.net_php)
      lines.push(row.map(csvCell).join(','))
    }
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
