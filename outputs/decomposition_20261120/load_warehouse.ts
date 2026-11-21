/**
 * Stores results.json (applied decompositions) as workspace.medshield_warehouse.reference_decomposition_v1: one row with the
 * payload and its SHA-256. The gateway serves it only if the hash matches and the price-volume totals reconcile to Gold.
 * Run from backend/:  npx tsx ../outputs/decomposition_20261120/load_warehouse.ts
 */
import '../../backend/node_modules/dotenv/config'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
const T = 'workspace.medshield_warehouse.reference_decomposition_v1'
;(async () => {
  const payload = JSON.stringify(JSON.parse(readFileSync(path.join(__dirname, 'results.json'), 'utf8')))
  const sha = createHash('sha256').update(payload).digest('hex'), b64 = Buffer.from(payload, 'utf8').toString('base64')
  await ex(`CREATE OR REPLACE TABLE ${T} (payload_sha256 STRING, payload_json STRING, loaded_at TIMESTAMP)
    COMMENT 'Applied decompositions (margin mix/rate, price-volume by buyer; estimated units decision 023, imputed costs). Descriptive, not causal.'`, {rowLimit: 1})
  await ex(`INSERT INTO ${T} VALUES ('${sha}', CAST(unbase64('${b64}') AS STRING), current_timestamp())`, {rowLimit: 1})
  const r = await ex(`SELECT payload_sha256, length(payload_json) n FROM ${T}`, {rowLimit: 2}); console.log(r.rows, 'expected', sha)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
