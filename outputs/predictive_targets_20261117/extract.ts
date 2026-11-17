/**
 * Frozen input for predictive targets P5/P6: monthly net sales per source label, split into routine and big-order
 * lines (a line is big-order when its delivery document totals ₱500,000 or more in that month), from pinned itemized
 * Gold v0 with the gateway's eligibility; plus the hash-pinned family and therapeutic-category mappings.
 * Run from backend/:  npx tsx ../outputs/predictive_targets_20261117/extract.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from '../../backend/src/originalItemizedSource'
import {FAMILY_BINDING} from '../../backend/src/familyAbcXyz'
import {CATEGORY_BINDING} from '../../backend/src/demandProfile'

const here = path.resolve(__dirname)
;(async () => {
  const release = await readOriginalItemizedRelease(ex)
  const f = `(SELECT * FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible)`
  const sql = `WITH d AS (SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, normalized_product, dr_number, net_sales,
      SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net FROM ${f})
    SELECT period, normalized_product, CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN 1 ELSE 0 END AS large,
      CAST(SUM(net_sales) AS STRING) AS net_php FROM d GROUP BY 1, 2, 3`
  const rows = (await ex(sql, {rowLimit: 200000})).rows
  const csv = ['period,normalized_product,large,net_php', ...rows.map(r => [r.period, '"' + String(r.normalized_product).replace(/"/g, '""') + '"', r.large, r.net_php].join(','))].join('\n') + '\n'
  writeFileSync(path.join(here, 'cells.csv'), csv)
  for (const [name, table] of [['family_mapping.json', FAMILY_BINDING.table], ['category_mapping.json', CATEGORY_BINDING.table]] as const) {
    const r = (await ex(`SELECT mapping_sha256, payload_json FROM ${table}`, {rowLimit: 2})).rows[0]
    writeFileSync(path.join(here, name), String(r.payload_json))
  }
  const total = rows.reduce((n, r) => n + Number(r.net_php), 0)
  const manifest = {dataset_id: release.dataset_id, fact_version: release.fact_delta_version, rows: rows.length, total_net_php: Math.round(total * 100) / 100,
    cells_sha256: createHash('sha256').update(csv).digest('hex'), family_mapping_sha256: FAMILY_BINDING.mappingSha256, category_table: CATEGORY_BINDING.table, extracted_at: new Date().toISOString()}
  writeFileSync(path.join(here, 'input_manifest.json'), JSON.stringify(manifest, null, 2) + '\n'); console.log(manifest)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
