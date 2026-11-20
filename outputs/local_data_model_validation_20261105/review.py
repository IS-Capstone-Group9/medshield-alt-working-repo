from pathlib import Path
from decimal import Decimal
from fractions import Fraction
from collections import defaultdict
from hashlib import sha256
from datetime import datetime,timezone
import json,csv
ROOT=Path.cwd();OUT=ROOT/'outputs/local_data_model_validation_20261105';CHECKS=0;INPUTS={}
def read(p):
 INPUTS[p.relative_to(ROOT).as_posix()]=sha256(p.read_bytes()).hexdigest();return json.loads(p.read_bytes())
def check(value,label):
 global CHECKS
 assert value,label
 CHECKS+=1
def near(actual,wanted,label):
 if wanted is None:check(actual is None,label+' unavailable');return
 check(actual is not None and abs(float(actual)-float(wanted))<=max(1e-7,abs(float(wanted))*1e-12),label)
def near_class(actual,wanted,label):
 if wanted is None:check(actual is None,label+' unavailable');return
 check(actual is not None and abs(float(actual)-float(wanted))<=1e-12,label)
def number(points):
 pairs=[(Decimal(str(x['actual'])),Decimal(str(x['prediction']))) for x in points if x['prediction'] is not None]
 n=len(pairs);errors=[p-a for a,p in pairs];absolute=sum(map(abs,errors),Decimal(0));den=sum((abs(a) for a,p in pairs),Decimal(0));signed=sum(errors,Decimal(0))
 return {'n':n,'mae':absolute/n if n else None,'rmse':(sum((e*e for e in errors),Decimal(0))/n).sqrt() if n else None,'bias':signed/n if n else None,'wape_percent':100*absolute/den if den else None,'normalized_bias_percent':100*signed/den if den else None}
def classes(points):
 matrix=[[sum(x['actual']==a and x['predicted']==b for x in points) for b in 'ABC'] for a in 'ABC'];details={}
 for i,c in enumerate('ABC'):
  support=sum(matrix[i]);pred=sum(r[i] for r in matrix);tp=matrix[i][i];details[c]={'support':support,'detected':tp,'missed':support-tp,'recall':Fraction(tp,support) if support else None,'precision':Fraction(tp,pred) if pred else None,'f1':Fraction(2*tp,support+pred) if support+pred else None}
 f1=[d['f1'] for d in details.values() if d['f1'] is not None];recall=[d['recall'] for d in details.values() if d['recall'] is not None]
 return {'n':len(points),'accuracy':Fraction(sum(matrix[i][i] for i in range(3)),len(points)) if points else None,'macro_f1':sum(f1)/len(f1) if f1 else None,'balanced_accuracy':sum(recall)/len(recall) if recall else None,'A_recall':details['A']['recall'],'A_support':details['A']['support'],'A_detected':details['A']['detected'],'A_missed':details['A']['missed'],'confusion_matrix':matrix},details
check(number([{'actual':0,'prediction':2},{'actual':0,'prediction':-2}])['wape_percent'] is None,'zero denominator retained')
check(number([{'actual':-10,'prediction':-12}])['normalized_bias_percent']==-20,'signed bias uses absolute denominator')
check(number([])['mae'] is None,'empty numerical cohort')
check(classes([{'actual':'A','predicted':'B'}])[0]['A_recall']==0,'missed A is zero recall')
check(classes([])[0]['accuracy'] is None,'empty class cohort unavailable')
profile=read(OUT/'catalog-profile.json');area=read(OUT/'source-area.json');company=read(OUT/'source-company.json');regional=read(OUT/'source-regional.json');abc=read(OUT/'source-abc.json');unit=read(OUT/'source-unit.json')
source=profile['source'];check(profile['rows']==profile['unique_source_record_ids']==40171,'source keys conserved');check(profile['duplicate_source_record_ids']==profile['missing_source_record_ids']==profile['invalid_month_rows']==0,'source key/month quality')
control=area['regional']['company'];check(profile['rows']==control['records'],'catalog and area record population');check(profile['missing_eligible_net_records']==control['records']-control['net_eligible_records'],'null/excluded net eligibility population');check(Decimal(profile['signed_eligible_net_micros'])/1000000==Decimal(control['net_sales_php']),'signed financial conservation');check(profile['source_status_counts']['UNREVIEWED_SOURCE_EXPORT']==control['unreviewed_records'],'unreviewed source population')
check(profile['observed_months']+len(profile['absent_calendar_months'])==profile['calendar_span_months']==117,'missing calendar explicit');check(profile['observed_months']==107 and all(m<'2020-01' for m in profile['absent_calendar_months']),'current training window not filled from old calendar gaps')
for name,data in [('company',company),('regional',regional),('abc',abc),('unit',unit)]:
 check(data['source']['dataset_id']==source['dataset_id'] and data['source']['fact_version']==source['fact_delta_version']==0,name+' source identity')
 check(data['source']['policy_version']==source['policy_version'],name+' policy')
 check(data['activation_allowed'] is False,name+' activation remains false')
bench=read(ROOT/'outputs/historical_model_benchmark_20261105/benchmark.json');cases=read(ROOT/'outputs/model_error_comparison_20261105/cases.json');summary=read(ROOT/'outputs/model_error_comparison_20261105/summary.json');check(sha256((ROOT/'outputs/model_error_comparison_20261105/cases.json').read_bytes()).hexdigest()==summary['cases_sha256'],'retained case checksum')
grouped=defaultdict(list)
for family in ['PHP','ampoules']:
 for p in cases[family]:grouped[family,p['scope'],p['stage'],p['lead'],p['model'],'all'].append(p)
for p in cases['ABC']:
 for cohort in ['all',p['cohort']]:grouped['ABC','exact_recorded_financial_labels',p['stage'],None,p['model_id'],cohort].append(p)
index={}
for r in bench:
 key=(r['family'],r['scope'],r['stage'],r['lead'],r['model'],r['cohort']);check(key not in index,'unique benchmark key');index[key]=r
 expected=classes(grouped[key])[0] if r['family']=='ABC' else number(grouped[key])
 for k,value in expected.items():
  if k=='confusion_matrix':check(r[k]==value,'class matrix')
  elif r['family']=='ABC':near_class(r[k],value,'historical '+k)
  else:near(r[k],value,'historical '+k)
check(len(bench)==551,'all historical model rows checked')
series={name:defaultdict(lambda:Decimal(0)) for name in ['company_PHP','CALABARZON_PHP']}
for p in area['area_months']:
 if p['net_sales_php'] is not None:series['company_PHP'][p['period']]+=Decimal(p['net_sales_php'])
for p in area['regional']['months']:
 if p['region']=='CALABARZON' and p['net_sales_php'] is not None:series['CALABARZON_PHP'][p['period']]+=Decimal(p['net_sales_php'])
def month(p):return int(p[:4])*12+int(p[5:])-1
def label(n):return f'{n//12:04}-{n%12+1:02}'
served=set();baseline_predictions=0;scales=0
for scope,data in [('company_PHP',company),('CALABARZON_PHP',next(r for r in regional['regions'] if r['region']=='CALABARZON'))]:
 point_map=defaultdict(list);retained={(p['stage'],p['lead'],p['model'],p['origin'],p['target']):p for p in cases['PHP'] if p['scope']==scope};monthly=series[scope]
 for p in data['points']:
  origin=month(p['origin_period']);target=month(p['target_period']);check(target-origin==p['lead_months'] and target>origin,'actual forecast lead and origin order');near(p['actual'],monthly[p['target_period']],'target source-month parity')
  old=retained[p['stage'],p['lead_months'],p['model_id'],p['origin_period'],p['target_period']];near(p['prediction'],old['prediction'],'fresh/retained prediction parity')
  training=[monthly[k] for k in sorted(monthly) if '2020-01'<=k<=p['origin_period']];scale=sum(abs(training[i]-training[i-12]) for i in range(12,len(training)))/(len(training)-12);near(p['mase_scale'],scale,'origin-only seasonal scale');check(p['mase_scale_lag_months']==12,'seasonal scale lag');scales+=1
  if p['model_id'] in ['last_value','mean_3','mean_6','seasonal_naive']:
   expected=monthly[p['origin_period']] if p['model_id']=='last_value' else monthly[label(target-12)] if p['model_id']=='seasonal_naive' else sum(monthly[label(origin-i)] for i in range(3 if p['model_id']=='mean_3' else 6))/(3 if p['model_id']=='mean_3' else 6)
   near(p['prediction'],expected,'transparent origin-local baseline');baseline_predictions+=1
  point_map[p['stage'],p['lead_months'],p['model_id']].append(p)
 for g in data['groups']:
  key=('PHP',scope,g['stage'],g['lead_months'],g['model_id'],'all');check(key in index,'served PHP registered');served.add(key);points=point_map[g['stage'],g['lead_months'],g['model_id']];wanted=number(points);near(g['n'],wanted['n'],'fresh group n')
  for target,original in [('mae','mae'),('rmse','rmse'),('bias','bias'),('wape','wape_percent'),('normalized_bias','normalized_bias_percent')]:near(g[target],wanted[original],'fresh PHP '+target)
  eligible=[p for p in points if p['prediction'] is not None];mase=sum(abs(Decimal(str(p['prediction']))-Decimal(str(p['actual'])))/Decimal(str(p['mase_scale'])) for p in eligible)/len(eligible) if eligible else None;near(g['mase'],mase,'fresh group MASE')
for scope,data in [('company_PHP',company),('CALABARZON_PHP',next(r for r in regional['regions'] if r['region']=='CALABARZON'))]:
 for selection in data['selections']:
  choices={r['frozen_original_choice'] for r in bench if r['scope']==scope and r['lead']==selection['lead_months']};check(choices=={selection['model_id']},'frozen research selection preserved')
for data in [company,regional,abc]:check(data['publication_approved'] is False,'publication still unapproved')
for region in regional['regions']:
 if region['region']!='CALABARZON':check(not region['groups'] and not region['points'],'ineligible region not scored')
old_abc={(p['stage'],p['model_id'],p['product_key'],p['target_year']):p for p in cases['ABC']}
for point in abc['cases']:
 old=old_abc[point['stage'],point['model_id'],point['product_key'],point['target_year']];check((point['actual'],point['predicted'],point['cohort'])==(old['actual'],old['predicted'],old['cohort']),'fresh/retained ABC case parity')
for g in abc['groups']:
 key=('ABC','exact_recorded_financial_labels',g['stage'],None,g['model_id'],g['cohort']);check(key in index,'served ABC registered');served.add(key);points=[p for p in abc['cases'] if p['stage']==g['stage'] and p['model_id']==g['model_id'] and (g['cohort']=='all' or p['cohort']==g['cohort'])];wanted,details=classes(points);check(g['confusion_matrix']==wanted['confusion_matrix'],'fresh ABC confusion')
 for key2 in ['accuracy','macro_f1','balanced_accuracy']:
  near_class(g[key2],wanted[key2],'fresh ABC '+key2);near_class(index[key][key2],wanted[key2],'fresh/retained ABC '+key2)
 near_class(index[key]['A_recall'],wanted['A_recall'],'fresh/retained A recall')
 for cls in 'ABC':
  for k in ['support','recall','precision','f1']:near_class(g['per_class'][cls][k],details[cls][k],'fresh per-class '+k)
for g in unit['metrics']:
 points=[p for p in unit['points'] if p['lead']==g['lead'] and p['method']==g['method']];wanted=number(points);key=('ampoules','BUPIRIGHT_HOSPITAL_ampoules','inspected_unit_pilot',g['lead'],g['method'],'all');check(key in index,'served unit baseline registered');served.add(key)
 for current,original in [('n','n'),('mae','mae'),('rmse','rmse'),('bias','bias'),('wape','wape_percent'),('normalized_bias','normalized_bias_percent')]:near(g[current],wanted[original],'fresh unit '+current);near(index[key][original],wanted[original],'retained unit '+original)
check(unit['selected_method'] is None and not unit['operational_forecasting_approved'],'unit comparison not operational selection')
fields=['family','scope','stage','cohort','lead','model','unit','n','expected','status','mae','rmse','bias','wape_percent','normalized_bias_percent','accuracy','macro_f1','A_recall','A_support','A_detected','A_missed','frozen_original_choice','validation_basis']
with (OUT/'validated-model-summary.csv').open('w',newline='',encoding='utf-8') as f:
 writer=csv.DictWriter(f,fieldnames=fields);writer.writeheader()
 for r in bench:
  key=(r['family'],r['scope'],r['stage'],r['lead'],r['model'],r['cohort']);row={k:r.get(k) for k in fields};row['validation_basis']='fresh_api_and_retained_cases' if key in served else 'retained_offline_cases_only';writer.writerow(row)
queue=defaultdict(lambda:{'count':0,'months':[]})
for row in area['area_months']:
 if row['unreviewed_records']:
  item=queue[row['area'],row['period'][:4]];item['count']+=row['unreviewed_records'];item['months'].append(row['period'])
check(sum(x['count'] for x in queue.values())==control['unreviewed_records'],'source review queue conserves records')
with (OUT/'source-review-queue.csv').open('w',newline='',encoding='utf-8') as f:
 writer=csv.writer(f);writer.writerow(['recorded_area_label','calendar_year','unreviewed_source_records','first_unreviewed_month','last_unreviewed_month','next_owner','status'])
 for (area_label,year),item in sorted(queue.items(),key=lambda x:-x[1]['count']):writer.writerow([area_label,year,item['count'],min(item['months']),max(item['months']),'data steward/source owner','PENDING_SOURCE_REVIEW'])
result={'status':'PASS_HISTORICAL_DATA_AND_MODEL_VALIDATION','checked_at':datetime.now(timezone.utc).isoformat(),'primary_role':'Data Analyst','checks':CHECKS,'historical_score_rows':len(bench),'fresh_served_groups_matched':len(served),'origin_local_baseline_predictions_checked':baseline_predictions,'origin_only_scales_checked':scales,'source_rows':profile['rows'],'observed_months':profile['observed_months'],'absent_calendar_months':profile['absent_calendar_months'],'duplicate_source_ids':profile['duplicate_source_record_ids'],'negative_eligible_net_records':profile['negative_net_records'],'unreviewed_source_records':profile['source_status_counts']['UNREVIEWED_SOURCE_EXPORT'],'sku_unit_pack_approval':'UNVERIFIED_GENERAL_CATALOG; confirmed ampoule research remains separately bounded','model_fits':0,'selections_changed':False,'accuracy_improvement_established':False,'publication_approval':False,'input_sha256':INPUTS,'limits':['Current revised/pinned historical source, not historical publication vintages or new prospective outcomes','Retained test/audit/extension were already inspected','Technical arithmetic agreement does not approve model accuracy, units, procurement or clinical/business use']}
(OUT/'verification.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k!='input_sha256'}))
