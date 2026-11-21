/**
 * Applies databricks_updated_2/medshield_project/area_classification_v2_20261119.sql and verifies it against pinned Gold.
 * Run from backend/:  npx tsx ../outputs/area_classification_20261118/run.ts [--verify-only]
 */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const here = path.resolve(__dirname), sqlPath = path.resolve(here, '../../databricks_updated_2/medshield_project/area_classification_v2_20261119.sql')
const V = 'workspace.medshield_warehouse.vw_itemized_area_classified_v2', R = 'workspace.medshield_warehouse.reference_area_classification_v2'
const G = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'
;(async () => {
  const q = async (s: string, n = 500) => (await ex(s, {rowLimit: n})).rows
  const text = readFileSync(sqlPath, 'utf8')
  const statements = text.split(/^;;\s*$/m).map(s => s.replace(/^\s*--.*$/gm, '').trim()).filter(Boolean)
  if (!process.argv.includes('--verify-only')) for (const [i, s] of statements.entries()) { process.stdout.write(`apply ${i + 1}/${statements.length} … `); await q(s, 1); console.log('ok') }
  const checks: {check: string; pass: boolean; detail: string}[] = []
  const check = (c: string, pass: boolean, detail: string) => { checks.push({check: c, pass, detail}); console.log(pass ? 'PASS' : 'FAIL', c, '—', detail) }
  const ref = await q(`SELECT COUNT(*) n, COUNT(DISTINCT area_label) d FROM ${R}`)
  check('one reference row per label', ref[0].n === ref[0].d && ref[0].n === '22', `${ref[0].n} rows, ${ref[0].d} labels`)
  const unmapped = await q(`SELECT COALESCE(area_label,'<NULL>') a, COUNT(*) n FROM ${V} WHERE standard_label IS NULL GROUP BY 1`)
  check('every itemized row is classified', unmapped.length === 0, unmapped.length ? JSON.stringify(unmapped) : 'all rows mapped')
  const tot = (await q(`SELECT (SELECT COUNT(*) FROM ${G}) gn, (SELECT CAST(SUM(net_sales) AS STRING) FROM ${G} WHERE is_net_sales_technically_eligible) gs,
    (SELECT COUNT(*) FROM ${V}) vn, (SELECT CAST(SUM(net_sales) AS STRING) FROM ${V} WHERE is_net_sales_technically_eligible) vs`))[0]
  check('view equals pinned Gold (rows and eligible net)', tot.gn === tot.vn && Math.round(Number(tot.gs) * 100) === Math.round(Number(tot.vs) * 100), `${tot.vn} rows, ₱${Number(tot.vs).toFixed(2)}`)
  const cov = await q(`SELECT geography_status, buyer_type, COUNT(*) lines, CAST(SUM(net_sales) AS STRING) net FROM ${V} WHERE is_net_sales_technically_eligible GROUP BY 1, 2 ORDER BY 4 DESC`)
  const byYear = await q(`SELECT calendar_year y, CAST(ROUND(100 * SUM(CASE WHEN province IS NOT NULL THEN net_sales END) / SUM(net_sales), 1) AS STRING) province_pct,
    CAST(ROUND(100 * SUM(CASE WHEN province = 'Quezon' THEN net_sales END) / SUM(net_sales), 1) AS STRING) quezon_pct FROM ${V} WHERE is_net_sales_technically_eligible GROUP BY 1 ORDER BY 1`)
  const total = Number(tot.vs), withProvince = cov.reduce((n, r) => n + (['client_confirmed', 'label_name'].includes(String(r.geography_status)) ? Number(r.net) : 0), 0)
  const receipt = {run_at: new Date().toISOString(), sql_file: 'databricks_updated_2/medshield_project/area_classification_v2_20261119.sql', sql_sha256: createHash('sha256').update(text).digest('hex'),
    objects: [R, V], checks, passed: checks.every(c => c.pass), eligible_net_php: total, province_known_pct: 100 * withProvince / total, by_status: cov, by_year: byYear}
  writeFileSync(path.join(here, 'receipt_v2.json'), JSON.stringify(receipt, null, 2) + '\n')
  console.table(cov.map(r => ({status: r.geography_status, buyer: r.buyer_type, lines: r.lines, net_m: (Number(r.net) / 1e6).toFixed(1), share: (100 * Number(r.net) / total).toFixed(1) + '%'})))
  console.table(byYear); console.log(receipt.passed ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED', '· province known for', receipt.province_known_pct.toFixed(1) + '% of eligible net')
  if (!receipt.passed) process.exitCode = 1
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
