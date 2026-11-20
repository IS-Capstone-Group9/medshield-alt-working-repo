/** Prepare -> apply -> verify, immutable candidate only. Run from backend with tsx. */
import 'dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as execute} from '../src/databricks'
import {databricksLiteral} from '../src/databricksLiteral'
import {readOriginalItemizedRelease} from '../src/originalItemizedSource'
import {parseSarimaPayload, SARIMA_BINDING, sarimaMonthlySql, validateSarimaSource, readSarimaComparison} from '../src/sarimaComparison'

const here = path.resolve(__dirname, '../../outputs/sarima_comparison_20261118')
const mode = process.argv[2]
async function main() {
  if (!['--prepare', '--apply', '--verify'].includes(mode)) throw new Error('Choose --prepare, --apply or --verify')
  const raw = readFileSync(path.join(here, 'payload.json'), 'utf8'), payload = parseSarimaPayload(raw)
  const release = await readOriginalItemizedRelease(execute)
  validateSarimaSource(payload, release, (await execute(sarimaMonthlySql(release), {rowLimit: 2000})).rows)
  const plan = {binding: SARIMA_BINDING, dataset_id: release.dataset_id, fact_version: release.fact_delta_version,
    status: 'research_candidate_only', forecast_approved: false}
  if (mode === '--prepare') {
    writeFileSync(path.join(here, 'stage-plan.json'), JSON.stringify(plan, null, 2) + '\n')
    return console.log('Prepared candidate staging; fresh Gold routine months reconcile')
  }
  if (mode === '--apply') {
    if (JSON.stringify(JSON.parse(readFileSync(path.join(here, 'stage-plan.json'), 'utf8'))) !== JSON.stringify(plan)) throw new Error('Stage plan changed')
    const name = SARIMA_BINDING.table.split('.').pop()!
    const exists = await execute(`SHOW TABLES IN workspace.medshield_warehouse LIKE '${name}'`, {rowLimit: 5})
    if (!exists.rows.length) await execute(`CREATE TABLE ${SARIMA_BINDING.table} USING DELTA AS SELECT ${databricksLiteral(SARIMA_BINDING.payloadSha256)} AS payload_sha256, ${databricksLiteral(raw)} AS payload_json`, {rowLimit: 1})
  }
  const back = await readSarimaComparison(execute)
  const receipt = {checked_at: new Date().toISOString(), mode, ...plan, source: back.source, points: back.points.length, summary: back.summaries.retrospective}
  writeFileSync(path.join(here, mode === '--apply' ? 'stage-receipt.json' : 'stage-verification.json'), JSON.stringify(receipt, null, 2) + '\n')
  console.log(JSON.stringify(receipt, null, 2))
}
main().catch(() => {console.error('SARIMA staging failed: verify source, identity, plan and warehouse access. No active forecast pointer was changed.'); process.exitCode = 1})
