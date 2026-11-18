/**
 * Frozen NASA POWER monthly weather (rainfall, mean temperature, mean relative humidity) for the seven decision-020
 * territories, from workspace.medshield_silver.weather_nasa_power_monthly_candidate. DOH cases and population are reused
 * unchanged from outputs/rain_disease_test_20261118 (committed). Run from backend/:
 *   npx tsx ../outputs/climate_disease_test_20261118/extract.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'

const here = path.resolve(__dirname)
const IDS: Record<string, string> = {'Batangas': 'PH-PROVINCE-BATANGAS', 'Cavite': 'PH-PROVINCE-CAVITE', 'Laguna': 'PH-PROVINCE-LAGUNA', 'Quezon': 'PH-PROVINCE-QUEZON',
  'Camarines Norte': 'PH-PROVINCE-CAMARINES-NORTE', 'Camarines Sur': 'PH-PROVINCE-CAMARINES-SUR', 'Marinduque': 'PH-PROVINCE-MARINDUQUE'}
;(async () => {
  const names = Object.keys(IDS).map(n => `'${n}'`).join(',')
  const rows = (await ex(`SELECT territory, DATE_FORMAT(period_start,'yyyy-MM') AS month, CAST(rainfall_mm AS STRING) AS rain_mm,
      CAST(avg_temperature_c AS STRING) AS temp_c, CAST(avg_relative_humidity_pct AS STRING) AS rh_pct
    FROM workspace.medshield_silver.weather_nasa_power_monthly_candidate WHERE provider='nasa_power' AND territory IN (${names}) ORDER BY 1, 2`, {rowLimit: 5000})).rows
  const text = ['territory_id,month,rain_mm,temp_c,rh_pct', ...rows.map(r => [IDS[String(r.territory)], r.month, r.rain_mm, r.temp_c, r.rh_pct].join(','))].join('\n') + '\n'
  writeFileSync(path.join(here, 'nasa_power.csv'), text)
  const per: Record<string, number> = {}; for (const r of rows) per[String(r.territory)] = (per[String(r.territory)] ?? 0) + 1
  const manifest = {source: 'workspace.medshield_silver.weather_nasa_power_monthly_candidate', rows: rows.length, per_territory: per,
    first: rows[0]?.month, last: rows.at(-1)?.month, sha256: createHash('sha256').update(text).digest('hex'),
    reused: '../rain_disease_test_20261118/doh_cases.csv and population.csv (committed bcc1064)', extracted_at: new Date().toISOString()}
  writeFileSync(path.join(here, 'input_manifest.json'), JSON.stringify(manifest, null, 2) + '\n'); console.log(manifest)
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
