import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  DISEASE_EVIDENCE_BINDING,
  parseDiseaseEvidenceRows,
  readDiseaseEvidence,
} from '../src/diseaseEvidence'
import { buildDiseaseMedicineOutlook, OUTLOOK_BINDING, parseOutlookPayload, readDiseaseMedicineOutlook } from '../src/diseaseMedicineOutlook'

const SAMPLE_ROWS = [
  {
    disease: 'Dengue',
    consistency: 'consistent',
    local_pattern_summary: 'Rain lag 1 rho +0.25 to +0.37',
    literature_range_summary: 'PH DLNM 1-2 mo',
    key_dois: '10.1186/s12889-018-5532-4;10.1371/journal.pntd.0011700',
    sales_link_status: 'not_supported_after_holm',
    evidence_line: 'Consistent with PH dengue literature (1–2 mo rain/temp lead); informs seasonal preparedness only, not sales forecasts.',
    channel_applicability: 'high_track2_low_track1',
    source_evidence_type: 'literature_benchmark_candidate',
    source_sha256: DISEASE_EVIDENCE_BINDING.sourceSha256,
  },
  {
    disease: 'Leptospirosis',
    consistency: 'consistent',
    local_pattern_summary: 'Rain lag 1 rho +0.46',
    literature_range_summary: 'Matsushita 2018 2-week lag',
    key_dois: '10.1371/journal.pntd.0006331',
    sales_link_status: 'not_supported_after_holm',
    evidence_line: 'Consistent with PH flood-leptospirosis literature (0–1 mo rain lead); informs seasonal preparedness only, not sales forecasts.',
    channel_applicability: 'high_track2_low_track1',
    source_evidence_type: 'literature_benchmark_candidate',
    source_sha256: DISEASE_EVIDENCE_BINDING.sourceSha256,
  },
  {
    disease: 'Typhoid',
    consistency: 'partly_consistent',
    local_pattern_summary: 'Wet-season timing; weak monthly rain lag',
    literature_range_summary: 'Dewan 2013 3-5 wk lag',
    key_dois: '10.1371/journal.pntd.0001998',
    sales_link_status: 'not_supported_after_holm',
    evidence_line: 'Partly consistent with monsoon typhoid literature; planning context only.',
    channel_applicability: 'medium_track2_low_track1',
    source_evidence_type: 'literature_benchmark_candidate',
    source_sha256: DISEASE_EVIDENCE_BINDING.sourceSha256,
  },
  {
    disease: 'ILI',
    consistency: 'consistent',
    local_pattern_summary: 'Aug-Oct surge',
    literature_range_summary: 'Lucero 2016 Jun-Nov peak',
    key_dois: '10.1186/s12879-016-2087-9',
    sales_link_status: 'not_supported_after_holm',
    evidence_line: 'Consistent with PH national influenza surveillance; planning context only.',
    channel_applicability: 'high_track2_low_track1',
    source_evidence_type: 'literature_benchmark_candidate',
    source_sha256: DISEASE_EVIDENCE_BINDING.sourceSha256,
  },
  {
    disease: 'Diarrhoeal',
    consistency: 'partly_consistent',
    local_pattern_summary: 'Feb peak; alert trend-confounded',
    literature_range_summary: 'Chua 2021/2022/2024',
    key_dois: '10.1289/EHP9324',
    sales_link_status: 'not_supported_after_holm',
    evidence_line: 'Partly consistent with PH enteric-climate literature; calendar context only.',
    channel_applicability: 'high_track2_low_track1',
    source_evidence_type: 'literature_benchmark_candidate',
    source_sha256: DISEASE_EVIDENCE_BINDING.sourceSha256,
  },
]

test('diseaseEvidence returns hash-verified Track 2 benchmarks and never claims sales forecasting', async () => {
  const exec = (async () => ({ rows: SAMPLE_ROWS })) as never
  const out = await readDiseaseEvidence(exec)
  assert.equal(out.status, 'disease_evidence_candidate')
  assert.equal(out.sales_forecast, false)
  assert.equal(out.procurement_approved, false)
  assert.equal(out.benchmarks.length, 5)
  assert.equal(out.summary_counts.consistent, 3)
  assert.equal(out.summary_counts.partly_consistent, 2)
  assert.equal(out.phase3_sales_link_test.verdict, 'FAIL')
  assert.equal(out.phase3_sales_link_test.passed_count, 0)
})

test('diseaseEvidence fails closed on hash mismatch, row count drift, or Databricks outage', async () => {
  assert.throws(() => parseDiseaseEvidenceRows(SAMPLE_ROWS.slice(0, 4)), /Expected 5/)
  assert.throws(
    () => parseDiseaseEvidenceRows(SAMPLE_ROWS.map((r, i) => (i === 0 ? { ...r, source_sha256: 'deadbeef' } : r))),
    /source_sha256 mismatch/,
  )
  const failing = (async () => { throw new Error('Databricks unavailable') }) as never
  await assert.rejects(readDiseaseEvidence(failing), /Databricks unavailable/)
})

test('diseaseMedicineOutlook attaches literature_consistency per disease and degrades cleanly when benchmark table is down', async () => {
  const raw = readFileSync(path.resolve(__dirname, '../../outputs/disease_outlook_20261123/outlook_table_payload.json'), 'utf8')
  const parsedBench = parseDiseaseEvidenceRows(SAMPLE_ROWS)
  const enriched = buildDiseaseMedicineOutlook(parseOutlookPayload(raw), null, parsedBench)
  assert.equal(enriched.diseases.find((d) => d.disease === 'Dengue')?.literature_consistency, 'consistent')
  assert.equal(enriched.diseases.find((d) => d.disease === 'Leptospirosis')?.literature_consistency, 'consistent')
  assert.equal(enriched.diseases.find((d) => d.disease === 'Typhoid')?.literature_consistency, 'partly_consistent')
  assert.equal(enriched.source.literature_benchmarks_sha256, DISEASE_EVIDENCE_BINDING.sourceSha256)

  const execDown = (async (sql: string) => {
    if (sql.includes('DESCRIBE HISTORY')) return { rows: [{ version: '0' }] }
    if (sql.includes('reference_disease_literature_benchmarks')) throw new Error('bench down')
    if (sql.includes('ingredient_segment')) throw new Error('seg down')
    return { rows: [{ payload_sha256: OUTLOOK_BINDING.payloadSha256, payload_json: raw }] }
  }) as never
  const fallbackSafe = await readDiseaseMedicineOutlook(execDown)
  assert.ok(fallbackSafe.diseases.every((d) => d.literature_consistency === 'unavailable'))
})
