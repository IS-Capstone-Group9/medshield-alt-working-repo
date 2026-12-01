import { executeDatabricksStatement } from './databricks'

/**
 * Track 2 Disease & Weather Literature Evidence Benchmarks (Decisions 017, 033, 067).
 *
 * Read-only, hash-pinned Gold reference table validated against peer-reviewed
 * Philippine/SEA epidemiological literature and Phase 3 pre-registered sales-link
 * results. Fails closed on Databricks outage, row-count drift, or SHA-256 mismatch.
 * Never a sales forecast input; authorizes no purchase.
 */
export const DISEASE_EVIDENCE_BINDING = {
  table: 'workspace.medshield_warehouse.reference_disease_literature_benchmarks_v1_candidate',
  sourceSha256: 'd3e7a0d7848eca47ddde6655e647e0836dc3a6a330b10a855f5e14b3400ffa3b',
  expectedRows: 5,
} as const

export type ConsistencyVerdict = 'consistent' | 'partly_consistent' | 'inconsistent'

export type DiseaseEvidenceRow = {
  disease: string
  consistency: ConsistencyVerdict
  local_pattern_summary: string
  literature_range_summary: string
  key_dois: string[]
  sales_link_status: string
  evidence_line: string
  channel_applicability: string
  source_evidence_type: string
}

const VALID_CONSISTENCY = new Set<string>(['consistent', 'partly_consistent', 'inconsistent'])

export function parseDiseaseEvidenceRows(rows: Array<Record<string, unknown>>): DiseaseEvidenceRow[] {
  if (rows.length !== DISEASE_EVIDENCE_BINDING.expectedRows) {
    throw new Error(`Expected ${DISEASE_EVIDENCE_BINDING.expectedRows} disease evidence rows, got ${rows.length}`)
  }
  const seen = new Set<string>()
  const parsed: DiseaseEvidenceRow[] = []
  for (const r of rows) {
    const sha = String(r.source_sha256 ?? '').trim()
    if (sha !== DISEASE_EVIDENCE_BINDING.sourceSha256) {
      throw new Error('Disease evidence source_sha256 mismatch')
    }
    const disease = String(r.disease ?? '').trim()
    const consistency = String(r.consistency ?? '').trim()
    if (!disease || seen.has(disease) || !VALID_CONSISTENCY.has(consistency)) {
      throw new Error(`Invalid disease evidence row: ${disease}`)
    }
    seen.add(disease)
    parsed.push({
      disease,
      consistency: consistency as ConsistencyVerdict,
      local_pattern_summary: String(r.local_pattern_summary ?? '').trim(),
      literature_range_summary: String(r.literature_range_summary ?? '').trim(),
      key_dois: String(r.key_dois ?? '')
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean),
      sales_link_status: String(r.sales_link_status ?? '').trim(),
      evidence_line: String(r.evidence_line ?? '').trim(),
      channel_applicability: String(r.channel_applicability ?? '').trim(),
      source_evidence_type: String(r.source_evidence_type ?? '').trim(),
    })
  }
  return parsed
}

export async function readDiseaseEvidenceRows(execute = executeDatabricksStatement): Promise<DiseaseEvidenceRow[]> {
  const res = await execute(
    `SELECT disease, consistency, local_pattern_summary, literature_range_summary, key_dois, ` +
      `sales_link_status, evidence_line, channel_applicability, source_evidence_type, source_sha256 ` +
      `FROM ${DISEASE_EVIDENCE_BINDING.table} ORDER BY disease`,
    { rowLimit: 20 },
  )
  return parseDiseaseEvidenceRows(res.rows as Array<Record<string, unknown>>)
}

export async function readDiseaseEvidence(execute = executeDatabricksStatement) {
  const benchmarks = await readDiseaseEvidenceRows(execute)
  const consistentCount = benchmarks.filter((b) => b.consistency === 'consistent').length
  const partlyCount = benchmarks.filter((b) => b.consistency === 'partly_consistent').length
  return {
    status: 'disease_evidence_candidate' as const,
    governance_decisions: ['017', '033', '067'] as const,
    track_separation: {
      track1_sales_forecast: 'Client sales only; mean_6 remains the reference (Decision 017)',
      track2_seasonal_preparedness: 'DOH, PAGASA, NASA POWER, PSA and cited protocols; validated against territory disease data and peer-reviewed literature (Decisions 033, 067)',
    },
    source: {
      table: DISEASE_EVIDENCE_BINDING.table,
      source_sha256: DISEASE_EVIDENCE_BINDING.sourceSha256,
      expected_rows: DISEASE_EVIDENCE_BINDING.expectedRows,
    },
    phase3_sales_link_test: {
      study_id: 'private_channel_protocol_sales_link_20261201',
      registration_sha256: '1a17c6c46d9e348a209d16fca88dacdef3c8ab7e865fca8bb7379a787fe9625a',
      verdict: 'FAIL' as const,
      passed_count: 0,
      holm_family_size: 6,
      summary: 'Private/office routine orders for directly indicated outpatient generics showed 0 of 6 supported links after Holm correction.',
    },
    summary_counts: {
      consistent: consistentCount,
      partly_consistent: partlyCount,
      inconsistent: benchmarks.length - consistentCount - partlyCount,
    },
    evidence_line_summary:
      'Disease and weather patterns align with Philippine literature (1–2 mo rain/temp lead for dengue & leptospirosis); sales links are not supported (0/6 private-channel test), so Track 2 informs seasonal preparedness only.',
    benchmarks,
    sales_forecast: false as const,
    procurement_approved: false as const,
  }
}
