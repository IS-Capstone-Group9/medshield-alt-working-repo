import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { config } from '../../backend/node_modules/dotenv'
import { executeDatabricksStatement as execute } from '../../backend/src/databricks'
import { ITEMIZED_PREVIEW_BINDING as source } from '../../backend/src/itemizedPreviewBinding'
import { CURRENT_RELEASE_SQL } from '../../backend/src/territorySignals'

const root = path.resolve(__dirname, '../..')
config({ path: path.join(root, 'backend/.env'), quiet: true })

const months = (day: string) => `(${day} >= DATE '2026-09-01' OR
  (${day} >= DATE '2025-09-01' AND ${day} < DATE '2025-10-01'))`
const gold = source.itemizedTable
const originalSql = `SELECT DATE_FORMAT(date_delivered, 'yyyy-MM') AS month,
  COUNT(*) AS all_records, COUNT_IF(is_net_sales_technically_eligible) AS net_records,
  COUNT_IF(is_gross_margin_technically_eligible) AS margin_records,
  COUNT_IF(source_data_status = 'UNREVIEWED_SOURCE_EXPORT') AS unreviewed_records,
  COUNT_IF(NOT (dataset_id <=> '${source.datasetId}') OR NOT (policy_version <=> '${source.policy}')) AS mismatched_records,
  CAST(MAX(date_delivered) AS STRING) AS latest_delivery,
  CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS STRING) AS net_php,
  CAST(SUM(CASE WHEN is_gross_margin_technically_eligible THEN net_sales END) AS STRING) AS margin_basis_php,
  CAST(SUM(CASE WHEN is_gross_margin_technically_eligible THEN gross_margin_amount END) AS STRING) AS gross_profit_php
  FROM ${gold} VERSION AS OF 0
  WHERE record_kind='itemized_sale' AND ${months('date_delivered')}
  GROUP BY 1 ORDER BY 1`

async function main() {
  const [pinned, head] = await Promise.all([
    execute(originalSql, { rowLimit: 100 }),
    execute(CURRENT_RELEASE_SQL, { rowLimit: 2 }),
  ])
  const release = head.rows[0]?.release_id
  assert.ok(head.rows.length === 1 && release && /^[a-f0-9]{16}$/.test(release), 'Expected one valid warehouse head')
  assert.ok(pinned.rows.length && pinned.rows.every(row => String(row.mismatched_records) === '0'), 'Invalid Gold scope')
  const warehouseSql = `SELECT calendar_month AS month, COUNT(*) AS net_records,
    COUNT_IF(is_margin_eligible) AS margin_records, CAST(MAX(delivery_date) AS STRING) AS latest_delivery,
    CAST(SUM(net_sales) AS STRING) AS net_php,
    CAST(SUM(CASE WHEN is_margin_eligible THEN net_sales END) AS STRING) AS margin_basis_php,
    CAST(SUM(CASE WHEN is_margin_eligible THEN gross_margin_amount END) AS STRING) AS gross_profit_php
    FROM workspace.medshield_warehouse.release_${release}_fact_sales_line
    WHERE ${months('delivery_date')} GROUP BY 1 ORDER BY 1`
  const warehouse = await execute(warehouseSql, { rowLimit: 100 })
  const confirmedHead = await execute(CURRENT_RELEASE_SQL, { rowLimit: 2 })
  assert.deepEqual(confirmedHead.rows, head.rows, 'Warehouse head changed during capture')
  assert.ok(warehouse.rows.length, 'Warehouse result was empty')
  const result = {
    checked_at_utc: new Date().toISOString(),
    source: { table: gold, delta_version: 0, dataset_id: source.datasetId, policy: source.policy, release },
    queries: { original: originalSql, head: CURRENT_RELEASE_SQL, warehouse: warehouseSql },
    original: pinned.rows,
    warehouse: warehouse.rows,
  }
  writeFileSync(path.join(__dirname, 'live.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' })
  console.log(JSON.stringify({ release, original: pinned.rows, warehouse: warehouse.rows }))
}

main().catch((error) => {
  console.error('Sales close live read unavailable', error?.code ?? error?.name ?? 'error')
  process.exitCode = 1
})
