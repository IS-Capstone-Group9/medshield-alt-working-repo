"""Compare fresh historical outputs with originals and record per-entry execution coverage.

Predetermined numeric tolerance: max(1e-7, 1e-12*absolute original).
Dates/runtime duration are excluded; decision booleans and case counts remain exact.
No model threshold is altered. DII raw reconstruction and prospective gates stay open.
"""
import hashlib,json,math
from pathlib import Path

HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
read=lambda p:json.loads(p.read_text(encoding='utf8'))
ignored={'generated_at','completed_at','elapsed_seconds'}
checks=0;differences=[]
def compare(a,b,p=''):
    global checks
    if isinstance(a,dict) and isinstance(b,dict):
        if set(a)!=set(b):differences.append({'path':p,'reason':'keys differ'});return
        for k in a:
            if k not in ignored:compare(a[k],b[k],p+'/'+k)
    elif isinstance(a,list) and isinstance(b,list):
        if len(a)!=len(b):differences.append({'path':p,'reason':'length differs'});return
        for i,(x,y) in enumerate(zip(a,b)):compare(x,y,p+'/'+str(i))
    else:
        checks+=1
        if isinstance(a,(int,float)) and not isinstance(a,bool) and isinstance(b,(int,float)) and not isinstance(b,bool):
            ok=(math.isnan(a) and math.isnan(b)) or abs(a-b)<=max(1e-7,1e-12*abs(a))
        else:ok=type(a)==type(b) and a==b
        if not ok:differences.append({'path':p,'original':a,'fresh':b})

def main():
    receipts=read(HERE/'rerun-receipts.json');jobs=receipts['jobs'];byjob={r['job']:r for r in jobs};summary=[]
    for row in jobs:
        assert row['exit_code']==0,row
        original=ROOT/row['script'];original=original.parent/row['result']
        fresh=ROOT/row['fresh_output']/row['result']
        assert hashlib.sha256(original.read_bytes()).hexdigest()==row['original_result_sha256']
        start=len(differences);compare(read(original),read(fresh),row['job'])
        summary.append({'job':row['job'],'field_parity':len(differences)==start,'byte_identical':row['original_result_sha256']==row['fresh_result_sha256'],'original_preserved':True})
    # Reconcile the independent fixed PD3 calculation, including the failed sensitivity.
    old=read(ROOT/'outputs/volatility_intervals_20261106/results.json');new=read(HERE/'interval-replay.json')
    compare(old['cells'],new['cells'],'PD3/cells');compare(old['summary'],new['summary'],'PD3/summary')
    # Fresh logistic/history baseline cases have the exact original rows; no predictor selection changes.
    compare(read(ROOT/'outputs/model_error_comparison_20261105/cases.json'),read(HERE/'same-case-refit/cases.json'),'same_case')
    # Refit both XGBoost recipes, including the unselected frozen holdout comparators.
    old_abc=read(ROOT/'outputs/client_model_evidence_20261102/abc/predictions.json')
    fresh_abc=read(HERE/'abc-comparator-refit/predictions.json')
    case_keys=['stage','model_id','product_key','target_year','cohort','actual','predicted']
    identity=lambda c:(c['stage'],c['model_id'],c['product_key'],c['target_year'])
    original_by_key={identity(c):c for c in old_abc}
    for c in fresh_abc:
        compare({k:original_by_key[identity(c)][k] for k in case_keys},{k:c[k] for k in case_keys},'ABC_comparator/'+str(identity(c)))
    report={'status':'PASS' if not differences else 'NEEDS_REVIEW','numeric_tolerance':'max(1e-7, 1e-12*abs(original)); exact booleans/case counts','field_assertions':checks,'differences':differences,'jobs':summary,'methods':{}}
    groups={
      'large_document_split_20261111__run':['split_total'],
      'accuracy_round2_20261111__run':['day15','day20','unit_forecasts'],
      'category_disease_test_20261115__run':['category_link'],
      'surge_preparedness_20261117__run':['surge_alerts','risk_calendar'],
      'weather_prediction_tests_20261117__run':['weather_ranges','typhoon_disruption'],
      'new_prediction_targets_20261117__run':['segment_chance','product_survival','government_range','late_reorder'],
      'readiness_sizing_20261115__run':['readiness_reserve'],
      'large_order_profile_20261115__run':['large_frequency','large_range','calendar_timing'],
      'demand_profile_20261115__run':['demand_profile'],
      'diagnostic_breakdowns_20261115__run':['margin_bridge'],
      'unusual_months_20261115__run':['unusual_months'],
      'product_survival_20261115__run':['early_signal'],
      'family_rerun_20261111__run':['family_classes','family_safety','tsb'],
      'benefit_sensitivity_20261117__run':['order_up_to'],
      'model_accuracy_run_20261106__run':['mean6_reference','simple_benchmarks','hierarchical'],
      'model_accuracy_run_20261106__run_intervals':['company_intervals'],
      'forecast_second_chance_20261118__run':['ml_benchmarks','seasonal_naive'],
      'sarima_comparison_20261118__run':['sarima']}
    for job,ids in groups.items():
        for id in ids:report['methods'][id]={'status':'fresh_historical_backtest','detail':'Original fixed historical specification executed again in an isolated output directory; original result retained. No untouched new-month validation.','jobs':[job],'result_sha256':byjob[job]['fresh_result_sha256']}
    report['methods']['abc_classifiers']={'status':'fresh_historical_refits','detail':'Original XGBoost development fits, both frozen XGBoost comparator refits, and logistic/history comparison executed on the original protocol partitions. Predictions reconciled to retained cases.','jobs':['abc-refit','abc-comparator-refit','same-case-refit']}
    report['methods']['volatility_ranges']={'status':'fresh_historical_backtest','detail':'Fixed PD3 functions recalculated all 15 cells; the aggregate guard and failed pre-2026 sensitivity are both retained.','jobs':['interval-replay']}
    report['methods']['signals']={'status':'raw_reconstruction_unavailable','detail':'Only a retained exploratory Markdown result is available. Transcription/hash checks pass; a fresh raw-data association backtest cannot be claimed.','jobs':[]}
    report['methods']['registered_ets_blend_growth']={'status':'pending_new_months','detail':'Fresh Gold calendar ends September 2026. Frozen R1/R2/R4/R5 pending guards executed: 0/12 unseen months; R3/R6 also cannot score new targets. No synthetic future results.','jobs':['queue-status']}
    assert len(report['methods'])==36
    (HERE/'reproduction-verification.json').write_text(json.dumps(report,indent=2,ensure_ascii=False,allow_nan=False)+'\n',encoding='utf8')
    print(report['status'],'assertions',checks,'material differences',len(differences))
    assert not differences,'Review fresh/original differences before publication'

if __name__=='__main__':main()
