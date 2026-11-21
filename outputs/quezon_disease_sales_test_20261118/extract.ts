/**
 * Frozen input for the Quezon disease -> sales test: monthly eligible net PHP for Quezon Province (decision 021
 * classification, workspace.medshield_warehouse.vw_itemized_area_classified_v1) by therapeutic category (hash-pinned
 * family and category mappings, via workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0), split into routine
 * and big-order lines (delivery document >= PHP 500,000 in the month). Run from backend/:
 *   npx tsx ../outputs/quezon_disease_sales_test_20261118/extract.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const here = path.resolve(__dirname)
;(async () => {
  const sql = `WITH c AS (SELECT v.source_record_id, v.province, v.month_start, v.dr_number, v.net_sales, e.therapeutic_category,
        SUM(v.net_sales) OVER (PARTITION BY v.month_start, v.dr_number) AS doc_net
      FROM workspace.medshield_warehouse.vw_itemized_area_classified_v1 v
      JOIN workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0 e ON e.source_record_id = v.source_record_id
      WHERE v.is_net_sales_technically_eligible)
    SELECT DATE_FORMAT(month_start,'yyyy-MM') AS month, COALESCE(province,'UNRESOLVED') AS province, therapeutic_category AS category,
      CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN 1 ELSE 0 END AS large, CAST(SUM(net_sales) AS STRING) AS net_php, CAST(COUNT(*) AS STRING) AS lines
    FROM c GROUP BY 1, 2, 3, 4 ORDER BY 1, 2, 3, 4`
  const rows = (await ex(sql, {rowLimit: 100000})).rows
  const text = ['month,province,category,large,net_php,lines', ...rows.map(r => [r.month, r.province, r.category, r.large, r.net_php, r.lines].join(','))].join('\n') + '\n'
  writeFileSync(path.join(here, 'sales.csv'), text)
  const total = rows.reduce((n, r) => n + Number(r.net_php), 0), quezon = rows.filter(r => r.province === 'Quezon').reduce((n, r) => n + Number(r.net_php), 0)
  const m = {rows: rows.length, total_net_php: Math.round(total * 100) / 100, quezon_net_php: Math.round(quezon * 100) / 100, sha256: createHash('sha256').update(text).digest('hex'),
    reused: '../rain_disease_test_20261118 doh_cases.csv, population.csv; ../climate_disease_test_20261118 nasa_power.csv (committed)', extracted_at: new Date().toISOString()}
  writeFileSync(path.join(here, 'input_manifest.json'), JSON.stringify(m, null, 2) + '\n'); console.log(m)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
