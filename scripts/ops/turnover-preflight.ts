/**
 * Clean-clone turnover preflight check (read-only, zero secrets, zero network calls).
 * Verifies that every tracked script, Databricks job spec, runbook, and environment key
 * required for post-turnover operations exists in the repository.
 *
 * Run from backend/:
 *   npx tsx ../scripts/ops/turnover-preflight.ts
 */
import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '../..')

const REQUIRED_FILES = [
  '.env.example',
  'docker-compose.yml',
  'backend/src/originalItemizedSource.ts',
  'backend/src/quarterlyRange.ts',
  'backend/src/receiptForecast.ts',
  'scripts/score_frozen_forecasts.py',
  'scripts/ops/warehouse-deploy.ts',
  'scripts/ops/warehouse-create-job.ts',
  'scripts/ops/smoke-readers.ts',
  'databricks_updated_2/jobs/medshield_upload_pipeline.job.json',
  'databricks_updated_2/jobs/medshield_promote_release.job.json',
  'databricks_updated_2/jobs/medshield_warehouse_refresh.job.json',
  'databricks_updated_2/medshield_project/lib/warehouse_pipeline.py',
  'databricks_updated_2/medshield_project/lib/warehouse_runners.py',
  'docs/WAREHOUSE_RELOAD_RUNBOOK.md',
  'docs/NEW_MONTH_REFRESH_RUNBOOK.md',
  'docs/CONTROLLED_SALES_INTAKE.md',
  'docs/BACKUP_RESTORE.md',
  'docs/DEPLOYMENT.md',
  'docs/SETUP.md',
]

const REQUIRED_ENV_KEYS = [
  'DATABRICKS_HOST',
  'DATABRICKS_TOKEN',
  'DATABRICKS_SQL_WAREHOUSE_ID',
  'DATABRICKS_DESCRIPTIVE_ADAPTER',
  'DATABRICKS_ITEMIZED_SOURCE',
  'DATABRICKS_INGESTION_ENABLED',
]

let failed = 0

for (const rel of REQUIRED_FILES) {
  const full = path.join(ROOT, rel)
  if (!existsSync(full)) {
    console.error('MISSING FILE:', rel)
    failed += 1
  }
}

const envExamplePath = path.join(ROOT, '.env.example')
if (existsSync(envExamplePath)) {
  const envText = readFileSync(envExamplePath, 'utf8')
  for (const key of REQUIRED_ENV_KEYS) {
    if (!new RegExp(`^#?\\s*${key}=`, 'm').test(envText)) {
      console.error('MISSING .env.example KEY:', key)
      failed += 1
    }
  }
}

if (failed > 0) {
  console.error(`TURNOVER PREFLIGHT FAILED (${failed} issue(s))`)
  process.exit(1)
}

console.log(`TURNOVER PREFLIGHT PASS (${REQUIRED_FILES.length} tracked files, ${REQUIRED_ENV_KEYS.length} env keys verified)`)
