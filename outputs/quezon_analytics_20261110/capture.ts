import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {config} from '../../backend/node_modules/dotenv'
import {executeDatabricksStatement} from '../../backend/src/databricks'
import {readDeliveryAreaReview} from '../../backend/src/deliveryAreaReview'
import {ITEMIZED_PREVIEW_BINDING as binding} from '../../backend/src/itemizedPreviewBinding'

const root = path.resolve(__dirname, '../..')
const output = path.join(__dirname, 'capture.json')
config({path: process.env.MEDSHIELD_ENV_FILE || path.join(root, 'backend/.env'), quiet: true})

const years = [2025, 2026] as const
const area = 'QUEZON'
const table = binding.itemizedTable.split('.').map(part => '`' + part + '`').join('.')
const year = 'YEAR(date_delivered)'
const month = "DATE_FORMAT(date_delivered, 'yyyy-MM')"
const day = 'CAST(date_delivered AS STRING)'
const product = 'normalized_product'
const delivery = `CASE WHEN NULLIF(TRIM(dr_number),'') IS NOT NULL THEN
  SHA2(CONCAT_WS('|', dataset_id, ${day}, TRIM(dr_number)), 256) END`

function select(fields: string, groups: string, order: string) {
  return `SELECT CAST(${year} AS STRING) AS study_year, ${fields},
    COUNT(*) AS records,
    COUNT_IF(is_net_sales_technically_eligible) AS net_eligible_records,
    COUNT_IF(is_gross_margin_technically_eligible) AS margin_eligible_records,
    COUNT_IF(source_data_status = 'UNREVIEWED_SOURCE_EXPORT') AS unreviewed_records,
    COUNT_IF(is_net_sales_technically_eligible AND net_sales < 0) AS negative_net_records,
    CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS STRING) AS net_sales_php,
    CAST(SUM(CASE WHEN is_net_sales_technically_eligible AND net_sales >= 0 THEN net_sales ELSE 0 END) AS STRING) AS positive_net_php,
    CAST(SUM(CASE WHEN is_net_sales_technically_eligible AND net_sales < 0 THEN net_sales ELSE 0 END) AS STRING) AS negative_net_php,
    CAST(SUM(CASE WHEN is_gross_margin_technically_eligible THEN gross_margin_amount END) AS STRING) AS gross_profit_php,
    CAST(SUM(CASE WHEN is_gross_margin_technically_eligible THEN net_sales END) AS STRING) AS margin_revenue_basis_php,
    COUNT_IF(NOT (dataset_id <=> '${binding.datasetId}') OR NOT (policy_version <=> '${binding.policy}')
      OR is_net_sales_technically_eligible IS NULL OR is_gross_margin_technically_eligible IS NULL
      OR (is_net_sales_technically_eligible AND net_sales IS NULL)
      OR (is_gross_margin_technically_eligible AND (NOT is_net_sales_technically_eligible OR gross_margin_amount IS NULL))
    ) AS invalid_records
  FROM ${table} VERSION AS OF 0
  WHERE record_kind = 'itemized_sale' AND area = '${area}'
    AND (${years.map(value => `(date_delivered >= DATE '${value}-01-01' AND date_delivered < DATE '${value}-10-01')`).join(' OR ')})
  GROUP BY ${year}, ${groups}
  ORDER BY study_year, ${order}`
}

const queries = {
  month: select(`${month} AS month`, month, 'month'),
  product: select(`${product} AS product_label`, product, 'product_label'),
  delivery: select(`${day} AS delivery_date, ${delivery} AS reference_key`, `${day}, ${delivery}`, 'delivery_date, reference_key'),
}

async function main() {
  assert.ok(!existsSync(output), 'Capture already exists')
  const review = await readDeliveryAreaReview()
  assert.equal(review.regional.source.fact_table, binding.itemizedTable)
  assert.equal(review.regional.source.fact_version, 0)
  const mapping = review.regional.mappings.find((entry: {recorded_label: string}) => entry.recorded_label === area)
  assert.equal(mapping?.delivery_meaning, 'user_confirmed')
  assert.equal(mapping?.region, 'CALABARZON')
  const control = review.area_months.filter(row => row.area === area
    && /^(2025|2026)-0[1-9]$/.test(row.period))
  assert.equal(control.length, 18, 'Both year cohorts must contain nine observed source months')
  const grouped = await Promise.all(Object.entries(queries).map(async ([grain, query]) => {
    const result = await executeDatabricksStatement(query, {rowLimit: 5000})
    assert.ok(result.rows.length > 0, `${grain} aggregate is empty`)
    return [grain, result.rows] as const
  }))
  const rows = Object.fromEntries(grouped)
  writeFileSync(output, JSON.stringify({
    captured_at_utc: new Date().toISOString(),
    base_revision: execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim(),
    scope: {area, years, months: [1, 2, 3, 4, 5, 6, 7, 8, 9], contracts_excluded: true, unit: 'PHP'},
    source: review.regional.source,
    mapping,
    controls: control,
    queries,
    rows,
  }, null, 2) + '\n', {flag: 'wx'})
  console.log('Captured validated Quezon aggregates', Object.fromEntries(grouped.map(([grain, values]) => [grain, values.length])))
}

main().catch(error => {
  // Connector errors can contain configuration details. Keep the capture log scoped.
  console.error('Quezon capture unavailable', error?.code ?? error?.name ?? 'error')
  if (error?.code === 'ERR_ASSERTION') console.error(String(error.message).split('\n')[0])
  process.exitCode = 1
})
