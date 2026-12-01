import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {INGREDIENT_SEGMENTS, READINGS, planningReading, type Reading} from './ingredientSegments'
import {DISEASE_EVIDENCE_BINDING, readDiseaseEvidenceRows, type DiseaseEvidenceRow} from './diseaseEvidence'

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

/**
 * Item 4 (disease preparedness plan): each needed generic carries MedShield's own demand pattern from ingredient segments
 * v1 (decision 024), matched by exact normalized generic name only. No fuzzy match: an unmatched generic is "not_classified".
 * If the segments table cannot be read, the outlook still serves and every row says "unavailable"; no pattern is guessed.
 */
type SegmentRow = Record<string, string | null>
const norm = (v: string) => v.trim().toLowerCase().replace(/\s+/g, ' ')
export function medshieldPattern(generic: string, segments: SegmentRow[] | null) {
  if (!segments) return {match: 'unavailable' as const, pattern: null}
  const s = segments.find(r => norm(String(r.ingredient)) === norm(generic))
  if (!s) return {match: 'not_classified' as const, pattern: null}
  const large = s.large_order_led_w2 === 'true', reading: Reading = planningReading(String(s.pattern_w2), large)
  return {match: 'exact_generic' as const, pattern: {abc: String(s.abc_w2), demand_pattern: String(s.pattern_w2), large_order_led: large, reading, reading_label: READINGS[reading].label}}
}

export function buildDiseaseMedicineOutlook(
  payload: OutlookPayload,
  segments: SegmentRow[] | null = null,
  benchmarks: DiseaseEvidenceRow[] | null = null,
) {
  const sum = new Map<string, {disease: string; generic: string; product: string; unit: string; catalogue_status: string; protocol_verification: string
    units_low: number; units_mid: number; units_high: number}>()
  for (const n of payload.province_need) {
    const key = `${n.disease}|${n.generic}|${n.product}`
    const t = sum.get(key) ?? {disease: n.disease, generic: n.generic, product: n.product, unit: n.unit, catalogue_status: n.catalogue_status,
      protocol_verification: n.protocol_verification, units_low: 0, units_mid: 0, units_high: 0}
    t.units_low += n.units_low; t.units_mid += n.units_mid; t.units_high += n.units_high; sum.set(key, t)
  }
  const benchByDisease = new Map((benchmarks ?? []).map((b) => [norm(b.disease), b]))
  const diseases = [...new Set(payload.cases.map(c => c.disease))].map(disease => {
    const rows = payload.cases.filter(c => c.disease === disease)
    const bench = benchByDisease.get(norm(disease))
    return {
      disease, basis: rows[0].basis,
      cases_low: rows.reduce((s, c) => s + c.cases_low, 0),
      cases_mid: rows.reduce((s, c) => s + c.cases_mid, 0),
      cases_high: rows.reduce((s, c) => s + c.cases_high, 0),
      literature_consistency: bench ? bench.consistency : (benchmarks ? 'not_benchmarked' : 'unavailable'),
      literature_evidence_line: bench ? bench.evidence_line : null,
    }
  })
  return {status: 'disease_medicine_outlook_candidate', evidence: payload.evidence, decision: payload.decision, month: payload.month, label: payload.label,
    source: {payload_sha256: OUTLOOK_BINDING.payloadSha256, stage1_sha256: payload.stage1_sha256, protocol_sha256: payload.protocol_sha256,
      literature_benchmarks_sha256: benchmarks ? DISEASE_EVIDENCE_BINDING.sourceSha256 : null},
    protocol_status: payload.protocol_status, diseases, provinces: payload.cases,
    territory_need: [...sum.values()].sort((a, b) => a.disease.localeCompare(b.disease) || b.units_mid - a.units_mid)
      .map(row => { const m = medshieldPattern(row.generic, segments); return {...row, medshield_match: m.match, medshield_pattern: m.pattern} }),
    medshield_pattern_source: segments ? {table: INGREDIENT_SEGMENTS.table, rules_sha256: segments[0]?.rules_sha256 ?? null, window: segments[0]?.window_w2 ?? null, status: 'candidate_planning_attribute_decision_024'} : {status: 'unavailable'},
    province_need: payload.province_need, evidence_types: payload.evidence_types,
    need_range_basis: 'widest_bounds', need_range_note: 'Low multiplies the low cases, low share treated and low dose; high multiplies the three highs. It is the widest possible spread, not a likely range.',
    coverage_note: 'Seven provinces with approved DOH mapping (decision 020). Albay, a delivery area, is not covered yet.',
    interpretation: 'territory_medicine_need_not_medshield_sales', sales_forecast: false, procurement_approved: false}
}

export async function readDiseaseMedicineOutlook(execute = executeDatabricksStatement) {
  const [table, history, segments, benchmarks] = await Promise.all([
    execute(`SELECT payload_sha256, payload_json FROM ${OUTLOOK_BINDING.table}`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${OUTLOOK_BINDING.table} LIMIT 1`, {rowLimit: 1}),
    execute(`SELECT ingredient, abc_w2, pattern_w2, CAST(large_order_led_w2 AS STRING) AS large_order_led_w2, window_w2, rules_sha256 FROM ${INGREDIENT_SEGMENTS.table}`, {rowLimit: 2000})
      .then(r => r.rows.length && new Set(r.rows.map(x => x.rules_sha256)).size === 1 ? r.rows : null).catch(() => null),
    readDiseaseEvidenceRows(execute).catch(() => null),
  ])
  if (history.rows[0]?.version !== '0' || table.rows.length !== 1 || table.rows[0].payload_sha256 !== OUTLOOK_BINDING.payloadSha256)
    throw new Error('Outlook table changed or missing')
  return buildDiseaseMedicineOutlook(parseOutlookPayload(String(table.rows[0].payload_json)), segments, benchmarks)
}
