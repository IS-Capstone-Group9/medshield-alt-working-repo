/** Applies databricks_updated_2/medshield_project/approved_unpriced_estimates_20261130.sql and verifies it. Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
const W = 'workspace.medshield_warehouse'
;(async () => {
  const sql = readFileSync(path.resolve(__dirname, '../../databricks_updated_2/medshield_project/approved_unpriced_estimates_20261130.sql'), 'utf8').replace(/^--.*$/gm, '')
  for (const st of sql.split('\n;;').map(s => s.trim()).filter(Boolean)) await ex(st, {rowLimit: 1, timeoutMs: 120000})
  const a = (await ex(`SELECT CAST(COUNT(*) AS STRING) n, CAST(COUNT(DISTINCT source_record_id) AS STRING) u, CAST(SUM(estimated_net_sales) AS STRING) est,
    CAST(COUNT_IF(ratio_basis='product_ratio') AS STRING) product_ratio, CAST(COUNT_IF(ratio_basis='company_ratio') AS STRING) company_ratio, CAST(SUM(acquisition_cost) AS STRING) cost FROM ${W}.adj_unpriced_estimates_v1`, {rowLimit: 1})).rows[0]
  const v = (await ex(`SELECT CAST(COUNT(*) AS STRING) n, CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS STRING) recorded,
    CAST(SUM(CASE WHEN is_net_sales_eligible_with_estimates THEN net_sales_adjusted END) AS STRING) adjusted,
    CAST(COUNT_IF(net_sales_basis='approved_estimate') AS STRING) est_rows, CAST(COUNT_IF(net_sales_basis='missing') AS STRING) missing FROM ${W}.vw_itemized_generic_adjusted_v1`, {rowLimit: 1})).rows[0]
  const pass = a.n === a.u && Number(a.n) === Number(v.est_rows) && v.n === '40171' && Math.round(Number(v.recorded) * 100) === 63801535153
    && Math.round((Number(v.adjusted) - Number(v.recorded) - Number(a.est)) * 100) === 0
  const receipt = {applied_at: new Date().toISOString(), estimates: a, view: v, pass}
  writeFileSync(path.join(__dirname, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(JSON.stringify(receipt, null, 1))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
