/** Adds the product-mix location ESTIMATE to reference_area_classification_v2 as separate columns (confirmed province untouched). Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
const T = 'workspace.medshield_warehouse.reference_area_classification_v2'
const est = JSON.parse(readFileSync(path.join(__dirname, 'estimate.json'), 'utf8')) as Record<string, {estimated_province: string; strength: string; share_of_value_pct: number}>
;(async () => {
  const cols = (await ex(`DESCRIBE ${T}`, {rowLimit: 100})).rows.map(r => r.col_name)
  if (!cols.includes('estimated_province')) await ex(`ALTER TABLE ${T} ADD COLUMNS (estimated_province STRING, estimate_basis STRING)`, {rowLimit: 1})
  for (const [label, e] of Object.entries(est)) {
    const basis = `Estimated 2026-11-20 from product-mix similarity (${e.strength} evidence; ${e.share_of_value_pct}% of value most similar to ${e.estimated_province}); not a confirmed delivery place`
    await ex(`UPDATE ${T} SET estimated_province = '${e.estimated_province}', estimate_basis = '${basis.replace(/'/g, "''")}' WHERE area_label = '${label}'`, {rowLimit: 1})
  }
  const r = await ex(`SELECT area_label, province, estimated_province FROM ${T} WHERE estimated_province IS NOT NULL ORDER BY 1`, {rowLimit: 20}); console.table(r.rows)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
