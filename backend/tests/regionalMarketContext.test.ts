import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildRegionalMarketContext,
  regionalMarketContextToCsv,
  readRegionalMarketContext,
} from '../src/regionalMarketContext'

function makeScorecardRows() {
  const specs = [
    ['Region IV-A (CALABARZON)', 'IV-A', 'Batangas', 'true', 'Tier 1 High-Value Expansion', 2994795, 87, 5780895819.06, 7271466781.44],
    ['Region IV-A (CALABARZON)', 'IV-A', 'Cavite', 'true', 'Tier 2 Targeted Expansion', 4573884, 90, 1973015401.03, 2749234645.55],
    ['Region IV-A (CALABARZON)', 'IV-A', 'Laguna', 'true', 'Tier 1 High-Value Expansion', 3687345, 75, 3909035959.10, 5497537957.85],
    ['Region IV-A (CALABARZON)', 'IV-A', 'Quezon', 'true', 'Core Territory', 2260669, 34, 2019859630.90, 2422053533.28],
    ['Region IV-A (CALABARZON)', 'IV-A', 'Rizal', 'false', 'Tier 1 High-Value Expansion', 3416541, 53, 3210529696.82, 3452299164.15],
    ['Region IV-B (MIMAROPA)', 'IV-B', 'Marinduque', 'true', 'Tier 2 Targeted Expansion', 226522, 7, 536880366.72, 657422022.35],
    ['Region IV-B (MIMAROPA)', 'IV-B', 'Occidental Mindoro', 'false', 'Tier 2 Targeted Expansion', 511417, 12, 902508880.08, 1281108635.01],
    ['Region IV-B (MIMAROPA)', 'IV-B', 'Oriental Mindoro', 'false', 'Tier 2 Targeted Expansion', 919504, 15, 840063589.80, 991457271.95],
    ['Region IV-B (MIMAROPA)', 'IV-B', 'Palawan', 'false', 'Tier 2 Targeted Expansion', 1285179, 23, 2691554638.98, 3519893467.32],
    ['Region IV-B (MIMAROPA)', 'IV-B', 'Romblon', 'false', 'Tier 2 Targeted Expansion', 302824, 8, 473512346.43, 769574287.03],
    ['Region V (Bicol)', 'V', 'Albay', 'false', 'Tier 1 High-Value Expansion', 1379398, 33, 4768999497.98, 6539532386.02],
    ['Region V (Bicol)', 'V', 'Camarines Norte', 'true', 'Tier 2 Targeted Expansion', 604666, 12, 595104240.42, 773519708.57],
    ['Region V (Bicol)', 'V', 'Camarines Sur', 'true', 'Tier 1 High-Value Expansion', 2063314, 28, 7474397457.47, 8844682530.27],
    ['Region V (Bicol)', 'V', 'Catanduanes', 'false', 'Tier 2 Targeted Expansion', 261169, 12, 385626376.66, 514291838.41],
    ['Region V (Bicol)', 'V', 'Masbate', 'false', 'Tier 2 Targeted Expansion', 910813, 12, 692823870.57, 1036552660.25],
    ['Region V (Bicol)', 'V', 'Sorsogon', 'false', 'Tier 2 Targeted Expansion', 845066, 19, 1230008352.65, 1476088444.67],
  ] as const

  return specs.map(([region, rc, prov, mapped, tier, pop, hosp, strictBud, broadBud]) => ({
    region,
    region_code: rc,
    province: prov,
    medshield_mapped: mapped,
    expansion_tier: tier,
    pop_2020: String(pop),
    pop_2024: String(pop),
    pop_growth_2020_2024_pct: '1.5',
    hospitals_2026: String(hosp),
    primary_hc_2026: '50',
    doh_abtc_count: '1',
    doh_rhu_count: '20',
    doh_bhs_count: '100',
    strict_line_items: '1000',
    strict_unique_awards: '500',
    strict_coded_pes: '40',
    strict_item_budget_php: String(strictBud),
    strict_drugs_pct: '45.0',
    strict_supplies_pct: '55.0',
    strict_php_per_capita_yr: '300.0',
    strict_php_m_per_hospital: '80.0',
    broad_line_items: '1200',
    broad_unique_awards: '600',
    broad_item_budget_php: String(broadBud),
    broad_drugs_pct: '44.0',
    broad_supplies_pct: '56.0',
    broad_php_per_capita_yr: '350.0',
    source_sha256: 'e4701dbb0427bca9test',
    evidence_type: 'external_public_proxy',
    approval_status: 'candidate_planning_context',
    loaded_at_manila: '2026-11-28T17:34:00+08:00',
  }))
}

function makeCalendarRows() {
  const scopes = [
    ['All Regions (IV-A, IV-B, V)', 'ALL'],
    ['Region IV-A (CALABARZON)', 'IV-A'],
    ['Region IV-B (MIMAROPA)', 'IV-B'],
    ['Region V (Bicol)', 'V'],
  ]
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const out = []
  for (const [region, rc] of scopes) {
    for (let m = 1; m <= 12; m++) {
      out.push({
        region,
        region_code: rc,
        calendar_month: String(m),
        month_label: months[m - 1],
        years_included: '2022-2025',
        strict_total_awards_4yr: String(m === 3 ? 4000 : 2000),
        strict_avg_monthly_awards: String(m === 3 ? 1000 : 500),
        strict_total_budget_php_4yr: String(m === 3 ? 5000000000 : 2500000000),
        strict_avg_monthly_budget_php: String(m === 3 ? 1250000000 : 625000000),
        strict_share_pct: String(m === 3 ? 14.5 : 7.8),
        broad_total_awards_4yr: '2500',
        broad_total_budget_php_4yr: '3000000000',
        broad_share_pct: '8.3',
        fiscal_peak_flag: m === 3 || m === 12 ? 'true' : 'false',
        source_sha256: 'c45cf6ce873e4a7etest',
      })
    }
  }
  return out
}

function makeCpiRows() {
  return [
    {
      region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', year_month: '2026-10',
      all_items_cpi: '139.5', health_cpi: '136.0', medicines_cpi: '137.1',
      pharma_vaccines_cpi: '137.1', medical_products_cpi: '125.0',
      medicines_cum_change_vs_2021_01_pct: '23.62', all_items_cum_change_vs_2021_01_pct: '26.93',
      medicines_yoy_pct: '2.1', medicines_deflator_2021_01_eq_1: '1.2362',
      source_sha256: '090da70a095ac09ctest',
    },
    {
      region: 'Region IV-B (MIMAROPA)', region_code: 'IV-B', year_month: '2026-10',
      all_items_cpi: '144.2', health_cpi: '137.0', medicines_cpi: '137.9',
      pharma_vaccines_cpi: '137.9', medical_products_cpi: '126.0',
      medicines_cum_change_vs_2021_01_pct: '20.54', all_items_cum_change_vs_2021_01_pct: '27.95',
      medicines_yoy_pct: '1.9', medicines_deflator_2021_01_eq_1: '1.2054',
      source_sha256: '090da70a095ac09ctest',
    },
    {
      region: 'Region V (Bicol)', region_code: 'V', year_month: '2026-10',
      all_items_cpi: '145.4', health_cpi: '134.5', medicines_cpi: '135.2',
      pharma_vaccines_cpi: '135.2', medical_products_cpi: '124.0',
      medicines_cum_change_vs_2021_01_pct: '19.86', all_items_cum_change_vs_2021_01_pct: '28.33',
      medicines_yoy_pct: '1.8', medicines_deflator_2021_01_eq_1: '1.1986',
      source_sha256: '090da70a095ac09ctest',
    },
  ]
}

test('buildRegionalMarketContext reconciles all 16 provinces and supports strict vs broad + region filtering', () => {
  const sc = makeScorecardRows()
  const cal = makeCalendarRows()
  const cpi = makeCpiRows()

  const allStrict = buildRegionalMarketContext(sc, cal, cpi, { region: 'ALL', medicalScope: 'strict' })
  assert.equal(allStrict.status, 'external_public_proxy')
  assert.equal(allStrict.summary.provinces_count, 16)
  assert.equal(allStrict.provinces[0].province, 'Camarines Sur')
  assert.equal(allStrict.fiscal_calendar.length, 12)
  assert.equal(allStrict.medicines_cpi_summary.length, 3)
  assert.equal(allStrict.medicines_cpi_annual.length, 3)
  assert.equal(allStrict.medicines_cpi_annual[0].year, 2026)

  const bicolBroad = buildRegionalMarketContext(sc, cal, cpi, { region: 'V', medicalScope: 'broad' })
  assert.equal(bicolBroad.summary.provinces_count, 6)
  assert.equal(bicolBroad.medicines_cpi_summary.length, 1)
  assert.equal(bicolBroad.medicines_cpi_summary[0].region_code, 'V')
  assert.ok(bicolBroad.provinces[0].item_budget_php > 8_800_000_000)

  const csv = regionalMarketContextToCsv(allStrict)
  assert.match(csv, /Not MedShield Sales or Purchase Quantities/)
  assert.match(csv, /e4701dbb0427bca9test/)
  assert.match(csv, /Camarines Sur/)
})

test('buildRegionalMarketContext fails closed on missing provinces or missing provenance hash', () => {
  const sc = makeScorecardRows()
  const cal = makeCalendarRows()
  const cpi = makeCpiRows()

  assert.throws(() => buildRegionalMarketContext(sc.slice(0, 10), cal, cpi), /Expected 16 province/)
  const badSha = sc.map((r) => ({ ...r, source_sha256: '' }))
  assert.throws(() => buildRegionalMarketContext(badSha, cal, cpi), /Missing source_sha256/)
})

test('readRegionalMarketContext fails closed when Databricks executor rejects', async () => {
  await assert.rejects(
    () => readRegionalMarketContext({}, async () => { throw new Error('Warehouse offline') }),
    /Warehouse offline/,
  )
})
