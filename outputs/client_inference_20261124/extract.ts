/** Receipt-level baskets for government and hospital buyers, 2017-01..2026-09 (approved view). No customer names exist in the source. */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
;(async()=>{
 const r=(await ex(`SELECT buyer_type, CAST(date_delivered AS STRING) d, dr_number, normalized_product p, CAST(SUM(net_sales) AS STRING) net
   FROM workspace.medshield_warehouse.sales_area_v1 WHERE is_net_sales_technically_eligible AND buyer_type IN ('government','hospital') AND dr_number IS NOT NULL
   GROUP BY 1,2,3,4 ORDER BY 2,3`,{rowLimit:20000,timeoutMs:120000})).rows as any[]
 const esc=(v:string)=>'"'+String(v??'').replace(/"/g,'""')+'"'
 writeFileSync(path.join(__dirname,'baskets.csv'),['buyer_type,d,dr,product,net',...r.map(x=>[x.buyer_type,x.d,esc(x.dr_number),esc(x.p),x.net].join(','))].join('\n')+'\n')
 console.log('rows',r.length)
})().catch(e=>{console.error('ERR',e.message);process.exit(1)})
