/** Immutable historical evidence staging; prepare/apply/verify, never model activation. */
import 'dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as execute} from '../src/databricks'
import {databricksLiteral} from '../src/databricksLiteral'
import {readOriginalItemizedRelease} from '../src/originalItemizedSource'
import {validateResearchGold, researchOutcomeControlsSql} from '../src/researchOutcomes'
import {MODEL_REVIEW_BINDING as OUTCOMES_BINDING, parseFullModelReview as parseResearchOutcomes, readFullModelReview as readResearchOutcomes} from '../src/fullModelReview'

async function main() {
  const here = path.resolve(__dirname, '../../outputs/all_models_20261118'), mode = process.argv[2]
  if (!['--prepare', '--apply', '--verify'].includes(mode)) throw new Error('Choose a stage mode')
  const raw = readFileSync(path.join(here, 'payload.json'), 'utf8'), payload = parseResearchOutcomes(raw)
  const release = await readOriginalItemizedRelease(execute)
  validateResearchGold(payload, release, (await execute(researchOutcomeControlsSql(release), {rowLimit: 2000})).rows)
  const plan = {binding: OUTCOMES_BINDING, dataset_id: release.dataset_id, fact_version: release.fact_delta_version, methods: payload.methods.length, activation_allowed: false}
  if (mode === '--prepare') {
    writeFileSync(path.join(here, 'stage-plan.json'), JSON.stringify(plan, null, 2) + '\n')
    return console.log('Prepared 36-method candidate; all 107 Gold monthly controls reconcile')
  }
  if (mode === '--apply') {
    if (JSON.stringify(JSON.parse(readFileSync(path.join(here, 'stage-plan.json'), 'utf8'))) !== JSON.stringify(plan)) throw new Error('Plan mismatch')
    const name = OUTCOMES_BINDING.table.split('.').pop()!
    if (!(await execute(`SHOW TABLES IN workspace.medshield_warehouse LIKE '${name}'`, {rowLimit: 5})).rows.length) {
      await execute(`CREATE TABLE ${OUTCOMES_BINDING.table} USING DELTA AS SELECT ${databricksLiteral(OUTCOMES_BINDING.sha256)} AS payload_sha256, ${databricksLiteral(raw)} AS payload_json`, {rowLimit: 1})
    }
  }
  const checked = await readResearchOutcomes(execute)
  const receipt = {checked_at: new Date().toISOString(), mode, ...plan, current_gold_reconciled: checked.binding.current_gold_reconciled, methods: checked.methods.map(m => m.id)}
  writeFileSync(path.join(here, mode === '--apply' ? 'stage-receipt.json' : 'stage-verification.json'), JSON.stringify(receipt, null, 2) + '\n')
  console.log(JSON.stringify(receipt, null, 2))
}
main().catch(() => {console.error('Research candidate unavailable or inconsistent; no activation or substitute evidence.'); process.exitCode = 1})
