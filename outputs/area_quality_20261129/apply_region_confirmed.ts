/** Applies databricks_updated_2/medshield_project/area_region_confirmed_20261129.sql and reports region coverage. Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const W = 'workspace.medshield_warehouse'
;(async () => {
  await ex(readFileSync(path.resolve(__dirname, '../../databricks_updated_2/medshield_project/area_region_confirmed_20261129.sql'), 'utf8').replace(/^--.*$/gm, '').trim(), {rowLimit: 1})
  const r = await ex(`SELECT area_label, area_name, province, region, geography_status FROM ${W}.reference_area_classification_v2 WHERE area_label IN ('MINDORO','BICOL')`, {rowLimit: 5})
  const c = await ex(`SELECT CAST(ROUND(100*SUM(CASE WHEN region IS NOT NULL THEN net_sales END)/SUM(net_sales),2) AS STRING) region_known,
    CAST(ROUND(100*SUM(CASE WHEN province IS NOT NULL THEN net_sales END)/SUM(net_sales),2) AS STRING) province_known,
    CAST(ROUND(SUM(net_sales),2) AS STRING) net FROM ${W}.vw_itemized_area_classified_v2 WHERE is_net_sales_technically_eligible`, {rowLimit: 1})
  console.log(JSON.stringify({labels: r.rows, coverage: c.rows[0]}))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
