/**
 * Prescriptive unit-cost and scenario reference, read from Databricks Gold (decision 073).
 *
 * The reference is a dated snapshot (as of 2026-09) built by
 * outputs/prescriptive_unit_cost_reference_20261117/build_reference.py. It used to be compiled into the gateway; it now
 * lives in one immutable Gold row so Databricks stays the only source of served numbers. The gateway accepts it only at
 * Delta version 0 and only when the payload hashes to the pinned SHA-256; anything else fails closed.
 */
import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'

export const UNIT_COST_REFERENCE_TABLE = 'workspace.medshield_warehouse.reference_prescriptive_unit_cost_v1'
export const PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256 = '49a71278ee5ec04af6d6fb7eccd1aa6edf0361880da048700f9690309fb160fd' as const
const SCHEMA_VERSION = 'prescriptive_unit_cost_reference_v1'

export type UnitReferenceTier =
  | 'confirmed_scope'
  | 'catalog_single_container'
  | 'catalog_multi_container'
  | 'historical_modal_cp'
  | 'unresolved'

export type FamilyUnitCostEntry = {
  cost_share: number
  cost_basis: 'recorded_family_tp' | 'company_average_0.4097'
  monthly_demand_recorded_qty: number | null
  tier: UnitReferenceTier
  badge: string
  presentation: string
  reference_price_php: number | null
  units_per_pack: number | null
}

export type ProductScenarioReferenceEntry = {
  monthly_recorded_qty: number | null
  observed_months_12m: number
  median_tp_php: number | null
  median_cp_php: number | null
  assumed_units_per_pack: number
  assumed_pack_cost_php: number
  assumed_unit_label: string
  reference_basis: string
}

export type UnitCostReference = {
  sha256: string
  asOfPeriod: string
  families: Record<string, FamilyUnitCostEntry>
  products: Record<string, ProductScenarioReferenceEntry>
}

export class UnitCostReferenceError extends Error {}

/** Verify and parse the stored payload text. Throws unless it hashes to the pinned SHA-256 and has the v1 shape. */
export function parseUnitCostReference(payload: string): UnitCostReference {
  const sha256 = createHash('sha256').update(payload, 'utf8').digest('hex')
  if (sha256 !== PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256) throw new UnitCostReferenceError('Unit-cost reference does not match its pinned checksum')
  const parsed = JSON.parse(payload) as Record<string, unknown>
  const families = parsed.family_references, products = parsed.product_references
  if (parsed.schema_version !== SCHEMA_VERSION || typeof parsed.as_of_period !== 'string'
    || !families || typeof families !== 'object' || !products || typeof products !== 'object') {
    throw new UnitCostReferenceError('Unit-cost reference has an unexpected shape')
  }
  return {
    sha256,
    asOfPeriod: parsed.as_of_period,
    families: families as Record<string, FamilyUnitCostEntry>,
    products: products as Record<string, ProductScenarioReferenceEntry>,
  }
}

async function loadUnitCostReference(execute: typeof executeDatabricksStatement): Promise<UnitCostReference> {
  const [saved, history] = await Promise.all([
    execute(`SELECT reference_sha256, payload_json FROM ${UNIT_COST_REFERENCE_TABLE}`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${UNIT_COST_REFERENCE_TABLE} LIMIT 1`, {rowLimit: 1}),
  ])
  if (history.rows[0]?.version !== '0' || saved.rows.length !== 1 || saved.rows[0].reference_sha256 !== PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256) {
    throw new UnitCostReferenceError('Unit-cost reference table changed or missing')
  }
  return parseUnitCostReference(String(saved.rows[0].payload_json ?? ''))
}

let shared: Promise<UnitCostReference> | undefined

/** The reference is immutable, so one verified read is shared for the process; a failure is never kept. */
export function readUnitCostReference(execute = executeDatabricksStatement): Promise<UnitCostReference> {
  if (execute !== executeDatabricksStatement) return loadUnitCostReference(execute)
  shared ??= loadUnitCostReference(execute).catch(error => { shared = undefined; throw error })
  return shared
}
