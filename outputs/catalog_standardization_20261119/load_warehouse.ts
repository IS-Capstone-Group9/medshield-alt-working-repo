/**
 * Loads catalog_standardized_v2.csv as workspace.medshield_warehouse.reference_generic_v2 and creates vw_itemized_generic_v2
 * (area classification v2 rows + standardized generic, ATC and price-estimated billed unit). Verifies view = Gold total.
 * Quotes are backslash-escaped (inline VALUES cannot evaluate the hex helper): Spark reads 'a''b' as 'ab', which dropped the apostrophe from 200 labels
 * (e.g. 30'S) in loads before 20 Nov 2026 14:30, so those labels did not join. Run from backend/:  npx tsx ../outputs/catalog_standardization_20261119/load_warehouse.ts
 */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from '../../backend/src/originalItemizedSource'

const here = path.resolve(__dirname), W = 'workspace.medshield_warehouse'
const splitCsv = (line: string) => { const out: string[] = []; let cur = '', q = false
  for (let i = 0; i < line.length; i++) { const c = line[i]
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++ } else if (c === '"') q = false; else cur += c }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = '' } else cur += c }
  out.push(cur); return out }
const s = (v: string) => v === '' ? 'NULL' : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
;(async () => {
  const [head, ...lines] = readFileSync(path.join(here, 'catalog_standardized_v2.csv'), 'utf8').trim().split(/\r?\n/), cols = splitCsv(head)
  const rows = lines.map(splitCsv); if (rows.some(r => r.length !== cols.length)) throw new Error('Bad CSV row')
  const T = `${W}.reference_generic_v2`
  await ex(`CREATE OR REPLACE TABLE ${T} (${cols.map(c => `${c} STRING`).join(', ')})
    COMMENT 'Catalog v2 (19 Nov 2026): standardized INN, strength, form, WHO ATC, evidence tier, billed unit ESTIMATED FROM PRICE (not verified). Researched/user-reviewed, not client-confirmed.'`, {rowLimit: 1})
  for (let i = 0; i < rows.length; i += 400) await ex(`INSERT INTO ${T} VALUES ${rows.slice(i, i + 400).map(r => `(${r.map(s).join(', ')})`).join(', ')}`, {rowLimit: 1})
  await ex(`CREATE OR REPLACE VIEW ${W}.vw_itemized_generic_v2 COMMENT 'Itemized Gold v0 with area classification v2 and catalog v2 (candidates; billed unit estimated from price).' AS
    SELECT v.*, g.generic_inn, g.atc_code, g.atc_level1, g.atc_level3, g.strength_from_label, g.dosage_form_from_label, g.generic_evidence_tier,
      g.billed_unit_estimate, g.items_per_billed_unit_latest, g.confidence_latest, g.standard_product_label, g.unit_status,
      g.reporting_category AS catalog_reporting_category, g.therapeutic_group, g.product_subcategory, g.business_category, g.business_subcategory
    FROM ${W}.vw_itemized_area_classified_v2 v LEFT JOIN ${T} g ON g.product_label = v.normalized_product`, {rowLimit: 1})
  const c = (await ex(`SELECT (SELECT CAST(COUNT(*) AS STRING) FROM ${T}) n, (SELECT CAST(COUNT(DISTINCT product_label) AS STRING) FROM ${T}) d,
    (SELECT CAST(COUNT(*) AS STRING) FROM ${W}.vw_itemized_generic_v2) vn,
    (SELECT CAST(COUNT(*) AS STRING) FROM ${originalItemizedFactSql(await readOriginalItemizedRelease(ex))}) gn,
    (SELECT CAST(SUM(CASE WHEN is_net_sales_eligible THEN net_sales END) AS STRING) FROM ${originalItemizedFactSql(await readOriginalItemizedRelease(ex))}) gs,
    (SELECT CAST(SUM(net_sales) AS STRING) FROM ${W}.vw_itemized_generic_v2 WHERE is_net_sales_technically_eligible) vs,
    (SELECT CAST(ROUND(100 * SUM(CASE WHEN generic_inn IS NOT NULL THEN net_sales END) / SUM(net_sales), 1) AS STRING) FROM ${W}.vw_itemized_generic_v2 WHERE is_net_sales_technically_eligible) gp,
    (SELECT CAST(SUM(CASE WHEN INSTR(product_label, CHAR(39)) > 0 THEN 1 ELSE 0 END) AS STRING) FROM ${T}) apos,
    (SELECT CAST(ROUND(100 * SUM(CASE WHEN atc_code IS NOT NULL THEN net_sales END) / SUM(net_sales), 1) AS STRING) FROM ${W}.vw_itemized_generic_v2 WHERE is_net_sales_technically_eligible) ap`, {rowLimit: 1})).rows[0]
  const pass = Number(c.n) === rows.length && c.n === c.d && c.vn === c.gn && Math.round(Number(c.vs) * 100) === Math.round(Number(c.gs) * 100) /* view equals live Gold (decision 054) */
    && Number(c.apos) === rows.filter(r => r[0].includes("'")).length
  const receipt = {loaded_at: new Date().toISOString(), table_rows: Number(c.n), unique_labels: Number(c.d), labels_with_apostrophe: Number(c.apos),view_rows: Number(c.vn), view_eligible_net: Number(c.vs),
    net_share_with_generic_pct: Number(c.gp), net_share_with_atc_pct: Number(c.ap), pass}
  writeFileSync(path.join(here, 'warehouse_receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(receipt)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
