const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../..')
require(path.join(root,'backend/node_modules/dotenv')).config({path:path.join(root,'backend/.env'),quiet:true})
const {readDeliveryAreaReview}=require(path.join(root,'backend/src/deliveryAreaReview.ts'))
const {readAreaStl}=require(path.join(root,'backend/src/deliveryAreaStl.ts'))
;(async()=>{
 const data=await readDeliveryAreaReview()
 const stl=await readAreaStl(undefined,async()=>data.regional)
 fs.writeFileSync(path.join(__dirname,'live-source.json'),JSON.stringify(data,null,2))
 fs.writeFileSync(path.join(__dirname,'stl-analysis.json'),JSON.stringify(stl,null,2))
 const result={checked_at:new Date().toISOString(),status:'PASS_LIVE_AREA_STL_READERS',source:data.regional.source,area_months:data.area_months.length,artifact_sha256:stl.artifact_sha256,candidate_version:stl.candidate_version,components:stl.series.reduce((n,s)=>n+s.components.length,0),diagnostic_fits:stl.diagnostic_fits,publication_changed:false}
 fs.writeFileSync(path.join(__dirname,'live-receipt.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result))
})().catch(()=>{console.error('Live source/STL read failed; provider details omitted. No fallback used.');process.exitCode=1})
