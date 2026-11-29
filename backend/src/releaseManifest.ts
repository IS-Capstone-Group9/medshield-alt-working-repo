import {executeDatabricksStatement} from './databricks'

/**
 * Release manifest (decision 054): expected values that gateway checks compare against, stored in Databricks instead of
 * code. outputs/release_manifest_20261129/build.ts recomputes them from the loaded warehouse after a reload; a mismatch
 * at request time still fails the affected panel with no substitute values.
 */
export const RELEASE_MANIFEST = 'workspace.medshield_warehouse.release_manifest_v1'

export const MANIFEST_KEYS = ['gold_rows', 'gold_eligible_net', 'gold_latest_month', 'catalog_category_sha256',
  'watchlist_hits', 'watchlist_baseline_hits', 'watchlist_slots', 'watchlist_eligible_sellers'] as const
export type ManifestKey = typeof MANIFEST_KEYS[number]
export type Manifest = Record<ManifestKey, string>

export function parseManifest(rows: Array<Record<string, string | null>>): Manifest {
  const out: Partial<Manifest> = {}
  for (const r of rows) {
    const key = String(r.manifest_key) as ManifestKey
    if (!(MANIFEST_KEYS as readonly string[]).includes(key)) continue
    if (out[key] !== undefined || !r.manifest_value) throw new Error('Invalid release manifest')
    out[key] = r.manifest_value
  }
  for (const k of MANIFEST_KEYS) if (out[k] === undefined) throw new Error(`Release manifest is missing ${k}`)
  return out as Manifest
}

export async function readReleaseManifest(execute = executeDatabricksStatement) {
  return parseManifest((await execute(`SELECT manifest_key, manifest_value FROM ${RELEASE_MANIFEST}`, {rowLimit: 100})).rows)
}
