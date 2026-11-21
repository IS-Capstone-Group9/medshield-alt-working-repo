import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {config} from '../../backend/node_modules/dotenv'
import {executeDatabricksStatement} from '../../backend/src/databricks'
import {ITEMIZED_PREVIEW_BINDING as binding} from '../../backend/src/itemizedPreviewBinding'

const root = path.resolve(__dirname, '../..')
const priorBytes = readFileSync(path.join(root, 'outputs/quezon_analytics_20261110/capture.json'))
const priorHash = createHash('sha256').update(priorBytes).digest('hex')
assert.equal(priorHash, '1dbbd9bcd301d1546fe02492ea3ff2f15d0d054d6c74884f84fa3d0cae1c141a')
const prior = JSON.parse(priorBytes.toString('utf8'))
assert.equal(prior.source.fact_table, binding.itemizedTable)
assert.equal(prior.source.dataset_id, binding.datasetId)
assert.equal(prior.source.fact_version, 0)
config({path: process.env.MEDSHIELD_ENV_FILE || path.join(root, 'backend/.env'), quiet: true})

const monthQuery: string = prior.queries.month
const metricStart = monthQuery.indexOf(',\n    COUNT(*) AS records,')
const groupStart = monthQuery.indexOf('\n  GROUP BY ')
assert.ok(metricStart > 0 && groupStart > metricStart)
const measuresAndScope = monthQuery.slice(metricStart, groupStart)
const date = 'CAST(date_delivered AS STRING)'
const month = "DATE_FORMAT(date_delivered, 'yyyy-MM')"
const reference = "CASE WHEN NULLIF(TRIM(dr_number),'') IS NOT NULL THEN SHA2(CONCAT_WS('|', dataset_id, " + date + ", TRIM(dr_number)), 256) END"
const queries = {
  detail: 'SELECT CAST(YEAR(date_delivered) AS STRING) AS study_year, ' + month + ' AS month, ' + date
    + ' AS delivery_date, normalized_product AS product_label, ' + reference + ' AS reference_key'
    + measuresAndScope + '\nGROUP BY YEAR(date_delivered), ' + month + ', ' + date + ', normalized_product, ' + reference
    + '\nORDER BY study_year, month, delivery_date, product_label, reference_key',
  provenance: 'SELECT CAST(YEAR(date_delivered) AS STRING) AS study_year, ' + month
    + ' AS month, source_file_sha256, source_data_status'
    + measuresAndScope + '\nGROUP BY YEAR(date_delivered), ' + month + ', source_file_sha256, source_data_status'
    + '\nORDER BY study_year, month, source_file_sha256, source_data_status',
}

async function main() {
  const groups = await Promise.all(Object.entries(queries).map(async ([name, query]) => {
    const result = await executeDatabricksStatement(query, {rowLimit: 2500})
    assert.ok(result.rows.length > 0)
    return [name, result.rows] as const
  }))
  writeFileSync(path.join(__dirname, 'capture.json'), JSON.stringify({
    captured_at_utc: new Date().toISOString(),
    source: prior.source,
    scope: prior.scope,
    prior_capture_sha256: priorHash,
    queries,
    rows: Object.fromEntries(groups),
  }, null, 2) + '\n', {flag: 'wx'})
  console.log('Captured scoped Quezon diagnostic aggregates', Object.fromEntries(groups.map(([key, rows]) => [key, rows.length])))
}

main().catch(error => {
  console.error('Quezon diagnosis capture unavailable', error?.code ?? error?.name ?? 'error')
  process.exitCode = 1
})
