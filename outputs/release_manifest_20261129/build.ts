/**
 * Builds workspace.medshield_warehouse.release_manifest_v1 (decision 054): the expected values that gateway checks compare
 * against, computed from the loaded warehouse with the same code the gateway uses.
 *
 * Run from backend/ after the reload steps of docs/WAREHOUSE_RELOAD_RUNBOOK.md:
 *   npx tsx ../outputs/release_manifest_20261129/build.ts                    # dry run: print computed vs stored values
 *   npx tsx ../outputs/release_manifest_20261129/build.ts --approve "Name"   # write the manifest, recording who approved it
 * Review the dry-run differences before approving: a changed value means the data or catalog changed.
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql, CATALOG_V2_TABLE} from '../../backend/src/originalItemizedSource'
import {catalogCategorySha, computeMedicineWatchlist} from '../../backend/src/medicineWatchlist'
import {RELEASE_MANIFEST, MANIFEST_KEYS, parseManifest, type Manifest} from '../../backend/src/releaseManifest'

const s = (v: string) => `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
;(async () => {
  const approveAt = process.argv.indexOf('--approve'), approver = approveAt > 0 ? process.argv[approveAt + 1] : null
  if (approveAt > 0 && !approver) throw new Error('--approve needs a name')
  const release = await readOriginalItemizedRelease(ex)
  const g = (await ex(`SELECT CAST(COUNT(*) AS STRING) n, CAST(SUM(CASE WHEN is_net_sales_eligible THEN net_sales END) AS STRING) net,
    DATE_FORMAT(MAX(date_delivered), 'yyyy-MM') latest FROM ${originalItemizedFactSql(release, 'itemized')}`, {rowLimit: 1})).rows[0]
  const catalog = (await ex(`SELECT product_label, reporting_category FROM ${CATALOG_V2_TABLE}`, {rowLimit: 7000})).rows
  const watch = await computeMedicineWatchlist(ex, null)
  const computed: Manifest = {
    gold_rows: String(g.n), gold_eligible_net: Number(g.net).toFixed(2), gold_latest_month: String(g.latest),
    catalog_category_sha256: catalogCategorySha(catalog),
    watchlist_hits: String(watch.evaluation.hits), watchlist_baseline_hits: String(watch.evaluation.baseline_hits),
    watchlist_slots: String(watch.evaluation.slots), watchlist_eligible_sellers: String(watch.evaluation.eligible_sellers),
  }
  let stored: Manifest | null = null
  try { stored = parseManifest((await ex(`SELECT manifest_key, manifest_value FROM ${RELEASE_MANIFEST}`, {rowLimit: 100})).rows) } catch { stored = null }
  const diff = MANIFEST_KEYS.filter(k => stored?.[k] !== computed[k]).map(k => ({key: k, stored: stored?.[k] ?? null, computed: computed[k]}))
  console.log(JSON.stringify({dataset_id: release.dataset_id, computed, changed: diff}, null, 2))
  if (!approver) { console.log('Dry run: nothing written. Re-run with --approve "Name" to write the manifest.'); return }
  const at = new Date().toISOString()
  await ex(`CREATE OR REPLACE TABLE ${RELEASE_MANIFEST} (manifest_key STRING, manifest_value STRING, dataset_id STRING, approved_by STRING, computed_at STRING)
    COMMENT 'Release manifest (decision 054): expected values for gateway checks, computed from the loaded warehouse. Rebuild with outputs/release_manifest_20261129/build.ts.'`, {rowLimit: 1})
  await ex(`INSERT INTO ${RELEASE_MANIFEST} VALUES ${MANIFEST_KEYS.map(k => `(${[k, computed[k], release.dataset_id, approver, at].map(s).join(', ')})`).join(', ')}`, {rowLimit: 1})
  const check = parseManifest((await ex(`SELECT manifest_key, manifest_value FROM ${RELEASE_MANIFEST}`, {rowLimit: 100})).rows)
  const pass = MANIFEST_KEYS.every(k => check[k] === computed[k])
  const receipt = {written_at: at, approved_by: approver, dataset_id: release.dataset_id, manifest: computed, changed_from_previous: diff, pass}
  writeFileSync(path.join(__dirname, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n'); console.log(JSON.stringify({pass}))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
