import { executeDatabricksStatement } from './databricks'

/**
 * External regional market, fiscal-procurement calendar, and medicines CPI context
 * for Region IV-A (CALABARZON), Region IV-B (MIMAROPA), and Region V (Bicol).
 *
 * Governance boundaries (docs/DECISIONS.md decisions 002, 004, 005, 017, 019, 026, 036):
 * - External public proxy / planning context only — never MedShield sales, forecast inputs, or purchase quantities.
 * - Supplier names are absent and no buyer/contract matching is performed.
 * - Fails closed if Databricks is unavailable or expected row-count/hash guards fail.
 */

type Row = Record<string, string | null>

export type RegionScope = 'ALL' | 'IV-A' | 'IV-B' | 'V'
export type MedicalScope = 'strict' | 'broad'

export const VALID_REGIONS: ReadonlySet<RegionScope> = new Set(['ALL', 'IV-A', 'IV-B', 'V'])
export const VALID_MEDICAL_SCOPES: ReadonlySet<MedicalScope> = new Set(['strict', 'broad'])

const EXPECTED_PROVINCES = 16
const EXPECTED_CALENDAR_ROWS = 48

export function regionalMarketContextSql() {
  return {
    scorecard: `SELECT region, region_code, province, CAST(medshield_mapped AS STRING) AS medshield_mapped, expansion_tier,
      CAST(pop_2020 AS STRING) AS pop_2020, CAST(pop_2024 AS STRING) AS pop_2024, CAST(pop_growth_2020_2024_pct AS STRING) AS pop_growth_2020_2024_pct,
      CAST(hospitals_2026 AS STRING) AS hospitals_2026, CAST(primary_hc_2026 AS STRING) AS primary_hc_2026,
      CAST(doh_abtc_count AS STRING) AS doh_abtc_count, CAST(doh_rhu_count AS STRING) AS doh_rhu_count, CAST(doh_bhs_count AS STRING) AS doh_bhs_count,
      CAST(strict_line_items AS STRING) AS strict_line_items, CAST(strict_unique_awards AS STRING) AS strict_unique_awards,
      CAST(strict_coded_pes AS STRING) AS strict_coded_pes, CAST(strict_item_budget_php AS STRING) AS strict_item_budget_php,
      CAST(strict_drugs_pct AS STRING) AS strict_drugs_pct, CAST(strict_supplies_pct AS STRING) AS strict_supplies_pct,
      CAST(strict_php_per_capita_yr AS STRING) AS strict_php_per_capita_yr, CAST(strict_php_m_per_hospital AS STRING) AS strict_php_m_per_hospital,
      CAST(broad_line_items AS STRING) AS broad_line_items, CAST(broad_unique_awards AS STRING) AS broad_unique_awards,
      CAST(broad_item_budget_php AS STRING) AS broad_item_budget_php, CAST(broad_drugs_pct AS STRING) AS broad_drugs_pct,
      CAST(broad_supplies_pct AS STRING) AS broad_supplies_pct, CAST(broad_php_per_capita_yr AS STRING) AS broad_php_per_capita_yr,
      source_sha256, evidence_type, approval_status, loaded_at_manila
      FROM workspace.medshield_warehouse.reference_regional_market_scorecard_v1_candidate
      ORDER BY strict_item_budget_php DESC`,
    calendar: `SELECT region, region_code, CAST(calendar_month AS STRING) AS calendar_month, month_label, years_included,
      CAST(strict_total_awards_4yr AS STRING) AS strict_total_awards_4yr, CAST(strict_avg_monthly_awards AS STRING) AS strict_avg_monthly_awards,
      CAST(strict_total_budget_php_4yr AS STRING) AS strict_total_budget_php_4yr, CAST(strict_avg_monthly_budget_php AS STRING) AS strict_avg_monthly_budget_php,
      CAST(strict_share_pct AS STRING) AS strict_share_pct, CAST(broad_total_awards_4yr AS STRING) AS broad_total_awards_4yr,
      CAST(broad_total_budget_php_4yr AS STRING) AS broad_total_budget_php_4yr, CAST(broad_share_pct AS STRING) AS broad_share_pct,
      CAST(fiscal_peak_flag AS STRING) AS fiscal_peak_flag, source_sha256
      FROM workspace.medshield_warehouse.reference_regional_procurement_calendar_v1_candidate
      ORDER BY region_code, calendar_month`,
    cpi: `SELECT region, region_code, year_month,
      CAST(all_items_cpi AS STRING) AS all_items_cpi, CAST(health_cpi AS STRING) AS health_cpi,
      CAST(medicines_cpi AS STRING) AS medicines_cpi, CAST(pharma_vaccines_cpi AS STRING) AS pharma_vaccines_cpi,
      CAST(medical_products_cpi AS STRING) AS medical_products_cpi,
      CAST(medicines_cum_change_vs_2021_01_pct AS STRING) AS medicines_cum_change_vs_2021_01_pct,
      CAST(all_items_cum_change_vs_2021_01_pct AS STRING) AS all_items_cum_change_vs_2021_01_pct,
      CAST(medicines_yoy_pct AS STRING) AS medicines_yoy_pct,
      CAST(medicines_deflator_2021_01_eq_1 AS STRING) AS medicines_deflator_2021_01_eq_1,
      source_sha256
      FROM workspace.medshield_warehouse.reference_regional_medicines_cpi_v1_candidate
      ORDER BY region_code, year_month`,
    weather: `SELECT region_code, province, wettest_3mo_window,
      CAST(wet_peak_share_pct AS STRING) AS wet_peak_share_pct, rain_prepare_by,
      latest_month, CAST(temp_anomaly_c AS STRING) AS temp_anomaly_c, temp_dengue_watch,
      dengue_peak_window, leptospirosis_peak_window, ili_peak_window, source_sha256
      FROM workspace.medshield_warehouse.reference_regional_weather_disease_v1_candidate
      ORDER BY region_code, province`,
  }
}

const num = (v: string | null | undefined, label: string): number => {
  const n = Number(v)
  if (v === null || v === undefined || v === '' || !Number.isFinite(n)) {
    throw new Error(`Invalid numeric value for ${label}`)
  }
  return n
}

const optNum = (v: string | null | undefined): number | null => {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

const bool = (v: string | null | undefined): boolean => String(v ?? '').toLowerCase() === 'true'

export interface RegionalMarketContextResponse {
  status: 'external_public_proxy'
  approval_status: 'candidate_planning_context'
  guardrail: string
  filters: { region: RegionScope; medical_scope: MedicalScope }
  source: {
    scorecard_sha256: string
    calendar_sha256: string
    cpi_sha256: string
    loaded_at_manila: string
    philgeps_period: string
    psa_census_year: number
    psa_cpi_period: string
    hdx_facilities_vintage: string
  }
  summary: {
    provinces_count: number
    total_pop_2024: number
    total_hospitals_2026: number
    total_primary_hc_2026: number
    total_item_budget_php: number
    total_unique_awards: number
    total_line_items: number
  }
  provinces: Array<{
    region: string
    region_code: string
    province: string
    medshield_mapped: boolean
    expansion_tier: string
    pop_2020: number
    pop_2024: number
    pop_growth_2020_2024_pct: number
    hospitals_2026: number
    primary_hc_2026: number
    doh_abtc_count: number
    doh_rhu_count: number
    doh_bhs_count: number
    line_items: number
    unique_awards: number
    coded_pes: number
    item_budget_php: number
    drugs_pct: number
    supplies_pct: number
    php_per_capita_yr: number
    php_m_per_hospital: number
    weather_season: {
      wettest_3mo_window: string
      wet_peak_share_pct: number
      rain_prepare_by: string
      latest_month: string
      temp_anomaly_c: number | null
      dengue_watch: boolean
      dengue_peak_window: string
      leptospirosis_peak_window: string
      ili_peak_window: string
    } | null
  }>
  fiscal_calendar: Array<{
    region: string
    region_code: string
    calendar_month: number
    month_label: string
    years_included: string
    total_awards_4yr: number
    avg_monthly_awards: number
    total_budget_php_4yr: number
    avg_monthly_budget_php: number
    share_pct: number
    fiscal_peak_flag: boolean
  }>
  medicines_cpi_summary: Array<{
    region: string
    region_code: string
    latest_month: string
    medicines_cpi: number
    all_items_cpi: number
    medicines_cum_change_vs_2021_01_pct: number | null
    all_items_cum_change_vs_2021_01_pct: number | null
    medicines_yoy_pct: number | null
    medicines_deflator_2021_01_eq_1: number | null
  }>
  medicines_cpi_annual: Array<{
    region: string
    region_code: string
    year: number
    months_covered: number
    avg_medicines_cpi: number
    avg_all_items_cpi: number
    yoy_medicines_pct: number | null
    deflator_vs_2021: number | null
  }>
  caveats: string[]
}

export function buildRegionalMarketContext(
  scorecardRows: Row[],
  calendarRows: Row[],
  cpiRows: Row[],
  options: { region?: RegionScope; medicalScope?: MedicalScope } = {},
  weatherRows: Row[] = [],
): RegionalMarketContextResponse {
  const region: RegionScope = options.region ?? 'ALL'
  const medicalScope: MedicalScope = options.medicalScope ?? 'strict'

  if (scorecardRows.length !== EXPECTED_PROVINCES) {
    throw new Error(`Expected ${EXPECTED_PROVINCES} province scorecard rows, received ${scorecardRows.length}`)
  }
  if (calendarRows.length !== EXPECTED_CALENDAR_ROWS) {
    throw new Error(`Expected ${EXPECTED_CALENDAR_ROWS} fiscal calendar rows, received ${calendarRows.length}`)
  }
  if (!cpiRows.length) {
    throw new Error('Regional medicines CPI table is empty')
  }

  const scSha = String(scorecardRows[0].source_sha256 ?? '').trim()
  const calSha = String(calendarRows[0].source_sha256 ?? '').trim()
  const cpiSha = String(cpiRows[0].source_sha256 ?? '').trim()
  const loadedAt = String(scorecardRows[0].loaded_at_manila ?? '').trim()
  if (!scSha || !calSha || !cpiSha) {
    throw new Error('Missing source_sha256 provenance on regional reference tables')
  }

  const weatherByProv = new Map<string, Row>()
  for (const wr of weatherRows) {
    weatherByProv.set(String(wr.province ?? ''), wr)
  }

  const filteredScorecard = region === 'ALL'
    ? scorecardRows
    : scorecardRows.filter((r) => String(r.region_code ?? '') === region)

  const provinces = filteredScorecard.map((r) => {
    const isStrict = medicalScope === 'strict'
    const budget = num(isStrict ? r.strict_item_budget_php : r.broad_item_budget_php, 'item_budget_php')
    const hospitals = num(r.hospitals_2026, 'hospitals_2026')
    const provName = String(r.province ?? '')
    const wr = weatherByProv.get(provName)
    const weather_season = wr ? {
      wettest_3mo_window: String(wr.wettest_3mo_window ?? ''),
      wet_peak_share_pct: num(wr.wet_peak_share_pct, 'wet_peak_share_pct'),
      rain_prepare_by: String(wr.rain_prepare_by ?? ''),
      latest_month: String(wr.latest_month ?? ''),
      temp_anomaly_c: optNum(wr.temp_anomaly_c),
      dengue_watch: String(wr.temp_dengue_watch ?? '').startsWith('Watch'),
      dengue_peak_window: String(wr.dengue_peak_window ?? ''),
      leptospirosis_peak_window: String(wr.leptospirosis_peak_window ?? ''),
      ili_peak_window: String(wr.ili_peak_window ?? ''),
    } : null
    return {
      region: String(r.region ?? ''),
      region_code: String(r.region_code ?? ''),
      province: provName,
      medshield_mapped: bool(r.medshield_mapped),
      expansion_tier: String(r.expansion_tier ?? ''),
      pop_2020: num(r.pop_2020, 'pop_2020'),
      pop_2024: num(r.pop_2024, 'pop_2024'),
      pop_growth_2020_2024_pct: num(r.pop_growth_2020_2024_pct, 'pop_growth_2020_2024_pct'),
      hospitals_2026: hospitals,
      primary_hc_2026: num(r.primary_hc_2026, 'primary_hc_2026'),
      doh_abtc_count: num(r.doh_abtc_count, 'doh_abtc_count'),
      doh_rhu_count: num(r.doh_rhu_count, 'doh_rhu_count'),
      doh_bhs_count: num(r.doh_bhs_count, 'doh_bhs_count'),
      line_items: num(isStrict ? r.strict_line_items : r.broad_line_items, 'line_items'),
      unique_awards: num(isStrict ? r.strict_unique_awards : r.broad_unique_awards, 'unique_awards'),
      coded_pes: num(r.strict_coded_pes, 'strict_coded_pes'),
      item_budget_php: budget,
      drugs_pct: num(isStrict ? r.strict_drugs_pct : r.broad_drugs_pct, 'drugs_pct'),
      supplies_pct: num(isStrict ? r.strict_supplies_pct : r.broad_supplies_pct, 'supplies_pct'),
      php_per_capita_yr: num(isStrict ? r.strict_php_per_capita_yr : r.broad_php_per_capita_yr, 'php_per_capita_yr'),
      php_m_per_hospital: hospitals > 0 ? Math.round((budget / 1e6 / hospitals) * 100) / 100 : 0,
      weather_season,
    }
  }).sort((a, b) => b.item_budget_php - a.item_budget_php)

  const calScopeRows = calendarRows.filter((r) => String(r.region_code ?? '') === region)
  const fiscal_calendar = calScopeRows.map((r) => {
    const isStrict = medicalScope === 'strict'
    const awards4yr = num(isStrict ? r.strict_total_awards_4yr : r.broad_total_awards_4yr, 'total_awards_4yr')
    const budget4yr = num(isStrict ? r.strict_total_budget_php_4yr : r.broad_total_budget_php_4yr, 'total_budget_php_4yr')
    const yearsIncluded = String(r.years_included ?? '2022-2025')
    const ymMatch = yearsIncluded.match(/^(\d{4})\s*[-–]\s*(\d{4})$/)
    const yearCount = ymMatch ? Math.max(1, Number(ymMatch[2]) - Number(ymMatch[1]) + 1) : 4
    return {
      region: String(r.region ?? ''),
      region_code: String(r.region_code ?? ''),
      calendar_month: num(r.calendar_month, 'calendar_month'),
      month_label: String(r.month_label ?? ''),
      years_included: yearsIncluded,
      total_awards_4yr: awards4yr,
      avg_monthly_awards: Math.round((awards4yr / yearCount) * 10) / 10,
      total_budget_php_4yr: budget4yr,
      avg_monthly_budget_php: Math.round((budget4yr / yearCount) * 100) / 100,
      share_pct: num(isStrict ? r.strict_share_pct : r.broad_share_pct, 'share_pct'),
      fiscal_peak_flag: bool(r.fiscal_peak_flag),
    }
  }).sort((a, b) => a.calendar_month - b.calendar_month)

  // Latest CPI reading per region + annual averages (2021-2026) for real-vs-nominal growth diagnosis
  const latestByRegion = new Map<string, Row>()
  const annualAcc = new Map<string, { region: string; region_code: string; year: number; n: number; medSum: number; allSum: number }>()
  let minCpiYm = ''
  let maxCpiYm = ''
  for (const r of cpiRows) {
    const rc = String(r.region_code ?? '')
    const ym = String(r.year_month ?? '')
    if (!minCpiYm || ym < minCpiYm) minCpiYm = ym
    if (!maxCpiYm || ym > maxCpiYm) maxCpiYm = ym
    if (region !== 'ALL' && rc !== region) continue
    const prev = latestByRegion.get(rc)
    if (!prev || ym > String(prev.year_month ?? '')) {
      latestByRegion.set(rc, r)
    }
    const yr = Number(ym.slice(0, 4))
    if (Number.isInteger(yr) && yr >= 2021) {
      const akey = `${rc}|${yr}`
      const cur = annualAcc.get(akey) ?? { region: String(r.region ?? ''), region_code: rc, year: yr, n: 0, medSum: 0, allSum: 0 }
      cur.n += 1
      cur.medSum += num(r.medicines_cpi, 'medicines_cpi')
      cur.allSum += num(r.all_items_cpi, 'all_items_cpi')
      annualAcc.set(akey, cur)
    }
  }

  const annualByRegYear = new Map<string, number>()
  const annualSorted = [...annualAcc.values()].sort((a, b) => a.region_code.localeCompare(b.region_code) || a.year - b.year)
  for (const a of annualSorted) {
    annualByRegYear.set(`${a.region_code}|${a.year}`, a.medSum / a.n)
  }
  const medicines_cpi_annual = annualSorted.map((a) => {
    const avgMed = a.medSum / a.n
    const avgAll = a.allSum / a.n
    const prevAvg = annualByRegYear.get(`${a.region_code}|${a.year - 1}`)
    const base2021 = annualByRegYear.get(`${a.region_code}|2021`)
    return {
      region: a.region,
      region_code: a.region_code,
      year: a.year,
      months_covered: a.n,
      avg_medicines_cpi: Math.round(avgMed * 100) / 100,
      avg_all_items_cpi: Math.round(avgAll * 100) / 100,
      yoy_medicines_pct: prevAvg ? Math.round(((avgMed / prevAvg) - 1) * 10000) / 100 : null,
      deflator_vs_2021: base2021 ? Math.round((avgMed / base2021) * 1000) / 1000 : null,
    }
  })

  const medicines_cpi_summary = [...latestByRegion.values()]
    .sort((a, b) => String(a.region_code).localeCompare(String(b.region_code)))
    .map((r) => ({
      region: String(r.region ?? ''),
      region_code: String(r.region_code ?? ''),
      latest_month: String(r.year_month ?? ''),
      medicines_cpi: num(r.medicines_cpi, 'medicines_cpi'),
      all_items_cpi: num(r.all_items_cpi, 'all_items_cpi'),
      medicines_cum_change_vs_2021_01_pct: optNum(r.medicines_cum_change_vs_2021_01_pct),
      all_items_cum_change_vs_2021_01_pct: optNum(r.all_items_cum_change_vs_2021_01_pct),
      medicines_yoy_pct: optNum(r.medicines_yoy_pct),
      medicines_deflator_2021_01_eq_1: optNum(r.medicines_deflator_2021_01_eq_1),
    }))

  return {
    status: 'external_public_proxy',
    approval_status: 'candidate_planning_context',
    guardrail: 'External public market proxy across all suppliers (PhilGEPS · PSA · HDX) — not MedShield sales, forecast inputs, or purchase quantities.',
    filters: { region, medical_scope: medicalScope },
    source: {
      scorecard_sha256: scSha,
      calendar_sha256: calSha,
      cpi_sha256: cpiSha,
      loaded_at_manila: loadedAt,
      philgeps_period: '2022 Q1–2026 Q3 (fiscal calendar 2022–2025 full years)',
      psa_census_year: 2024,
      psa_cpi_period: `${minCpiYm} to ${maxCpiYm}`,
      hdx_facilities_vintage: '2026-10-14 (province counts) & 2021-01 (DOH municipality types)',
    },
    summary: {
      provinces_count: provinces.length,
      total_pop_2024: provinces.reduce((s, p) => s + p.pop_2024, 0),
      total_hospitals_2026: provinces.reduce((s, p) => s + p.hospitals_2026, 0),
      total_primary_hc_2026: provinces.reduce((s, p) => s + p.primary_hc_2026, 0),
      total_item_budget_php: Math.round(provinces.reduce((s, p) => s + p.item_budget_php, 0) * 100) / 100,
      total_unique_awards: provinces.reduce((s, p) => s + p.unique_awards, 0),
      total_line_items: provinces.reduce((s, p) => s + p.line_items, 0),
    },
    provinces,
    fiscal_calendar,
    medicines_cpi_summary,
    medicines_cpi_annual,
    caveats: [
      'Public PhilGEPS totals cover all suppliers, not MedShield share, and do not modify mean_6/mean_2 forecasts (decisions 017 & 032).',
      'PhilGEPS 2021 official links served 2024 Q4 files (deduplicated); verified coverage is 2022 Q1–2026 Q3, and the fiscal calendar uses complete 2022–2025 years only.',
      'Supplier names are dropped and procuring entities are aggregated/coded; no buyer or contract matching is performed (decisions 026 & 036).',
    ],
  }
}

function csvEsc(v: unknown): string {
  const s = String(v ?? '')
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function regionalMarketContextToCsv(payload: RegionalMarketContextResponse): string {
  const lines: string[] = [
    `# MedShield Regional Market Context (External Public Proxy — Not MedShield Sales or Purchase Quantities)`,
    `# Region Filter: ${payload.filters.region} | Medical Scope: ${payload.filters.medical_scope} | Approval Status: ${payload.approval_status}`,
    `# Source SHA-256 (Scorecard): ${payload.source.scorecard_sha256} | Loaded: ${payload.source.loaded_at_manila}`,
    [
      'region', 'region_code', 'province', 'medshield_mapped', 'expansion_tier',
      'pop_2024', 'pop_growth_2020_2024_pct', 'hospitals_2026', 'primary_hc_2026',
      'line_items', 'unique_awards', 'item_budget_php', 'drugs_pct', 'supplies_pct',
      'php_per_capita_yr', 'php_m_per_hospital',
      'wettest_3mo_window', 'rain_prepare_by', 'dengue_watch', 'dengue_peak_window', 'leptospirosis_peak_window',
    ].join(','),
  ]
  for (const p of payload.provinces) {
    lines.push([
      p.region, p.region_code, p.province, p.medshield_mapped, p.expansion_tier,
      p.pop_2024, p.pop_growth_2020_2024_pct, p.hospitals_2026, p.primary_hc_2026,
      p.line_items, p.unique_awards, p.item_budget_php, p.drugs_pct, p.supplies_pct,
      p.php_per_capita_yr, p.php_m_per_hospital,
      p.weather_season?.wettest_3mo_window ?? '', p.weather_season?.rain_prepare_by ?? '',
      p.weather_season ? (p.weather_season.dengue_watch ? 'Watch' : 'Normal') : '',
      p.weather_season?.dengue_peak_window ?? '', p.weather_season?.leptospirosis_peak_window ?? '',
    ].map(csvEsc).join(','))
  }
  return lines.join('\r\n') + '\r\n'
}

export async function readRegionalMarketContext(
  options: { region?: RegionScope; medicalScope?: MedicalScope } = {},
  exec = executeDatabricksStatement,
): Promise<RegionalMarketContextResponse> {
  const sql = regionalMarketContextSql()
  const [sc, cal, cpi, weather] = await Promise.all([
    exec(sql.scorecard),
    exec(sql.calendar),
    exec(sql.cpi, { rowLimit: 1000 }),
    exec(sql.weather),
  ])
  if (weather.rows.length !== EXPECTED_PROVINCES) {
    throw new Error(`Expected ${EXPECTED_PROVINCES} regional weather rows, received ${weather.rows.length}`)
  }
  return buildRegionalMarketContext(sc.rows, cal.rows, cpi.rows, options, weather.rows)
}
