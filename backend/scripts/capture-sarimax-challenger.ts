/** Read-only aggregate Gold input; never overwrite earlier experiment evidence. */
import 'dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as execute} from '../src/databricks'
import {readOriginalItemizedRelease} from '../src/originalItemizedSource'
import {routineSalesMonthlySql} from '../src/routineSalesHistory'
import {buildSeasonalNaiveComparison} from '../src/seasonalNaiveComparison'

async function main() {
  const release = await readOriginalItemizedRelease(execute), query = routineSalesMonthlySql(release)
  const rows = (await execute(query, {rowLimit: 2000})).rows
  if (rows.at(-1)?.period !== '2026-09') throw new Error('Review changed source calendar before fitting')
  const comparison = buildSeasonalNaiveComparison(release, rows)
  const value = {captured_at: new Date().toISOString(), source: comparison.source, query, rows,
    policy: comparison.policy, history: comparison.history, reference_points: comparison.points,
    scope: comparison.policy.target, forecast_approved: false}
  writeFileSync(path.resolve(__dirname, '../../outputs/sarimax_challenger_20261118/capture.json'), JSON.stringify(value, null, 2) + '\n', {flag: 'wx'})
  console.log(JSON.stringify({months: rows.length, latest: rows.at(-1)?.period, source: value.source}))
}
main().catch(() => {console.error('SARIMAX Gold capture failed; no fallback or overwritten input.'); process.exitCode = 1})
