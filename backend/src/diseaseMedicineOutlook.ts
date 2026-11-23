import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'

/**
 * Disease & Weather Medicine Outlook (decision 033; outputs/disease_outlook_20261123). Expected reported cases next month
 * per province (dengue: Stage 1 case forecast, weather adds no skill; leptospirosis/typhoid: risk-calendar scenario) and the
 * territory medicine need they imply (protocol map v0.1, source-checked, not clinically reviewed). Saved once as a
 * hash-pinned one-row table. This is territory need, never a MedShield sales forecast, and authorizes no purchase.
 */
export const OUTLOOK_BINDING = {
  table: 'workspace.medshield_warehouse.reference_disease_medicine_outlook_3aa6f7a932a7c4a1_candidate',
  payloadSha256: '3aa6f7a932a7c4a10c142066d5282e31f9390992eb5ed84505b653557ba15b65',
} as const

type CaseRow = {province: string; disease: string; basis: string; cases_low: number; cases_mid: number; cases_high: number; cases_per_100k_mid: number}
type NeedRow = {province: string; disease: string; generic: string; product: string; unit: string; catalogue_status: string
  protocol_verification: string; units_low: number; units_mid: number; units_high: number}
export type OutlookPayload = {schema_version: string; status: string; evidence: string; decision: string; month: string; label: string
  stage1_sha256: string; protocol_sha256: string; protocol_status: string; cases: CaseRow[]; province_need: NeedRow[]
  evidence_types: Record<string, string>; sales_forecast: false; procurement_approved: false}

const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0

export function parseOutlookPayload(raw: string): OutlookPayload {
  if (createHash('sha256').update(raw).digest('hex') !== OUTLOOK_BINDING.payloadSha256) throw new Error('Outlook payload hash mismatch')
  const p = JSON.parse(raw)
  if (p.schema_version !== 'disease_medicine_outlook_v1' || p.sales_forecast !== false || p.procurement_approved !== false
    || !/^\d{4}-\d{2}$/.test(p.month) || !Array.isArray(p.cases) || !Array.isArray(p.province_need)) throw new Error('Unexpected outlook payload')
  if (!p.cases.every((c: CaseRow) => finite(c.cases_low) && finite(c.cases_mid) && finite(c.cases_high) && c.cases_low <= c.cases_mid && c.cases_mid <= c.cases_high))
    throw new Error('Outlook case ranges invalid')
  if (!p.province_need.every((n: NeedRow) => finite(n.units_low) && finite(n.units_mid) && finite(n.units_high))) throw new Error('Outlook need values invalid')
  return p
}

export function buildDiseaseMedicineOutlook(payload: OutlookPayload) {
  const sum = new Map<string, {disease: string; generic: string; product: string; unit: string; catalogue_status: string; protocol_verification: string
    units_low: number; units_mid: number; units_high: number}>()
  for (const n of payload.province_need) {
    const key = `${n.disease}|${n.generic}|${n.product}`
    const t = sum.get(key) ?? {disease: n.disease, generic: n.generic, product: n.product, unit: n.unit, catalogue_status: n.catalogue_status,
      protocol_verification: n.protocol_verification, units_low: 0, units_mid: 0, units_high: 0}
    t.units_low += n.units_low; t.units_mid += n.units_mid; t.units_high += n.units_high; sum.set(key, t)
  }
  const diseases = [...new Set(payload.cases.map(c => c.disease))].map(disease => {
    const rows = payload.cases.filter(c => c.disease === disease)
    return {disease, basis: rows[0].basis, cases_low: rows.reduce((s, c) => s + c.cases_low, 0), cases_mid: rows.reduce((s, c) => s + c.cases_mid, 0),
      cases_high: rows.reduce((s, c) => s + c.cases_high, 0)}
  })
  return {status: 'disease_medicine_outlook_candidate', evidence: payload.evidence, decision: payload.decision, month: payload.month, label: payload.label,
    source: {payload_sha256: OUTLOOK_BINDING.payloadSha256, stage1_sha256: payload.stage1_sha256, protocol_sha256: payload.protocol_sha256},
    protocol_status: payload.protocol_status, diseases, provinces: payload.cases,
    territory_need: [...sum.values()].sort((a, b) => a.disease.localeCompare(b.disease) || b.units_mid - a.units_mid),
    province_need: payload.province_need, evidence_types: payload.evidence_types,
    interpretation: 'territory_medicine_need_not_medshield_sales', sales_forecast: false, procurement_approved: false}
}

export async function readDiseaseMedicineOutlook(execute = executeDatabricksStatement) {
  const [table, history] = await Promise.all([
    execute(`SELECT payload_sha256, payload_json FROM ${OUTLOOK_BINDING.table}`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${OUTLOOK_BINDING.table} LIMIT 1`, {rowLimit: 1}),
  ])
  if (history.rows[0]?.version !== '0' || table.rows.length !== 1 || table.rows[0].payload_sha256 !== OUTLOOK_BINDING.payloadSha256)
    throw new Error('Outlook table changed or missing')
  return buildDiseaseMedicineOutlook(parseOutlookPayload(String(table.rows[0].payload_json)))
}
