/** Run from backend with tsx. SELECT-only aggregate diagnosis, no raw customer/reference identifiers. */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {executeDatabricksStatement as execute} from '../../backend/src/databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from '../../backend/src/originalItemizedSource'
import {routineSalesMonthlySql} from '../../backend/src/routineSalesHistory'
import {FAMILY_BINDING, parseFamilyMapping} from '../../backend/src/familyAbcXyz'

async function main() {
  const release = await readOriginalItemizedRelease(execute)
  const fact = originalItemizedFactSql(release, 'itemized')
  const base = `WITH eligible AS (SELECT *, DATE_FORMAT(month_start,'yyyy-MM') AS period,
    SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net FROM ${fact} WHERE is_net_sales_eligible),
    f AS (SELECT *, CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN 1 ELSE 0 END AS large FROM eligible
    WHERE month_start >= DATE '2024-01-01' AND month_start < DATE '2026-10-01')`
  const queries = {
    monthly: routineSalesMonthlySql(release),
    cells: base + ` SELECT period, normalized_area AS buyer_label, normalized_product AS product_label, CAST(large AS STRING) AS large,
      CAST(COUNT(*) AS STRING) AS lines, CAST(SUM(net_sales) AS STRING) AS net_php,
      CAST(SUM(CASE WHEN net_sales < 0 THEN net_sales ELSE 0 END) AS STRING) AS negative_net_php
      FROM f GROUP BY 1,2,3,4 ORDER BY 1,2,3,4`,
    days: base + ` SELECT period, CAST(DAY(date_delivered) AS STRING) AS delivery_day, CAST(COUNT(*) AS STRING) AS lines,
      CAST(SUM(net_sales) AS STRING) AS routine_php FROM f WHERE large = 0 GROUP BY 1,2 ORDER BY 1,2`,
    provenance: base + ` SELECT period, source_file_sha256, source_data_status, CAST(large AS STRING) AS large,
      CAST(COUNT(*) AS STRING) AS lines, CAST(SUM(net_sales) AS STRING) AS net_php
      FROM f GROUP BY 1,2,3,4 ORDER BY 1,2,3,4`,
    documents: base + `, docs AS (SELECT period, dr_number, MAX(large) AS large, SUM(net_sales) AS net FROM f
      WHERE dr_number IS NOT NULL GROUP BY period,dr_number)
      SELECT period, CAST(large AS STRING) AS large, CAST(COUNT(*) AS STRING) AS documents,
      CAST(MAX(net) AS STRING) AS maximum_document_php, CAST(SUM(net) AS STRING) AS net_php,
      CAST(PERCENTILE_APPROX(net,0.5) AS STRING) AS median_document_php FROM docs GROUP BY 1,2 ORDER BY 1,2`,
    null_references: base + ` SELECT period, CAST(COUNT(*) AS STRING) AS lines, CAST(SUM(net_sales) AS STRING) AS routine_php
      FROM f WHERE dr_number IS NULL GROUP BY 1 ORDER BY 1`,
  }
  const rows: Record<string, unknown> = {}
  const limits: Record<string, number> = {monthly: 2000, cells: 50000, days: 2000, provenance: 1000, documents: 1000, null_references: 1000}
  for (const [name, sql] of Object.entries(queries)) {
    const result = await execute(sql, {rowLimit: limits[name]})
    if (result.rows.length >= limits[name] || !result.rows.length && name !== 'null_references') throw new Error('Missing or potentially truncated aggregate capture')
    rows[name] = result.rows
    console.log(name, result.rows.length, 'aggregate rows')
  }
  const mapping = await execute(`SELECT mapping_sha256,payload_json FROM ${FAMILY_BINDING.table}`, {rowLimit: 2})
  const history = await execute(`DESCRIBE HISTORY ${FAMILY_BINDING.table} LIMIT 1`, {rowLimit: 1})
  if (mapping.rows.length !== 1 || mapping.rows[0].mapping_sha256 !== FAMILY_BINDING.mappingSha256 || history.rows[0]?.version !== '0') throw new Error('Mapping unavailable or changed')
  const families = parseFamilyMapping(String(mapping.rows[0].payload_json))
  const payload = {captured_at: new Date().toISOString(), source: {dataset_id: release.dataset_id, fact_table: release.source_table,
    fact_version: release.fact_delta_version, policy_version: release.policy_version}, queries, rows,
    family_mapping: {table: FAMILY_BINDING.table, sha256: FAMILY_BINDING.mappingSha256, status: families.status, families: families.families}}
  const raw = JSON.stringify(payload, null, 2) + '\n'
  writeFileSync(path.join(__dirname, 'capture.json'), raw, {flag: 'wx'})
  console.log('Captured aggregate evidence SHA-256', createHash('sha256').update(raw).digest('hex'))
}
main().catch(() => {console.error('Read-only routine diagnosis capture failed; no substitute evidence saved.'); process.exitCode = 1})
