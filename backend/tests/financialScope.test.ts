import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import express from 'express'
import type {AddressInfo} from 'node:net'
import {authorizeFinancialScope,currentFinancialScope,financialScopeMetadata,parseFinancialScope,withFinancialScope,FinancialScopeError} from '../src/financialScope'
import {originalItemizedFactSql} from '../src/originalItemizedSource'
import {ITEMIZED_PREVIEW_BINDING} from '../src/itemizedPreviewBinding'

// Decision 026: contracts are excluded at every layer; itemized is the only financial scope.
test('itemized is the only scope; retired contract scopes return 410 CONTRACTS_EXCLUDED',()=>{
  assert.equal(parseFinancialScope(undefined),'itemized')
  assert.equal(parseFinancialScope('itemized'),'itemized')
  for(const value of ['contracts','combined_unreconciled'])
    assert.throws(()=>parseFinancialScope(value),(error:any)=>error instanceof FinancialScopeError&&error.status===410&&error.code==='CONTRACTS_EXCLUDED')
  for(const value of ['',null,[],['contracts'],{},'all','combined',"contracts' OR TRUE"])
    assert.throws(()=>parseFinancialScope(value),(error:any)=>error.status===400)
  for(const role of ['viewer','analyst','admin',undefined]) assert.equal(authorizeFinancialScope('itemized',role),'itemized')
  const metadata=financialScopeMetadata()
  assert.equal(metadata.contracts_excluded,true)
  assert.deepEqual(metadata.source_tables,[ITEMIZED_PREVIEW_BINDING.itemizedTable])
  assert.ok(!JSON.stringify(metadata).includes('_contract_candidates'))
})

test('the fact SQL reads only the itemized partition, never the contract table',()=>{
  const release:any={source_table:ITEMIZED_PREVIEW_BINDING.itemizedTable,fact_delta_version:0,original_itemized:{}}
  const sql=originalItemizedFactSql(release)
  assert.ok(sql.includes('_itemized_candidates` VERSION AS OF 0'))
  assert.ok(!sql.includes('_contract_candidates')&&!sql.includes('UNION ALL'))
  assert.ok(sql.includes('f.is_gross_margin_technically_eligible AS is_gross_margin_eligible'))
  assert.ok(sql.includes('FALSE AS is_quantity_observation_eligible'))
  assert.ok(!sql.includes('ABS(f.net_sales)'))
  assert.equal(currentFinancialScope(),'itemized')
})

test('snapshot cache and in-flight loads share the single scope; failed load is evicted',async()=>{
  let reads=0,fail=true
  const requestContext = await import('../src/requestContext')
  const context=vm.createContext({exports:{},Date,Map,require:(name:string)=>name==='./financialScope'?{currentFinancialScope}:name==='./requestContext'?requestContext:{loadDatabricksDashboardSnapshot:async()=>{
    reads++;await Promise.resolve()
    if(fail) throw new Error('required source offline')
    return {scope:currentFinancialScope()}
  }},process:{env:{}}})
  vm.runInContext(ts.transpileModule(readFileSync('src/snapshot.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context)
  const load=context.exports.loadSnapshot
  await assert.rejects(withFinancialScope('itemized',load),/offline/)
  fail=false
  const [a,b]=await Promise.all([withFinancialScope('itemized',load),load()])
  assert.equal(a.scope,'itemized');assert.equal(a,b);assert.equal(reads,2)
})

test('actual financial route handlers enforce auth, reject retired contract scopes and expose no partial fallback',async()=>{
  const serverSource=readFileSync('src/server.ts','utf8')
  assert.ok(!serverSource.includes('contract-review'))
  const source=ts.createSourceFile('server.ts',serverSource,ts.ScriptTarget.Latest,true)
  const paths=['/api/financial/dashboard','/api/sales/status','/api/sales/transactions','/api/sales/summary','/api/sales/financial-export']
  const routes=source.statements.filter(node=>ts.isExpressionStatement(node)&&ts.isCallExpression(node.expression)
    &&node.expression.expression.getText(source)==='app.get'&&paths.includes((node.expression.arguments[0] as ts.StringLiteral).text)).map(node=>node.getText(source))
  assert.equal(routes.length,5)
  let reads=0,outage=false,auditOutage=false
  const auditEvents:string[]=[]
  const app=express()
  const read=async(input?:unknown)=>{reads++;await Promise.resolve();if(outage)throw new Error('offline');return {scope:currentFinancialScope(),input}}
  const context=vm.createContext({app,authorizeFinancialScope,withFinancialScope,FinancialScopeError,
    requireAuth:(req:any,res:any,next:any)=>{const role=req.headers.authorization;if(!role)return res.sendStatus(401);req.user={role};next()},
    requireSalesRecordsRole:(req:any,res:any,next:any)=>['admin','manager','analyst'].includes(req.user.role)?next():res.sendStatus(403),
    requireSalesExportRole:(req:any,res:any,next:any)=>['admin','manager'].includes(req.user.role)?next():res.sendStatus(403),
    requireMfa:(_req:any,_res:any,next:any)=>next(),
    auditSalesExport:async(_req:unknown, filename:string)=>{if(auditOutage)throw new Error('offline');auditEvents.push(filename)},
    loadSnapshot:read,getDatabricksSectorTrend:read,descriptiveRelease:read,timeRequestStage:(_stage:string,work:()=>Promise<unknown>)=>work(),
    process:{env:{DATABRICKS_DESCRIPTIVE_ADAPTER:'original_itemized_v1'}},getDatabricksSalesStatus:read,getDatabricksSalesSummary:read,getDatabricksSalesTransactions:read,
    getDatabricksFinancialLedgerCsv:async(input:unknown)=>({filename:'ledger.csv',csv:JSON.stringify(await read(input))}),
    salesEvidenceQuery:(req:any)=>({startDate:req.query.start_date,endDate:req.query.end_date}),
    databricksDashboardFailure:(res:any)=>res.status(503).json({error:'Required Gold unavailable; no fallback'})})
  vm.runInContext(ts.transpileModule(routes.join('\n'),{compilerOptions:{module:ts.ModuleKind.None,target:ts.ScriptTarget.ES2022}}).outputText,context)
  const server=app.listen(0);await new Promise<void>(resolve=>server.once('listening',resolve))
  const base='http://127.0.0.1:'+(server.address() as AddressInfo).port
  try {
    for(const path of paths) {
      assert.equal((await fetch(base+path)).status,401)
      for(const scope of ['contracts','combined_unreconciled']) {
        const response=await fetch(base+path+'?financial_scope='+scope,{headers:{authorization:'admin'}})
        assert.equal(response.status,410);assert.equal((await response.json() as any).code,'CONTRACTS_EXCLUDED')
      }
      assert.equal((await fetch(base+path+'?financial_scope=combined',{headers:{authorization:'admin'}})).status,400)
    }
    assert.equal(reads,0)
    const response=await fetch(base+'/api/financial/dashboard?financial_scope=itemized',{headers:{authorization:'viewer'}})
    assert.equal(response.status,200);const data:any=await response.json();assert.equal(data.snapshot.scope,'itemized')
    const csv=await fetch(base+'/api/sales/financial-export?year=2025&start_date=2025-01-01',{headers:{authorization:'admin'}})
    assert.equal(csv.status,200);assert.equal(csv.headers.get('cache-control'),'no-store')
    assert.deepEqual(auditEvents,['ledger.csv'])
    const value=JSON.parse(await csv.text());assert.equal(value.scope,'itemized');assert.equal(value.input.year,'2025');assert.equal(value.input.startDate,'2025-01-01')
    auditOutage=true
    const unaudited=await fetch(base+'/api/sales/financial-export',{headers:{authorization:'manager'}})
    assert.equal(unaudited.status,503);assert.equal(unaudited.headers.get('content-disposition'),null)
    assert.equal((await unaudited.json() as any).code,'AUDIT_PERSISTENCE_FAILED')
    outage=true
    const unavailable=await fetch(base+'/api/financial/dashboard',{headers:{authorization:'analyst'}})
    assert.equal(unavailable.status,503);assert.ok(!JSON.stringify(await unavailable.json()).includes('snapshot'))
  } finally {server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()))}
})
