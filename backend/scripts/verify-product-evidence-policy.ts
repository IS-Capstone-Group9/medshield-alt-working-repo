/** Read-only Gold verification; persists aggregate checks and source identity only. */
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {config} from 'dotenv'
import {executeDatabricksStatement} from '../src/databricks'
import {readPrescriptivePolicy} from '../src/prescriptivePolicy'

config({path: process.env.MEDSHIELD_ENV_FILE || path.resolve(__dirname, '../.env')})

async function main() {
  let sales: Record<string, string | null>[] = [], mapping: Record<string, string> = {}
  const execute: typeof executeDatabricksStatement = async (sql, options) => {
    const result = await executeDatabricksStatement(sql, options)
    if (sql.startsWith('SELECT normalized_product')) sales = result.rows
    if (sql.startsWith('SELECT mapping_sha256')) mapping = JSON.parse(String(result.rows[0].payload_json)).families
    return result
  }
  const result = await readPrescriptivePolicy(14, execute)
  for (const family of result.families) {
    const rows = sales.filter(r => mapping[String(r.normalized_product)] === family.family && r.cost_php !== null && r.margin_basis_php !== null)
    const cost = rows.reduce((n, r) => n + Number(r.cost_php), 0), basis = rows.reduce((n, r) => n + Number(r.margin_basis_php), 0)
    assert.equal(family.cost_share, basis > 0 && cost >= 0 ? Number((cost / basis).toFixed(4)) : null)
    assert.equal(family.unit_reference.implied_order_up_to_units, null)
  }
  assert.equal(result.procurement_approved, false)
  const root = path.resolve(__dirname, '../..')
  const files = ['backend/src/prescriptivePolicy.ts', 'backend/src/productEvidencePolicy.ts', 'backend/src/originalResearch.ts',
    'backend/src/descriptiveCatalog.ts', 'backend/src/salesDiagnostics.ts', 'frontend/services/api/prescriptive-policy-panel.ts']
  const summary = {checked_at: new Date().toISOString(), kind: 'read_only_live_gold', source: result.source,
    mapping_sha256: result.mapping.sha256, policy_version: result.policy_version, origin: result.origin_period,
    families: result.families.length, reconciled_family_cost_shares: result.families.length,
    cost_covered_families: result.totals.cost_covered_families, mapping_status: result.mapping_coverage.status,
    unmapped_labels: result.mapping_coverage.unmapped_products.length, limited_history_families: result.mapping_coverage.limited_history_families.length,
    physical_order_quantities: 'all_null', procurement_approved: result.procurement_approved,
    source_hashes: Object.fromEntries(files.map(file => [file, createHash('sha256').update(readFileSync(path.join(root, file))).digest('hex')]))}
  const output = path.join(root, 'outputs/product_evidence_policy_20261118')
  mkdirSync(output, {recursive: true})
  writeFileSync(path.join(output, 'live_verification.json'), JSON.stringify(summary, null, 2) + '\n')
  console.log(JSON.stringify(summary))
}
main().catch(() => {console.error('Live Gold product-policy verification failed; no fallback used.'); process.exitCode = 1})
