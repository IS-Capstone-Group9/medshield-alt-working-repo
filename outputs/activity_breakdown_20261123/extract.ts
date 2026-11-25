/** Extract monthly cells for the activity breakdown study. Read-only. Run from backend/: npx tsx ../outputs/activity_breakdown_20261123/extract.ts */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const V = 'workspace.medshield_warehouse.sales_area_v1'
const base = `WITH d AS (SELECT DATE_FORMAT(month_start,'yyyy-MM') m, dr_number, buyer_type, area_label, normalized_product, net_sales,
    gross_margin_amount, is_gross_margin_technically_eligible gm_ok,
    SUM(net_sales) OVER (PARTITION BY month_start, dr_number) doc_net
  FROM ${V} WHERE is_net_sales_technically_eligible AND month_start >= DATE'2020-01-01' AND month_start < DATE'2026-10-01')`
const q = async (sql: string) => (await ex(sql, {rowLimit: 5000})).rows as Record<string, string>[]
const csv = (file: string, rows: Record<string, string>[]) => {
  const cols = Object.keys(rows[0]); writeFileSync(path.join(__dirname, file), [cols.join(','), ...rows.map(r => cols.map(c => r[c] ?? '').join(','))].join('\n') + '\n')
}
;(async () => {
  const large = `(dr_number IS NOT NULL AND doc_net >= 500000)`
  csv('company_monthly.csv', await q(`${base} SELECT m, CAST(COUNT(*) AS STRING) lines, CAST(COUNT(DISTINCT dr_number) AS STRING) receipts,
    CAST(COUNT(DISTINCT normalized_product) AS STRING) products, CAST(SUM(net_sales) AS STRING) net,
    CAST(SUM(CASE WHEN gm_ok THEN gross_margin_amount END) AS STRING) gm, CAST(SUM(CASE WHEN gm_ok THEN net_sales END) AS STRING) gm_rev
    FROM d GROUP BY m ORDER BY m`))
  csv('buyer_monthly.csv', await q(`${base} SELECT m, buyer_type grp,
    CAST(COUNT(DISTINCT CASE WHEN NOT ${large} THEN dr_number END) AS STRING) routine_receipts,
    CAST(COUNT(DISTINCT CASE WHEN ${large} THEN dr_number END) AS STRING) large_receipts
    FROM d GROUP BY m, buyer_type ORDER BY m, grp`))
  csv('area_monthly.csv', await q(`${base} SELECT m, area_label grp,
    CAST(COUNT(DISTINCT CASE WHEN NOT ${large} THEN dr_number END) AS STRING) routine_receipts
    FROM d GROUP BY m, area_label ORDER BY m, grp`))
  const [t] = await q(`${base} SELECT CAST(COUNT(*) AS STRING) n, CAST(SUM(net_sales) AS STRING) net FROM d`)
  writeFileSync(path.join(__dirname, 'extract_receipt.json'), JSON.stringify({extracted_at: new Date().toISOString(), view: V, window: '2020-01..2026-09', ...t}, null, 2) + '\n')
  console.log('extracted', t)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
