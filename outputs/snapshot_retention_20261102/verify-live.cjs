const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../..')
require(path.join(root,'backend/node_modules/dotenv')).config({path:path.join(root,'backend/.env'),quiet:true})
const load=name=>require(path.join(root,'backend/src/'+name+'.ts'))
async function main(){
 const {descriptiveRelease,getDatabricksSalesStatus}=load('databricksDashboard')
 const release=await descriptiveRelease(),reader=()=>Promise.resolve(release)
 assert.equal(release.fact_delta_version,0)
 const checks=[
  ['sales_status',async()=>{const s=await getDatabricksSalesStatus();assert.equal(s.quality_summary.rows_extracted,40171);return {records:s.quality_summary.rows_extracted,period_start:s.quality_summary.source_period_start,period_end:s.quality_summary.source_period_end}}],
  ['contract_source',()=>load('contractReview').readContractReviewSource()],
  ['combined_financial_conservation',()=>load('originalItemizedSource').validateCombinedFinancialSource()],
  ['company_tournament',()=>load('tournamentResearch').readTournamentResearch(undefined,reader)],
  ['abc_research',()=>load('abcResearch').readAbcResearch(undefined,reader)],
  ['regional_sales',()=>load('regionalSalesReview').readRegionalReview(undefined,reader)],
  ['regional_forecast',()=>load('regionalForecastResearch').readRegionalForecastResearch()],
  ['unit_research',()=>load('unitBaselineResearch').readUnitResearch(undefined,reader)],
  ['original_stl',()=>load('originalStl').readOriginalStl(release)],
 ]
 const results=await Promise.all(checks.map(async([name,check])=>{
  try{const result=await check();return {name,status:'PASS',...(name==='sales_status'?result:{})}}
  catch(e){const message=String(e.message);return {name,status:'FAIL',error_type:e.name,retention_error:message.includes('DELTA_UNSUPPORTED_TIME_TRAVEL_BEYOND_DELETED_FILE_RETENTION_DURATION'),message:message.replace(/https?:\/\/[^\s)]+/g,'[redacted-url]').slice(0,500)}}
 }))
 const out={checked_at:new Date().toISOString(),status:results.every(x=>x.status==='PASS')?'PASS_LIVE_PINNED_GATEWAY_READERS':'INCOMPLETE',dataset_id:release.dataset_id,source_version:release.fact_delta_version,receipt_sha256:release.original_itemized.receipt_sha256,results,scope:'Actual configured Databricks gateway readers, not authenticated HTTP/browser or publication approval.'}
 fs.writeFileSync(path.join(__dirname,'live-verification.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out));process.exitCode=out.status==='INCOMPLETE'?1:0
}
main().catch(e=>{console.error('Live verification failed before dependent readers: '+e.name);process.exitCode=1})
