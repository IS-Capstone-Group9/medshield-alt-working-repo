/**
 * Loads the clean external tables into workspace.medshield_warehouse (new tables only) and verifies row counts and sums.
 * Run from backend/:  npx tsx ../outputs/external_sources_20261118/scripts/load_warehouse.ts
 */
import '../../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../../backend/src/databricks'

const clean = path.resolve(__dirname, '../clean'), W = 'workspace.medshield_warehouse'
const splitCsv = (line: string) => { const out: string[] = []; let cur = '', q = false
  for (let i = 0; i < line.length; i++) { const c = line[i]
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++ } else if (c === '"') q = false; else cur += c }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = '' } else cur += c }
  out.push(cur); return out }
const parse = (f: string) => { const [h, ...rows] = readFileSync(path.join(clean, f), 'utf8').trim().split(/\r?\n/); const cols = splitCsv(h)
  const parsed = rows.map(splitCsv); for (const r of parsed) if (r.length !== cols.length) throw new Error(`${f}: row has ${r.length} fields, expected ${cols.length}`)
  return {cols, rows: parsed} }
const lit = (v: string, type: string) => v === '' ? 'NULL' : type === 'STRING' ? `'${v.replace(/'/g, "''")}'` : v
const TABLES: {file: string; table: string; comment: string; types: Record<string, string>; sum: string}[] = [
  {file: 'rsi_v1_monthly.csv', table: 'ext_rsi_v1_monthly', sum: 'rain_mm', comment: 'MedShield RSI v1 per territory and month, NASA POWER daily rainfall vs 2001-2020 normal (outputs/external_sources_20261118). Validated against PAGASA gauges (rho 0.70); not a disease predictor.',
    types: {territory_id: 'STRING', territory: 'STRING', month: 'STRING', rain_mm: 'DOUBLE', max3day_mm: 'DOUBLE', heavy_days: 'INT', A_amount: 'DOUBLE', B_max3day: 'DOUBLE', C_heavy_days: 'DOUBLE', rsi_v1: 'DOUBLE', band: 'STRING', heavy_threshold_mm: 'DOUBLE', temp_c: 'DOUBLE', rh_pct: 'DOUBLE', source: 'STRING'}},
  {file: 'era5_monthly.csv', table: 'ext_era5_rain_monthly', sum: 'rain_mm', comment: 'ERA5 (Open-Meteo archive) monthly rainfall and RSI v1 cross-check per territory.', types: {territory_id: 'STRING', month: 'STRING', rain_mm: 'DOUBLE', rsi_v1_era5: 'DOUBLE'}},
  {file: 'enso_oni_monthly.csv', table: 'ext_enso_oni_monthly', sum: 'oni_anomaly_c', comment: 'NOAA CPC Oceanic Nino Index, 3-month mean assigned to its centre month.', types: {month: 'STRING', season: 'STRING', oni_anomaly_c: 'DOUBLE', phase: 'STRING', strength: 'STRING'}},
  {file: 'psa_cpi_health_monthly.csv', table: 'ext_psa_cpi_health_monthly', sum: 'cpi_2018_100', comment: 'PSA OpenSTAT CPI (2018=100), table 0012M4ACP09: all items, health, medicines; Philippines, CALABARZON, Quezon.', types: {geography: 'STRING', commodity: 'STRING', month: 'STRING', cpi_2018_100: 'DOUBLE'}},
]
;(async () => {
  const receipt: Record<string, unknown> = {}
  for (const t of TABLES) {
    const {cols, rows} = parse(t.file), name = `${W}.${t.table}`
    await ex(`CREATE OR REPLACE TABLE ${name} (${cols.map(c => `${c} ${t.types[c]}`).join(', ')}) COMMENT '${t.comment.replace(/'/g, "''")}'`, {rowLimit: 1})
    for (let i = 0; i < rows.length; i += 400) await ex(`INSERT INTO ${name} VALUES ${rows.slice(i, i + 400).map(r => '(' + r.map((v, j) => lit(v, t.types[cols[j]])).join(', ') + ')').join(', ')}`, {rowLimit: 1})
    const got = (await ex(`SELECT CAST(COUNT(*) AS STRING) n, CAST(ROUND(SUM(${t.sum}), 2) AS STRING) s FROM ${name}`, {rowLimit: 1})).rows[0]
    const expect = Math.round(rows.reduce((n, r) => n + Number(r[cols.indexOf(t.sum)] || 0), 0) * 100) / 100
    const ok = Number(got.n) === rows.length && Math.abs(Number(got.s) - expect) < 0.05
    receipt[name] = {rows: Number(got.n), expected_rows: rows.length, sum_column: t.sum, sum: Number(got.s), expected_sum: expect, pass: ok}
    console.log(ok ? 'PASS' : 'FAIL', name, got.n, 'rows')
  }
  writeFileSync(path.join(clean, 'warehouse_load_receipt.json'), JSON.stringify({loaded_at: new Date().toISOString(), tables: receipt}, null, 2) + '\n')
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
