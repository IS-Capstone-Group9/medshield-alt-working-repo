"""Full register evidence compilation. No fitting, tuning or changes to historical verdicts."""
import copy, csv, hashlib, json
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
sources={}
lineage=[]

def load(folder,file='results.json'):
    path=ROOT/'outputs'/folder/file; key=path.relative_to(ROOT).as_posix()
    sources[key]={'path':key,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
    return (list(csv.DictReader(path.open(encoding='utf-8-sig'))) if file.endswith('.csv') else json.loads(path.read_text(encoding='utf8'))),key

def at(d,p):
    for token in p.strip('/').split('/') if p else []:
        token=token.replace('~1','/').replace('~0','~');d=d[int(token)] if isinstance(d,list) else d[token]
    return d

def leaves(d,p=''):
    if isinstance(d,(dict,list)):
        for k,v in (d.items() if isinstance(d,dict) else enumerate(d)):
            yield from leaves(v,p+'/'+str(k).replace('~','~0').replace('/','~1'))
    else:yield p,d

def main():
    old,_=load('research_outcomes_20261118','payload.json')
    for s in old['sources']:sources[s['path']]=s
    register,_=load('all_models_20261118','register.json')
    existing={m['name']:copy.deepcopy(m) for m in old['methods']}
    out=[]
    def add(index,id,folder,selectors,scope,finding,next_step,chart=None,limits=None,file='results.json',extra=None):
        entry=register['models'][index]; d,s=load(folder,file)
        rows=[]
        for p in selectors:
            rows.extend([[s+'#'+k,v] for k,v in leaves(at(d,p),p)])
        if extra:
            ef,ep,es=extra;ed,ek=load(ef,ep)
            for p in es:rows.extend([[ek+'#'+k,v] for k,v in leaves(at(ed,p),p)])
        views=[];metrics=[]
        if chart:
            title,unit,labels,aa,bb,al,bl,caption=chart
            # Every plotted source reference is independently checked by verify.py.
            def values(specs,side):
                values=[]
                for i,spec in enumerate(specs):
                    if isinstance(spec,(float,int)):value=spec;ref={'constant':spec,'reason':'Explicit comparator/threshold; not an observed result.'}
                    else:
                        p,scale=spec;value=float(at(d,p))*scale;ref={'path':s,'pointer':p,'scale':scale}
                    values.append(value);lineage.append({'method':id,'view':0,'side':side,'index':i,**ref})
                return values
            av=values(aa,'observed');bv=values(bb,'reference')
            views=[dict(title=title,unit=unit,labels=labels,observed=av,reference=bv,observed_label=al,reference_label=bl,caption=caption)]
            metrics=[dict(label=al,value=av[0],unit=unit),dict(label=bl,value=bv[0],unit=unit)]
        status=entry['status']
        m=dict(id=id,name=entry['name'],status=status+'_historical_test',register_status=status,scope=scope,finding=finding,metrics=metrics,views=views,
            detail={'columns':['Source JSON pointer','Retained value'],'rows':rows},evidence=[{'source_path':s,'selectors':selectors}],
            improvement={'status':'awaiting_evidence' if status=='waiting' else 'bounded_use_and_review','assessment':finding,
              'next_action':next_step,'requires':['Applicable source/identity and business acceptance','Untouched outcomes for a new predictive claim'],
              'owner':'Source/model/business owners as applicable','new_fit_performed':False},
            limitations=['Historical evaluation scope; no prospective validation or purchase approval.']+(limits or []),activation_allowed=False)
        if extra:m['evidence'].append({'source_path':ek,'selectors':es})
        out.append(m)

    def ch(title,unit,labels,a,b,al,bl,caption='Read original targets and criteria in the exact evidence; do not compare different populations as one accuracy score.'):
        return title,unit,labels,a,b,al,bl,caption
    P=lambda p,scale=100:(p,scale)
    add(0,'mean6_reference','model_accuracy_run_20261106',['/series/company/leads'],
      'Company total itemized PHP · 2020–September 2026 history · rolling leads 1/3/6',
      'mean_6 remains the reference. A smaller point WAPE for an alternative does not by itself pass the paired/bias/stability rule.',
      'Retain the reference and inspect the existing miss diagnosis; assess any justified challenger on later untouched months.',
      ch('Reference WAPE by forecast lead','%',['Lead 1','Lead 3','Lead 6'],[P('/series/company/leads/'+str(i)+'/models/mean_6/wape') for i in [1,3,6]],[P('/series/company/leads/'+str(i)+'/models/mean_3/wape') for i in [1,3,6]],'mean_6','mean_3'))
    add(1,'day20','accuracy_round2_20261111',['/E1_mid_month/total_day20'],
      'Total itemized PHP · 33 targets 2024-01–2026-09 · current-month day-20 nowcast',
      'Day-20 estimation passed its original retrospective rule. It uses information collected during the month.',
      'Use only for a day-20 decision with timely-entry evidence; validate actual future nowcasts separately.',
      ch('Day-20 WAPE versus the before-month reference','%',['Matched 33 targets'],[P('/E1_mid_month/total_day20/eval/wape')],[P('/E1_mid_month/total_day20/reference_mean6/wape')],'Day-20 estimate','Before-month mean_6'),
      ['Delivery dates proxy information availability; an advance forecast cannot use the same in-month data.'])
    add(2,'large_frequency','large_order_profile_20261115',['/E_forward_test/E1_chance'],
      'Large-document month occurrence · selection 2021–2023, assessment 2024–2026',
      'The development-selected long-run share passed narrowly; the better later T12 score is not a newly selected winner.',
      'Retain probability calibration monitoring on untouched months; occurrence does not predict order value.',
      ch('Assessment Brier score','Brier',['Development-selected long-run share'],[P('/E_forward_test/E1_chance/holdout_2024_26/brier',1)],[.25],'Long-run share','Coin-flip reference'))
    add(3,'large_range','large_order_profile_20261115',['/E_forward_test/E2_range'],
      'Next-month large-document sales-value range · trailing 24 months · selection and assessment windows',
      'The retained P10–P90 range met 70–90% coverage in both windows; all retained misses are above the upper bound.',
      'Treat this as a bounded readiness range; monitor later coverage and avoid converting it to a point order forecast.',
      ch('Range coverage by window','%',['2021–2023','2024–2026'],[P('/E_forward_test/E2_range/coverage/2021-2023'),P('/E_forward_test/E2_range/coverage/2024-2026')],[80,80],'Observed coverage','Nominal 80% (rule 70–90%)'))
    add(4,'government_range','new_prediction_targets_20261117',['/P1/GOVERNMENT'],
      'Government large-order amount range · 2021–2023 selection, 2024–2026 assessment',
      'Government amount coverage passed its range rule; the same segment occurrence model failed its separate task.',
      'Keep this narrower amount-readiness use, with source review and later coverage checks.',
      ch('Government amount-range coverage','%',['Selection','Assessment'],[P('/P1/GOVERNMENT/size_coverage/dev',1),P('/P1/GOVERNMENT/size_coverage/test',1)],[80,80],'Amount coverage','Nominal 80% (rule 70–90%)'))
    add(5,'late_reorder','new_prediction_targets_20261117',['/P4'],
      'Historical area-label late/reorder association · retrospective candidate follow-up',
      'The strong pooled late/lapse association is inflated by dormant labels; active-area sensitivity is exploratory.',
      'Use a reviewed follow-up list rather than a validated lapse probability; verify active accounts/area identities first.',
      ch('Recorded lapse rates','%',['Late area label','Not late'],[P('/P4/lapse_rate_late'),P('/P4/lapse_rate_not_late')],[P('/P4/lapse_rate_not_late')]*2,'Observed lapse rate','Not-late comparator'),
      ['Area labels are not verified billed-customer identities.'],extra=('new_prediction_targets_20261117','p4_sensitivity.json',['']))
    add(6,'family_classes','family_rerun_20261111',['/F3_abc_xyz','/mapping_sha256'],
      'Candidate family mapping v1 · A-X value retention · 2021–2025 cohort years',
      'Candidate family grouping improves A-X retention relative to source labels; retained values can exceed 100% because this is value retention, not classification accuracy.',
      'Review family mapping and current eligibility; this historical cohort does not validate the revised sales-led stock-policy cohort.',
      ch('Mean A-X value kept','%',['Family versus label'],[P('/F3_abc_xyz/family/ax_value_kept_mean')],[P('/F3_abc_xyz/label/ax_value_kept_mean')],'Family grain','Source-label grain'))
    add(7,'family_safety','family_rerun_20261111',['/F2_safety_stock','/mapping_sha256'],
      'Prior-year A items · historical family/label grain · sales-value safety-stock simulation',
      'The original family service result met 90–98%, with a large buffer. It is not a verified physical inventory outcome.',
      'Validate the current policy cohort, units and actual stock/lead-time inputs before operational buffers.',
      ch('Historical simulated service','%',['Family','Label'],[P('/F2_safety_stock/family/achieved_service'),P('/F2_safety_stock/label/achieved_service')],[95,95],'Simulated service','Target 95%'),
      ['Original family cohort and policy differ from sales_led_family_policy_v2.'])
    add(8,'order_up_to','benefit_sensitivity_20261117',['/grid','/note'],
      'Historical A-family sales-value simulation · lead-time/service sensitivity grid · original cohort',
      'Savings are simulated and depend on the uniform-stock comparator. Original O4 registered T2 failed when a half-window comparator was infeasible; supplementary results do not erase that failure.',
      'Keep scenario use with the original rule visible. Validate the revised policy cohort and real operating constraints on new outcomes.',
      None,['Historical fixed 0.4097 cost-share assumptions are not current live per-family costs.','No measured stockout, expiry or cash saving.'],extra=('o4_prescriptive_policy_20261113','results.json',['/T1_calibration','/T2_value_vs_months_of_cover','/T2_supplementary_post_hoc']))
    add(9,'margin_bridge','diagnostic_breakdowns_20261115',['/A_margin','/B_sales_bridge'],
      'Original itemized sales · margin-eligible rows · matched annual months, 2017–September 2026',
      'Mix/rate and sales-change bridges are accounting identities. They localize recorded contributions without establishing business causes.',
      'Review source coverage and contribution evidence with Sales; preserve denominator and matched-month definitions.')
    add(10,'unusual_months','unusual_months_20261115',['/months_recorded','/months_scored_total','/total','/routine','/area_routine'],
      '107 recorded months · 101 scorable total months · robust z against prior recorded history',
      'Historical unusual-month flags describe past departures. They are not a validated future alert.',
      'Review flagged source dates, documents and coverage; verify any new alert separately.')
    add(11,'early_signal','product_survival_20261115',['/splits/S2_early_repeat'],
      'Candidate families first recorded 2020–2025 · eligible second-year cohorts',
      'Early repeat sales associate with later recorded activity across qualifying cohorts; first sale is not a verified launch date.',
      'Use descriptive follow-up; verify product identity and lifecycle records before survival probabilities.',
      ch('Pooled second-year recorded survival','%',['Early repeat versus no early repeat'],[P('/splits/S2_early_repeat/pooled/yes/survival_y2')],[P('/splits/S2_early_repeat/pooled/no/survival_y2')],'Early-repeat group','No early-repeat group'))
    add(12,'risk_calendar','surge_preparedness_20261117',['/calendar','/weather'],
      'Observed DOH/PAGASA calendar · historical provider/mapping vintages',
      'The observed calendar supplies planning context, not disease/weather-driven forecasts or usable surge alerts.',
      'Retain reminders and explicit user-entered scenario assumptions under decision 017.')
    add(13,'seasonal_naive','seasonal_naive_comparison_20261118',['/summaries','/points'],
      'Routine itemized PHP · same 33 one-month targets 2024-01–2026-09 as safer SARIMA',
      'Seasonal naive loses to mean_6 on the matched routine target. The separate detailed comparison remains available.',
      'Retain as a transparent benchmark; do not infer that every seasonal pattern is absent.',
      ch('Matched assessment WAPE','%',['33 routine targets'],[P('/summaries/retrospective/seasonal_naive/wape',1)],[P('/summaries/retrospective/mean_6_common/wape',1)],'Seasonal naive','mean_6'),file='live-evidence.json')
    add(14,'sarima','sarima_comparison_20261118',['/summaries','/points'],
      'Safer fixed SARIMA specification · routine itemized PHP · same 33 assessment targets',
      'Safer SARIMA has 38.3% WAPE versus mean_6 32.7%; original unscaled instability and warnings remain in the dedicated comparison.',
      'Retain the reliability diagnosis and benchmark; no winner or operational activation.',
      ch('Matched assessment WAPE','%',['33 routine targets'],[P('/summaries/retrospective/sarima/wape_pct',1)],[P('/summaries/retrospective/mean_6_common/wape_pct',1)],'Safer SARIMA','mean_6'),file='payload.json')
    add(15,'ml_benchmarks','forecast_second_chance_20261118',['/A_company_routine_php','/B_units_per_product','/B_products','/input_manifest'],
      'Fixed second-chance models · routine PHP and separately recorded-product quantities · 2017–2026 history',
      'More history did not make Ridge/HistGBDT beat mean_6. Quantity results have identity/stopped-label problems and must remain separate from PHP.',
      'Fix product/availability evidence before a new registered target; no repeated search on these inspected cases.',
      ch('Routine-PHP assessment WAPE','%',['Ridge','HistGBDT'],[P('/A_company_routine_php/RID/test/wape_pct',1),P('/A_company_routine_php/HGB/test/wape_pct',1)],[P('/A_company_routine_php/REF/test/wape_pct',1)]*2,'Second-chance model','mean_6'),
      ['Original second-chance adapters substitute the reference on failure; fallback counts remain in exact evidence. No claim that 81 months alone causes ML failure.'])
    add(16,'simple_benchmarks','model_accuracy_run_20261106',['/series','/bottom_up'],
      'Company and recorded buyer/area label scopes · rolling leads 1/3/6 · original matched baselines',
      'Means, median and combinations do not pass the full win rule; scope and reference vary by original cell.',
      'Keep transparent baselines and compare identical targets/leads. Do not select on the best later point score.',
      extra=('model_accuracy_table_20261106','forecast-accuracy.csv',['']))
    for i in range(17,27):
        entry=register['models'][i];m=existing[entry['name']];m['register_status']=entry['status'];out.append(m)
    add(27,'calendar_timing','large_order_profile_20261115',['/C_timing'],
      '2020–September 2026 large-order PHP · within-year calendar permutation, fixed seed',
      'Calendar timing did not meet p < 0.05; a calendar reminder is not a validated arrival model.',
      'Use permitted issue-time aggregate order schedules before proposing a distinct timing challenger.',
      ch('Calendar timing permutation p-value','p-value',['Original test'],[P('/C_timing/p_value',1)],[.05],'Observed p','Significance threshold'))
    add(28,'demand_profile','demand_profile_20261115',['/profile','/check','/current_sales_by_class_pct'],
      'Candidate therapeutic groups · 2022-10–2024-09 classes versus 2024-10–2026-09 outcomes',
      'Only 7 of 13 eligible groups retained class (53.8%); profile is descriptive rather than a validated planning guide.',
      'Retain descriptions; verify mapping and later stability before using classes as policy rules.',
      ch('Planning-class stability','%',['13 eligible groups'],[P('/check/stability_pct',1)],[60],'Observed stability','Required minimum'))
    add(29,'abc_classifiers','model_accuracy_table_20261106',[''],
      'Source-label ABC classifier evaluation · separate windows, including inspected 2025/partial 2026',
      'XGBoost and logistic results barely exceed majority accuracy and have weak A-class recall; aggregate accuracy alone is inadequate.',
      'Retain prior-year baseline and inspect held-out A recall and review workload; use new labels/cohorts for any new model.',
      file='abc-accuracy.csv')
    add(30,'volatility_ranges','volatility_intervals_20261106',['/summary','/cells','/activation_allowed'],
      '15 area/lead cells · paired monthly PHP intervals · inspected development evidence',
      'The aggregate guard passes narrowly, but pre-2026 sensitivity fails; it remains unactivated.',
      'Keep calibration/width evidence together and require untouched validation before any interval publication.',
      ch('Mean coverage, aggregate versus pre-2026','%',['Aggregate','Pre-2026'],[P('/summary/candidate/mean_coverage'),P('/summary/candidate_pre2026/mean_coverage')],[P('/summary/comparator/mean_coverage'),P('/summary/comparator_pre2026/mean_coverage')],'Volatility-scaled','Recent-24 comparator'))
    add(31,'hierarchical','model_accuracy_run_20261106',['/bottom_up'],
      'Three-area sum · linear mean/seasonal baselines · leads 1/3/6',
      'Bottom-up and direct sums are numerically identical for these linear rules; this supplies no reconciliation gain.',
      'Wait for justified distinct models by level and untouched outcomes; do not claim a new hierarchical improvement.')
    add(32,'company_intervals','model_accuracy_run_20261106',['/cells/company_L1','/cells/company_L3','/cells/company_L6','/summary'],
      'Historical company/area nominal 80% intervals · original 15-cell recalibration study',
      'No recalibration passed the full cellwise rule. Routine interval R2 is registered for at least 12 unseen months.',
      'Run the unchanged R2 only after enough eligible new months; report coverage and width together.',file='intervals.json')
    add(33,'unit_forecasts','accuracy_round2_20261111',['/E2_units'],
      '34 steady high-value candidate families · recorded quantity versus PHP · matched 2024–2026 targets',
      'Recorded-quantity mean_6 was worse than PHP on the same families; billing-unit and pack meaning remain unverified.',
      'Verify identity and recorded-unit compatibility, then register an untouched quantity test.',
      ch('Matched family-target WAPE','%',['Recorded quantity versus PHP'],[P('/E2_units/units/wape')],[P('/E2_units/php/wape')],'Quantity mean_6','PHP mean_6'))
    add(34,'tsb','family_rerun_20261111',['/F4_tsb','/mapping_sha256'],
      'Intermittent source labels and candidate families · net PHP · fixed TSB versus mean_6',
      'Family grouping reduces TSB overprediction but it still loses to mean_6. R3 remains pending new months.',
      'Preserve the frozen family/discontinued-item R3 test; score only eligible unseen months.',
      ch('TSB versus mean_6 by grain','%',['Source label','Family'],[P('/F4_tsb/label/tsb_wape'),P('/F4_tsb/family/tsb_wape')],[P('/F4_tsb/label/mean6_wape'),P('/F4_tsb/family/mean6_wape')],'TSB','mean_6'))
    q,qs=load('all_models_20261118','queue-status.json')
    add(35,'registered_ets_blend_growth','all_models_20261118',[''],
      'Frozen R1/R4/R5 prospective re-tests · only targets after September 2026',
      'No eligible new months exist. ETS, blend and growth-adjusted mean have no new prospective score.',
      'Keep registrations unchanged and wait for at least 12 verified unseen target months; do not substitute synthetic future sales.',
      file='queue-status.json',limits=['Runner pending checks are execution evidence, not model accuracy.'])
    assert len(out)==36 and {m['name'] for m in out}=={m['name'] for m in register['models']}
    byname={m['name']:m for m in out};out=[byname[e['name']] for e in register['models']]
    review,review_source=load('all_models_20261118','reproduction-verification.json')
    for m in out:
        result=review['methods'][m['id']]
        m['reproduction']={'status':result['status'],'detail':result['detail']}
        m['evidence'].append({'source_path':review_source,'selectors':['/methods/'+m['id']]})
    p=copy.deepcopy(old);p.pop('new_models_fitted',None)
    p.update(schema_version='model_review_v2',status='full_model_research_review',new_model_specifications=0,methods=out,sources=list(sources.values()),
        register_counts=register['counts'],comparison_lineage=lineage,
        improvement_review={**old['improvement_review'],'conclusion':'All 36 register entries have evidence or explicit pending state and next actions. Fresh historical backtests/refits are separately verified; they do not supply untouched prospective validation.'})
    raw=(json.dumps(p,indent=2,ensure_ascii=False,allow_nan=False)+'\n').encode('utf8');(HERE/'payload.json').write_bytes(raw)
    (HERE/'method-names.json').write_text(json.dumps({m['id']:m['name'] for m in out},indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    print('36 methods; sources',len(sources),'sha256',hashlib.sha256(raw).hexdigest())

if __name__=='__main__':main()
