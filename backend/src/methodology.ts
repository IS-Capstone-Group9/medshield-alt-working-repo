/**
 * Methodology registry: how MedShield's analysis maps onto CRISP-DM (project lifecycle) and SEMMA (the modeling workflow
 * inside CRISP-DM's Modeling phase), as declared in Chapter 3 (3.1.2). Documentation metadata only: it carries no
 * analytical measure, and each entry cites the repository evidence that holds the actual result. Statuses are as recorded
 * on `recorded`; tests/methodology.test.ts fails if a cited file or dashboard page does not exist.
 */
export type Status = 'done' | 'iterating' | 'waiting'
export type Page = 'overview' | 'revenue' | 'products' | 'territory' | 'forecast' | 'inventory' | 'data' | 'sales-data'
type Item = {title: string; did: string; pages: Page[]; evidence: string[]; status: Status; next?: string}
type Phase = {id: string; name: string; question: string; items: Item[]; semma?: {id: string; name: string; question: string; items: Item[]}[]}

export const PHASES: Phase[] = [
  {id: 'business_understanding', name: 'Business understanding', question: 'What decision does the distributor need to make?', items: [
    {title: 'Objectives SO1–SO5', did: 'Planning objectives tied to the four branches of analytics: describe and diagnose sales, forecast, plan stock, deliver through one system.',
      pages: ['overview'], evidence: ['outputs/analytics_improvement_plan_20261120/PLAN.md'], status: 'waiting', next: 'Adviser approval of the proposed objectives.'},
    {title: 'SO4 stock decision', did: 'A decision brief sets out the stock-policy options with their service, stock and expiry trade-offs.',
      pages: ['inventory'], evidence: ['outputs/so4_segment_policy_20261121/decision_brief_2026_09.md'], status: 'waiting', next: 'The owner records a decision in the brief.'}]},
  {id: 'data_understanding', name: 'Data understanding', question: 'What do the records hold, and how complete are they?', items: [
    {title: 'Workbook reconciliation and coverage', did: 'Every stated workbook total reconciles to the rows held. Itemized rows cover about half of stated sales in 2024–2025 because contract lines and rows without products carry no product detail.',
      pages: ['data', 'sales-data'], evidence: ['docs/CURRENT_STATE.md', 'outputs/client_data_request_20261112/REQUEST.md'], status: 'iterating', next: 'Client answer on contract lines (request item A2).'},
    {title: 'Demand profile and unusual months', did: 'Sales structure by product group, months that stand out, and a data audit of returns, gaps and volatility.',
      pages: ['overview', 'revenue'], evidence: ['outputs/demand_profile_20261115/README.md', 'outputs/unusual_months_20261115/README.md', 'outputs/transformation_round2_20261121/README.md'], status: 'done'}]},
  {id: 'data_preparation', name: 'Data preparation', question: 'How are raw files turned into analysis-ready tables?', items: [
    {title: 'Bronze, Silver and Gold layers', did: 'Raw sales, DOH, PAGASA and NASA POWER files are loaded, validated and published as pinned Gold tables that the gateway reads.',
      pages: ['data'], evidence: ['databricks_updated_2/README.md', 'docs/DATABASE.md'], status: 'done'},
    {title: 'Product catalog and active ingredients', did: 'Product labels standardized to generic names and WHO ATC groups; unresolved labels are reported, not guessed.',
      pages: ['products'], evidence: ['outputs/catalog_standardization_20261119/load_warehouse.ts', 'outputs/generic_mapping_20261118/load_warehouse.ts'], status: 'done'},
    {title: 'Routine sales and large orders separated', did: 'Delivery documents of ₱500,000 or more are planned separately from routine sales because they cause most of the month-to-month swings in sales.',
      pages: ['forecast', 'inventory'], evidence: ['outputs/large_order_profile_20261115/README.md'], status: 'done'}]},
  {id: 'modeling', name: 'Modeling', question: 'Which methods describe, explain and predict demand?', items: [],
    semma: [
      {id: 'sample', name: 'Sample', question: 'Which data trains and which tests?', items: [
        {title: 'Fixed development and test periods', did: 'All rows are used, not a random sample. Settings are chosen on 2022–2023 and each method is scored once on 2024-01 to 2026-09, from data known before each month.',
          pages: ['forecast'], evidence: ['outputs/multiscale_benchmark_20261121/PREREGISTRATION.md'], status: 'done'}]},
      {id: 'explore', name: 'Explore', question: 'What patterns and causes are in the data?', items: [
        {title: 'Descriptive and diagnostic analysis', did: 'Sales trends, sales change by buyer and product, area and ingredient profiles.',
          pages: ['overview', 'revenue', 'products', 'territory'], evidence: ['outputs/diagnostic_breakdowns_20261115/README.md', 'outputs/ingredient_segments_20261120/README.md'], status: 'done'}]},
      {id: 'modify', name: 'Modify', question: 'Which transformations were tried?', items: [
        {title: 'Preprocessing and transformations', did: 'Log, price index, outlier capping, working days, Box-Cox, seasonal adjustment, quantity × price and drug-group reconciliation; each chosen on development months only.',
          pages: ['forecast'], evidence: ['outputs/preprocessing_round_20261121/README.md', 'outputs/transformation_round2_20261121/README.md'], status: 'done'}]},
      {id: 'model', name: 'Model', question: 'Which methods were fitted?', items: [
        {title: 'Model families at five scales', did: 'Simple averages to machine learning and Prophet, from the company total to single ingredients; stock policies replayed for planning.',
          pages: ['forecast', 'inventory'], evidence: ['outputs/multiscale_benchmark_20261121/README.md', 'outputs/accuracy_round3_20261121/README.md', 'outputs/so4_hybrid_xgb_20261121/README.md'], status: 'done'}]},
      {id: 'assess', name: 'Assess', question: 'Did a method beat the reference?', items: [
        {title: 'Pre-registered win rule', did: 'Rules hashed before results; error must fall with a bootstrap interval below zero, small bias and a gain in both halves. Results are checked again by separately written code.',
          pages: ['forecast'], evidence: ['docs/MODEL_REGISTER.md'], status: 'done'}]}]},
  {id: 'evaluation', name: 'Evaluation', question: 'Do the results answer the business question?', items: [
    {title: 'What is kept', did: 'The six-month average stays the monthly reference; the day-20 month-end estimate and the quarterly range passed; ingredient plans rely on demand patterns and buffers rather than point forecasts.',
      pages: ['forecast', 'products'], evidence: ['docs/DECISIONS.md', 'outputs/accuracy_round2_20261111/README.md', 'outputs/forecast_alternatives_20261119/README.md'], status: 'done'}]},
  {id: 'deployment', name: 'Deployment', question: 'How do planners use the results?', items: [
    {title: 'Gateway and dashboard', did: 'The Express gateway reads Databricks with server-side credentials; each card fails closed to an unavailable state, and passed results are recomputed on read.',
      pages: ['forecast', 'products', 'inventory'], evidence: ['docs/API.md', 'docs/ARCHITECTURE.md'], status: 'iterating', next: 'Mid-month sales for a live day-20 estimate; the planning-decisions table awaits approval to apply.'}]},
]

export const LOOPS: {from: string; to: string; why: string; evidence: string}[] = [
  {from: 'evaluation', to: 'data_preparation', why: 'Document size explained most of the monthly swings in sales, so routine sales and large orders were separated and re-modeled.', evidence: 'outputs/large_order_profile_20261115/README.md'},
  {from: 'evaluation', to: 'data_understanding', why: 'Settings that won on 2022–2023 lost on 2024–2026; the test years span a change in what was recorded, so the data question went back to the client.', evidence: 'outputs/transformation_round2_20261121/README.md'},
  {from: 'evaluation', to: 'business_understanding', why: 'The segment stock policy failed its service rule, so the SO4 options went to the owner as a decision brief.', evidence: 'outputs/so4_segment_policy_20261121/decision_brief_2026_09.md'},
  {from: 'deployment', to: 'data_understanding', why: 'The day-20 estimate needs sales for the current month, which batch uploads do not provide yet.', evidence: 'docs/MODEL_REGISTER.md'},
]

export function readMethodology() {
  const all = PHASES.flatMap(p => [...p.items, ...(p.semma ?? []).flatMap(s => s.items)])
  return {status: 'methodology', framework: 'CRISP-DM lifecycle with SEMMA inside Modeling (Chapter 3, 3.1.2)', recorded: '2026-11-21',
    phases: PHASES, loops: LOOPS, counts: {done: all.filter(i => i.status === 'done').length, iterating: all.filter(i => i.status === 'iterating').length, waiting: all.filter(i => i.status === 'waiting').length},
    notes: 'Documentation metadata: no analytical values. Each entry cites the evidence that holds the result.'}
}
