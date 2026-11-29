/** Loads category_forecast.csv into workspace.medshield_warehouse.forecast_business_category_v1. Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

// Backslash-escape quotes: Spark reads 'a''b' as 'ab'.
const s = (v: string) => v === '' ? 'NULL' : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
;(async () => {
  const summary = JSON.parse(readFileSync(path.join(__dirname, 'summary.json'), 'utf8'))
  const [head, ...lines] = readFileSync(path.join(__dirname, 'category_forecast.csv'), 'utf8').trim().split(/\r?\n/)
  const cols = head.split(','), rows = lines.map(l => l.split(','))
  if (rows.some(r => r.length !== cols.length)) throw new Error('Bad CSV row')
  const T = 'workspace.medshield_warehouse.forecast_business_category_v1'
  await ex(`CREATE OR REPLACE TABLE ${T} (${cols.map(c => `${c} STRING`).join(', ')}, latest_month STRING, next_month STRING, rules_sha256 STRING)
    COMMENT 'Routine-sales mean_6 forecast by business category with 2024-2026 backtest (decision 066). Candidate planning figures; not an approved forecast or purchase quantity.'`, {rowLimit: 1})
  await ex(`INSERT INTO ${T} VALUES ${rows.map(r => `(${[...r, summary.latest_month, summary.next_month, summary.rules_sha256].map(s).join(', ')})`).join(', ')}`, {rowLimit: 1})
  const n = Number((await ex(`SELECT CAST(COUNT(*) AS STRING) n FROM ${T}`, {rowLimit: 1})).rows[0].n)
  const receipt = {loaded_at: new Date().toISOString(), table: T, rows: n, pass: n === rows.length}
  writeFileSync(path.join(__dirname, 'warehouse_receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(receipt)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
