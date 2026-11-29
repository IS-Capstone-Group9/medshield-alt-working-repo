import '../../backend/node_modules/dotenv/config'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
;(async () => {
  const W = 'workspace.medshield_warehouse'
  const r = await ex(`SELECT c.area_label, c.standard_label, c.province, c.region, c.buyer_type, c.geography_status,
    CAST(COUNT(v.source_record_id) AS STRING) n, CAST(ROUND(SUM(CASE WHEN v.is_net_sales_technically_eligible THEN v.net_sales END),2) AS STRING) net
    FROM ${W}.reference_area_classification_v2 c LEFT JOIN ${W}.vw_itemized_area_classified_v2 v ON v.area_label=c.area_label
    GROUP BY ALL ORDER BY 8 DESC`, {rowLimit: 100})
  console.log(JSON.stringify(r.rows))
  const u = await ex(`SELECT COALESCE(area_label,'<NULL>') a, CAST(COUNT(*) AS STRING) n, CAST(ROUND(SUM(net_sales),2) AS STRING) net FROM ${W}.vw_itemized_area_classified_v2 WHERE standard_label IS NULL GROUP BY 1 ORDER BY 3 DESC`, {rowLimit: 100})
  console.log('UNMAPPED', JSON.stringify(u.rows))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
