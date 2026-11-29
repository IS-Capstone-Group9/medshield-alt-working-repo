import '../../backend/node_modules/dotenv/config'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
;(async () => {
  const G = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'
  const cols = await ex(`SELECT * FROM ${G} LIMIT 1`, {rowLimit: 1}); console.log(Object.keys(cols.rows[0]).filter(k => /area|raw|source|product|eligib|exclu|reason/i.test(k)).join(','))
  const r = await ex(`SELECT COALESCE(area,'<NULL>') a, CAST(COUNT(*) AS STRING) n, CAST(ROUND(SUM(net_sales),2) AS STRING) net,
    CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN 1 ELSE 0 END) AS STRING) elig, CAST(MIN(YEAR(date_delivered)) AS STRING) y0, CAST(MAX(YEAR(date_delivered)) AS STRING) y1
    FROM ${G} GROUP BY 1 ORDER BY 2 DESC`, {rowLimit: 100}); console.log(JSON.stringify(r.rows))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
