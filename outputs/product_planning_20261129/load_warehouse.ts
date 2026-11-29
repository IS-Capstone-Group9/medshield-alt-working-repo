/**
 * Loads the product planning outputs (run.py) into workspace.medshield_warehouse:
 * product_review_flags_v1, product_sell_outlook_v1, ingredient_routine_forecast_v1 and product_planning_summary_v1.
 * Quotes are backslash-escaped (Spark reads 'a''b' as 'ab'). Run from backend/:  npx tsx ../outputs/product_planning_20261129/load_warehouse.ts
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
const s = (v: string) => v === '' ? 'NULL' : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
const read = (f: string) => { const [h, ...ls] = readFileSync(path.join(here, f), 'utf8').trim().split(/\r?\n/); return {cols: splitCsv(h), rows: ls.map(splitCsv)} }

async function load(file: string, table: string, comment: string) {
  const {cols, rows} = read(file); if (rows.some(r => r.length !== cols.length)) throw new Error('Bad CSV row in ' + file)
  await ex(`CREATE OR REPLACE TABLE ${W}.${table} (${cols.map(c => `${c} STRING`).join(', ')}) COMMENT '${comment}'`, {rowLimit: 1})
  for (let i = 0; i < rows.length; i += 400) await ex(`INSERT INTO ${W}.${table} VALUES ${rows.slice(i, i + 400).map(r => `(${r.map(s).join(', ')})`).join(', ')}`, {rowLimit: 1})
  const n = Number((await ex(`SELECT CAST(COUNT(*) AS STRING) n FROM ${W}.${table}`, {rowLimit: 1})).rows[0].n)
  return {table, rows: n, pass: n === rows.length}
}

;(async () => {
  const summary = readFileSync(path.join(here, 'summary.json'), 'utf8'), sha = JSON.parse(summary).rules_sha256
  const note = `Product planning 29 Nov 2026 (rules ${sha.slice(0, 12)}). Candidate review prompts and planning figures; no delisting, forecast or procurement approval.`
  const results = [
    await load('reduce_review.csv', 'product_review_flags_v1', `Reduce: label review flags. ${note}`),
    await load('predict_2026_10.csv', 'product_sell_outlook_v1', `Predict: chance a class-A family sells in 2026-10 (P5 rule). ${note}`),
    await load('forecast_2026_10.csv', 'ingredient_routine_forecast_v1', `Forecast: routine 2026-10 for steady ingredients with backtested range. ${note}`),
  ]
  await ex(`CREATE OR REPLACE TABLE ${W}.product_planning_summary_v1 (rules_sha256 STRING, summary_json STRING) COMMENT '${note}'`, {rowLimit: 1})
  await ex(`INSERT INTO ${W}.product_planning_summary_v1 VALUES (${s(sha)}, ${s(summary)})`, {rowLimit: 1})
  const receipt = {loaded_at: new Date().toISOString(), rules_sha256: sha, tables: results, pass: results.every(r => r.pass)}
  writeFileSync(path.join(here, 'warehouse_receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(receipt)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
