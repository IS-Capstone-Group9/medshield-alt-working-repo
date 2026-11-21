import '../../backend/node_modules/dotenv/config'
import {readRegionalReview, REGIONAL_SOURCE_SQL} from '../../backend/src/regionalSalesReview'
import {executeDatabricksStatement} from '../../backend/src/databricks'
import {writeFileSync} from 'node:fs'
async function main(){
 const review=await readRegionalReview()
 const raw=await executeDatabricksStatement(REGIONAL_SOURCE_SQL,{rowLimit:3000})
 writeFileSync('../outputs/area_coverage_20261102/live-source.json',JSON.stringify({checked_at:new Date().toISOString(),source:review.source,scope:review.scope,mappings:review.mappings,company:review.company,rows:raw.rows,warehouse_writes:0},null,2))
 console.log(JSON.stringify({status:'PASS_LIVE_READ',rows:raw.rows.length,source:review.source,warehouse_writes:0}))
}
main().catch(()=>{console.error('LIVE_AREA_SCAN_FAILED: warehouse access or source validation failed; credentials not logged');process.exitCode=1})
