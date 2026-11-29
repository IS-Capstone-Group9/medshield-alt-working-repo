import {executeDatabricksStatement} from './databricks'

/**
 * Rain and disease early warning per territory (planning context only; decision 017).
 * Evidence: rainfall severity precedes higher leptospirosis and dengue 1-2 months later in the same territory
 * (outputs/rain_disease_test_20261118, pre-registered, passed). RSI is the NASA POWER rainfall severity proxy
 * (decision 012), read from Silver so the latest months are included. DII is DOH cases per 100,000 under the decision-020
 * mapping (region-matched rows only), with PSA mid-year population from the current warehouse release.
 * Rule (descriptive, fixed here): a territory is flagged when its latest month's RSI is at or above the 75th percentile of
 * the same calendar month in 2018 and later earlier years. "Normal" disease is the median of the same calendar month in
 * earlier years. Nothing here is a sales forecast or a purchase instruction.
 */
type Row = Record<string, string | null>
export const EW_TERRITORIES: Record<string, {region: string[]; province: string; label: string}> = {
  'Batangas': {region: ['REGION IV-A (CALABARZON)'], province: 'BATANGAS', label: 'Batangas'},
  'Cavite': {region: ['REGION IV-A (CALABARZON)'], province: 'CAVITE', label: 'Cavite'},
  'Laguna': {region: ['REGION IV-A (CALABARZON)'], province: 'LAGUNA', label: 'Laguna'},
  'Quezon': {region: ['REGION IV-A (CALABARZON)'], province: 'QUEZON', label: 'Quezon'},
  'Camarines Norte': {region: ['REGION V (BICOL REGION)'], province: 'CAMARINES NORTE', label: 'Camarines Norte'},
  'Camarines Sur': {region: ['REGION V (BICOL REGION)'], province: 'CAMARINES SUR', label: 'Camarines Sur'},
  'Marinduque': {region: ['MIMAROPA REGION', 'REGION IV-B (MIMAROPA)'], province: 'MARINDUQUE', label: 'Marinduque'},
}
export const EW_RULE = {rainPercentile: 75, firstYear: 2018, seriesMonths: 24, diseases: ['Dengue', 'Leptospirosis']} as const
/**
 * Item 5 (disease preparedness plan): each territory's own rain season from NASA POWER, not Metro Manila stations.
 * Rule fixed here: mean rainfall per calendar month over complete years from EW_RULE.firstYear; the peak window is the
 * 3 consecutive calendar months (wrapping Dec→Jan) with the highest mean; "prepare by" is one quarter before the window
 * starts, matching the hospital/LGU planning lead (RA 12009, docs/RRL_REGIONAL_DISEASE_WEATHER_2020_2026.md B2).
 * PAGASA Modified Coronas type is shown only where that reference (B1) names the province; otherwise null.
 */
export const PAGASA_TYPE: Record<string, string | null> = {
  'Quezon': 'Type II in the east (no dry season, peak Nov–Jan); partly Type III in the south',
  'Camarines Sur': 'Type II in the east and north; Type IV in the west',
  'Marinduque': 'Type IV (rain fairly even all year)',
  'Batangas': null, 'Cavite': null, 'Laguna': null, 'Camarines Norte': null,
}
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function rainSeason(byMonth: Map<string, number>, firstYear: number) {
  const years = new Map<string, number>()
  for (const k of byMonth.keys()) if (Number(k.slice(0, 4)) >= firstYear) years.set(k.slice(0, 4), (years.get(k.slice(0, 4)) ?? 0) + 1)
  const complete = new Set([...years].filter(([, n]) => n === 12).map(([y]) => y))
  if (complete.size < 3) return null
  const mean = Array.from({length: 12}, (_, i) => { const xs = [...complete].map(y => byMonth.get(`${y}-${String(i + 1).padStart(2, '0')}`)!); return xs.reduce((a, b) => a + b, 0) / xs.length })
  let start = 0, best = -1
  for (let i = 0; i < 12; i++) { const v = mean[i] + mean[(i + 1) % 12] + mean[(i + 2) % 12]; if (v > best) { best = v; start = i } }
  const peak = [start, (start + 1) % 12, (start + 2) % 12]
  const totalMean = mean.reduce((a, b) => a + b, 0)
  return {years: complete.size, monthly_mean_mm: mean.map(v => Math.round(v * 10) / 10), peak_months: peak.map(i => MONTH[i]),
    peak_label: `${MONTH[peak[0]]}–${MONTH[peak[2]]}`, prepare_by: MONTH[(start + 9) % 12], peak_share_pct: totalMean > 0 ? 100 * best / totalMean : 0}
}
/** Item 6: ENSO phase as planning context only (B5). No forecast skill is claimed. */
export function ensoContext(phase: string) {
  const p = phase.toLowerCase()
  if (p.includes('nino') || p.includes('niño')) return 'El Niño: heat and household water storage raise dengue context; drought-hardened soil can worsen flash floods when rain returns.'
  if (p.includes('nina') || p.includes('niña')) return 'La Niña: more cyclones and flooding raise leptospirosis and water-borne disease context.'
  return 'Neutral: no ENSO-driven change to the usual seasonal context.'
}
const POPULATION_ID = (t: string) => 'PH-PROVINCE-' + t.toUpperCase().replace(/ /g, '-')

export function earlyWarningSql(releaseId: string) {
  if (!/^[a-f0-9]{16}$/.test(releaseId)) throw new Error('Invalid warehouse release id')
  const names = Object.keys(EW_TERRITORIES).map(t => `'${t}'`).join(',')
  const pairs = Object.entries(EW_TERRITORIES).flatMap(([t, v]) => v.region.map(r => `('${r}','${v.province}','${t}')`)).join(',')
  return {
    rain: `SELECT territory, DATE_FORMAT(period_start,'yyyy-MM') AS month, CAST(rainfall_severity_proxy AS STRING) AS rsi, CAST(rainfall_mm AS STRING) AS rain_mm,
      CAST(avg_temperature_c AS STRING) AS temp_c
      FROM workspace.medshield_silver.weather_nasa_power_monthly_candidate WHERE provider='nasa_power' AND territory IN (${names})`,
    cases: `WITH m AS (SELECT * FROM VALUES ${pairs} AS m(region, province, territory))
      SELECT m.territory, DATE_FORMAT(d.date,'yyyy-MM') AS month, d.disease_name AS disease, CAST(SUM(d.case_count) AS STRING) AS cases
      FROM workspace.medshield_silver.external_restart_doh_monthly_candidate d JOIN m ON TRIM(d.region) = m.region AND UPPER(TRIM(d.province_city)) = m.province
      WHERE d.disease_name IN ('Dengue','Leptospirosis') GROUP BY 1, 2, 3`,
    population: `SELECT territory_id, CAST(year AS STRING) AS year, CAST(mid_year_population AS STRING) AS population
      FROM workspace.medshield_warehouse.release_${releaseId}_territory_population_yearly`,
    enso: `SELECT month, season, CAST(oni_anomaly_c AS STRING) AS oni, phase, strength FROM workspace.medshield_warehouse.ext_enso_oni_monthly ORDER BY month DESC LIMIT 1`,
  }
}

const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const percentile = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); if (!s.length) return null; const i = (s.length - 1) * p / 100, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo) }
const median = (xs: number[]) => percentile(xs, 50)
const monthsBetween = (a: string, b: string) => { const out: string[] = []; let [y, m] = a.split('-').map(Number); const [by, bm] = b.split('-').map(Number)
  while (y < by || (y === by && m <= bm)) { out.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m === 13) { y++; m = 1 } } return out }

export function buildEarlyWarning(releaseId: string, rain: Row[], cases: Row[], population: Row[], enso: Row[] = []) {
  const pop = new Map(population.map(r => [`${r.territory_id}|${r.year}`, num(r.population)]))
  const rsi = new Map<string, number>(), mm = new Map<string, number>()
  const temp = new Map<string, number>()
  for (const r of rain) { rsi.set(`${r.territory}|${r.month}`, num(r.rsi)); mm.set(`${r.territory}|${r.month}`, num(r.rain_mm))
    if (r.temp_c !== undefined && r.temp_c !== null && r.temp_c !== '') temp.set(`${r.territory}|${r.month}`, num(r.temp_c)) }
  const caseMap = new Map<string, number>(), reported = new Set<string>(); let lastCase = ''
  for (const r of cases) { caseMap.set(`${r.territory}|${r.disease}|${r.month}`, num(r.cases)); reported.add(`${r.territory}|${r.month}`); if (String(r.month) > lastCase) lastCase = String(r.month) }
  const territories = Object.keys(EW_TERRITORIES)
  for (const t of territories) if (![...rsi.keys()].some(k => k.startsWith(t + '|'))) throw new Error('Territory missing from rainfall: ' + t)
  if (!lastCase) throw new Error('No DOH cases')
  const lastRain = [...rsi.keys()].map(k => k.split('|')[1]).sort().at(-1)!
  const dii = (t: string, d: string, m: string) => { const p = pop.get(`${POPULATION_ID(t)}|${m.slice(0, 4)}`); if (p === undefined || p <= 0) return null
    // A province with no DOH row for any disease that month did not report: unknown, not zero cases.
    if (m > lastCase || !reported.has(`${t}|${m}`)) return null
    return 1e5 * (caseMap.get(`${t}|${d}|${m}`) ?? 0) / p }
  const out = territories.map(t => {
    const sameMonth = (m: string) => monthsBetween(`${EW_RULE.firstYear}-01`, lastRain).filter(x => x.slice(5) === m.slice(5) && x < m.slice(0, 4) + '-01')
    const history = sameMonth(lastRain).map(m => rsi.get(`${t}|${m}`)).filter((v): v is number => v !== undefined)
    const threshold = percentile(history, EW_RULE.rainPercentile), now = rsi.get(`${t}|${lastRain}`) ?? null
    const disease = Object.fromEntries(EW_RULE.diseases.map(d => {
      const latest = dii(t, d, lastCase), normal = median(sameMonth(lastCase).map(m => dii(t, d, m)).filter((v): v is number => v !== null))
      return [d, {month: lastCase, dii: latest, normal_dii: normal, ratio: latest !== null && normal ? latest / normal : null}]
    }))
    const series = monthsBetween('2000-01', lastRain).slice(-EW_RULE.seriesMonths).map(m => ({month: m, rsi: rsi.get(`${t}|${m}`) ?? null, rain_mm: mm.get(`${t}|${m}`) ?? null,
      dengue_dii: dii(t, 'Dengue', m), leptospirosis_dii: dii(t, 'Leptospirosis', m)}))
    // Phase 3: temperature context. Passed test: temperature leads dengue by 2 months (rho +0.41; outputs/climate_disease_test_20261118).
    // Correlation only; the dengue case model found no added skill from weather, so this is context, never a forecast input.
    const tNow = temp.get(`${t}|${lastRain}`) ?? null
    const tNormal = median(sameMonth(lastRain).map(m => temp.get(`${t}|${m}`)).filter((v): v is number => v !== undefined))
    const temperature = tNow === null ? null : {month: lastRain, mean_c: tNow, normal_c: tNormal, anomaly_c: tNormal === null ? null : tNow - tNormal,
      watch_dengue_from: tNormal !== null && tNow - tNormal >= 0.5 ? monthsBetween(lastRain, `${Number(lastRain.slice(0, 4)) + 1}-12`)[2] : null}
    const mine = new Map([...mm].filter(([k]) => k.startsWith(t + '|')).map(([k, v]) => [k.split('|')[1], v]))
    return {territory: EW_TERRITORIES[t].label, climate: {pagasa_type: PAGASA_TYPE[t] ?? null, observed_season: rainSeason(mine, EW_RULE.firstYear), basis: 'NASA POWER monthly rainfall for this province'}, temperature, rain_month: lastRain, rsi: now, rain_mm: mm.get(`${t}|${lastRain}`) ?? null, rsi_threshold: threshold,
      rain_flag: now !== null && threshold !== null && now >= threshold, history_years: history.length, disease, series}
  })
  return {status: 'early_warning_context', source: {warehouse_release: releaseId, rain: 'NASA POWER rainfall severity proxy (decision 012)', disease: 'DOH cases per 100,000, decision-020 mapping'},
    rule: EW_RULE, latest_rain_month: lastRain, latest_disease_month: lastCase, territories: out,
    coverage: {territories: territories.length, not_covered: ['Albay'], note: 'Albay is a MedShield delivery area but its DOH mapping and weather series are not approved yet (decision 020), so it is not shown. A province-month with no DOH report is unavailable, not zero cases.'},
    enso: enso[0] ? {month: String(enso[0].month), season: String(enso[0].season), oni: num(enso[0].oni), phase: String(enso[0].phase), strength: String(enso[0].strength ?? ''),
      source: 'NOAA CPC Oceanic Nino Index', context: ensoContext(String(enso[0].phase))} : null,
    evidence: 'outputs/rain_disease_test_20261118 (pre-registered; leptospirosis rho +0.46, dengue +0.25 one month after rain)',
    interpretation: 'planning_context_not_sales_forecast', forecast_approved: false, procurement_approved: false}
}

export async function readEarlyWarning(execute = executeDatabricksStatement) {
  const {CURRENT_RELEASE_SQL} = await import('./territorySignals')
  const head = (await execute(CURRENT_RELEASE_SQL, {rowLimit: 2})).rows
  if (head.length !== 1 || !head[0].release_id) throw new Error('No single current warehouse release')
  const releaseId = String(head[0].release_id), sql = earlyWarningSql(releaseId)
  const [rain, cases, population, enso] = await Promise.all([execute(sql.rain, {rowLimit: 5000}), execute(sql.cases, {rowLimit: 20000}), execute(sql.population, {rowLimit: 500}),
    execute(sql.enso, {rowLimit: 1}).catch(() => ({rows: []}))])
  return buildEarlyWarning(releaseId, rain.rows, cases.rows, population.rows, enso.rows)
}
