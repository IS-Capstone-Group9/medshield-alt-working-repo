import assert from 'node:assert/strict'
import test from 'node:test'
import {deflateSync} from 'node:zlib'
import {ITEMIZED_PREVIEW_BINDING as pin} from '../src/itemizedPreviewBinding'
import {descriptiveBinding,readDescriptiveRelease} from '../src/descriptiveSource'
import {originalItemizedFactSql} from '../src/originalItemizedSource'
import {catalogProjection} from '../src/catalogContract'
import {requireUncorrectedResearchEligible} from '../src/analyticalTruth'
import {readPredictiveRelease} from '../src/predictiveRelease'
import {readPredictiveResearch} from '../src/predictiveResearch'
import {readExtensionResearch} from '../src/extensionResearch'
import {readSo1Diagnostics} from '../src/so1Diagnostics'
import type {DatabricksStatementResult} from '../src/databricks'
const canonical=(value:unknown):string=>Array.isArray(value)?'['+value.map(canonical).join(',')+']':value&&typeof value==='object'?'{'+Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,value])=>JSON.stringify(key)+':'+canonical(value)).join(',')+'}':JSON.stringify(value)
function fixture(invalid='0'){
  const calls:string[]=[]
  const execute=async(sql:string):Promise<DatabricksStatementResult>=>{
    calls.push(sql)
    let row:Record<string,string|null>
    if(sql.startsWith('DESCRIBE HISTORY'))row={version:'0'}
    else if(sql.includes('payload_b64'))row={dataset_id:pin.datasetId,record_id:'gold_receipt',payload_sha256:pin.receiptSha256,payload_b64:deflateSync(Buffer.from(canonical(pin.expectedGoldReceipt))).toString('base64')}
    else if(sql.includes('invalid_rows'))row={records:String(pin.expectedRecords),unique_records:String(pin.expectedRecords),dataset_count:'1',dataset_id:pin.datasetId,policy_count:'1',policy_version:pin.policy,keys_sha256:pin.keysSha256,eligible_records:String(pin.expectedEligibleRecords),eligible_net:pin.expectedNet,invalid_rows:invalid}
    else throw new Error('Unexpected source query')
    return {rows:[row],columns:Object.keys(row)}
  }
  return {execute,calls}
}
test('explicit original adapter binds the source and cannot inherit previous financial approval',async()=>{
  const binding=descriptiveBinding({DATABRICKS_DESCRIPTIVE_ADAPTER:'original_itemized_v1',DATABRICKS_FINANCIAL_RELEASE_ID:'historical',DATABRICKS_TRUTH_RELEASE_ID:'historical'})
  const f=fixture(),release=await readDescriptiveRelease(binding,f.execute)
  assert.equal(release.source_table,pin.itemizedTable);assert.equal(release.dataset_id,pin.datasetId)
  assert.equal(release.financial_publication,undefined);assert.equal(release.analytical_integrity,undefined)
  assert.equal(release.area_mapping_sha256,null)
  assert.equal(release.product_master_sha256,pin.expectedGoldReceipt.accepted_master_sha256)
  assert.equal(release.original_itemized?.financial_release_approved,false)
  assert.equal(release.original_itemized?.unit_approval,false)
  assert.equal(release.original_itemized?.application_connection,'main_dashboard_candidate')
  assert.ok(!release.original_itemized?.note.includes('Preview only'))
  assert.equal(f.calls.length,4)
})
test('original adapter rejects unknown configuration and mismatched original source without fallback',async()=>{
  assert.throws(()=>descriptiveBinding({DATABRICKS_DESCRIPTIVE_ADAPTER:'unknown'}))
  await assert.rejects(readDescriptiveRelease(descriptiveBinding({DATABRICKS_DESCRIPTIVE_ADAPTER:'original_itemized_v1'}),fixture('1').execute))
  await assert.rejects(readDescriptiveRelease(descriptiveBinding({DATABRICKS_DESCRIPTIVE_ADAPTER:'original_itemized_v1'}),async()=>{throw new Error('offline')}),/offline/)
})
test('compatibility projection aliases recorded fields and preserves unsupported facts as unavailable',async()=>{
  const release=await readDescriptiveRelease(descriptiveBinding({DATABRICKS_DESCRIPTIVE_ADAPTER:'original_itemized_v1'}),fixture().execute)
  const sql=originalItemizedFactSql(release)
  assert.ok(sql.includes('f.recorded_quantity AS quantity'))
  assert.ok(sql.includes('FALSE AS is_quantity_observation_eligible'))
  assert.ok(sql.includes('CAST(NULL AS STRING) AS unit_of_measure'))
  assert.ok(sql.includes('FALSE AS is_geographic_territory_approved'))
  assert.ok(sql.includes('CAST(NULL AS DECIMAL(24,6)) AS unit_selling_price'))
  assert.ok(sql.includes('f.is_net_sales_technically_eligible AS is_net_sales_eligible'))
  assert.ok(!sql.includes('_financial_candidates')&&!sql.includes('_contract_candidates'))
  assert.throws(()=>originalItemizedFactSql({...release,source_table:'other'}))
  const catalog=catalogProjection(release.policy_version)
  assert.ok(catalog.includes("'needs_review' AS identity_status, category_status"))
  assert.ok(catalog.includes("'accepted_categories_only_original_source_v1'"))
})
test('stored models cannot appear current under a different connected original dataset',()=>{
  const previous=process.env.DATABRICKS_DESCRIPTIVE_ADAPTER
  process.env.DATABRICKS_DESCRIPTIVE_ADAPTER='original_itemized_v1'
  try{
    assert.throws(()=>requireUncorrectedResearchEligible('different-dataset'),/does not match the connected original Gold/)
    assert.doesNotThrow(()=>requireUncorrectedResearchEligible(pin.datasetId))
  }finally{
    if(previous===undefined)delete process.env.DATABRICKS_DESCRIPTIVE_ADAPTER
    else process.env.DATABRICKS_DESCRIPTIVE_ADAPTER=previous
  }
})
test('old trained releases and frozen research stay unavailable until a full original itemized publication contract exists',async()=>{
  const previous=process.env.DATABRICKS_DESCRIPTIVE_ADAPTER
  process.env.DATABRICKS_DESCRIPTIVE_ADAPTER='original_itemized_v1'
  let reads=0
  const execute=async()=>{reads++;throw new Error('Legacy model query must not run')}
  try{
    const trained=await readPredictiveRelease({schema_version:'2'},execute)
    assert.equal(trained.status,'unpublished');assert.deepEqual(trained.points,[])
    await assert.rejects(readPredictiveResearch({},execute))
    const sourceFixture=fixture()
    const release=await readDescriptiveRelease(descriptiveBinding({DATABRICKS_DESCRIPTIVE_ADAPTER:'original_itemized_v1'}),sourceFixture.execute)
    await assert.rejects(readExtensionResearch(execute,async()=>release,'a'.repeat(64)))
    await assert.rejects(readSo1Diagnostics({},{DATABRICKS_DESCRIPTIVE_ADAPTER:'original_itemized_v1',DATABRICKS_SO1_SHA256:'a'.repeat(64)},async(sql)=>sql.includes('a'.repeat(16))?execute():sql.startsWith('SELECT record_key,')?{rows:[{record_key:'!manifest',payload_json:'{}',payload_sha256:pin.receiptSha256},{record_key:'COMPANY',payload_json:'{}',payload_sha256:pin.receiptSha256}],columns:[]}:sourceFixture.execute(sql)),/checksum mismatch|manifest mismatch/)
    assert.equal(reads,0)
  }finally{
    if(previous===undefined)delete process.env.DATABRICKS_DESCRIPTIVE_ADAPTER
    else process.env.DATABRICKS_DESCRIPTIVE_ADAPTER=previous
  }
})
