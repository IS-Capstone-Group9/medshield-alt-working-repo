/**
 * 16-Province Seasonal Disease-Pattern & Case-Forecast Benchmark Study (29 November 2026).
 * Source: workspace.medshield_silver.external_restart_doh_monthly_candidate (2018-01 to 2026-09).
 *
 * Governance (docs/DECISIONS.md decisions 017, 020, 033):
 * - Region-matched rows only (excludes DOH cross-region entry errors).
 * - Targets territory disease case patterns & territory planning calendars ONLY — never MedShield sales forecasts.
 * - Clinical treatment protocols for ILI/SARI, Acute Bloody Diarrhea, and Rabies remain pending clinician review (G04).
 *
 * Usage:
 *   npx --prefix backend tsx outputs/regional_disease_patterns_20261129/build_disease_patterns.ts
 */
import fs from 'node:fs'
import path from 'node:path'
import { executeDatabricksStatement } from '../../backend/src/databricks'

const envPath = path.resolve(process.cwd(), 'backend/.env')
if (fs.existsSync(envPath)) {
  for (const l of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
  }
}

const OUT = path.resolve(process.cwd(), 'outputs/regional_disease_patterns_20261129')
fs.mkdirSync(OUT, { recursive: true })

const PROVINCE_SPECS: Array<{ regionCode: string; regionMatches: string[]; province: string; dohMatch: string[] }> = [
  { regionCode: 'IV-A', regionMatches: ['REGION IV-A (CALABARZON)'], province: 'Batangas', dohMatch: ['BATANGAS'] },
  { regionCode: 'IV-A', regionMatches: ['REGION IV-A (CALABARZON)'], province: 'Cavite', dohMatch: ['CAVITE'] },
  { regionCode: 'IV-A', regionMatches: ['REGION IV-A (CALABARZON)'], province: 'Laguna', dohMatch: ['LAGUNA'] },
  { regionCode: 'IV-A', regionMatches: ['REGION IV-A (CALABARZON)'], province: 'Quezon', dohMatch: ['QUEZON', 'LUCENA CITY'] },
  { regionCode: 'IV-A', regionMatches: ['REGION IV-A (CALABARZON)'], province: 'Rizal', dohMatch: ['RIZAL'] },
  { regionCode: 'IV-B', regionMatches: ['MIMAROPA REGION', 'REGION IV-B (MIMAROPA)'], province: 'Marinduque', dohMatch: ['MARINDUQUE'] },
  { regionCode: 'IV-B', regionMatches: ['MIMAROPA REGION', 'REGION IV-B (MIMAROPA)'], province: 'Occidental Mindoro', dohMatch: ['OCCIDENTAL MINDORO'] },
  { regionCode: 'IV-B', regionMatches: ['MIMAROPA REGION', 'REGION IV-B (MIMAROPA)'], province: 'Oriental Mindoro', dohMatch: ['ORIENTAL MINDORO'] },
  { regionCode: 'IV-B', regionMatches: ['MIMAROPA REGION', 'REGION IV-B (MIMAROPA)'], province: 'Palawan', dohMatch: ['PALAWAN', 'PUERTO PRINCESA CITY'] },
  { regionCode: 'IV-B', regionMatches: ['MIMAROPA REGION', 'REGION IV-B (MIMAROPA)'], province: 'Romblon', dohMatch: ['ROMBLON'] },
  { regionCode: 'V', regionMatches: ['REGION V (BICOL REGION)', 'REGION V (BICOL)'], province: 'Albay', dohMatch: ['ALBAY'] },
  { regionCode: 'V', regionMatches: ['REGION V (BICOL REGION)', 'REGION V (BICOL)'], province: 'Camarines Norte', dohMatch: ['CAMARINES NORTE'] },
  { regionCode: 'V', regionMatches: ['REGION V (BICOL REGION)', 'REGION V (BICOL)'], province: 'Camarines Sur', dohMatch: ['CAMARINES SUR'] },
  { regionCode: 'V', regionMatches: ['REGION V (BICOL REGION)', 'REGION V (BICOL)'], province: 'Catanduanes', dohMatch: ['CATANDUANES'] },
  { regionCode: 'V', regionMatches: ['REGION V (BICOL REGION)', 'REGION V (BICOL)'], province: 'Masbate', dohMatch: ['MASBATE'] },
  { regionCode: 'V', regionMatches: ['REGION V (BICOL REGION)', 'REGION V (BICOL)'], province: 'Sorsogon', dohMatch: ['SORSOGON'] },
]

const DISEASES = [
  'Dengue',
  'Leptospirosis',
  'Typhoid Fever',
  'Influenza-like Illness',
  'Acute Bloody Diarrhea',
  'Rabies',
]

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function csvEsc(v: unknown) {
  const s = String(v ?? '')
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

async function main() {
  const pairs: string[] = []
  for (const sp of PROVINCE_SPECS) {
    for (const rm of sp.regionMatches) {
      for (const dm of sp.dohMatch) {
        pairs.push(`('${rm.replace(/'/g, "''")}','${dm.replace(/'/g, "''")}','${sp.regionCode}','${sp.province.replace(/'/g, "''")}')`)
      }
    }
  }
  const diseaseList = DISEASES.map((d) => `'${d}'`).join(',')
  const sql = `
    WITH m AS (SELECT * FROM VALUES ${pairs.join(',')} AS m(region, province_city, region_code, province))
    SELECT
      m.region_code,
      m.province,
      d.disease_name,
      DATE_FORMAT(d.date, 'yyyy-MM') AS ym,
      CAST(SUM(d.case_count) AS STRING) AS cases
    FROM workspace.medshield_silver.external_restart_doh_monthly_candidate d
    JOIN m
      ON UPPER(TRIM(d.region)) = m.region
     AND UPPER(TRIM(d.province_city)) = m.province_city
    WHERE d.disease_name IN (${diseaseList})
      AND d.date >= DATE '2018-01-01'
    GROUP BY 1, 2, 3, 4
    ORDER BY 1, 2, 3, 4
  `
  const res = await executeDatabricksStatement(sql, { rowLimit: 20000 })
  console.log(`[DOH Silver] Fetched ${res.rows.length} province-disease-month rows`)

  // Organize into Map<province|disease, Map<ym, cases>>
  const series = new Map<string, Map<string, number>>()
  const regByProv = new Map<string, string>()
  for (const r of res.rows) {
    const prov = String(r.province)
    const dis = String(r.disease_name)
    const ym = String(r.ym)
    const val = Number(r.cases ?? 0)
    regByProv.set(prov, String(r.region_code))
    const key = `${prov}|${dis}`
    if (!series.has(key)) series.set(key, new Map())
    series.get(key)!.set(ym, (series.get(key)!.get(ym) ?? 0) + val)
  }

  // Generate complete month grid 2018-01 .. 2026-09
  const allMonths: string[] = []
  for (let y = 2018; y <= 2026; y++) {
    const maxM = y === 2026 ? 9 : 12
    for (let m = 1; m <= maxM; m++) {
      allMonths.push(`${y}-${String(m).padStart(2, '0')}`)
    }
  }
  const testMonths = allMonths.filter((ym) => ym >= '2024-01' && ym <= '2026-09')

  const calOut: Array<Record<string, unknown>> = []
  const benchAgg = new Map<string, {
    actualSum: number
    errCalMean: number
    errLastYear: number
    errMean3: number
    casesTested: number
  }>()

  for (const sp of PROVINCE_SPECS) {
    for (const dis of DISEASES) {
      const mMap = series.get(`${sp.province}|${dis}`) ?? new Map<string, number>()
      // Complete years 2018..2025 for seasonal calendar (missing months treated as 0 reported cases for that disease-province)
      const byCalMo = Array.from({ length: 12 }, () => 0)
      let total2018_2025 = 0
      for (let y = 2018; y <= 2025; y++) {
        for (let m = 1; m <= 12; m++) {
          const v = mMap.get(`${y}-${String(m).padStart(2, '0')}`) ?? 0
          byCalMo[m - 1] += v
          total2018_2025 += v
        }
      }
      const meanByMo = byCalMo.map((v) => v / 8)
      let bestStart = 0
      let best3 = -1
      for (let i = 0; i < 12; i++) {
        const s3 = meanByMo[i] + meanByMo[(i + 1) % 12] + meanByMo[(i + 2) % 12]
        if (s3 > best3) { best3 = s3; bestStart = i }
      }
      const peakEnd = (bestStart + 2) % 12
      const prepareIdx = (bestStart + 9) % 12
      const peakShare = total2018_2025 > 0 ? (best3 / (total2018_2025 / 8)) * 100 : 0
      const latest2026 = Array.from({ length: 9 }, (_, i) => mMap.get(`2026-${String(i + 1).padStart(2, '0')}`) ?? 0).reduce((a, b) => a + b, 0)

      calOut.push({
        region_code: sp.regionCode,
        province: sp.province,
        disease: dis,
        total_cases_2018_2025: total2018_2025,
        avg_annual_cases: Math.round((total2018_2025 / 8) * 10) / 10,
        cases_2026_ytd_sep: latest2026,
        peak_3mo_window: total2018_2025 > 0 ? `${MONTH_NAMES[bestStart]}–${MONTH_NAMES[peakEnd]}` : 'No reported cases',
        peak_share_pct: Math.round(peakShare * 10) / 10,
        prepare_by_month: total2018_2025 > 0 ? MONTH_NAMES[prepareIdx] : '–',
      })

      // 1-month-ahead rolling origin benchmark on 2024-01..2026-09 (strictly origin-available history!)
      const b = benchAgg.get(dis) ?? { actualSum: 0, errCalMean: 0, errLastYear: 0, errMean3: 0, casesTested: 0 }
      for (const ym of testMonths) {
        const idx = allMonths.indexOf(ym)
        const actual = mMap.get(ym) ?? 0
        const moStr = ym.slice(5, 7)
        const priorSameMo = allMonths.slice(0, idx).filter((x) => x.slice(5, 7) === moStr).map((x) => mMap.get(x) ?? 0)
        const predCalMean = priorSameMo.length ? priorSameMo.reduce((a, c) => a + c, 0) / priorSameMo.length : 0
        const predLastYear = mMap.get(`${Number(ym.slice(0, 4)) - 1}-${moStr}`) ?? 0
        const prior3 = allMonths.slice(Math.max(0, idx - 3), idx).map((x) => mMap.get(x) ?? 0)
        const predMean3 = prior3.length ? prior3.reduce((a, c) => a + c, 0) / prior3.length : 0

        b.actualSum += actual
        b.errCalMean += Math.abs(actual - predCalMean)
        b.errLastYear += Math.abs(actual - predLastYear)
        b.errMean3 += Math.abs(actual - predMean3)
        b.casesTested += 1
      }
      benchAgg.set(dis, b)
    }
  }

  // Write seasonal calendar CSV
  const calCols = Object.keys(calOut[0])
  fs.writeFileSync(
    path.join(OUT, 'province_disease_seasonal_calendar_16prov.csv'),
    [calCols.join(','), ...calOut.map((r) => calCols.map((c) => csvEsc(r[c])).join(','))].join('\r\n') + '\r\n',
    'utf-8',
  )

  // Write case-forecast benchmark CSV
  const benchRows = DISEASES.map((dis) => {
    const b = benchAgg.get(dis)!
    const wCal = b.actualSum > 0 ? Math.round((b.errCalMean / b.actualSum) * 1000) / 10 : null
    const wLy = b.actualSum > 0 ? Math.round((b.errLastYear / b.actualSum) * 1000) / 10 : null
    const wM3 = b.actualSum > 0 ? Math.round((b.errMean3 / b.actualSum) * 1000) / 10 : null
    const best = [
      ['3-month rolling mean', wM3 ?? 999],
      ['Calendar-month mean', wCal ?? 999],
      ['Same-month last year', wLy ?? 999],
    ].sort((a, c) => (a[1] as number) - (c[1] as number))[0][0]
    return {
      disease: dis,
      provinces_covered: 16,
      test_window: '2024-01 to 2026-09 (33 months)',
      province_months_scored: b.casesTested,
      total_actual_cases_test: b.actualSum,
      wape_mean3_pct: wM3,
      wape_calendar_mean_pct: wCal,
      wape_same_month_last_year_pct: wLy,
      lowest_error_baseline: best,
    }
  })
  const bCols = Object.keys(benchRows[0])
  fs.writeFileSync(
    path.join(OUT, 'disease_case_forecast_benchmarks_16prov.csv'),
    [bCols.join(','), ...benchRows.map((r) => bCols.map((c) => csvEsc((r as Record<string, unknown>)[c])).join(','))].join('\r\n') + '\r\n',
    'utf-8',
  )
  console.log(JSON.stringify(benchRows, null, 2))
}

main().catch((e) => { console.error(e); process.exit(1) })
