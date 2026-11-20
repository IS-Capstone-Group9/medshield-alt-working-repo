/**
 * Mirrors the scripts, SQL and runbook behind the 17-21 November 2026 analytical outputs to the Databricks workspace
 * (/Workspace/medshield/medshield_project/analytics_20261121/), for review there. The repository stays the source of truth.
 * Run from backend/:  npx tsx ../outputs/analytics_workspace_sync_20261121/upload.ts
 */
import '../../backend/node_modules/dotenv/config'
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
const ROOT = path.resolve(__dirname, '../..'), BASE = '/Workspace/medshield/medshield_project/analytics_20261121'
const FILES: Record<string, string[]> = {
  area_classification: ['databricks_updated_2/medshield_project/area_classification_20261118.sql', 'databricks_updated_2/medshield_project/area_classification_v2_20261119.sql',
    'outputs/area_classification_20261118/run_v2.ts', 'outputs/business_line_location_20261120/estimate.py', 'outputs/business_line_location_20261120/load_warehouse.ts'],
  catalog_units: ['outputs/catalog_standardization_20261119/standardize.py', 'outputs/catalog_standardization_20261119/research_top200.py',
    'outputs/catalog_standardization_20261119/finalize_catalog.py', 'outputs/catalog_standardization_20261119/billed_unit_v2.py',
    'outputs/catalog_standardization_20261119/product_unit_breakdown.py', 'outputs/catalog_standardization_20261119/unit_strength_check.py',
    'outputs/catalog_standardization_20261119/load_warehouse.ts'],
  decomposition: ['outputs/decomposition_20261120/extract.ts', 'outputs/decomposition_20261120/decompose.py', 'outputs/decomposition_20261120/load_warehouse.ts'],
  ingredient_segments: ['outputs/ingredient_segments_20261120/run.py', 'outputs/ingredient_segments_20261120/load_warehouse.ts'],
  external_sources: ['outputs/external_sources_20261118/scripts/build.py', 'outputs/external_sources_20261118/scripts/validate_rsi.py', 'outputs/external_sources_20261118/scripts/load_warehouse.ts'],
  gateway_logic: ['backend/src/quarterlyRange.ts', 'backend/src/decompositionInsights.ts', 'backend/src/activeIngredientDemand.ts', 'backend/src/areaClassification.ts'],
  docs: ['docs/NEW_MONTH_REFRESH_RUNBOOK.md'],
}
const h = {Authorization: `Bearer ${process.env.DATABRICKS_TOKEN}`, 'Content-Type': 'application/json'}
const api = (p: string, body: unknown) => fetch(new URL(p, process.env.DATABRICKS_HOST), {method: 'POST', headers: h, body: JSON.stringify(body)})
;(async () => {
  const receipt: {path: string; status: number}[] = []
  for (const [dir, files] of Object.entries(FILES)) {
    const folder = `${BASE}/${dir}`; const mk = await api('/api/2.0/workspace/mkdirs', {path: folder}); if (!mk.ok) throw new Error(`mkdirs ${mk.status}`)
    for (const f of files) {
      const src = path.join(ROOT, f); if (!existsSync(src)) { receipt.push({path: f, status: -1}); continue }
      const target = `${folder}/${path.basename(f)}`
      const r = await api('/api/2.0/workspace/import', {path: target, format: 'AUTO', content: readFileSync(src).toString('base64'), overwrite: true})
      receipt.push({path: target, status: r.status})
    }
  }
  writeFileSync(path.join(__dirname, 'receipt.json'), JSON.stringify({uploaded_at: new Date().toISOString(), files: receipt}, null, 1) + '\n')
  const bad = receipt.filter(r => r.status !== 200); console.log(`uploaded ${receipt.length - bad.length}/${receipt.length}`, bad.length ? bad : '')
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
