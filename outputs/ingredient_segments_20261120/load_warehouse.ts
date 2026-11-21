/**
 * Loads the pre-registered ingredient segment study (rules SHA 769d5506aff8...) into the analytical warehouse:
 *   workspace.medshield_warehouse.reference_ingredient_segment_v1         one row per active ingredient (W1/W2 classes)
 *   workspace.medshield_warehouse.reference_ingredient_segment_checks_v1  C1-C3 results and forecast error per pattern
 * Verifies that the W2 net in the table equals the live W2 net of vw_itemized_generic_v2 for medicines with a generic
 * (same scope as the study), to the cent. Candidate planning attributes: no forecast, stock rule or approval changes.
 * Run from backend/:  npx tsx ../outputs/ingredient_segments_20261120/load_warehouse.ts
 */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const here = path.resolve(__dirname), W = 'workspace.medshield_warehouse'
const T = `${W}.reference_ingredient_segment_v1`, C = `${W}.reference_ingredient_segment_checks_v1`
const splitCsv = (line: string) => { const out: string[] = []; let cur = '', q = false
  for (let i = 0; i < line.length; i++) { const c = line[i]
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++ } else if (c === '"') q = false; else cur += c }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = '' } else cur += c }
  out.push(cur); return out }
// Backslash escaping: Spark reads 'a''b' as 'ab' (adjacent literals), and inline VALUES cannot evaluate decode(unhex()).
const s = (v: string) => v === '' ? 'NULL' : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
const n = (v: string | number | null) => v === null || v === '' ? 'NULL' : String(Number(v))

;(async () => {
  const res = JSON.parse(readFileSync(path.join(here, 'results.json'), 'utf8'))
  const sha: string = res.rules_sha256, w1 = res.windows.W1.join('..'), w2 = res.windows.W2.join('..')
  const [head, ...lines] = readFileSync(path.join(here, 'ingredient_segments.csv'), 'utf8').trim().split(/\r?\n/)
  const cols = splitCsv(head), rows = lines.map(splitCsv); if (rows.some(r => r.length !== cols.length)) throw new Error('Bad CSV row')
  const ix = Object.fromEntries(cols.map((c, i) => [c, i]))
  await ex(`CREATE OR REPLACE TABLE ${T} (ingredient STRING, atc_level1 STRING, abc_w2 STRING, pattern_w2 STRING, routine_months_w2 INT,
      large_order_led_w2 BOOLEAN, abc_w1 STRING, pattern_w1 STRING, net_php_w2 DECIMAL(18,2), window_w1 STRING, window_w2 STRING,
      rules_sha256 STRING, catalog_version STRING)
    COMMENT 'Ingredient demand segments v1 (20 Nov 2026, pre-registered, rules SHA ${sha.slice(0, 12)}): ABC value class and Syntetos-Boylan routine demand pattern per active ingredient (catalog v2, medicines only). Candidate planning attributes; not a forecast, stock rule or procurement approval.'`, {rowLimit: 1})
  for (let i = 0; i < rows.length; i += 200) await ex(`INSERT INTO ${T} VALUES ${rows.slice(i, i + 200).map(r => `(${[
    s(r[ix.ingredient]), s(r[ix.atc_level1]), s(r[ix.abc_W2]), s(r[ix.pattern_W2]), n(r[ix.routine_months_W2]),
    r[ix.large_order_led_W2] === 'True' ? 'TRUE' : 'FALSE', s(r[ix.abc_W1]), s(r[ix.pattern_W1]), n(r[ix.net_php_W2]),
    s(w1), s(w2), s(sha), s('catalog v2 (19-20 Nov 2026)')].join(', ')})`).join(', ')}`, {rowLimit: 1})

  const k = res.checks, wape = k.C3.by_W1_pattern as Record<string, {units: number; wape_pct: number}>
  const checkRows: [string, string, number | null, number | null, string, string][] = [
    ['C1', 'W2 A-class value already A in W1 (%)', k.C1.ingredient, k.C1.label, '>= 70 and above label', k.C1.PASS ? 'pass' : 'fail'],
    ['C2', 'Demand pattern kept, value-weighted (%)', k.C2.ingredient, k.C2.label, '>= 60 and above label', k.C2.PASS ? 'pass' : 'fail'],
    ['C3', 'Forecast error rises smooth -> erratic/intermittent -> lumpy', null, null, 'strictly ordered', k.C3.PASS ? 'pass' : 'fail'],
    ...Object.entries(wape).map(([p, v]) => [`C3_${p}`, `mean_6 lead-1 WAPE, W1 pattern ${p} (${v.units} ingredients) (%)`, v.wape_pct, null, 'reported', 'reported'] as [string, string, number, null, string, string]),
  ]
  await ex(`CREATE OR REPLACE TABLE ${C} (check_id STRING, description STRING, ingredient_value DOUBLE, label_value DOUBLE, rule STRING,
      outcome STRING, rules_sha256 STRING)
    COMMENT 'Pre-registered checks for reference_ingredient_segment_v1 (20 Nov 2026). Retrospective; one execution.'`, {rowLimit: 1})
  await ex(`INSERT INTO ${C} VALUES ${checkRows.map(r => `(${[s(r[0]), s(r[1]), n(r[2]), n(r[3]), s(r[4]), s(r[5]), s(sha)].join(', ')})`).join(', ')}`, {rowLimit: 1})

  const c = (await ex(`SELECT (SELECT CAST(COUNT(*) AS STRING) FROM ${T}) n, (SELECT CAST(COUNT(DISTINCT ingredient) AS STRING) FROM ${T}) d,
    (SELECT CAST(SUM(net_php_w2) AS STRING) FROM ${T}) t, (SELECT CAST(COUNT(*) AS STRING) FROM ${C}) cn,
    (SELECT CAST(SUM(v.net_sales) AS STRING) FROM ${W}.vw_itemized_generic_v2 v JOIN ${W}.reference_generic_v2 g ON g.product_label = v.normalized_product
      WHERE v.is_net_sales_technically_eligible AND g.reporting_category = 'medicine' AND TRIM(COALESCE(g.generic_inn, '')) <> ''
        AND DATE_FORMAT(v.month_start, 'yyyy-MM') BETWEEN '${res.windows.W2[0]}' AND '${res.windows.W2[1]}') live`, {rowLimit: 1})).rows[0]
  const pass = Number(c.n) === rows.length && c.n === c.d && Number(c.cn) === checkRows.length
    && Math.abs(Math.round(Number(c.t) * 100) - Math.round(Number(c.live) * 100)) <= rows.length // per-row rounding to cents
  const receipt = {loaded_at: new Date().toISOString(), segment_rows: Number(c.n), check_rows: Number(c.cn), table_w2_net: Number(c.t),
    live_view_w2_net: Number(c.live), rules_sha256: sha, pass}
  writeFileSync(path.join(here, 'warehouse_receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(receipt)
  if (!pass) process.exit(2)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
