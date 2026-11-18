/**
 * Frozen input for the second-chance forecast study: monthly net PHP, recorded quantity and line count per source label,
 * routine vs big-order lines (big-order = its delivery document totals PHP 500,000 or more in that month), 2017-01 to
 * 2026-09, from pinned itemized Gold v0 with the gateway's eligibility. Run from backend/:
 *   npx tsx ../outputs/forecast_second_chance_20261118/extract.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from '../../backend/src/originalItemizedSource'

const here = path.resolve(__dirname)
const cell = (v: unknown) => { const t = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t }
;(async () => {
  const release = await readOriginalItemizedRelease(ex)
  const f = `(SELECT * FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible)`
  const sql = `WITH d AS (SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, normalized_product, dr_number, net_sales, recorded_quantity,
      SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net FROM ${f})
    SELECT period, normalized_product, CASE WHEN dr_number IS NOT NULL AND doc_net >= 500000 THEN 1 ELSE 0 END AS large,
      CAST(SUM(net_sales) AS STRING) AS net_php, CAST(SUM(recorded_quantity) AS STRING) AS qty, CAST(COUNT(*) AS STRING) AS lines FROM d GROUP BY 1, 2, 3`
  const rows = (await ex(sql, {rowLimit: 200000})).rows
  const csv = ['period,normalized_product,large,net_php,qty,lines', ...rows.map(r => [r.period, r.normalized_product, r.large, r.net_php, r.qty ?? '', r.lines].map(cell).join(','))].join('\n') + '\n'
  writeFileSync(path.join(here, 'cells.csv'), csv)
  const total = rows.reduce((n, r) => n + Number(r.net_php), 0)
  const manifest = {dataset_id: release.dataset_id, fact_version: release.fact_delta_version, rows: rows.length, total_net_php: Math.round(total * 100) / 100,
    cells_sha256: createHash('sha256').update(csv).digest('hex'), extracted_at: new Date().toISOString()}
  writeFileSync(path.join(here, 'input_manifest.json'), JSON.stringify(manifest, null, 2) + '\n'); console.log(manifest)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
