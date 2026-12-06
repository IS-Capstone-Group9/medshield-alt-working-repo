import {executeDatabricksStatement} from './databricks'
import {cachedRead} from './readCache'
import {readOriginalItemizedRelease, originalItemizedFactSql} from './originalItemizedSource'
import {FAMILY_BINDING, parseFamilyMapping} from './familyAbcXyz'
import {readUnitCostReference, type UnitCostReference, type UnitReferenceTier} from './unitCostReference'
import type {DescriptiveRelease} from './descriptiveSource'
import {PRODUCT_EVIDENCE_POLICY, FAMILY_REFERENCE_LIMITATION} from './productEvidencePolicy'

// SINGLE policy, 12-month shelf life. Rounded registered replay evidence, not a measured loss rate.
export const SINGLE_POLICY_EXPIRY = {
  rate: 0.078,
  shelfLifeMonths: 12,
  evidence: 'outputs/so4_segment_policy_20261121/results.json',
  rulesSha256: 'a6308adc3372e9f8c8c949960fd9401ed5d92701c918f0e523bda782bb0537de',
} as const

/**
 * Data-driven order-up-to policy for A-class product families (O4 candidate; revised history rules need separate acceptance).
 * Extends outputs/o4_prescriptive_policy_20261113/run.py: demand = six-month mean; target from prior-year XYZ class;
 * safety stock = target quantile of the family's last 24 known lead-time errors. Pesos at sales value, not purchase
 * quantities. First-observation history gates are applied before classes/errors; cost estimates use paired Gold inputs.
 * Lead time is a researcher assumption (A3).
 */
export const POLICY = {
  version: 'sales_led_family_policy_v2',
  start: '2020-01',
  targets: {X: 0.95, Y: 0.95, Z: 0.9} as Record<string, number>,
  leadDays: [7, 14, 30] as const,
  defaultLeadDays: 14,
  minErrors: 12,
  errorWindow: 24,
} as const

/**
 * G05 validation crosswalk. Each retained policy study is compared with the served v2 policy on the settings that define
 * its population. A study's benefit carries over only when every dimension matches; otherwise the claim is shown as
 * "not evaluated for this cohort". Values are copied from each study's results.json / README; the studies stay unchanged.
 */
export const POLICY_STUDIES = [
  {study: 'outputs/o4_prescriptive_policy_20261113', claim: '94.4% cycle service vs 91.1% target (14 days)', grain: 'family', mapping_sha256: 'df9050d7fd7745ea63a2ab4e9035a3f9a8a1b143f2f73a6ad306a1ddab3a823d',
    families: 65, start: '2020-01', origins: '2021-12..2026-07', cost_basis: 'not_used', history_gates: false},
  {study: 'outputs/benefit_sensitivity_20261117', claim: '15–52% less stock than a uniform rule; 34.1% at 14 days (simulated)', grain: 'family', mapping_sha256: 'df9050d7fd7745ea63a2ab4e9035a3f9a8a1b143f2f73a6ad306a1ddab3a823d',
    families: 65, start: '2020-01', origins: '2021-12..2026-07', cost_basis: 'company_share_0.4097', history_gates: false},
  {study: 'outputs/family_rerun_20261111', claim: '96.2% service for per-family 95% safety stock', grain: 'family', mapping_sha256: 'df9050d7fd7745ea63a2ab4e9035a3f9a8a1b143f2f73a6ad306a1ddab3a823d',
    families: null, start: '2020-01', origins: 'prior-year A families', cost_basis: 'not_used', history_gates: false},
  {study: 'outputs/so4_segment_policy_20261121', claim: 'Single reference: 87.0% routine fill, 7.8% simulated expiry (12-month shelf life)', grain: 'ingredient', mapping_sha256: null,
    families: null, start: '2020-01', origins: '2022-07..2026-09', cost_basis: 'ingredient_dominant_product', history_gates: false},
  {study: 'outputs/so4_client_inputs_20261202', claim: 'Client inputs (lead 7–30d, shelf life 24–36 months): single reference 84.8–91.4% routine fill, 1.5–3.7% simulated expiry (post-hoc)', grain: 'ingredient', mapping_sha256: null,
    families: null, start: '2020-01', origins: '2022-07..2026-09', cost_basis: 'ingredient_dominant_product', history_gates: false},
  {study: 'outputs/v2_policy_replay_20261129', claim: '93.9% cycle service vs 91.6% target (14d); 32.8% less stock than uniform rule (23.6–42.4% across 7–30d); 3.4% simulated FEFO expiry', grain: 'family',
    mapping_sha256: '8b96ff67b91346885ab569cbfde78ce02ef66e9c8beb1753dbdf3b2944b9edcf',
    families: 45, start: '2020-01', origins: '2021-12..2026-07', cost_basis: 'recorded_family_tp', history_gates: true},
] as const

export function policyValidationCrosswalk(served: {mapping_sha256: string; families: number; start: string; lead_days: number}) {
  const rows = POLICY_STUDIES.map(st => {
    const differences: string[] = []
    if (st.grain !== 'family') differences.push(`grain: ${st.grain} vs family`)
    if (st.mapping_sha256 !== served.mapping_sha256) differences.push(`family mapping: ${st.mapping_sha256 ? st.mapping_sha256.slice(0, 8) : 'none'} vs ${served.mapping_sha256.slice(0, 8)}`)
    if (st.families !== null && st.families !== served.families) differences.push(`families: ${st.families} vs ${served.families}`)
    if (st.start !== served.start) differences.push(`history start: ${st.start} vs ${served.start}`)
    if (!st.history_gates) differences.push('first-observation history gates: absent in study, applied in v2')
    if (st.cost_basis !== 'not_used' && st.cost_basis !== 'recorded_family_tp') differences.push(`cost basis: ${st.cost_basis} vs recorded family TP ratio`)
    return {study: st.study, claim: st.claim, differences,
      claim_status: differences.length ? 'not_evaluated_for_this_cohort' : 'evaluated_on_matching_population'}
  })
  return {served: {...served, policy_version: POLICY.version}, studies: rows,
    transferable_claims: rows.filter(r => r.claim_status === 'evaluated_on_matching_population').map(r => r.claim),
    note: 'A study claim applies to the served policy only when its population matches. Differences are listed rather than reconciled; v2_policy_replay_20261129 matches the 45-family v2 cohort retrospectively on 2020-01..2026-09.'}
}

type Mapping = ReturnType<typeof parseFamilyMapping>
type Case = {o: number; xyz: string; q: number; d: number; s: number; a: number}

export function policySalesSql(release: DescriptiveRelease) {
  return `SELECT normalized_product, DATE_FORMAT(date_delivered, 'yyyy-MM') AS period, CAST(SUM(net_sales) AS STRING) AS net_php,
    CAST(SUM(CASE WHEN is_gross_margin_eligible THEN acquisition_cost END) AS STRING) AS cost_php,
    CAST(SUM(CASE WHEN is_gross_margin_eligible THEN net_sales END) AS STRING) AS margin_basis_php
    FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible AND date_delivered >= DATE'${POLICY.start}-01'
    GROUP BY normalized_product, DATE_FORMAT(date_delivered, 'yyyy-MM')`
}

/** numpy's default (linear) quantile, so results match the offline study. */
export function quantile(values: number[], q: number) {
  const s = [...values].sort((a, b) => a - b), h = (s.length - 1) * q, lo = Math.floor(h)
  return lo + 1 < s.length ? s[lo] + (h - lo) * (s[lo + 1] - s[lo]) : s[lo]
}

const monthIndex = (p: string) => Number(p.slice(0, 4)) * 12 + Number(p.slice(5, 7)) - 1

const missingUnitCostReference = (): never => { throw new Error('The Gold unit-cost reference is required') }

export function buildPrescriptivePolicy(mapping: Mapping, rows: Array<Record<string, string | null>>, leadDays: number = POLICY.defaultLeadDays, reference: UnitCostReference = missingUnitCostReference()) {
  if (!(POLICY.leadDays as readonly number[]).includes(leadDays)) throw new Error('Unsupported lead time')
  const periods = [...new Set(rows.map(r => String(r.period)))].sort()
  if (!periods.length || periods[0] !== POLICY.start || periods.some(p => !/^\d{4}-(0[1-9]|1[0-2])$/.test(p))) throw new Error('Family history must start in ' + POLICY.start)
  if (periods.some((p, i) => i && monthIndex(p) - monthIndex(periods[i - 1]) !== 1)) throw new Error('Family history has a missing month')
  const N = periods.length, ix = new Map(periods.map((p, i) => [p, i]))
  if (N < 36) throw new Error('Not enough history for the policy')
  const fam = new Map<string, number[]>()
  const firstObserved = new Map<string, number>()
  const famCost = new Map<string, number>()
  const famMarginBasis = new Map<string, number>()
  const famQty = new Map<string, number[]>()
  const unmapped = new Map<string, {product: string; net_php: number; observed_months: Set<string>}>()
  for (const r of rows) {
    const label = r.normalized_product, net = Number(r.net_php)
    if (!label || r.net_php === null || r.net_php === '' || !Number.isFinite(net)) throw new Error('Invalid family sales row')
    const family = mapping.families[label]
    if (!Object.hasOwn(mapping.families, label) || !family) {
      const item = unmapped.get(label) ?? {product: label, net_php: 0, observed_months: new Set<string>()}
      item.net_php += net; item.observed_months.add(String(r.period)); unmapped.set(label, item)
      continue
    }
    const idx = ix.get(String(r.period))!
    firstObserved.set(family, Math.min(firstObserved.get(family) ?? idx, idx))
    const y = fam.get(family) ?? Array(N).fill(0); y[idx] += net; fam.set(family, y)
    const hasCost = r.cost_php !== undefined && r.cost_php !== null
    const hasBasis = r.margin_basis_php !== undefined && r.margin_basis_php !== null
    const c = hasCost && r.cost_php!.trim() ? Number(r.cost_php) : NaN
    const mb = hasBasis && r.margin_basis_php!.trim() ? Number(r.margin_basis_php) : NaN
    if ((hasCost || hasBasis) && (!Number.isFinite(c) || !Number.isFinite(mb))) throw new Error('Invalid paired Gold cost evidence')
    if (Number.isFinite(c) && Number.isFinite(mb)) {
      famCost.set(family, (famCost.get(family) ?? 0) + c)
      famMarginBasis.set(family, (famMarginBasis.get(family) ?? 0) + mb)
    }
    const qVal = r.recorded_qty !== undefined && r.recorded_qty !== null ? Number(r.recorded_qty) : NaN
    if (Number.isFinite(qVal) && qVal > 0) {
      const qArr = famQty.get(family) ?? Array(N).fill(0); qArr[idx] += qVal; famQty.set(family, qArr)
    }
  }
  const P = 1 + leadDays / 30
  const mean6 = (y: number[], o: number) => (y[o - 5] + y[o - 4] + y[o - 3] + y[o - 2] + y[o - 1] + y[o]) / 6
  const ltd = (y: number[], o: number) => y[o + 1] + (P - 1) * y[o + 2]
  const classCache = new Map<number, Map<string, string>>()
  const classes = (year: number) => {
    if (classCache.has(year)) return classCache.get(year)!
    const cols = periods.map((p, i) => p.startsWith(String(year)) ? i : -1).filter(i => i >= 0)
    if (cols.length !== 12) throw new Error(`Calendar year ${year} is incomplete`)
    const val = [...fam].filter(([k]) => firstObserved.get(k)! <= cols[0])
      .map(([k, y]) => ({k, y, v: cols.reduce((n, i) => n + y[i], 0)})).filter(f => f.v > 0)
      .sort((a, b) => b.v - a.v || (a.k < b.k ? 1 : -1))
    const tot = val.reduce((n, f) => n + f.v, 0), out = new Map<string, string>()
    let run = 0
    for (const {k, y, v} of val) {
      if (run < 0.8 * tot) {
        const m = v / 12, cv = Math.sqrt(cols.reduce((n, i) => n + (y[i] - m) ** 2, 0) / 12) / m
        out.set(k, cv <= 0.5 ? 'X' : cv <= 1 ? 'Y' : 'Z')
      }
      run += v
    }
    classCache.set(year, out); return out
  }
  const errorsAt = (y: number[], o: number, family: string) => {
    const e: number[] = []
    for (let s = firstObserved.get(family)! + 5; s <= o - 2; s++) e.push(ltd(y, s) - P * mean6(y, s))
    return e.slice(-POLICY.errorWindow)
  }

  // Backtest: every origin whose next lead-time demand is already observed.
  const cases: Case[] = []
  for (let o = 23; o <= N - 3; o++) {
    for (const [k, xyz] of classes(Number(periods[o].slice(0, 4)) - 1)) {
      const y = fam.get(k)!, e = errorsAt(y, o, k)
      if (e.length < POLICY.minErrors) continue
      const q = POLICY.targets[xyz], d = mean6(y, o)
      cases.push({o, xyz, q, d, s: P * d + quantile(e, q), a: ltd(y, o)})
    }
  }
  if (!cases.length) throw new Error('No backtest cases')
  const summarize = (cs: Case[]) => {
    const demand = cs.reduce((n, c) => n + Math.max(c.a, 0), 0), short = cs.reduce((n, c) => n + Math.max(c.a - c.s, 0), 0)
    return {family_months: cs.length, cycle_service: cs.filter(c => c.a <= c.s).length / cs.length, fill_rate: demand > 0 ? 1 - short / demand : null}
  }
  const policyService = cases.filter(c => c.a <= c.s).length / cases.length, policyStock = cases.reduce((n, c) => n + c.s, 0)
  let uniform: {months_of_cover: number; stock_saving: number} | null = null
  for (let k = 50; k <= 2400; k++) {
    const m = k / 100
    if (cases.filter(c => c.a <= m * c.d).length / cases.length >= policyService) {
      uniform = {months_of_cover: m, stock_saving: 1 - policyStock / cases.reduce((n, c) => n + m * c.d, 0)}; break
    }
  }

  // Current prescription at the latest month, using the last complete calendar year for classes.
  const o = N - 1, year = Number(periods[o].slice(0, 4)) - 1
  const families = [...classes(year)].flatMap(([family, xyz]) => {
    const y = fam.get(family)!, e = errorsAt(y, o, family), d = mean6(y, o)
    if (e.length < POLICY.minErrors || d <= 0) return []
    const q = POLICY.targets[xyz], safety = Math.max(quantile(e, q), 0), orderUpTo = P * d + safety
    const ref = reference.families[family]
    const mb = famMarginBasis.get(family) ?? 0
    const costShare = mb > 0 && (famCost.get(family) ?? -1) >= 0 ? Number((famCost.get(family)! / mb).toFixed(4)) : null
    const costBasis = costShare === null ? 'unavailable' : 'recorded_family_tp'
    const qArr = famQty.get(family)
    const dQty = qArr ? mean6(qArr, o) : 0
    const monthlyDemandQty = dQty > 0 ? Number(dQty.toFixed(2)) : null
    const tier: UnitReferenceTier = ref?.tier ?? 'unresolved'
    const refPrice = ref?.reference_price_php ?? null
    // A family can mix SKUs and presentations. A printed or modal price cannot
    // convert its sales-value policy into a verified physical order quantity.
    return [{
      family, xyz_class: xyz, service_target: q, monthly_demand_php: d, safety_stock_php: safety,
      order_up_to_php: orderUpTo, months_of_cover: orderUpTo / d, errors_used: e.length,
      cost_share: costShare, cost_basis: costBasis,
      safety_stock_cost_php: costShare === null ? null : safety * costShare,
      order_up_to_cost_php: costShare === null ? null : orderUpTo * costShare,
      monthly_demand_recorded_qty: monthlyDemandQty,
      unit_reference: {
        tier,
        badge: ref?.badge ?? 'Peso value only',
        presentation: ref?.presentation ?? 'No repeated unit price or catalog pack match',
        reference_price_php: refPrice,
        units_per_pack: ref?.units_per_pack ?? null,
        implied_order_up_to_units: null,
        reference_only: true,
        reference_reviewed_at: '2026-11-17',
        temporal_scope: 'reference_not_verified_as_of_forecast_origin',
        limitation: FAMILY_REFERENCE_LIMITATION,
      },
    }]
  }).sort((a, b) => b.monthly_demand_php - a.monthly_demand_php || a.family.localeCompare(b.family))
  const sum = (key: 'monthly_demand_php' | 'safety_stock_php' | 'order_up_to_php' | 'safety_stock_cost_php' | 'order_up_to_cost_php') =>
    families.reduce((n, f) => n + (f[key] ?? 0), 0)
  const tierCounts: Record<UnitReferenceTier, number> = {
    confirmed_scope: 0, catalog_single_container: 0, catalog_multi_container: 0, historical_modal_cp: 0, unresolved: 0,
  }
  for (const f of families) tierCounts[f.unit_reference.tier]++

  return {
    product_evidence_policy: PRODUCT_EVIDENCE_POLICY,
    mapping_coverage: {
      status: unmapped.size ? 'partial_unmapped_products' : 'all_labels_mapped',
      unmapped_products: [...unmapped.values()].sort((a, b) => a.product.localeCompare(b.product))
        .map(p => ({product: p.product, net_php: p.net_php, observed_months: p.observed_months.size})),
      unmapped_net_php: [...unmapped.values()].reduce((n, p) => n + p.net_php, 0),
      limited_history_families: [...firstObserved].filter(([family, i]) => i > periods.findIndex(p => p === `${year}-01`) || errorsAt(fam.get(family)!, o, family).length < POLICY.minErrors)
        .map(([family, i]) => ({family, first_recorded_month: periods[i], reason: 'insufficient_prior_year_or_error_history'})),
      interpretation: 'Unmapped products remain in sales analytics; family stock estimates cover mapped products only. Mapping requires review.',
    },
    status: 'prescriptive_policy_candidate', policy_version: POLICY.version, origin_period: periods[o], class_year: year, lead_days: leadDays, protection_months: P,
    service_targets: POLICY.targets,
    mapping: {table: FAMILY_BINDING.table, sha256: FAMILY_BINDING.mappingSha256, review_status: mapping.status},
    families,
    totals: {
      families: families.length,
      monthly_demand_php: sum('monthly_demand_php'),
      safety_stock_php: sum('safety_stock_php'),
      order_up_to_php: sum('order_up_to_php'),
      cost_covered_families: families.filter(f => f.cost_share !== null).length,
      safety_stock_cost_php: families.every(f => f.cost_share !== null) ? sum('safety_stock_cost_php') : null,
      order_up_to_cost_php: families.every(f => f.cost_share !== null) ? sum('order_up_to_cost_php') : null,
      unit_tier_counts: tierCounts,
    },
    backtest: {
      first_origin: periods[23], last_origin: periods[N - 3], ...summarize(cases),
      pooled_target: cases.reduce((n, c) => n + c.q, 0) / cases.length,
      by_class: Object.fromEntries(['X', 'Y', 'Z'].map(x => [x, summarize(cases.filter(c => c.xyz === x))]).filter(([, v]) => (v as {family_months: number}).family_months > 0)),
      uniform_rule: uniform,
      evidence: 'retrospective_exploratory_gateway_v2_not_R6_revalidation',
    },
    validation_crosswalk: policyValidationCrosswalk({mapping_sha256: FAMILY_BINDING.mappingSha256, families: families.length, start: POLICY.start, lead_days: leadDays}),
    assumptions: {lead_days: 'researcher_assumption_A3', service_targets: 'stated_policy_choice'},
    history_rules: 'Prior-year classification requires history from January; error windows start after six recorded-history calendar months. Later family absence within observed company months is an accounting zero, not proof of zero demand.',
    units: 'php_sales_value_not_purchase_quantities',
    unit_cost_reference: {
      reference_only: true,
      limitation: 'Scenario presets are entered assumptions from a dated reference, not Gold measures, forecast inputs or procurement approval.',
      sha256: reference.sha256,
      as_of_period: reference.asOfPeriod,
      source_table: 'medshield_warehouse.reference_prescriptive_unit_cost_v1',
      product_references: reference.products,
    },
    procurement_approved: false,
  }
}

export async function readPrescriptivePolicyInputs(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [saved, history, sales, reference] = await Promise.all([
    execute(`SELECT mapping_sha256, payload_json FROM ${FAMILY_BINDING.table}`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${FAMILY_BINDING.table} LIMIT 1`, {rowLimit: 1}),
    execute(policySalesSql(release), {rowLimit: 50000}),
    readUnitCostReference(execute),
  ])
  if (history.rows[0]?.version !== '0' || saved.rows.length !== 1 || saved.rows[0].mapping_sha256 !== FAMILY_BINDING.mappingSha256) throw new Error('Family mapping table changed or missing')
  return {
    mapping: parseFamilyMapping(String(saved.rows[0].payload_json)),
    rows: sales.rows,
    reference,
    source: {dataset_id: release.dataset_id, fact_table: release.source_table, fact_version: release.fact_delta_version},
  }
}

export async function readPrescriptivePolicy(leadDays: number = POLICY.defaultLeadDays, execute = executeDatabricksStatement) {
  const inputs = execute === executeDatabricksStatement
    ? await cachedRead('prescriptive-policy-inputs', () => readPrescriptivePolicyInputs(execute))
    : await readPrescriptivePolicyInputs(execute)
  return {...buildPrescriptivePolicy(inputs.mapping, inputs.rows, leadDays, inputs.reference), source: inputs.source}
}
