/**
 * Apply databricks_updated_2/medshield_project/descriptive_20261117.sql to the workspace and verify every object
 * reconciles with the pinned original itemized Gold v0. Writes receipt.json next to this file.
 * Run from backend/:  npx tsx ../outputs/descriptive_databricks_20261117/run.ts [--verify-only]
 */
import {readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import '../../backend/node_modules/dotenv/config'

const here = path.resolve('../outputs/descriptive_databricks_20261117')
const sqlPath = path.resolve('../databricks_updated_2/medshield_project/descriptive_20261117.sql')
const S = 'workspace.medshield_descriptive_20261117'
const FACT = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'

async function main() {
  const {executeDatabricksStatement: ex} = await import('../../backend/src/databricks')
  const q = async (sql: string, rowLimit = 500) => (await ex(sql, {rowLimit})).rows as Record<string, string | null>[]
  const text = readFileSync(sqlPath, 'utf8'), sqlSha = createHash('sha256').update(text).digest('hex')
  const statements = text.split(/^;;\s*$/m).map(s => s.replace(/^\s*--.*$/gm, '').trim()).filter(Boolean)
  if (!process.argv.includes('--verify-only')) for (const [i, s] of statements.entries()) {
    process.stdout.write(`apply ${i + 1}/${statements.length} … `); await q(s, 1); console.log('ok')
  }
  const n = (v: string | null | undefined) => Number(v ?? NaN), cents = (v: number) => Math.round(v * 100)
  const checks: {check: string; pass: boolean; detail: string}[] = []
  const check = (name: string, pass: boolean, detail: string) => { checks.push({check: name, pass, detail}); console.log(pass ? 'PASS' : 'FAIL', name, '—', detail) }

  const fact = await q(`SELECT YEAR(date_delivered) y, CAST(SUM(net_sales) AS STRING) net, CAST(COUNT(*) AS STRING) lines FROM ${FACT} WHERE is_net_sales_technically_eligible GROUP BY 1 ORDER BY 1`)
  const factNet = new Map(fact.map(r => [r.y, n(r.net)])), total = [...factNet.values()].reduce((a, b) => a + b, 0)
  const byYear = async (view: string) => new Map((await q(`SELECT CAST(calendar_year AS STRING) y, CAST(SUM(net_sales) AS STRING) net FROM ${S}.${view} GROUP BY 1`)).map(r => [r.y, n(r.net)]))
  const same = (m: Map<string | null, number>) => [...factNet].every(([y, v]) => cents(m.get(y) ?? NaN) === cents(v)) && m.size === factNet.size
  for (const v of ['vw_itemized_eligible_v0', 'vw_product_margin_yearly_candidate', 'vw_area_product_yearly_candidate'])
    check(`${v} reconciles to fact by year`, same(await byYear(v)), `${factNet.size} years, ₱${total.toFixed(2)}`)
  const cat = (await q(`SELECT CAST(SUM(net_sales_2017_2026) AS STRING) net, CAST(COUNT(*) AS STRING) products, CAST(SUM(CASE WHEN mapping_status='NO_FAMILY' THEN 1 ELSE 0 END) AS STRING) nofam FROM ${S}.vw_product_catalog_review_candidate`))[0]
  check('catalog review reconciles to fact total', cents(n(cat.net)) === cents(total), `${cat.products} labels, ${cat.nofam} without a family`)

  // The 2026 workbook also holds lines dated December 2025, so compare against the workbook, not the calendar year.
  const wb = (await q(`SELECT CAST(COUNT(*) AS STRING) n, CAST(SUM(net_sales) AS STRING) net FROM ${FACT} WHERE is_net_sales_technically_eligible AND source_workbook = 'medshield_data_2026.csv'`))[0]
  const pa = (await q(`SELECT * FROM ${S}.vw_prescriber_field_audit_candidate`))[0]
  const parts = n(pa.blank_lines) + n(pa.name_like_lines) + n(pa.product_label_lines)
  check('prescriber audit covers every eligible 2026-workbook line once', n(pa.eligible_lines) === n(wb.n) && parts === n(wb.n) && cents(n(pa.eligible_net_sales)) === cents(n(wb.net)),
    `${pa.eligible_lines} lines: ${pa.blank_lines} blank, ${pa.name_like_lines} name-like (${pa.distinct_name_like_values} values, ${Number(pa.name_like_net_share_pct).toFixed(2)}% of net), ${pa.product_label_lines} product labels`)
  const leftover = await q(`SHOW TABLES IN ${S} LIKE 'prescriber_line_candidate|vw_prescriber_summary_candidate'`)
  check('no prescriber names stored in the schema', leftover.length === 0, 'line table and summary view dropped')

  const dz = await q(`SELECT disease_group, CAST(MIN(month_start) AS STRING) a, CAST(MAX(month_start) AS STRING) b, CAST(SUM(DISTINCT_CASES) AS STRING) c FROM (
      SELECT disease_group, month_start, MAX(territory_cases) DISTINCT_CASES FROM ${S}.vw_disease_sales_monthly_candidate GROUP BY 1, 2) GROUP BY 1 ORDER BY 1`)
  const dengue = (await q(`SELECT CAST(SUM(c) AS STRING) c FROM (SELECT month_start, MAX(territory_cases) c FROM ${S}.vw_disease_sales_monthly_candidate WHERE disease_group='Dengue' AND YEAR(month_start) BETWEEN 2021 AND 2025 GROUP BY 1)`))[0]
  const nullZero = (await q(`SELECT CAST(COUNT(*) AS STRING) n FROM ${S}.vw_disease_sales_monthly_candidate WHERE NOT sales_month_recorded AND category_net_sales IS NOT NULL`))[0]
  check('disease view keeps unrecorded sales months NULL', n(nullZero.n) === 0, `${dz.length} disease groups`)
  check('territory Dengue 2021–2025 is within 10% of the surge study (weekly source: 221,425)', Math.abs(n(dengue.c) / 221425 - 1) <= 0.10, `Silver monthly: ${dengue.c}`)

  const objects = (await q(`SHOW TABLES IN ${S}`)).map(r => r.tableName)
  const receipt = {run_at: new Date().toISOString(), sql_file: path.relative(path.resolve('..'), sqlPath).replace(/\\/g, '/'), sql_sha256: sqlSha, schema: S, objects,
    fact: {table: FACT, eligible_net_php: total, years: Object.fromEntries(factNet)}, checks, disease_coverage: dz,
    passed: checks.every(c => c.pass), interpretation: 'candidate_descriptive_objects_not_business_approved', forecast_approved: false, procurement_approved: false}
  writeFileSync(path.join(here, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n')
  console.log(receipt.passed ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED', '→ receipt.json')
  if (!receipt.passed) process.exitCode = 1
}
main().catch(e => { console.error('ERR', e instanceof Error ? e.message : e); process.exit(1) })
