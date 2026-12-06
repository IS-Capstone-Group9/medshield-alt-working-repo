import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const payload = JSON.parse(readFileSync(path.resolve('../outputs/disease_outlook_20261123/outlook_table_payload.json'), 'utf8'))
const surgePayload = JSON.parse(readFileSync(path.resolve('../outputs/surge_preparedness_20261117/surge_payload.json'), 'utf8'))

type Need = {
  disease: string
  generic: string
  product: string
  unit: string
  catalogue_status: string
  protocol_verification: string
  units_low: number
  units_mid: number
  units_high: number
}
type Cases = { disease: string; basis: string; cases_low: number; cases_mid: number; cases_high: number }

const PATTERN_BY_GENERIC: Record<string, { abc: string; demand_pattern: string; large_order_led: boolean; reading: string; reading_label: string }> = {
  paracetamol: { abc: 'A', demand_pattern: 'erratic', large_order_led: false, reading: 'buffer', reading_label: 'Forecast rough: reorder with a larger buffer' },
  ceftriaxone: { abc: 'A', demand_pattern: 'erratic', large_order_led: false, reading: 'buffer', reading_label: 'Forecast rough: reorder with a larger buffer' },
  doxycycline: { abc: 'A', demand_pattern: 'lumpy', large_order_led: true, reading: 'readiness', reading_label: 'Large orders lead: plan tender readiness' },
  cefixime: { abc: 'B', demand_pattern: 'lumpy', large_order_led: true, reading: 'readiness', reading_label: 'Large orders lead: plan tender readiness' },
  azithromycin: { abc: 'B', demand_pattern: 'lumpy', large_order_led: false, reading: 'on_demand', reading_label: 'Order on demand' },
  'oral rehydration salts': { abc: 'C', demand_pattern: 'too_few', large_order_led: false, reading: 'too_few', reading_label: 'Too few sales' },
  benzylpenicillin: { abc: 'C', demand_pattern: 'too_few', large_order_led: false, reading: 'too_few', reading_label: 'Too few sales' },
}

function outlookWithConsistency() {
  const sums = new Map<string, Need>()
  for (const n of payload.province_need as Need[]) {
    const k = `${n.disease}|${n.product}`
    const t = sums.get(k) ?? { ...n, units_low: 0, units_mid: 0, units_high: 0 }
    t.units_low += n.units_low
    t.units_mid += n.units_mid
    t.units_high += n.units_high
    sums.set(k, t)
  }
  const consistency: Record<string, string> = {
    Dengue: 'consistent',
    Leptospirosis: 'consistent',
    Typhoid: 'partly_consistent',
  }
  const diseases = [...new Set((payload.cases as Cases[]).map((c) => c.disease))].map((disease) => {
    const rows = (payload.cases as Cases[]).filter((c) => c.disease === disease)
    return {
      disease,
      basis: rows[0].basis,
      cases_low: rows.reduce((s, c) => s + c.cases_low, 0),
      cases_mid: rows.reduce((s, c) => s + c.cases_mid, 0),
      cases_high: rows.reduce((s, c) => s + c.cases_high, 0),
      literature_consistency: consistency[disease] ?? 'unavailable',
    }
  })
  return {
    month: payload.month,
    label: payload.label,
    protocol_status: payload.protocol_status,
    diseases,
    provinces: payload.cases,
    territory_need: [...sums.values()].map((row) => {
      const p = PATTERN_BY_GENERIC[row.generic]
      return {
        ...row,
        medshield_match: p ? 'exact_generic' : 'not_classified',
        medshield_pattern: p ?? null,
      }
    }),
    source: { payload_sha256: '3aa6f7a932a7c4a10c142066d5282e31f9390992eb5ed84505b653557ba15b65' },
    sales_forecast: false,
    procurement_approved: false,
  }
}

const EVIDENCE_FIXTURE = {
  status: 'disease_evidence_candidate',
  governance_decisions: ['017', '033', '067'],
  summary_counts: { consistent: 3, partly_consistent: 2, inconsistent: 0 },
  phase3_sales_link_test: {
    study_id: 'private_channel_protocol_sales_link_20261201',
    verdict: 'FAIL',
    passed_count: 0,
    holm_family_size: 6,
    summary: 'Private/office routine orders for directly indicated outpatient generics showed 0 of 6 supported links after Holm correction.',
  },
  evidence_line_summary:
    'Disease and weather patterns align with Philippine literature (1–2 mo rain/temp lead for dengue & leptospirosis); sales links are not supported (0/6 private-channel test), so Track 2 informs seasonal preparedness only.',
  benchmarks: [
    { disease: 'Dengue', consistency: 'consistent', local_pattern_summary: 'Surge Jul–Oct; rain lag 1 ρ +0.25 to +0.37, temp lag 2 ρ +0.41; 1-mo case WAPE 27.5%.' },
    { disease: 'Leptospirosis', consistency: 'consistent', local_pattern_summary: 'Surge Aug–Nov; rain lag 1 ρ +0.46 (RSI) / +0.47 (PAGASA), anomaly ρ +0.26.' },
    { disease: 'Typhoid', consistency: 'partly_consistent', local_pattern_summary: 'Surge Jul & Oct; wet-season timing matches, monthly rain lag weaker (ρ +0.11 to −0.09).' },
    { disease: 'ILI', consistency: 'consistent', local_pattern_summary: 'Surge Aug–Oct (108,436 cases 2021–2025), matching PH national Jun–Nov window.' },
    { disease: 'Diarrhoeal', consistency: 'partly_consistent', local_pattern_summary: 'Feb peak plausible; post-2022 reporting trend confounded alert (calendar-only).' },
  ],
  sales_forecast: false,
  procurement_approved: false,
}

const EARLY_WARNING_FIXTURE = {
  territories: [
    { territory: 'Batangas', climate: { observed_season: { peak_months: ['Oct', 'Nov', 'Dec'], prepare_by: 'Jul' }, temperature: { anomaly_c: 0.3, dengue_watch: false } } },
    { territory: 'Cavite', climate: { observed_season: { peak_months: ['Jul', 'Aug', 'Sep'], prepare_by: 'Apr' }, temperature: { anomaly_c: 0.6, dengue_watch: true } } },
    { territory: 'Laguna', climate: { observed_season: { peak_months: ['Oct', 'Nov', 'Dec'], prepare_by: 'Jul' }, temperature: { anomaly_c: 0.4, dengue_watch: false } } },
    { territory: 'Quezon', climate: { observed_season: { peak_months: ['Oct', 'Nov', 'Dec'], prepare_by: 'Jul' }, temperature: { anomaly_c: 0.6, dengue_watch: true } } },
    { territory: 'Camarines Norte', climate: { observed_season: { peak_months: ['Oct', 'Nov', 'Dec'], prepare_by: 'Jul' }, temperature: { anomaly_c: 0.2, dengue_watch: false } } },
    { territory: 'Camarines Sur', climate: { observed_season: { peak_months: ['Oct', 'Nov', 'Dec'], prepare_by: 'Jul' }, temperature: { anomaly_c: 0.3, dengue_watch: false } } },
    { territory: 'Marinduque', climate: { observed_season: { peak_months: ['Oct', 'Nov', 'Dec'], prepare_by: 'Jul' }, temperature: { anomaly_c: 0.5, dengue_watch: true } } },
  ],
}

test('two-track navigation, analytical charts, pharma action playbook and full-page screenshot', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page, {
    '/api/planning/disease-medicine-outlook': outlookWithConsistency(),
    '/api/planning/disease-evidence': EVIDENCE_FIXTURE,
    '/api/sales/surge-preparedness': surgePayload,
    '/api/external/early-warning': EARLY_WARNING_FIXTURE,
  })

  const navLabels = page.locator('.sidebar .nav-group-label')
  await expect(navLabels).toHaveText(['Sales', 'Sales forecast', 'Seasonal preparedness', 'Data & checks', 'System'])
  await expect(page.getByRole('group', { name: 'Sales forecast' }).locator('[data-dashboard-page]')).toHaveCount(2)
  await expect(page.getByRole('group', { name: 'Seasonal preparedness' }).locator('[data-dashboard-page="seasonal-outlook"]')).toHaveCount(1)

  await page.locator('[data-dashboard-page="seasonal-outlook"]').click()
  const evidenceLine = page.locator('#seasonalEvidenceLine')
  await expect(evidenceLine).toBeVisible()
  await expect(evidenceLine).toContainText('align with Philippine literature')

  const hub = page.locator('#seasonalAnalyticsHub')
  await expect(hub.locator('#saHubBody')).toBeVisible()
  await expect(hub.locator('.sa-kpi')).toHaveCount(4)
  await expect(hub.locator('#saProvBars .sa-bar-row')).toHaveCount(7)
  await expect(hub.locator('#saCalWrap table.sa-hm tbody tr:not(.sa-hm-div)')).toHaveCount(7)
  await expect(hub.locator('#saCalWrap .sa-hm-div')).toHaveCount(1)
  await expect(hub.locator('#saCalTakeaway')).toContainText('Business Answer')
  await expect(hub.locator('#saEvList .sa-ev-row')).toHaveCount(6)
  await expect(hub.locator('#saPlaybook .sa-bucket')).toHaveCount(4)

  // Capture full-page desktop preview of the complete analytical page
  await page.screenshot({
    path: path.resolve('../outputs/dashboard_manager_review_20261205/after-seasonal-populated.png'),
    fullPage: true,
  })

  // Toggle provincial metric to Per 100k
  await hub.locator('button[data-sa-metric="per100k"]').click()
  await expect(hub.locator('#saProvBars .sa-bar-val').first()).toContainText('/100k')
  await expect(hub.locator('#saProvTakeaway')).toContainText('cases per 100,000 people')

  // Medicine outlook literature badges
  const cards = page.locator('#medicineOutlook .mo-card')
  await expect(cards).toHaveCount(3)
  await expect(cards.nth(0)).toContainText('Literature: consistent')
  await expect(cards.nth(2)).toContainText('Literature: partly consistent')

  // Mobile 390px zero horizontal overflow
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('Track 2 analytical hub and evidence line fail closed without substitute values on 503', async ({ page }) => {
  await mountDashboardHarness(page, {})

  await page.locator('[data-dashboard-page="seasonal-outlook"]').click()
  await expect(page.locator('#seasonalEvidenceLine')).toContainText('Literature benchmark evidence unavailable')
  await expect(page.locator('#saHubStatus')).toContainText('Seasonal analytical charts unavailable')
  await expect(page.locator('#saHubBody')).toBeHidden()
})
