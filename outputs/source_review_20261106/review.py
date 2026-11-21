from pathlib import Path
from decimal import Decimal
from collections import Counter,defaultdict
from itertools import product
import importlib.util,json,csv,hashlib,io,re,subprocess
ROOT=Path.cwd();OUT=ROOT/'outputs/source_review_20261106';SOURCE=ROOT/'databricks_updated_2/medshield_project_csv';CODE=ROOT/'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py';CHECKS=0
H=lambda b:hashlib.sha256(b).hexdigest()
def check(v,label):
 global CHECKS
 assert v,label
 CHECKS+=1
spec=importlib.util.spec_from_file_location('source_review_canonical',CODE);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
before={p.name:H(p.read_bytes()) for p in SOURCE.glob('medshield_data_*.csv')};bundle=m.original_bundle(SOURCE);assessed=m.assess_bundle(bundle['raw']);bronze=m.bronze_namespace()
pkg=ROOT/'databricks_updated_2/category_releases/category_b160d6aad4376d64';manifest=json.loads((pkg/'manifest.json').read_bytes());check(H((pkg/'manifest.json').read_bytes())==m.MANIFEST_SHA256,'pinned acceptance manifest')
for name,meta in manifest['files'].items():raw=(pkg/name).read_bytes();check(H(raw)==meta['sha256'] and len(raw)==meta['bytes'],'accepted package '+name)
master=list(csv.DictReader(io.StringIO((pkg/'accepted_product_master.csv').read_text(encoding='utf-8-sig'))));receipt=json.loads((pkg/'category_acceptance.json').read_bytes());contract=json.loads((pkg/'publication_contract.json').read_bytes());m.validate_inputs(master,receipt,contract)
gold=m.gold_candidates(assessed,receipt,bundle['files']);binding_text=(ROOT/'backend/src/itemizedPreviewBinding.ts').read_text();binding=json.loads(binding_text.split(' = ',1)[1].rsplit(' as const',1)[0]);items=gold['itemized']
check(len(bundle['raw'])==binding['expectedGoldReceipt']['physical_lines']==len(assessed),'physical line conservation');check(len(items)==binding['expectedRecords']==40171,'itemized record conservation');check(sum(r['is_net_sales_technically_eligible'] for r in items)==binding['expectedEligibleRecords'],'eligible row conservation');net=sum((r['net_sales'] for r in items if r['is_net_sales_technically_eligible']),Decimal(0));check(net==Decimal(binding['expectedNet']),'exact eligible net conservation')
check(len({r['source_record_id'] for r in items})==len(items),'unique local source record IDs')
# Match the runtime identity only against the finite, previously reconciled manifest alternatives.
files=bundle['files'];alternatives=[m.RECONCILED_SOURCE_HASHES.get(f['source_workbook'],[f['source_file_sha256']]) for f in files];matches=[]
for combination in product(*alternatives):
 candidate=[{'source_workbook':f['source_workbook'],'source_file_sha256':digest} for f,digest in zip(files,combination)]
 if bronze['build_dataset_id'](candidate)==binding['datasetId']:matches.append({f['source_workbook']:digest for f,digest in zip(files,combination)})
check(len(matches)==1,'unique bound runtime source manifest');runtime_manifest=matches[0];variants=[]
for f in files:
 actual=f['source_file_sha256'];wanted=runtime_manifest[f['source_workbook']];payload=(SOURCE/f['source_workbook']).read_bytes();normalized=payload.decode('utf-8-sig').replace('\r\n','\n').replace('\r','\n');forms={'exact':payload,'LF':normalized.encode('utf-8'),'LF_BOM':b'\xef\xbb\xbf'+normalized.encode('utf-8'),'CRLF':normalized.replace('\n','\r\n').encode('utf-8'),'CRLF_BOM':b'\xef\xbb\xbf'+normalized.replace('\n','\r\n').encode('utf-8')};matched=[name for name,b in forms.items() if H(b)==wanted]
 check(bool(matched),'runtime byte representation '+f['source_workbook'])
 if actual!=wanted:
  check(normalized==forms[matched[0]].decode('utf-8-sig').replace('\r\n','\n').replace('\r','\n'),'normalized decoded content equality');variants.append({'file':f['source_workbook'],'local_sha256':actual,'runtime_sha256':wanted,'relation':matched[0]})
runtime_keys=[bronze['source_record_key'](r['source_workbook'],runtime_manifest[r['source_workbook']],r['source_row_number']) for r in items];key_digest=H('|'.join(sorted(runtime_keys)).encode());check(key_digest==binding['keysSha256'],'runtime record-key set reconstructed from pinned manifest')
unreviewed=[r for r in items if r['source_data_status']=='UNREVIEWED_SOURCE_EXPORT'];check(len(unreviewed)==3343,'all unreviewed records traced');buckets=defaultdict(list)
for r in unreviewed:buckets[r['area'],r['date_delivered'].year].append(r)
queue=list(csv.DictReader((ROOT/'outputs/local_data_model_validation_20261105/source-review-queue.csv').open()));check({(r['recorded_area_label'],int(r['calendar_year'])):int(r['unreviewed_source_records']) for r in queue}=={k:len(v) for k,v in buckets.items()},'six review buckets reproduce exactly')
all_assessed={r['source_record_id']:r for r in assessed};fingerprints=defaultdict(list)
for r in items:fingerprints[all_assessed[r['source_record_id']]['business_fingerprint']].append(r)
overlap=[]
unreviewed_ids={r['source_record_id'] for r in unreviewed}
for fingerprint,part in fingerprints.items():
 if any(r['source_record_id'] in unreviewed_ids for r in part) and len({r['source_workbook'] for r in part})>1:
  for r in part:overlap.append({'business_fingerprint':fingerprint,'source_workbook':r['source_workbook'],'source_row_number':r['source_row_number'],'source_record_id':r['source_record_id'],'status':'POSSIBLE_CROSS_FILE_REPEAT_NOT_DEDUPLICATED'})
checks_by_bucket=[]
for (area,year),part in sorted(buckets.items()):
 eligible=[r for r in part if r['is_net_sales_technically_eligible']];parsed=[all_assessed[r['source_record_id']] for r in part];checks_by_bucket.append({'recorded_area_label':area,'calendar_year':year,'records':len(part),'eligible_net_records':len(eligible),'eligible_net_php':str(sum((r['net_sales'] for r in eligible),Decimal(0))),'negative_eligible_net_records':sum(r['net_sales']<0 for r in eligible),'parser_quality_flags':dict(Counter(flag for r in parsed for flag in r['quality_rule_codes'])),'technical_status':'COUNTS_AND_PROVENANCE_RECONCILED','business_review_status':'PENDING_SOURCE_OWNER_REVIEW'})
check(sum(r['records'] for r in checks_by_bucket)==3343,'review detail preserves source population')
priority=[]
for r in unreviewed:
 parsed=all_assessed[r['source_record_id']];flags=set(parsed['quality_rule_codes']);review_class=None
 if not r['is_net_sales_technically_eligible']:review_class='NET_MEASURE_EXCLUSION'
 elif flags&{'TRANSFER_VALUE_FORMULA_MISMATCH','MISSING_GROSS_MARGIN','MISSING_COST_QUANTITY','MISSING_GROSS_SALES','GROSS_VALUE_FORMULA_MISMATCH'}:review_class='FINANCIAL_SOURCE_CHECK'
 elif flags&{'INVALID_OR_MISSING_QUANTITY','ZERO_QUANTITY','SALES_AND_COST_QUANTITIES_DIFFER'}:review_class='QUANTITY_MEANING_CHECK'
 elif flags&{'SOURCE_YEAR_MISMATCH','SOURCE_MONTH_DIFFERS_FROM_DELIVERY_MONTH'}:review_class='TRANSACTION_DATE_CHECK'
 if review_class:priority.append({'source_workbook':r['source_workbook'],'source_row_number':r['source_row_number'],'recorded_area_label':r['area'],'transaction_year':r['date_delivered'].year,'review_class':review_class,'quality_flags':'|'.join(sorted(flags)),'local_source_record_id':r['source_record_id'],'runtime_source_record_id':bronze['source_record_key'](r['source_workbook'],runtime_manifest[r['source_workbook']],r['source_row_number']),'source_owner_disposition':'','source_evidence_reference':'','status':'PENDING_OWNER_REVIEW_NO_CORRECTION_APPLIED'})
check(sum(x['review_class']=='NET_MEASURE_EXCLUSION' for x in priority)==len(unreviewed)-sum(x['is_net_sales_technically_eligible'] for x in unreviewed),'net-exclusion priority conserved')
file_2026=[r for r in assessed if r['source_workbook']=='medshield_data_2026.csv'];check(sum(Counter(r['disposition'] for r in file_2026).values())==len(file_2026),'complete 2026 physical-line dispositions')
excluded_review=[]
for r in file_2026:
 if not r['is_analysis_candidate'] and r['disposition'].startswith('REVIEW_'):
  excluded_review.append({'source_workbook':r['source_workbook'],'source_row_number':r['source_row_number'],'parser_disposition':r['disposition'],'quality_flags':'|'.join(r['quality_rule_codes']),'local_source_record_id':r['source_record_id'],'runtime_source_record_id':bronze['source_record_key'](r['source_workbook'],runtime_manifest[r['source_workbook']],r['source_row_number']),'source_owner_disposition':'','source_evidence_reference':'','status':'WITHHELD_PENDING_OWNER_REVIEW'})
check(len(excluded_review)==77,'withheld review lines separately conserved')
check(H((pkg/'accepted_product_master.csv').read_bytes())==binding['expectedGoldReceipt']['accepted_master_sha256'],'category master matches runtime receipt')


header_rows=[r for r in assessed if r['source_workbook']=='medshield_data_2026.csv' and r['disposition']=='EXCLUDE_HEADER'];header_names=sorted({str(v).strip().lower() for r in header_rows for v in r['raw_fields'] if str(v).strip()});unit_tokens={'sku','sku id','sku_id','uom','unit','sales unit','unit of measure','pack size','client id','customer id','delivery address'};found=sorted(set(header_names)&unit_tokens)
raw=(SOURCE/'medshield_data_2026.csv').read_bytes();status,policy=bronze['source_provenance']('medshield_data_2026.csv',H(raw),payload=raw);check(status=='UNREVIEWED_SOURCE_EXPORT' and policy is None,'checksum acceptance does not grant source review')
for label,payload,digest in [('changed field',raw+b'CHANGED,FIELD\n',H(raw+b'CHANGED,FIELD\n')),('false digest',raw,'0'*64)]:
 try:bronze['source_provenance']('medshield_data_2026.csv',digest,payload=payload)
 except ValueError:check(True,'rejected '+label)
 else:raise AssertionError('Accepted '+label)
check(before=={p.name:H(p.read_bytes()) for p in SOURCE.glob('medshield_data_*.csv')},'source files unchanged')
for name,rows in [('bucket-review.csv',checks_by_bucket),('possible-cross-file-repeats.csv',overlap),('priority-review.csv',priority),('excluded-line-review.csv',excluded_review)]:
 fields=list(rows[0]) if rows else ['business_fingerprint','source_workbook','source_row_number','source_record_id','status']
 with (OUT/name).open('w',newline='',encoding='utf-8') as f:
  writer=csv.DictWriter(f,fieldnames=fields);writer.writeheader();writer.writerows({k:json.dumps(v,sort_keys=True) if isinstance(v,dict) else v for k,v in r.items()} for r in rows)
report={'status':'PASS_LOCAL_SOURCE_TRACE_TECHNICAL_REVIEW','checked_at':__import__('datetime').datetime.now(__import__('datetime').timezone.utc).isoformat(),'primary_role':'Data Analyst','review_mode':'self-review','checks':CHECKS,'git_head':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'physical_lines':len(assessed),'itemized_records':len(items),'local_byte_dataset_id':bundle['dataset_id'],'bound_runtime_dataset_id':binding['datasetId'],'representation_differences':variants,'runtime_record_keys_sha256_match':True,'source_hashes_unchanged':before,'canonical_parser_sha256':H(CODE.read_bytes()),'unreviewed_itemized_records':len(unreviewed),'review_buckets':checks_by_bucket,'priority_review_rows':len(priority),'priority_review_classes':dict(Counter(r['review_class'] for r in priority)),'excluded_review_physical_lines_2026':len(excluded_review),'excluded_review_dispositions':dict(Counter(r['parser_disposition'] for r in excluded_review)),'physical_lines_2026_export':len(file_2026),'physical_dispositions_2026':dict(Counter(r['disposition'] for r in file_2026)),'possible_cross_file_repeat_rows':len(overlap),'cross_year_itemized_records_in_2026_export':sum(r['date_delivered'].year!=r['data_source_year'] for r in unreviewed),'parser_possible_duplicate_records_in_review_population':sum(all_assessed[r['source_record_id']]['disposition']=='REVIEW_POSSIBLE_DUPLICATE' for r in unreviewed),'unit_identity_header_tokens_found':found,'raw_records_retained':False,'business_approval_changed':False,'source_files_changed':False,'runtime_or_warehouse_changed':False,'model_fits':0,'limits':['Local source reparse and in-memory Gold projection; no table writes or runtime source replacement','BOM/line-ending representations preserve normalized content, not byte/dataset identity','Source ownership, SKU/unit/pack and actual model acceptance remain separate']}
(OUT/'verification.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf-8');print(json.dumps({k:v for k,v in report.items() if k not in ['source_hashes_unchanged','review_buckets']}))

