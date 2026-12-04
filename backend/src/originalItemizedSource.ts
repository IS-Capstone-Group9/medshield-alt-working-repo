import {executeDatabricksStatement} from './databricks'
import type {DescriptiveRelease} from './descriptiveSource'
import {readItemizedPreviewSource, validationOverlapEnabled} from './itemizedPreview'
import {itemizedClassificationBinding, ITEMIZED_PREVIEW_BINDING} from './itemizedPreviewBinding'
import type {FinancialScope} from './financialScope'
import {salesApprovalFor} from './salesApproval'
import {decimalMicros} from './itemizedPreview'
import {currentRequestSignal, recordRequestMetric, withoutRequestCancellation} from './requestContext'
import {sourceIntegrityError} from './analyticalFailure'

/** Where the itemized fact rows are read from. 'warehouse' reads exact copies stored with a warehouse release (decision 014); 'warehouse_head' dynamically resolves the current promoted head of workspace.medshield_warehouse.release_pointer for post-turnover monthly refreshes. */
export function itemizedFactSource(env=process.env):{mode:'gold'}|{mode:'warehouse';releaseId:string}|{mode:'warehouse_head'}{
  const mode=env.DATABRICKS_ITEMIZED_SOURCE?.trim()||'gold'
  if(mode==='gold'||mode==='warehouse_head') return {mode}
  const releaseId=env.DATABRICKS_WAREHOUSE_RELEASE_ID?.trim()??''
  if(mode!=='warehouse'||!/^[a-f0-9]{16}$/.test(releaseId)) throw new Error('Invalid itemized fact source configuration')
  return {mode,releaseId}
}

export function warehouseCopyTables(releaseId:string){
  const prefix=`workspace.medshield_warehouse.release_${releaseId}_gold_`
  // Decision 026: release contract copies are frozen history and never read.
  return {itemized:prefix+'itemized_v0'}
}

const quote=(name:string)=>name.split('.').map(part=>'`'+part+'`').join('.')
let copyVerification:{key:string;check:Promise<void>}|undefined

async function requireCurrentWarehouseRelease(releaseId:string,execute:typeof executeDatabricksStatement){
  const head=(await execute(`SELECT release_id FROM workspace.medshield_warehouse.release_pointer p
    WHERE NOT EXISTS (SELECT 1 FROM workspace.medshield_warehouse.release_pointer q WHERE q.previous_release_id=p.release_id)`,{rowLimit:2})).rows
  if(head.length!==1||head[0].release_id!==releaseId) throw sourceIntegrityError('Configured warehouse release is not the current release; refresh its copies before serving')
}

/** The copies must equal pinned Gold row for row (count, keys, eligible net, row-hash sum); otherwise fail closed, never fall back. */
export async function verifyWarehouseCopy(releaseId:string,execute=executeDatabricksStatement){
  const gold=quote(ITEMIZED_PREVIEW_BINDING.itemizedTable)
  const pairs=[[gold,warehouseCopyTables(releaseId).itemized]]
  const profile=(table:string,version:string)=>`SELECT COUNT(*) AS n, COUNT(DISTINCT source_record_id) AS ids,
    CAST(SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS STRING) AS net,
    CAST(SUM(CAST(XXHASH64(*) AS DECIMAL(38,0))) AS STRING) AS h FROM ${table}${version}`
  // A newer promoted release would hold months these copies lack; refuse rather than serve a silently stale history.
  await requireCurrentWarehouseRelease(releaseId,execute)
  for(const [source,copy] of pairs){
    const rows=(await execute(`SELECT a.n=b.n AND a.ids=b.ids AND a.net<=>b.net AND a.h=b.h AS same FROM (${profile(source,' VERSION AS OF 0')}) a CROSS JOIN (${profile(quote(copy),' VERSION AS OF 0')}) b`,{rowLimit:1})).rows
    if(rows.length!==1||String(rows[0].same)!=='true') throw sourceIntegrityError('Warehouse copy differs from pinned Gold; refusing to serve it')
  }
}

function ensureWarehouseCopy(releaseId:string,execute:typeof executeDatabricksStatement){
  if(execute!==executeDatabricksStatement) return verifyWarehouseCopy(releaseId,execute)
  if(copyVerification?.key!==releaseId){
    const check=withoutRequestCancellation(()=>verifyWarehouseCopy(releaseId,execute)).catch(error=>{copyVerification=undefined;throw error})
    copyVerification={key:releaseId,check}
  }
  return copyVerification.check
}

export const ORIGINAL_ITEMIZED_ADAPTER='original_itemized_v1'
export type OriginalItemizedSource=Omit<Awaited<ReturnType<typeof readItemizedPreviewSource>>,'note'|'live_serving_changed'> & {note:string;application_connection:'main_dashboard_candidate'|'warehouse_head_live';sales_approval?:ReturnType<typeof salesApprovalFor>}

const WAREHOUSE_HEAD_TABLE=/^workspace\.medshield_warehouse\.release_([a-f0-9]{16})_fact_sales_line$/

/** Dynamically resolves the current promoted head of workspace.medshield_warehouse.release_pointer and reconciles row count + net sales fail-closed. */
async function validateWarehouseHeadRelease(execute: typeof executeDatabricksStatement): Promise<DescriptiveRelease> {
  const heads=(await execute(`SELECT release_id, previous_release_id, ingestion_id, plan_sha256, source_sha256,
    declared_first_month, declared_last_month, CAST(records AS STRING) AS records, CAST(net_sales AS STRING) AS net_sales
    FROM workspace.medshield_warehouse.release_pointer p
    WHERE NOT EXISTS (SELECT 1 FROM workspace.medshield_warehouse.release_pointer q WHERE q.previous_release_id=p.release_id)`,{rowLimit:2})).rows
  if(heads.length!==1) throw sourceIntegrityError('Ambiguous or missing warehouse release_pointer head')
  const head=heads[0]
  const releaseId=head.release_id?.trim()??''
  if(!/^[a-f0-9]{16}$/.test(releaseId)) throw sourceIntegrityError('Invalid warehouse head release_id')
  const expectedRecords=head.records?.trim()??''
  const expectedNet=head.net_sales?.trim()??''
  if(!/^\d+$/.test(expectedRecords)||!expectedNet) throw sourceIntegrityError('Incomplete warehouse release_pointer controls')
  const servingTable=`workspace.medshield_warehouse.release_${releaseId}_fact_sales_line`
  const check=(await execute(`SELECT COUNT(*) AS records, COUNT(DISTINCT sales_line_id) AS unique_records,
    CAST(SUM(net_sales) AS STRING) AS net_sales FROM ${quote(servingTable)} VERSION AS OF 0`,{rowLimit:1})).rows
  if(check.length!==1||check[0].records!==expectedRecords||check[0].unique_records!==expectedRecords||
    decimalMicros(check[0].net_sales??'')!==decimalMicros(expectedNet))
    throw sourceIntegrityError('Warehouse head fact table does not reconcile to release_pointer')
  const planSha=head.plan_sha256?.trim()||''
  const sourceSha=head.source_sha256?.trim()||''
  const datasetId=planSha||sourceSha||releaseId
  const firstMonth=head.declared_first_month?.trim()||''
  const lastMonth=head.declared_last_month?.trim()||''
  const identity={
    batch_id:`warehouse_${releaseId}`,
    dataset_id:datasetId,
    policy_version:'warehouse_stage_pipeline_v1',
    source_table:servingTable,
    delta_version:0,
    receipt_sha256:planSha,
    source_keys_sha256:sourceSha,
    scope:'original_itemized_sales_contracts_excluded' as const,
    complete_company_sales:false,
    contracts_excluded:true,
    financial_release_approved:false,
    unit_approval:false,
    forecast_approval:false,
  }
  return {
    fact_delta_version:0,
    dataset_id:datasetId,
    policy_version:'warehouse_stage_pipeline_v1',
    area_mapping_sha256:null,
    product_master_sha256:ITEMIZED_PREVIEW_BINDING.expectedGoldReceipt.accepted_master_sha256,
    publication_status:'CANDIDATE_WAREHOUSE_HEAD_RELEASE',
    source_table:servingTable,
    source_audit_table:'workspace.medshield_warehouse.release_pointer',
    warehouse_head:{
      release_id:releaseId,
      previous_release_id:head.previous_release_id?.trim()||'NONE',
      ingestion_id:head.ingestion_id?.trim()||'',
      plan_sha256:planSha,
      source_sha256:sourceSha,
      declared_first_month:firstMonth,
      declared_last_month:lastMonth,
      records:Number(expectedRecords),
      net_sales:expectedNet,
      serving_table:servingTable,
    },
    original_itemized:{
      ...identity,
      sales_approval:salesApprovalFor(identity),
      application_connection:'warehouse_head_live',
      note:`Promoted warehouse head release ${releaseId}${lastMonth?` (declared through ${lastMonth})`:''}. Contracts excluded; technical candidate; financial release, physical units, geographic mappings and models retain independent acceptance.`,
    },
  }
}

async function readItemizedClassification(factSource: ReturnType<typeof itemizedFactSource>, execute: typeof executeDatabricksStatement): Promise<DescriptiveRelease['itemized_classification']> {
  const configured = process.env.DATABRICKS_ITEMIZED_CLASSIFICATION?.trim()
  if (!configured) return undefined
  const pin = itemizedClassificationBinding(configured)
  if (!pin) throw new Error('Unknown itemized classification release')
  if (factSource.mode === 'warehouse') {
    if (factSource.releaseId !== pin.warehouseReleaseId) throw new Error('Itemized classification copy is unavailable for this warehouse release')
    await requireCurrentWarehouseRelease(factSource.releaseId, execute)
  }
  const servingTable = factSource.mode === 'warehouse' ? pin.warehouseTable : pin.goldTable
  const rows = (await execute(`SELECT COUNT(*) AS records, COUNT(DISTINCT source_record_id) AS unique_records,
    CAST(SUM(CAST(XXHASH64(*) AS DECIMAL(38,0))) AS STRING) AS row_hash_sum
    FROM ${quote(servingTable)} VERSION AS OF 0`, {rowLimit:1})).rows
  const expectedRecords = String(ITEMIZED_PREVIEW_BINDING.expectedRecords)
  if (rows.length !== 1 || rows[0].records !== expectedRecords || rows[0].unique_records !== expectedRecords || rows[0].row_hash_sum !== pin.rowHashSum)
    throw sourceIntegrityError('Itemized classification snapshot differs from approved Gold')
  return {id:pin.id,gold_table:pin.goldTable,serving_table:servingTable,delta_version:0}
}

/** A typed Gold adapter is a source-bound candidate connection, never finance/SKU approval. */
async function validateOriginalItemizedRelease(execute: typeof executeDatabricksStatement): Promise<DescriptiveRelease> {
  const factSource=itemizedFactSource()
  if(factSource.mode==='warehouse_head') return validateWarehouseHeadRelease(execute)
  // Source and classification checks are independent pinned reads; both must succeed before any release is returned.
  const [source,classification]=validationOverlapEnabled()
    ? await Promise.all([readItemizedPreviewSource(execute),readItemizedClassification(factSource,execute)])
    : [await readItemizedPreviewSource(execute),await readItemizedClassification(factSource,execute)]
  if(!classification&&factSource.mode==='warehouse') await ensureWarehouseCopy(factSource.releaseId,execute)
  const {note:_previewNote,live_serving_changed:_previewFlag,...identity}=source
  return {fact_delta_version:0,dataset_id:source.dataset_id,policy_version:source.policy_version,
    area_mapping_sha256:null,product_master_sha256:ITEMIZED_PREVIEW_BINDING.expectedGoldReceipt.accepted_master_sha256,
    publication_status:'CANDIDATE_PENDING_FINANCIAL_RECONCILIATION_AND_RELEASE',source_table:source.source_table,
    source_audit_table:ITEMIZED_PREVIEW_BINDING.receiptTable,
    ...(classification?{itemized_classification:classification}:{}),
    original_itemized:{...identity,sales_approval:salesApprovalFor(identity),application_connection:'main_dashboard_candidate',note:'Original Gold itemized sales. Contracts excluded; not complete company sales. Technical candidate; financial release, physical units, geographic mappings and models retain independent acceptance.'}}
}

let originalReleaseInFlight: Promise<DescriptiveRelease> | undefined

export function readOriginalItemizedRelease(execute = executeDatabricksStatement): Promise<DescriptiveRelease> {
  const caller = currentRequestSignal()
  if (execute !== executeDatabricksStatement) {
    return validateOriginalItemizedRelease(execute)
  }
  if (caller?.aborted) return Promise.reject(caller.reason)
  if (originalReleaseInFlight) {
    recordRequestMetric('cacheSharedLoads')
    return originalReleaseInFlight
  }
  // HTTP and gateway-owned background readers share overlapping validation of
  // the same pinned Gold. Absence of caller cancellation must not duplicate it.
  // The shared read has its own deadline and releases both successes and failures.
  originalReleaseInFlight = withoutRequestCancellation(() => validateOriginalItemizedRelease(execute))
    .finally(() => { originalReleaseInFlight = undefined })
  return originalReleaseInFlight
}

/** Only supported aliases/derived dates are projected. Missing identity/unit/geo facts stay null. */
export const CATALOG_V2_TABLE = 'workspace.medshield_warehouse.reference_generic_v2'
export function originalItemizedFactSql(release:DescriptiveRelease,_scope:FinancialScope='itemized'){
  if(release.warehouse_head){
    const wh=release.warehouse_head
    if(!release.original_itemized||release.source_table!==wh.serving_table||!WAREHOUSE_HEAD_TABLE.test(wh.serving_table))
      throw new Error('Warehouse head adapter requires a validated release_pointer binding')
    const table=quote(wh.serving_table)
    return `(SELECT f.sales_line_id, f.ingestion_id, f.source_record_id, f.delivery_date AS date_delivered,
      'itemized_sale' AS record_kind, f.product_key, 'ORIGINAL_SOURCE_EXPORT' AS source_data_status,
      CAST(NULL AS STRING) AS source_workbook, CAST(NULL AS STRING) AS source_file_sha256,
      CAST(NULL AS BIGINT) AS source_row_number,
      f.area, f.product AS normalized_product, f.dr_number, f.quantity AS recorded_quantity,
      f.gross_sales, f.discount_amount, f.net_sales, f.total_acquisition_cost AS acquisition_cost,
      f.gross_margin_amount, f.category_status, f.candidate_only, f.forecast_eligible,
      f.source_unit_approved, f.financial_release_approved, f.publication_status,
      COALESCE(cat.reporting_category, f.product_category) AS product_category,
      f.product_category AS gold_product_category,
      YEAR(f.delivery_date) AS calendar_year, CAST(DATE_TRUNC('MONTH',f.delivery_date) AS DATE) AS month_start,
      f.area AS normalized_area, CAST(NULL AS STRING) AS area_raw, f.product AS product_raw,
      f.quantity, CAST(NULL AS DECIMAL(24,6)) AS unit_selling_price,
      CAST(NULL AS DECIMAL(24,6)) AS unit_acquisition_cost, f.total_acquisition_cost,
      CASE WHEN f.is_margin_eligible AND f.net_sales <> 0
        THEN 100*f.gross_margin_amount/f.net_sales END AS margin_pct,
      ARRAY() AS quality_rule_codes,
      TRUE AS is_analysis_candidate, FALSE AS is_contract_label, FALSE AS is_adjusted_source,
      f.net_sales IS NOT NULL AS is_net_sales_eligible, f.net_sales IS NOT NULL AS is_net_sales_technically_eligible,
      f.gross_sales IS NOT NULL AS is_gross_sales_eligible, f.gross_sales IS NOT NULL AS is_gross_sales_technically_eligible,
      f.is_margin_eligible AS is_acquisition_cost_eligible, f.is_margin_eligible AS is_acquisition_cost_technically_eligible,
      f.is_margin_eligible AS is_gross_margin_eligible, f.is_margin_eligible AS is_gross_margin_technically_eligible,
      FALSE AS is_quantity_observation_eligible, FALSE AS is_quantity_eligible,
      CAST(NULL AS STRING) AS unit_of_measure, CAST(NULL AS STRING) AS source_layout,
      CAST(NULL AS TIMESTAMP) AS gold_published_at,
      'warehouse_stage_pipeline_v1' AS source_adjustment_policy,
      'ITEMIZED_SOURCE_LABEL' AS product_scope_status,
      FALSE AS is_geographic_territory_approved, CAST(NULL AS STRING) AS mapped_region,
      CAST(NULL AS STRING) AS mapped_province, CAST(NULL AS STRING) AS territory,
      'unknown' AS proposed_area_type, 'unapproved' AS area_mapping_status,
      'recorded_label_only' AS area_evidence_status
      FROM ${table} VERSION AS OF 0 AS f LEFT JOIN ${CATALOG_V2_TABLE} AS cat ON cat.product_label = f.product)`
  }
  if(!release.original_itemized||release.source_table!==ITEMIZED_PREVIEW_BINDING.itemizedTable||release.fact_delta_version!==0)
    throw new Error('Original itemized adapter requires the checked source binding')
  const factSource=itemizedFactSource()
  const copies=factSource.mode==='warehouse'?warehouseCopyTables(factSource.releaseId):undefined
  const classification=release.itemized_classification
  const classificationPin=classification?itemizedClassificationBinding(classification.id):undefined
  if(classification&&(!classificationPin||classification.id!==classificationPin.id||classification.delta_version!==0||
    classification.gold_table!==classificationPin.goldTable||classification.serving_table!==(copies?classificationPin.warehouseTable:classificationPin.goldTable)))
    throw new Error('Original itemized adapter requires the checked classification binding')
  const table=quote(classification?.serving_table??copies?.itemized??release.source_table)
  const from=`${table} VERSION AS OF 0`
  const factColumns=classification?'f.*':'f.* EXCEPT (product_category), COALESCE(cat.reporting_category, f.product_category) AS product_category'
  const catalogJoin=classification?'':` LEFT JOIN ${CATALOG_V2_TABLE} AS cat ON cat.product_label = f.normalized_product`
  return `(SELECT ${factColumns},
    f.product_category AS gold_product_category,
    YEAR(f.date_delivered) AS calendar_year, CAST(DATE_TRUNC('MONTH',f.date_delivered) AS DATE) AS month_start,
    f.area AS normalized_area, CAST(NULL AS STRING) AS area_raw, f.normalized_product AS product_raw,
    f.recorded_quantity AS quantity, CAST(NULL AS DECIMAL(24,6)) AS unit_selling_price,
    CAST(NULL AS DECIMAL(24,6)) AS unit_acquisition_cost, f.acquisition_cost AS total_acquisition_cost,
    CASE WHEN f.is_gross_margin_technically_eligible AND f.net_sales <> 0
      THEN 100*f.gross_margin_amount/f.net_sales END AS margin_pct,
    FROM_JSON(f.quality_rule_codes_json,'array<string>') AS quality_rule_codes,
    TRUE AS is_analysis_candidate, (f.record_kind = 'contract_summary') AS is_contract_label, FALSE AS is_adjusted_source,
    f.is_net_sales_technically_eligible AS is_net_sales_eligible,
    f.is_gross_sales_technically_eligible AS is_gross_sales_eligible,
    f.is_acquisition_cost_technically_eligible AS is_acquisition_cost_eligible,
    f.is_gross_margin_technically_eligible AS is_gross_margin_eligible,
    FALSE AS is_quantity_observation_eligible, FALSE AS is_quantity_eligible,
    CAST(NULL AS STRING) AS unit_of_measure, CAST(NULL AS STRING) AS source_layout,
    CAST(NULL AS TIMESTAMP) AS gold_published_at,
    'original_source_layers_v1_candidate_only' AS source_adjustment_policy,
    CASE WHEN f.record_kind = 'contract_summary' THEN 'CONTRACT_SUMMARY_UNALLOCATED' ELSE 'ITEMIZED_SOURCE_LABEL' END AS product_scope_status,
    FALSE AS is_geographic_territory_approved, CAST(NULL AS STRING) AS mapped_region,
    CAST(NULL AS STRING) AS mapped_province, CAST(NULL AS STRING) AS territory,
    'unknown' AS proposed_area_type, 'unapproved' AS area_mapping_status,
    'recorded_label_only' AS area_evidence_status
    FROM ${from} AS f${catalogJoin})`
}
