/** Per label x year x buyer type: eligible net, quantity, and net/cost on rows with valid cost (pinned Gold v0 + area v2). Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
const G = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'
;(async () => {
  const r = await ex(`SELECT f.normalized_product label, CAST(YEAR(f.date_delivered) AS STRING) year, CAST(MONTH(f.date_delivered) AS STRING) month, COALESCE(c.buyer_type, 'unresolved') buyer,
      CAST(SUM(CASE WHEN f.is_net_sales_technically_eligible THEN f.net_sales ELSE 0 END) AS STRING) net,
      CAST(SUM(CASE WHEN f.is_net_sales_technically_eligible THEN COALESCE(f.recorded_quantity, 0) ELSE 0 END) AS STRING) qty,
      CAST(SUM(CASE WHEN f.is_gross_margin_technically_eligible THEN f.net_sales ELSE 0 END) AS STRING) net_with_cost,
      CAST(SUM(CASE WHEN f.is_gross_margin_technically_eligible THEN f.acquisition_cost ELSE 0 END) AS STRING) cost
    FROM ${G} f LEFT JOIN workspace.medshield_warehouse.reference_area_classification_v2 c ON c.area_label = f.area GROUP BY 1, 2, 3, 4`, {rowLimit: 200000})
  const q = (v: unknown) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  const head = ['label', 'year', 'month', 'buyer', 'net', 'qty', 'net_with_cost', 'cost']
  writeFileSync(path.join(__dirname, 'cells.csv'), [head, ...r.rows.map(x => head.map(h => q(x[h])))].map(a => a.join(',')).join('\n') + '\n'); console.log('rows', r.rows.length)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
