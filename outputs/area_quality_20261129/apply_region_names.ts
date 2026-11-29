/** Applies databricks_updated_2/medshield_project/area_region_names_20261129.sql and checks the result. Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const W = 'workspace.medshield_warehouse'
;(async () => {
  await ex(readFileSync(path.resolve(__dirname, '../../databricks_updated_2/medshield_project/area_region_names_20261129.sql'), 'utf8').replace(/^--.*$/gm, '').trim(), {rowLimit: 1})
  const r = await ex(`SELECT region, CAST(COUNT(*) AS STRING) labels FROM ${W}.reference_area_classification_v2 GROUP BY 1 ORDER BY 1`, {rowLimit: 20})
  const u = await ex(`SELECT CAST(COUNT(*) AS STRING) n FROM ${W}.vw_itemized_area_classified_v2 WHERE standard_label IS NULL`, {rowLimit: 1})
  console.log(JSON.stringify({regions: r.rows, unmapped_rows: Number(u.rows[0].n)}))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
