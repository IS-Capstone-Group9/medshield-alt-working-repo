import '../../backend/node_modules/dotenv/config'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
const V='workspace.medshield_warehouse.sales_area_v1'
const base=`WITH d AS (SELECT calendar_year y, buyer_type b, dr_number, month_start, net_sales, SUM(net_sales) OVER (PARTITION BY month_start, dr_number) doc FROM ${V} WHERE is_net_sales_technically_eligible AND calendar_year IN (2024,2025))`
const q=async(s:string)=>(await ex(s,{rowLimit:100})).rows
;(async()=>{
 console.table(await q(`${base} SELECT y, ROUND(SUM(net_sales),2) net, COUNT(*) lines, COUNT(DISTINCT dr_number) receipts, COUNT(DISTINCT month_start) months,
   ROUND(SUM(CASE WHEN dr_number IS NOT NULL AND doc>=500000 THEN net_sales ELSE 0 END),2) large_net, COUNT(DISTINCT CASE WHEN doc>=500000 THEN dr_number END) large_receipts FROM d GROUP BY y ORDER BY y`))
 console.table(await q(`${base} SELECT b, ROUND(SUM(CASE WHEN y=2024 THEN net_sales END)/1e6,2) m2024, ROUND(SUM(CASE WHEN y=2025 THEN net_sales END)/1e6,2) m2025 FROM d GROUP BY b ORDER BY m2025 DESC`))
 console.table(await q(`SELECT calendar_year y, MONTH(month_start) m, ROUND(SUM(net_sales)/1e6,2) net_m, COUNT(*) lines FROM ${V} WHERE is_net_sales_technically_eligible AND calendar_year IN (2024,2025) GROUP BY 1,2 ORDER BY 2,1`))
})().catch(e=>{console.error('ERR',e.message);process.exit(1)})
