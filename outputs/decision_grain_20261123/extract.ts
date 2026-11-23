/**
 * Decision-grain study input (23 Nov 2026). Monthly net sales by product, region and buyer type from the
 * approved sales view (decision 030), with the same large-order flag as forecast_second_chance_20261118:
 * a delivery receipt whose month total is >= PHP 500,000. Eligible net sales only. No scoring happens here.
 * Run from backend/:  npx tsx ../outputs/decision_grain_20261123/extract.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const cell = (v: unknown) => { const t = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t }
;(async () => {
  const sql = `WITH d AS (SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, normalized_product, dr_number, net_sales,
      COALESCE(region,'Unassigned') AS region, COALESCE(buyer_type,'unassigned') AS buyer_type,
      SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net
      FROM workspace.medshield_warehouse.sales_area_v1 WHERE is_net_sales_technically_eligible)
    SELECT period, normalized_product, region, buyer_type, CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN 1 ELSE 0 END AS large,
      CAST(SUM(net_sales) AS STRING) AS net_php FROM d GROUP BY 1, 2, 3, 4, 5`
  const rows = (await ex(sql, {rowLimit: 400000})).rows
  const csv = ['period,normalized_product,region,buyer_type,large,net_php',
    ...rows.map(r => [r.period, r.normalized_product, r.region, r.buyer_type, r.large, r.net_php].map(cell).join(','))].join('\n') + '\n'
  writeFileSync(path.join(__dirname, 'cells_grain.csv'), csv)
  console.log({rows: rows.length})
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
