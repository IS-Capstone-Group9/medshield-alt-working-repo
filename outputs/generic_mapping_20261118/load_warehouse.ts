/**
 * Loads generic_mapping_v1.csv as workspace.medshield_warehouse.reference_generic_candidate_v1 and creates
 * vw_itemized_generic_v1 (decision-021 classified rows + generic candidate). Verifies counts and that the view equals Gold.
 * Run from backend/:  npx tsx ../outputs/generic_mapping_20261118/load_warehouse.ts
 */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const here = path.resolve(__dirname), W = 'workspace.medshield_warehouse'
const splitCsv = (line: string) => { const out: string[] = []; let cur = '', q = false
  for (let i = 0; i < line.length; i++) { const c = line[i]
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++ } else if (c === '"') q = false; else cur += c }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = '' } else cur += c }
  out.push(cur); return out }
const s = (v: string) => `'${v.replace(/'/g, "''")}'`
;(async () => {
  const [head, ...lines] = readFileSync(path.join(here, 'generic_mapping_v1.csv'), 'utf8').trim().split(/\r?\n/), cols = splitCsv(head)
  const rows = lines.map(splitCsv); if (rows.some(r => r.length !== cols.length)) throw new Error('Bad CSV row')
  const T = `${W}.reference_generic_candidate_v1`
  await ex(`CREATE OR REPLACE TABLE ${T} (product_label STRING NOT NULL, reporting_category STRING, generic_name STRING, generic_key STRING, generic_evidence STRING, eligible_net_lines INT)
    COMMENT 'Candidate generic names per recorded product label from the Sales Catalog Review 2017-2026 (PH FDA, secondary registry and catalog matches; not client-confirmed; units not verified).'`, {rowLimit: 1})
  for (let i = 0; i < rows.length; i += 500) await ex(`INSERT INTO ${T} VALUES ${rows.slice(i, i + 500).map(r => `(${s(r[0])}, ${s(r[1])}, ${r[2] ? s(r[2]) : 'NULL'}, ${r[3] ? s(r[3]) : 'NULL'}, ${s(r[4])}, ${Number(r[5])})`).join(', ')}`, {rowLimit: 1})
  await ex(`CREATE OR REPLACE VIEW ${W}.vw_itemized_generic_v1 COMMENT 'Classified itemized Gold v0 rows (decision 021) with candidate generic name (reference_generic_candidate_v1).' AS
    SELECT v.*, g.generic_name, g.generic_key, g.generic_evidence FROM ${W}.vw_itemized_area_classified_v1 v LEFT JOIN ${T} g ON g.product_label = v.normalized_product`, {rowLimit: 1})
  const c = (await ex(`SELECT (SELECT CAST(COUNT(*) AS STRING) FROM ${T}) n, (SELECT CAST(COUNT(DISTINCT product_label) AS STRING) FROM ${T}) d,
    (SELECT CAST(COUNT(*) AS STRING) FROM ${W}.vw_itemized_generic_v1) vn, (SELECT CAST(COUNT(*) AS STRING) FROM ${W}.vw_itemized_area_classified_v1) cn,
    (SELECT CAST(SUM(net_sales) AS STRING) FROM ${W}.vw_itemized_generic_v1 WHERE is_net_sales_technically_eligible) vs,
    (SELECT CAST(ROUND(100 * SUM(CASE WHEN generic_key IS NOT NULL THEN net_sales END) / SUM(net_sales), 1) AS STRING) FROM ${W}.vw_itemized_generic_v1 WHERE is_net_sales_technically_eligible) gp`, {rowLimit: 1})).rows[0]
  const pass = Number(c.n) === rows.length && c.n === c.d && c.vn === c.cn && Math.round(Number(c.vs) * 100) === 63801535153
  const receipt = {loaded_at: new Date().toISOString(), table_rows: Number(c.n), unique_labels: Number(c.d), view_rows: Number(c.vn), view_eligible_net: Number(c.vs), net_share_with_generic_pct: Number(c.gp), pass}
  writeFileSync(path.join(here, 'warehouse_receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(receipt)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
