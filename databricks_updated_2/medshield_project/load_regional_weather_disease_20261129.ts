/**
 * Load 16-province NASA POWER weather + DOH disease seasonal calendar
 * into Databricks Unity Catalog (`workspace.medshield_warehouse.reference_regional_weather_disease_v1_candidate`)
 * and verify exact 16-row readback.
 *
 * Governance (docs/DECISIONS.md decisions 012, 017, 033, 040):
 * - Disease- and weather-informed planning context only — never sales forecast inputs.
 *
 * Usage:
 *   npx --prefix backend tsx databricks_updated_2/medshield_project/load_regional_weather_disease_20261129.ts
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { executeDatabricksStatement } from '../../backend/src/databricks'

const envPath = path.resolve(process.cwd(), 'backend/.env')
if (fs.existsSync(envPath)) {
  for (const l of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
  }
}

const CSV_PATH = path.resolve(process.cwd(), 'outputs/regional_disease_patterns_20261129/province_weather_disease_calendar_16prov.csv')

function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++ }
      else if (ch === '"') q = false
      else cur += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { out.push(cur.trim()); cur = '' }
    else cur += ch
  }
  out.push(cur.trim())
  return out
}

const sqlStr = (v: string) => `'${v.replace(/'/g, "''")}'`
const sqlNum = (v: string) => {
  if (v === '' || v === undefined) return 'CAST(NULL AS DOUBLE)'
  const n = Number(v)
  if (!Number.isFinite(n)) throw new Error(`Invalid numeric CSV value: ${JSON.stringify(v)}`)
  return `CAST(${n} AS DOUBLE)`
}
const sqlBool = (v: string) => (v.toLowerCase() === 'true' ? 'TRUE' : 'FALSE')

async function main() {
  const raw = fs.readFileSync(CSV_PATH)
  const sha = crypto.createHash('sha256').update(raw).digest('hex')
  const loadedAt = '2026-11-29T00:26:00+08:00'

  const lines = raw.toString('utf-8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean)
  const headers = splitCsvLine(lines[0])
  const rows = lines.slice(1).map((line) => {
    const vals = splitCsvLine(line)
    const obj: Record<string, string> = {}
    headers.forEach((h, i) => { obj[h] = vals[i] ?? '' })
    return obj
  })

  if (rows.length !== 16) throw new Error(`Expected 16 rows in CSV, found ${rows.length}`)

  const valuesSql = rows.map((r) => `(${[
    sqlStr(r.region_code), sqlStr(r.province), sqlBool(r.in_live_early_warning_7),
    sqlStr(r.wettest_3mo_window), sqlNum(r.wet_peak_share_pct), sqlStr(r.rain_prepare_by),
    sqlNum(r.annual_mean_rain_mm), sqlStr(r.latest_month), sqlNum(r.latest_rain_mm),
    sqlNum(r.latest_temp_c), sqlNum(r.temp_anomaly_c), sqlStr(r.temp_dengue_watch),
    sqlStr(r.dengue_peak_window), sqlStr(r.leptospirosis_peak_window), sqlStr(r.ili_peak_window),
    sqlStr(sha), sqlStr('external_public_proxy'), sqlStr('candidate_planning_context'), sqlStr(loadedAt),
  ].join(',')})`).join(',\n')

  await executeDatabricksStatement(`
    CREATE OR REPLACE TABLE workspace.medshield_warehouse.reference_regional_weather_disease_v1_candidate AS
    SELECT * FROM VALUES
    ${valuesSql}
    AS t(
      region_code, province, in_live_early_warning_7,
      wettest_3mo_window, wet_peak_share_pct, rain_prepare_by,
      annual_mean_rain_mm, latest_month, latest_rain_mm,
      latest_temp_c, temp_anomaly_c, temp_dengue_watch,
      dengue_peak_window, leptospirosis_peak_window, ili_peak_window,
      source_sha256, evidence_type, approval_status, loaded_at_manila
    )
  `)

  const check = await executeDatabricksStatement(`
    SELECT
      CAST(COUNT(*) AS STRING) AS row_count,
      CAST(SUM(CASE WHEN temp_dengue_watch LIKE 'Watch%' THEN 1 ELSE 0 END) AS STRING) AS watch_count,
      MAX(source_sha256) AS sha256
    FROM workspace.medshield_warehouse.reference_regional_weather_disease_v1_candidate
  `)
  console.log('[Databricks Weather-Disease Readback]', JSON.stringify(check.rows[0]))
  if (Number(check.rows[0].row_count) !== 16) throw new Error('Row count mismatch')
  if (check.rows[0].sha256 !== sha) throw new Error('SHA-256 mismatch')
  console.log('[Databricks] reference_regional_weather_disease_v1_candidate RECONCILED (16 rows)')
}

main().catch((e) => { console.error(e); process.exit(1) })
