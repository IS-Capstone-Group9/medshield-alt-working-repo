/**
 * Exploratory context analyses (not pre-registered; descriptive only), read from workspace.medshield_warehouse:
 *  (a) MedShield yearly gross margin (pinned itemized Gold v0, margin-eligible rows) vs yearly change in the PSA CPI for
 *      medicines, vaccines and pharmaceuticals in Quezon Province and for all items.
 *  (b) Yearly dengue and leptospirosis per 100,000 (7 decision-020 territories, DOH Silver) vs the mean ONI over
 *      June-October (the wet and dengue season).
 * Run from backend/:  npx tsx ../outputs/external_sources_20261118/scripts/context_analysis.ts
 */
import '../../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../../backend/src/databricks'

const q = async (s: string) => (await ex(s, {rowLimit: 5000})).rows
const spearman = (x: number[], y: number[]) => { const rk = (v: number[]) => { const o = v.map((a, i) => [a, i]).sort((a, b) => a[0] - b[0]), r = Array(v.length); o.forEach(([, i], k) => r[i] = k); return r }
  const a = rk(x), b = rk(y), n = x.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n
  let num = 0, da = 0, db = 0; for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2 } return num / Math.sqrt(da * db) }
;(async () => {
  const margin = await q(`SELECT CAST(YEAR(date_delivered) AS STRING) y, CAST(100 * SUM(CASE WHEN is_gross_margin_technically_eligible AND gross_margin_amount IS NOT NULL THEN gross_margin_amount END)
      / SUM(CASE WHEN is_gross_margin_technically_eligible AND gross_margin_amount IS NOT NULL THEN net_sales END) AS STRING) m
    FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0 WHERE is_net_sales_technically_eligible GROUP BY 1`)
  const cpi = await q(`SELECT geography, commodity, SUBSTR(month,1,4) y, CAST(AVG(cpi_2018_100) AS STRING) v FROM workspace.medshield_warehouse.ext_psa_cpi_health_monthly GROUP BY 1, 2, 3`)
  const get = (geo: string, com: string, y: number) => { const r = cpi.find(c => c.geography === geo && String(c.commodity).startsWith(com) && Number(c.y) === y); return r ? Number(r.v) : null }
  const a = []
  for (let y = 2019; y <= 2025; y++) {
    const yoy = (geo: string, com: string) => { const now = get(geo, com, y), prev = get(geo, com, y - 1); return now && prev ? 100 * (now / prev - 1) : null }
    a.push({year: y, margin_pct: Number(margin.find(r => Number(r.y) === y)?.m), margin_change_pts: Number(margin.find(r => Number(r.y) === y)?.m) - Number(margin.find(r => Number(r.y) === y - 1)?.m),
      medicines_cpi_yoy_quezon: yoy('Quezon', '06.1.1.1'), medicines_cpi_yoy_ph: yoy('PHILIPPINES', '06.1.1.1'), all_items_cpi_yoy_quezon: yoy('Quezon', '0 - ALL')})
  }
  const oni = await q(`SELECT SUBSTR(month,1,4) y, CAST(AVG(oni_anomaly_c) AS STRING) v FROM workspace.medshield_warehouse.ext_enso_oni_monthly WHERE SUBSTR(month,6,2) BETWEEN '06' AND '10' GROUP BY 1`)
  const pairs = "('REGION IV-A (CALABARZON)','BATANGAS'),('REGION IV-A (CALABARZON)','CAVITE'),('REGION IV-A (CALABARZON)','LAGUNA'),('REGION IV-A (CALABARZON)','QUEZON'),('REGION V (BICOL REGION)','CAMARINES NORTE'),('REGION V (BICOL REGION)','CAMARINES SUR'),('MIMAROPA REGION','MARINDUQUE'),('REGION IV-B (MIMAROPA)','MARINDUQUE')"
  const dz = await q(`WITH m AS (SELECT * FROM VALUES ${pairs} AS m(region, province)) SELECT CAST(d.year AS STRING) y, d.disease_name dis, CAST(SUM(d.case_count) AS STRING) c
    FROM workspace.medshield_silver.external_restart_doh_monthly_candidate d JOIN m ON TRIM(d.region)=m.region AND UPPER(TRIM(d.province_city))=m.province
    WHERE d.disease_name IN ('Dengue','Leptospirosis') AND d.year BETWEEN 2018 AND 2025 GROUP BY 1, 2`)
  const pop = await q(`SELECT CAST(year AS STRING) y, CAST(SUM(mid_year_population) AS STRING) p FROM workspace.medshield_warehouse.release_5df98130b9ec13ef_territory_population_yearly
    WHERE territory_id IN ('PH-PROVINCE-BATANGAS','PH-PROVINCE-CAVITE','PH-PROVINCE-LAGUNA','PH-PROVINCE-QUEZON','PH-PROVINCE-CAMARINES-NORTE','PH-PROVINCE-CAMARINES-SUR','PH-PROVINCE-MARINDUQUE') GROUP BY 1`)
  const b = []
  for (let y = 2018; y <= 2025; y++) { const p = Number(pop.find(r => Number(r.y) === y)?.p), c = (d: string) => Number(dz.find(r => Number(r.y) === y && r.dis === d)?.c ?? 0)
    b.push({year: y, oni_jun_oct: Number(oni.find(r => Number(r.y) === y)?.v), dengue_per_100k: 1e5 * c('Dengue') / p, leptospirosis_per_100k: 1e5 * c('Leptospirosis') / p}) }
  const out = {note: 'Exploratory and descriptive; not pre-registered. Few years (7-8 points), so correlations are indicative only.',
    a_margin_vs_medicine_prices: a, a_spearman_margin_change_vs_quezon_medicines_cpi: spearman(a.map(r => r.margin_change_pts), a.map(r => r.medicines_cpi_yoy_quezon ?? 0)),
    b_enso_vs_disease: b, b_spearman_oni_vs_dengue: spearman(b.map(r => r.oni_jun_oct), b.map(r => r.dengue_per_100k)), b_spearman_oni_vs_leptospirosis: spearman(b.map(r => r.oni_jun_oct), b.map(r => r.leptospirosis_per_100k)),
    latest_oni: (await q(`SELECT month, CAST(oni_anomaly_c AS STRING) a, phase, strength FROM workspace.medshield_warehouse.ext_enso_oni_monthly ORDER BY month DESC LIMIT 1`))[0]}
  writeFileSync(path.resolve(__dirname, '../clean/context_analysis.json'), JSON.stringify(out, null, 2) + '\n')
  console.table(a.map(r => ({year: r.year, margin: r.margin_pct.toFixed(1), change: r.margin_change_pts.toFixed(1), med_cpi_quezon: r.medicines_cpi_yoy_quezon?.toFixed(1), med_cpi_ph: r.medicines_cpi_yoy_ph?.toFixed(1), all_cpi_quezon: r.all_items_cpi_yoy_quezon?.toFixed(1)})))
  console.log('rho margin change vs Quezon medicine CPI:', out.a_spearman_margin_change_vs_quezon_medicines_cpi.toFixed(2))
  console.table(b.map(r => ({year: r.year, oni: r.oni_jun_oct.toFixed(2), dengue: r.dengue_per_100k.toFixed(0), lepto: r.leptospirosis_per_100k.toFixed(1)})))
  console.log('rho ONI vs dengue:', out.b_spearman_oni_vs_dengue.toFixed(2), '| ONI vs lepto:', out.b_spearman_oni_vs_leptospirosis.toFixed(2), '| latest', JSON.stringify(out.latest_oni))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
