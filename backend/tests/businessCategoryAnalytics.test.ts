import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildBusinessCategoryAnalytics,
  buildCategoryForecasts,
  buildCategoryPesoMiss,
  readCategoryForecasts,
} from '../src/businessCategoryAnalytics'
import type { DatabricksStatementResult } from '../src/databricks'
import type { DescriptiveRelease } from '../src/descriptiveSource'

const RELEASE: DescriptiveRelease = {
  dataset_id: 'fd95b9e3abab028c8e41',
  fact_delta_version: 0,
  source_snapshot_label: 'Gold v2',
  release_status: 'PASS_CANDIDATE',
  itemized_classification: 'catalog_ece3e324e4fadfef',
} as unknown as DescriptiveRelease

const FACT_ROWS = [
  { year: '2025', net_php: '10000000.00' },
  { year: '2026', net_php: '12500000.00' },
]

const MART_ROWS = [
  // 2025 Jan (matched with 2026 Jan)
  {
    year: '2025',
    month: '1',
    analysis_scope: 'medical',
    business_category: 'Medicines (Rx & OTC)',
    business_subcategory: 'Antibiotics',
    lines: '100',
    net_sales: '4000000.00',
    gross_margin: '1600000.00',
    margin_eligible_net_sales: '4000000.00',
    routine_net_sales: '3000000.00',
    large_order_net_sales: '1000000.00',
  },
  {
    year: '2025',
    month: '1',
    analysis_scope: 'medical',
    business_category: 'Vaccines & biologics',
    business_subcategory: 'Rabies vaccines',
    lines: '20',
    net_sales: '3000000.00',
    gross_margin: '900000.00',
    margin_eligible_net_sales: '3000000.00',
    routine_net_sales: '500000.00',
    large_order_net_sales: '2500000.00',
  },
  // 2025 Oct (unmatched in 2026 — must be excluded from matched-period YoY!)
  {
    year: '2025',
    month: '10',
    analysis_scope: 'non_medical',
    business_category: 'Office & print',
    business_subcategory: 'Paper',
    lines: '15',
    net_sales: '3000000.00',
    gross_margin: '0.00',
    margin_eligible_net_sales: '0.00',
    routine_net_sales: '3000000.00',
    large_order_net_sales: '0.00',
  },
  // 2026 Jan (matched with 2025 Jan)
  {
    year: '2026',
    month: '1',
    analysis_scope: 'medical',
    business_category: 'Medicines (Rx & OTC)',
    business_subcategory: 'Antibiotics',
    lines: '120',
    net_sales: '6000000.00',
    gross_margin: '2700000.00',
    margin_eligible_net_sales: '6000000.00',
    routine_net_sales: '4500000.00',
    large_order_net_sales: '1500000.00',
  },
  {
    year: '2026',
    month: '1',
    analysis_scope: 'medical',
    business_category: 'Vaccines & biologics',
    business_subcategory: 'Rabies vaccines',
    lines: '25',
    net_sales: '5000000.00',
    gross_margin: '1500000.00',
    margin_eligible_net_sales: '5000000.00',
    routine_net_sales: '1000000.00',
    large_order_net_sales: '4000000.00',
  },
  {
    year: '2026',
    month: '1',
    analysis_scope: 'medical',
    business_category: 'Patient care & hygiene',
    business_subcategory: 'Dressings',
    lines: '5',
    net_sales: '500000.00',
    gross_margin: '0.00',
    margin_eligible_net_sales: '0.00',
    routine_net_sales: '500000.00',
    large_order_net_sales: '0.00',
  },
  {
    year: '2026',
    month: '1',
    analysis_scope: 'non_medical',
    business_category: 'Office & print',
    business_subcategory: 'Paper',
    lines: '10',
    net_sales: '1000000.00',
    gross_margin: '0.00',
    margin_eligible_net_sales: '0.00',
    routine_net_sales: '1000000.00',
    large_order_net_sales: '0.00',
  },
]

test('buildBusinessCategoryAnalytics reconciles Gold v2, handles zero-denominator margin, computes matched YoY & postures', () => {
  const res = buildBusinessCategoryAnalytics(RELEASE, FACT_ROWS, MART_ROWS)

  assert.equal(res.status, 'business_category_analytics_v2')
  assert.equal(res.source.total_php, 22500000)
  assert.equal(res.source.latest_month, '2026-01')
  assert.equal(res.forecast_approved, false)
  assert.equal(res.procurement_approved, false)

  // Scope summary
  const medScope = res.scope_summary.find((s) => s.analysis_scope === 'medical')!
  const nonMedScope = res.scope_summary.find((s) => s.analysis_scope === 'non_medical')!
  assert.equal(medScope.net_sales_php, 18500000)
  assert.equal(nonMedScope.net_sales_php, 4000000)
  assert.equal(nonMedScope.gross_margin_pct, null) // zero denominator must be null

  // Matched-period YoY: only Jan is shared between 2025 (7M) and 2026 (12.5M) => +5.5M
  assert.ok(res.diagnostic_yoy)
  assert.deepEqual(res.diagnostic_yoy.matched_months, [1])
  assert.equal(res.diagnostic_yoy.period_label, 'Jan 2026 vs Jan 2025')
  assert.equal(res.diagnostic_yoy.prior_total_php, 7000000)
  assert.equal(res.diagnostic_yoy.current_total_php, 12500000)
  assert.equal(res.diagnostic_yoy.total_delta_php, 5500000)
  assert.equal(res.diagnostic_yoy.reconciliation_diff_php, 0)

  const medDriver = res.diagnostic_yoy.by_category.find((d) => d.category === 'Medicines (Rx & OTC)')!
  assert.equal(medDriver.delta_php, 2000000)
  assert.equal(medDriver.routine_delta_php, 1500000)
  assert.equal(medDriver.large_order_delta_php, 500000)
  assert.equal(medDriver.margin_delta_pts, 5.0) // 45.0% vs 40.0%

  // Prescriptive postures
  const postures = new Map(res.prescriptive_posture.categories.map((p) => [p.category, p.posture_code]))
  assert.equal(postures.get('Medicines (Rx & OTC)'), 'routine_range')
  assert.equal(postures.get('Vaccines & biologics'), 'tender_reserve')
  assert.equal(postures.get('Patient care & hygiene'), 'order_on_demand')
  assert.equal(postures.get('Office & print'), 'separate_non_medical')
})

test('buildBusinessCategoryAnalytics fails closed on year reconciliation mismatch or routine+large mismatch', () => {
  assert.throws(
    () => buildBusinessCategoryAnalytics(RELEASE, [{ year: '2025', net_php: '9999999.00' }, FACT_ROWS[1]], MART_ROWS),
    /reconcile/i,
  )
  const badSplit = [{ ...MART_ROWS[0], large_order_net_sales: '999999.00' }, ...MART_ROWS.slice(1)]
  assert.throws(() => buildBusinessCategoryAnalytics(RELEASE, FACT_ROWS, badSplit), /mismatch/i)
  assert.throws(() => buildBusinessCategoryAnalytics(RELEASE, FACT_ROWS, []), /unavailable/i)
})

test('buildCategoryForecasts separates forecastable and irregular series and enforces fail-closed guards', () => {
  const rows = [
    {
      series: 'Company total',
      routine_last_12m_php: '69821972.16',
      large_orders_last_12m_php: '94447955.62',
      test_wape_pct: '32.7',
      test_bias_pct: '-20.0',
      test_months: '33',
      range_inside_pct: '87.9',
      status: 'peso forecast',
      forecast_next_month_php: '7448854.92',
      range_low_php: '3652238.47',
      range_high_php: '14216850.83',
      forecast_quarter_php: '22346564.76',
      latest_month: '2026-09',
      next_month: '2026-10',
      rules_sha256: '597aee74f938e99f',
    },
    {
      series: 'Vaccines & biologics',
      routine_last_12m_php: '14964827.8',
      large_orders_last_12m_php: '27529334.1',
      test_wape_pct: '63.7',
      test_bias_pct: '-45.2',
      test_months: '33',
      range_inside_pct: '87.9',
      status: 'too irregular for a peso forecast',
      forecast_next_month_php: null,
      range_low_php: null,
      range_high_php: null,
      forecast_quarter_php: null,
      latest_month: '2026-09',
      next_month: '2026-10',
      rules_sha256: '597aee74f938e99f',
    },
  ]

  const res = buildCategoryForecasts(rows)
  assert.equal(res.counts.total_series, 2)
  assert.equal(res.counts.with_peso_forecast, 1)
  assert.equal(res.counts.too_irregular, 1)
  assert.equal(res.with_peso_forecast[0].forecast_quarter_php, 22346564.76)
  assert.equal(res.irregular_series[0].forecast_next_month_php, null)
  assert.equal(res.forecast_approved, false)
  assert.equal(res.procurement_approved, false)

  // Fail closed if irregular series leaks a peso forecast
  assert.throws(
    () => buildCategoryForecasts([{ ...rows[1], forecast_next_month_php: '12345.00' }]),
    /must not publish/i,
  )
  // Fail closed on empty table
  assert.throws(() => buildCategoryForecasts([]), /empty/i)
})

test('category forecast reader withholds a stored forecast after the active warehouse cutoff advances', async () => {
  const previousMode = process.env.DATABRICKS_ITEMIZED_SOURCE
  process.env.DATABRICKS_ITEMIZED_SOURCE = 'warehouse_head'
  let cutoff = '2026-09'
  const forecast = {
    series: 'Company total', routine_last_12m_php: '12000', large_orders_last_12m_php: '0',
    test_wape_pct: '20', test_bias_pct: '1', test_months: '33', range_inside_pct: '85',
    status: 'peso forecast', forecast_next_month_php: '1000', range_low_php: '800',
    range_high_php: '1200', forecast_quarter_php: '3000', latest_month: '2026-09',
    next_month: '2026-10', rules_sha256: '597aee74f938e99f',
  }
  const execute = async (sql: string): Promise<DatabricksStatementResult> => {
    let row: Record<string, string>
    if (sql.includes('release_pointer')) {
      row = {release_id: 'abcdef0123456789', records: '100', net_sales: '12000'}
    } else if (sql.includes('forecast_business_category_v1')) {
      row = forecast
    } else if (sql.includes('MAX(month_start)')) {
      assert.match(sql, /release_abcdef0123456789_fact_sales_line/)
      row = {latest_month: cutoff}
    } else if (sql.includes('COUNT(DISTINCT sales_line_id)')) {
      row = {records: '100', unique_records: '100', net_sales: '12000'}
    } else {
      throw new Error('Unexpected category forecast query')
    }
    return {rows: [row], columns: Object.keys(row)}
  }
  try {
    assert.equal((await readCategoryForecasts(execute)).source.latest_month, '2026-09')
    cutoff = '2026-10'
    await assert.rejects(readCategoryForecasts(execute), /do not match the active sales cutoff/)
  } finally {
    if (previousMode === undefined) delete process.env.DATABRICKS_ITEMIZED_SOURCE
    else process.env.DATABRICKS_ITEMIZED_SOURCE = previousMode
  }
})

test('peso miss reproduces the stored WAPE before it is shown, and rolls categories into their series', () => {
  const rows: Record<string, string>[] = []
  for (let y = 2023; y <= 2024; y++) for (let m = 1; m <= 12; m++) {
    const p = `${y}-${String(m).padStart(2, '0')}`
    rows.push({period: p, analysis_scope: 'medical', business_category: 'Medicines (Rx & OTC)', routine_php: String(1000 + (m % 2) * 600)})
    rows.push({period: p, analysis_scope: 'non_medical', business_category: 'Office', routine_php: '100'})
  }
  // mean_6 of an alternating 1000/1600 series is 1300, so every month misses by 300; WAPE = 300 / 1300 = 23.08%.
  const ok = buildCategoryPesoMiss(rows, '2024-12', new Map([['Medicines (Rx & OTC)', 23.1], ['All non-medical', 0], ['Company total', 99]]))
  assert.equal(Math.round(ok.get('Medicines (Rx & OTC)')!.avg_monthly_miss_php), 300)
  assert.equal(ok.get('All non-medical')!.avg_monthly_miss_php, 0)
  assert.equal(ok.has('Company total'), false, 'a series that does not reproduce its stored WAPE stays unavailable')
  assert.equal(ok.has('All medical'), false, 'no stored WAPE, no peso miss')
  assert.throws(() => buildCategoryPesoMiss([{period: 'bad', analysis_scope: 'medical', business_category: 'x', routine_php: '1'}], '2024-12', new Map()))
})
