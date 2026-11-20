/** Uploads area_classification_v2_20261119.sql to /Workspace/medshield/medshield_project/ (overwrite). Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readFileSync} from 'node:fs'
import path from 'node:path'
const file = 'area_classification_v2_20261119.sql', target = `/Workspace/medshield/medshield_project/${file}`
const content = readFileSync(path.resolve(__dirname, '../../databricks_updated_2/medshield_project', file)).toString('base64')
const h = {Authorization: `Bearer ${process.env.DATABRICKS_TOKEN}`, 'Content-Type': 'application/json'}
;(async () => {
  const r = await fetch(new URL('/api/2.0/workspace/import', process.env.DATABRICKS_HOST), {method: 'POST', headers: h, body: JSON.stringify({path: target, format: 'AUTO', content, overwrite: true})})
  if (!r.ok) throw new Error(`import ${r.status}`)
  const s = await fetch(new URL(`/api/2.0/workspace/get-status?path=${encodeURIComponent(target)}`, process.env.DATABRICKS_HOST), {headers: h})
  const j = await s.json() as {path?: string; object_type?: string}; console.log(s.status, j.path, j.object_type)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
