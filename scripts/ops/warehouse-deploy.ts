/**
 * Uploads the warehouse refresh notebooks and their SQL/catalog inputs to the Databricks workspace
 * and optionally runs them once as a serverless one-time run.
 *
 * Run from backend/:
 *   npx tsx ../scripts/ops/warehouse-deploy.ts              # upload and run
 *   npx tsx ../scripts/ops/warehouse-deploy.ts --upload     # upload only
 *   npx tsx ../scripts/ops/warehouse-deploy.ts --catalog <path/to/catalog_standardized_v2.csv>
 */
import '../../backend/node_modules/dotenv/config'
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '../..')
const PROJECT = path.join(ROOT, 'databricks_updated_2/medshield_project')
// Decision 073: numbered workspace layout. Notebooks are listed in the order the refresh job runs them.
const LOCAL = path.join(PROJECT, '03_warehouse_refresh')
const BASE = '/Workspace/medshield/03_warehouse_refresh'
const NOTEBOOKS = ['02_reference_area', '03_reference_catalog', '04_product_marts', '05_dq_followups', '06_data_quality']
const SQL = [
  'area_classification_20261118.sql',
  'area_classification_v2_20261119.sql',
  'area_region_names_20261129.sql',
  'area_pharma_quezon_20261129.sql',
  'area_names_20261129.sql',
  'area_region_confirmed_20261129.sql',
  'data_quality_checks_20261129.sql',
  'approved_unpriced_estimates_20261130.sql',
  'contract_totals_20261205.sql',
]

function argValue(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag)
  return idx >= 0 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined
}

const catalogArg = argValue('--catalog')
const defaultCatalog = path.join(ROOT, 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv')
const catalogPath = catalogArg ? path.resolve(catalogArg) : defaultCatalog
const DATA = existsSync(catalogPath) ? [catalogPath] : []

const h = {Authorization: `Bearer ${process.env.DATABRICKS_TOKEN}`, 'Content-Type': 'application/json'}
const call = async (method: string, p: string, body?: unknown) => {
  const r = await fetch(new URL(p, process.env.DATABRICKS_HOST), {
    method,
    headers: h,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await r.text()
  if (!r.ok) throw new Error(`${method} ${p} ${r.status}: ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : {}
}
const b64 = (file: string) => readFileSync(file).toString('base64')
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

;(async () => {
  if (!process.env.DATABRICKS_HOST || !process.env.DATABRICKS_TOKEN) {
    throw new Error('DATABRICKS_HOST and DATABRICKS_TOKEN must be configured in backend/.env or the environment')
  }
  if (catalogArg && !existsSync(catalogPath)) {
    throw new Error(`Catalog file not found: ${catalogPath}`)
  }
  for (const dir of [BASE, `${BASE}/sql`, `${BASE}/data`]) await call('POST', '/api/2.0/workspace/mkdirs', {path: dir})
  for (const n of NOTEBOOKS) {
    await call('POST', '/api/2.0/workspace/import', {
      path: `${BASE}/${n}`,
      format: 'SOURCE',
      language: 'PYTHON',
      overwrite: true,
      content: b64(path.join(LOCAL, n + '.py')),
    })
  }
  for (const f of SQL) {
    await call('POST', '/api/2.0/workspace/import', {
      path: `${BASE}/sql/${f}`,
      format: 'RAW',
      overwrite: true,
      content: b64(path.join(LOCAL, 'sql', f)),
    })
  }
  for (const f of DATA) {
    await call('POST', '/api/2.0/workspace/import', {
      path: `${BASE}/data/${path.basename(f)}`,
      format: 'RAW',
      overwrite: true,
      content: b64(f),
    })
  }
  console.log(`uploaded ${NOTEBOOKS.length} notebooks, ${SQL.length} SQL files, ${DATA.length} data file(s) to ${BASE}`)
  if (!DATA.length) console.log('note: catalog CSV not found locally; remote catalog file was left unchanged (pass --catalog <path> to upload)')
  if (process.argv.includes('--upload')) return

  const tasks = NOTEBOOKS.map((n, i) => ({
    task_key: n,
    notebook_task: {notebook_path: `${BASE}/${n}`, source: 'WORKSPACE'},
    ...(i ? {depends_on: [{task_key: NOTEBOOKS[i - 1]}]} : {}),
  }))
  const {run_id} = await call('POST', '/api/2.1/jobs/runs/submit', {
    run_name: 'medshield warehouse refresh (area, catalog, product marts, data quality)',
    tasks,
  })
  console.log('run', run_id)
  let run: any
  for (;;) {
    run = await call('GET', `/api/2.1/jobs/runs/get?run_id=${run_id}`)
    const s = run.state
    console.log(
      new Date().toISOString().slice(11, 19),
      s.life_cycle_state,
      s.result_state ?? '',
      (run.tasks ?? []).map((t: any) => `${t.task_key}:${t.state.life_cycle_state}${t.state.result_state ? '/' + t.state.result_state : ''}`).join(' '),
    )
    if (['TERMINATED', 'SKIPPED', 'INTERNAL_ERROR'].includes(s.life_cycle_state)) break
    await sleep(20000)
  }
  const results = []
  for (const t of run.tasks ?? []) {
    const out = await call('GET', `/api/2.1/jobs/runs/get-output?run_id=${t.run_id}`).catch(e => ({error: String(e)}))
    let receipt: unknown = out.notebook_output?.result ?? null
    try { receipt = receipt ? JSON.parse(String(receipt)) : null } catch { /* keep text */ }
    results.push({task: t.task_key, result_state: t.state.result_state, error: out.error ?? null, receipt})
  }
  const summary = {run_id, run_page_url: run.run_page_url, result_state: run.state.result_state, finished_at: new Date().toISOString(), tasks: results}
  const receiptPath = path.resolve(argValue('--receipt') ?? path.join(ROOT, 'tmp/warehouse_deploy_receipt.json'))
  mkdirSync(path.dirname(receiptPath), {recursive: true})
  writeFileSync(receiptPath, JSON.stringify(summary, null, 2) + '\n')
  console.log('receipt written to', receiptPath)
  console.log(JSON.stringify(results.map(r => ({task: r.task, state: r.result_state, pass: (r.receipt as any)?.pass ?? null, error: r.error ? String(r.error).slice(0, 300) : null})), null, 1))
  if (run.state.result_state !== 'SUCCESS') process.exit(1)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
