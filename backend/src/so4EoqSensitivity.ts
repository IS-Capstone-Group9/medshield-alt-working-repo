import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease} from './originalItemizedSource'

/**
 * SO4 Economic Order Quantity (EOQ) & Reorder Point (ROP) sensitivity with client inputs
 * (outputs/eoq_client_inputs_20261202, Decision 068 & Decision 076).
 * Immutable Delta v0 candidate reference stored in Databricks Gold; fails closed on
 * outage, version drift, SHA-256 mismatch, or Gold release drift. Scenario only; authorizes no purchase.
 */
export const SO4_EOQ_SENSITIVITY_BINDING = {
  table: 'workspace.medshield_warehouse.reference_so4_eoq_rop_sensitivity_v1_candidate',
  payloadSha256: '7e95285e9521b21a3ae136db756ace5b9fc83d7f05c86828357077f003881782',
} as const

type Release = Awaited<ReturnType<typeof readOriginalItemizedRelease>>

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

export type So4EoqSensitivityPayload = {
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
}

const requireValue = (ok: unknown) => {
  if (!ok) throw new Error('SO4 EOQ/ROP sensitivity evidence is unavailable or inconsistent')
}
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

export function parseSo4EoqSensitivity(raw: string): So4EoqSensitivityPayload {
  requireValue(createHash('sha256').update(raw, 'utf8').digest('hex') === SO4_EOQ_SENSITIVITY_BINDING.payloadSha256)
  const p = JSON.parse(raw) as So4EoqSensitivityPayload
  requireValue(
    p.schema_version === 'so4_eoq_rop_sensitivity_v1'
    && p.status === 'scenario_sensitivity_candidate'
    && p.post_hoc === true && p.scenario_only === true && p.procurement_approved === false
    && /^[a-f0-9]{64}$/.test(p.source_identity?.dataset_id ?? '')
    && /^[a-f0-9]{64}$/.test(p.source_identity?.eoq_results_sha256 ?? '')
    && /^[a-f0-9]{64}$/.test(p.source_identity?.rop_results_sha256 ?? '')
    && p.population?.ingredients_with_demand === 192
    && finite(p.population.annual_demand_at_cost_php)
    && finite(p.population.avg_daily_demand_at_cost_php)
    && p.population.days_per_year === 365
    && p.population.default_lead_days === 14
    && Array.isArray(p.cells) && p.cells.length === 8
    && Array.isArray(p.rop_by_lead_days) && p.rop_by_lead_days.length === 3
    && Array.isArray(p.top_ingredients) && p.top_ingredients.length === 15
    && Array.isArray(p.limitations) && p.limitations.length >= 4,
  )
  for (const c of p.cells) {
    requireValue(
      [0.12, 0.15].includes(c.holding_rate)
      && [500, 1000, 2000, 5000].includes(c.order_cost_php)
      && [
        c.median_orders_per_year,
        c.ingredients_ordering_monthly_or_more,
        c.ingredients_ordering_quarterly_or_less,
        c.total_orders_per_year,
        c.avg_cycle_stock_php,
        c.annual_order_plus_holding_php,
      ].every(finite),
    )
  }
  const leadSet = new Set<number>()
  for (const r of p.rop_by_lead_days) {
    requireValue(
      [7, 14, 30].includes(r.lead_days)
      && !leadSet.has(r.lead_days)
      && typeof r.label === 'string' && r.label.length > 0
      && [
        r.avg_daily_demand_at_cost_php,
        r.lead_time_demand_php,
        r.safety_stock_php,
        r.reorder_point_php,
        r.median_rop_php,
        r.days_of_cover_at_rop,
      ].every(finite)
      && r.reorder_point_php === r.lead_time_demand_php + r.safety_stock_php,
    )
    leadSet.add(r.lead_days)
  }
  requireValue(leadSet.size === 3)
  for (const ing of p.top_ingredients) {
    requireValue(
      typeof ing.ingredient === 'string' && ing.ingredient.length > 0
      && finite(ing.annual_demand_at_cost_php) && ing.annual_demand_at_cost_php > 0
      && finite(ing.avg_daily_demand_php) && ing.avg_daily_demand_php > 0
      && [0.9, 0.95].includes(ing.service_target_q),
    )
    for (const k of ['7', '14', '30'] as const) {
      const entry = ing.rop_by_lead_days?.[k]
      requireValue(
        entry
        && [entry.lead_time_demand_php, entry.safety_stock_php, entry.reorder_point_php].every(finite)
        && entry.reorder_point_php === entry.lead_time_demand_php + entry.safety_stock_php,
      )
    }
  }
  return p
}

export function validateSo4EoqSource(payload: So4EoqSensitivityPayload, release: Release) {
  requireValue(
    release.dataset_id === payload.source_identity.dataset_id
    && release.fact_delta_version === payload.source_identity.fact_version,
  )
}

export async function readSo4EoqSensitivity(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [stored, history] = await Promise.all([
    execute(`SELECT payload_sha256, payload_json FROM ${SO4_EOQ_SENSITIVITY_BINDING.table} VERSION AS OF 0`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${SO4_EOQ_SENSITIVITY_BINDING.table} LIMIT 1`, {rowLimit: 1}),
  ])
  requireValue(
    history.rows.length === 1 && history.rows[0].version === '0'
    && stored.rows.length === 1 && stored.rows[0].payload_sha256 === SO4_EOQ_SENSITIVITY_BINDING.payloadSha256,
  )
  const payload = parseSo4EoqSensitivity(String(stored.rows[0].payload_json ?? ''))
  validateSo4EoqSource(payload, release)
  return {
    ...payload,
    source: {
      dataset_id: release.dataset_id,
      fact_version: release.fact_delta_version,
      payload_sha256: SO4_EOQ_SENSITIVITY_BINDING.payloadSha256,
      table: SO4_EOQ_SENSITIVITY_BINDING.table,
      table_version: 0,
      current_gold_reconciled: true,
    },
  }
}
