/**
 * Phase 2: Load verified regional open-data reference marts (Regions IV-A, IV-B, V)
 * into Databricks Unity Catalog (`workspace.medshield_warehouse.*_v1_candidate`)
 * and verify row counts and budget checksums against manifest.json.
 *
 * Usage (from repo root):
 *   npx --prefix backend tsx databricks_updated_2/medshield_project/load_regional_open_data_20261128.ts
 */
import fs from 'node:fs'
import path from 'node:path'
import { executeDatabricksStatement } from '../../backend/src/databricks'

const envPath = path.resolve(process.cwd(), 'backend/.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m && !(m[1] in process.env)) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
    }
  }
}

const OUT_DIR = path.resolve(process.cwd(), 'outputs/regional_open_data_20261128')

function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++ }
      else if (ch === '"') { inQuotes = false }
      else { cur += ch }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      out.push(cur.trim()); cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur.trim())
  return out
}

function parseCsv(filePath: string): Record<string, string>[] {
  const lines = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean)
  const headers = splitCsvLine(lines[0])
  return lines.slice(1).map((line) => {
    const vals = splitCsvLine(line)
    const row: Record<string, string> = {}
    headers.forEach((h, i) => { row[h] = vals[i] ?? '' })
    return row
  })
}

const sqlStr = (v: string) => `'${v.replace(/'/g, "''")}'`
const sqlNum = (v: string) => {
  if (v === '' || v === undefined) return 'CAST(NULL AS DOUBLE)'
  const n = Number(v)
  if (!Number.isFinite(n)) throw new Error(`Invalid numeric CSV value: ${JSON.stringify(v)}`)
  return `CAST(${n} AS DOUBLE)`
}
const sqlInt = (v: string) => {
  if (v === '' || v === undefined) return 'CAST(NULL AS BIGINT)'
  const n = Number(v)
  if (!Number.isFinite(n)) throw new Error(`Invalid integer CSV value: ${JSON.stringify(v)}`)
  return `CAST(${Math.round(n)} AS BIGINT)`
}
const sqlBool = (v: string) => (v.toLowerCase() === 'true' ? 'TRUE' : 'FALSE')

async function main() {
  const manifest = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'manifest.json'), 'utf-8'))
  const loadedAt = manifest.generated_at_manila as string

  // 1. Province Market Scorecard (16 rows)
  const scRows = parseCsv(path.join(OUT_DIR, 'province_market_scorecard_v1.csv'))
  const scSha = manifest.tables['province_market_scorecard_v1.csv'].sha256 as string
  const scValues = scRows.map((r) => `(${[
    sqlStr(r.region), sqlStr(r.region_code), sqlStr(r.province), sqlBool(r.medshield_mapped), sqlStr(r.expansion_tier),
    sqlInt(r.pop_2020), sqlInt(r.pop_2024), sqlNum(r.pop_growth_2020_2024_pct),
    sqlInt(r.hospitals_2026), sqlInt(r.primary_hc_2026), sqlInt(r.doh_abtc_count), sqlInt(r.doh_rhu_count), sqlInt(r.doh_bhs_count),
    sqlInt(r.strict_line_items), sqlInt(r.strict_unique_awards), sqlInt(r.strict_coded_pes), sqlNum(r.strict_item_budget_php),
    sqlNum(r.strict_drugs_pct), sqlNum(r.strict_supplies_pct), sqlNum(r.strict_php_per_capita_yr), sqlNum(r.strict_php_m_per_hospital),
    sqlInt(r.broad_line_items), sqlInt(r.broad_unique_awards), sqlNum(r.broad_item_budget_php),
    sqlNum(r.broad_drugs_pct), sqlNum(r.broad_supplies_pct), sqlNum(r.broad_php_per_capita_yr),
    sqlStr(scSha), sqlStr('external_public_proxy'), sqlStr('candidate_planning_context'), sqlStr(loadedAt),
  ].join(',')})`).join(',\n')

  await executeDatabricksStatement(`
    CREATE OR REPLACE TABLE workspace.medshield_warehouse.reference_regional_market_scorecard_v1_candidate AS
    SELECT * FROM VALUES
    ${scValues}
    AS t(
      region, region_code, province, medshield_mapped, expansion_tier,
      pop_2020, pop_2024, pop_growth_2020_2024_pct,
      hospitals_2026, primary_hc_2026, doh_abtc_count, doh_rhu_count, doh_bhs_count,
      strict_line_items, strict_unique_awards, strict_coded_pes, strict_item_budget_php,
      strict_drugs_pct, strict_supplies_pct, strict_php_per_capita_yr, strict_php_m_per_hospital,
      broad_line_items, broad_unique_awards, broad_item_budget_php,
      broad_drugs_pct, broad_supplies_pct, broad_php_per_capita_yr,
      source_sha256, evidence_type, approval_status, loaded_at_manila
    )
  `)
  console.log('[Databricks] Loaded reference_regional_market_scorecard_v1_candidate')

  // 2. Procurement Fiscal Calendar (48 rows)
  const calRows = parseCsv(path.join(OUT_DIR, 'procurement_fiscal_calendar_v1.csv'))
  const calSha = manifest.tables['procurement_fiscal_calendar_v1.csv'].sha256 as string
  const calValues = calRows.map((r) => `(${[
    sqlStr(r.region), sqlStr(r.region_code), sqlInt(r.calendar_month), sqlStr(r.month_label), sqlStr(r.years_included),
    sqlInt(r.strict_total_awards_4yr), sqlNum(r.strict_avg_monthly_awards), sqlNum(r.strict_total_budget_php_4yr),
    sqlNum(r.strict_avg_monthly_budget_php), sqlNum(r.strict_share_pct),
    sqlInt(r.broad_total_awards_4yr), sqlNum(r.broad_total_budget_php_4yr), sqlNum(r.broad_share_pct),
    sqlBool(r.fiscal_peak_flag),
    sqlStr(calSha), sqlStr('external_public_proxy'), sqlStr('candidate_planning_context'), sqlStr(loadedAt),
  ].join(',')})`).join(',\n')

  await executeDatabricksStatement(`
    CREATE OR REPLACE TABLE workspace.medshield_warehouse.reference_regional_procurement_calendar_v1_candidate AS
    SELECT * FROM VALUES
    ${calValues}
    AS t(
      region, region_code, calendar_month, month_label, years_included,
      strict_total_awards_4yr, strict_avg_monthly_awards, strict_total_budget_php_4yr,
      strict_avg_monthly_budget_php, strict_share_pct,
      broad_total_awards_4yr, broad_total_budget_php_4yr, broad_share_pct,
      fiscal_peak_flag,
      source_sha256, evidence_type, approval_status, loaded_at_manila
    )
  `)
  console.log('[Databricks] Loaded reference_regional_procurement_calendar_v1_candidate')

  // 3. Regional Medicines CPI (210 rows)
  const cpiRows = parseCsv(path.join(OUT_DIR, 'regional_medicines_cpi_v1.csv'))
  const cpiSha = manifest.tables['regional_medicines_cpi_v1.csv'].sha256 as string
  const cpiValues = cpiRows.map((r) => `(${[
    sqlStr(r.region), sqlStr(r.region_code), sqlStr(r.year_month),
    sqlNum(r.all_items_cpi), sqlNum(r.health_cpi), sqlNum(r.medicines_cpi),
    sqlNum(r.pharma_vaccines_cpi), sqlNum(r.medical_products_cpi),
    sqlNum(r.medicines_cum_change_vs_2021_01_pct), sqlNum(r.all_items_cum_change_vs_2021_01_pct),
    sqlNum(r.medicines_yoy_pct), sqlNum(r.medicines_deflator_2021_01_eq_1),
    sqlStr(cpiSha), sqlStr('external_public_proxy'), sqlStr('candidate_planning_context'), sqlStr(loadedAt),
  ].join(',')})`).join(',\n')

  await executeDatabricksStatement(`
    CREATE OR REPLACE TABLE workspace.medshield_warehouse.reference_regional_medicines_cpi_v1_candidate AS
    SELECT * FROM VALUES
    ${cpiValues}
    AS t(
      region, region_code, year_month,
      all_items_cpi, health_cpi, medicines_cpi,
      pharma_vaccines_cpi, medical_products_cpi,
      medicines_cum_change_vs_2021_01_pct, all_items_cum_change_vs_2021_01_pct,
      medicines_yoy_pct, medicines_deflator_2021_01_eq_1,
      source_sha256, evidence_type, approval_status, loaded_at_manila
    )
  `)
  console.log('[Databricks] Loaded reference_regional_medicines_cpi_v1_candidate')

  // Read-back verification
  const check = await executeDatabricksStatement(`
    SELECT
      (SELECT COUNT(*) FROM workspace.medshield_warehouse.reference_regional_market_scorecard_v1_candidate) AS scorecard_rows,
      (SELECT ROUND(SUM(strict_item_budget_php), 2) FROM workspace.medshield_warehouse.reference_regional_market_scorecard_v1_candidate) AS strict_budget_sum,
      (SELECT ROUND(SUM(broad_item_budget_php), 2) FROM workspace.medshield_warehouse.reference_regional_market_scorecard_v1_candidate) AS broad_budget_sum,
      (SELECT COUNT(*) FROM workspace.medshield_warehouse.reference_regional_procurement_calendar_v1_candidate) AS calendar_rows,
      (SELECT COUNT(*) FROM workspace.medshield_warehouse.reference_regional_medicines_cpi_v1_candidate) AS cpi_rows
  `)
  const row = check.rows[0]
  console.log('[Databricks Readback]', JSON.stringify(row))
  if (Number(row.scorecard_rows) !== 16) throw new Error(`Expected 16 scorecard rows, got ${row.scorecard_rows}`)
  if (Math.abs(Number(row.strict_budget_sum) - manifest.reconciliation.strict_medical_total_item_budget_php) > 0.05) {
    throw new Error(`Strict budget mismatch: ${row.strict_budget_sum}`)
  }
  if (Math.abs(Number(row.broad_budget_sum) - manifest.reconciliation.broad_total_item_budget_php) > 0.05) {
    throw new Error(`Broad budget mismatch: ${row.broad_budget_sum}`)
  }
  if (Number(row.calendar_rows) !== 48) throw new Error(`Expected 48 calendar rows, got ${row.calendar_rows}`)
  if (Number(row.cpi_rows) !== 210) throw new Error(`Expected 210 CPI rows, got ${row.cpi_rows}`)
  console.log('[Databricks] ALL 3 TABLES RECONCILED EXACTLY')
}

main().catch((err) => {
  console.error('[Databricks Load Failed]', err)
  process.exit(1)
})
