/** Checks that separate "more clients" from "same clients buying more", 2023-2025 (approved view). Counts only. */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
const V='workspace.medshield_warehouse.sales_area_v1'
;(async()=>{
 const r=(await ex(`SELECT calendar_year y, buyer_type b, CAST(date_delivered AS STRING) d, dr_number dr, normalized_product p, CAST(SUM(net_sales) AS STRING) net
   FROM ${V} WHERE is_net_sales_technically_eligible AND dr_number IS NOT NULL GROUP BY 1,2,3,4,5`,{rowLimit:50000,timeoutMs:180000})).rows as any[]
 const esc=(v:string)=>'"'+String(v??'').replace(/"/g,'""')+'"'
 writeFileSync(path.join(__dirname,'all_baskets.csv'),['y,b,d,dr,product,net',...r.map(x=>[x.y,x.b,x.d,esc(x.dr),esc(x.p),x.net].join(','))].join('\n')+'\n')
 console.log('rows',r.length)
})().catch(e=>{console.error('ERR',e.message);process.exit(1)})
