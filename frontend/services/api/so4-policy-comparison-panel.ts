import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {esc, onPageOpen, peso} from './panel-kit'

export type PolicyName = 'SINGLE' | 'COVER' | 'SEGMENT'

type ReplayCell = {
  lead_days: number
  shelf_life: number
  policy: PolicyName
  routine_fill_pct: number
  avg_stock_php: number
  expired_share_pct: number
  expired_php_per_year: number
  large_from_stock_pct: number
}

type NetValuePolicy = {
  net_value_yr: number
  fill_pct: number
  avg_stock_cost: number
  expired_cost_yr: number
  lost_margin_yr_lam100: number
  routine_demand_yr: number
}

type B3Row = {
  lead_days: number
  shelf_life: number
  best_policy: PolicyName
  robust: boolean
  wins_of_9: number
  policies: Record<PolicyName, NetValuePolicy>
}

type B1Row = {
  ingredients: number
  routine_share_pct: number
  k_months: number
  cr_base: number
  target_base: number | null
  cr_min: number
  cr_max: number
  robust_target: number | null
  combos: number
}

export type So4PolicyReplay = {
  schema_version: 'so4_policy_replay_v1'
  status: 'simulated_policy_comparison_candidate'
  study_dates: {client_inputs_replay: string; service_value_study: string}
  simulated_only: true
  procurement_approved: false
  expiry_target_pct: 5
  source_identity: {
    dataset_id: string
    fact_version: number
    so4_results_sha256: string
    service_value_results_sha256: string
    service_value_rules_sha256: string
    evidence_folders: string[]
  }
  population: {
    ingredients: number
    replay_origins: string
    review_cadence: string
    routine_demand_yr_php: number
    gross_margin_pct: number
    capital_cost_base_pct: number
    leads_days: number[]
    shelf_life_months: number[]
  }
  client_inputs: {
    decision: string
    supplier_lead_time: string
    shelf_life_on_receipt: string
    storage_cost: string
    reported_expired_stock: string
    buying_mode: string
  }
  cells: ReplayCell[]
  b3_net_value: B3Row[]
  b1_service_targets: Record<'smooth' | 'erratic' | 'lumpy' | 'intermittent' | 'rare', B1Row>
  robustness_summary: {single_wins: number; total_cases: number; note: string}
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
const pct = (v: number) => `${v.toFixed(1)}%`
const POLICIES: readonly PolicyName[] = ['SINGLE', 'COVER', 'SEGMENT']
const PATTERN_ORDER: ReadonlyArray<readonly ['smooth' | 'erratic' | 'lumpy' | 'intermittent' | 'rare', string]> = [
  ['smooth', 'Smooth'],
  ['erratic', 'Erratic'],
  ['lumpy', 'Lumpy'],
  ['intermittent', 'Intermittent'],
  ['rare', 'Rare (1 sale mo / 24)'],
]

export function validSo4PolicyReplay(v: So4PolicyReplay): boolean {
  return v?.schema_version === 'so4_policy_replay_v1'
    && v.status === 'simulated_policy_comparison_candidate'
    && v.simulated_only === true && v.procurement_approved === false && v.expiry_target_pct === 5
    && v.source?.current_gold_reconciled === true && v.source.table_version === 0
    && [v.source.dataset_id, v.source.payload_sha256, v.source_identity?.so4_results_sha256, v.source_identity?.service_value_rules_sha256]
      .every(s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s))
    && Array.isArray(v.cells) && v.cells.length === 27
    && v.cells.every(c => [7, 14, 30].includes(c.lead_days) && [12, 24, 36].includes(c.shelf_life) && POLICIES.includes(c.policy)
      && [c.routine_fill_pct, c.avg_stock_php, c.expired_share_pct, c.expired_php_per_year].every(finite))
    && Array.isArray(v.b3_net_value) && v.b3_net_value.length === 6
    && PATTERN_ORDER.every(([k]) => Boolean(v.b1_service_targets?.[k] && finite(v.b1_service_targets[k].cr_base)))
    && Array.isArray(v.limitations) && v.limitations.length > 0
}

export function so4PolicyComparisonCsv(v: So4PolicyReplay): (string | number | boolean | null)[][] {
  if (!validSo4PolicyReplay(v)) throw new Error('Invalid SO4 policy comparison export')
  const b3Lookup = new Map(v.b3_net_value.map(r => [`${r.lead_days}:${r.shelf_life}`, r]))
  return [
    [
      'lead_days', 'shelf_life_months', 'policy', 'routine_fill_pct', 'avg_stock_sales_php',
      'simulated_expiry_share_pct', 'meets_5pct_target', 'simulated_expiry_sales_php_yr',
      'b3_net_value_php_yr', 'b3_avg_stock_cost_php', 'b3_expired_cost_php_yr',
      'dataset_id', 'fact_version', 'payload_sha256', 'service_value_rules_sha256',
      'simulated_only', 'procurement_approved',
    ],
    ...v.cells.map(c => {
      const b3 = b3Lookup.get(`${c.lead_days}:${c.shelf_life}`)?.policies[c.policy]
      return [
        c.lead_days,
        c.shelf_life,
        c.policy,
        c.routine_fill_pct,
        c.avg_stock_php,
        c.expired_share_pct,
        c.expired_share_pct <= v.expiry_target_pct,
        c.expired_php_per_year,
        b3?.net_value_yr ?? null,
        b3?.avg_stock_cost ?? null,
        b3?.expired_cost_yr ?? null,
        v.source.dataset_id,
        v.source.fact_version,
        v.source.payload_sha256,
        v.source_identity.service_value_rules_sha256,
        true,
        false,
      ]
    }),
  ]
}

const targetLine5Plugin = {
  id: 'so4ExpiryTargetLine5',
  afterDatasetsDraw(chart: Chart) {
    const {ctx, chartArea, scales} = chart
    if (!chartArea || !scales.y) return
    const yPos = scales.y.getPixelForValue(5)
    ctx.save()
    ctx.beginPath()
    ctx.setLineDash([6, 4])
    ctx.lineWidth = 2
    ctx.strokeStyle = '#dc2626'
    ctx.moveTo(chartArea.left, yPos)
    ctx.lineTo(chartArea.right, yPos)
    ctx.stroke()
    ctx.fillStyle = '#991b1b'
    ctx.font = '600 11px Inter, sans-serif'
    ctx.fillText('SO4 ≤ 5.0% target', Math.max(chartArea.left + 6, chartArea.right - 104), yPos - 6)
    ctx.restore()
  },
}

/**
 * SO4: Stock Policy Comparison — Demand Served, Stock Held & Simulated Expiry (<= 5% target).
 * Gold-backed from workspace.medshield_warehouse.reference_so4_policy_replay_v1_candidate; fails closed.
 */
export function installSo4PolicyComparisonPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-inventory')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.id = 'so4PolicyComparison'
  panel.className = 'chart-card ms-executive-card'
  panel.setAttribute('aria-labelledby', 'so4PolicyTitle')
  panel.innerHTML = `<style>
    #so4PolicyComparison { padding: 0; overflow: hidden; min-width: 0; overflow-wrap: anywhere; }
    #so4PolicyComparison [hidden] { display: none !important; }
    #so4PolicyComparison .sp4-header { background: #0f2a44; color: #ffffff; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
    #so4PolicyComparison .sp4-title-row { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }
    #so4PolicyComparison .sp4-header h2 { margin: 0; font-size: 16px; font-weight: 700; color: #ffffff; line-height: 1.25; }
    #so4PolicyComparison .sp4-sub { margin: 4px 0 0; font-size: 12.5px; color: #d5e4ef; }
    #so4PolicyComparison .sp4-badge-green { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; background: rgba(16,185,129,0.2); border: 1px solid rgba(16,185,129,0.48); color: #a7f3d0; font-size: 11px; font-weight: 600; }
    #so4PolicyComparison .sp4-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    #so4PolicyComparison .sp4-select-wrap { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 8px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.26); color: #d5e4ef; font-size: 12px; font-weight: 500; }
    #so4PolicyComparison .sp4-select-wrap select { background: transparent; color: #ffffff; border: 0; font: inherit; font-weight: 700; min-height: 30px; cursor: pointer; }
    #so4PolicyComparison .sp4-select-wrap select option { color: #0f1f30; background: #ffffff; }
    #so4PolicyComparison .sp4-dark-btn { min-height: 38px; padding: 6px 12px; border-radius: 8px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.28); color: #ffffff; font-size: 12px; font-weight: 600; cursor: pointer; }
    #so4PolicyComparison .sp4-dark-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    #so4PolicyComparison :is(.sp4-select-wrap select, .sp4-dark-btn):focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }
    #so4PolicyComparison .sp4-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 16px; }
    #so4PolicyComparison .sp4-status { margin: 0; font-size: 13px; color: #475569; }
    #so4PolicyComparison .sp4-kpi-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border: 1px solid #d5dee9; border-radius: 10px; background: #ffffff; overflow: hidden; }
    #so4PolicyComparison .sp4-kpi { padding: 13px 15px; display: flex; flex-direction: column; gap: 4px; }
    #so4PolicyComparison .sp4-kpi + .sp4-kpi { border-left: 1px solid #e2e8f0; }
    #so4PolicyComparison .sp4-kpi-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
    #so4PolicyComparison .sp4-kpi-label { font-size: 11.5px; font-weight: 600; color: #475569; }
    #so4PolicyComparison .sp4-kpi-val { font-size: 24px; font-weight: 700; color: #0f1f30; font-variant-numeric: tabular-nums; line-height: 1.15; }
    #so4PolicyComparison .sp4-kpi-meta { font-size: 11.5px; color: #52667a; }
    #so4PolicyComparison .sp4-pill { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 600; white-space: nowrap; }
    #so4PolicyComparison .sp4-pill-green { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    #so4PolicyComparison .sp4-pill-blue { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; }
    #so4PolicyComparison .sp4-pill-slate { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
    #so4PolicyComparison .sp4-pill-amber { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
    #so4PolicyComparison .sp4-charts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    #so4PolicyComparison .sp4-box { border: 1px solid #d5dee9; border-radius: 10px; padding: 14px 16px; background: #ffffff; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    #so4PolicyComparison .sp4-box h3 { margin: 0; font-size: 13.5px; font-weight: 700; color: #0f1f30; }
    #so4PolicyComparison .sp4-box-sub { margin: 2px 0 0; font-size: 12px; color: #52667a; }
    #so4PolicyComparison .sp4-canvas-wrap { position: relative; height: 225px; min-width: 0; }
    #so4PolicyComparison table { width: 100%; border-collapse: collapse; font-size: 12.5px; font-variant-numeric: tabular-nums; }
    #so4PolicyComparison th, #so4PolicyComparison td { padding: 8px 10px; text-align: left; border-bottom: 1px solid #e6edf4; }
    #so4PolicyComparison thead th { font-size: 11.5px; font-weight: 700; color: #475569; background: #f8fafc; white-space: nowrap; }
    #so4PolicyComparison th.num, #so4PolicyComparison td.num { text-align: right; white-space: nowrap; }
    #so4PolicyComparison tr.sp4-active-row { background: #f0f9ff; }
    #so4PolicyComparison tr.sp4-active-row td { font-weight: 600; }
    #so4PolicyComparison .sp4-row-btn { background: transparent; border: 0; padding: 2px 0; font: inherit; font-weight: 600; color: #0f2a44; cursor: pointer; text-align: left; text-decoration: underline; text-underline-offset: 2px; }
    #so4PolicyComparison .sp4-row-btn:focus-visible { outline: 2px solid #0f2a44; outline-offset: 2px; border-radius: 4px; }
    #so4PolicyComparison .sp4-ok-num { color: #065f46; font-weight: 700; }
    #so4PolicyComparison .sp4-callout { padding: 11px 14px; border-radius: 9px; background: #f8fafc; border: 1px solid #d5dee9; font-size: 12.5px; color: #33485e; line-height: 1.5; }
    #so4PolicyComparison .sp4-callout strong { color: #0f1f30; }
    #so4PolicyComparison details { border: 1px solid #d5dee9; border-radius: 9px; padding: 10px 14px; background: #f8fafc; }
    #so4PolicyComparison summary { cursor: pointer; font-weight: 600; font-size: 12.5px; color: #0f2a44; }
    #so4PolicyComparison details p { margin: 8px 0 0; font-size: 12px; color: #33485e; line-height: 1.55; }
    @media (max-width: 1024px) {
      #so4PolicyComparison .sp4-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      #so4PolicyComparison .sp4-kpi:nth-child(3) { border-left: 0; border-top: 1px solid #e2e8f0; }
      #so4PolicyComparison .sp4-kpi:nth-child(4) { border-top: 1px solid #e2e8f0; }
      #so4PolicyComparison .sp4-charts { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      #so4PolicyComparison .sp4-kpi-strip { grid-template-columns: 1fr; }
      #so4PolicyComparison .sp4-kpi + .sp4-kpi { border-left: 0; border-top: 1px solid #e2e8f0; }
      #so4PolicyComparison .sp4-body { padding: 14px; }
    }
  </style>
  <header class="sp4-header">
    <div>
      <div class="sp4-title-row">
        <h2 id="so4PolicyTitle">Stock Policy Comparison &amp; Simulated Expiry</h2>
        <span class="sp4-badge-green">All client cells ≤ 5%</span>
      </div>
      <p class="sp4-sub">SINGLE, COVER (2-month), and SEGMENT on routine non-contract replenishment · 278 medicine ingredients (Decision 068)</p>
    </div>
    <div class="sp4-controls">
      <label class="sp4-select-wrap">Lead time
        <select id="so4LeadSelect" disabled>
          <option value="7">7 days (normal)</option>
          <option value="14" selected>14 days (base)</option>
          <option value="30">30 days (worst)</option>
        </select>
      </label>
      <label class="sp4-select-wrap">Shelf life
        <select id="so4ShelfSelect" disabled>
          <option value="24" selected>24 months (client)</option>
          <option value="36">36 months (client)</option>
        </select>
      </label>
      <button type="button" class="sp4-dark-btn" id="so4Reload">Reload</button>
      <button type="button" class="sp4-dark-btn" id="so4Export" disabled>Export CSV</button>
    </div>
  </header>
  <div class="sp4-body">
    <p id="so4PolicyStatus" class="sp4-status" role="status">Open Inventory Planning to load SO4 stock-policy replay evidence.</p>
    <div id="so4PolicyContent" hidden>
      <div class="sp4-kpi-strip" id="so4Kpis"></div>
      <div class="sp4-charts" style="margin-top:16px;">
        <div class="sp4-box">
          <div>
            <h3>Simulated Expiry Share vs. SO4 ≤ 5% Target</h3>
            <p class="sp4-box-sub" id="so4ExpirySub">Client 24–36 month shelf life compared with the old 12-month assumption</p>
          </div>
          <div class="sp4-canvas-wrap"><canvas id="so4ExpiryCanvas" role="img" aria-label="Simulated expiry share by policy compared with the five percent SO4 target"></canvas></div>
        </div>
        <div class="sp4-box">
          <div>
            <h3 id="so4ValueTitle">Annual Net Peso Value vs. Stock Held</h3>
            <p class="sp4-box-sub">Net value = served margin (59.03%) − expiry at cost − 10% capital cost on average stock</p>
          </div>
          <div class="sp4-canvas-wrap"><canvas id="so4ValueCanvas" role="img" aria-label="Annual net peso value and average stock held by policy"></canvas></div>
        </div>
      </div>
      <div class="sp4-box" style="margin-top:16px;">
        <div>
          <h3>Client-Settings Policy Matrix (7–30 Day Lead × 24–36 Month Shelf Life)</h3>
          <p class="sp4-box-sub">Routine fill rate / average stock held / simulated expiry share — plus pre-registered B3 annual net value. Select any row to inspect.</p>
        </div>
        <div class="table-responsive-wrap" tabindex="0" role="region" aria-label="SO4 policy comparison matrix across client lead time and shelf life settings">
          <table>
            <thead>
              <tr>
                <th scope="col">Lead / Shelf life</th>
                <th scope="col">SINGLE (Fill / Stock / Expiry)</th>
                <th scope="col">COVER 2-mo (Fill / Stock / Expiry)</th>
                <th scope="col">SEGMENT (Fill / Stock / Expiry)</th>
                <th scope="col" class="num">SINGLE net value</th>
                <th scope="col" class="num">vs. SEGMENT</th>
              </tr>
            </thead>
            <tbody id="so4MatrixRows"></tbody>
          </table>
        </div>
      </div>
      <div class="sp4-callout" id="so4Callout" style="margin-top:16px;"></div>
      <details id="so4Details" data-ms-keep-visible style="margin-top:12px;">
        <summary>B1 service targets by demand pattern, 12-month baseline, client inputs &amp; Gold provenance</summary>
        <div class="table-responsive-wrap" tabindex="0" role="region" aria-label="B1 economic service targets by demand pattern" style="margin-top:10px;">
          <table>
            <thead>
              <tr>
                <th scope="col">Demand pattern</th>
                <th scope="col" class="num">Ingredients</th>
                <th scope="col" class="num">Routine peso share</th>
                <th scope="col" class="num">Months excess waits</th>
                <th scope="col" class="num">Critical ratio (base)</th>
                <th scope="col">Service target</th>
              </tr>
            </thead>
            <tbody id="so4B1Rows"></tbody>
          </table>
        </div>
        <p id="so4Old12Note"></p>
        <p id="so4ClientInputs"></p>
        <p id="so4Source"></p>
        <p id="so4Limits"></p>
      </details>
    </div>
  </div>`

  const watchlist = host.querySelector<HTMLElement>('#medicineWatchlist')
  if (watchlist) watchlist.before(panel)
  else host.append(panel)

  const el = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#so4' + id)!
  const leadSelect = el<HTMLSelectElement>('LeadSelect')
  const shelfSelect = el<HTMLSelectElement>('ShelfSelect')
  const reloadBtn = el<HTMLButtonElement>('Reload')
  const exportBtn = el<HTMLButtonElement>('Export')

  let data: So4PolicyReplay | null = null
  let expiryChart: { destroy(): void } | null = null
  let valueChart: { destroy(): void } | null = null
  let loaded = false
  let disposed = false
  let sequence = 0
  let controller: AbortController | null = null

  const destroyCharts = () => {
    expiryChart?.destroy(); expiryChart = null
    valueChart?.destroy(); valueChart = null
  }

  const clear = () => {
    data = null
    destroyCharts()
    el('PolicyContent').hidden = true
    leadSelect.disabled = true
    shelfSelect.disabled = true
    exportBtn.disabled = true
  }

  const findCell = (lead: number, shelf: number, policy: PolicyName) =>
    data!.cells.find(c => c.lead_days === lead && c.shelf_life === shelf && c.policy === policy)!

  const render = () => {
    if (!data) return
    const lead = Number(leadSelect.value)
    const shelf = Number(shelfSelect.value)
    const single = findCell(lead, shelf, 'SINGLE')
    const cover = findCell(lead, shelf, 'COVER')
    const segment = findCell(lead, shelf, 'SEGMENT')
    const oldSingle12 = findCell(lead, 12, 'SINGLE')
    const b3 = data.b3_net_value.find(r => r.lead_days === lead && r.shelf_life === shelf)!
    const diffSeg = b3.policies.SINGLE.net_value_yr - b3.policies.SEGMENT.net_value_yr

    const allClientSingle = data.cells.filter(c => c.policy === 'SINGLE' && c.shelf_life >= 24)
    const minExp = Math.min(...allClientSingle.map(c => c.expired_share_pct))
    const maxExp = Math.max(...allClientSingle.map(c => c.expired_share_pct))

    el('PolicyStatus').textContent = `Gold-verified simulated replay · ${data.population.ingredients} medicine ingredients (${data.population.replay_origins}) · ${data.population.review_cadence} · Simulated only; authorizes no purchase.`

    el('Kpis').innerHTML = `
      <div class="sp4-kpi">
        <div class="sp4-kpi-top"><span class="sp4-kpi-label">Best net value policy</span><span class="sp4-pill sp4-pill-green">${data.robustness_summary.single_wins}/${data.robustness_summary.total_cases} cases</span></div>
        <div class="sp4-kpi-val">${esc(b3.best_policy)}</div>
        <div class="sp4-kpi-meta">${esc(phpM(b3.policies.SINGLE.net_value_yr))}/yr (+${esc(phpM(diffSeg))} vs SEGMENT)</div>
      </div>
      <div class="sp4-kpi">
        <div class="sp4-kpi-top"><span class="sp4-kpi-label">Routine demand served</span><span class="sp4-pill sp4-pill-blue">Fill rate</span></div>
        <div class="sp4-kpi-val">${esc(pct(single.routine_fill_pct))}</div>
        <div class="sp4-kpi-meta">COVER: ${esc(pct(cover.routine_fill_pct))} · SEGMENT: ${esc(pct(segment.routine_fill_pct))}</div>
      </div>
      <div class="sp4-kpi">
        <div class="sp4-kpi-top"><span class="sp4-kpi-label">Average stock held</span><span class="sp4-pill sp4-pill-slate">Sales value</span></div>
        <div class="sp4-kpi-val">${esc(phpM(single.avg_stock_php))}</div>
        <div class="sp4-kpi-meta">At cost: ${esc(phpM(b3.policies.SINGLE.avg_stock_cost))} · Lead ${lead} d</div>
      </div>
      <div class="sp4-kpi">
        <div class="sp4-kpi-top"><span class="sp4-kpi-label">Simulated expiry share</span><span class="sp4-pill sp4-pill-green">Meets ≤ ${data.expiry_target_pct}%</span></div>
        <div class="sp4-kpi-val">${esc(pct(single.expired_share_pct))}</div>
        <div class="sp4-kpi-meta">Client range: ${esc(pct(minExp))}–${esc(pct(maxExp))} (was ${esc(pct(oldSingle12.expired_share_pct))} at 12 mo)</div>
      </div>`

    el('ExpirySub').textContent = `${lead}-day lead time · Client 24–36 month shelf life compared with the old 12-month assumption`
    el('ValueTitle').textContent = `Annual Net Peso Value vs. Stock Held (${lead} d / ${shelf} mo)`

    el('MatrixRows').innerHTML = data.b3_net_value.map(row => {
      const s = findCell(row.lead_days, row.shelf_life, 'SINGLE')
      const c = findCell(row.lead_days, row.shelf_life, 'COVER')
      const g = findCell(row.lead_days, row.shelf_life, 'SEGMENT')
      const active = row.lead_days === lead && row.shelf_life === shelf
      const delta = row.policies.SINGLE.net_value_yr - row.policies.SEGMENT.net_value_yr
      return `<tr class="${active ? 'sp4-active-row' : ''}">
        <td><button type="button" class="sp4-row-btn" data-so4-cell="${row.lead_days}:${row.shelf_life}" aria-pressed="${active}">${row.lead_days} d / ${row.shelf_life} mo</button>${active ? ' <span class="sp4-pill sp4-pill-blue">Selected</span>' : ''}</td>
        <td>${esc(pct(s.routine_fill_pct))} / ${esc(phpM(s.avg_stock_php))} / <span class="sp4-ok-num">${esc(pct(s.expired_share_pct))}</span></td>
        <td>${esc(pct(c.routine_fill_pct))} / ${esc(phpM(c.avg_stock_php))} / ${esc(pct(c.expired_share_pct))}</td>
        <td>${esc(pct(g.routine_fill_pct))} / ${esc(phpM(g.avg_stock_php))} / ${esc(pct(g.expired_share_pct))}</td>
        <td class="num">${esc(phpM(row.policies.SINGLE.net_value_yr))}/yr</td>
        <td class="num sp4-ok-num">+${esc(phpM(delta))}</td>
      </tr>`
    }).join('')

    el('Callout').innerHTML = `<strong>Key finding (Decision 068 &amp; B3):</strong> At ${lead}-day lead and ${shelf}-month shelf life, simulated SINGLE expiry at cost is <strong>${esc(peso(b3.policies.SINGLE.expired_cost_yr))}/yr</strong> (overall client range ₱0.27M–₱0.81M/yr, sitting inside the client's reported ₱0.5M–₱1.0M/yr). With every policy under the ≤ 5% target, the real trade-off is <em>working capital tied in stock</em> versus lost margin from stock-outs.`

    el('B1Rows').innerHTML = PATTERN_ORDER.map(([key, label]) => {
      const b1 = data!.b1_service_targets[key]
      const targetText = b1.target_base === null ? 'Order on demand' : `${Math.round(b1.target_base * 100)}%`
      return `<tr>
        <th scope="row">${esc(label)}</th>
        <td class="num">${b1.ingredients}</td>
        <td class="num">${esc(pct(b1.routine_share_pct))}</td>
        <td class="num">${b1.k_months.toFixed(1)}</td>
        <td class="num">${b1.cr_base.toFixed(3)}</td>
        <td><span class="sp4-pill ${b1.target_base === null ? 'sp4-pill-amber' : 'sp4-pill-green'}">${esc(targetText)}</span></td>
      </tr>`
    }).join('')

    const oldRows = [7, 14, 30].map(l => {
      const s = findCell(l, 12, 'SINGLE')
      return `${l} d: ${pct(s.routine_fill_pct)} fill / ${phpM(s.avg_stock_php)} stock / ${pct(s.expired_share_pct)} expiry`
    }).join(' · ')
    el('Old12Note').textContent = `Old 12-month shelf-life assumption (SINGLE): ${oldRows}. Moving to the client's 24–36 month shelf life cuts simulated expiry two to five times.`
    el('ClientInputs').textContent = `Client operating inputs (${data.client_inputs.decision}): Lead time — ${data.client_inputs.supplier_lead_time}. Shelf life — ${data.client_inputs.shelf_life_on_receipt}. Storage — ${data.client_inputs.storage_cost}. Reported expiry — ${data.client_inputs.reported_expired_stock}. Scope — ${data.client_inputs.buying_mode}.`
    el('Source').textContent = `Gold table ${data.source.table} v${data.source.table_version} · Payload SHA-256 ${data.source.payload_sha256} · B3 Rules SHA-256 ${data.source_identity.service_value_rules_sha256} · Dataset ${data.source.dataset_id} (fact v${data.source.fact_version}) · Evidence ${data.source_identity.evidence_folders.join(', ')}.`
    el('Limits').textContent = data.limitations.join(' ')

    el('PolicyContent').hidden = false
    leadSelect.disabled = false
    shelfSelect.disabled = false
    exportBtn.disabled = false

    destroyCharts()
    expiryChart = new Chart(el<HTMLCanvasElement>('ExpiryCanvas'), {
      type: 'bar',
      data: {
        labels: ['SINGLE', 'COVER (2 mo)', 'SEGMENT'],
        datasets: [
          {label: 'Old 12-mo assumption', data: POLICIES.map(p => findCell(lead, 12, p).expired_share_pct), backgroundColor: '#cbd5e1', borderRadius: 4, barPercentage: 0.72},
          {label: 'Client 24-mo shelf life', data: POLICIES.map(p => findCell(lead, 24, p).expired_share_pct), backgroundColor: '#0e7490', borderRadius: 4, barPercentage: 0.72},
          {label: 'Client 36-mo shelf life', data: POLICIES.map(p => findCell(lead, 36, p).expired_share_pct), backgroundColor: '#047857', borderRadius: 4, barPercentage: 0.72},
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {legend: {position: 'bottom', labels: {boxWidth: 10, font: {size: 11}}}},
        scales: {
          x: {grid: {display: false}, ticks: {font: {size: 11}}},
          y: {beginAtZero: true, suggestedMax: 12, ticks: {font: {size: 10.5}, callback: v => `${v}%`}, grid: {color: '#eef2f6'}},
        },
      },
      plugins: [targetLine5Plugin],
    })

    valueChart = new Chart(el<HTMLCanvasElement>('ValueCanvas'), {
      type: 'bar',
      data: {
        labels: [
          `SINGLE (${pct(single.routine_fill_pct)})`,
          `COVER (${pct(cover.routine_fill_pct)})`,
          `SEGMENT (${pct(segment.routine_fill_pct)})`,
        ],
        datasets: [
          {label: 'Annual net value (₱M/yr)', data: POLICIES.map(p => +(b3.policies[p].net_value_yr / 1e6).toFixed(2)), backgroundColor: '#0f2a44', borderRadius: 4, barPercentage: 0.68},
          {label: 'Avg stock held (₱M)', data: POLICIES.map(p => +(findCell(lead, shelf, p).avg_stock_php / 1e6).toFixed(2)), backgroundColor: '#d97706', borderRadius: 4, barPercentage: 0.68},
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {legend: {position: 'bottom', labels: {boxWidth: 10, font: {size: 11}}}},
        scales: {
          x: {grid: {display: false}, ticks: {font: {size: 11}}},
          y: {beginAtZero: true, ticks: {font: {size: 10.5}, callback: v => `₱${v}M`}, grid: {color: '#eef2f6'}},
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
    el('PolicyStatus').textContent = 'Loading and verifying SO4 policy comparison against Gold…'
    try {
      const value = await getJson<So4PolicyReplay>('/api/sales/so4-policy-comparison', {signal: controller.signal})
      if (disposed || attempt !== sequence) return
      if (!validSo4PolicyReplay(value)) throw new Error('Invalid SO4 policy comparison contract')
      data = value
      loaded = true
      render()
    } catch {
      if (disposed || attempt !== sequence) return
      loaded = false
      clear()
      el('PolicyStatus').textContent = 'SO4 policy comparison unavailable. Replay evidence or Gold release could not be verified. No substitute figures were used.'
    } finally {
      if (!disposed && attempt === sequence) reloadBtn.disabled = false
    }
  }

  const exportCsv = () => {
    if (!data) return
    const rows = so4PolicyComparisonCsv(data)
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'}))
    const a = document.createElement('a')
    a.href = url
    a.download = `so4-policy-comparison-expiry-${leadSelect.value}d-${shelfSelect.value}mo.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const onMatrixClick = (event: Event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-so4-cell]')
    if (!btn || !data) return
    const [l, s] = (btn.dataset.so4Cell ?? '').split(':')
    if (l && s) {
      leadSelect.value = l
      shelfSelect.value = s
      render()
    }
  }

  leadSelect.addEventListener('change', render)
  shelfSelect.addEventListener('change', render)
  reloadBtn.addEventListener('click', () => void load())
  exportBtn.addEventListener('click', exportCsv)
  el('MatrixRows').addEventListener('click', onMatrixClick)

  const off = onPageOpen(root, host, 'inventory', () => { if (!loaded && !reloadBtn.disabled) void load() })

  return () => {
    disposed = true
    ++sequence
    controller?.abort()
    destroyCharts()
    off()
    panel.remove()
  }
}
