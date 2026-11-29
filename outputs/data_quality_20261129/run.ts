/**
 * Builds workspace.medshield_warehouse.data_quality_checks_v1 from
 * databricks_updated_2/medshield_project/data_quality_checks_20261129.sql and writes results.json.
 * Run from backend/:  npx tsx ../outputs/data_quality_20261129/run.ts
 */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const here = path.resolve(__dirname), T = 'workspace.medshield_warehouse.data_quality_checks_v1'
;(async () => {
  const sql = readFileSync(path.resolve(here, '../../databricks_updated_2/medshield_project/data_quality_checks_20261129.sql'), 'utf8').replace(/^--.*$/gm, '').trim()
  await ex(sql, {rowLimit: 1, timeoutMs: 180000})
  const r = await ex(`SELECT check_id, dimension, description, CAST(records AS STRING) records, CAST(net_php AS STRING) net_php,
    CAST(share_of_abs_net_pct AS STRING) share_pct, CAST(share_of_rows_pct AS STRING) row_pct, CAST(threshold_pct AS STRING) threshold_pct, status, note,
    CAST(gold_rows AS STRING) gold_rows, dataset_id FROM ${T} ORDER BY CASE WHEN check_id LIKE 'C%' THEN 0 ELSE 1 END, check_id`, {rowLimit: 200})
  const rows = r.rows
  const summary = {built_at: new Date().toISOString(), table: T, gold_rows: Number(rows[0]?.gold_rows), dataset_id: rows[0]?.dataset_id,
    checks: rows.filter(x => String(x.check_id).startsWith('C')).length, rule_codes: rows.filter(x => String(x.check_id).startsWith('R:')).length,
    by_status: rows.reduce<Record<string, number>>((m, x) => { m[String(x.status)] = (m[String(x.status)] ?? 0) + 1; return m }, {}), rows}
  writeFileSync(path.join(here, 'results.json'), JSON.stringify(summary, null, 2) + '\n')
  for (const x of rows.filter(x => String(x.check_id).startsWith('C')))
    console.log(`${x.check_id} ${String(x.status).padEnd(4)} ${String(x.records).padStart(6)} rows ${String(x.share_pct ?? '').padStart(8)}% value ${String(x.row_pct ?? '').padStart(7)}% rows  ${x.description}${x.check_id === 'C15' ? ' — ' + x.note : ''}`)
  console.log(JSON.stringify({gold_rows: summary.gold_rows, by_status: summary.by_status, rule_codes: summary.rule_codes}))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
