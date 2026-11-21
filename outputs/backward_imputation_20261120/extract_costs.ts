/** Extracts per label and year: eligible net, and net and cost on margin-eligible rows (pinned Gold v0 via the v2 view). Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
;(async () => {
  const r = await ex(`SELECT normalized_product label, product_category category, CAST(calendar_year AS STRING) year,
      CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales ELSE 0 END) AS STRING) net,
      CAST(SUM(CASE WHEN is_gross_margin_technically_eligible THEN net_sales ELSE 0 END) AS STRING) net_with_cost,
      CAST(SUM(CASE WHEN is_gross_margin_technically_eligible THEN acquisition_cost ELSE 0 END) AS STRING) cost
    FROM workspace.medshield_warehouse.vw_itemized_generic_v2 GROUP BY 1, 2, 3`, {rowLimit: 100000})
  const q = (v: unknown) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  const head = ['label', 'category', 'year', 'net', 'net_with_cost', 'cost']
  writeFileSync(path.join(__dirname, 'costs_by_label_year.csv'), [head, ...r.rows.map(x => head.map(h => q(x[h])))].map(a => a.join(',')).join('\n') + '\n'); console.log('rows', r.rows.length)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
