/**
 * Count-target study input (23 Nov 2026). Monthly ROUTINE activity from the approved sales view (decision 030):
 * eligible lines, distinct delivery receipts and net PHP, routine = receipts whose month total is under PHP 500,000
 * (same flag as forecast_second_chance_20261118). Lines without a receipt number count as lines, not receipts.
 * No scoring happens here. Run from backend/:  npx tsx ../outputs/count_target_20261123/extract.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

;(async () => {
  const sql = `WITH d AS (SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, dr_number, net_sales,
      SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net
      FROM workspace.medshield_warehouse.sales_area_v1 WHERE is_net_sales_technically_eligible),
    r AS (SELECT * FROM d WHERE NOT (dr_number IS NOT NULL AND doc_net >= 500000))
    SELECT period, CAST(COUNT(*) AS STRING) AS routine_lines, CAST(COUNT(DISTINCT dr_number) AS STRING) AS routine_receipts,
      CAST(SUM(net_sales) AS STRING) AS routine_php FROM r GROUP BY period ORDER BY period`
  const rows = (await ex(sql, {rowLimit: 500})).rows
  writeFileSync(path.join(__dirname, 'monthly_counts.csv'), ['period,routine_lines,routine_receipts,routine_php',
    ...rows.map(r => [r.period, r.routine_lines, r.routine_receipts, r.routine_php].join(','))].join('\n') + '\n')
  console.log({months: rows.length})
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
