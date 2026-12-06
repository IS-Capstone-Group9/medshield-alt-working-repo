import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {esc, onPageOpen} from './panel-kit'

export type So4EoqCell = {
  holding_rate: number
  order_cost_php: number
  median_orders_per_year: number
  ingredients_ordering_monthly_or_more: number
  ingredients_ordering_quarterly_or_less: number
  total_orders_per_year: number
  avg_cycle_stock_php: number
  annual_order_plus_holding_php: number
}

export type So4RopLeadRow = {
  lead_days: number
  label: string
  avg_daily_demand_at_cost_php: number
  lead_time_demand_php: number
  safety_stock_php: number
  reorder_point_php: number
  median_rop_php: number
  days_of_cover_at_rop: number
}

export type So4TopIngredientRop = {
  lead_time_demand_php: number
  safety_stock_php: number
  reorder_point_php: number
}

export type So4TopIngredientRow = {
  ingredient: string
  annual_demand_at_cost_php: number
  avg_daily_demand_php: number
  service_target_q: number
  rop_by_lead_days: Record<'7' | '14' | '30', So4TopIngredientRop>
}

export type So4EoqSensitivity = {
  schema_version: 'so4_eoq_rop_sensitivity_v1'
  status: 'scenario_sensitivity_candidate'
  study_date: string
  post_hoc: true
  scenario_only: true
  procurement_approved: false
  source_identity: {
    dataset_id: string
    fact_version: number
    eoq_results_sha256: string
    rop_results_sha256: string
    evidence_folder: string
  }
  population: {
    ingredients_with_demand: number
    annual_demand_at_cost_php: number
    avg_daily_demand_at_cost_php: number
    days_per_year: number
    demand_window: string
    cost_share_of_sales_pct: number
    holding_rates: number[]
    order_costs_php: number[]
    default_holding_rate: number
    researcher_order_cost_estimate_php: number
    lead_days: number[]
    default_lead_days: number
  }
  assumptions: {
    holding_rate_basis: string
    order_cost_basis: string
    shelf_life_compatibility: string
    contract_boundary: string
    rop_formula: string
    safety_stock_basis: string
  }
  cells: So4EoqCell[]
  rop_by_lead_days: So4RopLeadRow[]
  top_ingredients: So4TopIngredientRow[]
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
const phpM = (v: number) => `₱${(v / 1e6).toFixed(2)}M`
const phpInt = (v: number) => `₱${Math.round(v).toLocaleString('en-PH')}`
const titleCase = (s: string) => s.replace(/(^|\s|\+)([a-z])/g, (_, p: string, c: string) => `${p}${c.toUpperCase()}`)

export function validSo4EoqSensitivity(v: So4EoqSensitivity): boolean {
  return v?.schema_version === 'so4_eoq_rop_sensitivity_v1'
    && v.status === 'scenario_sensitivity_candidate'
    && v.post_hoc === true && v.scenario_only === true && v.procurement_approved === false
    && v.source?.current_gold_reconciled === true && v.source.table_version === 0
    && [v.source.dataset_id, v.source.payload_sha256, v.source_identity?.eoq_results_sha256, v.source_identity?.rop_results_sha256]
      .every(s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s))
    && v.population?.ingredients_with_demand === 192
    && finite(v.population.avg_daily_demand_at_cost_php)
    && Array.isArray(v.cells) && v.cells.length === 8
    && v.cells.every(c => [0.12, 0.15].includes(c.holding_rate)
      && [500, 1000, 2000, 5000].includes(c.order_cost_php)
      && [c.median_orders_per_year, c.total_orders_per_year, c.avg_cycle_stock_php, c.annual_order_plus_holding_php,
        c.ingredients_ordering_monthly_or_more, c.ingredients_ordering_quarterly_or_less].every(finite))
    && Array.isArray(v.rop_by_lead_days) && v.rop_by_lead_days.length === 3
    && v.rop_by_lead_days.every(r => [7, 14, 30].includes(r.lead_days)
      && [r.avg_daily_demand_at_cost_php, r.lead_time_demand_php, r.safety_stock_php, r.reorder_point_php, r.median_rop_php, r.days_of_cover_at_rop].every(finite)
      && r.reorder_point_php === r.lead_time_demand_php + r.safety_stock_php)
    && Array.isArray(v.top_ingredients) && v.top_ingredients.length === 15
    && Array.isArray(v.limitations) && v.limitations.length > 0
}

export function so4EoqSensitivityCsv(v: So4EoqSensitivity, selectedLead = 14): (string | number | boolean)[][] {
  if (!validSo4EoqSensitivity(v)) throw new Error('Invalid SO4 EOQ/ROP sensitivity export')
  const rop = v.rop_by_lead_days.find(r => r.lead_days === selectedLead) ?? v.rop_by_lead_days[1]
  return [
    [
      'holding_rate_pct', 'order_cost_php', 'is_researcher_estimate', 'median_orders_per_year',
      'total_orders_per_year', 'ingredients_monthly_or_more', 'ingredients_quarterly_or_less',
      'avg_cycle_stock_php', 'lead_days', 'avg_daily_demand_at_cost_php', 'lead_time_demand_php',
      'safety_stock_php', 'reorder_point_php', 'annual_order_plus_holding_php',
      'dataset_id', 'fact_version', 'payload_sha256', 'eoq_results_sha256', 'rop_results_sha256',
      'scenario_only', 'procurement_approved',
    ],
    ...v.cells.map(c => [
      Math.round(c.holding_rate * 100),
      c.order_cost_php,
      c.order_cost_php === v.population.researcher_order_cost_estimate_php,
      c.median_orders_per_year,
      c.total_orders_per_year,
      c.ingredients_ordering_monthly_or_more,
      c.ingredients_ordering_quarterly_or_less,
      c.avg_cycle_stock_php,
      rop.lead_days,
      rop.avg_daily_demand_at_cost_php,
      rop.lead_time_demand_php,
      rop.safety_stock_php,
      rop.reorder_point_php,
      c.annual_order_plus_holding_php,
      v.source.dataset_id,
      v.source.fact_version,
      v.source.payload_sha256,
      v.source_identity.eoq_results_sha256,
      v.source_identity.rop_results_sha256,
      true,
      false,
    ]),
  ]
}

/**
 * SO4: Economic Order Quantity (EOQ) & Reorder Point (ROP) sensitivity with client inputs.
 * Gold-backed from workspace.medshield_warehouse.reference_so4_eoq_rop_sensitivity_v1_candidate; fails closed.
 */
export function installSo4EoqSensitivityPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-inventory')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.id = 'so4EoqSensitivity'
  panel.className = 'chart-card ms-executive-card'
  panel.setAttribute('aria-labelledby', 'so4EoqTitle')
  panel.innerHTML = `<style>
    #so4EoqSensitivity { padding: 0; overflow: hidden; min-width: 0; overflow-wrap: anywhere; }
    #so4EoqSensitivity [hidden] { display: none !important; }
    #so4EoqSensitivity .eoq-header { background: #0f2a44; color: #ffffff; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
    #so4EoqSensitivity .eoq-title-row { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }
    #so4EoqSensitivity .eoq-header h2 { margin: 0; font-size: 16px; font-weight: 700; color: #ffffff; line-height: 1.25; }
    #so4EoqSensitivity .eoq-sub { margin: 4px 0 0; font-size: 12.5px; color: #d5e4ef; }
    #so4EoqSensitivity .eoq-badge-amber { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; background: rgba(245,158,11,0.2); border: 1px solid rgba(245,158,11,0.48); color: #fde68a; font-size: 11px; font-weight: 600; }
    #so4EoqSensitivity .eoq-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    #so4EoqSensitivity .eoq-toggle { display: inline-flex; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.24); border-radius: 8px; padding: 3px; gap: 3px; }
    #so4EoqSensitivity .eoq-toggle button { min-height: 34px; padding: 4px 10px; border: 0; border-radius: 6px; background: transparent; color: #e2edf6; font-size: 12px; font-weight: 600; cursor: pointer; }
    #so4EoqSensitivity .eoq-toggle button[aria-pressed="true"] { background: #ffffff; color: #0f2a44; font-weight: 700; }
    #so4EoqSensitivity .eoq-select-wrap { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 8px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.26); color: #d5e4ef; font-size: 12px; font-weight: 500; }
    #so4EoqSensitivity .eoq-select-wrap select { background: transparent; color: #ffffff; border: 0; font: inherit; font-weight: 700; min-height: 30px; cursor: pointer; }
    #so4EoqSensitivity .eoq-select-wrap select option { color: #0f1f30; background: #ffffff; }
    #so4EoqSensitivity .eoq-dark-btn { min-height: 38px; padding: 6px 12px; border-radius: 8px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.28); color: #ffffff; font-size: 12px; font-weight: 600; cursor: pointer; }
    #so4EoqSensitivity .eoq-dark-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    #so4EoqSensitivity :is(.eoq-toggle button, .eoq-select-wrap select, .eoq-dark-btn):focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }
    #so4EoqSensitivity .eoq-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 16px; }
    #so4EoqSensitivity .eoq-status { margin: 0; font-size: 13px; color: #475569; }
    #so4EoqSensitivity .eoq-kpi-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border: 1px solid #d5dee9; border-radius: 10px; background: #ffffff; overflow: hidden; }
    #so4EoqSensitivity .eoq-kpi { padding: 13px 15px; display: flex; flex-direction: column; gap: 4px; }
    #so4EoqSensitivity .eoq-kpi + .eoq-kpi { border-left: 1px solid #e2e8f0; }
    #so4EoqSensitivity .eoq-kpi-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
    #so4EoqSensitivity .eoq-kpi-label { font-size: 11.5px; font-weight: 600; color: #475569; }
    #so4EoqSensitivity .eoq-kpi-val { font-size: 24px; font-weight: 700; color: #0f1f30; font-variant-numeric: tabular-nums; line-height: 1.15; }
    #so4EoqSensitivity .eoq-kpi-val small { font-size: 12.5px; font-weight: 500; color: #52667a; margin-left: 4px; }
    #so4EoqSensitivity .eoq-kpi-meta { font-size: 11.5px; color: #52667a; }
    #so4EoqSensitivity .eoq-pill { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 600; white-space: nowrap; }
    #so4EoqSensitivity .eoq-pill-green { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    #so4EoqSensitivity .eoq-pill-blue { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; }
    #so4EoqSensitivity .eoq-pill-amber { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
    #so4EoqSensitivity .eoq-pill-slate { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
    #so4EoqSensitivity .eoq-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 14px; }
    #so4EoqSensitivity .eoq-box { border: 1px solid #d5dee9; border-radius: 10px; padding: 14px 16px; background: #ffffff; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    #so4EoqSensitivity .eoq-box h3 { margin: 0; font-size: 13.5px; font-weight: 700; color: #0f1f30; }
    #so4EoqSensitivity .eoq-box-sub { margin: 2px 0 0; font-size: 12px; color: #52667a; }
    #so4EoqSensitivity .eoq-canvas-wrap { position: relative; height: 220px; min-width: 0; }
    #so4EoqSensitivity table { width: 100%; border-collapse: collapse; font-size: 12.5px; font-variant-numeric: tabular-nums; }
    #so4EoqSensitivity th, #so4EoqSensitivity td { padding: 8px 8px; text-align: left; border-bottom: 1px solid #e6edf4; }
    #so4EoqSensitivity thead th { font-size: 11px; font-weight: 700; color: #475569; background: #f8fafc; white-space: nowrap; }
    #so4EoqSensitivity th.num, #so4EoqSensitivity td.num { text-align: right; white-space: nowrap; }
    #so4EoqSensitivity td.eoq-rop-col { font-weight: 700; color: #0f2a44; }
    #so4EoqSensitivity tr.eoq-est-row { background: #fffbeb; }
    #so4EoqSensitivity tr.eoq-selected-row { background: #eff6ff; }
    #so4EoqSensitivity tr.eoq-selected-row td { font-weight: 600; }
    #so4EoqSensitivity .eoq-row-btn { background: transparent; border: 0; padding: 2px 0; font: inherit; font-weight: 600; color: #0f2a44; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }
    #so4EoqSensitivity .eoq-row-btn:focus-visible { outline: 2px solid #0f2a44; outline-offset: 2px; border-radius: 4px; }
    #so4EoqSensitivity .eoq-subhead { margin: 4px 0 0; font-size: 12px; font-weight: 700; color: #0f1f30; }
    #so4EoqSensitivity .eoq-note-card { font-size: 12px; color: #33485e; background: #f8fafc; border: 1px solid #d5dee9; border-radius: 8px; padding: 10px 12px; line-height: 1.5; }
    #so4EoqSensitivity .eoq-callout { padding: 11px 14px; border-radius: 9px; background: #f8fafc; border: 1px solid #d5dee9; font-size: 12.5px; color: #33485e; line-height: 1.5; }
    #so4EoqSensitivity .eoq-callout strong { color: #0f1f30; }
    #so4EoqSensitivity details { border: 1px solid #d5dee9; border-radius: 9px; padding: 10px 14px; background: #f8fafc; }
    #so4EoqSensitivity summary { cursor: pointer; font-weight: 600; font-size: 12.5px; color: #0f2a44; }
    #so4EoqSensitivity details p { margin: 8px 0 0; font-size: 12px; color: #33485e; line-height: 1.55; }
    #so4EoqSensitivity .eoq-ing-wrap { margin-top: 10px; background: #ffffff; border: 1px solid #d5dee9; border-radius: 8px; overflow: auto; }
    @media (max-width: 1024px) {
      #so4EoqSensitivity .eoq-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      #so4EoqSensitivity .eoq-kpi:nth-child(3) { border-left: 0; border-top: 1px solid #e2e8f0; }
      #so4EoqSensitivity .eoq-kpi:nth-child(4) { border-top: 1px solid #e2e8f0; }
      #so4EoqSensitivity .eoq-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      #so4EoqSensitivity .eoq-kpi-strip { grid-template-columns: 1fr; }
      #so4EoqSensitivity .eoq-kpi + .eoq-kpi { border-left: 0; border-top: 1px solid #e2e8f0; }
      #so4EoqSensitivity .eoq-body { padding: 14px; }
    }
  </style>
  <header class="eoq-header">
    <div>
      <div class="eoq-title-row">
        <h2 id="so4EoqTitle">Economic Order Quantity (EOQ) &amp; Reorder Point (ROP)</h2>
        <span class="eoq-badge-amber">Client ordering cost pending</span>
      </div>
      <p class="eoq-sub">Routine non-contract top-up stock · 192 medicine ingredients (₱21.0M/yr · ₱57.7k/day at cost) · ROP = avg daily demand × lead time + safety stock</p>
    </div>
    <div class="eoq-controls">
      <div class="eoq-toggle" role="group" aria-label="Holding rate assumption">
        <button type="button" data-eoq-holding="0.12" aria-pressed="true">12% holding</button>
        <button type="button" data-eoq-holding="0.15" aria-pressed="false">15% holding</button>
      </div>
      <label class="eoq-select-wrap">Order cost
        <select id="so4EoqCostSelect" disabled>
          <option value="500">₱500</option>
          <option value="1000" selected>₱1,000 (est.)</option>
          <option value="2000">₱2,000</option>
          <option value="5000">₱5,000</option>
        </select>
      </label>
      <label class="eoq-select-wrap">Lead time
        <select id="so4EoqLeadSelect" disabled>
          <option value="7">7 days (normal)</option>
          <option value="14" selected>14 days (base)</option>
          <option value="30">30 days (worst)</option>
        </select>
      </label>
      <button type="button" class="eoq-dark-btn" id="so4EoqReload">Reload</button>
      <button type="button" class="eoq-dark-btn" id="so4EoqExport" disabled>Export CSV</button>
    </div>
  </header>
  <div class="eoq-body">
    <p id="so4EoqStatus" class="eoq-status" role="status">Open Inventory Planning to load EOQ and ROP sensitivity evidence.</p>
    <div id="so4EoqContent" hidden>
      <div class="eoq-kpi-strip" id="so4EoqKpis"></div>
      <div class="eoq-grid" style="margin-top:16px;">
        <div class="eoq-box">
          <div>
            <h3>EOQ &amp; ROP Sensitivity Grid (Client Inputs · 2–6 Dec 2026)</h3>
            <p class="eoq-box-sub" id="so4EoqGridSub">Amber rows mark the ₱1,000/order estimate. Reorder point (ROP = avg daily demand × lead time + safety stock) updates with the selected lead time.</p>
          </div>
          <div class="table-responsive-wrap" tabindex="0" role="region" aria-label="EOQ and ROP sensitivity matrix across holding rates, ordering costs, and lead time">
            <table>
              <thead>
                <tr>
                  <th scope="col">Holding</th>
                  <th scope="col" class="num">Cost / order</th>
                  <th scope="col" class="num">Median ord/yr</th>
                  <th scope="col" class="num">Total ord/yr</th>
                  <th scope="col" class="num">Avg cycle stock</th>
                  <th scope="col" class="num">Reorder point (ROP)</th>
                  <th scope="col" class="num">Total cost/yr</th>
                </tr>
              </thead>
              <tbody id="so4EoqRows"></tbody>
            </table>
          </div>
        </div>
        <div class="eoq-box">
          <div>
            <h3 id="so4EoqChartTitle">Cycle Stock vs. Ordering Frequency</h3>
            <p class="eoq-box-sub" id="so4EoqChartSub">12% holding rate across ordering cost sweep (₱500–₱5,000)</p>
          </div>
          <div class="eoq-canvas-wrap"><canvas id="so4EoqCanvas" data-no-business-answer role="img" aria-label="Average cycle stock in millions of pesos versus total annual orders across ordering cost assumptions"></canvas></div>
          <div>
            <p class="eoq-subhead">Reorder point (ROP) by client lead time · ROP = daily demand × L + safety stock</p>
            <div class="table-responsive-wrap" tabindex="0" role="region" aria-label="Portfolio reorder point breakdown by supplier lead time" style="margin-top:6px;">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Lead time</th>
                    <th scope="col" class="num">Daily × lead</th>
                    <th scope="col" class="num">Safety stock</th>
                    <th scope="col" class="num">ROP (at cost)</th>
                  </tr>
                </thead>
                <tbody id="so4EoqRopRows"></tbody>
              </table>
            </div>
          </div>
          <div class="eoq-note-card" id="so4EoqBasis"></div>
        </div>
      </div>
      <div class="eoq-callout" id="so4EoqCallout" style="margin-top:16px;"></div>
      <details id="so4EoqDetails" data-ms-keep-visible style="margin-top:12px;">
        <summary>Top 15 routine ingredients (EOQ &amp; ROP), cadence breakdown &amp; Gold provenance</summary>
        <p id="so4EoqIngCaption"></p>
        <div class="eoq-ing-wrap" tabindex="0" role="region" aria-label="Top 15 routine medicine ingredients EOQ lot size and reorder point at selected settings">
          <table>
            <thead>
              <tr>
                <th scope="col">Ingredient</th>
                <th scope="col" class="num">Avg daily</th>
                <th scope="col" class="num">EOQ lot (at cost)</th>
                <th scope="col" class="num">Daily × lead</th>
                <th scope="col" class="num">Safety stock</th>
                <th scope="col" class="num">Reorder point (ROP)</th>
              </tr>
            </thead>
            <tbody id="so4EoqIngredientRows"></tbody>
          </table>
        </div>
        <p id="so4EoqCadence"></p>
        <p id="so4EoqHoldingNote"></p>
        <p id="so4EoqSource"></p>
        <p id="so4EoqLimits"></p>
      </details>
    </div>
  </div>`

  const watchlist = host.querySelector<HTMLElement>('#medicineWatchlist')
  if (watchlist) watchlist.before(panel)
  else host.append(panel)

  const el = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#so4Eoq' + id)!
  const holdingButtons = [...panel.querySelectorAll<HTMLButtonElement>('[data-eoq-holding]')]
  const costSelect = el<HTMLSelectElement>('CostSelect')
  const leadSelect = el<HTMLSelectElement>('LeadSelect')
  const reloadBtn = el<HTMLButtonElement>('Reload')
  const exportBtn = el<HTMLButtonElement>('Export')

  let data: So4EoqSensitivity | null = null
  let selectedHolding = 0.12
  let chart: Chart | null = null
  let loaded = false
  let disposed = false
  let sequence = 0
  let controller: AbortController | null = null

  const clear = () => {
    data = null
    chart?.destroy(); chart = null
    el('Content').hidden = true
    costSelect.disabled = true
    leadSelect.disabled = true
    exportBtn.disabled = true
  }

  const render = () => {
    if (!data) return
    const selectedCost = Number(costSelect.value)
    const selectedLead = Number(leadSelect.value) as 7 | 14 | 30
    const leadKey = String(selectedLead) as '7' | '14' | '30'
    const active = data.cells.find(c => c.holding_rate === selectedHolding && c.order_cost_php === selectedCost)!
    const otherHolding = selectedHolding === 0.12 ? 0.15 : 0.12
    const other = data.cells.find(c => c.holding_rate === otherHolding && c.order_cost_php === selectedCost)!
    const activeRop = data.rop_by_lead_days.find(r => r.lead_days === selectedLead)!
    const otherPct = Math.round(otherHolding * 100)
    const activePct = Math.round(selectedHolding * 100)
    const isEst = selectedCost === data.population.researcher_order_cost_estimate_php

    holdingButtons.forEach(btn => btn.setAttribute('aria-pressed', String(Number(btn.dataset.eoqHolding) === selectedHolding)))
    el('Status').textContent = `Gold-verified EOQ & ROP scenario sensitivity · ${data.population.ingredients_with_demand} routine medicine ingredients (${data.population.demand_window} · ${phpM(data.population.annual_demand_at_cost_php)}/yr at cost · ${selectedLead}-day lead time) · Scenario only; authorizes no purchase.`

    el('Kpis').innerHTML = `
      <div class="eoq-kpi">
        <div class="eoq-kpi-top"><span class="eoq-kpi-label">Median orders / yr</span><span class="eoq-pill eoq-pill-green">Fits 2–3 yr shelf life</span></div>
        <div class="eoq-kpi-val">${active.median_orders_per_year.toFixed(1)}<small>per ingredient</small></div>
        <div class="eoq-kpi-meta">${active.total_orders_per_year.toLocaleString('en-PH')} total POs/yr · ${active.ingredients_ordering_quarterly_or_less}/${data.population.ingredients_with_demand} quarterly or less</div>
      </div>
      <div class="eoq-kpi">
        <div class="eoq-kpi-top"><span class="eoq-kpi-label">Average cycle stock</span><span class="eoq-pill eoq-pill-blue">EOQ / 2 at cost</span></div>
        <div class="eoq-kpi-val">${esc(phpM(active.avg_cycle_stock_php))}</div>
        <div class="eoq-kpi-meta">${otherPct}% holding: ${esc(phpM(other.avg_cycle_stock_php))} average stock</div>
      </div>
      <div class="eoq-kpi">
        <div class="eoq-kpi-top"><span class="eoq-kpi-label">Reorder point (ROP)</span><span class="eoq-pill eoq-pill-blue">${selectedLead}d lead time</span></div>
        <div class="eoq-kpi-val">${esc(phpM(activeRop.reorder_point_php))}<small>${activeRop.days_of_cover_at_rop.toFixed(1)}d cover</small></div>
        <div class="eoq-kpi-meta">${esc(phpM(activeRop.lead_time_demand_php))} lead demand + ${esc(phpM(activeRop.safety_stock_php))} safety stock</div>
      </div>
      <div class="eoq-kpi">
        <div class="eoq-kpi-top"><span class="eoq-kpi-label">Order + holding cost</span><span class="eoq-pill ${isEst ? 'eoq-pill-amber' : 'eoq-pill-slate'}">${esc(phpInt(selectedCost))}${isEst ? ' est.' : ''}</span></div>
        <div class="eoq-kpi-val">${esc(phpM(active.annual_order_plus_holding_php))}<small>/ yr</small></div>
        <div class="eoq-kpi-meta">${otherPct}% holding: ${esc(phpM(other.annual_order_plus_holding_php))}/yr</div>
      </div>`

    el('GridSub').textContent = `Amber rows mark the ₱1,000/order estimate. Reorder point (ROP = ${phpM(activeRop.lead_time_demand_php)} daily × ${selectedLead}d + ${phpM(activeRop.safety_stock_php)} safety = ${phpM(activeRop.reorder_point_php)}) is driven by lead time and safety stock.`

    el('Rows').innerHTML = data.cells.map(c => {
      const est = c.order_cost_php === data!.population.researcher_order_cost_estimate_php
      const sel = c.holding_rate === selectedHolding && c.order_cost_php === selectedCost
      const rowCls = sel ? 'eoq-selected-row' : est ? 'eoq-est-row' : ''
      return `<tr class="${rowCls}">
        <td><button type="button" class="eoq-row-btn" data-eoq-cell="${c.holding_rate}:${c.order_cost_php}" aria-pressed="${sel}">${Math.round(c.holding_rate * 100)}%</button>${est ? ' <span class="eoq-pill eoq-pill-amber">Est.</span>' : ''}${sel ? ' <span class="eoq-pill eoq-pill-blue">Selected</span>' : ''}</td>
        <td class="num">${esc(phpInt(c.order_cost_php))}</td>
        <td class="num">${c.median_orders_per_year.toFixed(1)}</td>
        <td class="num">${c.total_orders_per_year}</td>
        <td class="num">${esc(phpM(c.avg_cycle_stock_php))}</td>
        <td class="num eoq-rop-col">${esc(phpM(activeRop.reorder_point_php))}</td>
        <td class="num">${esc(phpM(c.annual_order_plus_holding_php))}</td>
      </tr>`
    }).join('')

    el('RopRows').innerHTML = data.rop_by_lead_days.map(r => {
      const sel = r.lead_days === selectedLead
      return `<tr class="${sel ? 'eoq-selected-row' : ''}">
        <td><button type="button" class="eoq-row-btn" data-eoq-lead="${r.lead_days}" aria-pressed="${sel}">${esc(r.label)}</button></td>
        <td class="num">${esc(phpM(r.lead_time_demand_php))}</td>
        <td class="num">${esc(phpM(r.safety_stock_php))}</td>
        <td class="num eoq-rop-col">${esc(phpM(r.reorder_point_php))}</td>
      </tr>`
    }).join('')

    el('ChartSub').textContent = `${activePct}% holding rate across ordering cost sweep (₱500–₱5,000)`
    el('Basis').innerHTML = `<strong>Ordering-cost basis:</strong> ${esc(data.assumptions.order_cost_basis)}`
    el('Callout').innerHTML = `<strong>Operational boundary (Decision 068):</strong> ${esc(data.assumptions.contract_boundary)} ${esc(data.assumptions.rop_formula)} Live reorder triggers require verified physical on-hand stock and open purchase orders.`

    el('IngCaption').textContent = `Top 15 routine ingredients (57.3% of ₱21.0M/yr routine demand at cost) at ${activePct}% holding, ${phpInt(selectedCost)}/order, and ${selectedLead}-day lead time:`
    el('IngredientRows').innerHTML = data.top_ingredients.map(ing => {
      const rop = ing.rop_by_lead_days[leadKey]
      const eoqLot = Math.sqrt(2 * ing.annual_demand_at_cost_php * selectedCost / selectedHolding)
      return `<tr>
        <td>${esc(titleCase(ing.ingredient))}</td>
        <td class="num">${esc(phpInt(ing.avg_daily_demand_php))}/d</td>
        <td class="num">${esc(phpInt(eoqLot))}</td>
        <td class="num">${esc(phpInt(rop.lead_time_demand_php))}</td>
        <td class="num">${esc(phpInt(rop.safety_stock_php))}</td>
        <td class="num eoq-rop-col">${esc(phpInt(rop.reorder_point_php))}</td>
      </tr>`
    }).join('')

    el('Cadence').textContent = `At ${activePct}% holding and ${phpInt(selectedCost)}/order: ${active.ingredients_ordering_quarterly_or_less} of ${data.population.ingredients_with_demand} ingredients order quarterly or less (≤ 4 times/yr), while ${active.ingredients_ordering_monthly_or_more} order monthly or more (≥ 12 times/yr). Median per-ingredient ROP at ${selectedLead} days is ${phpInt(activeRop.median_rop_php)}.`
    el('HoldingNote').textContent = `Holding-rate & safety-stock basis: ${data.assumptions.holding_rate_basis} Safety stock: ${data.assumptions.safety_stock_basis}`
    el('Source').textContent = `Gold table ${data.source.table} v${data.source.table_version} · Payload SHA-256 ${data.source.payload_sha256} · EOQ SHA-256 ${data.source_identity.eoq_results_sha256} · ROP SHA-256 ${data.source_identity.rop_results_sha256} · Dataset ${data.source.dataset_id} (fact v${data.source.fact_version}) · Evidence ${data.source_identity.evidence_folder}.`
    el('Limits').textContent = data.limitations.join(' ')

    el('Content').hidden = false
    costSelect.disabled = false
    leadSelect.disabled = false
    exportBtn.disabled = false

    const sweep = data.cells.filter(c => c.holding_rate === selectedHolding).sort((a, b) => a.order_cost_php - b.order_cost_php)
    chart?.destroy()
    chart = new Chart(el<HTMLCanvasElement>('Canvas'), {
      type: 'bar',
      data: {
        labels: sweep.map(c => c.order_cost_php === data!.population.researcher_order_cost_estimate_php ? `${phpInt(c.order_cost_php)} (est.)` : phpInt(c.order_cost_php)),
        datasets: [
          {
            type: 'bar',
            label: 'Avg cycle stock (₱M)',
            data: sweep.map(c => +(c.avg_cycle_stock_php / 1e6).toFixed(2)),
            backgroundColor: sweep.map(c => c.order_cost_php === selectedCost ? '#0f2a44' : '#94a3b8'),
            borderRadius: 5,
            barPercentage: 0.56,
            yAxisID: 'y',
          },
          {
            type: 'line',
            label: 'Total orders/yr',
            data: sweep.map(c => c.total_orders_per_year),
            borderColor: '#d97706',
            backgroundColor: '#d97706',
            borderWidth: 2.5,
            pointRadius: sweep.map(c => c.order_cost_php === selectedCost ? 6 : 4),
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            tension: 0.2,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {legend: {position: 'bottom', labels: {boxWidth: 10, font: {size: 11}}}},
        scales: {
          x: {grid: {display: false}, ticks: {font: {size: 11}}},
          y: {position: 'left', beginAtZero: true, suggestedMax: 8, ticks: {font: {size: 10.5}, callback: v => `₱${v}M`}, grid: {color: '#eef2f6'}},
          y1: {position: 'right', beginAtZero: true, suggestedMax: 600, ticks: {font: {size: 10.5}, callback: v => `${v} ord`}, grid: {drawOnChartArea: false}},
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
    el('Status').textContent = 'Loading and verifying SO4 EOQ & ROP sensitivity against Gold…'
    try {
      const value = await getJson<So4EoqSensitivity>('/api/sales/so4-eoq-sensitivity', {signal: controller.signal})
      if (disposed || attempt !== sequence) return
      if (!validSo4EoqSensitivity(value)) throw new Error('Invalid SO4 EOQ/ROP sensitivity contract')
      data = value
      loaded = true
      render()
    } catch {
      if (disposed || attempt !== sequence) return
      loaded = false
      clear()
      el('Status').textContent = 'EOQ & ROP sensitivity unavailable. Study table or Gold release could not be verified. No substitute figures were used.'
    } finally {
      if (!disposed && attempt === sequence) reloadBtn.disabled = false
    }
  }

  const exportCsv = () => {
    if (!data) return
    const selectedLead = Number(leadSelect.value)
    const rows = so4EoqSensitivityCsv(data, selectedLead)
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'}))
    const a = document.createElement('a')
    a.href = url
    a.download = `so4-eoq-rop-sensitivity-${Math.round(selectedHolding * 100)}pct-${selectedLead}d.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  panel.addEventListener('click', event => {
    const holdBtn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-eoq-holding]')
    if (holdBtn) {
      selectedHolding = Number(holdBtn.dataset.eoqHolding)
      if (data) render()
      return
    }
    const cellBtn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-eoq-cell]')
    if (cellBtn && data) {
      const [h, c] = (cellBtn.dataset.eoqCell ?? '').split(':')
      if (h && c) {
        selectedHolding = Number(h)
        costSelect.value = c
        render()
      }
      return
    }
    const leadBtn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-eoq-lead]')
    if (leadBtn && data) {
      leadSelect.value = leadBtn.dataset.eoqLead ?? '14'
      render()
    }
  })

  costSelect.addEventListener('change', render)
  leadSelect.addEventListener('change', render)
  reloadBtn.addEventListener('click', () => void load())
  exportBtn.addEventListener('click', exportCsv)

  const off = onPageOpen(root, host, 'inventory', () => { if (!loaded && !reloadBtn.disabled) void load() })

  return () => {
    disposed = true
    ++sequence
    controller?.abort()
    chart?.destroy()
    off()
    panel.remove()
  }
}
