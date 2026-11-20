import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {config} from '../../backend/node_modules/dotenv'
import {executeDatabricksStatement} from '../../backend/src/databricks'
import {ITEMIZED_PREVIEW_BINDING as binding} from '../../backend/src/itemizedPreviewBinding'

const root = path.resolve(__dirname, '../..')
const priorBytes = readFileSync(path.join(root, 'outputs/quezon_analytics_20261110/capture.json'))
const priorDigest = createHash('sha256').update(priorBytes).digest('hex')
const expectedDigest = '1dbbd9bcd301d1546fe02492ea3ff2f15d0d054d6c74884f84fa3d0cae1c141a'
assert.equal(priorDigest, expectedDigest, 'The verified prior query evidence changed')
const prior = JSON.parse(priorBytes.toString('utf8'))
assert.equal(prior.source.fact_table, binding.itemizedTable)
assert.equal(prior.source.dataset_id, binding.datasetId)
assert.equal(prior.source.fact_version, 0)

config({path: process.env.MEDSHIELD_ENV_FILE || path.join(root, 'backend/.env'), quiet: true})

// Reuse only the three hash-bound SELECTs, narrowing their date predicates.
function september(query: string) {
  assert.match(query, /^SELECT /)
  for (const year of [2025, 2026]) {
    const lower = "date_delivered >= DATE '" + year + "-01-01'"
    const upper = "date_delivered < DATE '" + year + "-10-01'"
    assert.equal(query.split(lower).length, 2)
    assert.ok(query.includes(upper))
    query = query.replace(lower, "date_delivered >= DATE '" + year + "-09-01'")
  }
  return query
}

async function main() {
  const grains = ['month', 'product', 'delivery'] as const
  const queries = Object.fromEntries(grains.map(grain => [grain, september(prior.queries[grain])]))
  const results = await Promise.all(grains.map(async grain => {
    const response = await executeDatabricksStatement(queries[grain], {rowLimit: 1000})
    assert.ok(response.rows.length > 0, 'Empty September capture')
    return [grain, response.rows] as const
  }))
  writeFileSync(path.join(__dirname, 'capture.json'), JSON.stringify({
    captured_at_utc: new Date().toISOString(),
    prior_capture_sha256: priorDigest,
    scope: {...prior.scope, months: [9]},
    source: prior.source,
    queries,
    rows: Object.fromEntries(results),
  }, null, 2) + '\n', {flag: 'wx'})
  console.log('Captured September Gold rows', Object.fromEntries(results.map(([key, rows]) => [key, rows.length])))
}

main().catch(error => {
  console.error('September capture unavailable', error?.code ?? error?.name ?? 'error')
  if (error?.code === 'ERR_ASSERTION') console.error(String(error.message).split('\n')[0])
  process.exitCode = 1
})
