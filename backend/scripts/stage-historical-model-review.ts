/** Immutable research candidate only; never changes a source fact, serving pointer or model. */
import 'dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as execute} from '../src/databricks'
import {databricksLiteral} from '../src/databricksLiteral'
import {readOriginalItemizedRelease} from '../src/originalItemizedSource'
import {researchOutcomeControlsSql, validateResearchGold} from '../src/researchOutcomes'
import {HISTORICAL_REVIEW_BINDING as binding, parseHistoricalReview, readHistoricalModelReview} from '../src/historicalModelReview'

async function main() {
  const here = path.resolve(__dirname, '../../outputs/historical_model_closeout_20261119_7a5ab6d6'), mode = process.argv[2]
  if (!['--prepare', '--apply', '--verify'].includes(mode)) throw new Error('Choose prepare, apply or verify')
  const raw = readFileSync(path.join(here, 'payload.json'), 'utf8'), p = parseHistoricalReview(raw)
  const release = await readOriginalItemizedRelease(execute)
  validateResearchGold(p, release, (await execute(researchOutcomeControlsSql(release), {rowLimit: 2000})).rows)
  const plan = {binding, dataset_id: release.dataset_id, fact_version: release.fact_delta_version, methods: p.methods.length, misses: p.diagnosis.misses.length, activation_allowed: false}
  if (mode === '--prepare') {
    writeFileSync(path.join(here, 'stage-plan.json'), JSON.stringify(plan, null, 2) + '\n')
    return console.log('Prepared historical review; 107 Gold monthly controls reconcile')
  }
  if (mode === '--apply') {
    if (JSON.stringify(JSON.parse(readFileSync(path.join(here, 'stage-plan.json'), 'utf8'))) !== JSON.stringify(plan)) throw new Error('Plan mismatch')
    const name = binding.table.split('.').pop()!
    if (!(await execute(`SHOW TABLES IN workspace.medshield_warehouse LIKE '${name}'`, {rowLimit: 5})).rows.length) {
      await execute(`CREATE TABLE ${binding.table} USING DELTA AS SELECT ${databricksLiteral(binding.sha256)} AS payload_sha256, ${databricksLiteral(raw)} AS payload_json`, {rowLimit: 1})
    }
  }
  const checked = await readHistoricalModelReview(execute)
  const receipt = {checked_at: new Date().toISOString(), mode, ...plan, current_gold_reconciled: checked.binding.current_gold_reconciled}
  writeFileSync(path.join(here, mode === '--apply' ? 'stage-receipt.json' : 'stage-verification.json'), JSON.stringify(receipt, null, 2) + '\n')
  console.log(JSON.stringify(receipt))
}
main().catch(() => {console.error('Historical research candidate unavailable or inconsistent; no activation or substitute evidence.'); process.exitCode = 1})
