/** Uploads classify_itemized_20261130 and runs it (silver then gold) once on serverless. Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
const h = {Authorization: `Bearer ${process.env.DATABRICKS_TOKEN}`, 'Content-Type': 'application/json'}
const call = async (method: string, p: string, body?: unknown) => { const r = await fetch(new URL(p, process.env.DATABRICKS_HOST), {method, headers: h, body: body === undefined ? undefined : JSON.stringify(body)}); const t = await r.text(); if (!r.ok) throw new Error(`${p} ${r.status}: ${t.slice(0, 300)}`); return t ? JSON.parse(t) : {} }
const NB = '/Workspace/medshield/medshield_project/original_source_20261130/classify_itemized_20261130'
;(async () => {
  await call('POST', '/api/2.0/workspace/mkdirs', {path: path.posix.dirname(NB)})
  await call('POST', '/api/2.0/workspace/import', {path: NB, format: 'SOURCE', language: 'PYTHON', overwrite: true,
    content: readFileSync(path.resolve(__dirname, '../../databricks_updated_2/medshield_project/original_source_20261130/classify_itemized_20261130.py')).toString('base64')})
  const {run_id} = await call('POST', '/api/2.1/jobs/runs/submit', {run_name: 'medshield classification release v2 (ece3e324e4fadfef)', tasks: [
    {task_key: 'classify_silver_v2', notebook_task: {notebook_path: NB, source: 'WORKSPACE', base_parameters: {layer: 'silver'}}},
    {task_key: 'classify_gold_v2', depends_on: [{task_key: 'classify_silver_v2'}], notebook_task: {notebook_path: NB, source: 'WORKSPACE', base_parameters: {layer: 'gold'}}}]})
  let run: any
  for (;;) { run = await call('GET', `/api/2.1/jobs/runs/get?run_id=${run_id}`); if (['TERMINATED', 'SKIPPED', 'INTERNAL_ERROR'].includes(run.state.life_cycle_state)) break; await new Promise(r => setTimeout(r, 20000)) }
  const tasks = []
  for (const t of run.tasks) { const o = await call('GET', `/api/2.1/jobs/runs/get-output?run_id=${t.run_id}`).catch(e => ({error: String(e)})); tasks.push({task: t.task_key, state: t.state.result_state, error: o.error ?? null, output: o.notebook_output?.result ?? null}) }
  const receipt = {run_id, run_page_url: run.run_page_url, result_state: run.state.result_state, tasks}
  writeFileSync(path.join(__dirname, 'classify_v2_receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(JSON.stringify(receipt, null, 1).slice(0, 2500))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
