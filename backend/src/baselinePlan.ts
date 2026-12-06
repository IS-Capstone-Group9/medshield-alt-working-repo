import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease} from './originalItemizedSource'
import {FAMILY_BINDING, parseFamilyMapping} from './familyAbcXyz'
import {buildPrescriptivePolicy, policySalesSql, POLICY} from './prescriptivePolicy'
import {readUnitCostReference} from './unitCostReference'

/**
 * Automatic baseline plan (Phase 4; proposed decision in docs/proposals/AUTOMATIC_BASELINE_PLAN_PROPOSAL.md).
 * No manual input: the existing sales-led family stock policy (sales_led_family_policy_v2) is evaluated at every registered
 * lead time (A3: 7, 14, 30 days) on one read of the same data. Each family is classified so a planner knows what to do:
 *   large_order_driven  – erratic (Z) family; stock cannot cover institutional orders → prepare readiness from tender notices
 *   lead_time_sensitive – order-up-to moves more than SENSITIVITY_PCT of the 14-day level across 7–30 days → confirm lead time
 *   robust              – otherwise → review the 14-day level as the baseline
 * Pesos at sales value with recorded family cost ratios; never purchase quantities. Disabled unless the gateway sets
 * MEDSHIELD_BASELINE_PLAN_ENABLED=1, which requires the proposal's approval to be recorded as a decision.
 */
export const BASELINE_PLAN = {version: 'automatic_baseline_plan_v1_proposed', leadDays: POLICY.leadDays, baseLead: 14, sensitivityPct: 25} as const
export const baselinePlanEnabled = (env = process.env) => env.MEDSHIELD_BASELINE_PLAN_ENABLED === '1'

type Policy = ReturnType<typeof buildPrescriptivePolicy>
export type FamilyClass = 'robust' | 'lead_time_sensitive' | 'large_order_driven'

export function classifyBaseline(byLead: Record<number, Policy>) {
  const base = byLead[BASELINE_PLAN.baseLead]
  if (!base) throw new Error('Base lead time missing')
  const at = (lead: number, family: string) => byLead[lead]?.families.find(f => f.family === family) ?? null
  const families = base.families.map(f => {
    const lo = at(7, f.family), hi = at(30, f.family)
    const spreadPct = lo && hi && f.order_up_to_php > 0 ? 100 * (hi.order_up_to_php - lo.order_up_to_php) / f.order_up_to_php : null
    const cls: FamilyClass = f.xyz_class === 'Z' ? 'large_order_driven' : spreadPct === null || spreadPct > BASELINE_PLAN.sensitivityPct ? 'lead_time_sensitive' : 'robust'
    return {family: f.family, xyz_class: f.xyz_class, monthly_demand_php: f.monthly_demand_php, order_up_to_php_14d: f.order_up_to_php,
      order_up_to_php_7d: lo?.order_up_to_php ?? null, order_up_to_php_30d: hi?.order_up_to_php ?? null, lead_time_spread_pct: spreadPct,
      order_up_to_cost_php_14d: f.order_up_to_cost_php, classification: cls,
      action: cls === 'robust' ? 'Review the 14-day level as the baseline' : cls === 'lead_time_sensitive' ? 'Confirm the supplier lead time before relying on this level' : 'Prepare readiness from tender or order notices; stock cannot cover these orders'}
  })
  const count = (c: FamilyClass) => families.filter(f => f.classification === c).length
  const sum = (c: FamilyClass | null, k: 'order_up_to_php_14d') => families.filter(f => c === null || f.classification === c).reduce((n, f) => n + f[k], 0)
  return {status: 'automatic_baseline_plan', version: BASELINE_PLAN.version, origin_period: base.origin_period, policy_version: base.policy_version,
    rules: {lead_days: BASELINE_PLAN.leadDays, base_lead_days: BASELINE_PLAN.baseLead, sensitivity_pct: BASELINE_PLAN.sensitivityPct},
    summary: {families: families.length, robust: count('robust'), lead_time_sensitive: count('lead_time_sensitive'), large_order_driven: count('large_order_driven'),
      order_up_to_php_14d: sum(null, 'order_up_to_php_14d'), robust_order_up_to_php_14d: sum('robust', 'order_up_to_php_14d')},
    families: families.sort((a, b) => b.order_up_to_php_14d - a.order_up_to_php_14d),
    validation_crosswalk: base.validation_crosswalk, mapping: base.mapping,
    assumptions: {lead_days: 'A3 registered range (assumed, not supplier-verified)', service_targets: 'stated policy choice', costs: 'recorded family TP ratios where available'},
    evidence_label: 'Planning estimate (assumed inputs)', operational_inputs_verified: false, procurement_approved: false,
    note: 'Automatic review list from sales history and registered assumptions. Earlier policy benefits are not evaluated for this cohort (see validation_crosswalk). Not a purchase order.'}
}

export async function readBaselinePlan(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [saved, history, sales, reference] = await Promise.all([
    execute(`SELECT mapping_sha256, payload_json FROM ${FAMILY_BINDING.table}`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${FAMILY_BINDING.table} LIMIT 1`, {rowLimit: 1}),
    execute(policySalesSql(release), {rowLimit: 50000}),
    readUnitCostReference(execute),
  ])
  if (history.rows[0]?.version !== '0' || saved.rows.length !== 1 || saved.rows[0].mapping_sha256 !== FAMILY_BINDING.mappingSha256) throw new Error('Family mapping table changed or missing')
  const mapping = parseFamilyMapping(String(saved.rows[0].payload_json))
  const byLead = Object.fromEntries(BASELINE_PLAN.leadDays.map(l => [l, buildPrescriptivePolicy(mapping, sales.rows, l, reference)])) as Record<number, Policy>
  return {...classifyBaseline(byLead), source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version}}
}
