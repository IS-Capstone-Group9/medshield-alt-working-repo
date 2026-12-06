/**
 * Tested-model register for the "Models tested" page. Evidence metadata mirrored from docs/MODEL_REGISTER.md (update
 * both together). These are recorded test outcomes with evidence paths, not live analytical measures.
 */
import {MODEL_REVIEW_NAMES} from './fullModelReview'

export type ModelStatus = 'kept' | 'failed' | 'waiting' | 'benchmark'
export type ModelEntry = {name: string; layer: 'Descriptive' | 'Diagnostic' | 'Predictive' | 'Prescriptive'; status: ModelStatus; result: string; use: string; evidence: string}

// Version = date the register entries were last reconciled against docs/MODEL_REGISTER.md and decisions 017, 028–038, 072 (G01).
export const MODEL_REGISTER_VERSION = '2026-12-06'
export const MODEL_REGISTER_REVIEWED = {date: '2026-12-06', against: 'docs/MODEL_REGISTER.md; docs/DECISIONS.md 017, 028–038, 072', sales_cutoff: '2026-09'} as const

// Named decisions that permit planning use of a kept method. Absent = study verdict only, no planning permission recorded here.
const PLANNING_AUTHORITY: Record<string, string> = {
  'Quarterly delivery receipts, mean of last 2 quarters (headline forecast)': 'Decisions 031, 032',
  'Monthly delivery receipts, 6-month mean': 'Decision 031',
  '6-month mean (mean_6)': 'Decisions 017, 027 (reference forecast)',
  'Surge risk calendar (DOH, PAGASA)': 'Decision 017',
}
/** Study date from a dated evidence folder (outputs/<name>_YYYYMMDD); null for undated sources such as docs/MODEL_REGISTER.md. */
export function studyDate(evidence: string) {
  const m = /_(20\d{2})(\d{2})(\d{2})(?:\/|$)/.exec(evidence)
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null
}
export const MODELS: ModelEntry[] = [
  {name: 'Quarterly delivery receipts, mean of last 2 quarters (headline forecast)', layer: 'Predictive', status: 'kept', result: '9.99% WAPE (under 10%); 80% range coverage 81.8%; no model beat it', use: 'Headline forecast: next quarter’s delivery workload (Q4 2026: 328.5, range 278–378)', evidence: 'outputs/model_redirect_20261123'},
  {name: 'Monthly delivery receipts, 6-month mean', layer: 'Predictive', status: 'kept', result: '14.0% WAPE, bias −3.7%; coverage 81.8%', use: 'Next month’s delivery workload (Oct 2026: 109.5, range 83–140)', evidence: 'outputs/receipt_forecast_20261123'},
  {name: '6-month mean (mean_6)', layer: 'Predictive', status: 'kept', result: 'No challenger beat it (15+ tested); lead-1 WAPE 49.7%', use: 'Reference peso forecast; plan pesos with ranges, not this point', evidence: 'outputs/model_scorecard_20261107'},
  {name: 'Six-month activity watchlist: will a top family sell next month (P5)', layer: 'Predictive', status: 'kept', result: 'Passed all four checks (AUC 0.87)', use: 'Offline candidate list of top families likely to sell next month', evidence: 'outputs/predictive_targets_20261117'},
  {name: 'Cost-based planning amount (90% level)', layer: 'Prescriptive', status: 'kept', result: '87.9% coverage vs 90%; pinball loss ₱0.96M vs ₱2.38M', use: 'Readiness ceiling when a shortfall costs about 9× idle stock; lower levels failed', evidence: 'outputs/pipeline_value_planning_20261123'},
  {name: 'Activity vs value (orders vs order size)', layer: 'Descriptive', status: 'kept', result: 'Receipts steady (CV 0.27 vs pesos 0.84); sales per receipt ₱38k → ₱137k (2020–2026)', use: 'Explains growth: bigger orders, not more orders; Sales Diagnostics', evidence: 'outputs/activity_value_20261123'},
  {name: 'Day-20 month-end estimate', layer: 'Predictive', status: 'kept', result: '28.8% vs 41.8% WAPE, bias −2.3%', use: 'Mid-month estimate of the current month', evidence: 'outputs/accuracy_round2_20261111'},
  {name: 'Large-order frequency (long-run share)', layer: 'Predictive', status: 'kept', result: 'Brier 0.216 vs 0.25 coin flip; narrow pass', use: 'Chance of a large order next month', evidence: 'outputs/large_order_profile_20261115'},
  {name: 'Large-order range (P10–P90, 24 months)', layer: 'Predictive', status: 'kept', result: 'Coverage 83% / 73% (rule 70–90%)', use: 'Floor for next month’s large-order value', evidence: 'outputs/large_order_profile_20261115'},
  {name: 'Government large-order range', layer: 'Predictive', status: 'kept', result: 'Coverage 77.8% / 78.8% (rule 70–90%)', use: 'Readiness amount for government tenders', evidence: 'outputs/new_prediction_targets_20261117'},
  {name: 'Late-reorder flag per area', layer: 'Predictive', status: 'kept', result: 'Late areas lapsed 88% vs 7%; inflated by dormant labels (active areas 42% vs 7%, exploratory)', use: 'Candidate sales follow-up list', evidence: 'outputs/new_prediction_targets_20261117'},
  {name: 'Family ABC–XYZ (mapping v1.1)', layer: 'Descriptive', status: 'kept', result: 'A-X value kept 82% vs 60% random', use: 'Product classes and handling', evidence: 'outputs/family_rerun_20261111'},
  {name: 'Per-family safety stock at 95%', layer: 'Prescriptive', status: 'kept', result: '96.2% service (rule 90–98%)', use: 'Stock buffers', evidence: 'outputs/family_rerun_20261111'},
  {name: 'Data-driven order-up-to policy', layer: 'Prescriptive', status: 'kept', result: '94.4% service vs 91.1% target; 15–52% less stock than a uniform rule (simulated)', use: 'Recommended stock levels', evidence: 'outputs/benefit_sensitivity_20261117'},
  {name: 'Margin mix/rate split, sales-change bridge', layer: 'Diagnostic', status: 'kept', result: 'Exact identities; family mix −17.1 of −21.3 pts', use: 'Why margin fell', evidence: 'outputs/diagnostic_breakdowns_20261115'},
  {name: 'Unusual-month flag (robust z ≥ 3)', layer: 'Diagnostic', status: 'kept', result: '16 of 101 months; 11 of 15 high months were large orders', use: 'Which months were unusual', evidence: 'outputs/unusual_months_20261115'},
  {name: 'New-product early signal', layer: 'Diagnostic', status: 'kept', result: 'Year-2 survival 52% vs 19%, 5 of 5 cohorts', use: 'Which new products tend to last', evidence: 'outputs/product_survival_20261115'},
  {name: 'Surge risk calendar (DOH, PAGASA)', layer: 'Descriptive', status: 'kept', result: 'Observed peaks; Jul–Nov main window', use: 'When to prepare (decision 017)', evidence: 'outputs/surge_preparedness_20261117'},
  {name: 'Seasonal naive', layer: 'Predictive', status: 'benchmark', result: 'Company total: 68.6% WAPE vs 49.7%', use: 'Lost to mean_6 (49.7%); for lower error use receipts (14.0% monthly, 10.0% quarterly)', evidence: 'docs/MODEL_REGISTER.md'},
  {name: 'SARIMA', layer: 'Predictive', status: 'benchmark', result: 'Company total: 63.3–76.9% WAPE', use: 'Lost to mean_6 (49.7%); for lower error use receipts (14.0% monthly, 10.0% quarterly)', evidence: 'docs/MODEL_REGISTER.md'},
  {name: 'Prophet (univariate)', layer: 'Predictive', status: 'benchmark', result: 'Total: 65.6% vs mean_6 41.8% WAPE (bias −31.8%); Routine: 52.6% vs 32.7%; 0/3 checks passed', use: 'Lost to mean_6 by ~20 pts; yearly seasonality adds error to irregular institutional orders', evidence: 'outputs/prophet_test_20261118'},
  {name: 'Prophet + external regressors (Quezon rainfall, dengue, leptospirosis, ONI)', layer: 'Predictive', status: 'benchmark', result: 'Total: 63.6% vs mean_6 41.8% WAPE (bias −39.5%); Routine: 53.7% vs 32.7%; 0/3 checks passed', use: 'Lost to mean_6; disease and rainfall inform seasonal preparedness, not sales forecasts (Decision 017)', evidence: 'outputs/prophet_test_20261118'},
  {name: 'Ridge, HistGBDT (machine learning)', layer: 'Predictive', status: 'benchmark', result: '77.3–85.2% WAPE', use: 'Lost to mean_6 (49.7%); too few months for ML. For lower error use receipts (14.0% monthly)', evidence: 'docs/MODEL_REGISTER.md'},
  {name: 'Global XGBoost forecast (ratio, Tweedie)', layer: 'Predictive', status: 'benchmark', result: '30.1% and 45.3% vs mean_6 32.7% (ingredient level)', use: 'Lost to mean_6; XGBoost kept for the watchlist instead', evidence: 'outputs/bias_correction_round4_20261122'},
  {name: 'Perfect order pipeline (upper bound)', layer: 'Predictive', status: 'benchmark', result: '20.7% vs 49.7% WAPE; timing alone 45.7%', use: 'Shows dated large-order amounts would remove 58% of error; data not held', evidence: 'outputs/pipeline_value_planning_20261123'},
  {name: 'ARIMA(1,1,1) on quarterly receipts', layer: 'Predictive', status: 'benchmark', result: 'Best observed 8.73% vs mean_2 9.99%; did not pass the win rule', use: 'Reported as best observed, not the winner; mean_2 stays', evidence: 'outputs/model_redirect_20261123'},
  {name: 'Last value, 12-month mean, 6-month median, combinations', layer: 'Predictive', status: 'benchmark', result: 'None beat mean_6', use: 'Shows mean_6 (49.7%) was not cherry-picked; for lower error use receipts (14.0% monthly)', evidence: 'docs/MODEL_REGISTER.md'},
  {name: 'Split forecast (routine + large) for the total', layer: 'Predictive', status: 'failed', result: 'Not better than mean_6 at leads 1/3/6', use: 'Instead: Sales › routine vs large-order split to explain sales; mean_6 stays the total forecast', evidence: 'outputs/large_document_split_20261111'},
  {name: 'Day-15 mid-month estimate', layer: 'Predictive', status: 'failed', result: 'Bias −5.4% (retry −9.6%)', use: 'Instead: Forecast › day-20 estimate (historical replay; passed 28.8% WAPE, −2.3% bias)', evidence: 'outputs/accuracy_round2_20261111'},
  {name: 'DII and RSI as forecast inputs', layer: 'Predictive', status: 'failed', result: 'No significant association', use: 'Instead: DII and RSI as planning context in the area panels, with coverage limits', evidence: 'outputs/signal_analysis_20261110'},
  {name: 'Disease link by therapeutic category', layer: 'Diagnostic', status: 'failed', result: '0 of 64 supported after Holm', use: 'Instead: disease and category comparisons as description (surge preparedness)', evidence: 'outputs/category_disease_test_20261115'},
  {name: 'Disease and typhoon surge alerts', layer: 'Predictive', status: 'failed', result: '0 usable of 8 (diarrhoeal pass trend-confounded)', use: 'Instead: surge risk calendar and preparedness reminders; any uplift is a scenario', evidence: 'outputs/surge_preparedness_20261117'},
  {name: 'Weather-regime forecast ranges (W1)', layer: 'Predictive', status: 'failed', result: '66.1% coverage vs 75–85% rule', use: 'Instead: quarterly range for budgeting', evidence: 'outputs/weather_prediction_tests_20261117'},
  {name: 'Typhoon delivery-disruption flag (W2)', layer: 'Predictive', status: 'failed', result: 'Median ratio 1.03, p = 0.43', use: 'Instead: preparedness reminders and confirmed local incidents', evidence: 'outputs/weather_prediction_tests_20261117'},
  {name: 'Large-order chance by segment, budget cycle (P1)', layer: 'Predictive', status: 'failed', result: 'Brier 0.261 / 0.329; calendar model worse', use: 'Instead: Government large-order amount range (historical readiness candidate)', evidence: 'outputs/new_prediction_targets_20261117'},
  {name: 'New-product survival model (P3)', layer: 'Predictive', status: 'failed', result: 'AUC 0.662 vs 0.70; over-predicted', use: 'Instead: Products › Do new products last? (survival by months sold)', evidence: 'outputs/new_prediction_targets_20261117'},
  {name: 'Large-order readiness reserve (P90, 12 months)', layer: 'Prescriptive', status: 'failed', result: '69.7% vs 70% rule', use: 'Instead: review the Government large-order range in Sales Forecasts › Routine & large orders', evidence: 'outputs/readiness_sizing_20261115'},
  {name: 'Calendar timing of large orders', layer: 'Diagnostic', status: 'failed', result: 'p = 0.134 (rule p < 0.05)', use: 'Instead: large-order frequency and size (context); time by confirmed tenders and orders', evidence: 'outputs/large_order_profile_20261115'},
  {name: 'Demand profile as a planning guide', layer: 'Descriptive', status: 'failed', result: '7 of 13 groups kept class (53.8% vs 60%)', use: 'Instead: demand profile as a description of the latest period; class changes flagged for review', evidence: 'outputs/demand_profile_20261115'},
  {name: 'ABC classifiers (XGBoost, logistic)', layer: 'Predictive', status: 'failed', result: 'Barely above majority floor', use: 'Instead: descriptive ABC, with prior-year class as the benchmark', evidence: 'docs/MODEL_REGISTER.md'},
  {name: 'Volatility-scaled ranges (PD3)', layer: 'Predictive', status: 'failed', result: 'Narrow coverage; pre-2026 check failed', use: 'Instead: quarterly range for budgeting', evidence: 'docs/MODEL_REGISTER.md'},
  {name: 'Split peso forecast: receipts × 3-month value per receipt + large-order mean', layer: 'Predictive', status: 'failed', result: '50.8% vs mean_6 49.7% WAPE (57 months, retrospective); routine part 37.9% vs 38.4%, not significant', use: 'Instead: mean_6 with ranges; large-order timing needs pipeline data (docs/FORECAST_DATA_REQUIREMENTS.md)', evidence: 'outputs/predictive_strengthening_20261127'},
  {name: 'Growth-adjusted receipt forecast (monthly and quarterly)', layer: 'Predictive', status: 'failed', result: 'Monthly 17.7% vs 16.6%; quarterly 11.6% vs 9.99%; reduced 2026 bias but over-corrected 2024', use: 'Instead: mean_6 / mean_2 receipts and their 80% ranges (decisions 031–032)', evidence: 'outputs/predictive_strengthening_20261127'},
  {name: 'Hierarchical reconciliation', layer: 'Predictive', status: 'waiting', result: 'No change while every level uses mean_6', use: 'Needs new months', evidence: 'docs/MODEL_REGISTER.md'},
  {name: 'Company 80% prediction ranges', layer: 'Predictive', status: 'waiting', result: '69–71% coverage (rule 75–85%)', use: 'Routine version queued (R2)', evidence: 'outputs/retest_queue_20261112'},
  {name: 'Unit (quantity) forecasts', layer: 'Predictive', status: 'waiting', result: '18% worse than pesos', use: 'Needs verified units', evidence: 'outputs/accuracy_round2_20261111'},
  {name: 'TSB for intermittent products', layer: 'Predictive', status: 'waiting', result: 'Worse than mean_6', use: 'Family version queued (R3)', evidence: 'outputs/retest_queue_20261112'},
  {name: 'ETS, 4-method blend, growth-adjusted mean (R1/R4/R5)', layer: 'Predictive', status: 'waiting', result: 'Registered re-tests', use: 'Needs 12 new months', evidence: 'outputs/retest_queue_20261112'},
]

export function modelRegister() {
  const counts = {kept: 0, failed: 0, waiting: 0, benchmark: 0} as Record<ModelStatus, number>
  for (const m of MODELS) counts[m.status]++
  const ids = new Map(Object.entries(MODEL_REVIEW_NAMES).map(([id, name]) => [name, id]))
  return {version: MODEL_REGISTER_VERSION, reviewed: MODEL_REGISTER_REVIEWED, counts, total: MODELS.length,
    models: MODELS.map(m => ({...m, ...(ids.has(m.name) ? {research_method_id: ids.get(m.name)} : {}),
      study_date: studyDate(m.evidence),
      status_authority: PLANNING_AUTHORITY[m.name] ?? 'Study verdict (pre-registered rule in the evidence folder)',
      planning_use_approved: m.status === 'kept' && m.name in PLANNING_AUTHORITY,
      // Planning permission never becomes forecast or procurement approval.
      forecast_approved: false, procurement_approved: false})),
    source: 'docs/MODEL_REGISTER.md',
    note: 'Recorded test outcomes. Passing a test is not business approval; no model authorizes purchases. Study dates come from the evidence folder; undated entries cite the register document.'}
}
