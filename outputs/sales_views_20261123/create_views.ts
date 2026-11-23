/**
 * Clearly named sales views over the pinned objects (23 Nov 2026; Adrian approved option 3).
 * Creates views only: no data is copied and the pinned Gold tables are not altered. (The gateway would accept a
 * metadata-only comment, but leaving the pinned tables untouched keeps their recorded history exactly as reviewed.)
 * Verifies each view against its source: same rows and same eligible net sales.
 * Run from backend/:  npx tsx ../outputs/sales_views_20261123/create_views.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
import {ITEMIZED_PREVIEW_BINDING} from '../../backend/src/itemizedPreviewBinding'

const W = 'workspace.medshield_warehouse'
const q = (name: string) => name.split('.').map(part => '`' + part + '`').join('.')
const NOTE = 'Recorded sales Jan 2017-Sep 2026, approved as dashboard sales data (decision 030). NDA contract lines and lines without a product are excluded at source (decisions 026, 029).'
const views = [
  {name: `${W}.sales_v1`, source: `${q(ITEMIZED_PREVIEW_BINDING.itemizedTable)} VERSION AS OF 0`, comment: `${NOTE} View over pinned Gold v0.`},
  {name: `${W}.sales_area_v1`, source: `${W}.vw_itemized_area_classified_v2`, comment: `${NOTE} With area classification v2 (decisions 021-022).`},
  {name: `${W}.sales_generic_v1`, source: `${W}.vw_itemized_generic_v2`, comment: `${NOTE} With catalog v2 generic, ATC and estimated billing unit (decision 028; not client-verified).`},
]
const profile = async (from: string) => (await ex(`SELECT CAST(COUNT(*) AS STRING) n,
  CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS STRING) net FROM ${from}`, {rowLimit: 1})).rows[0]

;(async () => {
  const before = (await ex(`DESCRIBE HISTORY ${q(ITEMIZED_PREVIEW_BINDING.itemizedTable)} LIMIT 1`, {rowLimit: 1})).rows[0]
  const results = []
  for (const v of views) {
    await ex(`CREATE OR REPLACE VIEW ${v.name} COMMENT '${v.comment.replace(/'/g, "\\'")}' AS SELECT * FROM ${v.source}`, {rowLimit: 1})
    const [a, b] = await Promise.all([profile(v.name), profile(v.source)])
    results.push({view: v.name, source: v.source, rows: Number(a.n), eligible_net: a.net, matches_source: a.n === b.n && a.net === b.net})
  }
  const after = (await ex(`DESCRIBE HISTORY ${q(ITEMIZED_PREVIEW_BINDING.itemizedTable)} LIMIT 1`, {rowLimit: 1})).rows[0]
  const receipt = {created_at: new Date().toISOString(), views: results,
    pinned_table_version_before: before.version, pinned_table_version_after: after.version,
    pass: results.every(r => r.matches_source) && results[0].rows === 40171 && before.version === after.version}
  writeFileSync(path.join(__dirname, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(receipt)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
