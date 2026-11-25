/**
 * Analytical closeout verification (23 November 2026, SO1–SO5 approved wording, decision 034).
 * Read-only. Queries the approved Gold view with the gateway's own server-side client, re-reads the saved
 * evidence records for the historical control figures, and runs the gateway planner (the function behind
 * POST /api/sales/planning-solve, minus the Databricks shortlist fetch) on the documented synthetic inputs.
 * It does NOT exercise authenticated gateway routes, the browser dashboard or panel CSVs: those need a signed-in
 * session (MEDSHIELD_E2E_USERNAME / MEDSHIELD_E2E_PASSWORD) and are recorded as BLOCKED.
 * Run from backend/:  npx tsx ../outputs/analytical_closeout_20261123/verify.ts
 */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import {execSync} from 'node:child_process'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
import {solvePlanningScenario} from '../../backend/src/planningScenario'
import {readQuarterlyRange} from '../../backend/src/quarterlyRange'

const root = path.resolve(__dirname, '..', '..')
const VIEW = 'workspace.medshield_warehouse.sales_area_v1'
const json = (p: string) => JSON.parse(readFileSync(path.join(root, p), 'utf8'))
type Check = {id: string, objective: string, check: string, filters: string, expected: unknown, observed: unknown,
  observed_dashboard: string, observed_gateway_route: string, csv: string, source: string, status: 'PASS' | 'FAIL' | 'BLOCKED', note?: string}
const checks: Check[] = []
const BLOCKED_UI = 'BLOCKED: no signed-in session (MEDSHIELD_E2E_* not supplied)'
function add(c: Omit<Check, 'status' | 'observed_dashboard' | 'observed_gateway_route' | 'csv'> & Partial<Check>, pass: boolean) {
  checks.push({observed_dashboard: BLOCKED_UI, observed_gateway_route: BLOCKED_UI, csv: BLOCKED_UI, ...c, status: pass ? 'PASS' : 'FAIL'})
}
const q = async (sql: string) => (await ex(sql, {rowLimit: 500})).rows as Record<string, string>[]
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol

;(async () => {
  // ---------- SO1 (Gold, server-side) ----------
  const [t] = await q(`SELECT CAST(COUNT(*) AS STRING) n,
      CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS STRING) net,
      CAST(SUM(CASE WHEN is_gross_margin_technically_eligible THEN net_sales END) AS STRING) gm_rev,
      CAST(SUM(CASE WHEN is_gross_margin_technically_eligible THEN gross_margin_amount END) AS STRING) gm,
      CAST(COUNT(DISTINCT month_start) AS STRING) months, CAST(MIN(month_start) AS STRING) first, CAST(MAX(month_start) AS STRING) last
      FROM ${VIEW}`)
  add({id: 'SO1-01', objective: 'SO1', check: 'Approved total and line count, Jan 2017–Sep 2026', filters: 'all; eligible net',
    expected: {lines: 40171, net_php: '638015351.53'}, observed: t, source: `${VIEW} (decision 030)`},
    Number(t.n) === 40171 && Number(t.net).toFixed(2) === '638015351.53' && t.first.startsWith('2017-01') && t.last.startsWith('2026-09'))
  add({id: 'SO1-02', objective: 'SO1', check: 'Observed months and missing-period count', filters: 'all',
    expected: {observed_months: 107, calendar_slots: 117}, observed: {observed_months: Number(t.months), calendar_slots: 117}, source: VIEW,
    note: 'Calendar slots without a record stay unavailable, not zero (matrix source identity section).'}, Number(t.months) === 107)
  add({id: 'SO1-03', objective: 'SO1', check: 'Gross-margin eligible revenue denominator', filters: 'is_gross_margin_technically_eligible',
    expected: {gm_eligible_revenue_php: '566954921.92'}, observed: {gm_eligible_revenue_php: Number(t.gm_rev).toFixed(2),
      margin_pct: (100 * Number(t.gm) / Number(t.gm_rev)).toFixed(2)}, source: VIEW}, Number(t.gm_rev).toFixed(2) === '566954921.92')

  const yoySql = (where: string) => `SELECT calendar_year y, CAST(SUM(net_sales) AS STRING) net,
      CAST(COUNT(DISTINCT month_start) AS STRING) months, CONCAT_WS(',', SORT_ARRAY(COLLECT_SET(MONTH(month_start)))) ms
      FROM ${VIEW} WHERE is_net_sales_technically_eligible AND calendar_year IN (2025, 2026) AND MONTH(month_start) <= 9 ${where}
      GROUP BY calendar_year ORDER BY calendar_year`
  const yoy = await q(yoySql(''))
  const pct = (r: Record<string, string>[]) => r.length === 2 ? +(100 * (Number(r[1].net) / Number(r[0].net) - 1)).toFixed(2) : null
  add({id: 'SO1-04', objective: 'SO1', check: 'Jan–Sep 2026 vs Jan–Sep 2025 company Y/Y on matching observed months', filters: 'Jan–Sep; 2025 vs 2026',
    expected: 'both years observe the same months 1–9', observed: {rows: yoy, yoy_pct: pct(yoy)}, source: VIEW},
    yoy.length === 2 && yoy[0].ms === yoy[1].ms)
  const areas = await q(`SELECT area_label, CAST(COUNT(*) AS STRING) n FROM ${VIEW} GROUP BY area_label ORDER BY COUNT(*) DESC`)
  const quezon = await q(yoySql(`AND area_label = 'QUEZON'`))
  add({id: 'SO1-05', objective: 'SO1', check: 'Delivery-area filter Y/Y (Quezon, matched months)', filters: "area_label='QUEZON'; Jan–Sep 2025 vs 2026",
    expected: {yoy_pct: 45.55, source: 'matrix SO2.2 / E02'}, observed: {rows: quezon, yoy_pct: pct(quezon), area_labels: areas}, source: VIEW,
    note: 'Gold-side only. E02 compares common observed months; a mismatch in observed months would be reported, not hidden.'},
    pct(quezon) !== null && near(pct(quezon)!, 45.55, 0.01))

  const av = json('outputs/activity_value_20261123/results.json')
  add({id: 'SO1-06', objective: 'SO1', check: 'Routine vs large orders; order count vs order size (saved study)', filters: '2020–Sep 2026',
    expected: {routine_php: 284517337.68, large_php: 229124850.74}, observed: json('outputs/forecast_pipeline_20261123/forecast.json')['1_preprocess'],
    source: 'outputs/forecast_pipeline_20261123/forecast.json; outputs/activity_value_20261123/results.json',
    observed_gateway_route: BLOCKED_UI, note: `activity_value keys: ${Object.keys(av).slice(0, 8).join(', ')}`},
    json('outputs/forecast_pipeline_20261123/forecast.json')['1_preprocess'].routine_php_2020_on === 284517337.68)

  // ---------- SO2 ----------
  const wl = json('outputs/stock_watchlist_20261122/results.json').watchlist['10']
  add({id: 'SO2-01', objective: 'SO2', check: 'Ten-slot six-month activity watchlist replay vs last-month rule', filters: '10 slots; 32 months to Sep 2026',
    expected: {six_month: '301/320', last_month: '229/320'}, observed: {six_month: `${wl.six_month_activity.hits}/${wl.six_month_activity.selected}`,
      last_month: `${wl.sold_last_month.hits}/${wl.sold_last_month.selected}`, months: wl.six_month_activity.months},
    source: 'outputs/stock_watchlist_20261122/results.json'},
    wl.six_month_activity.hits === 301 && wl.sold_last_month.hits === 229 && wl.six_month_activity.selected === 320)

  // ---------- SO3 ----------
  const rf = json('outputs/receipt_forecast_20261123/results.json')
  const B = rf.B_receipts_next_quarter
  add({id: 'SO3-01', objective: 'SO3', check: 'Quarterly routine delivery receipts WAPE, mean of last two quarters', filters: 'test 2024Q1–2026Q3',
    expected: {wape_pct: 9.99, quarters: 11}, observed: {wape_pct: +B.backtest.wape_pct.toFixed(3), coverage_pct: +B.backtest.coverage_pct.toFixed(1), quarters: rf.quarters.length},
    source: 'outputs/receipt_forecast_20261123/results.json'}, near(B.backtest.wape_pct, 9.99, 0.005) && rf.quarters.length === 11)
  add({id: 'SO3-02', objective: 'SO3', check: 'Q4 2026 routine delivery receipts 80% range', filters: '2026Q4; actuals to Sep 2026',
    expected: '278–378', observed: `${Math.round(B.low)}–${Math.round(B.high)} (point ${B.forecast})`, source: 'outputs/receipt_forecast_20261123/results.json'},
    Math.round(B.low) === 278 && Math.round(B.high) === 378)
  const quarterly = await readQuarterlyRange()
  const nq = quarterly.routine.next
  add({id: 'SO3-03', objective: 'SO3', check: 'Q4 2026 routine peso 80% range (3 × mean_6)', filters: '2026Q4; data through 2026-09',
    expected: '₱15.61M–₱36.83M',
    observed: {range: `₱${(nq.low_php / 1e6).toFixed(2)}M–₱${(nq.high_php / 1e6).toFixed(2)}M`, calibration_errors:nq.quarters_used},
    source: 'outputs/forecast_alternatives_20261119 part B; pinned Gold via backend/src/quarterlyRange.ts',
    note: 'The pipeline variant calibrates on 2020-start history; this registered range uses 2017-start history.'},
    quarterly.latest_period === '2026-09' && nq.quarters_used === 32 &&
    (nq.low_php / 1e6).toFixed(2) === '15.61' && (nq.high_php / 1e6).toFixed(2) === '36.83')
  const sc = json('outputs/model_scorecard_20261107/scorecard.json').groups['T1|company|1|historical_24_month_minimum|mean_6'].reference
  add({id: 'SO3-04', objective: 'SO3', check: 'Monthly total-sales WAPE in pesos, mean_6 reference', filters: 'company total PHP; lead 1; targets 2022-01..2026-09 (observed months)',
    expected: {wape_pct: 49.7}, observed: {wape_pct: +sc.wape_percent.toFixed(2), scored_months: sc.n, bias_pct: +sc.normalized_bias_percent.toFixed(2)},
    source: 'outputs/model_scorecard_20261107/scorecard.json'}, sc.wape_percent.toFixed(1) === '49.7')

  // ---------- SO4 ----------
  const rs = json('outputs/all_models_20261118/reruns/readiness_sizing_20261115__run/results.json')
  const h = rs.options[rs.chosen].hold_2024_26
  add({id: 'SO4-01', objective: 'SO4', check: 'Large-order readiness reserve: original verdict preserved', filters: `${rs.chosen}; hold-out 2024–2026`,
    expected: {covered: '23/33', pct: 69.7, threshold_pct: 70, verdict: 'missed'}, observed: {covered: `${Math.round(h.coverage * h.months)}/${h.months}`,
      pct: +(100 * h.coverage).toFixed(1), chosen_holdout_usable: rs.chosen_holdout_usable},
    source: 'outputs/all_models_20261118/reruns/readiness_sizing_20261115__run/results.json'},
    Math.round(h.coverage * h.months) === 23 && h.months === 33 && rs.chosen_holdout_usable === false)

  const checksum = 'synthetic_system_first_planning_v1', scope = {sector: 'All', territory: 'all'}
  const products = ['Synthetic A', 'Synthetic B', 'Synthetic C']
  const shortlist = {source: {checksum}, scope, products: products.map(product => ({product}))}
  const base = {checksum, acknowledged: true, horizon: 1, minimum_pct: 0, allocation_method: 'weighted', revenue_weight: 100, growth_weight: 0,
    outbreak_weight: 0, capacity_unit_label: 'entered units', purchase_capacity_units: 3,
    items: products.map((product, i) => ({product, demand: 1, stock: 0, reserve: 0, pack: 1, pack_cost: i ? 5 : 6, max_packs: 1, revenue_score: i ? 50 : 60,
      unit_label: 'entered units',
      // Documented casebook EOQ assumptions (build-casebook.cjs policyInput), required per item by the current contract.
      annual_demand: 10000, order_cost: 2, holding_cost: 0.16, lead_days: 10, on_order: 0, backorders: 0, shelf_life_days: 365}))}
  const feasibleIn = {...base, budget: 16}
  const feasible: any = solvePlanningScenario(feasibleIn as any, shortlist as any)
  const fRows = feasible.rows ?? []
  add({id: 'SO4-02', objective: 'SO4', check: 'Feasible synthetic allocation: budget used, demand covered, allocation', filters: 'casebook budget 16, capacity 3, minimum 0',
    expected: {status: 'scenario_allocation', spent_php: 16, packs: [1, 1, 1], fulfillment_pct: 100},
    observed: {status: feasible.status, spent: feasible.spent ?? feasible.spend_php, packs: fRows.map((r: any) => r.purchase_packs ?? r.purchase_units),
      fulfillment_pct: feasible.optimization?.weighted_fulfillment_pct, proof: feasible.optimization?.proof_status,
      assumptions_visible: Object.keys(feasible.assumptions ?? {}), row_fields: Object.keys(fRows[0] ?? {})},
    source: 'backend/src/planningScenario.ts (route /api/sales/planning-solve); inputs from outputs/system_first_20261102/planning/build-casebook.cjs',
    observed_gateway_route: 'In-process planner only; authenticated route ' + BLOCKED_UI},
    feasible.status === 'scenario_allocation' && Number(feasible.spent ?? feasible.spend_php) === 16 && feasible.optimization?.weighted_fulfillment_pct === 100)
  const infeasible: any = solvePlanningScenario({...base, budget: 5, minimum_pct: 100} as any, shortlist as any)
  const allocated = (infeasible.rows ?? []).reduce((s: number, r: any) => s + Number(r.purchase_units ?? 0), 0)
  add({id: 'SO4-03', objective: 'SO4', check: 'Infeasible synthetic scenario reports infeasibility and withholds allocation', filters: 'budget 5, minimum 100%',
    expected: {status: 'infeasible', allocated_units: 0}, observed: {status: infeasible.status, allocated_units: allocated, message: infeasible.message ?? infeasible.reason},
    source: 'backend/src/planningScenario.ts', observed_gateway_route: 'In-process planner only; authenticated route ' + BLOCKED_UI},
    infeasible.status === 'infeasible' && allocated === 0)

  // ---------- Blocked browser/gateway-route checks ----------
  for (const [id, objective, check] of [
    ['SO1-B1', 'SO1', 'Dashboard + gateway route + CSV agreement for Jan–Sep Y/Y and one delivery-area filter'],
    ['SO2-B1', 'SO2', 'Product filter and area filter: ranking, dates, coverage, export agreement; watchlist replay date; unallocated-area labels'],
    ['SO3-B1', 'SO3', 'Q4 2026 receipts/peso ranges on Forecast page and gateway; September actuals cutoff; day-20 replay label; Medicine Outlook candidate label and clinical-review limitation'],
    ['SO4-B1', 'SO4', 'Planning page feasible/infeasible flow and export; lead time, pack size and cost visible'],
    ['SO5-B1', 'SO5', 'Signed-in source-unavailable and recovery flow on the identified build'],
  ]) checks.push({id, objective, check, filters: 'see check', expected: 'see source record', observed: null, observed_dashboard: BLOCKED_UI,
    observed_gateway_route: BLOCKED_UI, csv: BLOCKED_UI, source: 'n/a', status: 'BLOCKED'})

  const revision = execSync('git rev-parse HEAD', {cwd: root}).toString().trim()
  const dirty = execSync('git status --porcelain', {cwd: root}).toString().trim().split('\n').filter(Boolean).length
  const receipt = {created_at: new Date().toISOString(), timezone: 'Asia/Manila', objectives: 'SO1–SO5 approved 23 Nov 2026 (decision 034)',
    build_revision: revision, uncommitted_paths_at_run: dirty, source_version: {view: VIEW, dataset_id: 'e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10', fact_version: 0},
    summary: {pass: checks.filter(c => c.status === 'PASS').length, fail: checks.filter(c => c.status === 'FAIL').length, blocked: checks.filter(c => c.status === 'BLOCKED').length},
    checks}
  writeFileSync(path.join(__dirname, 'offline-rerun.json'), JSON.stringify(receipt, null, 2) + '\n')
  console.log(JSON.stringify(receipt.summary), checks.map(c => `${c.id}:${c.status}`).join(' '))
  for (const c of checks.filter(c => c.status === 'FAIL')) console.log('FAIL', c.id, JSON.stringify(c.observed).slice(0, 600))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
