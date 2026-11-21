/** Read-only, aggregate Gold capture and scoped advance-order metadata discovery. */
import 'dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as execute} from '../src/databricks'
import {readOriginalItemizedRelease} from '../src/originalItemizedSource'
import {routineSalesMonthlySql} from '../src/routineSalesHistory'
import {buildSeasonalNaiveComparison} from '../src/seasonalNaiveComparison'

async function main() {
  const here = path.resolve(__dirname, '../../outputs/theta_challenger_20261118')
  const release = await readOriginalItemizedRelease(execute)
  const query = routineSalesMonthlySql(release), monthly = await execute(query, {rowLimit: 2000})
  const comparison = buildSeasonalNaiveComparison(release, monthly.rows)
  if (monthly.rows.at(-1)?.period !== '2026-09') throw new Error('Source calendar changed; review scope before fitting')
  const metadata: {scope: string; status: string; candidates: unknown[]; limitation: string} = {
    scope: 'workspace.medshield_warehouse table names and matching table schemas only', status: 'checked', candidates: [],
    limitation: 'Metadata discovery cannot establish archive contents, source completeness, permitted use or historical issue-time availability.'}
  try {
    const list = await execute('SHOW TABLES IN workspace.medshield_warehouse', {rowLimit: 2000})
    const names = list.rows.map(r => r.tableName ?? r.table_name).filter((n): n is string => typeof n === 'string' && /^[a-zA-Z0-9_]+$/.test(n) && /order|tender|backlog|pipeline|award|advance|contract/i.test(n))
    for (const name of names.slice(0, 30)) {
      const schema = await execute(`DESCRIBE TABLE workspace.medshield_warehouse.${name}`, {rowLimit: 200})
      metadata.candidates.push({table: `workspace.medshield_warehouse.${name}`, columns: schema.rows.map(r => r.col_name).filter(n => n && !n.startsWith('#'))})
    }
    if (names.length > 30) metadata.status = 'partial_first_30_matches'
  } catch {metadata.status = 'metadata_unavailable'}
  const value = {captured_at: new Date().toISOString(), source: comparison.source, query, rows: monthly.rows,
    policy: comparison.policy, history: comparison.history, reference_points: comparison.points,
    order_metadata: metadata, scope: comparison.policy.target, forecast_approved: false}
  writeFileSync(path.join(here, 'capture.json'), JSON.stringify(value, null, 2) + '\n', {flag: 'wx'})
  console.log(JSON.stringify({monthly_controls: monthly.rows.length, latest: monthly.rows.at(-1)?.period,
    source: comparison.source, order_metadata_status: metadata.status, matching_tables: metadata.candidates.length}))
}
main().catch(() => {console.error('Theta input capture failed; no substitute source or overwritten capture.'); process.exitCode = 1})
