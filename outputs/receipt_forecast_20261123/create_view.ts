/**
 * Monthly routine activity view for the receipt forecast (decision 031). View only: no data copied, pinned tables untouched.
 * Routine = delivery receipts whose month total is under PHP 500,000 (same flag as the studies). Verifies the view
 * reproduces ../count_target_20261123/monthly_counts.csv in every month.
 * Run from backend/:  npx tsx ../outputs/receipt_forecast_20261123/create_view.ts
 */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const VIEW = 'workspace.medshield_warehouse.sales_routine_activity_v1'
const COMMENT = 'Monthly routine activity (receipts under PHP 500,000 in the month) from the approved sales view (decision 030): lines, distinct delivery receipts, net PHP. Input to the receipt forecast (decision 031). Planning figures, not approved forecasts.'

;(async () => {
  await ex(`CREATE OR REPLACE VIEW ${VIEW} COMMENT '${COMMENT.replace(/'/g, "\\'")}' AS
    WITH d AS (SELECT month_start, dr_number, net_sales,
        SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net
        FROM workspace.medshield_warehouse.sales_area_v1 WHERE is_net_sales_technically_eligible),
      r AS (SELECT * FROM d WHERE NOT (dr_number IS NOT NULL AND doc_net >= 500000))
    SELECT month_start, COUNT(*) AS routine_lines, COUNT(DISTINCT dr_number) AS routine_receipts,
      SUM(net_sales) AS routine_php FROM r GROUP BY month_start`, {rowLimit: 1})
  const rows = (await ex(`SELECT DATE_FORMAT(month_start,'yyyy-MM') period, CAST(routine_lines AS STRING) l,
    CAST(routine_receipts AS STRING) r, CAST(routine_php AS STRING) p FROM ${VIEW} ORDER BY month_start`, {rowLimit: 500})).rows
  const csv = readFileSync(path.join(__dirname, '..', 'count_target_20261123', 'monthly_counts.csv'), 'utf8').trim().split('\n').slice(1)
  const want = new Map(csv.map(line => { const [m, l, r, p] = line.split(','); return [m, {l, r, p}] }))
  const mismatches = rows.filter(x => { const w = want.get(x.period); return !w || w.l !== x.l || w.r !== x.r || Number(w.p) !== Number(x.p) }).map(x => x.period)
  const receipt = {created_at: new Date().toISOString(), view: VIEW, months: rows.length, csv_months: want.size,
    mismatches, pass: mismatches.length === 0 && rows.length === want.size}
  writeFileSync(path.join(__dirname, 'view_receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(receipt)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
