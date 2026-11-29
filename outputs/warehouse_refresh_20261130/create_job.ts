/**
 * Creates or updates the Databricks job "medshield-warehouse-refresh" from
 * databricks_updated_2/jobs/medshield_warehouse_refresh.job.json and runs it once. Writes job_receipt.json.
 * Run from backend/ after deploy.ts --upload:  npx tsx ../outputs/warehouse_refresh_20261130/create_job.ts [--no-run]
 */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const h = {Authorization: `Bearer ${process.env.DATABRICKS_TOKEN}`, 'Content-Type': 'application/json'}
const call = async (method: string, p: string, body?: unknown) => {
  const r = await fetch(new URL(p, process.env.DATABRICKS_HOST), {method, headers: h, body: body === undefined ? undefined : JSON.stringify(body)})
  const text = await r.text(); if (!r.ok) throw new Error(`${method} ${p} ${r.status}: ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : {}
}
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

;(async () => {
  const spec = JSON.parse(readFileSync(path.resolve(__dirname, '../../databricks_updated_2/jobs/medshield_warehouse_refresh.job.json'), 'utf8'))
  delete spec._operator_notes
  const existing = (await call('GET', `/api/2.1/jobs/list?name=${encodeURIComponent(spec.name)}`)).jobs ?? []
  let jobId: number
  if (existing.length) { jobId = existing[0].job_id; await call('POST', '/api/2.1/jobs/reset', {job_id: jobId, new_settings: spec}); console.log('updated job', jobId) }
  else { jobId = (await call('POST', '/api/2.1/jobs/create', spec)).job_id; console.log('created job', jobId) }
  if (process.argv.includes('--no-run')) return
  const {run_id} = await call('POST', '/api/2.1/jobs/run-now', {job_id: jobId})
  let run: any
  for (;;) {
    run = await call('GET', `/api/2.1/jobs/runs/get?run_id=${run_id}`)
    const s = run.state; console.log(new Date().toISOString().slice(11, 19), s.life_cycle_state, s.result_state ?? '', (run.tasks ?? []).map((t: any) => `${t.task_key}:${t.state.result_state ?? t.state.life_cycle_state}`).join(' '))
    if (['TERMINATED', 'SKIPPED', 'INTERNAL_ERROR'].includes(s.life_cycle_state)) break
    await sleep(20000)
  }
  const tasks = []
  for (const t of run.tasks ?? []) {
    const out = await call('GET', `/api/2.1/jobs/runs/get-output?run_id=${t.run_id}`).catch(e => ({error: String(e)}))
    tasks.push({task: t.task_key, result_state: t.state.result_state, error: out.error ?? null, output: String(out.notebook_output?.result ?? '').slice(0, 2000)})
  }
  const receipt = {job_id: jobId, run_id, run_page_url: run.run_page_url, result_state: run.state.result_state, finished_at: new Date().toISOString(), tasks}
  writeFileSync(path.join(__dirname, 'job_receipt.json'), JSON.stringify(receipt, null, 2) + '\n')
  console.log(JSON.stringify(tasks.map(t => ({task: t.task, state: t.result_state, error: t.error ? String(t.error).slice(0, 200) : null})), null, 1))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
