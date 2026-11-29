/** Applies databricks_updated_2/medshield_project/area_names_20261129.sql and checks every label has a proper-case name. Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const W = 'workspace.medshield_warehouse'
;(async () => {
  const sql = readFileSync(path.resolve(__dirname, '../../databricks_updated_2/medshield_project/area_names_20261129.sql'), 'utf8').replace(/^--.*$/gm, '')
  for (const st of sql.split(';;').map(s => s.trim()).filter(Boolean)) {
    try { await ex(st, {rowLimit: 1}) } catch (e: any) { if (!/already exists|FIELDS_ALREADY_EXISTS|COLUMN_ALREADY_EXISTS/i.test(e.message)) throw e }
  }
  const r = await ex(`SELECT area_label, area_name, province FROM ${W}.reference_area_classification_v2 ORDER BY area_label`, {rowLimit: 50})
  const bad = r.rows.filter(x => !x.area_name || x.area_name === String(x.area_label).toUpperCase())
  const v = await ex(`SELECT CAST(COUNT(*) AS STRING) n, CAST(SUM(CASE WHEN area_name IS NULL THEN 1 ELSE 0 END) AS STRING) missing,
    CAST(ROUND(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END), 2) AS STRING) net FROM ${W}.vw_itemized_area_classified_v2`, {rowLimit: 1})
  console.log(JSON.stringify({labels: r.rows, all_capitals_or_missing: bad.length, view: v.rows[0], pass: bad.length === 0 && v.rows[0].missing === '0'}))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
