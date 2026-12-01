/**
 * Load hash-pinned Track 2 disease literature consistency benchmarks
 * into Databricks Unity Catalog (`workspace.medshield_warehouse.reference_disease_literature_benchmarks_v1_candidate`)
 * and verify exact 5-row readback + SHA-256 parity.
 *
 * Governance (docs/DECISIONS.md Decisions 017, 033, 067):
 * - Track 2 seasonal preparedness evidence only — never sales forecast inputs.
 * - Candidate-labelled and hash-pinned; authorizes no purchase.
 *
 * Usage:
 *   npx --prefix backend tsx databricks_updated_2/medshield_project/load_disease_literature_benchmarks_20261201.ts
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

const CSV_PATH = path.resolve(process.cwd(), 'outputs/disease_weather_program_20261201/disease_literature_benchmarks_v1.csv')
const TABLE_NAME = 'workspace.medshield_warehouse.reference_disease_literature_benchmarks_v1_candidate'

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

async function main() {
  const raw = fs.readFileSync(CSV_PATH)
  const sha = crypto.createHash('sha256').update(raw).digest('hex')
  const loadedAt = '2026-12-01T19:28:00+08:00'

  const lines = raw.toString('utf-8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean)
  const headers = splitCsvLine(lines[0])
  const rows = lines.slice(1).map((line) => {
    const vals = splitCsvLine(line)
    const obj: Record<string, string> = {}
    headers.forEach((h, i) => { obj[h] = vals[i] ?? '' })
    return obj
  })

  if (rows.length !== 5) throw new Error(`Expected 5 benchmark rows in CSV, found ${rows.length}`)

  const valuesSql = rows.map((r) => `(${[
    sqlStr(r.disease),
    sqlStr(r.consistency),
    sqlStr(r.local_pattern_summary),
    sqlStr(r.literature_range_summary),
    sqlStr(r.key_dois),
    sqlStr(r.sales_link_status),
    sqlStr(r.evidence_line),
    sqlStr(r.channel_applicability),
    sqlStr(r.source_evidence_type),
    sqlStr(sha),
    sqlStr('candidate_planning_context'),
    sqlStr(loadedAt),
  ].join(',')})`).join(',\n')

  await executeDatabricksStatement(`
    CREATE OR REPLACE TABLE ${TABLE_NAME}
    COMMENT 'Hash-pinned Track 2 disease literature benchmarks (Decisions 017, 033, 067). Candidate planning context only; never a sales forecast input.'
    AS SELECT * FROM VALUES
    ${valuesSql}
    AS t(
      disease, consistency, local_pattern_summary, literature_range_summary,
      key_dois, sales_link_status, evidence_line, channel_applicability,
      source_evidence_type, source_sha256, governance_status, loaded_at
    )
  `)

  const check = await executeDatabricksStatement(
    `SELECT COUNT(*) AS n, MIN(source_sha256) AS sha, MAX(source_sha256) AS sha_max FROM ${TABLE_NAME}`,
    { rowLimit: 5 },
  )
  const n = Number(check.rows[0]?.n ?? 0)
  const shaMin = String(check.rows[0]?.sha ?? '')
  const shaMax = String(check.rows[0]?.sha_max ?? '')
  if (n !== 5 || shaMin !== sha || shaMax !== sha) {
    throw new Error(`Readback verification failed: n=${n}, shaMin=${shaMin}, expected=${sha}`)
  }
  console.log(`VERIFIED ${TABLE_NAME}: rows=${n}, source_sha256=${sha}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
