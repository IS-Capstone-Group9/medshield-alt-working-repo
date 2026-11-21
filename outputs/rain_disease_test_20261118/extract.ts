/**
 * Frozen inputs for the rain -> disease test: RSI (approved proxy) and approved-station rainfall from warehouse release
 * 5df98130b9ec13ef; monthly DOH cases per territory from Silver under the approved mapping (decision 020: only
 * province rows whose region matches the territory's region); PSA mid-year population per territory.
 * Run from backend/:  npx tsx ../outputs/rain_disease_test_20261118/extract.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const here = path.resolve(__dirname), W = 'workspace.medshield_warehouse.release_5df98130b9ec13ef'
export const APPROVED_MAPPING = [
  ['REGION IV-A (CALABARZON)', 'BATANGAS', 'PH-PROVINCE-BATANGAS'], ['REGION IV-A (CALABARZON)', 'CAVITE', 'PH-PROVINCE-CAVITE'],
  ['REGION IV-A (CALABARZON)', 'LAGUNA', 'PH-PROVINCE-LAGUNA'], ['REGION IV-A (CALABARZON)', 'QUEZON', 'PH-PROVINCE-QUEZON'],
  ['REGION V (BICOL REGION)', 'CAMARINES NORTE', 'PH-PROVINCE-CAMARINES-NORTE'], ['REGION V (BICOL REGION)', 'CAMARINES SUR', 'PH-PROVINCE-CAMARINES-SUR'],
  ['MIMAROPA REGION', 'MARINDUQUE', 'PH-PROVINCE-MARINDUQUE'], ['REGION IV-B (MIMAROPA)', 'MARINDUQUE', 'PH-PROVINCE-MARINDUQUE'],
] as const
const csvOut = (name: string, head: string[], rows: Record<string, unknown>[]) => { const t = [head.join(','), ...rows.map(r => head.map(h => String(r[h] ?? '')).join(','))].join('\n') + '\n'; writeFileSync(path.join(here, name), t); return createHash('sha256').update(t).digest('hex') }
;(async () => {
  const q = async (s: string) => (await ex(s, {rowLimit: 100000})).rows
  const rsi = await q(`SELECT territory_id, calendar_month AS month, CAST(signal_value AS STRING) AS value FROM ${W}_territory_signal_monthly_v2
    WHERE signal_family='WEATHER_INDEX' AND is_external_join_ready ORDER BY 1, 2`)
  const rain = await q(`SELECT territory_id, calendar_month AS month, CAST(signal_value AS STRING) AS value FROM ${W}_territory_signal_monthly_v2
    WHERE signal_family='WEATHER' AND signal='RAINFALL_TOTAL_MM' AND is_external_join_ready ORDER BY 1, 2`)
  const pairs = APPROVED_MAPPING.map(([r, p, t]) => `('${r}','${p}','${t}')`).join(',')
  const cases = await q(`WITH m AS (SELECT * FROM VALUES ${pairs} AS m(region, province, territory_id))
    SELECT m.territory_id, DATE_FORMAT(d.date,'yyyy-MM') AS month, d.disease_name AS disease, CAST(SUM(d.case_count) AS STRING) AS cases
    FROM workspace.medshield_silver.external_restart_doh_monthly_candidate d JOIN m ON TRIM(d.region) = m.region AND UPPER(TRIM(d.province_city)) = m.province
    WHERE d.disease_name IN ('Dengue','Leptospirosis','Typhoid Fever') GROUP BY 1, 2, 3 ORDER BY 1, 2, 3`)
  const pop = await q(`SELECT territory_id, CAST(year AS STRING) AS year, CAST(mid_year_population AS STRING) AS population FROM ${W}_territory_population_yearly ORDER BY 1, 2`)
  const manifest = {warehouse_release: '5df98130b9ec13ef', approved_mapping: APPROVED_MAPPING, extracted_at: new Date().toISOString(),
    files: {rsi: [rsi.length, csvOut('rsi.csv', ['territory_id', 'month', 'value'], rsi)], rain: [rain.length, csvOut('rain.csv', ['territory_id', 'month', 'value'], rain)],
      cases: [cases.length, csvOut('doh_cases.csv', ['territory_id', 'month', 'disease', 'cases'], cases)], population: [pop.length, csvOut('population.csv', ['territory_id', 'year', 'population'], pop)]}}
  writeFileSync(path.join(here, 'input_manifest.json'), JSON.stringify(manifest, null, 2) + '\n'); console.log(JSON.stringify(manifest.files))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
