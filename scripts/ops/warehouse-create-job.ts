/**
 * Creates or updates the Databricks job "medshield-warehouse-refresh" from
 * databricks_updated_2/jobs/medshield_warehouse_refresh.job.json and optionally runs it once.
 *
 * Run from backend/ after warehouse-deploy.ts --upload:
 *   npx tsx ../scripts/ops/warehouse-create-job.ts [--no-run] [--receipt <path>]
 */
import '../../backend/node_modules/dotenv/config'
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '../..')

function argValue(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag)
  return idx >= 0 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined
}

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
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

;(async () => {
  if (!process.env.DATABRICKS_HOST || !process.env.DATABRICKS_TOKEN) {
    throw new Error('DATABRICKS_HOST and DATABRICKS_TOKEN must be configured in backend/.env or the environment')
  }
  const spec = JSON.parse(readFileSync(path.join(ROOT, 'databricks_updated_2/jobs/medshield_warehouse_refresh.job.json'), 'utf8'))
  delete spec._operator_notes
  const existing = (await call('GET', `/api/2.1/jobs/list?name=${encodeURIComponent(spec.name)}`)).jobs ?? []
  let jobId: number
  if (existing.length) {
    jobId = existing[0].job_id
    await call('POST', '/api/2.1/jobs/reset', {job_id: jobId, new_settings: spec})
    console.log('updated job', jobId)
  } else {
    jobId = (await call('POST', '/api/2.1/jobs/create', spec)).job_id
    console.log('created job', jobId)
  }
  if (process.argv.includes('--no-run')) return
  const {run_id} = await call('POST', '/api/2.1/jobs/run-now', {job_id: jobId})
  let run: any
  for (;;) {
    run = await call('GET', `/api/2.1/jobs/runs/get?run_id=${run_id}`)
    const s = run.state
    console.log(
      new Date().toISOString().slice(11, 19),
      s.life_cycle_state,
      s.result_state ?? '',
      (run.tasks ?? []).map((t: any) => `${t.task_key}:${t.state.result_state ?? t.state.life_cycle_state}`).join(' '),
    )
    if (['TERMINATED', 'SKIPPED', 'INTERNAL_ERROR'].includes(s.life_cycle_state)) break
    await sleep(20000)
  }
  const tasks = []
  for (const t of run.tasks ?? []) {
    const out = await call('GET', `/api/2.1/jobs/runs/get-output?run_id=${t.run_id}`).catch(e => ({error: String(e)}))
    tasks.push({task: t.task_key, result_state: t.state.result_state, error: out.error ?? null, output: String(out.notebook_output?.result ?? '').slice(0, 2000)})
  }
  const receipt = {job_id: jobId, run_id, run_page_url: run.run_page_url, result_state: run.state.result_state, finished_at: new Date().toISOString(), tasks}
  const receiptPath = path.resolve(argValue('--receipt') ?? path.join(ROOT, 'tmp/warehouse_job_receipt.json'))
  mkdirSync(path.dirname(receiptPath), {recursive: true})
  writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n')
  console.log('receipt written to', receiptPath)
  console.log(JSON.stringify(tasks.map(t => ({task: t.task, state: t.result_state, error: t.error ? String(t.error).slice(0, 200) : null})), null, 1))
  if (run.state.result_state !== 'SUCCESS') process.exit(1)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
