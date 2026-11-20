/** MedShield monthly sales by buyer type, split into large documents (month x DR >= PHP 500,000) and routine; pinned Gold v0 + area v2. Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
const G = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'
;(async () => {
  const r = await ex(`WITH d AS (SELECT DATE_FORMAT(f.date_delivered, 'yyyy-MM') AS period, COALESCE(c.buyer_type, 'unresolved') AS buyer, f.dr_number, f.net_sales,
      SUM(f.net_sales) OVER (PARTITION BY DATE_TRUNC('MONTH', f.date_delivered), f.dr_number) AS doc_net
    FROM ${G} f LEFT JOIN workspace.medshield_warehouse.reference_area_classification_v2 c ON c.area_label = f.area WHERE f.is_net_sales_technically_eligible)
    SELECT period, buyer, CAST(SUM(CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN net_sales ELSE 0 END) AS STRING) AS large_php,
      CAST(SUM(CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN 0 ELSE net_sales END) AS STRING) AS routine_php,
      CAST(COUNT(DISTINCT CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN dr_number END) AS STRING) AS large_docs
    FROM d WHERE period BETWEEN '2023-01' AND '2026-09' GROUP BY 1, 2 ORDER BY 1, 2`, {rowLimit: 2000})
  const head = ['period', 'buyer', 'large_php', 'routine_php', 'large_docs']
  writeFileSync(path.join(__dirname, 'medshield_monthly_by_buyer.csv'), [head.join(','), ...r.rows.map(x => head.map(h => x[h]).join(','))].join('\n') + '\n'); console.log('rows', r.rows.length)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
